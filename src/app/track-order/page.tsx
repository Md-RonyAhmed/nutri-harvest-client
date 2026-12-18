import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { TrackOrderClient } from '@/components/order/track-order-client';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: `অর্ডার ট্র্যাক করুন | ${siteConfig.brandName}`,
  description: 'আপনার NutriHarvest অর্ডারের বর্তমান অবস্থা যাচাই করুন।',
  robots: { index: false, follow: false },
};

export default function TrackOrderPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-background">
        <Suspense
          fallback={
            <div className="mx-auto max-w-3xl px-4 py-12 text-center text-muted-foreground">
              লোড হচ্ছে...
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
