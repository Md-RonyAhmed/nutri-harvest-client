import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getDb, isDatabaseConfigured } from '@/lib/db';
import { seedCatalogIfEmpty } from '@/lib/services/products';
import {
  getStorefrontAnalyticsStats,
  getUncontactedAbandonedCheckouts,
} from '@/lib/services/storefront-analytics';
import {
  AuditLogItem,
  CustomerInsightItem,
  DailyMetricPoint,
  DashboardStats,
  DistrictInsightItem,
  ProductPerformanceItem,
  StatusBreakdownItem,
} from '@/types/admin';
import { OrderDoc, OrderStatus } from '@/types/order';
import { Product } from '@/types/product';

const ALL_STATUSES: OrderStatus[] = [
  'PENDING',
  'CONTACTING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'RETURNED',
];

export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
  }

  try {
    await seedCatalogIfEmpty();
    const db = await getDb();
    const ordersCol = db.collection<OrderDoc>('orders');
    const productsCol = db.collection<Product>('products');

    const [
      allOrdersRaw,
      allProductsRaw,
      auditLogsRaw,
      storefrontAnalytics,
      abandonedCheckoutContacts,
    ] = await Promise.all([
      ordersCol.find({}).sort({ createdAt: -1 }).toArray(),
      productsCol.find({}).toArray(),
      db.collection('auditLogs').find({}).sort({ createdAt: -1 }).limit(15).toArray(),
      getStorefrontAnalyticsStats(),
      getUncontactedAbandonedCheckouts(),
    ]);

    const orders = allOrdersRaw.map((o) => {
      const copy = { ...o } as unknown as Record<string, unknown>;
      delete copy._id;
      return copy as unknown as OrderDoc;
    });

    const products = allProductsRaw.map((p) => {
      const copy = { ...p } as unknown as Record<string, unknown>;
      delete copy._id;
      return copy as unknown as Product;
    });

    const auditLogs: AuditLogItem[] = auditLogsRaw.map((a) => ({
      type: String(a.type ?? ''),
      orderId: a.orderId ? String(a.orderId) : undefined,
      productId: a.productId ? String(a.productId) : undefined,
      actor: String(a.actor ?? 'system'),
      createdAt: String(a.createdAt ?? ''),
    }));

    // Status breakdown
    const statusMap = new Map<OrderStatus, { count: number; amount: number }>();
    for (const s of ALL_STATUSES) statusMap.set(s, { count: 0, amount: 0 });

    let deliveredSalesTotal = 0;
    let pipelineSalesTotal = 0;
    let highRiskOrders = 0;

    // Daily 30-day series
    const today = new Date();
    const dailyMap = new Map<string, DailyMetricPoint>();
    for (let i = 29; i >= 0; i -= 1) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = `${d.getDate()}/${d.getMonth() + 1}`;
      dailyMap.set(key, {
        date: key,
        label,
        orders: 0,
        deliveredOrders: 0,
        deliveredRevenue: 0,
        pipelineRevenue: 0,
      });
    }

    const productPerfMap = new Map<string, ProductPerformanceItem>();
    const districtMap = new Map<string, DistrictInsightItem>();
    const customerMap = new Map<string, CustomerInsightItem>();

    for (const order of orders) {
      const st = statusMap.get(order.orderStatus);
      if (st) {
        st.count += 1;
        st.amount += order.totalAmount || 0;
      }

      if (order.orderStatus === 'DELIVERED') {
        deliveredSalesTotal += order.totalAmount || 0;
      } else if (order.orderStatus !== 'CANCELLED' && order.orderStatus !== 'RETURNED') {
        pipelineSalesTotal += order.totalAmount || 0;
      }

      if ((order.riskScore || 0) >= 30) {
        highRiskOrders += 1;
      }

      const dayKey = (order.createdAt || '').slice(0, 10);
      const dayBucket = dailyMap.get(dayKey);
      if (dayBucket) {
        dayBucket.orders += 1;
        if (order.orderStatus === 'DELIVERED') {
          dayBucket.deliveredOrders += 1;
          dayBucket.deliveredRevenue += order.totalAmount || 0;
        } else if (order.orderStatus !== 'CANCELLED' && order.orderStatus !== 'RETURNED') {
          dayBucket.pipelineRevenue += order.totalAmount || 0;
        }
      }

      // Product & District & Customer insights (exclude cancelled/returned for product/district revenue)
      if (order.orderStatus !== 'CANCELLED' && order.orderStatus !== 'RETURNED') {
        for (const item of order.items || []) {
          const existing = productPerfMap.get(item.productId) || {
            productId: item.productId,
            nameBn: item.nameBn,
            unitsSold: 0,
            revenue: 0,
            orderCount: 0,
          };
          existing.unitsSold += item.quantity || 0;
          existing.revenue += item.lineTotal || 0;
          existing.orderCount += 1;
          productPerfMap.set(item.productId, existing);
        }

        const dist = order.district || 'Unknown';
        const dEntry = districtMap.get(dist) || { district: dist, orders: 0, revenue: 0 };
        dEntry.orders += 1;
        dEntry.revenue += order.totalAmount || 0;
        districtMap.set(dist, dEntry);
      }

      const phone = order.phone || 'unknown';
      const cEntry = customerMap.get(phone) || {
        phone,
        customerName: order.customerName,
        district: order.district,
        orderCount: 0,
        totalSpent: 0,
        lastOrderAt: order.createdAt,
      };
      cEntry.orderCount += 1;
      if (order.orderStatus !== 'CANCELLED' && order.orderStatus !== 'RETURNED') {
        cEntry.totalSpent += order.totalAmount || 0;
      }
      if (order.createdAt > cEntry.lastOrderAt) {
        cEntry.lastOrderAt = order.createdAt;
      }
      customerMap.set(phone, cEntry);
    }

    const deliveredCount = statusMap.get('DELIVERED')?.count ?? 0;
    const totalOrders = orders.length;
    const lowStockList = products
      .filter((p) => (p.stockQuantity ?? 50) <= 10)
      .sort((a, b) => (a.stockQuantity ?? 50) - (b.stockQuantity ?? 50));
    const outOfStockCount = products.filter((p) => (p.stockQuantity ?? 50) <= 0).length;
    const totalInventoryUnits = products.reduce((acc, p) => acc + (p.stockQuantity ?? 50), 0);

    const customers = Array.from(customerMap.values());
    const repeatCustomers = customers.filter((c) => c.orderCount > 1).length;

    const stats: DashboardStats = {
      totalOrders,
      pendingOrders: statusMap.get('PENDING')?.count ?? 0,
      contactingOrders: statusMap.get('CONTACTING')?.count ?? 0,
      confirmedOrders: statusMap.get('CONFIRMED')?.count ?? 0,
      processingOrders: statusMap.get('PROCESSING')?.count ?? 0,
      shippedOrders: statusMap.get('SHIPPED')?.count ?? 0,
      deliveredOrders: deliveredCount,
      cancelledOrders: statusMap.get('CANCELLED')?.count ?? 0,
      returnedOrders: statusMap.get('RETURNED')?.count ?? 0,
      deliveredSalesTotal,
      pipelineSalesTotal,
      averageOrderValue: deliveredCount > 0 ? Math.round(deliveredSalesTotal / deliveredCount) : 0,
      deliveredRate: totalOrders > 0 ? Math.round((deliveredCount / totalOrders) * 100) : 0,
      totalProducts: products.length,
      activeProducts: products.filter((p) => p.isActive !== false).length,
      comboProducts: products.filter((p) => p.isCombo).length,
      lowStockProducts: lowStockList.length,
      outOfStockProducts: outOfStockCount,
      totalInventoryUnits,
      uniqueCustomers: customers.length,
      repeatCustomers,
      highRiskOrders,
    };

    const statusBreakdown: StatusBreakdownItem[] = ALL_STATUSES.map((status) => ({
      status,
      count: statusMap.get(status)?.count ?? 0,
      amount: statusMap.get(status)?.amount ?? 0,
    }));

    const topProducts = Array.from(productPerfMap.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);

    const topDistricts = Array.from(districtMap.values())
      .sort((a, b) => b.orders - a.orders)
      .slice(0, 8);

    const topCustomers = customers
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 12);

    return NextResponse.json({
      stats,
      storefrontAnalytics,
      abandonedCheckoutContacts,
      dailySeries: Array.from(dailyMap.values()),
      statusBreakdown,
      topProducts,
      topDistricts,
      topCustomers,
      recentOrders: orders.slice(0, 8),
      lowStock: lowStockList.slice(0, 10),
      auditLogs,
    });
  } catch (error) {
    console.error('GET /api/admin/dashboard error:', error instanceof Error ? error.message : 'Unknown');
    return NextResponse.json({ error: 'ড্যাশবোর্ড ডেটা লোড করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}
