import { NextRequest, NextResponse } from 'next/server';
import { emitRealtimeEvent } from '@/lib/realtime';
import { createOrderInDb } from '@/lib/services/orders';
import {
  recordStorefrontAnalyticsEvent,
  updateAbandonedCheckoutStatus,
} from '@/lib/services/storefront-analytics';

const UUID_PATTERN = /^[\da-f]{8}-[\da-f]{4}-[1-8][\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid order details.' }, { status: 400 });
    }
    const visitorId = body.visitorId;
    if (visitorId !== undefined && (typeof visitorId !== 'string' || !UUID_PATTERN.test(visitorId))) {
      return NextResponse.json({ error: 'Invalid visitor session.' }, { status: 400 });
    }

    const clientIp =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      undefined;
    const userAgent = request.headers.get('user-agent') || undefined;
    const eventSourceUrl = request.headers.get('referer') || undefined;

    const result = await createOrderInDb({
      customerName: String(body.customerName ?? ''),
      phone: String(body.phone ?? ''),
      district: String(body.district ?? ''),
      address: String(body.address ?? ''),
      email: body.email ? String(body.email) : undefined,
      note: body.note ? String(body.note) : undefined,
      idempotencyKey: typeof body.idempotencyKey === 'string' ? body.idempotencyKey : '',
      items: Array.isArray(body.items) ? body.items : [],
      utm: body.utm && typeof body.utm === 'object' ? body.utm : undefined,
      clientIp,
      userAgent,
      eventSourceUrl,
      visitorId,
      gaClientId:
        typeof body.gaClientId === 'string' &&
        body.gaClientId.length <= 128 &&
        /^\d+\.\d+$/.test(body.gaClientId)
          ? body.gaClientId
          : undefined,
      gaSessionId:
        typeof body.gaSessionId === 'number' &&
        Number.isSafeInteger(body.gaSessionId) &&
        body.gaSessionId > 0
          ? body.gaSessionId
          : undefined,
    });

    if (visitorId) {
      await updateAbandonedCheckoutStatus(visitorId, 'submitted');
      await recordStorefrontAnalyticsEvent({
        eventId: `order_submitted_${result.order.orderId}`,
        visitorId,
        eventType: 'order_submitted',
      });
    }

    if (!result.duplicate) {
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
    }

    return NextResponse.json(
      {
        orderId: result.order.orderId,
        orderStatus: result.order.orderStatus,
        totalAmount: result.order.totalAmount,
        duplicate: Boolean(result.duplicate),
      },
      { status: result.duplicate ? 200 : 201 }
    );
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    if (msg.startsWith('VALIDATION:')) {
      return NextResponse.json({ error: msg.replace('VALIDATION:', '') }, { status: 400 });
    }
    if (msg === 'DB_NOT_CONFIGURED') {
      return NextResponse.json(
        {
          error:
            'সার্ভার ডাটাবেস এখনো কনফিগার করা হয়নি। অনুগ্রহ করে অ্যাডমিনের সাথে যোগাযোগ করুন অথবা WhatsApp-এ অর্ডার করুন।',
        },
        { status: 503 }
      );
    }
    console.error('POST /api/orders error:', msg);
    return NextResponse.json(
      { error: 'অর্ডার জমা দিতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।' },
      { status: 500 }
    );
  }
}
