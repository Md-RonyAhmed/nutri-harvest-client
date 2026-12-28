'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  ClipboardX,
  Download,
  Eye,
  ExternalLink,
  FilePenLine,
  FolderTree,
  LayoutDashboard,
  LogOut,
  MapPin,
  Minus,
  MousePointerClick,
  Package,
  Phone,
  Plus,
  Radio,
  RefreshCw,
  Search,
  ShoppingCart,
  Trash2,
  TrendingUp,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { WhatsAppIcon } from '@/components/icons/brand-icons';
import {
  AdminAnalyticsSkeleton,
  AdminAuditSkeleton,
  AdminCategoriesSkeleton,
  AdminOrdersSkeleton,
  AdminOverviewSkeleton,
  AdminProductsSkeleton,
} from '@/components/admin/admin-dashboard-skeletons';
import {
  OrderStatusBreakdownChart,
  RevenueTrendChart,
  StorefrontFunnelChart,
} from '@/components/admin/admin-charts';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { LanguageToggle } from '@/components/layout/language-toggle';
import { useLanguage } from '@/context/language-context';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { getMediaUrl } from '@/lib/media';
import { formatBdt } from '@/lib/order';
import { BD_DISTRICTS } from '@/data/districts';
import { connectRealtime } from '@/lib/realtime-client';
import {
  AuditLogItem,
  AbandonedCheckoutContact,
  CustomerInsightItem,
  DailyMetricPoint,
  DashboardStats,
  DistrictInsightItem,
  ProductPerformanceItem,
  StatusBreakdownItem,
  StorefrontAnalyticsStats,
} from '@/types/admin';
import { OrderDoc, OrderFailureReason, OrderStatus, VerificationStatus } from '@/types/order';
import { CategoryDoc, Product } from '@/types/product';
import { getDistrictLabel } from '@/data/districts';
import { getCategoryLabel } from '@/data/category-labels';

type AdminTab = 'overview' | 'orders' | 'analytics' | 'products' | 'categories' | 'audit';
type InventoryFilter = 'all' | 'combos' | 'low' | 'out';
type FollowUpOrderItemDraft = { productId: string; variantId: string; quantity: number };

const ORDER_STATUSES: OrderStatus[] = [
  'PENDING',
  'CONTACTING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'RETURNED',
];

const VERIFICATION_STATUSES: VerificationStatus[] = [
  'NOT_CONTACTED',
  'CONTACT_ATTEMPTED',
  'CUSTOMER_VERIFIED',
  'UNABLE_TO_REACH',
  'CUSTOMER_REFUSED',
  'SUSPECTED_FAKE',
];

const FAILURE_REASON_OPTIONS: { value: OrderFailureReason; bn: string; en: string }[] = [
  { value: 'CUSTOMER_REFUSED_NO_VALID_REASON', bn: 'গ্রাহক কারণ ছাড়া পণ্য নিতে অস্বীকার করেছেন', en: 'Customer refused without a valid reason' },
  { value: 'CUSTOMER_UNREACHABLE_AFTER_CONFIRMATION', bn: 'কনফার্মের পর গ্রাহকের সাথে যোগাযোগ করা যায়নি', en: 'Customer could not be reached after confirmation' },
  { value: 'CUSTOMER_CANCELLED_AFTER_CONFIRMATION', bn: 'কনফার্ম করার পর গ্রাহক বাতিল করেছেন', en: 'Customer cancelled after confirmation' },
  { value: 'CUSTOMER_DETAILS_INVALID', bn: 'গ্রাহকের ফোন/ঠিকানা ভুল ছিল', en: 'Customer phone/address was invalid' },
  { value: 'COURIER_OR_DELIVERY_ISSUE', bn: 'কুরিয়ার বা ডেলিভারি সমস্যা', en: 'Courier or delivery issue' },
  { value: 'PRODUCT_OR_QUALITY_ISSUE', bn: 'পণ্য বা মান সংক্রান্ত সমস্যা', en: 'Product or quality issue' },
  { value: 'OTHER_VALID_REASON', bn: 'অন্য বৈধ কারণ', en: 'Other valid reason' },
];

const ORDER_STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  PENDING: 'bg-[#D99A00]/15 text-[#9A6B00] dark:text-[#FBBF24]',
  CONTACTING: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  CONFIRMED: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  PROCESSING: 'bg-teal-500/15 text-teal-600 dark:text-teal-400',
  SHIPPED: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400',
  DELIVERED: 'bg-[#14532D]/15 text-[#14532D] dark:bg-[#22C55E]/15 dark:text-[#4ADE80]',
  CANCELLED: 'bg-destructive/15 text-destructive',
  RETURNED: 'bg-muted text-muted-foreground',
};

const VERIFICATION_STATUS_BADGE_CLASSES: Record<VerificationStatus, string> = {
  NOT_CONTACTED: 'bg-muted text-muted-foreground',
  CONTACT_ATTEMPTED: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  CUSTOMER_VERIFIED: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  UNABLE_TO_REACH: 'bg-[#D99A00]/15 text-[#9A6B00] dark:text-[#FBBF24]',
  CUSTOMER_REFUSED: 'bg-destructive/15 text-destructive',
  SUSPECTED_FAKE: 'bg-orange-500/15 text-orange-700 dark:text-orange-300',
};

function downloadCsv(filename: string, rows: string[][]) {
  const csvContent = rows
    .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

async function getResponseError(response: Response, fallback: string): Promise<string> {
  try {
    const data: unknown = await response.json();
    if (
      typeof data === 'object' &&
      data !== null &&
      'error' in data &&
      typeof data.error === 'string'
    ) {
      return data.error;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export function AdminDashboardClient({ adminEmail }: { adminEmail: string }) {
  const { language, t } = useLanguage();
  const [error, setErrorState] = useState<string | null>(null);
  const setError = useCallback(
    (message: string | null) => {
      if (language === 'en' && message && /[\u0980-\u09FF]/.test(message)) {
        setErrorState('Something went wrong. Please try again.');
        return;
      }
      setErrorState(message);
    },
    [language]
  );
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [toast, setToast] = useState<string | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [isDashboardLoading, setIsDashboardLoading] = useState(true);
  const [hasLoadedDashboard, setHasLoadedDashboard] = useState(false);
  const [isOrdersLoading, setIsOrdersLoading] = useState(true);
  const [isProductsLoading, setIsProductsLoading] = useState(true);
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(true);
  const [hasLoadedOrders, setHasLoadedOrders] = useState(false);
  const [hasLoadedProducts, setHasLoadedProducts] = useState(false);
  const [hasLoadedCategories, setHasLoadedCategories] = useState(false);

  // Overview & Analytics
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [storefrontAnalytics, setStorefrontAnalytics] = useState<StorefrontAnalyticsStats>({
    visitorSessions: 0,
    pageViews: 0,
    addToCartActions: 0,
    cartSessions: 0,
    checkoutFormStarts: 0,
    submittedCheckouts: 0,
    unsubmittedCheckouts: 0,
  });
  const [abandonedCheckoutContacts, setAbandonedCheckoutContacts] = useState<
    AbandonedCheckoutContact[]
  >([]);
  const [followUpOrderContact, setFollowUpOrderContact] =
    useState<AbandonedCheckoutContact | null>(null);
  const [followUpOrderItems, setFollowUpOrderItems] = useState<FollowUpOrderItemDraft[]>([]);
  const [followUpOrderDistrict, setFollowUpOrderDistrict] = useState(BD_DISTRICTS[0]);
  const [followUpOrderAddress, setFollowUpOrderAddress] = useState('');
  const [creatingFollowUpOrder, setCreatingFollowUpOrder] = useState(false);
  const followUpOrderIdempotencyKey = useRef<string | null>(null);
  const [dailySeries, setDailySeries] = useState<DailyMetricPoint[]>([]);
  const [statusBreakdown, setStatusBreakdown] = useState<StatusBreakdownItem[]>([]);
  const [topProducts, setTopProducts] = useState<ProductPerformanceItem[]>([]);
  const [topDistricts, setTopDistricts] = useState<DistrictInsightItem[]>([]);
  const [topCustomers, setTopCustomers] = useState<CustomerInsightItem[]>([]);
  const [recentOrders, setRecentOrders] = useState<OrderDoc[]>([]);
  const [lowStock, setLowStock] = useState<Product[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);

  // Orders
  const [orders, setOrders] = useState<OrderDoc[]>([]);
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<OrderDoc | null>(null);
  const [editOrderStatus, setEditOrderStatus] = useState<OrderStatus>('PENDING');
  const [editVerifStatus, setEditVerifStatus] = useState<VerificationStatus>('NOT_CONTACTED');
  const [editFailureReason, setEditFailureReason] = useState<OrderFailureReason | ''>('');
  const [editInternalNotes, setEditInternalNotes] = useState('');
  const [savingOrder, setSavingOrder] = useState(false);

  // Products & Inventory
  const [products, setProducts] = useState<Product[]>([]);
  const [productSearch, setProductSearch] = useState('');
  const [inventoryFilter, setInventoryFilter] = useState<InventoryFilter>('all');
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState<'primary' | 'secondary' | null>(null);

  // Categories
  const [categories, setCategories] = useState<CategoryDoc[]>([]);
  const [newCatBn, setNewCatBn] = useState('');
  const [newCatEn, setNewCatEn] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const loadDashboard = useCallback(async () => {
    setIsDashboardLoading(true);
    try {
      const res = await fetch('/api/admin/dashboard');
      if (res.status === 401) {
        router.push('/admin/login');
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t('ড্যাশবোর্ড লোড করতে সমস্যা হয়েছে।', 'Failed to load dashboard.'));
        return;
      }
      setStats(data.stats);
      setStorefrontAnalytics(data.storefrontAnalytics);
      setAbandonedCheckoutContacts(data.abandonedCheckoutContacts || []);
      setDailySeries(data.dailySeries || []);
      setStatusBreakdown(data.statusBreakdown || []);
      setTopProducts(data.topProducts || []);
      setTopDistricts(data.topDistricts || []);
      setTopCustomers(data.topCustomers || []);
      setRecentOrders(data.recentOrders || []);
      setLowStock(data.lowStock || []);
      setAuditLogs(data.auditLogs || []);
      setHasLoadedDashboard(true);
      setError(null);
    } catch {
      setError(t('ড্যাশবোর্ড লোড করতে সমস্যা হয়েছে।', 'Failed to load dashboard.'));
    } finally {
      setIsDashboardLoading(false);
    }
  }, [router, setError, t]);

  const loadOrders = useCallback(async () => {
    setIsOrdersLoading(true);
    try {
      const params = new URLSearchParams();
      if (orderStatusFilter !== 'ALL') params.set('status', orderStatusFilter);
      if (orderSearch.trim()) params.set('q', orderSearch.trim());
      if (dateFrom) params.set('dateFrom', dateFrom);
      if (dateTo) params.set('dateTo', dateTo);
      const res = await fetch(`/api/admin/orders?${params.toString()}`);
      if (res.status === 401) {
        router.push('/admin/login');
        return;
      }
      const data = await res.json();
      if (res.ok) {
        setOrders(data.orders || []);
        setHasLoadedOrders(true);
      }
      else setError(data.error || t('অর্ডার তালিকা লোড করতে সমস্যা হয়েছে।', 'Failed to load orders.'));
    } catch {
      setError(t('অর্ডার তালিকা লোড করতে সমস্যা হয়েছে।', 'Failed to load orders.'));
    } finally {
      setIsOrdersLoading(false);
    }
  }, [dateFrom, dateTo, orderSearch, orderStatusFilter, router, setError, t]);

  const loadProducts = useCallback(async () => {
    setIsProductsLoading(true);
    try {
      const res = await fetch('/api/admin/products');
      if (res.status === 401) {
        router.push('/admin/login');
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
        setHasLoadedProducts(true);
      } else {
        setError(await getResponseError(res, t('পণ্য তালিকা লোড করতে সমস্যা হয়েছে।', 'Failed to load products.')));
      }
    } catch {
      setError(t('পণ্য তালিকা লোড করতে সমস্যা হয়েছে।', 'Failed to load products.'));
    } finally {
      setIsProductsLoading(false);
    }
  }, [router, setError, t]);

  const loadCategories = useCallback(async () => {
    setIsCategoriesLoading(true);
    try {
      const res = await fetch('/api/admin/categories');
      if (res.status === 401) {
        router.push('/admin/login');
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setCategories(data.categories || []);
        setHasLoadedCategories(true);
      } else {
        setError(await getResponseError(res, t('ক্যাটাগরি লোড করতে সমস্যা হয়েছে।', 'Failed to load categories.')));
      }
    } catch {
      setError(t('ক্যাটাগরি লোড করতে সমস্যা হয়েছে।', 'Failed to load categories.'));
    } finally {
      setIsCategoriesLoading(false);
    }
  }, [router, setError, t]);

  useEffect(() => {
    async function loadOverviewData() {
      await Promise.all([loadDashboard(), loadProducts(), loadCategories()]);
    }
    void loadOverviewData();
  }, [loadDashboard, loadProducts, loadCategories]);

  useEffect(() => {
    async function loadOrderData() {
      await loadOrders();
    }
    void loadOrderData();
  }, [loadOrders]);

  useEffect(() => {
    const refreshDashboardWhenVisible = () => {
      if (document.visibilityState === 'visible') {
        void loadDashboard();
      }
    };
    document.addEventListener('visibilitychange', refreshDashboardWhenVisible);
    return () =>
      document.removeEventListener('visibilitychange', refreshDashboardWhenVisible);
  }, [loadDashboard]);

  useEffect(() => {
    return connectRealtime({
      getToken: async () => {
        const response = await fetch('/api/admin/realtime-token', { cache: 'no-store' });
        if (!response.ok) throw new Error(`Realtime auth failed (${response.status}).`);
        const data = (await response.json()) as { token: string };
        return data.token;
      },
      onStatus: setSocketConnected,
      onReconnect: () => {
        void Promise.all([loadDashboard(), loadOrders(), loadProducts(), loadCategories()]);
      },
      onEvent: ({ event, payload }) => {
        if (event === 'order:created') {
          showToast(
            `${t('নতুন অর্ডার এসেছে:', 'New order received:')} ${String(payload.orderId || '')} (${formatBdt(
              typeof payload.totalAmount === 'number' ? payload.totalAmount : 0,
              language
            )})`
          );
          void Promise.all([loadDashboard(), loadOrders(), loadProducts()]);
        } else if (event === 'order:updated') {
          void Promise.all([loadDashboard(), loadOrders()]);
        } else if (
          event === 'product:created' ||
          event === 'product:updated' ||
          event === 'product:deleted'
        ) {
          void Promise.all([loadProducts(), loadDashboard()]);
        } else if (event === 'category:updated') {
          void loadCategories();
        }
      },
    });
  }, [language, t, loadDashboard, loadOrders, loadProducts, loadCategories]);

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/admin/auth/logout', { method: 'POST' });
      if (!response.ok) {
        setError(await getResponseError(response, t('লগআউট করতে সমস্যা হয়েছে।', 'Failed to log out.')));
        return;
      }
      router.push('/admin/login');
      router.refresh();
    } catch {
      setError(t('লগআউট করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।', 'Failed to log out. Please try again.'));
    }
  };

  const openOrderModal = (order: OrderDoc) => {
    setSelectedOrder(order);
    setEditOrderStatus(order.orderStatus);
    setEditVerifStatus(order.verificationStatus);
    setEditFailureReason(order.failureReason ?? '');
    setEditInternalNotes(order.internalNotes || '');
  };

  const openFollowUpOrderForm = (contact: AbandonedCheckoutContact) => {
    const firstProduct = products.find(
      (product) =>
        product.isActive !== false &&
        product.variants.some((variant) => variant.price !== null && variant.price > 0)
    );
    const firstVariant = firstProduct?.variants.find(
      (variant) => variant.price !== null && variant.price > 0
    );
    followUpOrderIdempotencyKey.current = crypto.randomUUID();
    setFollowUpOrderContact(contact);
    setFollowUpOrderItems([
      {
        productId: firstProduct?.id ?? '',
        variantId: firstVariant?.id ?? '',
        quantity: 1,
      },
    ]);
    setFollowUpOrderDistrict(BD_DISTRICTS[0]);
    setFollowUpOrderAddress('');
  };

  const updateFollowUpOutcome = async (
    contact: AbandonedCheckoutContact,
    outcome: 'no_answer' | 'call_later' | 'declined'
  ) => {
    try {
      const response = await fetch(
        `/api/admin/abandoned-checkouts/${encodeURIComponent(contact.visitorId)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ outcome }),
        }
      );
      if (response.status === 401) {
        router.push('/admin/login');
        return;
      }
      if (!response.ok) {
        throw new Error(await getResponseError(response, t('ফলো-আপ আপডেট হয়নি।', 'Could not update follow-up.')));
      }

      if (outcome === 'declined') {
        setAbandonedCheckoutContacts((current) =>
          current.filter((entry) => entry.visitorId !== contact.visitorId)
        );
        showToast(t('অর্ডার করতে চাননি; ফলো-আপ বন্ধ হয়েছে।', 'Customer declined; follow-up closed.'));
      } else {
        const now = new Date().toISOString();
        setAbandonedCheckoutContacts((current) =>
          current.map((entry) =>
            entry.visitorId === contact.visitorId
              ? { ...entry, lastOutcome: outcome, lastContactAt: now, lastUpdatedAt: now }
              : entry
          )
        );
        showToast(
          outcome === 'no_answer'
            ? t('উত্তর পাওয়া যায়নি; ফলো-আপ তালিকায় রাখা হয়েছে।', 'No answer; kept in the follow-up list.')
            : t('পরে যোগাযোগের জন্য ফলো-আপ তালিকায় রাখা হয়েছে।', 'Kept in the follow-up list for later contact.')
        );
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : t('ফলো-আপ আপডেট হয়নি।', 'Could not update follow-up.')
      );
    }
  };

  const handleCreateFollowUpOrder = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!followUpOrderContact || creatingFollowUpOrder) return;

    const items = followUpOrderItems.filter(
      (item) => item.productId && item.variantId && Number.isInteger(item.quantity)
    );
    if (items.length === 0 || !followUpOrderIdempotencyKey.current) {
      setError(t('কমপক্ষে একটি পণ্য নির্বাচন করুন।', 'Select at least one product.'));
      return;
    }

    setCreatingFollowUpOrder(true);
    try {
      const response = await fetch('/api/admin/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitorId: followUpOrderContact.visitorId,
          idempotencyKey: followUpOrderIdempotencyKey.current,
          customerName: followUpOrderContact.name,
          phone: followUpOrderContact.phone,
          district: followUpOrderDistrict,
          address: followUpOrderAddress,
          items,
        }),
      });
      if (response.status === 401) {
        router.push('/admin/login');
        return;
      }
      if (!response.ok) {
        setError(await getResponseError(response, t('অর্ডার তৈরি করা যায়নি।', 'Could not create order.')));
        return;
      }
      const data = (await response.json()) as { order: OrderDoc };
      setAbandonedCheckoutContacts((current) =>
        current.filter((entry) => entry.visitorId !== followUpOrderContact.visitorId)
      );
      setFollowUpOrderContact(null);
      followUpOrderIdempotencyKey.current = null;
      setOrderStatusFilter('ALL');
      setOrderSearch('');
      setTab('orders');
      openOrderModal(data.order);
      showToast(
        `${t('নিশ্চিত অর্ডার তৈরি হয়েছে:', 'Confirmed order created:')} ${data.order.orderId}`
      );
      await loadDashboard();
    } catch (createError) {
      setError(
        createError instanceof Error
          ? createError.message
          : t('অর্ডার তৈরি করা যায়নি।', 'Could not create order.')
      );
    } finally {
      setCreatingFollowUpOrder(false);
    }
  };

  const handleSaveOrder = async () => {
    if (!selectedOrder) return;
    setSavingOrder(true);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(selectedOrder.orderId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderStatus: editOrderStatus,
          verificationStatus: editVerifStatus,
          failureReason:
            editOrderStatus === 'CANCELLED' || editOrderStatus === 'RETURNED'
              ? editFailureReason || null
              : null,
          internalNotes: editInternalNotes,
        }),
      });
      const data = await res.json();
      if (res.ok && data.order) {
        setSelectedOrder(data.order);
        showToast(`${t('অর্ডার', 'Order')} ${data.order.orderId} ${t('আপডেট হয়েছে', 'updated')}`);
        await Promise.all([loadOrders(), loadDashboard()]);
      } else {
        setError(data.error || t('অর্ডার আপডেট ব্যর্থ হয়েছে।', 'Failed to update the order.'));
      }
    } catch {
      setError(t('অর্ডার আপডেট করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।', 'Failed to update the order. Please try again.'));
    } finally {
      setSavingOrder(false);
    }
  };

  const handleQuickStockAdjust = async (product: Product, delta: number) => {
    const nextStock = Math.max(0, (product.stockQuantity ?? 50) + delta);
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stockQuantity: nextStock }),
      });
      if (!res.ok) {
        setError(await getResponseError(res, t('স্টক আপডেট করতে সমস্যা হয়েছে।', 'Failed to update stock.')));
        return;
      }
      showToast(
        language === 'bn'
          ? `${product.nameBn} — স্টক ${nextStock} আপডেট হয়েছে`
          : `${product.nameEn} — stock updated to ${nextStock}`
      );
      await Promise.all([loadProducts(), loadDashboard()]);
    } catch {
      setError(t('স্টক আপডেট করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।', 'Failed to update stock. Please try again.'));
    }
  };

  const handleExportOrdersCsv = () => {
    const header = [
      'Order ID',
      'Date',
      'Customer',
      'Phone',
      'District',
      'Address',
      'Items',
      'Total BDT',
      'Order Status',
      'Verification',
      'Risk Score',
    ];
    const rows = orders.map((o) => [
      o.orderId,
      o.createdAt,
      o.customerName,
      o.phone,
      o.district,
      o.address,
      o.items.map((i) => `${i.nameEn} (${i.variantLabel}) x${i.quantity}`).join(' | '),
      String(o.totalAmount),
      o.orderStatus,
      o.verificationStatus,
      String(o.riskScore ?? 0),
    ]);
    downloadCsv(`nutriharvest-orders-${new Date().toISOString().slice(0, 10)}.csv`, [
      header,
      ...rows,
    ]);
  };

  const handleExportSalesReportCsv = () => {
    const header = ['Product', 'Units Sold', 'Orders', 'Revenue BDT'];
    const rows = topProducts.map((p) => [
      language === 'bn'
        ? p.nameBn
        : products.find((product) => product.id === p.productId)?.nameEn || 'Product',
      String(p.unitsSold),
      String(p.orderCount),
      String(p.revenue),
    ]);
    downloadCsv(`nutriharvest-sales-report-${new Date().toISOString().slice(0, 10)}.csv`, [
      header,
      ...rows,
    ]);
  };

  const handleUploadImage = async (file: File, slot: 'primary' | 'secondary') => {
    setUploadingSlot(slot);
    setError(null);
    try {
      const signRes = await fetch('/api/admin/upload/sign', { method: 'POST' });
      const signData = await signRes.json();
      if (!signRes.ok) {
        setError(signData.error || t('Cloudinary আপলোড কনফিগার করা নেই।', 'Cloudinary upload is not configured.'));
        return;
      }

      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', signData.apiKey);
      formData.append('timestamp', String(signData.timestamp));
      formData.append('signature', signData.signature);
      formData.append('folder', signData.folder);

      const uploadRes = await fetch(signData.uploadUrl, {
        method: 'POST',
        body: formData,
      });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok || !uploadData.secure_url) {
        setError(t('Cloudinary-তে ছবি আপলোড ব্যর্থ হয়েছে।', 'Failed to upload the image to Cloudinary.'));
        return;
      }

      setEditingProduct((prev) => {
        if (!prev) return prev;
        return slot === 'primary'
          ? {
              ...prev,
              image: uploadData.secure_url,
              cloudinaryPublicId: uploadData.public_id,
            }
          : {
              ...prev,
              secondaryImage: uploadData.secure_url,
              secondaryCloudinaryPublicId: uploadData.public_id,
            };
      });
    } catch {
      setError(t('ছবি আপলোডের সময় নেটওয়ার্ক সমস্যা হয়েছে।', 'A network error occurred while uploading the image.'));
    } finally {
      setUploadingSlot(null);
    }
  };

  const openNewProductModal = () => {
    setIsNewProduct(true);
    setEditingProduct({
      nameBn: '',
      nameEn: '',
      slug: '',
      category: categories[0]?.slug || 'nuts',
      shortDescBn: '',
      longDescBn: '',
      highlightsBn: [],
      stockQuantity: 50,
      isActive: true,
      isFeatured: false,
      isCombo: false,
      displayOrder: 10,
      variants: [{ id: 'std', label: 'Standard', price: 0, regularPrice: null }],
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setSavingProduct(true);
    setError(null);

    try {
      const url = isNewProduct
        ? '/api/admin/products'
        : `/api/admin/products/${encodeURIComponent(editingProduct.id || '')}`;
      const method = isNewProduct ? 'POST' : 'PATCH';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingProduct),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t('পণ্য সংরক্ষণ ব্যর্থ হয়েছে।', 'Failed to save the product.'));
        return;
      }
      setEditingProduct(null);
      showToast(
        isNewProduct
          ? t('নতুন পণ্য যোগ হয়েছে', 'Product added.')
          : t('পণ্য আপডেট হয়েছে', 'Product updated.')
      );
      await Promise.all([loadProducts(), loadDashboard()]);
    } catch {
      setError(t('পণ্য সংরক্ষণ করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।', 'Failed to save the product. Please try again.'));
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm(t('আপনি কি নিশ্চিতভাবে এই পণ্যটি মুছতে চান?', 'Are you sure you want to delete this product?'))) return;
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        setError(await getResponseError(res, t('পণ্য মুছতে সমস্যা হয়েছে।', 'Failed to delete the product.')));
        return;
      }
      showToast(t('পণ্য মুছে ফেলা হয়েছে', 'Product deleted.'));
      await Promise.all([loadProducts(), loadDashboard()]);
    } catch {
      setError(t('পণ্য মুছতে সমস্যা হয়েছে। আবার চেষ্টা করুন।', 'Failed to delete the product. Please try again.'));
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatBn.trim()) return;
    try {
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ labelBn: newCatBn.trim(), labelEn: newCatEn.trim() }),
      });
      if (!res.ok) {
        setError(await getResponseError(res, t('ক্যাটাগরি যোগ করতে সমস্যা হয়েছে।', 'Failed to add the category.')));
        return;
      }
      setNewCatBn('');
      setNewCatEn('');
      showToast(t('ক্যাটাগরি যোগ হয়েছে', 'Category added.'));
      await loadCategories();
    } catch {
      setError(t('ক্যাটাগরি যোগ করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।', 'Failed to add the category. Please try again.'));
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/categories/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        setError(await getResponseError(res, t('ক্যাটাগরি মুছতে সমস্যা হয়েছে।', 'Failed to delete the category.')));
        return;
      }
      showToast(t('ক্যাটাগরি মুছে ফেলা হয়েছে', 'Category deleted.'));
      await loadCategories();
    } catch {
      setError(t('ক্যাটাগরি মুছতে সমস্যা হয়েছে। আবার চেষ্টা করুন।', 'Failed to delete the category. Please try again.'));
    }
  };

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      const stock = p.stockQuantity ?? 50;
      if (inventoryFilter === 'combos' && !p.isCombo) return false;
      if (inventoryFilter === 'low' && (stock <= 0 || stock > 10)) return false;
      if (inventoryFilter === 'out' && stock > 0) return false;
      if (!q) return true;
      return (
        p.nameBn.toLowerCase().includes(q) ||
        p.nameEn.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
      );
    });
  }, [products, productSearch, inventoryFilter]);

  const maxProductRev = Math.max(1, ...topProducts.map((p) => p.revenue));
  const maxDistrictOrders = Math.max(1, ...topDistricts.map((d) => d.orders));

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold text-[#14532D] dark:text-[#4ADE80]">
              NutriHarvest Admin
            </span>
            <Badge
              variant="outline"
              className={`gap-1 text-[11px] ${
                socketConnected
                  ? 'border-[#65A30D]/50 text-[#14532D] dark:text-[#4ADE80]'
                  : 'text-muted-foreground'
              }`}
            >
              <Radio className={`h-3 w-3 ${socketConnected ? 'animate-pulse text-[#22C55E]' : ''}`} />
              <span>{socketConnected ? 'Live' : 'Offline'}</span>
            </Badge>
            <Badge variant="outline" className="hidden sm:inline-flex text-xs">
              {adminEmail}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                void Promise.all([loadDashboard(), loadOrders(), loadProducts(), loadCategories()])
              }
              className="h-9 gap-1.5 text-xs cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('রিফ্রেশ', 'Refresh')}</span>
            </Button>
            <LanguageToggle />
            <ThemeToggle />
            <Link
              href="/"
              target="_blank"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-semibold hover:bg-secondary"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('স্টোর', 'Store')}</span>
            </Link>
            <Button
              type="button"
              variant="outline"
              onClick={handleLogout}
              className="h-9 gap-1.5 text-xs font-semibold text-destructive cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('লগআউট', 'Log out')}</span>
            </Button>
          </div>
        </div>

      </header>

      <div className="flex min-h-[calc(100vh-4rem)] flex-col md:flex-row">
        <aside className="border-b border-border bg-card/70 p-3 md:sticky md:top-16 md:h-[calc(100vh-4rem)] md:w-64 md:shrink-0 md:overflow-y-auto md:border-r md:border-b-0 md:p-4">
          <nav aria-label={t('অ্যাডমিন নেভিগেশন', 'Admin navigation')} className="flex gap-1 overflow-x-auto md:flex-col md:gap-2">
            {[
              { id: 'overview', label: t('ওভারভিউ', 'Overview'), icon: LayoutDashboard },
              { id: 'orders', label: `${t('অর্ডার', 'Orders')} (${stats?.totalOrders ?? 0})`, icon: ShoppingCart },
              { id: 'analytics', label: t('সেলস ও রিপোর্ট', 'Sales & Reports'), icon: BarChart3 },
              { id: 'products', label: `${t('ইনভেন্টরি ও পণ্য', 'Inventory & Products')} (${products.length})`, icon: Package },
              { id: 'categories', label: t('ক্যাটাগরি', 'Categories'), icon: FolderTree },
              { id: 'audit', label: t('অডিট লগ', 'Audit Log'), icon: ClipboardList },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as AdminTab)}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer md:w-full ${
                    active
                      ? 'bg-[#14532D] text-white'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

      <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 space-y-6 px-4 py-6 sm:px-6">
        {toast && (
          <div className="flex items-center gap-2 rounded-xl border border-[#65A30D]/40 bg-[#EEF5E6] px-4 py-2.5 text-sm font-semibold text-[#14532D] dark:bg-[#1E2E26] dark:text-[#86EFAC]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {error && (
          <div className="flex items-center justify-between rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <span>{error}</span>
            <button type="button" onClick={() => setError(null)} className="cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* TAB 1: OVERVIEW */}
        {tab === 'overview' && (
          isDashboardLoading && !hasLoadedDashboard ? (
            <AdminOverviewSkeleton />
          ) : (
          <div className="space-y-6">
            <section className="rounded-2xl border border-border bg-card p-5">
              <div className="mb-4">
                <h2 className="text-base font-bold">
                  {t('স্টোরফ্রন্ট কার্যকলাপ (গত ৩০ দিন)', 'Storefront Activity (Last 30 Days)')}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {t(
                    'এই পরিসংখ্যানগুলো বেনামী। চেকআউটে দেওয়া নাম ও ফোন নম্বর অসম্পন্ন অর্ডার সম্পর্কে যোগাযোগের জন্য সর্বোচ্চ ৩০ দিন রাখা হয়। অসম্পন্ন মানে এই সেশনে সাইটে অর্ডার জমা হয়নি।',
                    'These statistics are anonymous. Names and phone numbers entered at checkout may be retained for up to 30 days to follow up about an incomplete order. Unsubmitted means no order was placed on this site in that session.'
                  )}
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
                {[
                  {
                    label: t('ভিজিটর সেশন', 'Visitor Sessions'),
                    value: storefrontAnalytics.visitorSessions,
                    icon: Eye,
                    cardClass: 'border-emerald-500/25 bg-gradient-to-br from-emerald-500/10 via-card to-card',
                    iconClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
                    valueClass: 'text-emerald-800 dark:text-emerald-200',
                  },
                  {
                    label: t('পেজ ভিউ', 'Page Views'),
                    value: storefrontAnalytics.pageViews,
                    icon: LayoutDashboard,
                    cardClass: 'border-blue-500/25 bg-gradient-to-br from-blue-500/10 via-card to-card',
                    iconClass: 'bg-blue-500/15 text-blue-700 dark:text-blue-300',
                    valueClass: 'text-blue-800 dark:text-blue-200',
                  },
                  {
                    label: t('কার্টে যোগ করার কাজ', 'Add-to-Cart Actions'),
                    value: storefrontAnalytics.addToCartActions,
                    icon: MousePointerClick,
                    cardClass: 'border-violet-500/25 bg-gradient-to-br from-violet-500/10 via-card to-card',
                    iconClass: 'bg-violet-500/15 text-violet-700 dark:text-violet-300',
                    valueClass: 'text-violet-800 dark:text-violet-200',
                  },
                  {
                    label: t('চেকআউট ফর্ম শুরু', 'Checkout Forms Started'),
                    value: storefrontAnalytics.checkoutFormStarts,
                    icon: FilePenLine,
                    cardClass: 'border-amber-500/25 bg-gradient-to-br from-amber-500/10 via-card to-card',
                    iconClass: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
                    valueClass: 'text-amber-900 dark:text-amber-200',
                  },
                  {
                    label: t('অর্ডার জমা না দেওয়া সেশন', 'Unsubmitted Checkout Sessions'),
                    value: storefrontAnalytics.unsubmittedCheckouts,
                    icon: ClipboardX,
                    cardClass: 'border-rose-500/25 bg-gradient-to-br from-rose-500/10 via-card to-card',
                    iconClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
                    valueClass: 'text-rose-800 dark:text-rose-200',
                  },
                ].map((metric) => {
                  const Icon = metric.icon;
                  return (
                    <div
                      key={metric.label}
                      className={`rounded-xl border p-4 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-sm ${metric.cardClass}`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${metric.iconClass}`}>
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="text-xs font-semibold text-foreground">{metric.label}</span>
                      </div>
                      <p className={`mt-3 text-3xl font-bold tracking-tight tabular-nums ${metric.valueClass}`}>
                        {metric.value.toLocaleString()}
                      </p>
                      <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                        {t('গত ৩০ দিন', 'Last 30 days')}
                      </p>
                    </div>
                  );
                })}
              </div>
              <div className="mt-5 border-t border-border pt-5">
                <div className="mb-3">
                  <h3 className="text-sm font-bold">
                    {t('অসম্পন্ন চেকআউট ফলো-আপ', 'Incomplete Checkout Follow-ups')} ({abandonedCheckoutContacts.length})
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {t(
                      'বৈধ নাম ও ফোন দিয়ে অর্ডার জমা না দিলে এখানে আসে। উত্তর না পেলে বা পরে যোগাযোগ করতে হলে তালিকায় থাকে; অর্ডার না চাইলে, অর্ডার তৈরি হলে, অথবা ফলো-আপ বন্ধ করলে যোগাযোগের তথ্য মুছে যায়। অন্যথায় ৩০ দিনে মুছে যাবে।',
                      'Valid names and phone numbers appear here when no order is submitted. No answer and call-later outcomes stay on the list. Contact details are deleted when an order is created, the customer declines, or follow-up is closed; otherwise they expire after 30 days.'
                    )}
                  </p>
                </div>
                {abandonedCheckoutContacts.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
                    {t('এখনো কোনো সংরক্ষিত নাম-ফোনসহ অসম্পন্ন চেকআউট নেই।', 'No incomplete checkouts with saved contact details yet.')}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {abandonedCheckoutContacts.map((contact) => (
                      <div
                        key={contact.visitorId}
                        className="flex flex-col gap-3 rounded-xl border border-border bg-background p-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="font-semibold">{contact.name}</p>
                          <div className="mt-1 flex flex-wrap items-center gap-3">
                            <a
                              href={`tel:${contact.phone}`}
                              className="text-sm font-medium text-[#14532D] underline dark:text-[#4ADE80]"
                            >
                              {contact.phone}
                            </a>
                            <a
                              href={`https://wa.me/88${contact.phone}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-sm font-medium text-[#14532D] underline dark:text-[#4ADE80]"
                            >
                              <WhatsAppIcon className="h-4 w-4" />
                              WhatsApp
                            </a>
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {t('তথ্য দিয়েছেন:', 'Details provided:')}{' '}
                            {new Date(contact.collectedAt).toLocaleString(
                              language === 'bn' ? 'bn-BD' : 'en-US'
                            )}
                          </p>
                          {contact.lastOutcome && (
                            <p className="mt-1 text-xs font-medium text-amber-700 dark:text-amber-300">
                              {contact.lastOutcome === 'no_answer'
                                ? t('শেষ চেষ্টা: উত্তর পাওয়া যায়নি', 'Last attempt: No answer')
                                : t('শেষ চেষ্টা: পরে যোগাযোগ করতে হবে', 'Last outcome: Call later')}
                              {contact.lastContactAt && (
                                <> · {new Date(contact.lastContactAt).toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US')}</>
                              )}
                            </p>
                          )}
                        </div>
                        <div className="flex shrink-0 flex-wrap gap-2">
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => openFollowUpOrderForm(contact)}
                            className="bg-[#14532D] text-white hover:bg-[#166534] cursor-pointer"
                          >
                            <ShoppingCart className="mr-1.5 h-3.5 w-3.5" />
                            {t('নিশ্চিত অর্ডার তৈরি', 'Create Confirmed Order')}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => void updateFollowUpOutcome(contact, 'no_answer')}
                            className="cursor-pointer"
                          >
                            {t('উত্তর নেই', 'No answer')}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => void updateFollowUpOutcome(contact, 'call_later')}
                            className="cursor-pointer"
                          >
                            {t('পরে যোগাযোগ', 'Call later')}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => void updateFollowUpOutcome(contact, 'declined')}
                            className="cursor-pointer"
                          >
                            {t('অর্ডার করবেন না', 'Not ordering')}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={async () => {
                            try {
                              const response = await fetch(
                                `/api/admin/abandoned-checkouts/${encodeURIComponent(contact.visitorId)}`,
                                { method: 'PATCH' }
                              );
                              if (response.status === 401) {
                                router.push('/admin/login');
                                return;
                              }
                              if (!response.ok) {
                                throw new Error(`Request failed (${response.status}).`);
                              }
                              setAbandonedCheckoutContacts((current) =>
                                current.filter((entry) => entry.visitorId !== contact.visitorId)
                              );
                              showToast(t('ফলো-আপ সম্পন্ন; যোগাযোগের তথ্য মুছে ফেলা হয়েছে।', 'Follow-up completed; contact details deleted.'));
                            } catch (error) {
                              setError(
                                error instanceof Error
                                  ? error.message
                                  : t('যোগাযোগের অবস্থা আপডেট করা যায়নি।', 'Could not update follow-up status.')
                              );
                            }
                            }}
                            className="cursor-pointer"
                          >
                            <Phone className="mr-1.5 h-3.5 w-3.5" />
                            {t('ফলো-আপ বন্ধ করুন', 'Close Follow-up')}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* 6 KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <div className="group rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/10 via-card to-card p-4 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-sm">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"><TrendingUp className="h-4 w-4" /></span>
                  <p className="text-xs font-semibold text-foreground">{t('সম্পন্ন বিক্রয় (Delivered)', 'Delivered Sales')}</p>
                </div>
                <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-emerald-800 dark:text-emerald-200">
                  {formatBdt(stats?.deliveredSalesTotal ?? 0, language)}
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {t('Delivered:', 'Delivered:')} {stats?.deliveredOrders ?? 0} ({stats?.deliveredRate ?? 0}%)
                </p>
              </div>

              <div className="group rounded-2xl border border-amber-500/25 bg-gradient-to-br from-amber-500/10 via-card to-card p-4 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-sm">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-500/15 text-amber-800 dark:text-amber-300"><Radio className="h-4 w-4" /></span>
                  <p className="text-xs font-semibold text-foreground">{t('অ্যাক্টিভ পাইপলাইন', 'Active Pipeline')}</p>
                </div>
                <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-amber-900 dark:text-amber-200">
                  {formatBdt(stats?.pipelineSalesTotal ?? 0, language)}
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {t('Pending:', 'Pending:')} {stats?.pendingOrders ?? 0} • {t('Shipped:', 'Shipped:')} {stats?.shippedOrders ?? 0}
                </p>
              </div>

              <div className="group rounded-2xl border border-blue-500/25 bg-gradient-to-br from-blue-500/10 via-card to-card p-4 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-sm">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-500/15 text-blue-700 dark:text-blue-300"><ClipboardList className="h-4 w-4" /></span>
                  <p className="text-xs font-semibold text-foreground">{t('মোট অর্ডার', 'Total Orders')}</p>
                </div>
                <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-blue-800 dark:text-blue-200">{stats?.totalOrders ?? 0}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {t('Confirmed:', 'Confirmed:')} {stats?.confirmedOrders ?? 0} • {t('Cancelled:', 'Cancelled:')} {stats?.cancelledOrders ?? 0}
                </p>
              </div>

              <div className="group rounded-2xl border border-violet-500/25 bg-gradient-to-br from-violet-500/10 via-card to-card p-4 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-sm">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-500/15 text-violet-700 dark:text-violet-300"><BarChart3 className="h-4 w-4" /></span>
                  <p className="text-xs font-semibold text-foreground">{t('গড় অর্ডার মূল্য (AOV)', 'Average Order Value (AOV)')}</p>
                </div>
                <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-violet-800 dark:text-violet-200">{formatBdt(stats?.averageOrderValue ?? 0, language)}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {t('High Risk:', 'High Risk:')} {stats?.highRiskOrders ?? 0}
                </p>
              </div>

              <div className="group rounded-2xl border border-cyan-500/25 bg-gradient-to-br from-cyan-500/10 via-card to-card p-4 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-sm">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-cyan-500/15 text-cyan-800 dark:text-cyan-300"><Users className="h-4 w-4" /></span>
                  <p className="text-xs font-semibold text-foreground">{t('ক্রেতা (Customers)', 'Customers')}</p>
                </div>
                <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-cyan-900 dark:text-cyan-200">{stats?.uniqueCustomers ?? 0}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {t('Repeat Buyers:', 'Repeat Buyers:')} {stats?.repeatCustomers ?? 0}
                </p>
              </div>

              <div className="group rounded-2xl border border-teal-500/25 bg-gradient-to-br from-teal-500/10 via-card to-card p-4 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-sm">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-500/15 text-teal-800 dark:text-teal-300"><Package className="h-4 w-4" /></span>
                  <p className="text-xs font-semibold text-foreground">{t('ইনভেন্টরি হেলথ', 'Inventory Health')}</p>
                </div>
                <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-teal-900 dark:text-teal-200">{stats?.totalInventoryUnits ?? 0} pcs</p>
                <p className="mt-1 text-[11px] text-[#9A6B00] dark:text-[#FBBF24]">
                  {t('Low:', 'Low:')} {stats?.lowStockProducts ?? 0} • {t('Out:', 'Out:')} {stats?.outOfStockProducts ?? 0}
                </p>
              </div>
            </div>

            {/* Interactive Charts */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <RevenueTrendChart series={dailySeries} />
              </div>
              <div className="lg:col-span-5">
                <OrderStatusBreakdownChart
                  breakdown={statusBreakdown}
                  totalOrders={stats?.totalOrders ?? 0}
                />
              </div>
            </div>

            <StorefrontFunnelChart stats={storefrontAnalytics} />

            {/* Recent Orders & Low Stock */}
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold">{t('সাম্প্রতিক অর্ডার', 'Recent Orders')}</h2>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setTab('orders')}
                    className="cursor-pointer"
                  >
                    {t('সব দেখুন', 'View All')}
                  </Button>
                </div>
                {recentOrders.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{t('এখনো কোনো অর্ডার আসেনি।', 'No orders yet.')}</p>
                ) : (
                  <div className="space-y-2">
                    {recentOrders.map((o) => (
                      <button
                        key={o.orderId}
                        type="button"
                        onClick={() => openOrderModal(o)}
                        className="flex w-full items-center justify-between rounded-xl border border-border bg-background p-3 text-left hover:bg-secondary cursor-pointer"
                      >
                        <div>
                          <p className="font-mono text-xs font-bold">{o.orderId}</p>
                          <p className="text-sm font-semibold">
                            {o.customerName} — {o.phone}
                          </p>
                          <p className="text-xs text-muted-foreground">{getDistrictLabel(o.district, language)}</p>
                        </div>
                        <div className="text-right">
                          <Badge className={ORDER_STATUS_BADGE_CLASSES[o.orderStatus]}>
                            {o.orderStatus}
                          </Badge>
                          <p className="mt-1 text-xs font-bold">{formatBdt(o.totalAmount, language)}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold">{t('লো স্টক সতর্কতা (≤ 10)', 'Low Stock Alert (≤ 10)')}</h2>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setInventoryFilter('low');
                      setTab('products');
                    }}
                    className="cursor-pointer"
                  >
                    {t('ইনভেন্টরি দেখুন', 'View Inventory')}
                  </Button>
                </div>
                {lowStock.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{t('সব পণ্যের স্টক পর্যাপ্ত রয়েছে।', 'All products are sufficiently stocked.')}</p>
                ) : (
                  <div className="space-y-2">
                    {lowStock.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background p-3"
                      >
                        <span className="truncate text-sm font-semibold">{language === 'bn' ? p.nameBn : p.nameEn}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge variant="destructive">{t('স্টক:', 'Stock:')} {p.stockQuantity ?? 0}</Badge>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => void handleQuickStockAdjust(p, 10)}
                            className="h-7 px-2 text-xs cursor-pointer"
                          >
                            +10
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          )
        )}

        {/* TAB 2: ORDERS */}
        {tab === 'orders' && (
          isOrdersLoading && !hasLoadedOrders ? (
            <AdminOrdersSkeleton />
          ) : (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap flex-1 gap-2">
                <div className="relative flex-1 min-w-52 max-w-sm">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder={t('Order ID, নাম, ফোন বা জেলা...', 'Order ID, name, phone, or district...')}
                    className="h-10 pl-9 bg-card"
                  />
                </div>
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
                >
                  <option value="ALL">{t('সব স্ট্যাটাস', 'All Statuses')}</option>
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <Input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  aria-label="Date From"
                  className="h-10 w-36 bg-card text-xs"
                />
                <Input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  aria-label="Date To"
                  className="h-10 w-36 bg-card text-xs"
                />
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleExportOrdersCsv}
                  disabled={orders.length === 0}
                  className="h-10 gap-1.5 cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>{t('CSV এক্সপোর্ট', 'Export CSV')}</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void loadOrders()}
                  className="h-10 gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>{t('রিফ্রেশ', 'Refresh')}</span>
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-border bg-card">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-secondary/50 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Order ID</th>
                    <th className="px-4 py-3">{t('ক্রেতা', 'Customer')}</th>
                    <th className="px-4 py-3">{t('জেলা', 'District')}</th>
                    <th className="px-4 py-3">{t('মোট', 'Total')}</th>
                    <th className="px-4 py-3">Order Status</th>
                    <th className="px-4 py-3">Verification</th>
                    <th className="px-4 py-3">Risk</th>
                    <th className="px-4 py-3 text-right">{t('অ্যাকশন', 'Action')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {orders.map((order) => (
                    <tr key={order.orderId} className="hover:bg-secondary/30">
                      <td className="px-4 py-3 font-mono text-xs font-bold">{order.orderId}</td>
                      <td className="px-4 py-3">
                        <p className="font-semibold">{order.customerName}</p>
                        <p className="text-xs text-muted-foreground">{order.phone}</p>
                      </td>
                      <td className="px-4 py-3 text-xs">{getDistrictLabel(order.district, language)}</td>
                      <td className="px-4 py-3 font-bold">{formatBdt(order.totalAmount, language)}</td>
                      <td className="px-4 py-3">
                        <Badge className={ORDER_STATUS_BADGE_CLASSES[order.orderStatus]}>
                          {order.orderStatus}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={VERIFICATION_STATUS_BADGE_CLASSES[order.verificationStatus]}>
                          {order.verificationStatus}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        {order.riskScore > 0 ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#9A6B00] dark:text-[#FBBF24]">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            {order.riskScore}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">0</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => openOrderModal(order)}
                          className="bg-[#14532D] text-white hover:bg-[#166534] cursor-pointer"
                        >
                          {t('বিস্তারিত', 'Details')}
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                        {t('কোনো অর্ডার পাওয়া যায়নি।', 'No orders found.')}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          )
        )}

        {/* TAB 3: ANALYTICS & SALES REPORTS */}
        {tab === 'analytics' && (
          isDashboardLoading && !hasLoadedDashboard ? (
            <AdminAnalyticsSkeleton />
          ) : (
          <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold">{t('বিস্তারিত সেলস, পণ্য ও ক্রেতা বিশ্লেষণ', 'Detailed Sales, Product & Customer Analytics')}</h2>
                <p className="text-xs text-muted-foreground">
                  {t('বাতিল ও রিটার্ন অর্ডার ব্যতীত প্রকৃত অর্ডার ও ডেলিভারি পারফরম্যান্স।', 'Actual order and delivery performance, excluding cancelled and returned orders.')}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={handleExportSalesReportCsv}
                disabled={topProducts.length === 0}
                className="gap-1.5 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>{t('সেলস রিপোর্ট (CSV)', 'Sales Report (CSV)')}</span>
              </Button>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Top Products Performance */}
              <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
                <h3 className="flex items-center gap-2 text-base font-bold">
                  <TrendingUp className="h-4 w-4 text-[#65A30D]" />
                  <span>{t('সেরা পারফর্মিং পণ্য (Product Performance)', 'Top-Performing Products')}</span>
                </h3>
                {topProducts.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{t('এখনো কোনো বিক্রয় ডেটা নেই।', 'No sales data yet.')}</p>
                ) : (
                  <div className="space-y-3">
                    {topProducts.map((item) => {
                      const pct = Math.round((item.revenue / maxProductRev) * 100);
                      return (
                        <div key={item.productId} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="truncate font-semibold text-foreground">
                              {language === 'bn'
                                ? item.nameBn
                                : products.find((product) => product.id === item.productId)?.nameEn || 'Product'}
                            </span>
                            <span className="shrink-0 text-muted-foreground">
                              {item.unitsSold} pcs •{' '}
                              <strong className="text-foreground">{formatBdt(item.revenue, language)}</strong>
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                            <div
                              style={{ width: `${pct}%` }}
                              className="h-full rounded-full bg-[#14532D] dark:bg-[#22C55E]"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Top Districts */}
              <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
                <h3 className="flex items-center gap-2 text-base font-bold">
                  <MapPin className="h-4 w-4 text-[#9A6B00] dark:text-[#FBBF24]" />
                  <span>{t('জেলাভিত্তিক অর্ডার (Top Districts)', 'Orders by District (Top Districts)')}</span>
                </h3>
                {topDistricts.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{t('এখনো কোনো জেলা ডেটা নেই।', 'No district data yet.')}</p>
                ) : (
                  <div className="space-y-3">
                    {topDistricts.map((dist) => {
                      const pct = Math.round((dist.orders / maxDistrictOrders) * 100);
                      return (
                        <div key={dist.district} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-foreground">{getDistrictLabel(dist.district, language)}</span>
                            <span className="text-muted-foreground">
                              {dist.orders} orders •{' '}
                              <strong className="text-foreground">{formatBdt(dist.revenue, language)}</strong>
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                            <div
                              style={{ width: `${pct}%` }}
                              className="h-full rounded-full bg-[#D99A00]"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Customer Insights */}
            <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
              <h3 className="flex items-center gap-2 text-base font-bold">
                <Users className="h-4 w-4 text-[#14532D] dark:text-[#4ADE80]" />
                <span>{t('ক্রেতা বিশ্লেষণ (Top &amp; Repeat Customers)', 'Customer Insights (Top & Repeat Customers)')}</span>
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                    <tr>
                      <th className="py-2 pr-4">{t('ক্রেতা', 'Customer')}</th>
                      <th className="py-2 pr-4">{t('মোবাইল', 'Mobile')}</th>
                      <th className="py-2 pr-4">{t('জেলা', 'District')}</th>
                      <th className="py-2 pr-4 text-center">{t('অর্ডার', 'Orders')}</th>
                      <th className="py-2 pr-4 text-right">{t('মোট ক্রয়', 'Total Spent')}</th>
                      <th className="py-2 text-right">{t('সর্বশেষ অর্ডার', 'Last Order')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {topCustomers.map((c) => (
                      <tr key={c.phone}>
                        <td className="py-2.5 pr-4 font-semibold">{c.customerName}</td>
                        <td className="py-2.5 pr-4 font-mono text-xs">{c.phone}</td>
                        <td className="py-2.5 pr-4 text-xs">{getDistrictLabel(c.district, language)}</td>
                        <td className="py-2.5 pr-4 text-center">
                          <Badge variant={c.orderCount > 1 ? 'default' : 'outline'}>
                            {c.orderCount}
                          </Badge>
                        </td>
                        <td className="py-2.5 pr-4 text-right font-bold">
                          {formatBdt(c.totalSpent, language)}
                        </td>
                        <td className="py-2.5 text-right text-xs text-muted-foreground">
                          {new Date(c.lastOrderAt).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US')}
                        </td>
                      </tr>
                    ))}
                    {topCustomers.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-6 text-center text-muted-foreground">
                          {t('এখনো কোনো ক্রেতা ডেটা নেই।', 'No customer data yet.')}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          )
        )}

        {/* TAB 4: INVENTORY & PRODUCTS */}
        {tab === 'products' && (
          isProductsLoading && !hasLoadedProducts ? (
            <AdminProductsSkeleton />
          ) : (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-64">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder={t('পণ্য খুঁজুন...', 'Search products...')}
                    className="h-9 pl-9 bg-card text-sm"
                  />
                </div>
                {(
                  [
                    { id: 'all', label: t('সব', 'All') },
                    { id: 'combos', label: t('কম্বো', 'Combos') },
                    { id: 'low', label: t('লো স্টক (≤10)', 'Low Stock (≤10)') },
                    { id: 'out', label: t('স্টক শেষ (0)', 'Out of Stock (0)') },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setInventoryFilter(f.id)}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer ${
                      inventoryFilter === f.id
                        ? 'border-[#14532D] bg-[#14532D] text-white'
                        : 'border-border bg-card text-foreground'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <Button
                type="button"
                onClick={openNewProductModal}
                className="gap-1.5 bg-[#14532D] text-white hover:bg-[#166534] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>{t('নতুন পণ্য / কম্বো', 'New Product / Combo')}</span>
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((p) => {
                const stock = p.stockQuantity ?? 50;
                return (
                  <div
                    key={p.id}
                    className="flex flex-col justify-between rounded-2xl border border-border bg-card p-4 space-y-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border bg-background p-1">
                        <Image
                          src={getMediaUrl(p.image)}
                          alt={language === 'bn' ? p.nameBn : p.nameEn}
                          fill
                          sizes="64px"
                          className="object-contain"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap gap-1 mb-1">
                          {p.isCombo && (
                            <Badge className="bg-[#D99A00] text-[#1F2937] text-[10px]">Combo</Badge>
                          )}
                          {p.isFeatured && (
                            <Badge variant="outline" className="text-[10px]">
                              Featured
                            </Badge>
                          )}
                          {p.isActive === false && (
                            <Badge variant="destructive" className="text-[10px]">
                              Inactive
                            </Badge>
                          )}
                        </div>
                        <p className="truncate font-bold text-sm">{language === 'bn' ? p.nameBn : p.nameEn}</p>
                        <p className="truncate text-xs text-muted-foreground">{p.nameEn}</p>
                        <p className="mt-1 text-xs font-semibold text-[#14532D] dark:text-[#4ADE80]">
                          {formatBdt(p.variants[0]?.price ?? null, language)}
                        </p>
                      </div>
                    </div>

                    {/* Quick Inventory & Action Controls */}
                    <div className="flex items-center justify-between gap-2 border-t border-border pt-2.5">
                      <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-1.5 py-1">
                        <button
                          type="button"
                          aria-label={t('স্টক কমান', 'Decrease stock')}
                          onClick={() => void handleQuickStockAdjust(p, -1)}
                          className="inline-flex h-6 w-6 items-center justify-center rounded hover:bg-secondary cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span
                          className={`min-w-12 text-center text-xs font-bold ${
                            stock <= 0
                              ? 'text-destructive'
                              : stock <= 10
                              ? 'text-[#9A6B00] dark:text-[#FBBF24]'
                              : 'text-foreground'
                          }`}
                        >
                          {stock} pcs
                        </span>
                        <button
                          type="button"
                          aria-label={t('স্টক বাড়ান', 'Increase stock')}
                          onClick={() => void handleQuickStockAdjust(p, 1)}
                          className="inline-flex h-6 w-6 items-center justify-center rounded hover:bg-secondary cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setIsNewProduct(false);
                            setEditingProduct(p);
                          }}
                          className="h-8 text-xs cursor-pointer"
                        >
                          {t('সম্পাদনা', 'Edit')}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => void handleDeleteProduct(p.id)}
                          className="h-8 text-destructive cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          )
        )}

        {/* TAB 5: CATEGORIES */}
        {tab === 'categories' && (
          isCategoriesLoading && !hasLoadedCategories ? (
            <AdminCategoriesSkeleton />
          ) : (
          <div className="max-w-2xl space-y-6">
            <form
              onSubmit={handleAddCategory}
              className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-end"
            >
              <div className="flex-1 space-y-1">
                <Label>{t('ক্যাটাগরির বাংলা নাম', 'Category Name in Bangla')}</Label>
                <Input
                  value={newCatBn}
                  onChange={(e) => setNewCatBn(e.target.value)}
                  placeholder={t('যেমন: সরিষার তেল', 'e.g. mustard oil')}
                  className="bg-background"
                />
              </div>
              <div className="flex-1 space-y-1">
                <Label>{t('English Slug / Name', 'English Slug / Name')}</Label>
                <Input
                  value={newCatEn}
                  onChange={(e) => setNewCatEn(e.target.value)}
                  placeholder="e.g. mustard-oil"
                  className="bg-background"
                />
              </div>
              <Button type="submit" className="bg-[#14532D] text-white hover:bg-[#166534] cursor-pointer">
                {t('যোগ করুন', 'Add')}
              </Button>
            </form>

            <div className="space-y-2">
              {categories.map((c) => (
                <div
                  key={c.slug}
                  className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3"
                >
                  <div>
                    <p className="font-semibold">{getCategoryLabel(c, language)}</p>
                    <p className="text-xs text-muted-foreground font-mono">{c.slug}</p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void handleDeleteCategory(c.id)}
                    className="text-destructive cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
          )
        )}

        {/* TAB 6: AUDIT LOG */}
        {tab === 'audit' && (
          isDashboardLoading && !hasLoadedDashboard ? (
            <AdminAuditSkeleton />
          ) : (
          <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
            <h2 className="text-lg font-bold">{t('সাম্প্রতিক অডিট লগ (Audit Activity)', 'Recent Audit Log')}</h2>
            {auditLogs.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t('এখনো কোনো অডিট লগ তৈরি হয়নি।', 'No audit logs have been created yet.')}</p>
            ) : (
              <div className="divide-y divide-border text-sm">
                {auditLogs.map((log, idx) => (
                  <div key={idx} className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <Badge variant="outline" className="mr-2 font-mono text-[11px]">
                        {log.type}
                      </Badge>
                      <span className="font-medium">
                        {log.orderId || log.productId || 'System'}
                      </span>
                      <span className="ml-2 text-xs text-muted-foreground">by {log.actor}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {new Date(log.createdAt).toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
          )
        )}
      </main>
      </div>

      {followUpOrderContact && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="follow-up-order-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-4"
        >
          <form
            onSubmit={handleCreateFollowUpOrder}
            className="max-h-[94vh] w-full max-w-2xl space-y-5 overflow-y-auto rounded-2xl border border-border bg-card p-4 sm:p-6"
          >
            <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
              <div>
                <h2 id="follow-up-order-title" className="text-lg font-bold sm:text-xl">
                  {t('ফোনে নিশ্চিত হওয়া অর্ডার তৈরি', 'Create Phone-Confirmed Order')}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t(
                    'গ্রাহকের সাথে কথা বলে পণ্য ও ডেলিভারির তথ্য নিশ্চিত করে অর্ডার তৈরি করুন।',
                    'Confirm the products and delivery details with the customer before creating the order.'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFollowUpOrderContact(null)}
                aria-label={t('বন্ধ করুন', 'Close')}
                className="rounded-lg p-1 hover:bg-secondary cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 rounded-xl border border-border bg-background p-3 sm:grid-cols-2">
              <p className="min-w-0 break-words text-sm">
                <span className="font-semibold">{t('গ্রাহক:', 'Customer:')}</span>{' '}
                {followUpOrderContact.name}
              </p>
              <p className="min-w-0 break-all text-sm">
                <span className="font-semibold">{t('ফোন:', 'Phone:')}</span>{' '}
                {followUpOrderContact.phone}
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold">{t('অর্ডারের পণ্য', 'Order Items')}</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const firstProduct = products.find(
                      (product) =>
                        product.isActive !== false &&
                        product.variants.some((variant) => variant.price !== null && variant.price > 0)
                    );
                    const firstVariant = firstProduct?.variants.find(
                      (variant) => variant.price !== null && variant.price > 0
                    );
                    setFollowUpOrderItems((current) => [
                      ...current,
                      {
                        productId: firstProduct?.id ?? '',
                        variantId: firstVariant?.id ?? '',
                        quantity: 1,
                      },
                    ]);
                  }}
                  className="shrink-0 cursor-pointer"
                >
                  <Plus className="mr-1 h-3.5 w-3.5" />
                  {t('পণ্য যোগ', 'Add Item')}
                </Button>
              </div>

              {followUpOrderItems.map((item, index) => {
                const selectedProduct = products.find((product) => product.id === item.productId);
                const availableVariants =
                  selectedProduct?.variants.filter(
                    (variant) => variant.price !== null && variant.price > 0
                  ) ?? [];
                return (
                  <div
                    key={`follow-up-item-${index}`}
                    className="grid min-w-0 gap-2 rounded-xl border border-border bg-background p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_5rem_auto] sm:items-end"
                  >
                    <div className="min-w-0 space-y-1">
                      <Label htmlFor={`follow-up-product-${index}`}>{t('পণ্য', 'Product')}</Label>
                      <select
                        id={`follow-up-product-${index}`}
                        required
                        value={item.productId}
                        onChange={(event) => {
                          const product = products.find((entry) => entry.id === event.target.value);
                          const firstVariant = product?.variants.find(
                            (variant) => variant.price !== null && variant.price > 0
                          );
                          setFollowUpOrderItems((current) =>
                            current.map((entry, entryIndex) =>
                              entryIndex === index
                                ? {
                                    ...entry,
                                    productId: product?.id ?? '',
                                    variantId: firstVariant?.id ?? '',
                                  }
                                : entry
                            )
                          );
                        }}
                        className="h-10 w-full min-w-0 rounded-lg border border-input bg-card px-2 text-sm"
                      >
                        <option value="">{t('পণ্য নির্বাচন করুন', 'Select a product')}</option>
                        {products
                          .filter((product) => product.isActive !== false)
                          .map((product) => (
                            <option key={product.id} value={product.id}>
                              {language === 'bn' ? product.nameBn : product.nameEn}
                            </option>
                          ))}
                      </select>
                    </div>

                    <div className="min-w-0 space-y-1">
                      <Label htmlFor={`follow-up-variant-${index}`}>{t('প্যাক / ওজন', 'Variant')}</Label>
                      <select
                        id={`follow-up-variant-${index}`}
                        required
                        value={item.variantId}
                        onChange={(event) =>
                          setFollowUpOrderItems((current) =>
                            current.map((entry, entryIndex) =>
                              entryIndex === index ? { ...entry, variantId: event.target.value } : entry
                            )
                          )
                        }
                        disabled={!availableVariants.length}
                        className="h-10 w-full min-w-0 rounded-lg border border-input bg-card px-2 text-sm"
                      >
                        <option value="">{t('ভ্যারিয়েন্ট নির্বাচন করুন', 'Select a variant')}</option>
                        {availableVariants.map((variant) => (
                          <option key={variant.id} value={variant.id}>
                            {variant.label} — {formatBdt(variant.price, language)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor={`follow-up-quantity-${index}`}>{t('পরিমাণ', 'Qty')}</Label>
                      <Input
                        id={`follow-up-quantity-${index}`}
                        type="number"
                        min={1}
                        max={50}
                        required
                        value={item.quantity}
                        onChange={(event) =>
                          setFollowUpOrderItems((current) =>
                            current.map((entry, entryIndex) =>
                              entryIndex === index
                                ? { ...entry, quantity: Number(event.target.value) }
                                : entry
                            )
                          )
                        }
                        className="h-10 bg-card px-2"
                      />
                    </div>

                    {followUpOrderItems.length > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label={t('পণ্য সরান', 'Remove item')}
                        onClick={() =>
                          setFollowUpOrderItems((current) =>
                            current.filter((_, entryIndex) => entryIndex !== index)
                          )
                        }
                        className="h-10 w-10 justify-self-end text-destructive cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="follow-up-district">{t('জেলা', 'District')}</Label>
                <select
                  id="follow-up-district"
                  required
                  value={followUpOrderDistrict}
                  onChange={(event) => setFollowUpOrderDistrict(event.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  {BD_DISTRICTS.map((district) => (
                    <option key={district} value={district}>
                      {getDistrictLabel(district, language)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="follow-up-address">{t('সম্পূর্ণ ডেলিভারি ঠিকানা', 'Full Delivery Address')}</Label>
                <Textarea
                  id="follow-up-address"
                  required
                  minLength={6}
                  maxLength={400}
                  rows={2}
                  value={followUpOrderAddress}
                  onChange={(event) => setFollowUpOrderAddress(event.target.value)}
                  className="resize-y bg-background"
                />
              </div>
            </div>

            <p className="rounded-lg bg-secondary/60 p-3 text-xs text-muted-foreground">
              {t(
                'অর্ডারটি CONFIRMED এবং গ্রাহক যাচাইকৃত হিসেবে সংরক্ষিত হবে। পরে অর্ডার তালিকা থেকে CANCELLED সহ যেকোনো স্ট্যাটাস ট্র্যাক ও আপডেট করা যাবে।',
                'This order will be saved as CONFIRMED and customer-verified. You can track and update its status, including CANCELLED, from the Orders tab.'
              )}
            </p>

            <div className="flex flex-col-reverse justify-end gap-2 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                onClick={() => setFollowUpOrderContact(null)}
                disabled={creatingFollowUpOrder}
                className="cursor-pointer"
              >
                {t('বাতিল', 'Cancel')}
              </Button>
              <Button
                type="submit"
                disabled={
                  creatingFollowUpOrder ||
                  !followUpOrderItems.some((item) => item.productId && item.variantId)
                }
                className="bg-[#14532D] text-white hover:bg-[#166534] cursor-pointer"
              >
                {creatingFollowUpOrder
                  ? t('অর্ডার তৈরি হচ্ছে...', 'Creating order...')
                  : t('নিশ্চিত অর্ডার তৈরি করুন', 'Create Confirmed Order')}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* ORDER DETAIL MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card p-6 space-y-5">
            <div className="flex items-start justify-between border-b border-border pb-3">
              <div>
                <p className="font-mono text-sm font-bold">{selectedOrder.orderId}</p>
                <p className="text-lg font-bold">{selectedOrder.customerName}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(selectedOrder.createdAt).toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-1 hover:bg-secondary cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={`tel:${selectedOrder.phone}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-3 py-1.5 text-xs font-semibold text-white"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>{t('কল করুন', 'Call')} ({selectedOrder.phone})</span>
              </a>
              <a
                href={`https://wa.me/88${selectedOrder.phone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold"
              >
                <WhatsAppIcon className="h-3.5 w-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>

            <div className="rounded-xl border border-border bg-background p-3.5 text-sm space-y-1">
              <p>
                <strong>{t('জেলা:', 'District:')}</strong> {getDistrictLabel(selectedOrder.district, language)}
              </p>
              <p>
                <strong>{t('ঠিকানা:', 'Address:')}</strong> {selectedOrder.address}
              </p>
              {selectedOrder.note && (
                <p>
                  <strong>{t('ক্রেতার নোট:', 'Customer Note:')}</strong> {selectedOrder.note}
                </p>
              )}
            </div>

            {selectedOrder.riskScore > 0 && (
              <div className="rounded-xl border border-[#D99A00]/40 bg-[#D99A00]/10 p-3 text-xs space-y-1">
                <p className="font-bold text-[#9A6B00] dark:text-[#FBBF24]">
                  Fraud Risk Score: {selectedOrder.riskScore} (Review Aid)
                </p>
                <ul className="list-disc pl-4">
                  {selectedOrder.riskReasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="space-y-1.5 text-sm">
              <p className="font-bold">{t('পণ্যসমূহ (মোট:', 'Products (Total:')} {formatBdt(selectedOrder.totalAmount, language)})</p>
              {selectedOrder.items.map((it) => (
                <div
                  key={`${it.productId}-${it.variantId}`}
                  className="flex justify-between rounded-lg border border-border bg-background px-3 py-2"
                >
                  <span>
                    {language === 'bn' ? it.nameBn : it.nameEn} ({it.variantLabel}) × {it.quantity}
                  </span>
                  <span className="font-semibold">{formatBdt(it.lineTotal, language)}</span>
                </div>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Order Status</Label>
                <select
                  value={editOrderStatus}
                  onChange={(e) => setEditOrderStatus(e.target.value as OrderStatus)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label>Verification Status</Label>
                <select
                  value={editVerifStatus}
                  onChange={(e) => setEditVerifStatus(e.target.value as VerificationStatus)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  {VERIFICATION_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {(editOrderStatus === 'CANCELLED' || editOrderStatus === 'RETURNED') && (
              <div className="space-y-1">
                <Label>{t('বাতিল/রিটার্নের কারণ (আবশ্যক)', 'Cancellation/return reason (required)')}</Label>
                <select
                  value={editFailureReason}
                  onChange={(e) => setEditFailureReason(e.target.value as OrderFailureReason | '')}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  <option value="">{t('কারণ নির্বাচন করুন', 'Select a reason')}</option>
                  {FAILURE_REASON_OPTIONS.map((reason) => (
                    <option key={reason.value} value={reason.value}>
                      {language === 'bn' ? reason.bn : reason.en}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-muted-foreground">
                  {t(
                    'গ্রাহকের কারণে হওয়া ব্যর্থতা ভবিষ্যৎ অর্ডারের risk score বাড়াবে; কুরিয়ার/পণ্যের সমস্যা বাড়াবে না।',
                    'Customer-caused failures raise future order risk; courier or product issues do not.'
                  )}
                </p>
              </div>
            )}

            <div className="space-y-1">
              <Label>{t('Internal Notes', 'Internal Notes')}</Label>
              <Textarea
                rows={2}
                value={editInternalNotes}
                onChange={(e) => setEditInternalNotes(e.target.value)}
                placeholder={t('অভ্যন্তরীণ নোট লিখুন...', 'Add an internal note...')}
                className="bg-background"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSelectedOrder(null)}
                className="cursor-pointer"
              >
                {t('বন্ধ করুন', 'Close')}
              </Button>
              <Button
                type="button"
                disabled={savingOrder || ((editOrderStatus === 'CANCELLED' || editOrderStatus === 'RETURNED') && !editFailureReason)}
                onClick={() => void handleSaveOrder()}
                className="bg-[#14532D] text-white hover:bg-[#166534] cursor-pointer"
              >
                {savingOrder ? t('সেভ হচ্ছে...', 'Saving...') : t('আপডেট সেভ করুন', 'Save Update')}
              </Button>
            </div>

            {selectedOrder.history?.length > 0 && (
              <div className="border-t border-border pt-3 space-y-1.5">
                <p className="text-xs font-bold text-muted-foreground">Order History</p>
                <div className="max-h-32 overflow-y-auto space-y-1 text-xs text-muted-foreground">
                  {selectedOrder.history.map((h, i) => (
                    <p key={i}>
                      {new Date(h.timestamp).toLocaleString()} — {h.actor}: {h.note || h.action}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PRODUCT CREATE / EDIT MODAL */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form
            onSubmit={handleSaveProduct}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-lg font-bold">
                {isNewProduct ? t('নতুন পণ্য / কম্বো যোগ করুন', 'Add New Product / Combo') : t('পণ্য সম্পাদনা', 'Edit Product')}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="rounded-lg p-1 hover:bg-secondary cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>{t('বাংলা নাম *', 'Bangla Name *')}</Label>
                <Input
                  required
                  value={editingProduct.nameBn || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, nameBn: e.target.value })}
                  className="bg-background"
                />
              </div>
              <div className="space-y-1">
                <Label>English Name *</Label>
                <Input
                  required
                  value={editingProduct.nameEn || ''}
                  onChange={(e) => {
                    const nameEn = e.target.value;
                    const autoSlug = isNewProduct
                      ? nameEn
                          .toLowerCase()
                          .trim()
                          .replace(/[^a-z0-9\s-]/g, '')
                          .replace(/\s+/g, '-')
                          .replace(/-+/g, '-')
                      : editingProduct.slug;
                    setEditingProduct({ ...editingProduct, nameEn, slug: autoSlug });
                  }}
                  className="bg-background"
                />
              </div>
              <div className="space-y-1">
                <Label>Slug *</Label>
                <Input
                  required
                  value={editingProduct.slug || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, slug: e.target.value })}
                  className="bg-background font-mono text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label>{t('ক্যাটাগরি', 'Category')}</Label>
                <select
                  value={editingProduct.category || 'nuts'}
                  onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {getCategoryLabel(c, language)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <Label>{t('সংক্ষিপ্ত বিবরণ (Short Description)', 'Short Description')}</Label>
              <Input
                value={editingProduct.shortDescBn || ''}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, shortDescBn: e.target.value })
                }
                className="bg-background"
              />
            </div>

            <div className="space-y-1">
              <Label>{t('বিস্তারিত বিবরণ (Long Description)', 'Long Description')}</Label>
              <Textarea
                rows={3}
                value={editingProduct.longDescBn || ''}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, longDescBn: e.target.value })
                }
                className="bg-background"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1">
                <Label>{t('ব্যাজ (Badge e.g. স্পেশাল অফার)', 'Badge (e.g. Special Offer)')}</Label>
                <Input
                  value={editingProduct.badgeBn || ''}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, badgeBn: e.target.value })
                  }
                  className="bg-background"
                />
              </div>
              <div className="space-y-1">
                <Label>{t('পরিমাণ / ওজন (e.g. 500g)', 'Size / Weight (e.g. 500g)')}</Label>
                <Input
                  value={editingProduct.weightOrQuantity || ''}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, weightOrQuantity: e.target.value })
                  }
                  className="bg-background"
                />
              </div>
              <div className="space-y-1">
                <Label>{t('স্টক পরিমাণ (Stock)', 'Stock Quantity')}</Label>
                <Input
                  type="number"
                  value={editingProduct.stockQuantity ?? 50}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, stockQuantity: Number(e.target.value) })
                  }
                  className="bg-background"
                />
              </div>
            </div>

            {/* Variants Editor */}
            <div className="space-y-2 rounded-xl border border-border bg-background p-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-bold">{t('ভ্যারিয়েন্ট ও মূল্য (Variants &amp; Pricing)', 'Variants & Pricing')}</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const current = editingProduct.variants || [];
                    const nextIdx = current.length + 1;
                    setEditingProduct({
                      ...editingProduct,
                      variants: [
                        ...current,
                        { id: `var-${nextIdx}`, label: `${nextIdx * 500}g`, price: null, regularPrice: null },
                      ],
                    });
                  }}
                  className="h-7 text-xs cursor-pointer"
                >
                  <Plus className="mr-1 h-3 w-3" />
                  {t('ভ্যারিয়েন্ট যোগ', 'Add Variant')}
                </Button>
              </div>
              <div className="space-y-2">
                {(editingProduct.variants || []).map((v, idx) => (
                  <div key={`${v.id}-${idx}`} className="grid grid-cols-12 gap-2 items-center">
                    <Input
                      placeholder="Label (e.g. 500g)"
                      value={v.label}
                      onChange={(e) => {
                        const next = [...(editingProduct.variants || [])];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setEditingProduct({ ...editingProduct, variants: next });
                      }}
                      className="col-span-5 h-9 bg-card text-xs"
                    />
                    <Input
                      type="number"
                      placeholder="Offer ৳"
                      value={v.price ?? ''}
                      onChange={(e) => {
                        const next = [...(editingProduct.variants || [])];
                        next[idx] = {
                          ...next[idx],
                          price: e.target.value ? Number(e.target.value) : null,
                        };
                        setEditingProduct({ ...editingProduct, variants: next });
                      }}
                      className="col-span-3 h-9 bg-card text-xs"
                    />
                    <Input
                      type="number"
                      placeholder="Regular ৳"
                      value={v.regularPrice ?? ''}
                      onChange={(e) => {
                        const next = [...(editingProduct.variants || [])];
                        next[idx] = {
                          ...next[idx],
                          regularPrice: e.target.value ? Number(e.target.value) : null,
                        };
                        setEditingProduct({ ...editingProduct, variants: next });
                      }}
                      className="col-span-3 h-9 bg-card text-xs"
                    />
                    {(editingProduct.variants?.length ?? 0) > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const next = (editingProduct.variants || []).filter((_, i) => i !== idx);
                          setEditingProduct({ ...editingProduct, variants: next });
                        }}
                        className="col-span-1 inline-flex h-9 items-center justify-center text-destructive cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>{t('হাইলাইটস (প্রতি লাইনে ১টি)', 'Highlights (one per line)')}</Label>
                <Textarea
                  rows={2}
                  value={(editingProduct.highlightsBn || []).join('\n')}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      highlightsBn: e.target.value.split('\n'),
                    })
                  }
                  placeholder={t('সঠিক নেট ওজন&#10;ফুড-গ্রেড জার', 'Accurate net weight&#10;Food-grade jar')}
                  className="bg-background text-xs"
                />
              </div>
              {editingProduct.isCombo && (
                <div className="space-y-1">
                  <Label>{t('কম্বো আইটেমসমূহ (প্রতি লাইনে ১টি)', 'Combo Items (one per line)')}</Label>
                  <Textarea
                    rows={2}
                    value={(editingProduct.comboItemsBn || []).join('\n')}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        comboItemsBn: e.target.value.split('\n'),
                      })
                    }
                    placeholder="Quaker Oats (1 kg)&#10;Mixed Nuts (400g)"
                    className="bg-background text-xs"
                  />
                </div>
              )}
            </div>

            {/* Two-angle Cloudinary image upload */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 rounded-xl border border-border bg-background p-3">
                <Label>{t('Primary Image (মূল ছবি)', 'Primary Image')}</Label>
                <Input
                  value={editingProduct.image || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                  placeholder="Cloudinary URL or /images/..."
                  className="bg-card text-xs"
                />
                <label className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold cursor-pointer hover:bg-secondary">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadingSlot === 'primary' ? t('আপলোড হচ্ছে...', 'Uploading...') : t('Cloudinary-তে আপলোড', 'Upload to Cloudinary')}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleUploadImage(file, 'primary');
                    }}
                  />
                </label>
              </div>

              <div className="space-y-1.5 rounded-xl border border-border bg-background p-3">
                <Label>{t('Secondary Image (২য় অ্যাঙ্গেল)', 'Secondary Image (2nd Angle)')}</Label>
                <Input
                  value={editingProduct.secondaryImage || ''}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, secondaryImage: e.target.value })
                  }
                  placeholder="Cloudinary URL"
                  className="bg-card text-xs"
                />
                <label className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold cursor-pointer hover:bg-secondary">
                  <Upload className="h-3.5 w-3.5" />
                  <span>
                    {uploadingSlot === 'secondary' ? t('আপলোড হচ্ছে...', 'Uploading...') : t('Cloudinary-তে আপলোড', 'Upload to Cloudinary')}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleUploadImage(file, 'secondary');
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingProduct.isActive !== false}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, isActive: e.target.checked })
                  }
                />
                <span>{t('Active (স্টোরে দেখাবে)', 'Active (visible in store)')}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingProduct.isCombo)}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, isCombo: e.target.checked })
                  }
                />
                <span>Combo Pack</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingProduct.isFeatured)}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, isFeatured: e.target.checked })
                  }
                />
                <span>Featured</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingProduct(null)}
                className="cursor-pointer"
              >
                {t('বাতিল', 'Cancel')}
              </Button>
              <Button
                type="submit"
                disabled={savingProduct}
                className="bg-[#14532D] text-white hover:bg-[#166534] cursor-pointer"
              >
                {savingProduct ? t('সেভ হচ্ছে...', 'Saving...') : t('সেভ করুন', 'Save')}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
