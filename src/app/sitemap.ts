import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';
import { getActiveProducts } from '@/lib/services/products';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.siteUrl.replace(/\/+$/, '');
  const products = await getActiveProducts();

  const productUrls: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${baseUrl}/products/${product.slug}`,
    changeFrequency: 'weekly',
    priority: product.isCombo ? 0.9 : 0.8,
  }));

  return [
    {
      url: baseUrl,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/products`,
      changeFrequency: 'daily',
      priority: 0.95,
    },
    ...productUrls,
  ];
}
