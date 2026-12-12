'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Gift, PackagePlus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { useOrder } from '@/context/order-context';
import { COMBO_PRODUCTS } from '@/data/products';
import { getMediaUrl } from '@/lib/media';
import { formatBdt } from '@/lib/order';

export function ComboPacksSection() {
  const { addItem, openDrawer } = useOrder();

  const handleOrderCombo = (comboId: string) => {
    const combo = COMBO_PRODUCTS.find((c) => c.id === comboId);
    if (!combo) return;
    addItem(combo, combo.variants[0], 1);
    openDrawer('combo_pack_card');
  };

  return (
    <section
      id="combos"
      className="scroll-mt-20 border-b border-border bg-card py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-wider text-[#D99A00]">
              Nutrition &amp; Combo Packs
            </p>
            <h2 className="mt-1 text-3xl font-bold text-[#14532D] dark:text-[#4ADE80] sm:text-4xl">
              সেরা নিউট্রিশন ও ফ্যামিলি কম্বো প্যাক
            </h2>
            <p className="mt-2 text-base text-muted-foreground">
              নির্ধারিত কম্বোর সাথে পাচ্ছেন গোল্ডেন চামচ ফ্রি এবং সীমিত সময়ের জন্য সারাদেশে ফ্রি ডেলিভারি (শর্ত প্রযোজ্য)।
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-[#D99A00]/35 bg-[#FBF8EE] p-3 dark:bg-[#1E2418]">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-border bg-card">
              <Image
                src={getMediaUrl('/images/products/golden-spoon.jpg')}
                alt="Free Golden Spoon Gift"
                fill
                sizes="48px"
                className="object-cover"
              />
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-sm font-bold text-[#14532D] dark:text-foreground">
                <Gift className="h-4 w-4 text-[#D99A00]" />
                <span>ফ্রি গোল্ডেন চামচ উপহার</span>
              </p>
              <p className="text-xs text-muted-foreground">নির্ধারিত কম্বো ও চিয়া সিডসের সাথে</p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {COMBO_PRODUCTS.map((combo) => {
            const variant = combo.variants[0];
            const savings =
              variant.regularPrice && variant.price
                ? variant.regularPrice - variant.price
                : null;

            return (
              <Card
                key={combo.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-shadow hover:shadow-md"
              >
                {combo.image && (
                  <Link
                    href={`/products/${combo.slug}`}
                    className="relative block aspect-[4/3] w-full overflow-hidden border-b border-border bg-background p-2"
                  >
                    <Image
                      src={getMediaUrl(combo.image)}
                      alt={combo.nameBn}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 25vw"
                      className="object-contain p-1"
                    />
                    {combo.badgeBn && (
                      <Badge className="absolute top-3 right-3 rounded-full bg-[#D99A00] px-3 py-1 text-xs font-bold text-white">
                        {combo.badgeBn}
                      </Badge>
                    )}
                    {savings && savings > 0 && (
                      <Badge className="absolute top-3 left-3 rounded-full bg-[#14532D] px-3 py-1 text-xs font-bold text-white">
                        সাশ্রয় ৳{savings.toLocaleString('en-BD')}
                      </Badge>
                    )}
                  </Link>
                )}

                <CardContent className="space-y-2.5 pt-4 pb-3">
                  <Link href={`/products/${combo.slug}`} className="hover:underline">
                    <h3 className="text-lg font-bold text-[#14532D] dark:text-foreground leading-snug">
                      {combo.nameBn}
                    </h3>
                  </Link>
                  <p className="text-sm text-muted-foreground line-clamp-2">{combo.shortDescBn}</p>

                  <div className="flex items-baseline gap-2.5 pt-1">
                    <span className="text-2xl font-bold text-[#14532D] dark:text-[#4ADE80]">
                      {formatBdt(variant.price)}
                    </span>
                    {variant.regularPrice && (
                      <span className="text-sm text-muted-foreground line-through">
                        {formatBdt(variant.regularPrice)}
                      </span>
                    )}
                  </div>
                </CardContent>

                <CardFooter className="grid grid-cols-2 gap-2 pt-0">
                  <Button
                    type="button"
                    onClick={() => handleOrderCombo(combo.id)}
                    className="h-10 rounded-xl bg-[#14532D] text-sm font-semibold text-white hover:bg-[#166534] cursor-pointer"
                  >
                    <PackagePlus className="mr-1.5 h-4 w-4" />
                    <span>অর্ডার</span>
                  </Button>
                  <Link
                    href={`/products/${combo.slug}`}
                    className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-background px-3 text-sm font-semibold text-[#14532D] transition-colors hover:bg-secondary dark:text-foreground"
                  >
                    বিস্তারিত
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
