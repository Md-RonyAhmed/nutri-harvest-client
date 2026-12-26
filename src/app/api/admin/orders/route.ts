import { NextRequest, NextResponse } from 'next/server';
import { after } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { isDatabaseConfigured, getDb } from '@/lib/db';
import { emitRealtimeEvent } from '@/lib/realtime';
import { createOrderInDb } from '@/lib/services/orders';
import {
  recordStorefrontAnalyticsEvent,
  updateAbandonedCheckoutStatus,
} from '@/lib/services/storefront-analytics';
import { OrderDoc } from '@/types/order';
import { sendConfirmedOrderGa4Purchase } from '@/lib/ga4-purchase';

const UUID_PATTERN = /^[\da-f]{8}-([\da-f]{4}-){3}[\da-f]{12}$/i;

export async function POST(request: NextRequest) {
  let admin;
  try {
    admin = await requireAdmin();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
  }

  try {
    const body: unknown = await request.json();
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
    }
    const data = body as Record<string, unknown>;
    const allowedFields = new Set([
      'visitorId',
      'idempotencyKey',
      'customerName',
      'phone',
      'district',
      'address',
      'items',
    ]);
    if (
      Object.keys(data).some((key) => !allowedFields.has(key)) ||
      typeof data.visitorId !== 'string' ||
      !UUID_PATTERN.test(data.visitorId) ||
      typeof data.idempotencyKey !== 'string' ||
      !UUID_PATTERN.test(data.idempotencyKey) ||
      typeof data.customerName !== 'string' ||
      typeof data.phone !== 'string' ||
      typeof data.district !== 'string' ||
      typeof data.address !== 'string' ||
      !Array.isArray(data.items) ||
      data.items.length === 0 ||
      data.items.length > 50 ||
      !data.items.every(
        (item) =>
          typeof item === 'object' &&
          item !== null &&
          !Array.isArray(item) &&
          typeof item.productId === 'string' &&
          typeof item.variantId === 'string' &&
          typeof item.quantity === 'number'
      )
    ) {
      return NextResponse.json({ error: 'Invalid order details.' }, { status: 400 });
    }

    const result = await createOrderInDb(
      {
        customerName: data.customerName,
        phone: data.phone,
        district: data.district,
        address: data.address,
        idempotencyKey: data.idempotencyKey,
        items: data.items,
        visitorId: data.visitorId,
      },
      {
        initialOrderStatus: 'CONFIRMED',
        initialVerificationStatus: 'CUSTOMER_VERIFIED',
        actor: admin.email,
        historyNote: 'Order confirmed by phone from an incomplete checkout follow-up.',
      }
    );

    await updateAbandonedCheckoutStatus(data.visitorId, 'submitted');
    await recordStorefrontAnalyticsEvent({
      eventId: `order_submitted_${result.order.orderId}`,
      visitorId: data.visitorId,
      eventType: 'order_submitted',
    });
    if (!result.duplicate) {
      const db = await getDb();
      await db.collection('auditLogs').insertOne({
        type: 'ORDER_CREATED_FROM_FOLLOW_UP',
        orderId: result.order.orderId,
        actor: admin.email,
        createdAt: new Date().toISOString(),
      });
      await emitRealtimeEvent(
        'order:created',
        {
          orderId: result.order.orderId,
          orderStatus: result.order.orderStatus,
          totalAmount: result.order.totalAmount,
          district: result.order.district,
          createdAt: result.order.createdAt,
        },
        'admin'
      );
      after(() => sendConfirmedOrderGa4Purchase(result.order.orderId));
    }

    return NextResponse.json({ order: result.order }, { status: result.duplicate ? 200 : 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    if (message.startsWith('VALIDATION:')) {
      return NextResponse.json({ error: message.replace('VALIDATION:', '') }, { status: 400 });
    }
    console.error('POST /api/admin/orders error:', message);
    return NextResponse.json({ error: 'Could not create confirmed order.' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const status = (searchParams.get('status') || '').trim();
    const q = (searchParams.get('q') || '').trim();
    const dateFrom = (searchParams.get('dateFrom') || '').trim();
    const dateTo = (searchParams.get('dateTo') || '').trim();
    const page = Math.max(1, Number(searchParams.get('page') || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 25)));

    const filter: Record<string, unknown> = {};
    if (status && status !== 'ALL') {
      filter.orderStatus = status;
    }
    if (q) {
      filter.$or = [
        { orderId: { $regex: q, $options: 'i' } },
        { customerName: { $regex: q, $options: 'i' } },
        { phone: { $regex: q, $options: 'i' } },
        { district: { $regex: q, $options: 'i' } },
      ];
    }
    if (dateFrom || dateTo) {
      const range: Record<string, string> = {};
      if (dateFrom) range.$gte = new Date(dateFrom).toISOString();
      if (dateTo) {
        const end = new Date(dateTo);
        end.setUTCHours(23, 59, 59, 999);
        range.$lte = end.toISOString();
      }
      filter.createdAt = range;
    }

    const db = await getDb();
    const ordersCol = db.collection<OrderDoc>('orders');

    const [total, rawOrders] = await Promise.all([
      ordersCol.countDocuments(filter),
      ordersCol
        .find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray(),
    ]);

    const orders = rawOrders.map((o) => {
      const copy = { ...o } as unknown as Record<string, unknown>;
      delete copy._id;
      return copy;
    });

    return NextResponse.json({
      orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error('GET /api/admin/orders error:', error instanceof Error ? error.message : 'Unknown');
    return NextResponse.json({ error: 'অর্ডার তালিকা লোড করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}
