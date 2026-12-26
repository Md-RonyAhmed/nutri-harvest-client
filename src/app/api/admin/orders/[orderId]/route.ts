import { after, NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { emitRealtimeEvent } from '@/lib/realtime';
import { updateOrderAdmin } from '@/lib/services/orders';
import { OrderFailureReason, OrderStatus, VerificationStatus } from '@/types/order';
import { sendConfirmedOrderGa4Purchase } from '@/lib/ga4-purchase';

const VALID_ORDER_STATUSES: OrderStatus[] = [
  'PENDING',
  'CONTACTING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'RETURNED',
];

const VALID_VERIFICATION_STATUSES: VerificationStatus[] = [
  'NOT_CONTACTED',
  'CONTACT_ATTEMPTED',
  'CUSTOMER_VERIFIED',
  'UNABLE_TO_REACH',
  'CUSTOMER_REFUSED',
  'SUSPECTED_FAKE',
];

const VALID_FAILURE_REASONS: OrderFailureReason[] = [
  'CUSTOMER_REFUSED_NO_VALID_REASON',
  'CUSTOMER_UNREACHABLE_AFTER_CONFIRMATION',
  'CUSTOMER_CANCELLED_AFTER_CONFIRMATION',
  'CUSTOMER_DETAILS_INVALID',
  'COURIER_OR_DELIVERY_ISSUE',
  'PRODUCT_OR_QUALITY_ISSUE',
  'OTHER_VALID_REASON',
];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ orderId: string }> }
) {
  let admin;
  try {
    admin = await requireAdmin();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { orderId } = await context.params;
    const body = await request.json();

    const orderStatus = body.orderStatus as OrderStatus | undefined;
    const verificationStatus = body.verificationStatus as VerificationStatus | undefined;
    const failureReason = body.failureReason as OrderFailureReason | null | undefined;
    const internalNotes = typeof body.internalNotes === 'string' ? body.internalNotes : undefined;

    if (orderStatus && !VALID_ORDER_STATUSES.includes(orderStatus)) {
      return NextResponse.json({ error: 'Invalid orderStatus' }, { status: 400 });
    }
    if (verificationStatus && !VALID_VERIFICATION_STATUSES.includes(verificationStatus)) {
      return NextResponse.json({ error: 'Invalid verificationStatus' }, { status: 400 });
    }
    if (failureReason && !VALID_FAILURE_REASONS.includes(failureReason)) {
      return NextResponse.json({ error: 'Invalid failureReason' }, { status: 400 });
    }

    const updated = await updateOrderAdmin({
      orderId,
      adminEmail: admin.email,
      orderStatus,
      verificationStatus,
      failureReason,
      internalNotes,
    });

    if (!updated) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }
    if (orderStatus === 'CONFIRMED') {
      after(() => sendConfirmedOrderGa4Purchase(updated.orderId));
    }

    await emitRealtimeEvent(
      'order:updated',
      {
        orderId: updated.orderId,
        orderStatus: updated.orderStatus,
        verificationStatus: updated.verificationStatus,
      },
      'admin'
    );
    await emitRealtimeEvent(
      'order:updated',
      { orderId: updated.orderId, orderStatus: updated.orderStatus },
      `order:${updated.orderId}`
    );

    return NextResponse.json({ order: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown';
    if (message.startsWith('VALIDATION:')) {
      return NextResponse.json({ error: message.replace('VALIDATION:', '') }, { status: 400 });
    }
    console.error('PATCH /api/admin/orders error:', message);
    return NextResponse.json({ error: 'অর্ডার আপডেট করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}
