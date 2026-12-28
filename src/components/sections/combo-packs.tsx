'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, PackagePlus, ShoppingBag } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { useOrder } from '@/context/order-context';
import { getMediaUrl } from '@/lib/media';
import { formatBdt } from '@/lib/order';
import { Product } from '@/types/product';
import { useLanguage } from '@/context/language-context';
import { getEnglishProductCopy } from '@/data/product-copy-en';

export function ComboPacksSection({ combos }: { combos: Product[] }) {
  const { language, t } = useLanguage();
  const { addItem, buyNow } = useOrder();
  const router = useRouter();
  const [addedId, setAddedId] = useState<string | null>(null);

  if (combos.length === 0) return null;

  const handleAddCombo = (combo: Product) => {
    addItem(combo, combo.variants[0], 1);
    setAddedId(combo.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  const handleBuyNow = (combo: Product) => {
    if (!combo.variants[0]) return;
    buyNow(combo, combo.variants[0], 1);
    router.push('/checkout');
  };

  return (
    <section
      id="combos"
      className="scroll-mt-20 border-b border-border bg-card py-10 sm:py-16"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#9A6B00] dark:text-[#FBBF24] sm:text-sm">
              {t('নিউট্রিশন ও কম্বো প্যাক', 'Nutrition & Combo Packs')}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[#14532D] dark:text-[#4ADE80] sm:text-4xl">
              {t('সেরা নিউট্রিশন ও ফ্যামিলি কম্বো প্যাক', 'Best Nutrition & Family Combo Packs')}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
              {t('সারা বাংলাদেশে ফ্রি ডেলিভারি ও আকর্ষণীয় কম্বো অফার।', 'Free delivery nationwide and attractive combo offers.')}
            </p>
          </div>

          <Link
            href="/products?combo=true"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532D] hover:underline dark:text-[#4ADE80]"
          >
            <span>{t('সব কম্বো দেখুন', 'View All Combos')}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {combos.map((combo, index) => {
            const variant = combo.variants[0];
            const savings =
              variant?.regularPrice && variant?.price
                ? variant.regularPrice - variant.price
                : null;
            const isJustAdded = addedId === combo.id;

            return (
              <Card
                key={combo.id}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-background pt-0 shadow-xs transition-all hover:border-[#65A30D]/50 hover:shadow-md"
              >
                <Link
                  href={`/products/${combo.slug}`}
                  prefetch={true}
                  className="relative block aspect-square w-full overflow-hidden border-b border-border bg-muted/20"
                >
                  <Image
                    src={getMediaUrl(combo.image)}
                    alt={language === 'bn' ? combo.nameBn : combo.nameEn}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                    className="object-contain"
                    loading={index === 0 ? 'eager' : 'lazy'}
                    fetchPriority={index === 0 ? 'high' : undefined}
                  />
                  {savings && savings > 0 ? (
                    <Badge className="absolute top-2.5 left-2.5 rounded-full bg-[#14532D] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
                      {t('সাশ্রয়', 'Save')} ৳{savings.toLocaleString('en-BD')}
                    </Badge>
                  ) : (language === 'bn' ? combo.badgeBn : getEnglishProductCopy(combo).badge) ? (
                    <Badge className="absolute top-2.5 left-2.5 rounded-full bg-[#D99A00] px-2.5 py-0.5 text-[11px] font-bold text-[#1F2937] shadow-xs">
                      {language === 'bn' ? combo.badgeBn : getEnglishProductCopy(combo).badge}
                    </Badge>
                  ) : null}
                </Link>

                <CardContent className="flex-1 space-y-2 p-4 pb-3">
                  <Link href={`/products/${combo.slug}`} prefetch={true} className="block hover:underline">
                    <h3 className="line-clamp-2 text-base font-bold leading-snug text-foreground">
                      {language === 'bn' ? combo.nameBn : combo.nameEn}
                    </h3>
                  </Link>

                  {variant && (
                    <div className="flex items-baseline gap-2 pt-0.5">
                      <span className="text-xl font-bold text-[#14532D] dark:text-[#4ADE80]">
                        {formatBdt(variant.price, language)}
                      </span>
                      {variant.regularPrice && (
                        <span className="text-xs text-muted-foreground line-through">
                          {formatBdt(variant.regularPrice, language)}
                        </span>
                      )}
                    </div>
                  )}
                </CardContent>

                <CardFooter className="grid grid-cols-2 gap-2 p-4 pt-0">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleAddCombo(combo)}
                    className="h-9 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    {isJustAdded ? (
                      <>
                        <Check className="mr-1 h-3.5 w-3.5 text-[#65A30D]" />
                        <span>{t('যোগ হয়েছে', 'Added')}</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="mr-1 h-3.5 w-3.5" />
                        <span>{t('কার্টে যোগ', 'Add to Cart')}</span>
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    onClick={() => handleBuyNow(combo)}
                    className="h-9 rounded-xl bg-[#14532D] text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
                  >
                    <PackagePlus className="mr-1 h-3.5 w-3.5" />
                    <span>{t('অর্ডার করুন', 'Order Now')}</span>
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
