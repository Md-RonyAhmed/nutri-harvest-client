'use client';

import { MessageSquareQuote, ShieldCheck } from 'lucide-react';
import { ContactChannelButton } from '@/components/layout/contact-actions';
import { useLanguage } from '@/context/language-context';

export function ReviewsSection() {
  const { t } = useLanguage();
  return (
    <section aria-label={t('ক্রেতাদের মতামত', 'Customer Reviews')} className="bg-background py-12 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-xs sm:p-8">
          <span className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#65A30D]/15 text-[#14532D] dark:text-[#4ADE80]">
            <MessageSquareQuote className="h-5 w-5" />
          </span>

          <h2 className="mt-3 text-2xl font-bold text-[#14532D] dark:text-[#4ADE80] sm:text-3xl">
            {t('ক্রেতাদের প্রকৃত মতামত ও অভিজ্ঞতা', 'Real Customer Feedback & Experiences')}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-base leading-relaxed text-muted-foreground">
            {t(
              'NutriHarvest কোনো বানানো বা ভুয়া রিভিউ প্রকাশ করে না। আমাদের সম্মানিত ক্রেতাদের যাচাইকৃত মতামত ও অভিজ্ঞতা খুব শীঘ্রই এখানে যুক্ত করা হবে।',
              'NutriHarvest never publishes fabricated or fake reviews. Verified feedback and experiences from our valued customers will be shared here soon.'
            )}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-background px-4 py-1.5 text-sm font-medium text-[#166534] dark:text-[#86EFAC]">
              <ShieldCheck className="h-4 w-4 text-[#65A30D]" />
              {t('১০০% স্বচ্ছতা ও প্রকৃত রিভিউ নীতি', '100% Transparency & Authentic Reviews')}
            </span>
            <ContactChannelButton
              channel="whatsapp"
              location="reviews_feedback"
              label={t('আপনার মতামত শেয়ার করুন', 'Share Your Feedback')}
              compact
              className="border border-border bg-background text-[#14532D] hover:bg-secondary dark:text-[#4ADE80]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
