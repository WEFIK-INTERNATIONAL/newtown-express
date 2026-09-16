import { NextRequest, NextResponse } from 'next/server';
import { getAdminAuth, getAdminDb } from '@/lib/firebaseAdmin';
import { OrderStatus, PaymentAuditInfo } from '@/types';
import { FieldValue } from 'firebase-admin/firestore';
import crypto from 'crypto';
import { redis } from '@/lib/redis';
import { checkRateLimit } from '@/lib/serverRateLimit';
import { validateAndCalculateOrder, OrderServiceError } from '@/lib/services/orderService';
import * as Sentry from '@sentry/nextjs';

class KitchenClosedError extends Error {
  statusCode = 409;
  closedMessage: string;
  constructor(closedMessage: string) {
    super('Kitchen is currently closed.');
    this.name = 'KitchenClosedError';
    this.closedMessage = closedMessage;
  }
}

export async function POST(req: NextRequest) {
  let callerUidForLock: string | null = null;
  let lockAcquired = false;

  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized: Missing auth token.' }, { status: 401 });
    }

    const idToken = authHeader.split('Bearer ')[1].trim();
    const adminAuth = getAdminAuth();
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    const callerUid = decodedToken.uid;
    const callerEmail = decodedToken.email || '';
    callerUidForLock = callerUid;

    // Reject non-employee accounts (strict role enforcement server-side)
    const tokenRole = decodedToken.role as string | undefined;
    const canOrderForSelf = Boolean(decodedToken.canOrderForSelf);

    if (tokenRole === 'kitchenManager') {
      return NextResponse.json(
        { error: 'Forbidden: Kitchen manager accounts cannot place personal food orders.' },
        { status: 403 }
      );
    }

    if (tokenRole === 'admin' && !canOrderForSelf) {
      return NextResponse.json(
        { error: 'Forbidden: Admin accounts cannot place food orders. Only Master Admin is allowed.' },
        { status: 403 }
      );
    }

    const adminDb = getAdminDb();

    // Hard server-side session expiry check: verify against users/{uid}.sessionExpiresAt
    const userDocSnap = await adminDb.collection('users').doc(callerUid).get();
    if (!userDocSnap.exists) {
      return NextResponse.json({ error: 'User profile not found.' }, { status: 401 });
    }
    const userData = userDocSnap.data();
    const sessionExpiresAt = Number(userData?.sessionExpiresAt || 0);
    if (!sessionExpiresAt || Date.now() > sessionExpiresAt) {
      return NextResponse.json(
        { error: 'Session expired (24-hour window elapsed). Please log in again.' },
        { status: 401 }
      );
    }

    // Rate Limiting: 20 requests per minute per user account
    const rateLimit = await checkRateLimit(`order_create:${callerUid}`, 20, 60);
    if (!rateLimit.success) {
      return NextResponse.json(
        {
          error: `Too many order attempts. Please wait ${rateLimit.retryAfterSeconds || 60} seconds before trying again.`,
          retryAfter: rateLimit.retryAfterSeconds || 60,
        },
        { status: 429 }
      );
    }

    // Redis Distributed Lock: exactly 1 order in-flight per user UID (TTL 10s)
    try {
      const lockKey = `orderLock:${callerUid}`;
      const acquired = await redis.set(lockKey, '1', { nx: true, ex: 10 });
      if (!acquired) {
        return NextResponse.json(
          { error: 'An order request is already processing for your account. Please wait a moment.' },
          { status: 429 }
        );
      }
      lockAcquired = true;
    } catch (redisErr) {
      console.warn('[CREATE-ORDER] Redis idempotency lock warning:', redisErr);
    }

    const body = await req.json();
    const { orderId: clientOrderId, items, paymentProofUrl, idempotencyKey, paymentAudit } = body as {
      orderId?: string;
      items: {
        itemId: string;
        selectedAddons?: { groupName: string; optionName: string }[];
        quantity: number;
      }[];
      paymentProofUrl?: string;
      idempotencyKey?: string;
      paymentAudit?: PaymentAuditInfo | Record<string, unknown>;
    };

    // Check for duplicate payment screenshot hash
    let finalPaymentAudit = paymentAudit || null;
    if (finalPaymentAudit?.imageHash && typeof finalPaymentAudit.imageHash === 'string') {
      try {
        const dupSnap = await adminDb
          .collection('orders')
          .where('paymentAudit.imageHash', '==', finalPaymentAudit.imageHash)
          .limit(1)
          .get();
        if (!dupSnap.empty) {
          const matchedDoc = dupSnap.docs[0];
          finalPaymentAudit = {
            ...finalPaymentAudit,
            isDuplicate: true,
            duplicateOrderId: matchedDoc.id,
          };
        }
      } catch (err) {
        console.warn('[ORDER-CREATE] Duplicate hash check skipped:', err);
      }
    }

    // Delegate calculation and menu validation to orderService
    const { orderItems, totalAmount, totalCalories } = await validateAndCalculateOrder(items);

    // Profile info from already verified user document
    const employeeName = userData?.displayName || decodedToken.name || callerEmail.split('@')[0] || 'Employee';
    const seatCode = userData?.seatCode || 'Desk N/A';

    // Non-sequential, unguessable ID with 64 bits of cryptographic entropy
    const sanitizedClientOrderId = clientOrderId ? clientOrderId.replace(/[^a-zA-Z0-9_-]/g, '') : '';
    const orderId = sanitizedClientOrderId || `order_${Date.now()}_${crypto.randomBytes(8).toString('hex')}`;
    const initialStatus: OrderStatus = paymentProofUrl ? 'PAYMENT_VERIFYING' : 'PLACED';

    const kitchenRef = adminDb.collection('appConfig').doc('kitchenStatus');
    const orderRef = adminDb.collection('orders').doc(orderId);
    const safeKey = idempotencyKey ? crypto.createHash('sha256').update(`${callerUid}_${idempotencyKey}`).digest('hex') : null;
    const idempRef = safeKey ? adminDb.collection('idempotencyKeys').doc(safeKey) : null;

    // Execute atomic transaction for kitchen status check, idempotency check & order creation
    const txResult = await adminDb.runTransaction(async (transaction) => {
      // 1. Check idempotency
      if (idempRef) {
        const idempSnap = await transaction.get(idempRef);
        if (idempSnap.exists) {
          const prev = idempSnap.data()!;
          return {
            isDuplicate: true,
            orderId: prev.orderId as string,
            totalAmount: prev.totalAmount as number,
            totalCalories: prev.totalCalories as number,
            status: prev.status as OrderStatus,
          };
        }
      }

      // 2. Check kitchen status
      const kitchenSnap = await transaction.get(kitchenRef);
      if (kitchenSnap.exists) {
        const kitchenData = kitchenSnap.data();
        if (kitchenData?.isOpen === false) {
          throw new KitchenClosedError(kitchenData.closedMessage || 'Kitchen is closed to new orders.');
        }
      }

      // 3. Write order document
      const now = Date.now();
      const orderDocData = {
        id: orderId,
        employeeId: callerUid,
        employeeName,
        seatCode,
        items: orderItems,
        totalAmount,
        totalCalories,
        paymentProofUrl: paymentProofUrl || '',
        status: initialStatus,
        rejectionReason: null,
        createdAt: FieldValue.serverTimestamp(),
        statusUpdatedAt: FieldValue.serverTimestamp(),
        ringingSince: FieldValue.serverTimestamp(),
        queuedAt: null,
        statusHistory: [
          {
            status: initialStatus,
            timestamp: now,
            actorUid: callerUid,
          },
        ],
        idempotencyKey: idempotencyKey || null,
        paymentAudit: finalPaymentAudit,
      };

      transaction.set(orderRef, orderDocData);

      if (idempRef) {
        transaction.set(idempRef, {
          orderId,
          employeeId: callerUid,
          totalAmount,
          totalCalories,
          status: initialStatus,
          createdAt: FieldValue.serverTimestamp(),
        });
      }

      return {
        isDuplicate: false,
        orderId,
        totalAmount,
        totalCalories,
        status: initialStatus,
      };
    });

    // 4. Non-blocking fire-and-forget push notification
    try {
      const origin = req.nextUrl.origin;
      fetch(`${origin}/api/notify-admin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: txResult.orderId,
          seatCode,
          employeeName,
          totalAmount: txResult.totalAmount,
        }),
      }).catch((e) => console.warn('[NOTIFY-ADMIN] Fire-and-forget notice error:', e));
    } catch {}

    return NextResponse.json({
      success: true,
      orderId: txResult.orderId,
      totalAmount: txResult.totalAmount,
      totalCalories: txResult.totalCalories,
      status: txResult.status,
      isDuplicate: txResult.isDuplicate,
    });
  } catch (err: unknown) {
    // Release idempotency lock on error so caller can correct cart or retry immediately
    if (callerUidForLock && lockAcquired) {
      try {
        await redis.del(`orderLock:${callerUidForLock}`);
      } catch {}
    }

    if (err instanceof OrderServiceError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }

    if (err instanceof KitchenClosedError) {
      return NextResponse.json(
        {
          error: err.message,
          closedMessage: err.closedMessage,
        },
        { status: 409 }
      );
    }

    console.error('[CREATE-ORDER] Unexpected error:', err);
    Sentry.captureException(err);

    return NextResponse.json(
      { error: 'Failed to place order. Please try again.' },
      { status: 500 }
    );
  }
}
