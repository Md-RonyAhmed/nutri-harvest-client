import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { TrackOrderClient } from '@/components/order/track-order-client';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: `Track Order | ${siteConfig.brandName}`,
  description: 'Check the current status of your NutriHarvest order.',
  robots: { index: false, follow: false },
};

export default function TrackOrderPage() {
  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1} className="scroll-mt-20 flex-1 bg-background">
        <Suspense
          fallback={
            <div className="mx-auto max-w-3xl px-4 py-12 text-center text-muted-foreground">
              Loading...
            </div>
          }
        >
          <TrackOrderClient />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
