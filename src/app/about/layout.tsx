import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: `About Us | ${siteConfig.brandName}`,
  description: `Learn about ${siteConfig.brandName}, our natural foods, accurate net weights, and commitment to clear product information.`,
  alternates: { canonical: `${siteConfig.siteUrl}/about` },
};

export default function AboutLayout({ children }: LayoutProps<'/about'>) {
  return children;
}
