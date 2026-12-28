import { Suspense } from 'react';
import type { Metadata } from 'next';
import { cacheLife, cacheTag } from 'next/cache';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { MobileStickyBar } from '@/components/layout/mobile-sticky-bar';
import { OrderDrawer } from '@/components/order/order-drawer';
import { ProductsCatalogClient } from '@/components/product/products-catalog-client';
import { ProductsGridSkeleton } from '@/components/product/products-grid-skeleton';
import { siteConfig } from '@/config/site';
import { getActiveCategories, getActiveProducts } from '@/lib/services/products';

export const metadata: Metadata = {
  title: `All Products & Combo Packs | ${siteConfig.brandName}`,
  description:
    'Explore all NutriHarvest natural and nutritious foods, including combo packs, chia seeds, rolled oats, pure honey, and mixed nuts, with free delivery across Bangladesh.',
  alternates: {
    canonical: `${siteConfig.siteUrl}/products`,
  },
};

async function ProductsListLoader() {
  'use cache';
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 });
  cacheTag('catalog-products', 'catalog-categories');
  const [products, categories] = await Promise.all([
    getActiveProducts(),
    getActiveCategories(),
  ]);
  return <ProductsCatalogClient products={products} categories={categories} />;
}

export default function ProductsPage() {
  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1} className="scroll-mt-20 flex-1 bg-background">
        <Suspense fallback={<ProductsGridSkeleton />}>
          <ProductsListLoader />
        </Suspense>
      </main>
      <Footer />
      <MobileStickyBar />
      <OrderDrawer />
    </>
  );
}
