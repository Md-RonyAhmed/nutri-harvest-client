import { OrderStatus } from '@/types/order';

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'admin';
  passwordHash: string;
  createdAt: string;
}

export interface AdminSessionPayload {
  userId: string;
  email: string;
  name: string;
  role: 'admin';
  exp: number;
}

export interface DashboardStats {
  totalOrders: number;
  pendingOrders: number;
  contactingOrders: number;
  confirmedOrders: number;
  processingOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  returnedOrders: number;
  deliveredSalesTotal: number;
  pipelineSalesTotal: number;
  averageOrderValue: number;
  deliveredRate: number;
  totalProducts: number;
  activeProducts: number;
  comboProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalInventoryUnits: number;
  uniqueCustomers: number;
  repeatCustomers: number;
  highRiskOrders: number;
}

export interface StorefrontAnalyticsStats {
  visitorSessions: number;
  pageViews: number;
  addToCartActions: number;
  cartSessions: number;
  checkoutFormStarts: number;
  submittedCheckouts: number;
  unsubmittedCheckouts: number;
}

export interface AbandonedCheckoutContact {
  visitorId: string;
  name: string;
  phone: string;
  collectedAt: string;
  lastUpdatedAt: string;
  lastOutcome?: 'no_answer' | 'call_later';
  lastContactAt?: string;
}

export interface DailyMetricPoint {
  date: string;
  label: string;
  orders: number;
  deliveredOrders: number;
  deliveredRevenue: number;
  pipelineRevenue: number;
}

export interface StatusBreakdownItem {
  status: OrderStatus;
  count: number;
  amount: number;
}

export interface ProductPerformanceItem {
  productId: string;
  nameBn: string;
  unitsSold: number;
  revenue: number;
  orderCount: number;
}

export interface DistrictInsightItem {
  district: string;
  orders: number;
  revenue: number;
}

export interface CustomerInsightItem {
  phone: string;
  customerName: string;
  district: string;
  orderCount: number;
  totalSpent: number;
  lastOrderAt: string;
}

export interface AuditLogItem {
  type: string;
  orderId?: string;
  productId?: string;
  actor: string;
  createdAt: string;
}
