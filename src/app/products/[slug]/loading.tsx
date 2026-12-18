import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { ProductDetailSkeleton } from '@/components/product/product-detail-skeleton';

export default function ProductDetailLoading() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-background">
        <ProductDetailSkeleton />
      </main>
      <Footer />
    </>
  );
}
