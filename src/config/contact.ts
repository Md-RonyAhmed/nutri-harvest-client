const rawWhatsapp = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '').replace(/[^\d]/g, '');
const rawPhone = (process.env.NEXT_PUBLIC_PHONE_NUMBER ?? '').trim();
const rawMessenger = (process.env.NEXT_PUBLIC_MESSENGER_URL ?? '').trim();
const rawFacebook = (process.env.NEXT_PUBLIC_FACEBOOK_PAGE_URL ?? '').trim();

export const contactConfig = {
  whatsappNumber: rawWhatsapp,
  phoneNumber: rawPhone,
  messengerUrl: rawMessenger,
  facebookPageUrl: rawFacebook,
  hasWhatsapp: rawWhatsapp.length >= 10,
  hasPhone: rawPhone.length >= 8,
  hasMessenger: rawMessenger.startsWith('http'),
  hasFacebook: rawFacebook.startsWith('http'),
} as const;

export function buildWhatsAppUrl(message: string): string | null {
  if (!contactConfig.hasWhatsapp) return null;
  return `https://wa.me/${contactConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildInquiryWhatsAppUrl(productName?: string): string | null {
  const baseMessage = productName
    ? `আসসালামু আলাইকুম NutriHarvest, আমি "${productName}" সম্পর্কে জানতে ও অর্ডার করতে চাই।`
    : 'আসসালামু আলাইকুম NutriHarvest, আমি আপনাদের পণ্য সম্পর্কে জানতে ও অর্ডার করতে চাই।';
  return buildWhatsAppUrl(baseMessage);
}

export function buildCallHref(): string | null {
  if (!contactConfig.hasPhone) return null;
  return `tel:${contactConfig.phoneNumber}`;
}
