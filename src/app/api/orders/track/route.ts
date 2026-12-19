import { NextRequest, NextResponse } from 'next/server';
import { signRealtimeToken } from '@/lib/realtime-token.mjs';
import { getRealtimeTokenSecret, isRealtimeConfigured } from '@/lib/realtime-redis';
import { trackOrderByIdAndPhone } from '@/lib/services/orders';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const orderId = String(body.orderId ?? '').trim();
    const phone = String(body.phone ?? '').trim();

    if (!orderId || !phone) {
      return NextResponse.json(
        { error: 'অর্ডার আইডি এবং মোবাইল নম্বর দুটিই প্রদান করুন।' },
        { status: 400 }
      );
    }

    const order = await trackOrderByIdAndPhone(orderId, phone);
    if (!order) {
      return NextResponse.json(
        { error: 'প্রদত্ত অর্ডার আইডি ও মোবাইল নম্বরের সাথে কোনো অর্ডার পাওয়া যায়নি।' },
        { status: 404 }
      );
    }

    const socketSecret = getRealtimeTokenSecret();
    const socketToken =
      isRealtimeConfigured() && socketSecret && socketSecret.length >= 32
        ? signRealtimeToken({ orderId: order.orderId }, socketSecret, 5 * 60)
        : null;

    // Return only customer-safe fields (never internalNotes, riskScore, riskReasons, etc.)
    return NextResponse.json({
      socketToken,
      order: {
        orderId: order.orderId,
        customerName: order.customerName,
        district: order.district,
        address: order.address,
        items: order.items,
        subtotal: order.subtotal,
        deliveryCharge: order.deliveryCharge,
        totalAmount: order.totalAmount,
        paymentMethod: order.paymentMethod,
        orderStatus: order.orderStatus,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
      },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    if (msg === 'DB_NOT_CONFIGURED') {
      return NextResponse.json(
        { error: 'অর্ডার ট্র্যাকিং সেবা সাময়িকভাবে অনুপলব্ধ।' },
        { status: 503 }
      );
    }
    console.error('POST /api/orders/track error:', msg);
    return NextResponse.json({ error: 'অর্ডার খুঁজতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}
