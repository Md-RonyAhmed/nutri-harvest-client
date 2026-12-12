import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { MobileStickyBar } from '@/components/layout/mobile-sticky-bar';
import { OrderDrawer } from '@/components/order/order-drawer';
import { ProductDetailClient } from '@/components/product/product-detail-client';
import { siteConfig } from '@/config/site';
import { getProductBySlug, PRODUCTS } from '@/data/products';

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) {
    return { title: `Product Not Found | ${siteConfig.brandName}` };
  }

  return {
    title: `${product.nameBn} (${product.nameEn}) | ${siteConfig.brandName}`,
    description: product.shortDescBn,
    openGraph: {
      title: `${product.nameBn} — ${siteConfig.brandName}`,
      description: product.shortDescBn,
      images: product.image ? [{ url: product.image }] : undefined,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const firstPrice = product.variants[0]?.price;
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${product.nameBn} (${product.nameEn})`,
    description: product.longDescBn,
    image: product.image ? `${siteConfig.siteUrl}${product.image}` : undefined,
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
            availability: 'https://schema.org/InStock',
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <Header />
      <main className="flex-1 bg-background">
        <ProductDetailClient product={product} />
      </main>
      <Footer />
      <MobileStickyBar />
      <OrderDrawer />
    </>
  );
}
