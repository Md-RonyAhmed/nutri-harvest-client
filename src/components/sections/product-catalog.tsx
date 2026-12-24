'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, PackagePlus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { useOrder } from '@/context/order-context';
import { trackEvent } from '@/lib/analytics';
import { getMediaUrl } from '@/lib/media';
import { formatBdt } from '@/lib/order';
import { CategoryDoc, Product } from '@/types/product';
import { useLanguage } from '@/context/language-context';

function ProductCard({ product }: { product: Product }) {
  const { language, t } = useLanguage();
  const { addItem, buyNow } = useOrder();
  const router = useRouter();
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0]?.id ?? '');
  const [justAdded, setJustAdded] = useState(false);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const handleAdd = () => {
    if (!selectedVariant) return;
    trackEvent.viewProduct(product.id, product.nameEn, product.category, selectedVariant.price);
    addItem(product, selectedVariant, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  const handleBuyNow = () => {
    if (!selectedVariant) return;
    buyNow(product, selectedVariant, 1);
    router.push('/checkout');
  };

  return (
    <Card className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all hover:border-[#65A30D]/50 hover:shadow-md">
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-square w-full overflow-hidden border-b border-border bg-muted/20"
      >
        <Image
          src={getMediaUrl(product.image)}
          alt={language === 'bn' ? product.nameBn : product.nameEn}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-contain p-2"
        />
      </Link>

      <CardContent className="flex-1 space-y-2.5 p-4 pb-3">
        <Link href={`/products/${product.slug}`} className="block hover:underline">
          <h3 className="line-clamp-2 text-base font-bold leading-snug text-foreground">
            {language === 'bn' ? product.nameBn : product.nameEn}
          </h3>
        </Link>

        {product.variants.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
            {product.variants.map((variant) => {
              const active = variant.id === selectedVariant?.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariantId(variant.id)}
                  className={`rounded-lg border px-2 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'border-[#14532D] bg-[#14532D] text-white'
                      : 'border-border bg-background text-muted-foreground hover:border-[#65A30D] hover:text-foreground'
                  }`}
                >
                  {variant.label}
                </button>
              );
            })}
          </div>
        )}

        {selectedVariant && (
          <div className="flex items-baseline gap-2 pt-0.5">
            <p className="text-lg font-bold text-[#14532D] dark:text-[#4ADE80]">
              {formatBdt(selectedVariant.price, language)}
            </p>
            {selectedVariant.regularPrice && (
              <span className="text-xs text-muted-foreground line-through">
                {formatBdt(selectedVariant.regularPrice, language)}
              </span>
            )}
          </div>
        )}
      </CardContent>

      <CardFooter className="grid grid-cols-2 gap-2 p-4 pt-0">
        <Button
          type="button"
          variant="outline"
          onClick={handleAdd}
          className="h-9 rounded-xl text-xs font-semibold cursor-pointer"
        >
          {justAdded ? (
            <>
              <Check className="mr-1 h-3.5 w-3.5 text-[#65A30D]" />
              <span>{t('যোগ হয়েছে', 'Added')}</span>
            </>
          ) : (
            <>
              <Plus className="mr-1 h-3.5 w-3.5" />
              <span>{t('কার্টে যোগ', 'Add to Cart')}</span>
            </>
          )}
        </Button>

        <Button
          type="button"
          onClick={handleBuyNow}
          className="h-9 rounded-xl bg-[#14532D] text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
        >
          <PackagePlus className="mr-1 h-3.5 w-3.5" />
          <span>{t('অর্ডার করুন', 'Order Now')}</span>
        </Button>
      </CardFooter>
    </Card>
  );
}

export function ProductCatalog({
  products,
}: {
  products: Product[];
  categories?: CategoryDoc[];
}) {
  const { t } = useLanguage();
  const popularProducts = products.filter((p) => !p.isCombo).slice(0, 6);

  return (
    <section id="products" className="scroll-mt-20 bg-background py-10 sm:py-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#65A30D] dark:text-[#A3E635] sm:text-sm">
              {t('জনপ্রিয় পণ্য', 'Popular Products')}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[#14532D] dark:text-[#4ADE80] sm:text-4xl">
              {t('জনপ্রিয় প্রাকৃতিক ও পুষ্টিকর পণ্যসমূহ', 'Popular Natural & Nutritious Products')}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
              {t('পছন্দের ওজন বেছে নিয়ে সরাসরি অর্ডার করুন অথবা কার্টে যোগ করুন।', 'Choose your preferred size and order now or add it to your cart.')}
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532D] hover:underline dark:text-[#4ADE80]"
          >
            <span>{t('সব পণ্য দেখুন', 'View All Products')}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {popularProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
