import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = siteConfig.siteUrl.replace(/\/+$/, '');

  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/products', '/products/'],
      disallow: ['/admin', '/admin/', '/api/', '/checkout', '/order-success/', '/track-order'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
