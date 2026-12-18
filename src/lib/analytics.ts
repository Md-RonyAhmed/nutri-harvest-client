'use client';

import { sendGAEvent } from '@next/third-parties/google';
import { analyticsConfig } from '@/config/analytics';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

function makeEventId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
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
    });
  } catch {
    // Ignore CAPI errors
  }
}

/**
 * Centralized tracking facade.
 * Privacy & COD rule: Never pass raw PII or fire `Purchase` from browser.
 * `Purchase` is only triggered server-side when an order reaches `DELIVERED`.
 */
export const trackEvent = {
  viewProduct(productId: string, nameEn: string, category: string, price: number | null) {
    sendGa('view_item', {
      currency: 'BDT',
      value: price ?? 0,
      items: [{ item_id: productId, item_name: nameEn, item_category: category }],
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
    sendGa('add_to_cart', {
      currency: 'BDT',
      value: (price ?? 0) * qty,
      items: [
        {
          item_id: productId,
          item_name: nameEn,
          item_variant: variantLabel,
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

  beginCheckout(itemCount: number, subtotal: number) {
    sendGa('begin_checkout', {
      currency: 'BDT',
      value: subtotal,
      item_count: itemCount,
    });
    sendFbqAndCapi('InitiateCheckout', {
      num_items: itemCount,
      currency: 'BDT',
      ...(subtotal > 0 ? { value: subtotal } : {}),
    });
  },

  orderSubmittedLead(orderId: string, itemCount: number, subtotal: number) {
    sendGa('generate_lead', {
      currency: 'BDT',
      value: subtotal,
      item_count: itemCount,
      transaction_id: orderId,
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
