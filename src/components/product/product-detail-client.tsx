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
import { useLanguage } from '@/context/language-context';
import { getEnglishProductCopy } from '@/data/product-copy-en';

export function ProductDetailClient({
  product,
  relatedProducts,
}: {
  product: Product;
  relatedProducts: Product[];
}) {
  const { language, t } = useLanguage();
  const englishCopy = getEnglishProductCopy(product);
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
      imgs.push({
        url: getMediaUrl(product.image),
        label: language === 'bn' ? `${product.nameBn} — মূল ছবি` : `${product.nameEn} — Main image`,
      });
    }
    if (product.secondaryImage) {
      imgs.push({
        url: getMediaUrl(product.secondaryImage),
        label:
          language === 'bn'
            ? `${product.nameBn} — দ্বিতীয় অ্যাঙ্গেল`
            : `${product.nameEn} — Alternate view`,
      });
    }
    if (product.images && product.images.length > 0) {
      for (const extra of product.images) {
        if (extra.url && !imgs.some((i) => i.url === getMediaUrl(extra.url))) {
          imgs.push({
            url: getMediaUrl(extra.url),
            label: language === 'bn' ? extra.alt || product.nameBn : product.nameEn,
          });
        }
      }
    }
    if (imgs.length === 0) {
      imgs.push({
        url: '/images/nutriharvest-logo.jpg',
        label: language === 'bn' ? product.nameBn : product.nameEn,
      });
    }
    return imgs;
  }, [language, product]);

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
    <div className="mx-auto max-w-[1440px] space-y-12 px-4 py-8 pb-28 sm:px-6 sm:py-12 md:pb-12 lg:px-8">
      <div>
        <nav aria-label="Breadcrumb" className="mb-5 flex min-w-0 flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-[#14532D] dark:hover:text-[#4ADE80]">
            {t('হোম', 'Home')}
          </Link>
          <span>/</span>
          <Link href="/products" className="hover:text-[#14532D] dark:hover:text-[#4ADE80]">
            {t('সকল পণ্য', 'All Products')}
          </Link>
          <span>/</span>
          <span className="min-w-0 break-words font-semibold text-foreground">{language === 'bn' ? product.nameBn : product.nameEn}</span>
        </nav>

        <Link
          href={product.isCombo ? '/products?combo=true' : '/products'}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#14532D] hover:underline dark:text-[#4ADE80]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t('সব পণ্যে ফিরে যান', 'Back to Products')}</span>
        </Link>

        <div className="grid gap-6 rounded-2xl border border-border bg-card p-4 shadow-xs sm:gap-8 sm:p-8 md:grid-cols-12">
          {/* Two-angle image gallery + zoom trigger */}
          <div className="min-w-0 space-y-3 md:col-span-6">
            <div className="group relative aspect-square w-full overflow-hidden rounded-2xl border border-border bg-muted/20">
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label={t('ছবি বড় করে দেখুন', 'View larger image')}
                className="relative block h-full w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-[#14532D]"
              >
                <Image
                  src={activeImage.url}
                  alt={activeImage.label}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-contain"
                  priority
                />
              </button>

              {(language === 'bn' ? product.badgeBn : englishCopy.badge) && (
                <Badge className="pointer-events-none absolute top-3.5 right-3.5 rounded-full bg-[#D99A00] px-3.5 py-1 text-sm font-bold text-[#1F2937] shadow-sm">
                  {language === 'bn' ? product.badgeBn : englishCopy.badge}
                </Badge>
              )}
              {savings && savings > 0 && (
                <Badge className="pointer-events-none absolute top-3.5 left-3.5 rounded-full bg-[#14532D] px-3.5 py-1 text-xs font-bold text-white shadow-sm">
                  {t('সাশ্রয়', 'Save')} ৳{savings.toLocaleString('en-BD')}
                </Badge>
              )}

              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label={t('জুম করুন', 'Zoom image')}
                className="absolute right-3.5 bottom-3.5 inline-flex items-center gap-1.5 rounded-full border border-border bg-card/90 px-3 py-1.5 text-xs font-semibold text-foreground shadow-sm backdrop-blur-xs hover:bg-secondary cursor-pointer"
              >
                <ZoomIn className="h-3.5 w-3.5" />
                <span>{t('জুম', 'Zoom')}</span>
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
                        className="object-contain"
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
                <div className="mb-2 flex min-w-0 flex-wrap items-center gap-2">
                  <Badge className="border border-[#65A30D]/25 bg-[#EEF5E6] text-xs font-semibold text-[#14532D] dark:bg-[#1E2E26] dark:text-[#86EFAC] max-[380px]:h-auto max-[380px]:min-w-0 max-[380px]:shrink max-[380px]:whitespace-normal max-[380px]:py-1">
                    {product.isCombo
                      ? t('কম্বো ও নিউট্রিশন প্যাক', 'Combo & Nutrition Pack')
                      : t('প্রাকৃতিক খাদ্যপণ্য', 'Natural Food Product')}
                  </Badge>
                  <Badge
                    className={`max-[380px]:h-auto max-[380px]:min-w-0 max-[380px]:shrink max-[380px]:whitespace-normal max-[380px]:py-1 ${
                      isOutOfStock
                        ? 'bg-destructive/15 text-destructive'
                        : 'bg-[#166534]/15 text-[#14532D] dark:text-[#4ADE80]'
                    }`}
                  >
                    {isOutOfStock ? t('স্টক শেষ', 'Out of Stock') : t('স্টকে আছে', 'In Stock')}
                  </Badge>
                </div>

                <h1 className="text-2xl font-bold text-[#14532D] dark:text-foreground sm:text-3xl">
                  {language === 'bn' ? product.nameBn : product.nameEn}
                </h1>
                <p className="mt-1 text-base font-medium text-muted-foreground">{product.nameEn}</p>
                {product.weightOrQuantity && (
                  <p className="mt-1 text-sm font-medium text-muted-foreground">
                    {t('পরিমাণ/ওজন:', 'Size/Weight:')} {product.weightOrQuantity}
                  </p>
                )}
              </div>

              {selectedVariant && (
                <div className="inline-flex flex-wrap items-baseline gap-3 rounded-xl border border-border bg-background px-4 py-2.5">
                  <span className="text-3xl font-bold text-[#14532D] dark:text-[#4ADE80]">
                    {formatBdt(selectedVariant.price, language)}
                  </span>
                  {selectedVariant.regularPrice && (
                    <span className="text-lg text-muted-foreground line-through">
                      {formatBdt(selectedVariant.regularPrice, language)}
                    </span>
                  )}
                </div>
              )}

              <p className="text-base leading-relaxed text-foreground">
                {language === 'bn' ? product.longDescBn : englishCopy.longDesc}
              </p>

              {/* Temporarily hidden: product nutrition, benefits and serving guidance.
              <section
                aria-labelledby="product-benefits-heading"
                className="rounded-xl border border-[#65A30D]/25 bg-[#F4F8EF] p-4 dark:bg-[#17231A]"
              >
                <h2
                  id="product-benefits-heading"
                  className="mb-2 text-base font-bold text-[#14532D] dark:text-[#4ADE80]"
                >
                  {t('পুষ্টিগত দিক ও উপকারিতা', 'Nutrition & Benefits')}
                </h2>
                <div className="space-y-3">
                  <div>
                    <p className="mb-1.5 text-sm font-semibold text-foreground">
                      {t('পুষ্টিগত দিক', 'Nutrition facts')}
                    </p>
                    <ul className="space-y-1.5">
                      {(language === 'bn' ? productGuidance.nutritionBn : productGuidance.nutritionEn).map((item) => (
                        <li key={item} className="flex items-start gap-2 text-sm leading-relaxed text-foreground">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#65A30D]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="mb-1.5 text-sm font-semibold text-foreground">
                      {t('কীভাবে খাবেন', 'How to enjoy')}
                    </p>
                    <ul className="space-y-1.5">
                      {(language === 'bn' ? productGuidance.howToBn : productGuidance.howToEn).map((item) => (
                        <li key={item} className="flex items-start gap-2 text-sm leading-relaxed text-foreground">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#65A30D]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  {(language === 'bn' ? productGuidance.noteBn : productGuidance.noteEn) && (
                    <p className="border-t border-[#65A30D]/20 pt-2 text-xs leading-relaxed text-muted-foreground">
                      {language === 'bn' ? productGuidance.noteBn : productGuidance.noteEn}
                    </p>
                  )}
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {t(
                      'এগুলো সাধারণ খাদ্যতথ্য, চিকিৎসা-পরামর্শ নয়। পুষ্টিমান ও উপযুক্ত পরিমাণ পণ্য, serving এবং ব্যক্তিভেদে বদলায়; প্যাকেটের label অনুসরণ করুন।',
                      'This is general food information, not medical advice. Nutrient values and suitable portions vary by product, serving and person; follow the product label.'
                    )}
                  </p>
                </div>
              </section>
              */}

              {(language === 'bn' ? product.comboItemsBn : englishCopy.comboItems)?.length ? (
                <div className="rounded-xl border border-[#D99A00]/35 bg-[#FBF8EE] p-4 dark:bg-[#1E2418]">
                  <p className="mb-2 flex items-center gap-2 text-sm font-bold text-[#14532D] dark:text-foreground">
                    <Gift className="h-4 w-4 text-[#D99A00]" />
                    <span>{t('এই কম্বো প্যাকে যা থাকছে:', 'Included in this combo pack:')}</span>
                  </p>
                  <ul className="space-y-1.5 text-sm text-foreground">
                    {(language === 'bn' ? product.comboItemsBn : englishCopy.comboItems)?.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#65A30D]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {(language === 'bn' ? product.highlightsBn : englishCopy.highlights).length > 0 && (
                <ul className="space-y-2">
                  {(language === 'bn' ? product.highlightsBn : englishCopy.highlights).map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-foreground sm:text-base">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#65A30D]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              {(language === 'bn' && (product.ingredientsBn || product.storageBn)) && (
                <div className="grid gap-3 rounded-xl border border-border bg-background p-4 text-sm">
                  {product.ingredientsBn && (
                    <div>
                      <span className="font-bold text-foreground">{t('উপাদান:', 'Ingredients:')} </span>
                      <span className="text-muted-foreground">{product.ingredientsBn}</span>
                    </div>
                  )}
                  {product.storageBn && (
                    <div>
                      <span className="font-bold text-foreground">{t('সংরক্ষণ পদ্ধতি:', 'Storage:')} </span>
                      <span className="text-muted-foreground">{product.storageBn}</span>
                    </div>
                  )}
                </div>
              )}

              <div>
                <p className="mb-2 text-sm font-semibold text-foreground">{t('প্যাক / ওজন নির্বাচন করুন:', 'Select pack / weight:')}</p>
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
                        {variant.label} — {formatBdt(variant.price, language)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-foreground">{t('পরিমাণ:', 'Quantity:')}</span>
                  <div className="inline-flex items-center rounded-xl border border-border bg-background">
                    <button
                      type="button"
                      aria-label={t('পরিমাণ কমান', 'Decrease quantity')}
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
                      aria-label={t('পরিমাণ বাড়ান', 'Increase quantity')}
                      onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                      className="inline-flex h-10 w-10 items-center justify-center text-foreground hover:bg-secondary cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF5E6] px-3 py-1 text-xs font-semibold text-[#14532D] dark:bg-[#1E2E26] dark:text-[#86EFAC]">
                  <Truck className="h-3.5 w-3.5" />
                  <span>{t('সারা বাংলাদেশে ফ্রি ডেলিভারি', 'Free delivery across Bangladesh')}</span>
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
                      <span>{t('কার্টে যোগ হয়েছে', 'Added to Cart')}</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="mr-2 h-5 w-5" />
                      <span>{t('কার্টে যোগ করুন', 'Add to Cart')}</span>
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
                  <span>{t('এখনই অর্ডার করুন (COD)', 'Order Now (COD)')}</span>
                </Button>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <ContactChannelButton
                  channel="whatsapp"
                  location="product_detail"
                  productName={language === 'bn' ? product.nameBn : product.nameEn}
                  label={t('WhatsApp-এ অর্ডার করুন', 'Order via WhatsApp')}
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
                <span>{t('সঠিক নেট ওজন', 'Accurate Net Weight')}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Truck className="h-4 w-4 text-[#65A30D]" />
                <span>{t('ফ্রি হোম ডেলিভারি', 'Free Home Delivery')}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <PackageCheck className="h-4 w-4 text-[#65A30D]" />
                <span>{t('ক্যাশ অন ডেলিভারি', 'Cash on Delivery')}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <RefreshCw className="h-4 w-4 text-[#65A30D]" />
                <span>{t('সহজ রিটার্ন পলিসি', 'Easy Returns')}</span>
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
              {t('রিটার্ন ও ক্রেতা সুরক্ষা নীতি', 'Returns & Customer Protection')}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t(
                'ডেলিভারির সময় পণ্যে কোনো ক্ষতি, লিকেজ বা ভুল আইটেম থাকলে অনুগ্রহ করে সাথে সাথে আমাদের জানান। যাচাইসাপেক্ষে দ্রুত পরিবর্তন বা রিফান্ডের ব্যবস্থা করা হবে।',
                'If an item is damaged, leaking or incorrect on delivery, please let us know right away. We will arrange a replacement or refund after verification.'
              )}
            </p>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <div className="space-y-5">
          <h2 className="text-xl font-bold text-[#14532D] dark:text-[#4ADE80] sm:text-2xl">
            {t('আরও জনপ্রিয় পণ্য ও কম্বো', 'More Popular Products & Combos')}
          </h2>
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {relatedProducts.map((rel) => (
              <Link
                key={rel.id}
                href={`/products/${rel.slug}`}
                prefetch={true}
                className="flex min-w-0 items-center gap-3 rounded-2xl border border-border bg-card p-3 transition-shadow hover:shadow-md sm:gap-4 sm:p-4"
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border bg-background p-1 sm:h-20 sm:w-20">
                  <Image
                    src={getMediaUrl(rel.image)}
                    alt={language === 'bn' ? rel.nameBn : rel.nameEn}
                    fill
                    sizes="(max-width: 640px) 64px, 80px"
                    className="object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 break-words text-sm font-bold text-[#14532D] dark:text-foreground sm:text-base">
                    {language === 'bn' ? rel.nameBn : rel.nameEn}
                  </p>
                  <p className="line-clamp-1 break-words text-xs text-muted-foreground">{rel.nameEn}</p>
                  <p className="mt-1 text-sm font-bold text-[#14532D] dark:text-[#4ADE80]">
                    {formatBdt(rel.variants[0]?.price ?? null, language)}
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
        <div className="mx-auto flex min-w-0 max-w-md items-center gap-2">
          {selectedVariant && (
            <div className="shrink-0 pr-1">
              <p className="text-[11px] font-medium text-muted-foreground leading-none max-[360px]:sr-only">{t('মূল্য', 'Price')}</p>
              <p className="text-base font-bold text-[#14532D] dark:text-[#4ADE80] leading-tight">
                {formatBdt(selectedVariant.price, language)}
              </p>
            </div>
          )}
          <Button
            type="button"
            variant="outline"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className="h-10 min-w-0 flex-1 shrink rounded-xl px-2.5 text-xs font-bold cursor-pointer max-[380px]:px-1"
          >
            {justAdded ? (
              <>
                <Check className="mr-1 h-4 w-4 text-[#65A30D]" />
                <span className="max-[360px]:sr-only">{t('যোগ হয়েছে', 'Added')}</span>
              </>
            ) : (
              <>
                <ShoppingBag className="mr-1 h-4 w-4" />
                <span className="max-[360px]:sr-only">{t('কার্টে যোগ', 'Add to Cart')}</span>
              </>
            )}
          </Button>
          <Button
            type="button"
            disabled={isOutOfStock}
            onClick={handleBuyNow}
            className="h-10 min-w-0 flex-1 shrink rounded-xl bg-[#14532D] px-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#166534] cursor-pointer max-[380px]:px-1"
          >
            <ShoppingBag className="mr-1 h-4 w-4" />
            <span className="max-[360px]:sr-only">{t('অর্ডার করুন', 'Order Now')}</span>
          </Button>
        </div>
      </div>

      {/* Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('পণ্যের বড় ছবি', 'Expanded product image')}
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
              aria-label={t('বন্ধ করুন', 'Close')}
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
                  aria-label={t('আগের ছবি', 'Previous image')}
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
                  aria-label={t('পরের ছবি', 'Next image')}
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
