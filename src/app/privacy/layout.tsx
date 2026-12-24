import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: `Privacy Policy | ${siteConfig.brandName}`,
  description: `Learn how ${siteConfig.brandName} uses and retains checkout and storefront information.`,
  alternates: { canonical: `${siteConfig.siteUrl}/privacy` },
};

export default function PrivacyLayout({ children }: { children: ReactNode }) {
  return children;
}
