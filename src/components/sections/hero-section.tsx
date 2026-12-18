'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import { ContactChannelButton } from '@/components/layout/contact-actions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { siteConfig } from '@/config/site';
import { useOrder } from '@/context/order-context';
import { getMediaUrl } from '@/lib/media';

const AVAILABLE_PRODUCTS_SUMMARY = [
  'সুপার হেলদি নিউট্রিশন কম্বো ও Quaker Oats কম্বো (গোল্ডেন চামচ ফ্রি!)',
  'প্রিমিয়াম হানি নাটস ও মিনি হানি নাটস (১১টি উপাদান)',
  'এনার্জি বুস্টার — মিক্সড নাটস অ্যান্ড সিডস',
  'প্যারাগুয়ের প্রিমিয়াম চিয়া সিডস (১টি গোল্ডেন চামচ ফ্রি!)',
  'লিচু ফুলের খাঁটি মধু (১/২ কেজি, ১ কেজি ও ২ কেজি)',
];

type CarouselSlide =
  | { type: 'image'; src: string; alt: string; caption?: string; href?: string }
  | { type: 'summary' };

const CAROUSEL_SLIDES: CarouselSlide[] = [
  {
    type: 'image',
    src: '/images/nutriharvest-banner-ref.jpg',
    alt: 'NutriHarvest Family Wellness Banner — Pure Food. Better Living.',
  },
  {
    type: 'summary',
  },
  {
    type: 'image',
    src: '/images/products/quaker-combo-final.jpeg',
    alt: 'সুপার হেলদি নিউট্রিশন কম্বো-২ (Quaker Oats 1kg + Mixed Nuts + Chia Seeds)',
    caption: 'সুপার হেলদি নিউট্রিশন কম্বো-২ — ৳1,099 (গোল্ডেন চামচ ফ্রি)',
    href: '/products/super-healthy-nutrition-combo-pack',
  },
  {
    type: 'image',
    src: '/images/products/foodcare-combo-final.jpeg',
    alt: 'সুপার হেলদি নিউট্রিশন কম্বো-১',
    caption: 'সুপার হেলদি নিউট্রিশন কম্বো-১ — ৳999 (গোল্ডেন চামচ ফ্রি)',
    href: '/products/super-healthy-nutrition-combo-2',
  },
  {
    type: 'image',
    src: '/images/products/honey-with-mixed-nuts-combo.jpeg',
    alt: 'হেলদি স্টার্ট কম্বো — পুষ্টি ও মধুর সম্ভার',
    caption: 'এনার্জি ও হানি কম্বো — ৳999 (লিচু ফুলের মধু + মিক্সড নাটস)',
    href: '/products/energy-and-honey-combo-pack',
  },
  {
    type: 'image',
    src: '/images/products/2kg-quaker-combo-final.jpeg',
    alt: 'Quaker Oats 2 kg কম্বো অফার',
    caption: 'Quaker Oats 2 kg কম্বো — ৳1,100 (গোল্ডেন চামচ ফ্রি)',
    href: '/products/quaker-oats-2kg-combo-offer',
  },
  {
    type: 'image',
    src: '/images/products/honey-nuts.jpeg',
    alt: 'নিউট্রিহারভেস্ট প্রিমিয়াম হানি নাটস',
    caption: 'প্রিমিয়াম হানি নাটস — ১/২ কেজি ৳599 | ১ কেজি ৳1,099',
    href: '/products/premium-honey-nuts',
  },
  {
    type: 'image',
    src: '/images/products/chia-seeds.jpeg',
    alt: 'প্যারাগুয়ের প্রিমিয়াম চিয়া সিডস',
    caption: 'প্যারাগুয়ের চিয়া সিডস — ১টি গোল্ডেন চামচ ফ্রি',
    href: '/products/paraguay-premium-chia-seeds',
  },
];

export function HeroSection() {
  const { openDrawer } = useOrder();
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const totalSlides = CAROUSEL_SLIDES.length;

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % totalSlides);
    }, 5500);
    return () => clearInterval(timer);
  }, [isPaused, totalSlides]);

  const prevSlide = () => setActiveSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  const nextSlide = () => setActiveSlide((prev) => (prev + 1) % totalSlides);

  const current = CAROUSEL_SLIDES[activeSlide];

  return (
    <section className="relative overflow-hidden border-b border-border bg-gradient-to-br from-[#F2F7EB] via-[#FFFFFF] to-[#FBF6E5] dark:from-[#121D17] dark:via-[#0F1713] dark:to-[#181B12]">
      <div className="mx-auto grid max-w-[1440px] items-center gap-8 px-4 py-8 sm:px-6 lg:px-8 md:grid-cols-12 md:py-12">
        <div className="space-y-5 md:col-span-5">
          <Badge className="border border-[#65A30D]/30 bg-[#EEF5E6] px-3.5 py-1 text-sm font-semibold text-[#14532D] dark:bg-[#1E2E26] dark:text-[#4ADE80]">
            {siteConfig.primarySlogan}
          </Badge>

          <h1 className="text-3xl font-bold leading-snug tracking-tight text-[#14532D] dark:text-[#ECF3EE] sm:text-4xl lg:text-[42px]">
            ভালো খাবারের খোঁজে,{' '}
            <span className="text-[#D99A00]">আস্থার নতুন ঠিকানা</span> – NutriHarvest!
          </h1>

          <p className="text-base leading-relaxed text-[#374151] dark:text-[#C5D5CA] sm:text-lg">
            পরিবারের প্রতিদিনের সুস্থতায় প্রাকৃতিক ও পুষ্টিকর খাদ্যপণ্য—বাছাইকৃত মান, সঠিক নেট
            ওজন এবং স্বচ্ছ তথ্যের প্রতিশ্রুতিসহ সারাদেশে হোম ডেলিভারি।
          </p>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
            <Button
              size="lg"
              onClick={() => openDrawer('hero_cta')}
              className="h-12 rounded-xl bg-[#14532D] px-6 text-base font-semibold text-white shadow-sm hover:bg-[#166534] cursor-pointer"
            >
              <ShoppingBag className="mr-2 h-5 w-5" />
              <span>এখনই অর্ডার করুন</span>
            </Button>

            <ContactChannelButton
              channel="whatsapp"
              location="hero"
              label="WhatsApp-এ কথা বলুন"
              className="h-12 rounded-xl border border-[#14532D]/25 bg-card px-5 text-base font-semibold text-[#14532D] hover:bg-secondary dark:border-[#4ADE80]/30 dark:text-[#4ADE80]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-sm font-medium text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-4 w-4 text-[#65A30D]" />
              সীমিত সময়ে ফ্রি ডেলিভারি (শর্ত প্রযোজ্য)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-[#D99A00]" />
              নির্ধারিত প্যাকে গোল্ডেন চামচ ফ্রি
            </span>
          </div>
        </div>

        {/* Larger Fixed-Height Hero Carousel — zero jump between slides */}
        <div
          className="md:col-span-7"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-[0_14px_36px_-14px_rgba(20,83,45,0.16)]">
            <div className="relative h-[280px] w-full sm:h-[420px] md:h-[400px] lg:h-[470px]">
              {current.type === 'image' ? (
                <div className="relative h-full w-full bg-background">
                  <Image
                    src={getMediaUrl(current.src)}
                    alt={current.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 58vw"
                    className="object-contain p-1.5"
                    priority={activeSlide === 0}
                  />
                  {current.caption && current.href && (
                    <Link
                      href={current.href}
                      className="absolute inset-x-3 bottom-3 rounded-xl bg-[#14532D]/90 px-4 py-2 text-center text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-[#14532D] sm:text-sm"
                    >
                      {current.caption} →
                    </Link>
                  )}
                </div>
              ) : (
                <div className="flex h-full w-full flex-col justify-between overflow-y-auto bg-gradient-to-br from-[#14532D] via-[#166534] to-[#0F3F22] p-6 text-[#FAF8EF] sm:p-8">
                  <div>
                    <div className="mb-4 flex items-center gap-3.5 border-b border-white/15 pb-4">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-[#FAF8EF] p-0.5">
                        <Image
                          src={getMediaUrl('/images/nutriharvest-logo.jpg')}
                          alt={`${siteConfig.brandName} Emblem`}
                          fill
                          sizes="56px"
                          className="object-contain"
                        />
                      </div>
                      <div>
                        <p className="text-xl font-bold text-white">NutriHarvest-এ যা থাকছে</p>
                        <p className="text-xs sm:text-sm font-medium text-[#D99A00]">
                          {siteConfig.primarySlogan} • আমাদের বর্তমান পণ্যসমূহ
                        </p>
                      </div>
                    </div>

                    <ul className="space-y-3 text-sm sm:text-base lg:text-lg">
                      {AVAILABLE_PRODUCTS_SUMMARY.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-[#D99A00]" />
                          <span className="leading-snug text-[#FAF8EF]/95">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 rounded-xl bg-white/10 px-4 py-3 text-xs sm:text-sm leading-snug text-[#FAF8EF]/90">
                    কোনো অ্যাকাউন্ট ছাড়াই নিচের কম্বো ও পণ্য তালিকা থেকে সরাসরি অর্ডার করুন।
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous slide"
                className="absolute top-1/2 left-2.5 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#14532D] shadow-md transition hover:bg-white cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next slide"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#14532D] shadow-md transition hover:bg-white cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center justify-center gap-2 border-t border-border bg-background py-3">
              {CAROUSEL_SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => setActiveSlide(idx)}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    activeSlide === idx
                      ? 'w-7 bg-[#14532D] dark:bg-[#4ADE80]'
                      : 'w-2.5 bg-[#14532D]/25 hover:bg-[#14532D]/50 dark:bg-[#4ADE80]/30'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
