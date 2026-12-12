'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  Gift,
  Minus,
  PackageCheck,
  Plus,
  RefreshCw,
  Scale,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { ContactChannelButton } from '@/components/layout/contact-actions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useOrder } from '@/context/order-context';
import { PRODUCTS } from '@/data/products';
import { trackEvent } from '@/lib/analytics';
import { getMediaUrl } from '@/lib/media';
import { formatBdt } from '@/lib/order';
import { Product } from '@/types/product';

export function ProductDetailClient({ product }: { product: Product }) {
  const { addItem, openDrawer } = useOrder();
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0].id);
  const [quantity, setQuantity] = useState(1);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const savings =
    selectedVariant.regularPrice && selectedVariant.price
      ? selectedVariant.regularPrice - selectedVariant.price
      : null;

  const relatedProducts = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 3);

  const handleOrderNow = () => {
    trackEvent.viewProduct(product.id, product.nameEn, product.category, selectedVariant.price);
    addItem(product, selectedVariant, quantity);
    openDrawer('product_detail_page');
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 sm:py-12 space-y-12">
      <div>
        <Link
          href={product.isCombo ? '/#combos' : '/#products'}
          className="mb-6 inline-flex items-center gap-2 text-base font-medium text-[#14532D] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>সব পণ্যে ফিরে যান</span>
        </Link>

        <div className="grid gap-8 rounded-2xl border border-[#E4E9DC] bg-white p-5 shadow-xs sm:p-8 md:grid-cols-12">
          <div className="md:col-span-6">
            <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-[#E4E9DC] bg-[#F8FAF6] p-4">
              <Image
                src={getMediaUrl(product.image ?? '/images/nutriharvest-logo.jpg')}
                alt={product.nameBn}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-contain p-2"
                priority
              />
              {product.badgeBn && (
                <Badge className="absolute top-3.5 right-3.5 rounded-full bg-[#D99A00] px-3.5 py-1 text-sm font-bold text-white shadow-sm">
                  {product.badgeBn}
                </Badge>
              )}
              {savings && savings > 0 && (
                <Badge className="absolute top-3.5 left-3.5 rounded-full bg-[#14532D] px-3.5 py-1 text-xs font-bold text-white shadow-sm">
                  সাশ্রয় ৳{savings.toLocaleString('en-BD')}
                </Badge>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between space-y-5 md:col-span-6">
            <div className="space-y-4">
              <div>
                <Badge className="mb-2 border border-[#65A30D]/25 bg-[#EEF5E6] text-xs font-semibold text-[#14532D]">
                  {product.isCombo ? 'কম্বো ও নিউট্রিশন প্যাক' : 'প্রাকৃতিক খাদ্যপণ্য'}
                </Badge>
                <h1 className="text-2xl font-bold text-[#14532D] sm:text-3xl">{product.nameBn}</h1>
                <p className="mt-1 text-base font-medium text-[#4B5563]">{product.nameEn}</p>
              </div>

              <div className="inline-flex flex-wrap items-baseline gap-3 rounded-xl border border-[#E4E9DC] bg-[#F8FAF6] px-4 py-2.5">
                <span className="text-3xl font-bold text-[#14532D]">
                  {formatBdt(selectedVariant.price)}
                </span>
                {selectedVariant.regularPrice && (
                  <span className="text-lg text-[#6B7280] line-through">
                    {formatBdt(selectedVariant.regularPrice)}
                  </span>
                )}
              </div>

              <p className="text-base leading-relaxed text-[#374151]">{product.longDescBn}</p>

              {product.freeGoldenSpoon && (
                <div className="flex items-center gap-3 rounded-xl border border-[#D99A00]/40 bg-[#FBF8EE] p-3.5">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[#E4E9DC] bg-white">
                    <Image
                      src={getMediaUrl('/images/products/golden-spoon.jpg')}
                      alt="Free Golden Spoon"
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <p className="flex items-center gap-1.5 text-sm font-bold text-[#14532D]">
                    <Gift className="h-4 w-4 shrink-0 text-[#D99A00]" />
                    <span>এই প্যাকেজের সাথে ১টি গোল্ডেন চামচ একদম ফ্রি!</span>
                  </p>
                </div>
              )}

              {product.comboItemsBn && (
                <div className="rounded-xl border border-[#E4E9DC] bg-[#F8FAF6] p-4">
                  <p className="mb-2 text-sm font-bold text-[#14532D]">এই প্যাকে যা থাকছে:</p>
                  <ul className="space-y-1.5">
                    {product.comboItemsBn.map((item) => (
                      <li key={item} className="flex items-center gap-2 text-sm text-[#1F2937]">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#65A30D]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <span className="block text-sm font-semibold text-[#1F2937]">
                    পরিমাণ / প্যাক সাইজ:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((variant) => {
                      const active = variant.id === selectedVariant.id;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => setSelectedVariantId(variant.id)}
                          className={`rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'border-[#14532D] bg-[#14532D] text-white'
                              : 'border-[#E4E9DC] bg-[#F8FAF6] text-[#1F2937] hover:border-[#65A30D]'
                          }`}
                        >
                          {variant.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="block text-sm font-semibold text-[#1F2937]">সংখ্যা:</span>
                  <div className="inline-flex items-center gap-2 rounded-lg border border-[#E4E9DC] bg-[#F8FAF6] p-1">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-white text-[#1F2937] hover:bg-[#E4E9DC] cursor-pointer"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-8 text-center text-base font-bold text-[#14532D]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => setQuantity((q) => q + 1)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-white text-[#1F2937] hover:bg-[#E4E9DC] cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <Button
                size="lg"
                onClick={handleOrderNow}
                className="h-12 w-full rounded-xl bg-[#14532D] text-base font-semibold text-white hover:bg-[#166534] cursor-pointer"
              >
                <ShoppingBag className="mr-2 h-5 w-5" />
                <span>এখনই অর্ডার করুন</span>
              </Button>

              <div className="grid grid-cols-2 gap-2.5">
                <ContactChannelButton
                  channel="whatsapp"
                  location="product_detail"
                  label="WhatsApp-এ জানুন"
                  productName={`${product.nameBn} (${selectedVariant.label})`}
                  className="h-11 rounded-xl border border-[#14532D]/25 bg-[#F8FAF6] text-sm font-semibold text-[#14532D] hover:bg-[#EEF3E8]"
                />
                <ContactChannelButton
                  channel="messenger"
                  location="product_detail"
                  label="Messenger"
                  className="h-11 rounded-xl border border-[#E4E9DC] bg-white text-sm font-semibold text-[#1F2937] hover:bg-[#F8FAF6]"
                />
              </div>

              <Button
                type="button"
                variant="ghost"
                onClick={() => addItem(product, selectedVariant, quantity)}
                className="w-full text-sm font-medium text-[#166534] cursor-pointer"
              >
                <Plus className="mr-1.5 h-4 w-4" />
                <span>কার্টে যোগ করে আরও পণ্য দেখুন</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Quality, Storage, Delivery & Return Policy Grid */}
      <div className="grid gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-[#E4E9DC] bg-white p-6 space-y-2">
          <div className="flex items-center gap-2 text-[#14532D]">
            <Scale className="h-5 w-5 text-[#65A30D]" />
            <h2 className="text-lg font-bold">গুণমান ও মূল বৈশিষ্ট্য</h2>
          </div>
          <ul className="space-y-1.5 pt-1 text-sm text-[#4B5563]">
            {product.highlightsBn.map((hl) => (
              <li key={hl} className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#65A30D]" />
                <span>{hl}</span>
              </li>
            ))}
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#65A30D]" />
              <span>কোনো অতিরঞ্জিত দাবি নয়—সম্পূর্ণ স্বচ্ছ পণ্য তথ্য</span>
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-[#E4E9DC] bg-white p-6 space-y-2">
          <div className="flex items-center gap-2 text-[#14532D]">
            <PackageCheck className="h-5 w-5 text-[#65A30D]" />
            <h2 className="text-lg font-bold">সংরক্ষণ ও ব্যবহারের নিয়ম</h2>
          </div>
          <p className="text-sm leading-relaxed text-[#4B5563]">
            সরাসরি রোদ ও আর্দ্রতা থেকে দূরে, শুষ্ক ও ঠান্ডা স্থানে এয়ারটাইট অবস্থায় সংরক্ষণ করুন।
            প্রতিবার ব্যবহারের পর ঢাকনা ভালোভাবে আটকে রাখুন এবং শুকনো চামচ ব্যবহার করুন।
          </p>
        </div>

        <div className="rounded-2xl border border-[#E4E9DC] bg-white p-6 space-y-2">
          <div className="flex items-center gap-2 text-[#14532D]">
            <Truck className="h-5 w-5 text-[#D99A00]" />
            <h2 className="text-lg font-bold">ডেলিভারি ও রিটার্ন সুবিধা</h2>
          </div>
          <p className="text-sm leading-relaxed text-[#4B5563]">
            {product.freeDeliveryNoteBn ??
              'ঢাকা সিটিসহ সারাদেশে ৬৪ জেলায় হোম ডেলিভারি। সীমিত সময়ে নির্ধারিত অর্ডারে ফ্রি ডেলিভারি (শর্ত প্রযোজ্য)।'}
          </p>
          <p className="flex items-center gap-1.5 text-sm font-medium text-[#166534]">
            <RefreshCw className="h-4 w-4 shrink-0 text-[#65A30D]" />
            <span>ডেলিভারিম্যানের সামনে খুলে যাচাই ও সহজ রিটার্ন।</span>
          </p>
        </div>
      </div>

      {/* Related Products */}
      <div className="space-y-5">
        <h2 className="text-2xl font-bold text-[#14532D]">আরও দেখতে পারেন</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {relatedProducts.map((rel) => (
            <Link
              key={rel.id}
              href={`/products/${rel.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#E4E9DC] bg-white transition-shadow hover:shadow-md"
            >
              <div className="relative aspect-[4/3] w-full border-b border-[#E4E9DC] bg-[#F8FAF6] p-2">
                <Image
                  src={getMediaUrl(rel.image ?? '/images/nutriharvest-logo.jpg')}
                  alt={rel.nameBn}
                  fill
                  sizes="(max-width: 640px) 100vw, 33vw"
                  className="object-contain p-1"
                />
              </div>
              <div className="p-4">
                <p className="text-base font-bold text-[#14532D] group-hover:underline">
                  {rel.nameBn}
                </p>
                <p className="mt-1 text-base font-bold text-[#166534]">
                  {formatBdt(rel.variants[0].price)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
