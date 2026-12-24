'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2, PackageCheck, Scale, ShieldCheck } from 'lucide-react';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { MobileStickyBar } from '@/components/layout/mobile-sticky-bar';
import { OrderDrawer } from '@/components/order/order-drawer';
import { siteConfig } from '@/config/site';
import { useLanguage } from '@/context/language-context';

const COMMITMENTS = [
  {
    icon: PackageCheck,
    titleBn: 'যত্নসহকারে প্যাকেজিং',
    titleEn: 'Careful Packaging',
    description:
      'পণ্যের ধরন অনুযায়ী সুরক্ষিত প্যাকেজিংয়ের মাধ্যমে আপনার অর্ডার পৌঁছে দেওয়ার চেষ্টা করি।',
    descriptionEn: 'We use secure packaging suited to each product to help your order arrive safely.',
  },
  {
    icon: Scale,
    titleBn: 'সঠিক নেট ওজন',
    titleEn: 'Accurate Net Weight',
    description:
      'প্রতিটি পণ্যের প্যাকেজ সাইজ ও নেট ওজন স্পষ্টভাবে উল্লেখ করে স্বচ্ছ কেনাকাটায় সহায়তা করি।',
    descriptionEn: 'We clearly state package sizes and net weights to support transparent shopping.',
  },
  {
    icon: CheckCircle2,
    titleBn: 'সহজ ও স্পষ্ট তথ্য',
    titleEn: 'Clear, Simple Information',
    description:
      'পণ্যের বিবরণ, ভ্যারিয়েন্ট এবং মূল্য সম্পর্কে পরিষ্কার তথ্য দিয়ে পছন্দ করতে সাহায্য করি।',
    descriptionEn: 'Clear product descriptions, variants, and pricing help you make a choice.',
  },
  {
    icon: ShieldCheck,
    titleBn: 'ক্রেতার সহায়তা',
    titleEn: 'Customer Support',
    description:
      'অর্ডার বা পণ্য নিয়ে প্রশ্ন থাকলে আমাদের যোগাযোগের যেকোনো সুবিধাজনক মাধ্যমে জানাতে পারেন।',
    descriptionEn: 'Contact us through any convenient channel with questions about products or orders.',
  },
];

export default function AboutPage() {
  const { t } = useLanguage();
  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1} className="scroll-mt-20 flex-1 bg-background">
        <section className="border-b border-border bg-card py-12 sm:py-16">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <p className="text-sm font-bold uppercase tracking-wider text-[#65A30D] dark:text-[#A3E635]">
              About NutriHarvest
            </p>
            <h1 className="mt-2 text-3xl font-bold text-[#14532D] dark:text-[#4ADE80] sm:text-5xl">
              {t('ভালো খাবারের খোঁজে, আস্থার নতুন ঠিকানা', 'A trusted destination for better food')}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {t(`${siteConfig.supportingBengaliLine} আমাদের লক্ষ্য হলো প্রাকৃতিক ও পুষ্টিকর খাবার, পরিষ্কার পণ্যের তথ্য এবং সঠিক নেট ওজনের প্রতিশ্রুতি নিয়ে আপনার কেনাকাটাকে সহজ করা.`, 'Our goal is to make shopping easy with natural, nutritious foods, clear product information, and a commitment to accurate net weights.')}
            </p>
            <Link
              href="/products"
              className="mt-7 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#14532D] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#166534]"
            >
              {t('পণ্য দেখুন', 'Browse Products')}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              {t('আমাদের কাজের অঙ্গীকার', 'Our Commitments')}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t('পণ্য নির্বাচন থেকে অর্ডার সহায়তা—প্রতিটি ধাপে সহজ, স্বচ্ছ অভিজ্ঞতা দেওয়াই আমাদের অগ্রাধিকার।', 'From product selection to order support, we prioritize a simple and transparent experience at every step.')}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {COMMITMENTS.map(({ icon: Icon, titleBn, titleEn, description, descriptionEn }) => (
              <article
                key={titleEn}
                className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#14532D]/10 text-[#14532D] dark:bg-[#4ADE80]/15 dark:text-[#4ADE80]">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-foreground">{t(titleBn, titleEn)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(description, descriptionEn)}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
      <Footer />
      <MobileStickyBar />
      <OrderDrawer />
    </>
  );
}
