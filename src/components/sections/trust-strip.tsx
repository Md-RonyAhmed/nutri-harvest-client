'use client';

import { HeartHandshake, Leaf, Scale, ShieldCheck } from 'lucide-react';
import { useLanguage } from '@/context/language-context';

const PILLARS = [
  {
    icon: Leaf,
    titleEn: '100% Natural',
    titleBn: 'প্রাকৃতিক ও বাছাইকৃত',
    descBn: 'অপ্রয়োজনীয় কেমিক্যাল বা কৃত্রিম রঙ ছাড়াই সংগ্রহকৃত খাদ্যপণ্য।',
    descEn: 'Carefully selected foods without unnecessary chemicals or artificial colors.',
  },
  {
    icon: HeartHandshake,
    titleEn: 'Healthy Choice',
    titleBn: 'পরিবারের সুস্থ পছন্দ',
    descBn: 'প্রতিদিনের নাস্তা ও রান্নার জন্য পুষ্টিকর শস্য, বীজ, মধু ও তেল।',
    descEn: 'Nutritious grains, seeds, honey, and oils for everyday snacks and cooking.',
  },
  {
    icon: ShieldCheck,
    titleEn: 'Trusted Quality',
    titleBn: 'নির্ভরযোগ্য মান',
    descBn: 'হাইজেনিক ও এয়ারটাইট ফুড-গ্রেড প্যাকেজিংয়ে সুরক্ষিত ডেলিভারি।',
    descEn: 'Safe delivery in hygienic, airtight, food-grade packaging.',
  },
  {
    icon: Scale,
    titleEn: 'Accurate Weight',
    titleBn: 'সঠিক নেট ওজন',
    descBn: 'প্যাকেটের গায়ে উল্লিখিত সঠিক নেট ওজন ও স্বচ্ছ তথ্যের নিশ্চয়তা।',
    descEn: 'Accurate net weights and transparent product information.',
  },
];

export function TrustStrip() {
  const { language, t } = useLanguage();
  return (
    <section aria-label={t('ব্র্যান্ডের প্রতিশ্রুতি', 'Brand Trust Pillars')} className="border-b border-border bg-card py-8">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.titleEn}
              className="flex flex-col gap-2 rounded-xl border border-border bg-background/80 p-4"
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#14532D]/10 text-[#14532D] dark:bg-[#4ADE80]/15 dark:text-[#4ADE80]">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  {language === 'bn' && (
                    <p className="text-xs font-bold uppercase tracking-wide text-[#65A30D] dark:text-[#A3E635]">
                      {pillar.titleEn}
                    </p>
                  )}
                  <p className="text-base font-bold text-[#14532D] dark:text-foreground">
                    {language === 'bn' ? pillar.titleBn : pillar.titleEn}
                  </p>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {language === 'bn' ? pillar.descBn : pillar.descEn}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
