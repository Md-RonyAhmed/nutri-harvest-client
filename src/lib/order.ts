import { buildWhatsAppUrl } from '@/config/contact';
import { siteConfig } from '@/config/site';
import { formatUtmReference, getStoredUtmParams } from '@/lib/utm';
import { CartItem, OrderFormInput, OrderValidationErrors } from '@/types/order';

export function formatBdt(amount: number | null): string {
  if (amount === null) return 'মূল্য কনফার্মযোগ্য';
  return `৳${amount.toLocaleString('en-BD')}`;
}

export function normalizeBdPhone(raw: string): string {
  const cleaned = raw.replace(/[\s\-()]/g, '');
  if (cleaned.startsWith('+88')) return cleaned.slice(3);
  if (cleaned.startsWith('880')) return cleaned.slice(2);
  return cleaned;
}

export function validateOrderForm(input: OrderFormInput): OrderValidationErrors {
  const errors: OrderValidationErrors = {};

  if (!input.customerName.trim() || input.customerName.trim().length < 2) {
    errors.customerName = 'অনুগ্রহ করে আপনার পুরো নাম লিখুন।';
  }

  const normalizedPhone = normalizeBdPhone(input.phone);
  if (!/^01[3-9]\d{8}$/.test(normalizedPhone)) {
    errors.phone = 'সঠিক ১১ ডিজিটের বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।';
  }

  return errors;
}

export function calculateCartTotals(items: CartItem[]) {
  let subtotal = 0;
  let hasUnpricedItems = false;
  let totalCount = 0;

  for (const item of items) {
    totalCount += item.quantity;
    if (item.unitPrice === null) {
      hasUnpricedItems = true;
    } else {
      subtotal += item.unitPrice * item.quantity;
    }
  }

  return { subtotal, hasUnpricedItems, totalCount };
}

export function buildOrderWhatsAppMessage(items: CartItem[], form: OrderFormInput): string {
  const { subtotal, hasUnpricedItems } = calculateCartTotals(items);
  const zoneLabel = form.deliveryZone === 'dhaka' ? 'ঢাকা সিটি' : 'ঢাকার বাইরে (সারাদেশ)';
  const utmRef = formatUtmReference(getStoredUtmParams());

  const lines: string[] = [
    `*${siteConfig.brandName} — নতুন অর্ডার রিকোয়েস্ট*`,
    `(${siteConfig.primarySlogan})`,
    '',
    '*অর্ডারকৃত পণ্য:*',
  ];

  items.forEach((item, index) => {
    const linePrice =
      item.unitPrice !== null
        ? `= ৳${(item.unitPrice * item.quantity).toLocaleString('en-BD')}`
        : '(মূল্য কনফার্মযোগ্য)';
    lines.push(`${index + 1}. ${item.nameEn} (${item.variantLabel}) × ${item.quantity} ${linePrice}`);
  });

  lines.push('');
  if (hasUnpricedItems && subtotal === 0) {
    lines.push('*সাবটোটাল:* কনফার্মেশনের সময় নির্ধারিত হবে');
  } else if (hasUnpricedItems) {
    lines.push(`*আনুমানিক সাবটোটাল:* ৳${subtotal.toLocaleString('en-BD')} (+ কনফার্মযোগ্য পণ্য)`);
  } else {
    lines.push(`*সাবটোটাল:* ৳${subtotal.toLocaleString('en-BD')}`);
  }

  lines.push(`*ডেলিভারি এলাকা:* ${zoneLabel}`);
  lines.push(`*জেলা:* ${form.district}`);
  lines.push('');
  lines.push('*ক্রেতার তথ্য:*');
  lines.push(`নাম: ${form.customerName.trim()}`);
  lines.push(`মোবাইল: ${normalizeBdPhone(form.phone)}`);
  if (form.address.trim()) {
    lines.push(`ঠিকানা: ${form.address.trim()}`);
  }
  if (form.note?.trim()) {
    lines.push(`নোট: ${form.note.trim()}`);
  }

  if (utmRef) {
    lines.push('');
    lines.push(`Ref: ${utmRef}`);
  }

  return lines.join('\n');
}

export function createOrderWhatsAppHandoff(items: CartItem[], form: OrderFormInput) {
  const message = buildOrderWhatsAppMessage(items, form);
  const whatsappUrl = buildWhatsAppUrl(message);
  return { message, whatsappUrl };
}
