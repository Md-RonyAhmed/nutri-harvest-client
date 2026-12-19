'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, CheckCircle2, Clock, Package, Search, Truck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatBdt } from '@/lib/order';
import { connectRealtime } from '@/lib/realtime-client';
import { OrderItemSnapshot, OrderStatus } from '@/types/order';

interface TrackedOrder {
  orderId: string;
  customerName: string;
  district: string;
  address: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: 'COD';
  orderStatus: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

const STATUS_LABELS_BN: Record<OrderStatus, { label: string; desc: string; color: string }> = {
  PENDING: {
    label: 'অপেক্ষমাণ (Pending)',
    desc: 'আপনার অর্ডারটি পাওয়া গেছে। NutriHarvest টিম শীঘ্রই ফোনে যোগাযোগ করে নিশ্চিত করবে।',
    color: 'bg-[#D99A00] text-white',
  },
  CONTACTING: {
    label: 'যোগাযোগ করা হচ্ছে',
    desc: 'আমাদের টিম আপনার সাথে ফোনে যোগাযোগ করার চেষ্টা করছে।',
    color: 'bg-blue-600 text-white',
  },
  CONFIRMED: {
    label: 'নিশ্চিতকৃত (Confirmed)',
    desc: 'আপনার অর্ডারটি নিশ্চিত করা হয়েছে এবং প্যাকিংয়ের জন্য প্রস্তুত হচ্ছে।',
    color: 'bg-[#166534] text-white',
  },
  PROCESSING: {
    label: 'প্যাকিং চলছে (Processing)',
    desc: 'আপনার অর্ডারটি সতর্কতার সাথে প্যাক করা হচ্ছে।',
    color: 'bg-[#166534] text-white',
  },
  SHIPPED: {
    label: 'পাঠানো হয়েছে (Shipped)',
    desc: 'আপনার অর্ডারটি কুরিয়ারের মাধ্যমে ডেলিভারির উদ্দেশ্যে পাঠানো হয়েছে।',
    color: 'bg-indigo-600 text-white',
  },
  DELIVERED: {
    label: 'ডেলিভারি সম্পন্ন (Delivered)',
    desc: 'আপনার অর্ডারটি সফলভাবে ডেলিভারি করা হয়েছে। NutriHarvest-এর সাথে থাকার জন্য ধন্যবাদ!',
    color: 'bg-[#14532D] text-white',
  },
  CANCELLED: {
    label: 'বাতিল (Cancelled)',
    desc: 'এই অর্ডারটি বাতিল করা হয়েছে।',
    color: 'bg-destructive text-white',
  },
  RETURNED: {
    label: 'রিটার্ন (Returned)',
    desc: 'অর্ডারটি রিটার্ন করা হয়েছে।',
    color: 'bg-muted text-foreground',
  },
};

function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === 'string' && Object.hasOwn(STATUS_LABELS_BN, value);
}

const TIMELINE_STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'PENDING', label: 'অর্ডার গৃহীত' },
  { key: 'CONFIRMED', label: 'নিশ্চিতকৃত' },
  { key: 'PROCESSING', label: 'প্যাকিং' },
  { key: 'SHIPPED', label: 'কুরিয়ারে পাঠানো' },
  { key: 'DELIVERED', label: 'ডেলিভারি সম্পন্ন' },
];

export function TrackOrderClient() {
  const searchParams = useSearchParams();
  const [orderId, setOrderId] = useState(searchParams.get('orderId') || '');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const validatedPhoneRef = useRef('');

  useEffect(() => {
    if (!order?.orderId) return;
    return connectRealtime({
      getToken: async () => {
        const response = await fetch('/api/orders/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: order.orderId,
            phone: validatedPhoneRef.current,
          }),
        });
        if (!response.ok) throw new Error(`Realtime auth failed (${response.status}).`);
        const data = (await response.json()) as {
          order: TrackedOrder;
          socketToken: string | null;
        };
        if (!data.socketToken) throw new Error('Realtime access token was not returned.');
        setOrder(data.order);
        return data.socketToken;
      },
      onEvent: ({ event, payload }) => {
        const orderStatus = payload.orderStatus;
        if (
          event === 'order:updated' &&
          payload.orderId === order.orderId &&
          isOrderStatus(orderStatus)
        ) {
          setOrder((prev) => (prev ? { ...prev, orderStatus } : prev));
        }
      },
    });
  }, [order?.orderId]);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setOrder(null);
    validatedPhoneRef.current = '';

    if (!orderId.trim() || !phone.trim()) {
      setError('অনুগ্রহ করে অর্ডার আইডি এবং মোবাইল নম্বর দুটিই দিন।');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/orders/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: orderId.trim(), phone: phone.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'অর্ডার খুঁজে পাওয়া যায়নি।');
      } else {
        validatedPhoneRef.current = phone.trim();
        setOrder(data.order);
      }
    } catch {
      setError('নেটওয়ার্ক সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  const statusMeta = order ? STATUS_LABELS_BN[order.orderStatus] : null;
  const activeStepIdx = order
    ? TIMELINE_STEPS.findIndex((s) => s.key === order.orderStatus)
    : -1;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-14 space-y-8">
      <div className="text-center space-y-2">
        <p className="text-sm font-bold uppercase tracking-wider text-[#65A30D] dark:text-[#A3E635]">
          Order Tracking
        </p>
        <h1 className="text-3xl font-bold text-[#14532D] dark:text-[#4ADE80]">
          আপনার অর্ডার ট্র্যাক করুন
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          নিরাপত্তার জন্য অর্ডার আইডি এবং অর্ডারের সময় ব্যবহৃত মোবাইল নম্বর দিন।
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-7 space-y-4"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="track-order-id" className="text-sm font-semibold">
              অর্ডার আইডি (Order ID)
            </Label>
            <Input
              id="track-order-id"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="যেমন: NH-20261218-A1B2"
              className="h-11 bg-background font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="track-phone" className="text-sm font-semibold">
              মোবাইল নম্বর
            </Label>
            <Input
              id="track-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01XXXXXXXXX"
              className="h-11 bg-background"
            />
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <Button
          type="submit"
          disabled={loading}
          className="h-11 w-full rounded-xl bg-[#14532D] text-base font-semibold text-white hover:bg-[#166534] cursor-pointer"
        >
          <Search className="mr-2 h-4 w-4" />
          <span>{loading ? 'খোঁজা হচ্ছে...' : 'অর্ডার স্ট্যাটাস দেখুন'}</span>
        </Button>
      </form>

      {order && statusMeta && (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs space-y-6">
          <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs text-muted-foreground">অর্ডার আইডি</p>
              <p className="font-mono text-lg font-bold text-foreground">{order.orderId}</p>
              <p className="text-xs text-muted-foreground">
                তারিখ: {new Date(order.createdAt).toLocaleString('bn-BD')}
              </p>
            </div>
            <Badge className={`w-fit px-3.5 py-1.5 text-xs font-bold ${statusMeta.color}`}>
              {statusMeta.label}
            </Badge>
          </div>

          <p className="rounded-xl border border-border bg-background p-4 text-sm text-foreground">
            {statusMeta.desc}
          </p>

          {order.orderStatus !== 'CANCELLED' && order.orderStatus !== 'RETURNED' && (
            <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-5 sm:gap-2">
              {TIMELINE_STEPS.map((step, idx) => {
                const done = activeStepIdx >= idx || (order.orderStatus === 'CONTACTING' && idx === 0);
                return (
                  <div key={step.key} className="flex flex-col items-center gap-1.5">
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                        done
                          ? 'bg-[#14532D] text-white dark:bg-[#22C55E] dark:text-[#0B140F]'
                          : 'border border-border bg-background text-muted-foreground'
                      }`}
                    >
                      {done ? <CheckCircle2 className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                    </span>
                    <span className="text-[11px] font-medium text-muted-foreground">{step.label}</span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="space-y-2 border-t border-border pt-4 text-sm">
            <h2 className="flex items-center gap-2 font-bold text-foreground">
              <Package className="h-4 w-4 text-[#65A30D]" />
              <span>অর্ডারকৃত পণ্যসমূহ</span>
            </h2>
            <ul className="space-y-2">
              {order.items.map((item) => (
                <li
                  key={`${item.productId}-${item.variantId}`}
                  className="flex items-center justify-between rounded-xl border border-border bg-background px-3.5 py-2.5"
                >
                  <div>
                    <p className="font-semibold text-foreground">{item.nameBn}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.variantLabel} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-bold text-foreground">{formatBdt(item.lineTotal)}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-1.5 pt-2 text-base font-bold text-foreground sm:flex-row sm:items-center sm:justify-between">
              <span className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                <Truck className="h-4 w-4 text-[#65A30D]" />
                <span>ডেলিভারি: {order.district} (ফ্রি)</span>
              </span>
              <span className="text-lg text-[#14532D] dark:text-[#4ADE80]">
                মোট: {formatBdt(order.totalAmount)} (COD)
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
