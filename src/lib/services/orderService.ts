import { getAdminDb, isFirebaseAdminConfigured } from '@/lib/firebaseAdmin';
import { OrderStatus, MenuItem, OrderItem, SelectedAddon } from '@/types';
import { FieldValue } from 'firebase-admin/firestore';
import { formatInTimeZone } from 'date-fns-tz';
import { ALLOWED_TRANSITIONS } from '@/lib/orderTransitions';
import { INITIAL_MENU_ITEMS } from '@/lib/seedData';

export class OrderServiceError extends Error {
  statusCode: number;
  code?: string;
  currentStatus?: OrderStatus;

  constructor(message: string, statusCode: number = 400, code?: string, currentStatus?: OrderStatus) {
    super(message);
    this.name = 'OrderServiceError';
    this.statusCode = statusCode;
    this.code = code;
    this.currentStatus = currentStatus;
  }
}

export interface TransitionOptions {
  orderId: string;
  status: OrderStatus;
  rejectionReason?: string;
  callerUid: string;
  callerRole: string;
  isReportMissing?: boolean;
  isConfirmDelivery?: boolean;
}

export interface ValidatedOrderCalculation {
  orderItems: OrderItem[];
  totalAmount: number;
  totalCalories: number;
}

/**
 * Validates requested order items against live menu documents in Firestore.
 * Calculates authoritative server total and calories to prevent client-side tampering.
 */
export async function validateAndCalculateOrder(
  rawItems: {
    itemId: string;
    selectedAddons?: { groupName: string; optionName: string }[];
    quantity: number;
  }[]
): Promise<ValidatedOrderCalculation> {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new OrderServiceError('Order must contain at least one item.', 400);
  }

  const adminDb = isFirebaseAdminConfigured() ? getAdminDb() : null;

  // 1. Fetch live menu documents
  const itemMap = new Map<string, MenuItem>();
  if (adminDb) {
    const itemIds = Array.from(new Set(rawItems.map((i) => i.itemId)));
    const docSnaps = await Promise.all(
      itemIds.map((id) => adminDb.collection('menuItems').doc(id).get())
    );
    for (const snap of docSnaps) {
      if (snap.exists) {
        itemMap.set(snap.id, { id: snap.id, ...snap.data() } as MenuItem);
      }
    }
  }

  let totalAmount = 0;
  let totalCalories = 0;
  const orderItems: OrderItem[] = [];

  for (const requestedItem of rawItems) {
    const qty = Math.max(1, Math.min(20, Math.floor(requestedItem.quantity || 1)));

    // Retrieve authoritative dish definition
    let liveDish = itemMap.get(requestedItem.itemId);
    if (!liveDish) {
      liveDish = INITIAL_MENU_ITEMS.find((m) => m.id === requestedItem.itemId);
    }

    if (!liveDish) {
      throw new OrderServiceError(
        `Item "${requestedItem.itemId}" is no longer available on the menu.`,
        400
      );
    }

    if (liveDish.isAvailable === false) {
      throw new OrderServiceError(
        `"${liveDish.name}" is currently sold out. Please remove it from your cart.`,
        400
      );
    }

    let itemUnitPrice = liveDish.price;
    let itemUnitCalories = liveDish.calories || 0;
    const validatedAddons: SelectedAddon[] = [];

    if (Array.isArray(requestedItem.selectedAddons) && requestedItem.selectedAddons.length > 0) {
      const liveGroups = liveDish.addonGroups || [];

      for (const sel of requestedItem.selectedAddons) {
        const group = liveGroups.find((g) => g.groupName === sel.groupName);
        if (!group) {
          throw new OrderServiceError(
            `Add-on group "${sel.groupName}" is no longer available for ${liveDish.name}.`,
            400
          );
        }

        const option = group.options.find((o) => o.name === sel.optionName);
        if (!option) {
          throw new OrderServiceError(
            `Option "${sel.optionName}" in group "${sel.groupName}" is no longer available for ${liveDish.name}.`,
            400
          );
        }

        itemUnitPrice += option.priceDelta;
        itemUnitCalories += option.calorieDelta || 0;
        validatedAddons.push({
          groupName: group.groupName,
          optionName: option.name,
          priceDelta: option.priceDelta,
          calorieDelta: option.calorieDelta || 0,
        });
      }
    }

    totalAmount += itemUnitPrice * qty;
    totalCalories += itemUnitCalories * qty;

    orderItems.push({
      itemId: liveDish.id,
      name: liveDish.name,
      basePrice: liveDish.price,
      baseCalories: liveDish.calories,
      selectedAddons: validatedAddons,
      lineTotal: itemUnitPrice * qty,
      lineCalories: itemUnitCalories * qty,
      quantity: qty,
    });
  }

  return {
    orderItems,
    totalAmount,
    totalCalories,
  };
}

/**
 * Execute state transition with strict transaction atomicity, role guards,
 * and duplicate action prevention.
 */
export async function executeOrderStatusTransition(opts: TransitionOptions) {
  const { orderId, status, rejectionReason, callerUid, callerRole, isReportMissing, isConfirmDelivery } = opts;

  if (!isFirebaseAdminConfigured()) {
    return {
      success: true,
      orderId,
      status,
      isDevFallback: true,
      isNoOp: false,
    };
  }

  const adminDb = getAdminDb();
  const orderRef = adminDb.collection('orders').doc(orderId);

  return await adminDb.runTransaction(async (transaction) => {
    // 1. ALL READS FIRST
    const orderSnap = await transaction.get(orderRef);
    if (!orderSnap.exists) {
      throw new OrderServiceError('Order not found', 404);
    }

    const orderData = orderSnap.data()!;
    const currentStatus = orderData.status as OrderStatus;

    // Role-based transition authorization
    if (callerRole === 'employee') {
      if (orderData.employeeId !== callerUid) {
        throw new OrderServiceError('Forbidden: You can only update your own order', 403);
      }

      if (isReportMissing) {
        if (currentStatus !== 'SERVED' && currentStatus !== 'COMPLETED') {
          throw new OrderServiceError('Can only report missing delivery for orders in SERVED status', 400);
        }
      } else {
        if (status !== 'SERVED' && status !== 'COMPLETED') {
          throw new OrderServiceError('Forbidden: Customers may only confirm delivery (SERVED)', 403);
        }
        if (currentStatus !== 'SERVED' && currentStatus !== 'READY' && currentStatus !== 'COMPLETED') {
          throw new OrderServiceError(`Cannot confirm delivery when order is in status "${currentStatus}"`, 400);
        }
      }
    } else if (callerRole !== 'admin' && callerRole !== 'kitchenManager' && callerRole !== 'system') {
      throw new OrderServiceError('Forbidden: Unauthorized role', 403);
    }

    // Missing delivery report
    if (isReportMissing) {
      transaction.update(orderRef, {
        deliveryReportedMissing: true,
        deliveryMissingReportedAt: Date.now(),
        statusUpdatedAt: FieldValue.serverTimestamp(),
        statusHistory: FieldValue.arrayUnion({
          status: currentStatus,
          action: 'DELIVERY_REPORTED_MISSING',
          timestamp: Date.now(),
          actorUid: callerUid,
          actorRole: callerRole,
        }),
      });
      return { isNoOp: false, currentStatus, deliveryReportedMissing: true };
    }

    // Race condition guard on simultaneous accept
    if (
      status === 'ACCEPTED' &&
      ['ACCEPTED', 'COOKING', 'READY', 'SERVED', 'COMPLETED'].includes(currentStatus)
    ) {
      throw new OrderServiceError(
        'This order has already been accepted by another staff member.',
        409,
        'ALREADY_HANDLED',
        currentStatus
      );
    }

    const isConfirming = Boolean(
      isConfirmDelivery ||
      (callerRole === 'employee' && (status === 'SERVED' || status === 'COMPLETED'))
    );

    // Idempotency: If requested status is already current status
    if (status === currentStatus && !isConfirming) {
      return { isNoOp: true, currentStatus };
    }

    // State machine validation
    if (status !== currentStatus) {
      const allowedNext = ALLOWED_TRANSITIONS[currentStatus] || [];
      if (!allowedNext.includes(status)) {
        throw new OrderServiceError(
          `Invalid status transition from ${currentStatus} to ${status}. Allowed: ${allowedNext.join(', ')}`,
          400
        );
      }
    }

    // Pre-read calorie tracking docs IF transitioning to COMPLETED or SERVED
    let dailyDocSnap: FirebaseFirestore.DocumentSnapshot | null = null;
    let dailyDocRef: FirebaseFirestore.DocumentReference | null = null;
    let userDocSnap: FirebaseFirestore.DocumentSnapshot | null = null;
    let userDocRef: FirebaseFirestore.DocumentReference | null = null;
    const isDeliveryFinal = status === 'COMPLETED' || status === 'SERVED' || isConfirming;

    if (isDeliveryFinal) {
      const todayIST = formatInTimeZone(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd');
      dailyDocRef = adminDb.collection('dailyIntake').doc(`${orderData.employeeId}_${todayIST}`);
      dailyDocSnap = await transaction.get(dailyDocRef);

      userDocRef = adminDb.collection('users').doc(orderData.employeeId);
      userDocSnap = await transaction.get(userDocRef);
    }

    // 2. ALL WRITES AFTER READS
    if (isDeliveryFinal && dailyDocRef && userDocRef) {
      const existingOrderIds = (dailyDocSnap?.data()?.orderIds as string[]) || [];
      const orderCalories = Number(orderData.totalCalories || 0);

      if (!existingOrderIds.includes(orderId) && orderCalories > 0) {
        const todayIST = formatInTimeZone(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd');
        transaction.set(
          dailyDocRef,
          {
            uid: orderData.employeeId,
            date: todayIST,
            totalCalories: FieldValue.increment(orderCalories),
            orderIds: FieldValue.arrayUnion(orderId),
            updatedAt: FieldValue.serverTimestamp(),
          },
          { merge: true }
        );

        if (userDocSnap?.exists) {
          transaction.update(userDocRef, {
            totalCaloriesConsumed: FieldValue.increment(orderCalories),
            updatedAt: FieldValue.serverTimestamp(),
          });
        }
      }
    }

    const updatePayload: Record<string, unknown> = {
      status,
      rejectionReason: rejectionReason || orderData.rejectionReason || null,
      statusUpdatedAt: FieldValue.serverTimestamp(),
      deliveryReportedMissing: false,
      statusHistory: FieldValue.arrayUnion({
        status,
        timestamp: Date.now(),
        actorUid: callerUid,
        actorRole: callerRole,
      }),
    };

    if (isConfirming) {
      updatePayload.deliveryConfirmed = true;
      updatePayload.deliveryConfirmedAt = Date.now();
    }

    if (status === 'QUEUED') {
      updatePayload.queuedAt = FieldValue.serverTimestamp();
    } else if (status === 'ACCEPTED' || status === 'REJECTED') {
      updatePayload.queuedAt = null;
      updatePayload.ringingSince = null;
    }

    transaction.update(orderRef, updatePayload);

    return { isNoOp: false, currentStatus: status, deliveryConfirmed: isConfirming };
  });
}
