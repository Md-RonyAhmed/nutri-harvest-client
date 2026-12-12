'use client';

import Image from 'next/image';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { OrderForm } from '@/components/order/order-form';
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

export function OrderDrawer() {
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
        className="flex flex-col bg-background p-0 data-[side=right]:w-full data-[side=right]:max-w-none data-[side=right]:sm:w-[94vw] data-[side=right]:sm:max-w-2xl data-[side=right]:lg:w-[88vw] data-[side=right]:lg:max-w-4xl"
      >
        <SheetHeader className="border-b border-border bg-card px-5 py-4 sm:px-6 text-left">
          <SheetTitle className="flex items-center gap-2 text-xl font-bold text-[#14532D] dark:text-[#4ADE80]">
            <ShoppingBag className="h-5 w-5 text-[#65A30D]" />
            <span>আপনার অর্ডার ({totalCount})</span>
          </SheetTitle>
          <SheetDescription className="text-sm text-muted-foreground">
            পছন্দের পণ্য যাচাই করে নিচের ফর্মে ডেলিভারি তথ্য দিন।
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D6D0BC] bg-white p-10 text-center">
              <ShoppingBag className="mx-auto h-12 w-12 text-[#65A30D]/60" />
              <p className="mt-3 text-lg font-semibold text-[#1F2937]">
                আপনার অর্ডার তালিকা এখনো খালি
              </p>
              <p className="mt-1 text-base text-[#4B5563]">
                পছন্দের কম্বো প্যাক বা পণ্য বেছে নিয়ে &ldquo;অর্ডারে যোগ করুন&rdquo; বাটনে ক্লিক করুন।
              </p>
              <Button
                type="button"
                onClick={closeDrawer}
                className="mt-5 h-11 bg-[#14532D] px-6 text-base text-white hover:bg-[#166534] cursor-pointer"
              >
                পণ্য দেখুন
              </Button>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
              <div className="space-y-4 lg:col-span-6">
                <div className="space-y-3">
                  {items.map((item) => (
                    <div
                      key={`${item.productId}-${item.variantId}`}
                      className="flex flex-col gap-3 rounded-2xl border border-[#E5E0CE] bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#E5E0CE] bg-[#FAF8EF] p-1">
                          <Image
                            src={getMediaUrl(item.image ?? '/images/nutriharvest-logo.jpg')}
                            alt={item.nameBn}
                            fill
                            sizes="64px"
                            className="object-contain"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-base font-bold text-[#1F2937] leading-snug">
                            {item.nameBn}
                          </p>
                          <p className="text-sm text-[#4B5563]">
                            {item.nameEn} • {item.variantLabel}
                          </p>
                          <p className="mt-0.5 text-base font-bold text-[#14532D]">
                            {item.unitPrice !== null
                              ? formatBdt(item.unitPrice * item.quantity)
                              : 'মূল্য কনফার্মযোগ্য'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          aria-label={`Decrease ${item.nameEn} quantity`}
                          onClick={() => updateQuantity(item.productId, item.variantId, -1)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E0CE] bg-[#FAF8EF] text-[#1F2937] hover:bg-[#E5E0CE] cursor-pointer"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-7 text-center text-base font-bold text-[#1F2937]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase ${item.nameEn} quantity`}
                          onClick={() => updateQuantity(item.productId, item.variantId, 1)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E0CE] bg-[#FAF8EF] text-[#1F2937] hover:bg-[#E5E0CE] cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${item.nameEn}`}
                          onClick={() => removeItem(item.productId, item.variantId)}
                          className="ml-1 inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#4B5563] hover:bg-red-50 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-[#E5E0CE] bg-white p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-lg">
                    <span className="font-semibold text-[#4B5563]">আনুমানিক সাবটোটাল</span>
                    <span className="font-bold text-[#14532D]">
                      {hasUnpricedItems && subtotal === 0
                        ? 'কনফার্মেশনের সময় নির্ধারিত'
                        : formatBdt(subtotal)}
                    </span>
                  </div>
                  {hasUnpricedItems && subtotal > 0 && (
                    <p className="text-sm text-[#4B5563]">
                      * তালিকায় মূল্য কনফার্মযোগ্য পণ্য রয়েছে; ডেলিভারি চার্জসহ চূড়ান্ত মূল্য WhatsApp-এ জানানো হবে।
                    </p>
                  )}
                  <p className="text-sm text-[#4B5563]">
                    সীমিত সময়ের জন্য নির্ধারিত কম্বো ও ১ কেজি+ অর্ডারে ফ্রি ডেলিভারি (শর্ত প্রযোজ্য)।
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E5E0CE] bg-white p-5 lg:col-span-6">
                <h3 className="mb-4 text-lg font-bold text-[#14532D]">ডেলিভারি তথ্য দিন</h3>
                <OrderForm />
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
