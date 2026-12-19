import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, PackageCheck, Scale, ShieldCheck } from 'lucide-react';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { MobileStickyBar } from '@/components/layout/mobile-sticky-bar';
import { OrderDrawer } from '@/components/order/order-drawer';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: `আমাদের সম্পর্কে | ${siteConfig.brandName}`,
  description: `${siteConfig.brandName} সম্পর্কে জানুন—প্রাকৃতিক খাবার, সঠিক নেট ওজন এবং স্বচ্ছ পণ্যের তথ্যের প্রতি আমাদের অঙ্গীকার।`,
};

const COMMITMENTS = [
  {
    icon: PackageCheck,
    title: 'যত্নসহকারে প্যাকেজিং',
    description:
      'পণ্যের ধরন অনুযায়ী সুরক্ষিত প্যাকেজিংয়ের মাধ্যমে আপনার অর্ডার পৌঁছে দেওয়ার চেষ্টা করি।',
  },
  {
    icon: Scale,
    title: 'সঠিক নেট ওজন',
    description:
      'প্রতিটি পণ্যের প্যাকেজ সাইজ ও নেট ওজন স্পষ্টভাবে উল্লেখ করে স্বচ্ছ কেনাকাটায় সহায়তা করি।',
  },
  {
    icon: CheckCircle2,
    title: 'সহজ ও স্পষ্ট তথ্য',
    description:
      'পণ্যের বিবরণ, ভ্যারিয়েন্ট এবং মূল্য সম্পর্কে পরিষ্কার তথ্য দিয়ে পছন্দ করতে সাহায্য করি।',
  },
  {
    icon: ShieldCheck,
    title: 'ক্রেতার সহায়তা',
    description:
      'অর্ডার বা পণ্য নিয়ে প্রশ্ন থাকলে আমাদের যোগাযোগের যেকোনো সুবিধাজনক মাধ্যমে জানাতে পারেন।',
  },
];

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-background">
        <section className="border-b border-border bg-card py-12 sm:py-16">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <p className="text-sm font-bold uppercase tracking-wider text-[#65A30D] dark:text-[#A3E635]">
              About NutriHarvest
            </p>
            <h1 className="mt-2 text-3xl font-bold text-[#14532D] dark:text-[#4ADE80] sm:text-5xl">
              ভালো খাবারের খোঁজে, আস্থার নতুন ঠিকানা
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {siteConfig.supportingBengaliLine} আমাদের লক্ষ্য হলো প্রাকৃতিক ও পুষ্টিকর খাবার,
              পরিষ্কার পণ্যের তথ্য এবং সঠিক নেট ওজনের প্রতিশ্রুতি নিয়ে আপনার কেনাকাটাকে সহজ করা।
            </p>
            <Link
              href="/products"
              className="mt-7 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#14532D] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#166534]"
            >
              পণ্য দেখুন
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              আমাদের কাজের অঙ্গীকার
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
              পণ্য নির্বাচন থেকে অর্ডার সহায়তা—প্রতিটি ধাপে সহজ, স্বচ্ছ অভিজ্ঞতা দেওয়াই আমাদের
              অগ্রাধিকার।
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {COMMITMENTS.map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#14532D]/10 text-[#14532D] dark:bg-[#4ADE80]/15 dark:text-[#4ADE80]">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-foreground">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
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
