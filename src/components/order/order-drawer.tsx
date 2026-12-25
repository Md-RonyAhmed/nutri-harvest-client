'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { useOrder } from '@/context/order-context';
import { getMediaUrl } from '@/lib/media';
import { formatBdt } from '@/lib/order';
import { useLanguage } from '@/context/language-context';

export function OrderDrawer() {
  const { language, t } = useLanguage();
  const {
    items,
    totalCount,
    subtotal,
    hasUnpricedItems,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useOrder();

  return (
    <Sheet open={isDrawerOpen} onOpenChange={(open) => !open && closeDrawer()}>
      <SheetContent
        side="right"
        className="flex flex-col bg-background p-0 data-[side=right]:w-full data-[side=right]:max-w-none data-[side=right]:sm:w-[460px]"
      >
        <SheetHeader className="border-b border-border bg-card px-5 py-4 text-left">
          <SheetTitle className="flex items-center gap-2 text-xl font-bold text-[#14532D] dark:text-[#4ADE80]">
            <ShoppingBag className="h-5 w-5 text-[#65A30D]" />
            <span>{t('আপনার কার্ট', 'Your Cart')} ({totalCount})</span>
          </SheetTitle>
          <SheetDescription className="text-sm text-muted-foreground">
            {t('পছন্দের পণ্য যাচাই করে চেকআউট পেজে যান।', 'Review your items and proceed to checkout.')}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-5">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
              <ShoppingBag className="mx-auto h-12 w-12 text-[#65A30D]/60" />
              <p className="mt-3 text-lg font-semibold text-foreground">
                {t('আপনার কার্ট এখনো খালি', 'Your cart is empty')}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {t('পছন্দের কম্বো প্যাক বা পণ্য বেছে নিয়ে কার্টে যোগ করুন।', 'Choose products or combo packs and add them to your cart.')}
              </p>
              <Link
                href="/products"
                onClick={closeDrawer}
                className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-[#14532D] px-6 text-base font-semibold text-white hover:bg-[#166534]"
              >
                {t('সব পণ্য দেখুন', 'View All Products')}
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border bg-background p-1">
                      <Image
                        src={getMediaUrl(item.image ?? '/images/nutriharvest-logo.jpg')}
                        alt={language === 'bn' ? item.nameBn : item.nameEn}
                        fill
                        sizes="64px"
                        className="object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-foreground">{language === 'bn' ? item.nameBn : item.nameEn}</p>
                      <p className="text-xs text-muted-foreground">{item.variantLabel}</p>
                      <p className="mt-0.5 text-sm font-semibold text-[#14532D] dark:text-[#4ADE80]">
                        {formatBdt(item.unitPrice, language)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-border pt-2.5">
                    <div className="inline-flex items-center rounded-lg border border-border bg-background">
                      <button
                        type="button"
                        aria-label={t('পরিমাণ কমান', 'Decrease quantity')}
                        onClick={() => updateQuantity(item.productId, item.variantId, -1)}
                        className="inline-flex h-8 w-8 items-center justify-center text-foreground hover:bg-secondary cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-8 text-center text-sm font-semibold text-foreground">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={t('পরিমাণ বাড়ান', 'Increase quantity')}
                        onClick={() => updateQuantity(item.productId, item.variantId, 1)}
                        disabled={item.quantity >= 50}
                        className="inline-flex h-8 w-8 items-center justify-center text-foreground hover:bg-secondary cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-foreground">
                        {item.unitPrice !== null
                          ? formatBdt(item.unitPrice * item.quantity, language)
                          : t('কনফার্মযোগ্য', 'To be confirmed')}
                      </span>
                      <button
                        type="button"
                        aria-label={t('পণ্য মুছুন', 'Remove item')}
                        onClick={() => removeItem(item.productId, item.variantId)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-destructive hover:bg-destructive/10 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border bg-card p-5 space-y-3">
            <div className="flex items-center gap-2 rounded-xl border border-[#65A30D]/35 bg-[#EEF5E6] px-3 py-2 text-xs font-semibold text-[#14532D] dark:bg-[#1E2E26] dark:text-[#86EFAC]">
              <Truck className="h-4 w-4 shrink-0" />
              <span>{t('সারা বাংলাদেশে ফ্রি ডেলিভারি (Cash on Delivery)', 'Free delivery across Bangladesh (Cash on Delivery)')}</span>
            </div>

            <div className="flex items-center justify-between text-base font-bold text-foreground">
              <span>{t('সাবটোটাল', 'Subtotal')} ({totalCount} {t('টি পণ্য', 'items')})</span>
              <span className="text-xl text-[#14532D] dark:text-[#4ADE80]">
                {hasUnpricedItems && subtotal === 0 ? t('কনফার্মযোগ্য', 'To be confirmed') : formatBdt(subtotal, language)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={closeDrawer}
                className="h-11 rounded-xl font-semibold cursor-pointer"
              >
                {t('কেনাকাটা চালান', 'Continue Shopping')}
              </Button>
              <Link
                href="/checkout"
                onClick={closeDrawer}
                className="inline-flex h-11 min-w-0 items-center justify-center gap-1 rounded-xl bg-[#14532D] px-2 text-xs font-bold text-white shadow-sm hover:bg-[#166534] sm:gap-1.5 sm:px-4 sm:text-sm"
              >
                <span>{t('চেকআউট করুন', 'Checkout')}</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </Link>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
