import { Suspense } from 'react';
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { MobileStickyBar } from '@/components/layout/mobile-sticky-bar';
import { OrderDrawer } from '@/components/order/order-drawer';
import { ProductsCatalogClient } from '@/components/product/products-catalog-client';
import { ProductsGridSkeleton } from '@/components/product/products-grid-skeleton';
import { siteConfig } from '@/config/site';
import { getActiveCategories, getActiveProducts } from '@/lib/services/products';

export const metadata: Metadata = {
  title: `সকল পণ্য ও কম্বো প্যাক | ${siteConfig.brandName}`,
  description:
    'NutriHarvest-এর সকল প্রাকৃতিক ও পুষ্টিকর খাদ্যপণ্য—কম্বো প্যাক, চিয়া সিডস, রোল্ড ওটস, খাঁটি মধু ও মিক্সড নাটস। সারা বাংলাদেশে ফ্রি ডেলিভারি।',
  alternates: {
    canonical: `${siteConfig.siteUrl}/products`,
  },
};

async function ProductsListLoader() {
  await connection();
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
      <main className="flex-1 bg-background">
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
