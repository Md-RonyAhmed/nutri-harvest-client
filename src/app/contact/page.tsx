'use client';

import Link from 'next/link';
import { ArrowRight, MessageCircle, Phone } from 'lucide-react';
import { FacebookIcon, MessengerIcon, WhatsAppIcon } from '@/components/icons/brand-icons';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { MobileStickyBar } from '@/components/layout/mobile-sticky-bar';
import { OrderDrawer } from '@/components/order/order-drawer';
import { buildCallHref, buildInquiryWhatsAppUrl, contactConfig } from '@/config/contact';
import { useLanguage } from '@/context/language-context';

export default function ContactPage() {
  const { t } = useLanguage();
  const whatsappUrl = buildInquiryWhatsAppUrl();
  const callUrl = buildCallHref();

  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1} className="scroll-mt-20 flex-1 bg-background">
        <section className="border-b border-border bg-card py-12 sm:py-16">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
            <p className="text-sm font-bold uppercase tracking-wider text-[#65A30D] dark:text-[#A3E635]">
              Contact NutriHarvest
            </p>
            <h1 className="mt-2 text-3xl font-bold text-[#14532D] dark:text-[#4ADE80] sm:text-5xl">
              {t('আমরা কীভাবে সাহায্য করতে পারি?', 'How can we help?')}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
              {t('পণ্য, প্যাকেজ সাইজ বা অর্ডার সম্পর্কে জানতে নিচের যেকোনো মাধ্যমে আমাদের সঙ্গে যোগাযোগ করুন।', 'Contact us through any of the channels below with questions about products, package sizes, or orders.')}
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div className="grid gap-4 sm:grid-cols-2">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-28 items-center gap-4 rounded-2xl border border-[#25D366]/30 bg-card p-5 shadow-xs transition-colors hover:bg-[#25D366]/5 sm:p-6"
              >
                <WhatsAppIcon className="h-10 w-10 shrink-0" />
                <span>
                  <span className="block text-lg font-bold text-foreground">WhatsApp</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {t('সরাসরি বার্তা পাঠান', 'Send us a direct message')}
                  </span>
                </span>
                <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-muted-foreground" />
              </a>
            )}

            {contactConfig.hasMessenger && (
              <a
                href={contactConfig.messengerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-28 items-center gap-4 rounded-2xl border border-[#0866FF]/25 bg-card p-5 shadow-xs transition-colors hover:bg-[#0866FF]/5 sm:p-6"
              >
                <MessengerIcon className="h-10 w-10 shrink-0" />
                <span>
                  <span className="block text-lg font-bold text-foreground">Messenger</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {t('Facebook Messenger-এ লিখুন', 'Message us on Facebook Messenger')}
                  </span>
                </span>
                <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-muted-foreground" />
              </a>
            )}

            {callUrl && (
              <a
                href={callUrl}
                className="flex min-h-28 items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-xs transition-colors hover:bg-secondary/60 sm:p-6"
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D99A00]/15 text-[#9A6B00] dark:text-[#FBBF24]">
                  <Phone className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-lg font-bold text-foreground">{t('ফোন করুন', 'Call Us')}</span>
                  <span className="mt-1 block break-all text-sm text-muted-foreground">
                    {contactConfig.phoneNumber}
                  </span>
                </span>
                <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-muted-foreground" />
              </a>
            )}

            {contactConfig.hasFacebook && (
              <a
                href={contactConfig.facebookPageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-28 items-center gap-4 rounded-2xl border border-[#0866FF]/25 bg-card p-5 shadow-xs transition-colors hover:bg-[#0866FF]/5 sm:p-6"
              >
                <FacebookIcon className="h-10 w-10 shrink-0" />
                <span>
                  <span className="block text-lg font-bold text-foreground">Facebook</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {t('আমাদের অফিসিয়াল পেজ দেখুন', 'Visit our official page')}
                  </span>
                </span>
                <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-muted-foreground" />
              </a>
            )}
          </div>

          {!whatsappUrl && !callUrl && !contactConfig.hasMessenger && !contactConfig.hasFacebook && (
            <div className="rounded-2xl border border-border bg-card p-6 text-center">
              <MessageCircle className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-3 text-base font-semibold text-foreground">
                {t('যোগাযোগের তথ্য এই মুহূর্তে পাওয়া যাচ্ছে না।', 'Contact information is unavailable right now.')}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {t('অনুগ্রহ করে পরে আবার চেষ্টা করুন।', 'Please try again later.')}
              </p>
            </div>
          )}

          <div className="mt-8 rounded-2xl border border-border bg-card p-5 text-center sm:p-7">
            <h2 className="text-xl font-bold text-foreground">{t('পণ্য খুঁজছেন?', 'Looking for products?')}</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {t('আমাদের পণ্য ও প্যাকেজের বিস্তারিত দেখে আপনার পছন্দেরটি বেছে নিন।', 'Explore our products and package details to find the right one for you.')}
            </p>
            <Link
              href="/products"
              className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#14532D] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#166534]"
            >
              {t('সকল পণ্য দেখুন', 'View All Products')}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
      <MobileStickyBar />
      <OrderDrawer />
    </>
  );
}
