import type { Metadata } from 'next';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { CheckoutClient } from '@/components/order/checkout-client';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: `Checkout | ${siteConfig.brandName}`,
  description: 'NutriHarvest checkout — free delivery across Bangladesh and cash on delivery.',
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1} className="scroll-mt-20 flex-1 bg-background">
        <CheckoutClient />
      </main>
      <Footer />
    </>
  );
}
