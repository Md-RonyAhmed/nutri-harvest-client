import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { OrderReceiptClient } from '@/components/order/order-receipt-client';
import { OrderReceiptSkeleton } from '@/components/order/order-receipt-skeleton';
import { siteConfig } from '@/config/site';
import { getOrderForSuccessPage } from '@/lib/services/orders';

export const metadata: Metadata = {
  title: `Order Request Received | ${siteConfig.brandName}`,
  robots: { index: false, follow: false },
};

async function OrderSuccessContent({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const order = await getOrderForSuccessPage(decodeURIComponent(orderId));

  if (!order) {
    notFound();
  }

  return <OrderReceiptClient order={order} />;
}

export default function OrderSuccessPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1} className="scroll-mt-20 flex-1 bg-background">
        <Suspense fallback={<OrderReceiptSkeleton />}>
          <OrderSuccessContent params={params} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
