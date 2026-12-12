'use client';

import { sendGAEvent } from '@next/third-parties/google';
import { analyticsConfig } from '@/config/analytics';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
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

function sendFbq(eventName: string, params?: Record<string, unknown>) {
  if (!analyticsConfig.isMetaPixelEnabled || typeof window === 'undefined') return;
  try {
    if (typeof window.fbq === 'function') {
      window.fbq('track', eventName, params ?? {});
    }
  } catch {
    // Ignore analytics errors
  }
}

/**
 * Centralized tracking facade.
 * Privacy rule: Never pass PII (customer name, phone, address) or fire `Purchase` from static frontend.
 */
export const trackEvent = {
  viewProduct(productId: string, nameEn: string, category: string, price: number | null) {
    sendGa('view_item', {
      currency: 'BDT',
      value: price ?? 0,
      items: [{ item_id: productId, item_name: nameEn, item_category: category }],
    });
    sendFbq('ViewContent', {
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
    sendFbq('AddToCart', {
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
    sendFbq('InitiateCheckout', {
      num_items: itemCount,
      currency: 'BDT',
      ...(subtotal > 0 ? { value: subtotal } : {}),
    });
  },

  /**
   * Fired when customer submits the order form and is handed off to WhatsApp.
   * Fires GA4 `generate_lead` and Meta `Lead` (NOT `Purchase`).
   */
  orderHandoffLead(itemCount: number, subtotal: number, deliveryZone: string) {
    sendGa('generate_lead', {
      currency: 'BDT',
      value: subtotal,
      item_count: itemCount,
      delivery_zone: deliveryZone,
      handoff_channel: 'whatsapp',
    });
    sendFbq('Lead', {
      content_name: 'WhatsApp Order Request',
      currency: 'BDT',
      num_items: itemCount,
      ...(subtotal > 0 ? { value: subtotal } : {}),
    });
  },

  contactClick(channel: 'whatsapp' | 'messenger' | 'call', location: string) {
    sendGa('contact_click', {
      channel,
      location,
    });
    sendFbq('Contact', {
      content_name: channel,
      content_category: location,
    });
  },

  ctaClick(label: string, location: string) {
    sendGa('cta_click', {
      cta_label: label,
      location,
    });
  },
};
