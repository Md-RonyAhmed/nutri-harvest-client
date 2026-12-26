'use client';

import { useMemo, useState } from 'react';
import { formatBdt } from '@/lib/order';
import { DailyMetricPoint, StatusBreakdownItem, StorefrontAnalyticsStats } from '@/types/admin';
import { OrderStatus } from '@/types/order';
import { useLanguage } from '@/context/language-context';

const STATUS_COLORS: Record<OrderStatus, { label: string; bar: string; badge: string }> = {
  PENDING: { label: 'Pending', bar: 'bg-[#D99A00]', badge: 'bg-[#D99A00]/15 text-[#9A6B00] dark:text-[#FBBF24]' },
  CONTACTING: { label: 'Contacting', bar: 'bg-blue-500', badge: 'bg-blue-500/15 text-blue-500' },
  CONFIRMED: { label: 'Confirmed', bar: 'bg-emerald-500', badge: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' },
  PROCESSING: { label: 'Processing', bar: 'bg-teal-500', badge: 'bg-teal-500/15 text-teal-600 dark:text-teal-400' },
  SHIPPED: { label: 'Shipped', bar: 'bg-indigo-500', badge: 'bg-indigo-500/15 text-indigo-500' },
  DELIVERED: { label: 'Delivered', bar: 'bg-[#14532D] dark:bg-[#22C55E]', badge: 'bg-[#14532D]/15 text-[#14532D] dark:bg-[#22C55E]/15 dark:text-[#4ADE80]' },
  CANCELLED: { label: 'Cancelled', bar: 'bg-destructive', badge: 'bg-destructive/15 text-destructive' },
  RETURNED: { label: 'Returned', bar: 'bg-muted-foreground', badge: 'bg-muted text-muted-foreground' },
};

export function RevenueTrendChart({ series }: { series: DailyMetricPoint[] }) {
  const { language, t } = useLanguage();
  const [range, setRange] = useState<7 | 14 | 30>(14);
  const [metric, setMetric] = useState<'revenue' | 'orders'>('revenue');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const visible = useMemo(() => series.slice(-range), [series, range]);

  const maxVal = useMemo(() => {
    const vals = visible.map((d) =>
      metric === 'revenue' ? d.deliveredRevenue + d.pipelineRevenue : d.orders
    );
    return Math.max(1, ...vals);
  }, [visible, metric]);

  const totalDelivered = useMemo(
    () => visible.reduce((acc, d) => acc + d.deliveredRevenue, 0),
    [visible]
  );
  const totalPipeline = useMemo(
    () => visible.reduce((acc, d) => acc + d.pipelineRevenue, 0),
    [visible]
  );
  const totalOrdersCount = useMemo(
    () => visible.reduce((acc, d) => acc + d.orders, 0),
    [visible]
  );

  const activePoint = hoveredIdx !== null ? visible[hoveredIdx] : null;

  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-bold text-foreground">
            {metric === 'revenue'
              ? t('রাজস্ব ও পাইপলাইন ট্রেন্ড', 'Revenue & Pipeline Trend')
              : t('দৈনিক অর্ডার ট্রেন্ড', 'Daily Order Trend')}
          </h3>
          <p className="text-xs text-muted-foreground">
            {metric === 'revenue'
              ? `${t('Delivered:', 'Delivered:')} ${formatBdt(totalDelivered, language)} • ${t('Pipeline:', 'Pipeline:')} ${formatBdt(totalPipeline, language)}`
              : t(`মোট অর্ডার: ${totalOrdersCount}টি (গত ${range} দিন)`, `Total Orders: ${totalOrdersCount} (last ${range} days)`)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-border bg-background p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setMetric('revenue')}
              className={`rounded-md px-2.5 py-1 font-semibold cursor-pointer ${
                metric === 'revenue' ? 'bg-[#14532D] text-white' : 'text-muted-foreground'
              }`}
            >
              Revenue
            </button>
            <button
              type="button"
              onClick={() => setMetric('orders')}
              className={`rounded-md px-2.5 py-1 font-semibold cursor-pointer ${
                metric === 'orders' ? 'bg-[#14532D] text-white' : 'text-muted-foreground'
              }`}
            >
              Orders
            </button>
          </div>

          <div className="inline-flex rounded-lg border border-border bg-background p-0.5 text-xs">
            {([7, 14, 30] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`rounded-md px-2 py-1 font-semibold cursor-pointer ${
                  range === r ? 'bg-secondary text-foreground' : 'text-muted-foreground'
                }`}
              >
                {r}D
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Hover readout */}
      <div className="flex min-h-6 items-center justify-between rounded-lg bg-background px-3 py-1.5 text-xs">
        {activePoint ? (
          <>
            <span className="font-semibold text-foreground">{activePoint.date}</span>
            <span className="text-muted-foreground">
              Orders: <strong className="text-foreground">{activePoint.orders}</strong> • Delivered:{' '}
              <strong className="text-[#14532D] dark:text-[#4ADE80]">
                {formatBdt(activePoint.deliveredRevenue, language)}
              </strong>{' '}
              • {t('Pipeline:', 'Pipeline:')} <strong className="text-[#9A6B00] dark:text-[#FBBF24]">{formatBdt(activePoint.pipelineRevenue, language)}</strong>
            </span>
          </>
        ) : (
          <span className="text-muted-foreground">{t('বিস্তারিত দেখতে যেকোনো বার-এ মাউস রাখুন', 'Hover over a bar to see details')}</span>
        )}
      </div>

      {/* Interactive Bar Chart */}
      <div className="flex h-48 items-end gap-1.5 pt-2">
        {visible.map((point, idx) => {
          const totalVal =
            metric === 'revenue' ? point.deliveredRevenue + point.pipelineRevenue : point.orders;
          const totalPct = Math.max(4, Math.round((totalVal / maxVal) * 100));
          const deliveredVal = metric === 'revenue' ? point.deliveredRevenue : point.deliveredOrders;
          const deliveredPct = totalVal > 0 ? Math.round((deliveredVal / totalVal) * 100) : 0;

          return (
            <div
              key={point.date}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="group flex flex-1 flex-col items-center gap-1.5 h-full justify-end cursor-pointer"
            >
              <div
                style={{ height: `${totalVal === 0 ? 4 : totalPct}%` }}
                className={`relative w-full max-w-8 overflow-hidden rounded-t-md transition-all ${
                  totalVal === 0
                    ? 'bg-border/60'
                    : 'bg-[#D99A00]/65 group-hover:ring-2 group-hover:ring-[#14532D]'
                }`}
              >
                {totalVal > 0 && (
                  <div
                    style={{ height: `${deliveredPct}%` }}
                    className="absolute inset-x-0 bottom-0 bg-[#14532D] dark:bg-[#22C55E]"
                  />
                )}
              </div>
              <span className="text-[10px] text-muted-foreground">
                {range <= 14 || idx % 3 === 0 ? point.label : ''}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs bg-[#14532D] dark:bg-[#22C55E]" />
          {metric === 'revenue' ? t('Delivered Revenue', 'Delivered Revenue') : t('Delivered Orders', 'Delivered Orders')}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs bg-[#D99A00]/65" />
          {metric === 'revenue' ? t('Active Pipeline', 'Active Pipeline') : t('Other Orders', 'Other Orders')}
        </span>
      </div>
    </div>
  );
}

export function OrderStatusBreakdownChart({
  breakdown,
  totalOrders,
}: {
  breakdown: StatusBreakdownItem[];
  totalOrders: number;
}) {
  const { language, t } = useLanguage();
  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
      <div>
        <h3 className="text-base font-bold text-foreground">{t('অর্ডার স্ট্যাটাস বিভাজন', 'Order Status Breakdown')}</h3>
        <p className="text-xs text-muted-foreground">{t(`মোট ${totalOrders}টি অর্ডারের বর্তমান অবস্থা`, `Current status of ${totalOrders} orders`)}</p>
      </div>

      <div className="space-y-3">
        {breakdown.map((item) => {
          const meta = STATUS_COLORS[item.status];
          const pct = totalOrders > 0 ? Math.round((item.count / totalOrders) * 100) : 0;
          return (
            <div key={item.status} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className={`rounded-md px-2 py-0.5 font-semibold ${meta.badge}`}>
                  {meta.label}
                </span>
                <span className="text-muted-foreground">
                  <strong className="text-foreground">{item.count}</strong> ({pct}%) •{' '}
                  {formatBdt(item.amount, language)}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  style={{ width: `${pct}%` }}
                  className={`h-full rounded-full transition-all ${meta.bar}`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function StorefrontFunnelChart({ stats }: { stats: StorefrontAnalyticsStats }) {
  const { t } = useLanguage();
  const visitors = stats.visitorSessions;
  const submittedRate = visitors > 0 ? Math.round((stats.submittedCheckouts / visitors) * 100) : 0;
  const steps = [
    {
      label: t('ভিজিটর সেশন', 'Visitor sessions'),
      value: visitors,
      color: 'bg-emerald-500',
      text: 'text-emerald-700 dark:text-emerald-300',
    },
    {
      label: t('কার্টে পণ্য যোগ করেছে', 'Sessions with cart activity'),
      value: stats.cartSessions,
      color: 'bg-blue-500',
      text: 'text-blue-700 dark:text-blue-300',
    },
    {
      label: t('চেকআউট শুরু করেছে', 'Checkout started'),
      value: stats.checkoutFormStarts,
      color: 'bg-violet-500',
      text: 'text-violet-700 dark:text-violet-300',
    },
    {
      label: t('অর্ডার জমা দিয়েছে', 'Order submitted'),
      value: stats.submittedCheckouts,
      color: 'bg-amber-500',
      text: 'text-amber-800 dark:text-amber-300',
    },
  ];

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="text-base font-bold text-foreground">
            {t('স্টোরফ্রন্ট কনভার্সন ফানেল', 'Storefront Conversion Funnel')}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {t('গত ৩০ দিনে প্রতিটি ধাপে unique session-এর সংখ্যা', 'Unique sessions at each step over the last 30 days')}
          </p>
        </div>
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            {t('ভিজিট থেকে অর্ডার', 'Visitor-to-order')}
          </p>
          <p className="mt-0.5 text-lg font-bold tabular-nums text-amber-800 dark:text-amber-300">
            {submittedRate}%
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {steps.map((step) => {
          const rate = visitors > 0 ? Math.round((step.value / visitors) * 100) : 0;
          const width = visitors > 0 ? Math.min(100, (step.value / visitors) * 100) : 0;
          return (
            <div key={step.label} className="grid gap-2 sm:grid-cols-[190px_minmax(0,1fr)_90px] sm:items-center">
              <div className="flex items-center justify-between gap-3 sm:block">
                <p className="text-sm font-medium text-foreground">{step.label}</p>
                <p className={`text-xs font-semibold tabular-nums sm:hidden ${step.text}`}>
                  {step.value.toLocaleString()} · {rate}%
                </p>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-secondary">
                <div
                  className={`h-full rounded-full transition-[width] duration-500 ${step.color}`}
                  style={{ width: `${width}%` }}
                />
              </div>
              <p className={`hidden text-right text-xs font-semibold tabular-nums sm:block ${step.text}`}>
                {step.value.toLocaleString()} · {rate}%
              </p>
            </div>
          );
        })}
      </div>
      <p className="mt-4 border-t border-border pt-3 text-[11px] text-muted-foreground">
        {t(
          'কার্টের ধাপে unique session দেখানো হয়েছে; উপরের কার্ট action সংখ্যা মোট যোগ করার কাজ।',
          'The cart step counts unique sessions; the activity card above counts total add-to-cart actions.'
        )}
      </p>
    </section>
  );
}
