import { Suspense } from 'react';
import type { Metadata } from 'next';
import { cacheLife, cacheTag } from 'next/cache';
import { notFound } from 'next/navigation';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { OrderDrawer } from '@/components/order/order-drawer';
import { ProductDetailClient } from '@/components/product/product-detail-client';
import { ProductDetailSkeleton } from '@/components/product/product-detail-skeleton';
import { siteConfig } from '@/config/site';
import { PRODUCTS } from '@/data/products';
import { getMediaUrl } from '@/lib/media';
import { getActiveProducts, getProductBySlugFromDb } from '@/lib/services/products';

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product =
    PRODUCTS.find((p) => p.slug === slug) ?? (await getProductBySlugFromDb(slug));
  if (!product) {
    return { title: `Product Not Found | ${siteConfig.brandName}` };
  }

  const canonical = `${siteConfig.siteUrl}/products/${product.slug}`;

  return {
    title: `${product.nameBn} (${product.nameEn}) | ${siteConfig.brandName}`,
    description: product.shortDescBn,
    alternates: { canonical },
    openGraph: {
      title: `${product.nameBn} — ${siteConfig.brandName}`,
      description: product.shortDescBn,
      url: canonical,
      images: product.image ? [{ url: getMediaUrl(product.image) }] : undefined,
    },
  };
}

async function CachedProductDetailContent({ slug }: { slug: string }) {
  'use cache';
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 });
  cacheTag('catalog-products', `catalog-product-${slug}`);
  const [product, allProducts] = await Promise.all([
    getProductBySlugFromDb(slug),
    getActiveProducts(),
  ]);

  if (!product) {
    return null;
  }

  const relatedProducts = allProducts.filter((p) => p.id !== product.id).slice(0, 3);
  const firstPrice = product.variants[0]?.price;
  const isInStock = (product.stockQuantity ?? 50) > 0;

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${product.nameBn} (${product.nameEn})`,
    description: product.longDescBn,
    image: product.image ? [getMediaUrl(product.image)] : undefined,
    brand: {
      '@type': 'Brand',
      name: siteConfig.brandName,
    },
    ...(firstPrice
      ? {
          offers: {
            '@type': 'Offer',
            priceCurrency: 'BDT',
            price: firstPrice,
            availability: isInStock
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
            url: `${siteConfig.siteUrl}/products/${product.slug}`,
          },
        }
      : {}),
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteConfig.siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Products', item: `${siteConfig.siteUrl}/products` },
      {
        '@type': 'ListItem',
        position: 3,
        name: product.nameEn,
        item: `${siteConfig.siteUrl}/products/${product.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ProductDetailClient product={product} relatedProducts={relatedProducts} />
    </>
  );
}

async function ProductDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const content = await CachedProductDetailContent({ slug });
  if (!content) notFound();
  return content;
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1} className="scroll-mt-20 flex-1 bg-background">
        <Suspense fallback={<ProductDetailSkeleton />}>
          <ProductDetailLoader params={params} />
        </Suspense>
      </main>
      <Footer />
      <OrderDrawer />
    </>
  );
}
