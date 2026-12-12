'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Check, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { useOrder } from '@/context/order-context';
import { PRODUCT_CATEGORIES, REGULAR_PRODUCTS } from '@/data/products';
import { trackEvent } from '@/lib/analytics';
import { getMediaUrl } from '@/lib/media';
import { formatBdt } from '@/lib/order';
import { Product, ProductCategory } from '@/types/product';

function ProductCard({ product }: { product: Product }) {
  const { addItem } = useOrder();
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0].id);
  const [justAdded, setJustAdded] = useState(false);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const handleAdd = () => {
    trackEvent.viewProduct(product.id, product.nameEn, product.category, selectedVariant.price);
    addItem(product, selectedVariant, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <Card className="flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-shadow hover:shadow-md">
      {product.image && (
        <Link
          href={`/products/${product.slug}`}
          className="relative block aspect-[4/3] w-full overflow-hidden border-b border-border bg-background p-2"
        >
          <Image
            src={getMediaUrl(product.image)}
            alt={product.nameBn}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-contain p-1"
          />
          {product.badgeBn && (
            <Badge className="absolute top-3 right-3 rounded-full bg-[#D99A00] px-2.5 py-0.5 text-xs font-bold text-white">
              {product.badgeBn}
            </Badge>
          )}
        </Link>
      )}

      <CardContent className="space-y-3 pt-4 pb-3">
        <div>
          <Link href={`/products/${product.slug}`} className="hover:underline">
            <h3 className="text-lg font-bold text-[#14532D] dark:text-foreground leading-snug">
              {product.nameBn}
            </h3>
          </Link>
          <p className="text-xs font-medium text-muted-foreground">{product.nameEn}</p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {product.variants.map((variant) => {
            const active = variant.id === selectedVariant.id;
            return (
              <button
                key={variant.id}
                type="button"
                onClick={() => setSelectedVariantId(variant.id)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-[#14532D] bg-[#14532D] text-white'
                    : 'border-border bg-background text-foreground hover:border-[#65A30D]'
                }`}
              >
                {variant.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-baseline gap-2">
          <p className="text-xl font-bold text-[#14532D] dark:text-[#4ADE80]">
            {formatBdt(selectedVariant.price)}
          </p>
          {selectedVariant.regularPrice && (
            <span className="text-sm text-muted-foreground line-through">
              {formatBdt(selectedVariant.regularPrice)}
            </span>
          )}
        </div>
      </CardContent>

      <CardFooter className="grid grid-cols-2 gap-2 pt-0">
        <Button
          type="button"
          onClick={handleAdd}
          className="h-10 rounded-xl bg-[#14532D] text-sm font-semibold text-white hover:bg-[#166534] cursor-pointer"
        >
          {justAdded ? (
            <>
              <Check className="mr-1 h-4 w-4" />
              <span>যোগ হয়েছে</span>
            </>
          ) : (
            <>
              <Plus className="mr-1 h-4 w-4" />
              <span>যোগ করুন</span>
            </>
          )}
        </Button>

        <Link
          href={`/products/${product.slug}`}
          className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-background px-3 text-sm font-semibold text-[#14532D] hover:bg-secondary dark:text-foreground"
        >
          বিস্তারিত
        </Link>
      </CardFooter>
    </Card>
  );
}

export function ProductCatalog() {
  const [activeCategory, setActiveCategory] = useState<'all' | ProductCategory>('all');

  const filteredProducts =
    activeCategory === 'all'
      ? REGULAR_PRODUCTS
      : REGULAR_PRODUCTS.filter((p) => p.category === activeCategory);

  return (
    <section id="products" className="scroll-mt-20 bg-background py-12 sm:py-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-[#65A30D] dark:text-[#A3E635]">
              Our Natural Catalog
            </p>
            <h2 className="mt-1 text-3xl font-bold text-[#14532D] dark:text-[#4ADE80] sm:text-4xl">
              আমাদের অন্যান্য প্রাকৃতিক পণ্যসমূহ
            </h2>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Product Categories">
            {PRODUCT_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#14532D] text-white'
                      : 'border border-border bg-card text-foreground hover:border-[#65A30D]'
                  }`}
                >
                  {cat.labelBn}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
