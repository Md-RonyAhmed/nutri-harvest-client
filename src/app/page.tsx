import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { MobileStickyBar } from '@/components/layout/mobile-sticky-bar';
import { OrderDrawer } from '@/components/order/order-drawer';
import { ComboPacksSection } from '@/components/sections/combo-packs';
import { DeliveryInfoSection } from '@/components/sections/delivery-info';
import { FaqSection } from '@/components/sections/faq-section';
import { FinalCtaSection } from '@/components/sections/final-cta';
import { HeroSection } from '@/components/sections/hero-section';
import { ProductCatalog } from '@/components/sections/product-catalog';
import { ReturnPolicySection } from '@/components/sections/return-policy';
import { ReviewsSection } from '@/components/sections/reviews-section';
import { TrustStrip } from '@/components/sections/trust-strip';
import { WhyNutriHarvestSection } from '@/components/sections/why-nutriharvest';

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <HeroSection />
        <TrustStrip />
        <ComboPacksSection />
        <ProductCatalog />
        <WhyNutriHarvestSection />
        <DeliveryInfoSection />
        <ReturnPolicySection />
        <ReviewsSection />
        <FaqSection />
        <FinalCtaSection />
      </main>
      <Footer />
      <MobileStickyBar />
      <OrderDrawer />
    </>
  );
}
