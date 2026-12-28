'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Leaf, Search } from 'lucide-react';
import { useLanguage } from '@/context/language-context';

export function NotFoundContent() {
  const { t } = useLanguage();

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="relative isolate flex flex-1 items-center justify-center overflow-hidden bg-[#F8F7F0] px-4 py-12 dark:bg-background sm:py-16"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-36 top-8 h-80 w-80 rounded-full bg-[#D99A00]/10 blur-3xl" />
        <div className="absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-[#166534]/10 blur-3xl" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#14532D]/15 to-transparent" />
      </div>

      <section className="grid w-full max-w-5xl items-center gap-8 rounded-[2rem] border border-[#14532D]/10 bg-white/70 p-5 shadow-[0_24px_80px_-42px_rgba(20,83,45,0.35)] backdrop-blur-sm dark:border-border dark:bg-card/80 sm:p-8 md:grid-cols-[0.92fr_1.08fr] md:gap-10 md:p-12">
        <div className="relative mx-auto flex aspect-square w-full max-w-[340px] items-center justify-center overflow-hidden rounded-[1.75rem] border border-[#14532D]/10 bg-gradient-to-br from-[#F6F2D9] via-white to-[#E6F0E3] dark:border-border dark:from-[#18251B] dark:via-card dark:to-[#13251A]">
          <div aria-hidden="true" className="absolute inset-0 opacity-40 [background-image:radial-gradient(#14532D_0.7px,transparent_0.7px)] [background-size:16px_16px]" />
          <div aria-hidden="true" className="absolute -left-8 top-8 h-28 w-28 rounded-full border border-[#14532D]/15" />
          <div aria-hidden="true" className="absolute -right-10 bottom-5 h-36 w-36 rounded-full border border-[#D99A00]/20" />
          <div className="relative z-10 grid h-[72%] w-[72%] place-items-center overflow-hidden rounded-full border border-white/80 bg-[#FAF8EF] shadow-[0_18px_40px_-20px_rgba(20,83,45,0.35)] dark:border-white/10 dark:bg-[#17221A]">
            <Image
              src="/images/nutriharvest-logo.jpg"
              alt="NutriHarvest"
              fill
              sizes="(max-width: 768px) 220px, 280px"
              className="object-cover"
              priority
            />
          </div>
          <div className="absolute bottom-4 right-4 z-20 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/80 bg-[#14532D] text-white shadow-lg shadow-[#14532D]/20 dark:border-white/10 dark:bg-green-700">
            <Search aria-hidden="true" className="h-5 w-5" />
            <span aria-hidden="true" className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-[#D99A00] dark:border-card" />
          </div>
          <div className="absolute left-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-[#14532D]/10 bg-white/90 px-3 py-1.5 text-xs font-bold text-[#14532D] shadow-sm dark:border-border dark:bg-card dark:text-green-300">
            <Leaf aria-hidden="true" className="h-3.5 w-3.5" /> NutriHarvest
          </div>
        </div>

        <div className="py-2 text-center md:text-left">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#D99A00]/25 bg-[#D99A00]/10 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-[#805A00] dark:text-amber-300">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D99A00]" />
            {t('পৃষ্ঠা খুঁজে পাওয়া যায়নি', 'Page not found')}
          </div>
          <p aria-hidden="true" className="mb-1 text-6xl font-black leading-none tracking-[-0.09em] text-[#14532D] dark:text-green-400 sm:text-7xl">
            404<span className="text-[#D99A00]">.</span>
          </p>
          <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#173B27] dark:text-foreground sm:text-4xl">
            {t('মনে হচ্ছে এই পৃষ্ঠাটি হারিয়ে গেছে।', 'Looks like this page wandered off.')}
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-base leading-7 text-[#52645A] dark:text-muted-foreground md:mx-0 sm:text-lg">
            {t(
              'লিংকটি হয়তো বদলে গেছে, অথবা পৃষ্ঠাটি আর নেই। আমাদের তাজা ও পুষ্টিকর পণ্য ঘুরে দেখতে পারেন।',
              'The link may have changed, or this page may no longer exist. You can browse our fresh, nutritious products instead.'
            )}
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row md:justify-start">
            <Link
              href="/products"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#14532D] px-5 py-3 font-bold text-white shadow-lg shadow-[#14532D]/15 transition hover:-translate-y-0.5 hover:bg-[#166534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] dark:bg-green-700 dark:hover:bg-green-600"
            >
              {t('সব পণ্য দেখুন', 'Browse all products')} <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#14532D]/20 bg-white/80 px-5 py-3 font-bold text-[#14532D] transition hover:-translate-y-0.5 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] dark:border-border dark:bg-secondary dark:text-foreground dark:hover:bg-secondary/80"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" /> {t('হোমে ফিরে যান', 'Back to home')}
            </Link>
          </div>
          <p className="mt-6 text-xs font-medium text-muted-foreground">
            {t('কিছু খুঁজছেন? আমাদের দোকান থেকে শুরু করুন।', 'Looking for something? Start with our shop.')}
          </p>
        </div>
      </section>
    </main>
  );
}
