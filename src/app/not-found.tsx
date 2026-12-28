import type { Metadata } from 'next';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { MobileStickyBar } from '@/components/layout/mobile-sticky-bar';
import { NotFoundContent } from '@/components/layout/not-found-content';
import { OrderDrawer } from '@/components/order/order-drawer';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: `Page Not Found | ${siteConfig.brandName}`,
  description: `The page you are looking for could not be found. Browse ${siteConfig.brandName} products or return to the home page.`,
};

export default function NotFound() {
  return (
    <>
      <Header />
      <NotFoundContent />
      <Footer />
      <MobileStickyBar />
      <OrderDrawer />
    </>
  );
}
