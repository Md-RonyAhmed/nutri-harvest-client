'use client';

import Link from 'next/link';
import { CheckCircle2, Clock, Printer, Search, ShoppingBag } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatBdt } from '@/lib/order';
import { OrderDoc } from '@/types/order';

export function OrderReceiptClient({ order }: { order: OrderDoc }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12 space-y-6">
      <div className="rounded-2xl border border-[#65A30D]/40 bg-card p-6 shadow-xs sm:p-8 print:border-none print:shadow-none">
        <div className="flex flex-col items-center text-center space-y-3 border-b border-border pb-6">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#EEF5E6] text-[#14532D] dark:bg-[#1E2E26] dark:text-[#4ADE80]">
            <Clock className="h-8 w-8" />
          </span>

          <Badge className="bg-[#D99A00] px-3.5 py-1 text-xs font-bold text-white">
            অর্ডার স্ট্যাটাস: PENDING • Awaiting NutriHarvest Confirmation
          </Badge>

          <h1 className="text-2xl font-bold text-[#14532D] dark:text-foreground sm:text-3xl">
            ধন্যবাদ, {order.customerName}!
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-foreground">
            আপনার অর্ডারটি আমরা পেয়েছি। অর্ডারটি চূড়ান্তভাবে নিশ্চিত করার জন্য NutriHarvest টিম
            আপনার সঙ্গে ফোন অথবা WhatsApp-এর মাধ্যমে যোগাযোগ করবে।
          </p>

          <div className="mt-2 inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-sm">
            <span className="text-muted-foreground">অর্ডার আইডি:</span>
            <span className="font-mono text-base font-bold text-[#14532D] dark:text-[#4ADE80]">
              {order.orderId}
            </span>
          </div>
        </div>

        {/* Printable Receipt Body */}
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 rounded-xl border border-border bg-background p-4 sm:grid-cols-2 text-sm">
            <div className="space-y-1">
              <p className="font-bold text-foreground">ক্রেতার তথ্য</p>
              <p className="text-muted-foreground">নাম: {order.customerName}</p>
              <p className="text-muted-foreground">মোবাইল: {order.phone}</p>
              <p className="text-muted-foreground">জেলা: {order.district}</p>
              <p className="text-muted-foreground">ঠিকানা: {order.address}</p>
            </div>
            <div className="space-y-1">
              <p className="font-bold text-foreground">অর্ডার ও পেমেন্ট তথ্য</p>
              <p className="text-muted-foreground">অর্ডার আইডি: {order.orderId}</p>
              <p className="text-muted-foreground">
                তারিখ: {new Date(order.createdAt).toLocaleString('bn-BD')}
              </p>
              <p className="text-muted-foreground">পেমেন্ট: Cash on Delivery (COD)</p>
              <p className="text-muted-foreground">ডেলিভারি: সারা বাংলাদেশে ফ্রি</p>
              <p className="font-semibold text-[#D99A00]">
                অবস্থা: Awaiting NutriHarvest Confirmation ({order.orderStatus})
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[460px] text-left text-sm sm:min-w-0">
              <thead className="border-b border-border bg-secondary/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">পণ্য</th>
                  <th className="px-4 py-3 text-center">পরিমাণ</th>
                  <th className="px-4 py-3 text-right">একক মূল্য</th>
                  <th className="px-4 py-3 text-right">মোট</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {order.items.map((item) => (
                  <tr key={`${item.productId}-${item.variantId}`}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-foreground">{item.nameBn}</p>
                      <p className="text-xs text-muted-foreground">{item.variantLabel}</p>
                    </td>
                    <td className="px-4 py-3 text-center font-medium">{item.quantity}</td>
                    <td className="px-4 py-3 text-right">{formatBdt(item.unitPrice)}</td>
                    <td className="px-4 py-3 text-right font-semibold">{formatBdt(item.lineTotal)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-border bg-background text-sm">
                <tr>
                  <td colSpan={3} className="px-4 py-2 text-right text-muted-foreground">
                    ডেলিভারি চার্জ
                  </td>
                  <td className="px-4 py-2 text-right font-semibold text-[#166534] dark:text-[#86EFAC]">
                    ফ্রি (৳০)
                  </td>
                </tr>
                <tr>
                  <td colSpan={3} className="px-4 py-3 text-right text-base font-bold text-foreground">
                    সর্বমোট পরিশোধযোগ্য (COD)
                  </td>
                  <td className="px-4 py-3 text-right text-lg font-bold text-[#14532D] dark:text-[#4ADE80]">
                    {formatBdt(order.totalAmount)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-border bg-background p-3.5 text-xs text-muted-foreground">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#65A30D]" />
            <span>
              দ্রষ্টব্য: এটি একটি অর্ডার রিকোয়েস্ট রসিদ। আমাদের টিম ফোনে কথা বলে অর্ডার কনফার্ম করার
              পর ডেলিভারি প্রক্রিয়া শুরু হবে।
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center print:hidden">
          <Button
            type="button"
            variant="outline"
            onClick={() => window.print()}
            className="h-11 rounded-xl font-semibold cursor-pointer"
          >
            <Printer className="mr-2 h-4 w-4" />
            <span>রসিদ প্রিন্ট / PDF সেভ করুন</span>
          </Button>
          <Link
            href={`/track-order?orderId=${encodeURIComponent(order.orderId)}`}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background px-5 text-sm font-semibold text-foreground hover:bg-secondary"
          >
            <Search className="h-4 w-4" />
            <span>অর্ডার ট্র্যাক করুন</span>
          </Link>
          <Link
            href="/products"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#14532D] px-5 text-sm font-semibold text-white hover:bg-[#166534]"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>আরও পণ্য দেখুন</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
