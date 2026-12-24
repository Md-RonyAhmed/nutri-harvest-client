'use client';

import { Award, CheckCircle2, PackageCheck, ShieldAlert } from 'lucide-react';
import { useLanguage } from '@/context/language-context';

const QUALITY_COMMITMENTS = [
  {
    icon: PackageCheck,
    titleBn: 'পরিচ্ছন্ন ও এয়ারটাইট প্যাকেজিং',
    titleEn: 'Clean, Airtight Packaging',
    descBn:
      'প্রতিটি শস্য, বীজ, মধু ও তেল ফুড-গ্রেড জারে বা এয়ারটাইট পাউচে সিল করা হয় যেন সতেজতা ও স্বাদ অটুট থাকে।',
    descEn:
      'Grains, seeds, honey, and oils are sealed in food-grade jars or airtight pouches to preserve freshness and flavor.',
  },
  {
    icon: Award,
    titleBn: 'সঠিক নেট ওজনের নিশ্চয়তা',
    titleEn: 'Accurate Net Weight',
    descBn:
      'প্যাকেজিংয়ের প্রতিটি ধাপে ওজন যাচাই করা হয়—আপনি যা অর্ডার করছেন, ঠিক সেই পরিমাণ পণ্যই হাতে পাবেন।',
    descEn:
      'We check weights during packaging so you receive exactly the quantity you ordered.',
  },
  {
    icon: CheckCircle2,
    titleBn: 'স্বচ্ছ ও নির্ভুল পণ্য তথ্য',
    titleEn: 'Clear, Accurate Product Information',
    descBn:
      'কোনো অতিরঞ্জিত দাবি নয়—প্রতিটি পণ্যের আসল উপাদান, পরিমাণ ও সংরক্ষণ নির্দেশিকা পরিষ্কারভাবে জানানো হয়।',
    descEn:
      'No exaggerated claims—product ingredients, quantities, and storage guidance are clearly provided.',
  },
  {
    icon: ShieldAlert,
    titleBn: 'সহজ ও দ্রুত সহায়তা',
    titleEn: 'Simple, Responsive Support',
    descBn:
      'অর্ডার বা পণ্য সংক্রান্ত যেকোনো প্রশ্নে WhatsApp, Messenger কিংবা ফোনে সরাসরি আমাদের টিমের সাথে কথা বলতে পারবেন।',
    descEn:
      'Contact our team directly by WhatsApp, Messenger, or phone with any questions about your order or products.',
  },
];

export function WhyNutriHarvestSection() {
  const { t } = useLanguage();
  return (
    <section id="why-us" className="scroll-mt-20 bg-background py-12 sm:py-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-wider text-[#65A30D] dark:text-[#A3E635]">
            Quality &amp; Transparency
          </p>
          <h2 className="mt-1 text-3xl font-bold text-[#14532D] dark:text-[#4ADE80] sm:text-4xl">
            {t('কেন NutriHarvest বেছে নেবেন?', 'Why Choose NutriHarvest?')}
          </h2>
          <p className="mt-2 text-base text-muted-foreground">
            {t('মানসম্মত প্রাকৃতিক খাবার, সঠিক ওজন এবং ক্রেতার আস্থাই আমাদের মূল ভিত্তি.', 'Quality natural foods, accurate weights, and customer trust are our foundation.')}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {QUALITY_COMMITMENTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.titleBn}
                className="flex gap-4 rounded-2xl border border-border bg-card p-6 shadow-xs"
              >
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#14532D]/10 text-[#14532D] dark:bg-[#4ADE80]/15 dark:text-[#4ADE80]">
                  <Icon className="h-6 w-6" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-[#14532D] dark:text-foreground">
                    {t(item.titleBn, item.titleEn)}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {t(item.descBn, item.descEn)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
