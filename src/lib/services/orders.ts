import crypto from 'node:crypto';
import type { Collection } from 'mongodb';
import { BD_DISTRICTS } from '@/data/districts';
import { getDb, getMongoClient, isDatabaseConfigured } from '@/lib/db';
import { sendMetaCapiEvent } from '@/lib/meta-capi';
import { normalizeBdPhone } from '@/lib/order';
import { seedCatalogIfEmpty } from '@/lib/services/products';
import {
  OrderDoc,
  OrderHistoryEntry,
  OrderItemSnapshot,
  OrderFailureReason,
  OrderStatus,
  VerificationStatus,
} from '@/types/order';
import { Product } from '@/types/product';

const CUSTOMER_FAULT_FAILURE_REASONS: OrderFailureReason[] = [
  'CUSTOMER_REFUSED_NO_VALID_REASON',
  'CUSTOMER_UNREACHABLE_AFTER_CONFIRMATION',
  'CUSTOMER_CANCELLED_AFTER_CONFIRMATION',
  'CUSTOMER_DETAILS_INVALID',
];

async function calculateFraudRisk(params: {
  ordersCol: Collection<OrderDoc>;
  phone: string;
  totalQty: number;
  subtotal: number;
  excludeOrderId?: string;
  includeCurrentCustomerFault?: boolean;
}): Promise<{ riskScore: number; riskReasons: string[] }> {
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const recentFilter: Record<string, unknown> = { phone: params.phone, createdAt: { $gte: oneDayAgo } };
  const failureFilter: Record<string, unknown> = {
    phone: params.phone,
    orderStatus: { $in: ['CANCELLED', 'RETURNED'] },
    failureReason: { $in: CUSTOMER_FAULT_FAILURE_REASONS },
  };
  if (params.excludeOrderId) {
    recentFilter.orderId = { $ne: params.excludeOrderId };
    failureFilter.orderId = { $ne: params.excludeOrderId };
  }

  const [recentOrders, previousCustomerFaults] = await Promise.all([
    params.ordersCol.countDocuments(recentFilter),
    params.ordersCol.countDocuments(failureFilter),
  ]);

  const riskReasons: string[] = [];
  let riskScore = 0;
  if (recentOrders >= 2) {
    riskScore += 35;
    riskReasons.push(`গত ২৪ ঘণ্টায় একই নম্বর থেকে আগে ${recentOrders}টি অর্ডার`);
  }

  const customerFaultCount = previousCustomerFaults + (params.includeCurrentCustomerFault ? 1 : 0);
  if (customerFaultCount > 0) {
    riskScore += Math.min(70, 40 + (customerFaultCount - 1) * 20);
    riskReasons.push(`মোট ${customerFaultCount}টি customer-side delivery failure/return রেকর্ড হয়েছে`);
  }

  if (params.totalQty >= 10 || params.subtotal >= 10000) {
    riskScore += 20;
    riskReasons.push('বড় পরিমাণের অর্ডার (যাচাই প্রয়োজন)');
  }

  return { riskScore: Math.min(100, riskScore), riskReasons };
}

export interface CreateOrderRequestInput {
  customerName: string;
  phone: string;
  district: string;
  address: string;
  email?: string;
  note?: string;
  idempotencyKey: string;
  items: { productId: string; variantId: string; quantity: number }[];
  utm?: Record<string, string>;
  clientIp?: string;
  userAgent?: string;
  eventSourceUrl?: string;
  visitorId?: string;
  gaClientId?: string;
  gaSessionId?: number;
}

function generateOrderId(): string {
  const now = new Date();
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const randomPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `NH-${datePart}-${randomPart}`;
}

async function sendConfirmedOrderPurchase(
  ordersCol: Collection<OrderDoc>,
  order: OrderDoc
): Promise<void> {
  if (order.capiPurchaseSent) return;

  const capiResult = await sendMetaCapiEvent({
    eventName: 'Purchase',
    eventId: `purchase_${order.orderId}`,
    userData: {
      phone: order.phone,
      email: order.email,
    },
    customData: {
      currency: 'BDT',
      value: order.totalAmount,
      order_id: order.orderId,
      num_items: order.items.reduce((acc, i) => acc + i.quantity, 0),
      content_ids: order.items.map((i) => i.productId),
    },
  });

  if (capiResult.ok) {
    const sentAt = new Date().toISOString();
    await ordersCol.updateOne(
      { orderId: order.orderId },
      { $set: { capiPurchaseSent: true, capiPurchaseSentAt: sentAt } }
    );
    order.capiPurchaseSent = true;
    order.capiPurchaseSentAt = sentAt;
  }
}

export async function createOrderInDb(
  input: CreateOrderRequestInput,
  options: {
    initialOrderStatus?: OrderStatus;
    initialVerificationStatus?: VerificationStatus;
    actor?: string;
    historyNote?: string;
  } = {}
): Promise<{
  order: OrderDoc;
  duplicate?: boolean;
}> {
  if (!isDatabaseConfigured()) {
    throw new Error('DB_NOT_CONFIGURED');
  }

  const customerName = input.customerName.trim();
  const phone = normalizeBdPhone(input.phone);
  const district = input.district.trim();
  const address = input.address.trim();
  const email = input.email?.trim() || undefined;
  const note = input.note?.trim() || undefined;

  if (!/^[\da-f]{8}-([\da-f]{4}-){3}[\da-f]{12}$/i.test(input.idempotencyKey)) {
    throw new Error('VALIDATION:অর্ডার জমা দেওয়ার অনুরোধটি সঠিক নয়। অনুগ্রহ করে আবার চেষ্টা করুন।');
  }
  if (customerName.length < 2 || customerName.length > 120) {
    throw new Error('VALIDATION:অনুগ্রহ করে আপনার সঠিক পুরো নাম লিখুন।');
  }
  if (!/^01[3-9]\d{8}$/.test(phone)) {
    throw new Error('VALIDATION:সঠিক ১১ ডিজিটের বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।');
  }
  if (!BD_DISTRICTS.includes(district)) {
    throw new Error('VALIDATION:অনুগ্রহ করে তালিকা থেকে একটি সঠিক জেলা নির্বাচন করুন।');
  }
  if (address.length < 6 || address.length > 400) {
    throw new Error('VALIDATION:অনুগ্রহ করে পূর্ণ ডেলিভারি ঠিকানা লিখুন।');
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('VALIDATION:অনুগ্রহ করে সঠিক ইমেইল ঠিকানা লিখুন।');
  }
  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new Error('VALIDATION:আপনার কার্ট খালি। অর্ডার করার আগে পণ্য যোগ করুন।');
  }

  await seedCatalogIfEmpty();
  const db = await getDb();
  const productsCol = db.collection<Product>('products');
  const ordersCol = db.collection<OrderDoc>('orders');

  await ordersCol.createIndex({ idempotencyKey: 1 }, { unique: true, sparse: true });

  const existingOrder = await ordersCol.findOne({ idempotencyKey: input.idempotencyKey });
  if (existingOrder) {
    const copy = { ...existingOrder } as unknown as Record<string, unknown>;
    delete copy._id;
    return { order: copy as unknown as OrderDoc, duplicate: true };
  }

  // Resolve items authoritatively from DB
  const itemSnapshots: OrderItemSnapshot[] = [];
  let subtotal = 0;

  for (const reqItem of input.items) {
    const qty = Math.floor(Number(reqItem.quantity));
    if (!Number.isFinite(qty) || qty < 1 || qty > 50) {
      throw new Error('VALIDATION:পণ্যের পরিমাণ ১ থেকে ৫০-এর মধ্যে হতে হবে।');
    }

    const product = await productsCol.findOne({ id: reqItem.productId, isActive: { $ne: false } });
    if (!product) {
      throw new Error('VALIDATION:দুঃখিত, নির্বাচিত একটি পণ্য বর্তমানে পাওয়া যাচ্ছে না।');
    }

    const variant = product.variants.find((v) => v.id === reqItem.variantId);
    if (!variant || variant.price === null || variant.price <= 0) {
      throw new Error(`VALIDATION:"${product.nameBn}"-এর নির্ধারিত ভ্যারিয়েন্টটি বর্তমানে অর্ডারের জন্য উপলব্ধ নয়।`);
    }

    const currentStock = product.stockQuantity ?? 50;
    if (currentStock < qty) {
      throw new Error(`VALIDATION:দুঃখিত, "${product.nameBn}" পর্যাপ্ত স্টকে নেই।`);
    }

    const lineTotal = variant.price * qty;
    subtotal += lineTotal;

    itemSnapshots.push({
      productId: product.id,
      variantId: variant.id,
      slug: product.slug,
      nameBn: product.nameBn,
      nameEn: product.nameEn,
      variantLabel: variant.label,
      unitPrice: variant.price,
      quantity: qty,
      lineTotal,
      image: product.image,
    });
  }

  const totalQty = itemSnapshots.reduce((acc, it) => acc + it.quantity, 0);
  // Admin review aid: customer-caused delivery failures count; carrier/product issues do not.
  const { riskScore, riskReasons } = await calculateFraudRisk({
    ordersCol,
    phone,
    totalQty,
    subtotal,
  });

  const now = new Date().toISOString();
  const orderId = generateOrderId();
  const orderStatus = options.initialOrderStatus ?? 'PENDING';
  const verificationStatus = options.initialVerificationStatus ?? 'NOT_CONTACTED';

  let gaClientId = input.gaClientId;
  let gaSessionId = input.gaSessionId;
  if (input.visitorId && (!gaClientId || !gaSessionId)) {
    const abandonedCheckout = await db.collection('abandonedCheckouts').findOne(
      { visitorId: input.visitorId },
      { projection: { _id: 0, gaClientId: 1, gaSessionId: 1 } }
    );
    if (!gaClientId && typeof abandonedCheckout?.gaClientId === 'string') {
      gaClientId = abandonedCheckout.gaClientId;
    }
    if (!gaSessionId && typeof abandonedCheckout?.gaSessionId === 'number') {
      gaSessionId = abandonedCheckout.gaSessionId;
    }
  }

  const orderDoc: OrderDoc = {
    orderId,
    idempotencyKey: input.idempotencyKey,
    customerName,
    phone,
    district,
    address,
    ...(email ? { email } : {}),
    ...(note ? { note } : {}),
    items: itemSnapshots,
    subtotal,
    deliveryCharge: 0,
    totalAmount: subtotal,
    paymentMethod: 'COD',
    orderStatus,
    verificationStatus,
    ...(gaClientId ? { gaClientId } : {}),
    ...(gaSessionId ? { gaSessionId } : {}),
    riskScore,
    riskReasons,
    capiPurchaseSent: false,
    ...(input.visitorId ? { analyticsVisitorId: input.visitorId } : {}),
    ...(input.utm && Object.keys(input.utm).length > 0 ? { utm: input.utm } : {}),
    history: [
      {
        timestamp: now,
        actor: options.actor ?? 'customer',
        action: options.actor ? 'ADMIN_ORDER_CREATED' : 'ORDER_CREATED',
        orderStatus,
        verificationStatus,
        note:
          options.historyNote ??
          'Customer submitted Cash on Delivery order request.',
      },
    ],
    createdAt: now,
    updatedAt: now,
  };

  const client = await getMongoClient();
  const session = client.startSession();
  try {
    await session.withTransaction(async () => {
      for (const snap of itemSnapshots) {
        const res = await productsCol.updateOne(
          { id: snap.productId, stockQuantity: { $gte: snap.quantity } },
          {
            $inc: { stockQuantity: -snap.quantity },
            $set: { updatedAt: new Date().toISOString() },
          },
          { session }
        );
        if (res.matchedCount === 0) {
          throw new Error(`VALIDATION:দুঃখিত, "${snap.nameBn}" স্টক শেষ হয়ে গেছে।`);
        }
      }

      await ordersCol.insertOne(orderDoc, { session });
    });
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 11000
    ) {
      const duplicateOrder = await ordersCol.findOne({ idempotencyKey: input.idempotencyKey });
      if (duplicateOrder) {
        const copy = { ...duplicateOrder } as unknown as Record<string, unknown>;
        delete copy._id;
        return { order: copy as unknown as OrderDoc, duplicate: true };
      }
    }
    throw error;
  } finally {
    await session.endSession();
  }

  // Fire server-side Lead event (NOT Purchase, because COD order is PENDING)
  void sendMetaCapiEvent({
    eventName: 'Lead',
    eventId: `lead_${orderId}`,
    eventSourceUrl: input.eventSourceUrl,
    userData: {
      phone,
      email,
      clientIpAddress: input.clientIp,
      clientUserAgent: input.userAgent,
    },
    customData: {
      currency: 'BDT',
      value: subtotal,
      num_items: totalQty,
      content_ids: itemSnapshots.map((i) => i.productId),
    },
  });

  if (orderStatus === 'CONFIRMED') {
    await sendConfirmedOrderPurchase(ordersCol, orderDoc);
  }

  return { order: orderDoc };
}

export async function getOrderForSuccessPage(orderId: string): Promise<OrderDoc | null> {
  if (!isDatabaseConfigured()) return null;
  const db = await getDb();
  const doc = await db.collection<OrderDoc>('orders').findOne({ orderId });
  if (!doc) return null;
  const copy = { ...doc } as unknown as Record<string, unknown>;
  delete copy._id;
  delete copy.gaClientId;
  delete copy.gaSessionId;
  delete copy.ga4PurchaseSent;
  delete copy.ga4PurchaseSentAt;
  delete copy.ga4PurchaseSending;
  delete copy.ga4PurchaseSendingAt;
  return copy as unknown as OrderDoc;
}

export async function trackOrderByIdAndPhone(
  orderId: string,
  phone: string
): Promise<OrderDoc | null> {
  if (!isDatabaseConfigured()) {
    throw new Error('DB_NOT_CONFIGURED');
  }
  const normalizedId = orderId.trim().toUpperCase();
  const normalizedPhone = normalizeBdPhone(phone);
  if (!normalizedId || !/^01[3-9]\d{8}$/.test(normalizedPhone)) {
    return null;
  }

  const db = await getDb();
  const doc = await db.collection<OrderDoc>('orders').findOne({
    orderId: normalizedId,
    phone: normalizedPhone,
  });

  if (!doc) return null;
  const copy = { ...doc } as unknown as Record<string, unknown>;
  delete copy._id;
  return copy as unknown as OrderDoc;
}

export async function updateOrderAdmin(params: {
  orderId: string;
  adminEmail: string;
  orderStatus?: OrderStatus;
  verificationStatus?: VerificationStatus;
  internalNotes?: string;
  failureReason?: OrderFailureReason | null;
}): Promise<OrderDoc | null> {
  if (!isDatabaseConfigured()) {
    throw new Error('DB_NOT_CONFIGURED');
  }

  const db = await getDb();
  const ordersCol = db.collection<OrderDoc>('orders');
  const existing = await ordersCol.findOne({ orderId: params.orderId });
  if (!existing) return null;

  const now = new Date().toISOString();
  const updates: Partial<OrderDoc> = { updatedAt: now };
  const historyNotes: string[] = [];

  if (params.orderStatus && params.orderStatus !== existing.orderStatus) {
    updates.orderStatus = params.orderStatus;
    historyNotes.push(`Order status: ${existing.orderStatus} → ${params.orderStatus}`);
  }
  if (params.verificationStatus && params.verificationStatus !== existing.verificationStatus) {
    updates.verificationStatus = params.verificationStatus;
    historyNotes.push(
      `Verification: ${existing.verificationStatus} → ${params.verificationStatus}`
    );
  }
  if (typeof params.internalNotes === 'string' && params.internalNotes !== existing.internalNotes) {
    updates.internalNotes = params.internalNotes.trim();
    historyNotes.push('Internal notes updated');
  }

  const resultingStatus = updates.orderStatus ?? existing.orderStatus;
  const isFailedDeliveryStatus = resultingStatus === 'CANCELLED' || resultingStatus === 'RETURNED';
  const resultingFailureReason = params.failureReason ?? existing.failureReason;
  const unsetFields: Record<string, ''> = {};
  if (isFailedDeliveryStatus) {
    if (!resultingFailureReason) {
      throw new Error('VALIDATION:Cancelled/returned order-এর কারণ নির্বাচন করুন।');
    }
    if (params.failureReason && params.failureReason !== existing.failureReason) {
      const wasConfirmed =
        ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'].includes(existing.orderStatus) ||
        existing.history?.some((entry) =>
          ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'].includes(entry.orderStatus ?? '')
        );
      if (
        CUSTOMER_FAULT_FAILURE_REASONS.includes(params.failureReason) &&
        !wasConfirmed
      ) {
        throw new Error('VALIDATION:কাস্টমার-সাইড delivery failure দিতে হলে order আগে CONFIRMED হতে হবে।');
      }
      updates.failureReason = params.failureReason;
      historyNotes.push(`Failure reason: ${params.failureReason}`);
    }
  } else if (existing.failureReason) {
    unsetFields.failureReason = '';
    historyNotes.push('Previous failure reason cleared after status changed');
  }

  if (
    isFailedDeliveryStatus &&
    (resultingFailureReason !== existing.failureReason || resultingStatus !== existing.orderStatus)
  ) {
    const totalQty = (existing.items || []).reduce((sum, item) => sum + (item.quantity || 0), 0);
    const isCustomerFault =
      resultingFailureReason !== undefined &&
      CUSTOMER_FAULT_FAILURE_REASONS.includes(resultingFailureReason);
    const risk = await calculateFraudRisk({
      ordersCol,
      phone: existing.phone,
      totalQty,
      subtotal: existing.subtotal,
      excludeOrderId: existing.orderId,
      includeCurrentCustomerFault: isCustomerFault,
    });
    updates.riskScore = risk.riskScore;
    updates.riskReasons = risk.riskReasons;
    historyNotes.push(`Fraud risk recalculated: ${risk.riskScore}`);
  } else if (!isFailedDeliveryStatus && existing.failureReason) {
    const totalQty = (existing.items || []).reduce((sum, item) => sum + (item.quantity || 0), 0);
    const risk = await calculateFraudRisk({
      ordersCol,
      phone: existing.phone,
      totalQty,
      subtotal: existing.subtotal,
      excludeOrderId: existing.orderId,
    });
    updates.riskScore = risk.riskScore;
    updates.riskReasons = risk.riskReasons;
  }

  const historyEntry: OrderHistoryEntry = {
    timestamp: now,
    actor: params.adminEmail,
    action: 'ADMIN_UPDATE',
    orderStatus: updates.orderStatus ?? existing.orderStatus,
    verificationStatus: updates.verificationStatus ?? existing.verificationStatus,
    note: historyNotes.join(' | ') || 'Reviewed order',
  };

  await ordersCol.updateOne(
    { orderId: params.orderId },
    {
      $set: updates,
      $push: { history: historyEntry },
      ...(Object.keys(unsetFields).length ? { $unset: unsetFields } : {}),
    }
  );

  await db.collection('auditLogs').insertOne({
    type: 'ORDER_UPDATE',
    orderId: params.orderId,
    actor: params.adminEmail,
    changes: updates,
    createdAt: now,
  });

  // Trigger Meta CAPI Purchase when an admin confirms the order, only once per order.
  if (params.orderStatus === 'CONFIRMED') {
    await sendConfirmedOrderPurchase(ordersCol, existing);
  }

  const updated = await ordersCol.findOne({ orderId: params.orderId });
  if (!updated) return null;
  const copy = { ...updated } as unknown as Record<string, unknown>;
  delete copy._id;
  return copy as unknown as OrderDoc;
}
