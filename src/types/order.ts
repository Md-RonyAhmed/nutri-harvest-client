export type DeliveryZone = 'dhaka' | 'outside-dhaka';

export type OrderStatus =
  | 'PENDING'
  | 'CONTACTING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'RETURNED';

export type VerificationStatus =
  | 'NOT_CONTACTED'
  | 'CONTACT_ATTEMPTED'
  | 'CUSTOMER_VERIFIED'
  | 'UNABLE_TO_REACH'
  | 'CUSTOMER_REFUSED'
  | 'SUSPECTED_FAKE';

export type OrderFailureReason =
  | 'CUSTOMER_REFUSED_NO_VALID_REASON'
  | 'CUSTOMER_UNREACHABLE_AFTER_CONFIRMATION'
  | 'CUSTOMER_CANCELLED_AFTER_CONFIRMATION'
  | 'CUSTOMER_DETAILS_INVALID'
  | 'COURIER_OR_DELIVERY_ISSUE'
  | 'PRODUCT_OR_QUALITY_ISSUE'
  | 'OTHER_VALID_REASON';

export interface CartItem {
  productId: string;
  variantId: string;
  slug?: string;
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
  district: string;
  address: string;
  email?: string;
  note?: string;
}

export interface OrderValidationErrors {
  customerName?: string;
  phone?: string;
  district?: string;
  address?: string;
  email?: string;
}

export interface OrderItemSnapshot {
  productId: string;
  variantId: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  image?: string;
}

export interface OrderHistoryEntry {
  timestamp: string;
  actor: string;
  action: string;
  orderStatus?: OrderStatus;
  verificationStatus?: VerificationStatus;
  note?: string;
}

export interface OrderDoc {
  orderId: string;
  idempotencyKey?: string;
  customerName: string;
  phone: string;
  district: string;
  address: string;
  email?: string;
  note?: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: 'COD';
  orderStatus: OrderStatus;
  verificationStatus: VerificationStatus;
  internalNotes?: string;
  failureReason?: OrderFailureReason;
  gaClientId?: string;
  gaSessionId?: number;
  ga4PurchaseSent?: boolean;
  ga4PurchaseSentAt?: string;
  ga4PurchaseSending?: boolean;
  ga4PurchaseSendingAt?: string;
  riskScore: number;
  riskReasons: string[];
  capiPurchaseSent?: boolean;
  capiPurchaseSentAt?: string;
  analyticsVisitorId?: string;
  utm?: Record<string, string>;
  history: OrderHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}
