import type { Metadata } from 'next';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { CheckoutClient } from '@/components/order/checkout-client';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: `চেকআউট | ${siteConfig.brandName}`,
  description: 'NutriHarvest চেকআউট পেজ — সারা বাংলাদেশে ফ্রি ডেলিভারি ও ক্যাশ অন ডেলিভারি।',
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-background">
        <CheckoutClient />
      </main>
      <Footer />
    </>
  );
}
