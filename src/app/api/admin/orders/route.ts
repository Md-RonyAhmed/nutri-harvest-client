import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getDb, isDatabaseConfigured } from '@/lib/db';
import { OrderDoc } from '@/types/order';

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
