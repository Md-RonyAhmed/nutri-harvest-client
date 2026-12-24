import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { ProductsGridSkeleton } from '@/components/product/products-grid-skeleton';

export default function ProductsLoading() {
  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1} className="scroll-mt-20 flex-1 bg-background">
        <ProductsGridSkeleton />
      </main>
      <Footer />
    </>
  );
}
