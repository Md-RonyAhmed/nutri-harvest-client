'use client';

import Link from 'next/link';
import { CheckCircle2, Clock, Printer, Search, ShoppingBag } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatBdt } from '@/lib/order';
import { OrderDoc } from '@/types/order';
import { useLanguage } from '@/context/language-context';
import { getDistrictLabel } from '@/data/districts';

export function OrderReceiptClient({ order }: { order: OrderDoc }) {
  const { language, t } = useLanguage();
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12 space-y-6">
      <div className="rounded-2xl border border-[#65A30D]/40 bg-card p-6 shadow-xs sm:p-8 print:border-none print:shadow-none">
        <div className="flex flex-col items-center text-center space-y-3 border-b border-border pb-6">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#EEF5E6] text-[#14532D] dark:bg-[#1E2E26] dark:text-[#4ADE80]">
            <Clock className="h-8 w-8" />
          </span>

          <Badge className="bg-[#D99A00] px-3.5 py-1 text-xs font-bold text-[#1F2937]">
            {t('অর্ডার স্ট্যাটাস: PENDING • নিশ্চিতকরণের অপেক্ষায়', 'Order Status: PENDING • Awaiting NutriHarvest Confirmation')}
          </Badge>

          <h1 className="text-2xl font-bold text-[#14532D] dark:text-foreground sm:text-3xl">
            {t('ধন্যবাদ,', 'Thank you,')} {order.customerName}!
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-foreground">
            {t('আপনার অর্ডারটি আমরা পেয়েছি। অর্ডারটি চূড়ান্তভাবে নিশ্চিত করার জন্য NutriHarvest টিম আপনার সঙ্গে ফোন অথবা WhatsApp-এর মাধ্যমে যোগাযোগ করবে।', 'We have received your order. The NutriHarvest team will contact you by phone or WhatsApp to confirm it.')}
          </p>

          <div className="mt-2 inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-sm">
            <span className="text-muted-foreground">{t('অর্ডার আইডি:', 'Order ID:')}</span>
            <span className="font-mono text-base font-bold text-[#14532D] dark:text-[#4ADE80]">
              {order.orderId}
            </span>
          </div>
        </div>

        {/* Printable Receipt Body */}
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 rounded-xl border border-border bg-background p-4 sm:grid-cols-2 text-sm">
            <div className="space-y-1">
              <p className="font-bold text-foreground">{t('ক্রেতার তথ্য', 'Customer Information')}</p>
              <p className="text-muted-foreground">{t('নাম:', 'Name:')} {order.customerName}</p>
              <p className="text-muted-foreground">{t('মোবাইল:', 'Mobile:')} {order.phone}</p>
              <p className="text-muted-foreground">{t('জেলা:', 'District:')} {getDistrictLabel(order.district, language)}</p>
              <p className="text-muted-foreground">{t('ঠিকানা:', 'Address:')} {order.address}</p>
            </div>
            <div className="space-y-1">
              <p className="font-bold text-foreground">{t('অর্ডার ও পেমেন্ট তথ্য', 'Order & Payment Information')}</p>
              <p className="text-muted-foreground">{t('অর্ডার আইডি:', 'Order ID:')} {order.orderId}</p>
              <p className="text-muted-foreground">
                {t('তারিখ:', 'Date:')} {new Date(order.createdAt).toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US')}
              </p>
              <p className="text-muted-foreground">{t('পেমেন্ট:', 'Payment:')} Cash on Delivery (COD)</p>
              <p className="text-muted-foreground">{t('ডেলিভারি:', 'Delivery:')} {t('সারা বাংলাদেশে ফ্রি', 'Free nationwide')}</p>
              <p className="font-semibold text-[#9A6B00] dark:text-[#FBBF24]">
                {t('অবস্থা:', 'Status:')} {t('নিশ্চিতকরণের অপেক্ষায়', 'Awaiting NutriHarvest Confirmation')} ({order.orderStatus})
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[460px] text-left text-sm sm:min-w-0">
              <thead className="border-b border-border bg-secondary/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">{t('পণ্য', 'Product')}</th>
                  <th className="px-4 py-3 text-center">{t('পরিমাণ', 'Quantity')}</th>
                  <th className="px-4 py-3 text-right">{t('একক মূল্য', 'Unit Price')}</th>
                  <th className="px-4 py-3 text-right">{t('মোট', 'Total')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {order.items.map((item) => (
                  <tr key={`${item.productId}-${item.variantId}`}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-foreground">{language === 'bn' ? item.nameBn : item.nameEn}</p>
                      <p className="text-xs text-muted-foreground">{item.variantLabel}</p>
                    </td>
                    <td className="px-4 py-3 text-center font-medium">{item.quantity}</td>
                    <td className="px-4 py-3 text-right">{formatBdt(item.unitPrice, language)}</td>
                    <td className="px-4 py-3 text-right font-semibold">{formatBdt(item.lineTotal, language)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-border bg-background text-sm">
                <tr>
                  <td colSpan={3} className="px-4 py-2 text-right text-muted-foreground">
                    {t('ডেলিভারি চার্জ', 'Delivery Charge')}
                  </td>
                  <td className="px-4 py-2 text-right font-semibold text-[#166534] dark:text-[#86EFAC]">
                    {t('ফ্রি (৳০)', 'Free (৳0)')}
                  </td>
                </tr>
                <tr>
                  <td colSpan={3} className="px-4 py-3 text-right text-base font-bold text-foreground">
                    {t('সর্বমোট পরিশোধযোগ্য (COD)', 'Total Payable (COD)')}
                  </td>
                  <td className="px-4 py-3 text-right text-lg font-bold text-[#14532D] dark:text-[#4ADE80]">
                    {formatBdt(order.totalAmount, language)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-border bg-background p-3.5 text-xs text-muted-foreground">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#65A30D]" />
            <span>
              {t('দ্রষ্টব্য: এটি একটি অর্ডার রিকোয়েস্ট রসিদ। আমাদের টিম ফোনে কথা বলে অর্ডার কনফার্ম করার পর ডেলিভারি প্রক্রিয়া শুরু হবে।', 'Note: This is an order request receipt. Delivery begins after our team confirms your order by phone.')}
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
            <span>{t('রসিদ প্রিন্ট / PDF সেভ করুন', 'Print Receipt / Save PDF')}</span>
          </Button>
          <Link
            href={`/track-order?orderId=${encodeURIComponent(order.orderId)}`}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background px-5 text-sm font-semibold text-foreground hover:bg-secondary"
          >
            <Search className="h-4 w-4" />
            <span>{t('অর্ডার ট্র্যাক করুন', 'Track Order')}</span>
          </Link>
          <Link
            href="/products"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#14532D] px-5 text-sm font-semibold text-white hover:bg-[#166534]"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>{t('আরও পণ্য দেখুন', 'Browse More Products')}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
