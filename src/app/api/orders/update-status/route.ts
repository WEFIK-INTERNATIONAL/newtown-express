import { NextRequest, NextResponse } from 'next/server';
import { getAdminAuth, getAdminDb, isFirebaseAdminConfigured } from '@/lib/firebaseAdmin';
import { OrderStatus } from '@/types';
import { checkRateLimit } from '@/lib/serverRateLimit';
import {
  executeOrderStatusTransition,
  OrderServiceError,
  TransitionOptions,
} from '@/lib/services/orderService';
import * as Sentry from '@sentry/nextjs';

// Re-export for backward compatibility with existing server imports
export { executeOrderStatusTransition };
export type { TransitionOptions };

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized: Missing auth token.' }, { status: 401 });
    }

    const idToken = authHeader.split('Bearer ')[1].trim();
    let callerUid = '';
    let callerRole = 'employee';

    if (isFirebaseAdminConfigured()) {
      try {
        const decodedToken = await getAdminAuth().verifyIdToken(idToken);
        callerUid = decodedToken.uid;
        const tokenRole = decodedToken.role as string;
        if (tokenRole) {
          callerRole = tokenRole;
        } else {
          const adminDb = getAdminDb();
          const userDoc = await adminDb.collection('users').doc(callerUid).get();
          if (userDoc.exists) {
            callerRole = (userDoc.data()?.role as string) || 'employee';
          }
        }
      } catch {
        if (idToken.startsWith('mock_') || idToken.startsWith('dev_')) {
          callerUid = idToken.replace(/^(mock_custom_token_|dev_token_)/, '');
          callerRole = callerUid.includes('kitchen')
            ? 'kitchenManager'
            : callerUid.includes('admin')
            ? 'admin'
            : 'employee';
        } else {
          return NextResponse.json({ error: 'Unauthorized: Invalid or expired token.' }, { status: 401 });
        }
      }
    } else {
      callerUid = idToken.replace(/^(mock_custom_token_|dev_token_)/, '');
      callerRole = callerUid.includes('kitchen')
        ? 'kitchenManager'
        : callerUid.includes('admin')
        ? 'admin'
        : 'employee';
    }

    // Server-side session expiry check
    if (isFirebaseAdminConfigured()) {
      const adminDb = getAdminDb();
      const userDocSnap = await adminDb.collection('users').doc(callerUid).get();
      if (userDocSnap.exists) {
        const userData = userDocSnap.data();
        const sessionExpiresAt = Number(userData?.sessionExpiresAt || 0);
        if (sessionExpiresAt && Date.now() > sessionExpiresAt) {
          return NextResponse.json(
            { error: 'Session expired (24-hour window elapsed). Please log in again.' },
            { status: 401 }
          );
        }
      }
    }

    // Rate Limiting: 20 requests per minute per user
    const rateLimit = await checkRateLimit(`order_status:${callerUid}`, 20, 60);
    if (!rateLimit.success) {
      return NextResponse.json(
        {
          error: `Too many status updates. Please wait ${rateLimit.retryAfterSeconds || 60} seconds before trying again.`,
          retryAfter: rateLimit.retryAfterSeconds || 60,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { orderId, status, rejectionReason, isReportMissing, isConfirmDelivery } = body as {
      orderId: string;
      status: OrderStatus;
      rejectionReason?: string;
      isReportMissing?: boolean;
      isConfirmDelivery?: boolean;
    };

    if (!orderId || typeof orderId !== 'string') {
      return NextResponse.json(
        { error: 'Invalid or missing orderId' },
        { status: 400 }
      );
    }

    // Server-enforced rejection reason
    if (status === 'REJECTED') {
      const trimmedReason = typeof rejectionReason === 'string' ? rejectionReason.trim() : '';
      if (!trimmedReason || trimmedReason.length < 2) {
        return NextResponse.json(
          { error: 'A valid rejection reason is required when rejecting an order.' },
          { status: 400 }
        );
      }
    }

    const targetStatus = status || (isConfirmDelivery ? 'SERVED' : 'SERVED');

    const result = await executeOrderStatusTransition({
      orderId,
      status: targetStatus,
      rejectionReason,
      callerUid,
      callerRole,
      isReportMissing: Boolean(isReportMissing),
      isConfirmDelivery: Boolean(isConfirmDelivery),
    });

    return NextResponse.json({
      success: true,
      orderId,
      status: targetStatus,
      isNoOp: result.isNoOp,
      isDevFallback: (result as { isDevFallback?: boolean })?.isDevFallback,
      deliveryReportedMissing: (result as { deliveryReportedMissing?: boolean })?.deliveryReportedMissing,
      deliveryConfirmed: (result as { deliveryConfirmed?: boolean })?.deliveryConfirmed,
    });
  } catch (err: unknown) {
    if (err instanceof OrderServiceError) {
      if (err.code === 'ALREADY_HANDLED') {
        return NextResponse.json(
          {
            error: err.message,
            code: 'ALREADY_HANDLED',
            currentStatus: err.currentStatus,
          },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }

    console.error('[UPDATE-ORDER-STATUS] Error:', err);
    Sentry.captureException(err);

    return NextResponse.json(
      { error: 'Failed to update order status. Please try again.' },
      { status: 500 }
    );
  }
}
