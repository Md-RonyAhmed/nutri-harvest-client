'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Check, PackagePlus, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useOrder } from '@/context/order-context';
import { getMediaUrl } from '@/lib/media';
import { formatBdt } from '@/lib/order';
import { CategoryDoc, Product } from '@/types/product';
import { useLanguage } from '@/context/language-context';
import { getCategoryLabel } from '@/data/category-labels';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

function CatalogProductCard({ product, preload = false }: { product: Product; preload?: boolean }) {
  const { language, t } = useLanguage();
  const { addItem, buyNow } = useOrder();
  const router = useRouter();
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0]?.id ?? '');
  const [justAdded, setJustAdded] = useState(false);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const stock = product.stockQuantity ?? 50;
  const isOutOfStock = stock <= 0;

  const handleAdd = () => {
    if (!selectedVariant || isOutOfStock) return;
    addItem(product, selectedVariant, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  const handleBuyNow = () => {
    if (!selectedVariant || isOutOfStock) return;
    buyNow(product, selectedVariant, 1);
    router.push('/checkout');
  };

  return (
    <Card className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card pt-0 shadow-xs transition-all hover:border-[#65A30D]/50 hover:shadow-md">
      <Link
        href={`/products/${product.slug}`}
        prefetch={true}
        className="relative block aspect-square w-full overflow-hidden border-b border-border bg-muted/20"
      >
        <Image
          src={getMediaUrl(product.image)}
          alt={language === 'bn' ? product.nameBn : product.nameEn}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-contain"
          loading={preload ? 'eager' : 'lazy'}
          fetchPriority={preload ? 'high' : undefined}
        />
        {product.isCombo && (
          <Badge className="absolute top-2.5 left-2.5 rounded-full bg-[#14532D] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
            {t('কম্বো', 'Combo')}
          </Badge>
        )}
        {isOutOfStock && (
          <Badge variant="destructive" className="absolute top-2.5 right-2.5 rounded-full text-[11px]">
            {t('স্টক শেষ', 'Out of Stock')}
          </Badge>
        )}
      </Link>

      <CardContent className="flex-1 space-y-2.5 p-4 pb-3">
        <Link href={`/products/${product.slug}`} prefetch={true} className="block hover:underline">
          <h2 className="line-clamp-2 text-base font-bold leading-snug text-foreground">
            {language === 'bn' ? product.nameBn : product.nameEn}
          </h2>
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
            <span className="text-lg font-bold text-[#14532D] dark:text-[#4ADE80]">
              {formatBdt(selectedVariant.price, language)}
            </span>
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
          disabled={isOutOfStock}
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
          disabled={isOutOfStock}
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

export function ProductsCatalogClient({
  products,
  categories,
}: {
  products: Product[];
  categories: CategoryDoc[];
}) {
  const { language, t } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const comboParam = searchParams.get('combo');
  const categoryParam = searchParams.get('category');
  const selectedCategory = categoryParam || (comboParam === 'true' ? 'combo' : 'all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const setSelectedCategory = (category: string) => {
    const href =
      category === 'all'
        ? '/products'
        : category === 'combo'
          ? '/products?combo=true'
          : `/products?category=${encodeURIComponent(category)}`;
    router.push(href, { scroll: false });
  };

  const nonEmptyCategories = useMemo(
    () =>
      categories.filter(
        (c) => c.slug !== 'combo' && products.some((p) => !p.isCombo && p.category === c.slug)
      ),
    [categories, products]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter((p) => {
      if (selectedCategory === 'combo' && !p.isCombo) return false;
      if (selectedCategory !== 'all' && selectedCategory !== 'combo' && p.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        p.nameBn.toLowerCase().includes(q) ||
        p.nameEn.toLowerCase().includes(q) ||
        p.shortDescBn.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });

    list = [...list];
    if (sortBy === 'price-asc') {
      list.sort((a, b) => (a.variants[0]?.price ?? 999999) - (b.variants[0]?.price ?? 999999));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => (b.variants[0]?.price ?? 0) - (a.variants[0]?.price ?? 0));
    } else if (sortBy === 'newest') {
      list.sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
    } else {
      list.sort((a, b) => {
        if (Boolean(a.isCombo) !== Boolean(b.isCombo)) return a.isCombo ? -1 : 1;
        if (Boolean(a.isFeatured) !== Boolean(b.isFeatured)) return a.isFeatured ? -1 : 1;
        return (a.displayOrder ?? 99) - (b.displayOrder ?? 99);
      });
    }
    return list;
  }, [products, query, selectedCategory, sortBy]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 sm:py-12 space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-[#65A30D] dark:text-[#A3E635]">
            NutriHarvest Catalog
          </p>
          <h1 className="mt-1 text-3xl font-bold text-[#14532D] dark:text-[#4ADE80] sm:text-4xl">
            {t('সকল প্রাকৃতিক পণ্য ও কম্বো প্যাক', 'All Natural Products & Combo Packs')}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground sm:text-base">
            {t('সারা বাংলাদেশে ফ্রি হোম ডেলিভারি ও ক্যাশ অন ডেলিভারি সুবিধা।', 'Free home delivery and cash on delivery across Bangladesh.')}
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('পণ্য খুঁজুন (যেমন: Chia, Honey, Oats)...', 'Search products (e.g. Chia, Honey, Oats)...')}
              aria-label={t('পণ্য খুঁজুন', 'Search products')}
              className="h-10 pl-9 pr-8 rounded-xl bg-card"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={t('সার্চ মুছুন', 'Clear search')}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-muted-foreground" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label={t('সাজানোর ধরন', 'Sort products')}
              className="h-10 w-full rounded-xl border border-input bg-card px-3 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring sm:w-auto"
            >
              <option value="featured">{t('ফিচার্ড ও কম্বো প্রথম', 'Featured & Combos First')}</option>
              <option value="price-asc">{t('কম থেকে বেশি দাম', 'Price: Low to High')}</option>
              <option value="price-desc">{t('বেশি থেকে কম দাম', 'Price: High to Low')}</option>
              <option value="newest">{t('নতুন পণ্য', 'Newest')}</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          aria-pressed={selectedCategory === 'all'}
          className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors sm:px-4 sm:py-1.5 sm:text-sm cursor-pointer ${
            selectedCategory === 'all'
              ? 'border-[#14532D] bg-[#14532D] text-white'
              : 'border-border bg-card text-foreground hover:border-[#65A30D]'
          }`}
        >
          {t('সব পণ্য', 'All Products')} ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setSelectedCategory('combo')}
          aria-pressed={selectedCategory === 'combo'}
          className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors sm:px-4 sm:py-1.5 sm:text-sm cursor-pointer ${
            selectedCategory === 'combo'
              ? 'border-[#D99A00] bg-[#D99A00] text-[#1F2937]'
              : 'border-border bg-card text-foreground hover:border-[#D99A00]'
          }`}
        >
          {t('কম্বো প্যাক', 'Combo Packs')} ({products.filter((p) => p.isCombo).length})
        </button>
        {nonEmptyCategories.map((cat) => (
          <button
            key={cat.slug}
            type="button"
            onClick={() => setSelectedCategory(cat.slug)}
            aria-pressed={selectedCategory === cat.slug}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors sm:px-4 sm:py-1.5 sm:text-sm cursor-pointer ${
              selectedCategory === cat.slug
                ? 'border-[#14532D] bg-[#14532D] text-white'
                : 'border-border bg-card text-foreground hover:border-[#65A30D]'
            }`}
          >
            {getCategoryLabel(cat, language)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
          <p className="text-lg font-semibold text-foreground">{t('কোনো পণ্য পাওয়া যায়নি', 'No products found')}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('অন্য কীওয়ার্ড দিয়ে খুঁজুন অথবা সব পণ্য দেখুন।', 'Try another keyword or view all products.')}
          </p>
          <Button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCategory('all');
            }}
            className="mt-4 bg-[#14532D] text-white hover:bg-[#166534] cursor-pointer"
          >
            {t('সব পণ্য দেখুন', 'View All Products')}
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((product, index) => (
            <CatalogProductCard key={product.id} product={product} preload={index === 0} />
          ))}
        </div>
      )}
    </div>
  );
}
