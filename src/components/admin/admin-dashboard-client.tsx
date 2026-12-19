'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Download,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  MapPin,
  Minus,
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
  OrderStatusBreakdownChart,
  RevenueTrendChart,
} from '@/components/admin/admin-charts';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { getMediaUrl } from '@/lib/media';
import { formatBdt } from '@/lib/order';
import { connectRealtime } from '@/lib/realtime-client';
import {
  AuditLogItem,
  CustomerInsightItem,
  DailyMetricPoint,
  DashboardStats,
  DistrictInsightItem,
  ProductPerformanceItem,
  StatusBreakdownItem,
} from '@/types/admin';
import { OrderDoc, OrderStatus, VerificationStatus } from '@/types/order';
import { CategoryDoc, Product } from '@/types/product';

type AdminTab = 'overview' | 'orders' | 'analytics' | 'products' | 'categories' | 'audit';
type InventoryFilter = 'all' | 'combos' | 'low' | 'out';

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
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);

  // Overview & Analytics
  const [stats, setStats] = useState<DashboardStats | null>(null);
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
    try {
      const res = await fetch('/api/admin/dashboard');
      if (res.status === 401) {
        router.push('/admin/login');
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to load dashboard');
        return;
      }
      setStats(data.stats);
      setDailySeries(data.dailySeries || []);
      setStatusBreakdown(data.statusBreakdown || []);
      setTopProducts(data.topProducts || []);
      setTopDistricts(data.topDistricts || []);
      setTopCustomers(data.topCustomers || []);
      setRecentOrders(data.recentOrders || []);
      setLowStock(data.lowStock || []);
      setAuditLogs(data.auditLogs || []);
      setError(null);
    } catch {
      setError('ড্যাশবোর্ড লোড করতে সমস্যা হয়েছে।');
    }
  }, [router]);

  const loadOrders = useCallback(async () => {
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
      if (res.ok) setOrders(data.orders || []);
      else setError(data.error || 'অর্ডার তালিকা লোড করতে সমস্যা হয়েছে।');
    } catch {
      setError('অর্ডার তালিকা লোড করতে সমস্যা হয়েছে।');
    }
  }, [dateFrom, dateTo, orderSearch, orderStatusFilter, router]);

  const loadProducts = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/products');
      if (res.status === 401) {
        router.push('/admin/login');
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
      } else {
        setError(await getResponseError(res, 'পণ্য তালিকা লোড করতে সমস্যা হয়েছে।'));
      }
    } catch {
      setError('পণ্য তালিকা লোড করতে সমস্যা হয়েছে।');
    }
  }, [router]);

  const loadCategories = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/categories');
      if (res.status === 401) {
        router.push('/admin/login');
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setCategories(data.categories || []);
      } else {
        setError(await getResponseError(res, 'ক্যাটাগরি লোড করতে সমস্যা হয়েছে।'));
      }
    } catch {
      setError('ক্যাটাগরি লোড করতে সমস্যা হয়েছে।');
    }
  }, [router]);

  useEffect(() => {
    let active = true;
    async function init() {
      if (!active) return;
      await Promise.all([loadDashboard(), loadOrders(), loadProducts(), loadCategories()]);
    }
    void init();
    return () => {
      active = false;
    };
  }, [loadDashboard, loadOrders, loadProducts, loadCategories]);

  useEffect(() => {
    return connectRealtime({
      getToken: async () => {
        const response = await fetch('/api/admin/realtime-token', { cache: 'no-store' });
        if (!response.ok) throw new Error(`Realtime auth failed (${response.status}).`);
        const data = (await response.json()) as { token: string };
        return data.token;
      },
      onStatus: setSocketConnected,
      onEvent: ({ event, payload }) => {
        if (event === 'order:created') {
          showToast(
            `নতুন অর্ডার এসেছে: ${String(payload.orderId || '')} (${formatBdt(
              typeof payload.totalAmount === 'number' ? payload.totalAmount : 0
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
  }, [loadDashboard, loadOrders, loadProducts, loadCategories]);

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/admin/auth/logout', { method: 'POST' });
      if (!response.ok) {
        setError(await getResponseError(response, 'লগআউট করতে সমস্যা হয়েছে।'));
        return;
      }
      router.push('/admin/login');
      router.refresh();
    } catch {
      setError('লগআউট করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    }
  };

  const openOrderModal = (order: OrderDoc) => {
    setSelectedOrder(order);
    setEditOrderStatus(order.orderStatus);
    setEditVerifStatus(order.verificationStatus);
    setEditInternalNotes(order.internalNotes || '');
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
          internalNotes: editInternalNotes,
        }),
      });
      const data = await res.json();
      if (res.ok && data.order) {
        setSelectedOrder(data.order);
        showToast(`অর্ডার ${data.order.orderId} আপডেট হয়েছে`);
        await Promise.all([loadOrders(), loadDashboard()]);
      } else {
        setError(data.error || 'অর্ডার আপডেট ব্যর্থ হয়েছে।');
      }
    } catch {
      setError('অর্ডার আপডেট করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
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
        setError(await getResponseError(res, 'স্টক আপডেট করতে সমস্যা হয়েছে।'));
        return;
      }
      showToast(`${product.nameBn} — স্টক ${nextStock} আপডেট হয়েছে`);
      await Promise.all([loadProducts(), loadDashboard()]);
    } catch {
      setError('স্টক আপডেট করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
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
      p.nameBn,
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
        setError(signData.error || 'Cloudinary আপলোড কনফিগার করা নেই।');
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
        setError('Cloudinary-তে ছবি আপলোড ব্যর্থ হয়েছে।');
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
      setError('ছবি আপলোডের সময় নেটওয়ার্ক সমস্যা হয়েছে।');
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
        setError(data.error || 'পণ্য সংরক্ষণ ব্যর্থ হয়েছে।');
        return;
      }
      setEditingProduct(null);
      showToast(isNewProduct ? 'নতুন পণ্য যোগ হয়েছে' : 'পণ্য আপডেট হয়েছে');
      await Promise.all([loadProducts(), loadDashboard()]);
    } catch {
      setError('পণ্য সংরক্ষণ করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('আপনি কি নিশ্চিতভাবে এই পণ্যটি মুছতে চান?')) return;
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        setError(await getResponseError(res, 'পণ্য মুছতে সমস্যা হয়েছে।'));
        return;
      }
      showToast('পণ্য মুছে ফেলা হয়েছে');
      await Promise.all([loadProducts(), loadDashboard()]);
    } catch {
      setError('পণ্য মুছতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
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
        setError(await getResponseError(res, 'ক্যাটাগরি যোগ করতে সমস্যা হয়েছে।'));
        return;
      }
      setNewCatBn('');
      setNewCatEn('');
      showToast('ক্যাটাগরি যোগ হয়েছে');
      await loadCategories();
    } catch {
      setError('ক্যাটাগরি যোগ করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/categories/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        setError(await getResponseError(res, 'ক্যাটাগরি মুছতে সমস্যা হয়েছে।'));
        return;
      }
      showToast('ক্যাটাগরি মুছে ফেলা হয়েছে');
      await loadCategories();
    } catch {
      setError('ক্যাটাগরি মুছতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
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
              <span className="hidden sm:inline">রিফ্রেশ</span>
            </Button>
            <ThemeToggle />
            <Link
              href="/"
              target="_blank"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-semibold hover:bg-secondary"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">স্টোর</span>
            </Link>
            <Button
              type="button"
              variant="outline"
              onClick={handleLogout}
              className="h-9 gap-1.5 text-xs font-semibold text-destructive cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">লগআউট</span>
            </Button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-[1440px] gap-1 overflow-x-auto px-4 pb-2 sm:px-6">
          {[
            { id: 'overview', label: 'ওভারভিউ', icon: LayoutDashboard },
            { id: 'orders', label: `অর্ডার (${stats?.totalOrders ?? 0})`, icon: ShoppingCart },
            { id: 'analytics', label: 'সেলস ও রিপোর্ট', icon: BarChart3 },
            { id: 'products', label: `ইনভেন্টরি ও পণ্য (${products.length})`, icon: Package },
            { id: 'categories', label: 'ক্যাটাগরি', icon: FolderTree },
            { id: 'audit', label: 'অডিট লগ', icon: ClipboardList },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as AdminTab)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#14532D] text-white'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 space-y-6">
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
          <div className="space-y-6">
            {/* 6 KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <div className="rounded-2xl border border-border bg-card p-4">
                <p className="text-xs font-medium text-muted-foreground">সম্পন্ন বিক্রয় (Delivered)</p>
                <p className="mt-1 text-2xl font-bold text-[#14532D] dark:text-[#4ADE80]">
                  {formatBdt(stats?.deliveredSalesTotal ?? 0)}
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Delivered: {stats?.deliveredOrders ?? 0} ({stats?.deliveredRate ?? 0}%)
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-card p-4">
                <p className="text-xs font-medium text-muted-foreground">অ্যাক্টিভ পাইপলাইন</p>
                <p className="mt-1 text-2xl font-bold text-[#D99A00]">
                  {formatBdt(stats?.pipelineSalesTotal ?? 0)}
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Pending: {stats?.pendingOrders ?? 0} • Shipped: {stats?.shippedOrders ?? 0}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-card p-4">
                <p className="text-xs font-medium text-muted-foreground">মোট অর্ডার</p>
                <p className="mt-1 text-2xl font-bold">{stats?.totalOrders ?? 0}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Confirmed: {stats?.confirmedOrders ?? 0} • Cancelled: {stats?.cancelledOrders ?? 0}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-card p-4">
                <p className="text-xs font-medium text-muted-foreground">গড় অর্ডার মূল্য (AOV)</p>
                <p className="mt-1 text-2xl font-bold">{formatBdt(stats?.averageOrderValue ?? 0)}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  High Risk: {stats?.highRiskOrders ?? 0}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-card p-4">
                <p className="text-xs font-medium text-muted-foreground">ক্রেতা (Customers)</p>
                <p className="mt-1 text-2xl font-bold">{stats?.uniqueCustomers ?? 0}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Repeat Buyers: {stats?.repeatCustomers ?? 0}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-card p-4">
                <p className="text-xs font-medium text-muted-foreground">ইনভেন্টরি হেলথ</p>
                <p className="mt-1 text-2xl font-bold">{stats?.totalInventoryUnits ?? 0} pcs</p>
                <p className="mt-1 text-[11px] text-[#D99A00]">
                  Low: {stats?.lowStockProducts ?? 0} • Out: {stats?.outOfStockProducts ?? 0}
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

            {/* Recent Orders & Low Stock */}
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold">সাম্প্রতিক অর্ডার</h2>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setTab('orders')}
                    className="cursor-pointer"
                  >
                    সব দেখুন
                  </Button>
                </div>
                {recentOrders.length === 0 ? (
                  <p className="text-sm text-muted-foreground">এখনো কোনো অর্ডার আসেনি।</p>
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
                          <p className="text-xs text-muted-foreground">{o.district}</p>
                        </div>
                        <div className="text-right">
                          <Badge>{o.orderStatus}</Badge>
                          <p className="mt-1 text-xs font-bold">{formatBdt(o.totalAmount)}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold">লো স্টক সতর্কতা (≤ 10)</h2>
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
                    ইনভেন্টরি দেখুন
                  </Button>
                </div>
                {lowStock.length === 0 ? (
                  <p className="text-sm text-muted-foreground">সব পণ্যের স্টক পর্যাপ্ত রয়েছে।</p>
                ) : (
                  <div className="space-y-2">
                    {lowStock.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background p-3"
                      >
                        <span className="truncate text-sm font-semibold">{p.nameBn}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge variant="destructive">স্টক: {p.stockQuantity ?? 0}</Badge>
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
        )}

        {/* TAB 2: ORDERS */}
        {tab === 'orders' && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap flex-1 gap-2">
                <div className="relative flex-1 min-w-52 max-w-sm">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Order ID, নাম, ফোন বা জেলা..."
                    className="h-10 pl-9 bg-card"
                  />
                </div>
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
                >
                  <option value="ALL">সব স্ট্যাটাস</option>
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
                  <span>CSV এক্সপোর্ট</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void loadOrders()}
                  className="h-10 gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>রিফ্রেশ</span>
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-border bg-card">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-secondary/50 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Order ID</th>
                    <th className="px-4 py-3">ক্রেতা</th>
                    <th className="px-4 py-3">জেলা</th>
                    <th className="px-4 py-3">মোট</th>
                    <th className="px-4 py-3">Order Status</th>
                    <th className="px-4 py-3">Verification</th>
                    <th className="px-4 py-3">Risk</th>
                    <th className="px-4 py-3 text-right">অ্যাকশন</th>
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
                      <td className="px-4 py-3 text-xs">{order.district}</td>
                      <td className="px-4 py-3 font-bold">{formatBdt(order.totalAmount)}</td>
                      <td className="px-4 py-3">
                        <Badge>{order.orderStatus}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline">{order.verificationStatus}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        {order.riskScore > 0 ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#D99A00]">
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
                          বিস্তারিত
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                        কোনো অর্ডার পাওয়া যায়নি।
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: ANALYTICS & SALES REPORTS */}
        {tab === 'analytics' && (
          <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold">বিস্তারিত সেলস, পণ্য ও ক্রেতা বিশ্লেষণ</h2>
                <p className="text-xs text-muted-foreground">
                  বাতিল ও রিটার্ন অর্ডার ব্যতীত প্রকৃত অর্ডার ও ডেলিভারি পারফরম্যান্স।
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
                <span>সেলস রিপোর্ট (CSV)</span>
              </Button>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Top Products Performance */}
              <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
                <h3 className="flex items-center gap-2 text-base font-bold">
                  <TrendingUp className="h-4 w-4 text-[#65A30D]" />
                  <span>সেরা পারফর্মিং পণ্য (Product Performance)</span>
                </h3>
                {topProducts.length === 0 ? (
                  <p className="text-sm text-muted-foreground">এখনো কোনো বিক্রয় ডেটা নেই।</p>
                ) : (
                  <div className="space-y-3">
                    {topProducts.map((item) => {
                      const pct = Math.round((item.revenue / maxProductRev) * 100);
                      return (
                        <div key={item.productId} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="truncate font-semibold text-foreground">
                              {item.nameBn}
                            </span>
                            <span className="shrink-0 text-muted-foreground">
                              {item.unitsSold} pcs •{' '}
                              <strong className="text-foreground">{formatBdt(item.revenue)}</strong>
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
                  <MapPin className="h-4 w-4 text-[#D99A00]" />
                  <span>জেলাভিত্তিক অর্ডার (Top Districts)</span>
                </h3>
                {topDistricts.length === 0 ? (
                  <p className="text-sm text-muted-foreground">এখনো কোনো জেলা ডেটা নেই।</p>
                ) : (
                  <div className="space-y-3">
                    {topDistricts.map((dist) => {
                      const pct = Math.round((dist.orders / maxDistrictOrders) * 100);
                      return (
                        <div key={dist.district} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-foreground">{dist.district}</span>
                            <span className="text-muted-foreground">
                              {dist.orders} orders •{' '}
                              <strong className="text-foreground">{formatBdt(dist.revenue)}</strong>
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
                <span>ক্রেতা বিশ্লেষণ (Top &amp; Repeat Customers)</span>
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                    <tr>
                      <th className="py-2 pr-4">ক্রেতা</th>
                      <th className="py-2 pr-4">মোবাইল</th>
                      <th className="py-2 pr-4">জেলা</th>
                      <th className="py-2 pr-4 text-center">অর্ডার</th>
                      <th className="py-2 pr-4 text-right">মোট ক্রয়</th>
                      <th className="py-2 text-right">সর্বশেষ অর্ডার</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {topCustomers.map((c) => (
                      <tr key={c.phone}>
                        <td className="py-2.5 pr-4 font-semibold">{c.customerName}</td>
                        <td className="py-2.5 pr-4 font-mono text-xs">{c.phone}</td>
                        <td className="py-2.5 pr-4 text-xs">{c.district}</td>
                        <td className="py-2.5 pr-4 text-center">
                          <Badge variant={c.orderCount > 1 ? 'default' : 'outline'}>
                            {c.orderCount}
                          </Badge>
                        </td>
                        <td className="py-2.5 pr-4 text-right font-bold">
                          {formatBdt(c.totalSpent)}
                        </td>
                        <td className="py-2.5 text-right text-xs text-muted-foreground">
                          {new Date(c.lastOrderAt).toLocaleDateString('bn-BD')}
                        </td>
                      </tr>
                    ))}
                    {topCustomers.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-6 text-center text-muted-foreground">
                          এখনো কোনো ক্রেতা ডেটা নেই।
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: INVENTORY & PRODUCTS */}
        {tab === 'products' && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-64">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="পণ্য খুঁজুন..."
                    className="h-9 pl-9 bg-card text-sm"
                  />
                </div>
                {(
                  [
                    { id: 'all', label: 'সব' },
                    { id: 'combos', label: 'কম্বো' },
                    { id: 'low', label: 'লো স্টক (≤10)' },
                    { id: 'out', label: 'স্টক শেষ (0)' },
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
                <span>নতুন পণ্য / কম্বো</span>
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
                          alt={p.nameBn}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap gap-1 mb-1">
                          {p.isCombo && (
                            <Badge className="bg-[#D99A00] text-white text-[10px]">Combo</Badge>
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
                        <p className="truncate font-bold text-sm">{p.nameBn}</p>
                        <p className="truncate text-xs text-muted-foreground">{p.nameEn}</p>
                        <p className="mt-1 text-xs font-semibold text-[#14532D] dark:text-[#4ADE80]">
                          {formatBdt(p.variants[0]?.price ?? null)}
                        </p>
                      </div>
                    </div>

                    {/* Quick Inventory & Action Controls */}
                    <div className="flex items-center justify-between gap-2 border-t border-border pt-2.5">
                      <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-1.5 py-1">
                        <button
                          type="button"
                          aria-label="স্টক কমান"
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
                              ? 'text-[#D99A00]'
                              : 'text-foreground'
                          }`}
                        >
                          {stock} pcs
                        </span>
                        <button
                          type="button"
                          aria-label="স্টক বাড়ান"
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
                          সম্পাদনা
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
        )}

        {/* TAB 5: CATEGORIES */}
        {tab === 'categories' && (
          <div className="max-w-2xl space-y-6">
            <form
              onSubmit={handleAddCategory}
              className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-end"
            >
              <div className="flex-1 space-y-1">
                <Label>ক্যাটাগরির বাংলা নাম</Label>
                <Input
                  value={newCatBn}
                  onChange={(e) => setNewCatBn(e.target.value)}
                  placeholder="যেমন: সরিষার তেল"
                  className="bg-background"
                />
              </div>
              <div className="flex-1 space-y-1">
                <Label>English Slug / Name</Label>
                <Input
                  value={newCatEn}
                  onChange={(e) => setNewCatEn(e.target.value)}
                  placeholder="e.g. mustard-oil"
                  className="bg-background"
                />
              </div>
              <Button type="submit" className="bg-[#14532D] text-white hover:bg-[#166534] cursor-pointer">
                যোগ করুন
              </Button>
            </form>

            <div className="space-y-2">
              {categories.map((c) => (
                <div
                  key={c.slug}
                  className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3"
                >
                  <div>
                    <p className="font-semibold">{c.labelBn}</p>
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
        )}

        {/* TAB 6: AUDIT LOG */}
        {tab === 'audit' && (
          <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
            <h2 className="text-lg font-bold">সাম্প্রতিক অডিট লগ (Audit Activity)</h2>
            {auditLogs.length === 0 ? (
              <p className="text-sm text-muted-foreground">এখনো কোনো অডিট লগ তৈরি হয়নি।</p>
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
                      {new Date(log.createdAt).toLocaleString('bn-BD')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* ORDER DETAIL MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card p-6 space-y-5">
            <div className="flex items-start justify-between border-b border-border pb-3">
              <div>
                <p className="font-mono text-sm font-bold">{selectedOrder.orderId}</p>
                <p className="text-lg font-bold">{selectedOrder.customerName}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(selectedOrder.createdAt).toLocaleString('bn-BD')}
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
                <span>কল করুন ({selectedOrder.phone})</span>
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
                <strong>জেলা:</strong> {selectedOrder.district}
              </p>
              <p>
                <strong>ঠিকানা:</strong> {selectedOrder.address}
              </p>
              {selectedOrder.note && (
                <p>
                  <strong>ক্রেতার নোট:</strong> {selectedOrder.note}
                </p>
              )}
            </div>

            {selectedOrder.riskScore > 0 && (
              <div className="rounded-xl border border-[#D99A00]/40 bg-[#D99A00]/10 p-3 text-xs space-y-1">
                <p className="font-bold text-[#D99A00]">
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
              <p className="font-bold">পণ্যসমূহ (মোট: {formatBdt(selectedOrder.totalAmount)})</p>
              {selectedOrder.items.map((it) => (
                <div
                  key={`${it.productId}-${it.variantId}`}
                  className="flex justify-between rounded-lg border border-border bg-background px-3 py-2"
                >
                  <span>
                    {it.nameBn} ({it.variantLabel}) × {it.quantity}
                  </span>
                  <span className="font-semibold">{formatBdt(it.lineTotal)}</span>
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

            <div className="space-y-1">
              <Label>Internal Notes</Label>
              <Textarea
                rows={2}
                value={editInternalNotes}
                onChange={(e) => setEditInternalNotes(e.target.value)}
                placeholder="অভ্যন্তরীণ নোট লিখুন..."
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
                বন্ধ করুন
              </Button>
              <Button
                type="button"
                disabled={savingOrder}
                onClick={() => void handleSaveOrder()}
                className="bg-[#14532D] text-white hover:bg-[#166534] cursor-pointer"
              >
                {savingOrder ? 'সেভ হচ্ছে...' : 'আপডেট সেভ করুন'}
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
                {isNewProduct ? 'নতুন পণ্য / কম্বো যোগ করুন' : 'পণ্য সম্পাদনা'}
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
                <Label>বাংলা নাম *</Label>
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
                <Label>Category</Label>
                <select
                  value={editingProduct.category || 'nuts'}
                  onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.labelBn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <Label>সংক্ষিপ্ত বিবরণ (Short Description)</Label>
              <Input
                value={editingProduct.shortDescBn || ''}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, shortDescBn: e.target.value })
                }
                className="bg-background"
              />
            </div>

            <div className="space-y-1">
              <Label>বিস্তারিত বিবরণ (Long Description)</Label>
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
                <Label>ব্যাজ (Badge e.g. স্পেশাল অফার)</Label>
                <Input
                  value={editingProduct.badgeBn || ''}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, badgeBn: e.target.value })
                  }
                  className="bg-background"
                />
              </div>
              <div className="space-y-1">
                <Label>পরিমাণ / ওজন (e.g. 500g)</Label>
                <Input
                  value={editingProduct.weightOrQuantity || ''}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, weightOrQuantity: e.target.value })
                  }
                  className="bg-background"
                />
              </div>
              <div className="space-y-1">
                <Label>স্টক পরিমাণ (Stock)</Label>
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
                <Label className="text-sm font-bold">ভ্যারিয়েন্ট ও মূল্য (Variants &amp; Pricing)</Label>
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
                  ভ্যারিয়েন্ট যোগ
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
                <Label>হাইলাইটস (প্রতি লাইনে ১টি)</Label>
                <Textarea
                  rows={2}
                  value={(editingProduct.highlightsBn || []).join('\n')}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      highlightsBn: e.target.value.split('\n'),
                    })
                  }
                  placeholder="সঠিক নেট ওজন&#10;ফুড-গ্রেড জার"
                  className="bg-background text-xs"
                />
              </div>
              {editingProduct.isCombo && (
                <div className="space-y-1">
                  <Label>কম্বো আইটেমসমূহ (প্রতি লাইনে ১টি)</Label>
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
                <Label>Primary Image (মূল ছবি)</Label>
                <Input
                  value={editingProduct.image || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                  placeholder="Cloudinary URL or /images/..."
                  className="bg-card text-xs"
                />
                <label className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold cursor-pointer hover:bg-secondary">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadingSlot === 'primary' ? 'আপলোড হচ্ছে...' : 'Cloudinary-তে আপলোড'}</span>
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
                <Label>Secondary Image (২য় অ্যাঙ্গেল)</Label>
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
                    {uploadingSlot === 'secondary' ? 'আপলোড হচ্ছে...' : 'Cloudinary-তে আপলোড'}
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
                <span>Active (স্টোরে দেখাবে)</span>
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
                বাতিল
              </Button>
              <Button
                type="submit"
                disabled={savingProduct}
                className="bg-[#14532D] text-white hover:bg-[#166534] cursor-pointer"
              >
                {savingProduct ? 'সেভ হচ্ছে...' : 'সেভ করুন'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
