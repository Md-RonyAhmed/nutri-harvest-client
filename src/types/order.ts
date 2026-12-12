export type DeliveryZone = 'dhaka' | 'outside-dhaka';

export interface CartItem {
  productId: string;
  variantId: string;
  nameBn: string;
  nameEn: string;
  variantLabel: string;
  unitPrice: number | null;
  quantity: number;
  image?: string;
}

export interface OrderFormInput {
  customerName: string;
  phone: string;
  deliveryZone: DeliveryZone;
  district: string;
  address: string;
  note?: string;
}

export interface OrderValidationErrors {
  customerName?: string;
  phone?: string;
}
