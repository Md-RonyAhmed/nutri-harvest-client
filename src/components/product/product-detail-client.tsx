'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Gift,
  Minus,
  PackageCheck,
  Plus,
  RefreshCw,
  Scale,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
  ZoomIn,
} from 'lucide-react';
import { ContactChannelButton } from '@/components/layout/contact-actions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useOrder } from '@/context/order-context';
import { trackEvent } from '@/lib/analytics';
import { getMediaUrl } from '@/lib/media';
import { formatBdt } from '@/lib/order';
import { Product } from '@/types/product';

export function ProductDetailClient({
  product,
  relatedProducts,
}: {
  product: Product;
  relatedProducts: Product[];
}) {
  const { addItem, buyNow } = useOrder();
  const router = useRouter();
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0]?.id ?? '');
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const galleryImages = useMemo(() => {
    const imgs: { url: string; label: string }[] = [];
    if (product.image) {
      imgs.push({ url: getMediaUrl(product.image), label: `${product.nameBn} — মূল ছবি` });
    }
    if (product.secondaryImage) {
      imgs.push({
        url: getMediaUrl(product.secondaryImage),
        label: `${product.nameBn} — দ্বিতীয় অ্যাঙ্গেল`,
      });
    }
    if (product.images && product.images.length > 0) {
      for (const extra of product.images) {
        if (extra.url && !imgs.some((i) => i.url === getMediaUrl(extra.url))) {
          imgs.push({ url: getMediaUrl(extra.url), label: extra.alt || product.nameBn });
        }
      }
    }
    if (imgs.length === 0) {
      imgs.push({ url: '/images/nutriharvest-logo.jpg', label: product.nameBn });
    }
    return imgs;
  }, [product]);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const stock = product.stockQuantity ?? 50;
  const isOutOfStock = stock <= 0;

  const savings =
    selectedVariant?.regularPrice && selectedVariant?.price
      ? selectedVariant.regularPrice - selectedVariant.price
      : null;

  useEffect(() => {
    trackEvent.viewProduct(product.id, product.nameEn, product.category, selectedVariant?.price ?? null);
  }, [product.id, product.nameEn, product.category, selectedVariant?.price]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight' && galleryImages.length > 1) {
        setActiveImageIndex((prev) => (prev + 1) % galleryImages.length);
      }
      if (e.key === 'ArrowLeft' && galleryImages.length > 1) {
        setActiveImageIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, galleryImages.length]);

  const handleAddToCart = () => {
    if (!selectedVariant || isOutOfStock) return;
    addItem(product, selectedVariant, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  const handleBuyNow = () => {
    if (!selectedVariant || isOutOfStock) return;
    buyNow(product, selectedVariant, quantity);
    router.push('/checkout');
  };

  const activeImage = galleryImages[activeImageIndex] ?? galleryImages[0];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 sm:py-12 space-y-12">
      <div>
        <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-[#14532D] dark:hover:text-[#4ADE80]">
            হোম
          </Link>
          <span>/</span>
          <Link href="/products" className="hover:text-[#14532D] dark:hover:text-[#4ADE80]">
            সকল পণ্য
          </Link>
          <span>/</span>
          <span className="font-semibold text-foreground">{product.nameBn}</span>
        </nav>

        <Link
          href={product.isCombo ? '/products?combo=true' : '/products'}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#14532D] hover:underline dark:text-[#4ADE80]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>সব পণ্যে ফিরে যান</span>
        </Link>

        <div className="grid gap-6 rounded-2xl border border-border bg-card p-4 shadow-xs sm:gap-8 sm:p-8 md:grid-cols-12">
          {/* Two-angle image gallery + zoom trigger */}
          <div className="min-w-0 space-y-3 md:col-span-6">
            <div className="group relative aspect-square w-full overflow-hidden rounded-2xl border border-border bg-muted/20">
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="ছবি বড় করে দেখুন"
                className="relative block h-full w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-[#14532D]"
              >
                <Image
                  src={activeImage.url}
                  alt={activeImage.label}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  priority
                />
              </button>

              {product.badgeBn && (
                <Badge className="pointer-events-none absolute top-3.5 right-3.5 rounded-full bg-[#D99A00] px-3.5 py-1 text-sm font-bold text-white shadow-sm">
                  {product.badgeBn}
                </Badge>
              )}
              {savings && savings > 0 && (
                <Badge className="pointer-events-none absolute top-3.5 left-3.5 rounded-full bg-[#14532D] px-3.5 py-1 text-xs font-bold text-white shadow-sm">
                  সাশ্রয় ৳{savings.toLocaleString('en-BD')}
                </Badge>
              )}

              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="জুম করুন"
                className="absolute right-3.5 bottom-3.5 inline-flex items-center gap-1.5 rounded-full border border-border bg-card/90 px-3 py-1.5 text-xs font-semibold text-foreground shadow-sm backdrop-blur-xs hover:bg-secondary cursor-pointer"
              >
                <ZoomIn className="h-3.5 w-3.5" />
                <span>জুম</span>
              </button>
            </div>

            {galleryImages.length > 1 && (
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                {galleryImages.map((img, idx) => {
                  const isActive = idx === activeImageIndex;
                  return (
                    <button
                      key={`${img.url}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      aria-label={img.label}
                      className={`relative h-20 w-20 overflow-hidden rounded-xl border-2 bg-muted/20 transition-all cursor-pointer ${
                        isActive
                          ? 'border-[#14532D] ring-2 ring-[#14532D]/25 dark:border-[#4ADE80]'
                          : 'border-border opacity-75 hover:opacity-100'
                      }`}
                    >
                      <Image
                        src={img.url}
                        alt={img.label}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Product Details & Actions */}
          <div className="flex min-w-0 flex-col justify-between space-y-5 md:col-span-6">
            <div className="space-y-4">
              <div>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <Badge className="border border-[#65A30D]/25 bg-[#EEF5E6] text-xs font-semibold text-[#14532D] dark:bg-[#1E2E26] dark:text-[#86EFAC]">
                    {product.isCombo ? 'কম্বো ও নিউট্রিশন প্যাক' : 'প্রাকৃতিক খাদ্যপণ্য'}
                  </Badge>
                  <Badge
                    className={
                      isOutOfStock
                        ? 'bg-destructive/15 text-destructive'
                        : 'bg-[#166534]/15 text-[#14532D] dark:text-[#4ADE80]'
                    }
                  >
                    {isOutOfStock ? 'স্টক শেষ' : 'স্টকে আছে'}
                  </Badge>
                </div>

                <h1 className="text-2xl font-bold text-[#14532D] dark:text-foreground sm:text-3xl">
                  {product.nameBn}
                </h1>
                <p className="mt-1 text-base font-medium text-muted-foreground">{product.nameEn}</p>
                {product.weightOrQuantity && (
                  <p className="mt-1 text-sm font-medium text-muted-foreground">
                    পরিমাণ/ওজন: {product.weightOrQuantity}
                  </p>
                )}
              </div>

              {selectedVariant && (
                <div className="inline-flex flex-wrap items-baseline gap-3 rounded-xl border border-border bg-background px-4 py-2.5">
                  <span className="text-3xl font-bold text-[#14532D] dark:text-[#4ADE80]">
                    {formatBdt(selectedVariant.price)}
                  </span>
                  {selectedVariant.regularPrice && (
                    <span className="text-lg text-muted-foreground line-through">
                      {formatBdt(selectedVariant.regularPrice)}
                    </span>
                  )}
                </div>
              )}

              <p className="text-base leading-relaxed text-foreground">{product.longDescBn}</p>

              {product.comboItemsBn && product.comboItemsBn.length > 0 && (
                <div className="rounded-xl border border-[#D99A00]/35 bg-[#FBF8EE] p-4 dark:bg-[#1E2418]">
                  <p className="mb-2 flex items-center gap-2 text-sm font-bold text-[#14532D] dark:text-foreground">
                    <Gift className="h-4 w-4 text-[#D99A00]" />
                    <span>এই কম্বো প্যাকে যা থাকছে:</span>
                  </p>
                  <ul className="space-y-1.5 text-sm text-foreground">
                    {product.comboItemsBn.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#65A30D]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {product.highlightsBn.length > 0 && (
                <ul className="space-y-2">
                  {product.highlightsBn.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-foreground sm:text-base">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#65A30D]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              {(product.ingredientsBn || product.storageBn) && (
                <div className="grid gap-3 rounded-xl border border-border bg-background p-4 text-sm">
                  {product.ingredientsBn && (
                    <div>
                      <span className="font-bold text-foreground">উপাদান: </span>
                      <span className="text-muted-foreground">{product.ingredientsBn}</span>
                    </div>
                  )}
                  {product.storageBn && (
                    <div>
                      <span className="font-bold text-foreground">সংরক্ষণ পদ্ধতি: </span>
                      <span className="text-muted-foreground">{product.storageBn}</span>
                    </div>
                  )}
                </div>
              )}

              <div>
                <p className="mb-2 text-sm font-semibold text-foreground">প্যাক / ওজন নির্বাচন করুন:</p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const active = variant.id === selectedVariant?.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`rounded-xl border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'border-[#14532D] bg-[#14532D] text-white'
                            : 'border-border bg-background text-foreground hover:border-[#65A30D]'
                        }`}
                      >
                        {variant.label} — {formatBdt(variant.price)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-foreground">পরিমাণ:</span>
                  <div className="inline-flex items-center rounded-xl border border-border bg-background">
                    <button
                      type="button"
                      aria-label="পরিমাণ কমান"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="inline-flex h-10 w-10 items-center justify-center text-foreground hover:bg-secondary cursor-pointer"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-10 text-center text-base font-bold text-foreground">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="পরিমাণ বাড়ান"
                      onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                      className="inline-flex h-10 w-10 items-center justify-center text-foreground hover:bg-secondary cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF5E6] px-3 py-1 text-xs font-semibold text-[#14532D] dark:bg-[#1E2E26] dark:text-[#86EFAC]">
                  <Truck className="h-3.5 w-3.5" />
                  <span>সারা বাংলাদেশে ফ্রি ডেলিভারি</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isOutOfStock}
                  onClick={handleAddToCart}
                  className="h-12 w-full rounded-xl text-base font-bold cursor-pointer"
                >
                  {justAdded ? (
                    <>
                      <Check className="mr-2 h-5 w-5 text-[#65A30D]" />
                      <span>কার্টে যোগ হয়েছে</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="mr-2 h-5 w-5" />
                      <span>কার্টে যোগ করুন</span>
                    </>
                  )}
                </Button>

                <Button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={handleBuyNow}
                  className="h-12 w-full rounded-xl bg-[#14532D] text-base font-bold text-white shadow-sm hover:bg-[#166534] cursor-pointer"
                >
                  <ShoppingBag className="mr-2 h-5 w-5" />
                  <span>এখনই অর্ডার করুন (COD)</span>
                </Button>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <ContactChannelButton
                  channel="whatsapp"
                  location="product_detail"
                  productName={product.nameBn}
                  label="WhatsApp-এ অর্ডার করুন"
                  className="w-full border border-[#65A30D]/30 bg-[#EEF5E6] text-[#14532D] hover:bg-[#E2EFD6] dark:bg-[#1E2E26] dark:text-[#86EFAC]"
                />
                <ContactChannelButton
                  channel="messenger"
                  location="product_detail"
                  label="Messenger"
                  className="w-full border border-border bg-background text-foreground hover:bg-secondary"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 border-t border-border pt-4 text-xs text-muted-foreground sm:grid-cols-4">
              <div className="flex items-center gap-1.5">
                <Scale className="h-4 w-4 text-[#65A30D]" />
                <span>সঠিক নেট ওজন</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Truck className="h-4 w-4 text-[#65A30D]" />
                <span>ফ্রি হোম ডেলিভারি</span>
              </div>
              <div className="flex items-center gap-1.5">
                <PackageCheck className="h-4 w-4 text-[#65A30D]" />
                <span>ক্যাশ অন ডেলিভারি</span>
              </div>
              <div className="flex items-center gap-1.5">
                <RefreshCw className="h-4 w-4 text-[#65A30D]" />
                <span>সহজ রিটার্ন পলিসি</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#65A30D]/30 bg-[#EEF5E6]/50 p-6 dark:bg-[#16221C]">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-[#14532D] dark:text-[#4ADE80]" />
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#14532D] dark:text-foreground">
              রিটার্ন ও ক্রেতা সুরক্ষা নীতি
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              ডেলিভারির সময় পণ্যে কোনো ক্ষতি, লিকেজ বা ভুল আইটেম থাকলে অনুগ্রহ করে সাথে সাথে আমাদের
              জানান। যাচাইসাপেক্ষে দ্রুত পরিবর্তন বা রিফান্ডের ব্যবস্থা করা হবে।
            </p>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <div className="space-y-5">
          <h2 className="text-2xl font-bold text-[#14532D] dark:text-[#4ADE80]">
            আরও জনপ্রিয় পণ্য ও কম্বো
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map((rel) => (
              <Link
                key={rel.id}
                href={`/products/${rel.slug}`}
                className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-shadow hover:shadow-md"
              >
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-border bg-background p-1">
                  <Image
                    src={getMediaUrl(rel.image)}
                    alt={rel.nameBn}
                    fill
                    sizes="80px"
                    className="object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-base font-bold text-[#14532D] dark:text-foreground">
                    {rel.nameBn}
                  </p>
                  <p className="text-xs text-muted-foreground">{rel.nameEn}</p>
                  <p className="mt-1 text-sm font-bold text-[#14532D] dark:text-[#4ADE80]">
                    {formatBdt(rel.variants[0]?.price ?? null)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Mobile Sticky Purchase Bar */}
      <div
        role="region"
        aria-label="Quick Purchase Actions"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-3 py-2.5 shadow-[0_-4px_16px_rgba(20,83,45,0.08)] backdrop-blur-sm md:hidden"
      >
        <div className="mx-auto flex max-w-md items-center gap-2">
          {selectedVariant && (
            <div className="shrink-0 pr-1">
              <p className="text-[11px] font-medium text-muted-foreground leading-none">মূল্য</p>
              <p className="text-base font-bold text-[#14532D] dark:text-[#4ADE80] leading-tight">
                {formatBdt(selectedVariant.price)}
              </p>
            </div>
          )}
          <Button
            type="button"
            variant="outline"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className="h-10 flex-1 rounded-xl px-2.5 text-xs font-bold cursor-pointer"
          >
            {justAdded ? (
              <>
                <Check className="mr-1 h-4 w-4 text-[#65A30D]" />
                <span>যোগ হয়েছে</span>
              </>
            ) : (
              <>
                <ShoppingBag className="mr-1 h-4 w-4" />
                <span>কার্টে যোগ</span>
              </>
            )}
          </Button>
          <Button
            type="button"
            disabled={isOutOfStock}
            onClick={handleBuyNow}
            className="h-10 flex-1 rounded-xl bg-[#14532D] px-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#166534] cursor-pointer"
          >
            <ShoppingBag className="mr-1 h-4 w-4" />
            <span>অর্ডার করুন</span>
          </Button>
        </div>
      </div>

      {/* Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="পণ্যের বড় ছবি"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-3xl flex-col items-center rounded-2xl bg-card p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="বন্ধ করুন"
              className="absolute top-3 right-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-foreground hover:bg-secondary cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative aspect-square w-full max-h-[75vh] overflow-hidden rounded-xl bg-background">
              <Image
                src={activeImage.url}
                alt={activeImage.label}
                fill
                sizes="90vw"
                className="object-contain p-2"
              />
            </div>

            {galleryImages.length > 1 && (
              <div className="mt-3 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() =>
                    setActiveImageIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)
                  }
                  aria-label="আগের ছবি"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-foreground hover:bg-secondary cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span className="text-sm font-medium text-muted-foreground">
                  {activeImageIndex + 1} / {galleryImages.length}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveImageIndex((prev) => (prev + 1) % galleryImages.length)}
                  aria-label="পরের ছবি"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-foreground hover:bg-secondary cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
