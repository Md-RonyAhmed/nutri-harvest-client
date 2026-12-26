import { getDb } from '@/lib/db';
import { analyticsConfig } from '@/config/analytics';
import { OrderDoc } from '@/types/order';

const GA4_MEASUREMENT_PROTOCOL_URL = 'https://www.google-analytics.com/mp/collect';
const STALE_SEND_CLAIM_MS = 2 * 60 * 1000;
const SESSION_ATTRIBUTION_WINDOW_MS = 24 * 60 * 60 * 1000;

export async function sendConfirmedOrderGa4Purchase(orderId: string): Promise<void> {
  const apiSecret = process.env.GA4_API_SECRET?.trim();
  const measurementId = analyticsConfig.gaMeasurementId;
  if (!analyticsConfig.isGaEnabled || !apiSecret) return;

  try {
    const db = await getDb();
    const orders = db.collection<OrderDoc>('orders');
    const now = new Date();
    const claim = await orders.updateOne(
      {
        orderId,
        ga4PurchaseSent: { $ne: true },
        $or: [
          { ga4PurchaseSending: { $ne: true } },
          { ga4PurchaseSendingAt: { $lt: new Date(now.getTime() - STALE_SEND_CLAIM_MS).toISOString() } },
        ],
      },
      {
        $set: {
          ga4PurchaseSending: true,
          ga4PurchaseSendingAt: now.toISOString(),
        },
      }
    );
    if (claim.matchedCount === 0) return;

    const releaseClaim = async () => {
      await orders.updateOne(
        { orderId, ga4PurchaseSent: { $ne: true } },
        { $unset: { ga4PurchaseSending: '', ga4PurchaseSendingAt: '' } }
      );
    };

    const order = await orders.findOne({ orderId, ga4PurchaseSending: true });
    if (!order?.gaClientId) {
      await releaseClaim();
      return;
    }

    const params: Record<string, unknown> = {
      transaction_id: order.orderId,
      currency: 'BDT',
      value: order.totalAmount,
      shipping: order.deliveryCharge,
      engagement_time_msec: 1,
      items: order.items.map((item) => ({
        item_id: item.productId,
        item_name: item.nameEn,
        item_variant: item.variantLabel,
        price: item.unitPrice,
        quantity: item.quantity,
      })),
    };

    if (order.gaSessionId) {
      const sessionAgeMs = Date.now() - order.gaSessionId * 1000;
      if (sessionAgeMs >= 0 && sessionAgeMs <= SESSION_ATTRIBUTION_WINDOW_MS) {
        params.session_id = order.gaSessionId;
      }
    }

    const url = new URL(GA4_MEASUREMENT_PROTOCOL_URL);
    url.searchParams.set('measurement_id', measurementId);
    url.searchParams.set('api_secret', apiSecret);
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: order.gaClientId,
        events: [{ name: 'purchase', params }],
      }),
      cache: 'no-store',
    });

    if (!response.ok) {
      console.error(`GA4 purchase event failed (${response.status}) for order ${orderId}.`);
      await releaseClaim();
      return;
    }

    await orders.updateOne(
      { orderId, ga4PurchaseSent: { $ne: true } },
      {
        $set: { ga4PurchaseSent: true, ga4PurchaseSentAt: new Date().toISOString() },
        $unset: {
          ga4PurchaseSending: '',
          ga4PurchaseSendingAt: '',
          gaClientId: '',
          gaSessionId: '',
        },
      }
    );
  } catch (error) {
    console.error(
      `Could not send GA4 purchase event for order ${orderId}:`,
      error instanceof Error ? error.message : 'Unknown error'
    );
  }
}
