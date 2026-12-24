import { BD_DISTRICTS } from '@/data/districts';
import { CartItem, OrderFormInput, OrderValidationErrors } from '@/types/order';
import type { Language } from '@/context/language-context';

export function formatBdt(amount: number | null, language: Language = 'bn'): string {
  if (amount === null) return language === 'bn' ? 'মূল্য কনফার্মযোগ্য' : 'Price to be confirmed';
  return `৳${amount.toLocaleString('en-BD')}`;
}

export function normalizeBdPhone(raw: string): string {
  const asciiDigits = raw.replace(/[০-৯]/g, (digit) =>
    String(digit.charCodeAt(0) - '০'.charCodeAt(0))
  );
  const cleaned = asciiDigits.replace(/[\s\-()]/g, '');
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

  if (!input.district || !BD_DISTRICTS.includes(input.district)) {
    errors.district = 'অনুগ্রহ করে আপনার জেলা নির্বাচন করুন।';
  }

  if (!input.address.trim() || input.address.trim().length < 6) {
    errors.address = 'অনুগ্রহ করে বিস্তারিত ডেলিভারি ঠিকানা লিখুন (বাড়ি, রোড, এলাকা)।';
  }

  if (input.email && input.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors.email = 'অনুগ্রহ করে সঠিক ইমেইল ঠিকানা দিন।';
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
