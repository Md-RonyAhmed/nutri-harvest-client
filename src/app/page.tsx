import { Suspense } from 'react';
import { connection } from 'next/server';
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
  await connection();
  const [products, categories] = await Promise.all([
    getActiveProducts(),
    getActiveCategories(),
  ]);
  const combos = products.filter((p) => p.isCombo);

  return (
    <>
      <div className="order-1 md:order-3">
        <ComboPacksSection combos={combos} />
      </div>
      <div className="order-2 md:order-4">
        <ProductCatalog products={products} categories={categories} />
      </div>
    </>
  );
}

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="flex flex-1 flex-col">
        <div className="order-3 md:order-1">
          <HeroSection />
        </div>
        <div className="order-4 md:order-2">
          <TrustStrip />
        </div>
        <Suspense
          fallback={
            <div className="order-1 md:order-3 mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8 space-y-6">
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
        <div className="order-5">
          <WhyNutriHarvestSection />
        </div>
        <div className="order-6">
          <DeliveryInfoSection />
        </div>
        <div className="order-7">
          <ReturnPolicySection />
        </div>
        <div className="order-8">
          <ReviewsSection />
        </div>
        <div className="order-9">
          <FaqSection />
        </div>
        <div className="order-10">
          <FinalCtaSection />
        </div>
      </main>
      <Footer />
      <MobileStickyBar />
      <OrderDrawer />
    </>
  );
}
