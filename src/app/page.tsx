import { Suspense } from 'react';
import { cacheLife, cacheTag } from 'next/cache';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { MobileStickyBar } from '@/components/layout/mobile-sticky-bar';
import { OrderDrawer } from '@/components/order/order-drawer';
import { ComboPacksSection } from '@/components/sections/combo-packs';
import { DeliveryInfoSection } from '@/components/sections/delivery-info';
import { FaqSection } from '@/components/sections/faq-section';
import { FinalCtaSection } from '@/components/sections/final-cta';
import { HeroSection } from '@/components/sections/hero-section';
import { ProductCatalog } from '@/components/sections/product-catalog';
import { ReturnPolicySection } from '@/components/sections/return-policy';
import { ReviewsSection } from '@/components/sections/reviews-section';
import { TrustStrip } from '@/components/sections/trust-strip';
import { WhyNutriHarvestSection } from '@/components/sections/why-nutriharvest';
import { Skeleton } from '@/components/ui/skeleton';
import { getActiveCategories, getActiveProducts } from '@/lib/services/products';

async function HomeCatalogContent() {
  'use cache';
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 });
  cacheTag('catalog-products', 'catalog-categories');
  const [products, categories] = await Promise.all([
    getActiveProducts(),
    getActiveCategories(),
  ]);
  const combos = products.filter((p) => p.isCombo);

  return (
    <>
      <div>
        <ComboPacksSection combos={combos} />
      </div>
      <div>
        <ProductCatalog products={products} categories={categories} />
      </div>
    </>
  );
}

export default function HomePage() {
  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1} className="scroll-mt-20 flex flex-1 flex-col">
        <div>
          <HeroSection />
        </div>
        <div>
          <TrustStrip />
        </div>
        <div className="order-first md:order-none">
          <Suspense
            fallback={
              <div className="mx-auto w-full max-w-[1440px] space-y-6 px-4 py-12 sm:px-6 lg:px-8">
                <Skeleton className="h-8 w-64" />
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {[1, 2, 3, 4].map((n) => (
                    <div key={n} className="space-y-3 rounded-2xl border border-border bg-card p-4">
                      <Skeleton className="aspect-square w-full rounded-xl" />
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-5 w-1/3" />
                      <div className="grid grid-cols-2 gap-2">
                        <Skeleton className="h-9 w-full rounded-xl" />
                        <Skeleton className="h-9 w-full rounded-xl" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            }
          >
            <HomeCatalogContent />
          </Suspense>
        </div>
        <div>
          <WhyNutriHarvestSection />
        </div>
        <div>
          <DeliveryInfoSection />
        </div>
        <div>
          <ReturnPolicySection />
        </div>
        <div>
          <ReviewsSection />
        </div>
        <div>
          <FaqSection />
        </div>
        <div>
          <FinalCtaSection />
        </div>
      </main>
      <Footer />
      <MobileStickyBar />
      <OrderDrawer />
    </>
  );
}
