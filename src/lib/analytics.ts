'use client';

import { sendGAEvent } from '@next/third-parties/google';
import { analyticsConfig } from '@/config/analytics';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
  }
}

function makeEventId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

const ANALYTICS_VISITOR_KEY = 'nutriharvest_analytics_visitor';
const pendingOncePerSessionEvents = new Set<string>();

export interface GaClientContext {
  clientId: string;
  sessionId?: number;
}

let cachedGaClientContext: GaClientContext | undefined;
let pendingGaClientContext: Promise<GaClientContext | undefined> | null = null;

export function getGaClientContext(): Promise<GaClientContext | undefined> {
  if (cachedGaClientContext) return Promise.resolve(cachedGaClientContext);
  if (pendingGaClientContext) return pendingGaClientContext;
  if (!analyticsConfig.isGaEnabled || typeof window === 'undefined' || !window.gtag) {
    return Promise.resolve(undefined);
  }

  pendingGaClientContext = new Promise<GaClientContext | undefined>((resolve) => {
    let clientId: string | undefined;
    let sessionId: number | undefined;
    let clientResolved = false;
    let sessionResolved = false;
    let settled = false;

    const finish = () => {
      if (settled || !clientResolved || !sessionResolved) return;
      settled = true;
      window.clearTimeout(timeout);
      resolve(clientId ? { clientId, ...(sessionId ? { sessionId } : {}) } : undefined);
    };
    const timeout = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      resolve(clientId ? { clientId, ...(sessionId ? { sessionId } : {}) } : undefined);
    }, 400);

    window.gtag?.('get', analyticsConfig.gaMeasurementId, 'client_id', (value: unknown) => {
      if (typeof value === 'string' && /^\d+\.\d+$/.test(value)) clientId = value;
      clientResolved = true;
      finish();
    });
    window.gtag?.('get', analyticsConfig.gaMeasurementId, 'session_id', (value: unknown) => {
      const parsed = typeof value === 'number' ? value : Number(value);
      if (Number.isSafeInteger(parsed) && parsed > 0) sessionId = parsed;
      sessionResolved = true;
      finish();
    });
  }).then((context) => {
    if (context) cachedGaClientContext = context;
    pendingGaClientContext = null;
    return context;
  });

  return pendingGaClientContext!;
}

export function getAnalyticsVisitorId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const storage = window.sessionStorage;
    let visitorId = storage.getItem(ANALYTICS_VISITOR_KEY);
    if (!visitorId || !/^[\da-f-]{36}$/i.test(visitorId)) {
      visitorId = crypto.randomUUID();
      storage.setItem(ANALYTICS_VISITOR_KEY, visitorId);
    }
    return visitorId;
  } catch (error) {
    console.error(
      'Could not access anonymous analytics session:',
      error instanceof Error ? error.message : 'Unknown error'
    );
    return null;
  }
}

function sendAnonymousStorefrontEvent(
  eventType: 'page_view' | 'add_to_cart' | 'checkout_form_started' | 'order_submitted',
  oncePerSession = false
) {
  if (typeof window === 'undefined') return;

  try {
    const storage = window.sessionStorage;
    const visitorId = getAnalyticsVisitorId();
    if (!visitorId) return;

    const onceKey = `${ANALYTICS_VISITOR_KEY}:${eventType}`;
    if (
      oncePerSession &&
      (storage.getItem(onceKey) || pendingOncePerSessionEvents.has(onceKey))
    ) return;
    if (oncePerSession) pendingOncePerSessionEvents.add(onceKey);

    void fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventId: crypto.randomUUID(),
        visitorId,
        eventType,
      }),
      keepalive: true,
    }).then((response) => {
      if (!response.ok) {
        console.error(`Storefront analytics event failed (${response.status}).`);
        return;
      }
      if (oncePerSession) storage.setItem(onceKey, '1');
    }).catch((error: unknown) => {
      console.error(
        'Could not send storefront analytics event:',
        error instanceof Error ? error.message : 'Unknown error'
      );
    }).finally(() => {
      if (oncePerSession) pendingOncePerSessionEvents.delete(onceKey);
    });
  } catch (error) {
    console.error(
      'Could not prepare storefront analytics event:',
      error instanceof Error ? error.message : 'Unknown error'
    );
  }
}

function sendGa(eventName: string, params: Record<string, unknown>) {
  if (!analyticsConfig.isGaEnabled || typeof window === 'undefined') return;
  try {
    sendGAEvent('event', eventName, params);
  } catch {
    // Ignore analytics errors
  }
}

function sendFbqAndCapi(
  eventName: 'ViewContent' | 'AddToCart' | 'InitiateCheckout' | 'Contact',
  params?: Record<string, unknown>
) {
  if (typeof window === 'undefined') return;
  const eventId = makeEventId(eventName.toLowerCase());

  if (analyticsConfig.isMetaPixelEnabled) {
    try {
      if (typeof window.fbq === 'function') {
        window.fbq('track', eventName, params ?? {}, { eventID: eventId });
      }
    } catch {
      // Ignore pixel errors
    }
  }

  // Forward non-PII browser event to server CAPI endpoint for deduplicated tracking
  try {
    void fetch('/api/analytics/capi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventName,
        eventId,
        eventSourceUrl: window.location.href,
        customData: params ?? {},
      }),
      keepalive: true,
    }).then((response) => {
      if (!response.ok) {
        console.error(`Meta CAPI event failed (${response.status}).`);
      }
    }).catch((error: unknown) => {
      console.error(
        'Could not send Meta CAPI event:',
        error instanceof Error ? error.message : 'Unknown error'
      );
    });
  } catch {
    // Ignore CAPI errors
  }
}

/**
 * Centralized tracking facade.
 * Privacy & COD rule: Never pass raw PII or fire `Purchase` from browser.
 * `Purchase` is only triggered server-side after an admin confirms a COD order.
 */
export const trackEvent = {
  pageView() {
    sendAnonymousStorefrontEvent('page_view');
  },

  checkoutFormStarted() {
    sendAnonymousStorefrontEvent('checkout_form_started', true);
    void getGaClientContext();
  },

  viewProduct(productId: string, nameEn: string, category: string, price: number | null) {
    sendGa('view_item', {
      currency: 'BDT',
      value: price ?? 0,
      items: [{ item_id: productId, item_name: nameEn, item_category: category, ...(price !== null ? { price } : {}) }],
    });
    sendFbqAndCapi('ViewContent', {
      content_ids: [productId],
      content_name: nameEn,
      content_category: category,
      content_type: 'product',
      currency: 'BDT',
      ...(price !== null ? { value: price } : {}),
    });
  },

  addToCart(productId: string, nameEn: string, variantLabel: string, qty: number, price: number | null) {
    sendAnonymousStorefrontEvent('add_to_cart');
    sendGa('add_to_cart', {
      currency: 'BDT',
      value: (price ?? 0) * qty,
      items: [
        {
          item_id: productId,
          item_name: nameEn,
          item_variant: variantLabel,
          ...(price !== null ? { price } : {}),
          quantity: qty,
        },
      ],
    });
    sendFbqAndCapi('AddToCart', {
      content_ids: [productId],
      content_name: `${nameEn} (${variantLabel})`,
      content_type: 'product',
      currency: 'BDT',
      num_items: qty,
      ...(price !== null ? { value: price * qty } : {}),
    });
  },

  beginCheckout(
    items: { productId: string; name: string; variant: string; quantity: number; price: number | null }[],
    subtotal: number
  ) {
    sendGa('begin_checkout', {
      currency: 'BDT',
      value: subtotal,
      items: items.map((item) => ({
        item_id: item.productId,
        item_name: item.name,
        item_variant: item.variant,
        ...(item.price !== null ? { price: item.price } : {}),
        quantity: item.quantity,
      })),
    });
    sendFbqAndCapi('InitiateCheckout', {
      num_items: items.reduce((count, item) => count + item.quantity, 0),
      currency: 'BDT',
      ...(subtotal > 0 ? { value: subtotal } : {}),
    });
  },

  orderSubmittedLead(
    orderId: string,
    items: { productId: string; name: string; variant: string; quantity: number; price: number | null }[],
    subtotal: number
  ) {
    const itemCount = items.reduce((count, item) => count + item.quantity, 0);
    sendGa('generate_lead', {
      currency: 'BDT',
      value: subtotal,
      item_count: itemCount,
      transaction_id: orderId,
      items: items.map((item) => ({
        item_id: item.productId,
        item_name: item.name,
        item_variant: item.variant,
        ...(item.price !== null ? { price: item.price } : {}),
        quantity: item.quantity,
      })),
    });
    if (analyticsConfig.isMetaPixelEnabled && typeof window !== 'undefined' && window.fbq) {
      try {
        window.fbq(
          'track',
          'Lead',
          {
            content_name: 'COD Order Request',
            currency: 'BDT',
            num_items: itemCount,
            ...(subtotal > 0 ? { value: subtotal } : {}),
          },
          { eventID: `lead_${orderId}` }
        );
      } catch {
        // Ignore
      }
    }
  },

  contactClick(channel: 'whatsapp' | 'messenger' | 'call', location: string) {
    sendGa('contact_click', { channel, location });
    sendFbqAndCapi('Contact', { content_name: channel, content_category: location });
  },

  ctaClick(label: string, location: string) {
    sendGa('cta_click', { cta_label: label, location });
  },
};
