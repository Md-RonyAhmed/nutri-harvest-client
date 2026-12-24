import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: `Contact Us | ${siteConfig.brandName}`,
  description: `Contact ${siteConfig.brandName} through WhatsApp, Messenger, Facebook, or phone with product or order questions.`,
  alternates: { canonical: `${siteConfig.siteUrl}/contact` },
};

export default function ContactLayout({ children }: LayoutProps<'/contact'>) {
  return children;
}
