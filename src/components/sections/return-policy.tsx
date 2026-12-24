'use client';

import { CheckCircle2, RefreshCw, ShieldCheck } from 'lucide-react';
import { useLanguage } from '@/context/language-context';

const POLICY_POINTS = [
  {
    titleBn: 'পণ্য দেখে বুঝে নেওয়ার সুবিধা',
    titleEn: 'Inspect Products Before Accepting',
    descBn:
      'ডেলিভারিম্যানের উপস্থিতিতে প্যাকেট খুলে পণ্যের ধরন, সিল এবং ওজন যাচাই করে নিতে পারবেন।',
    descEn:
      'You may open the package in front of the delivery person to check the product, seal, and weight.',
  },
  {
    titleBn: 'তাৎক্ষণিক রিটার্ন ও রিপ্লেসমেন্ট',
    titleEn: 'Quick Returns & Replacements',
    descBn:
      'ভুল পণ্য, ভাঙা/ক্ষতিগ্রস্ত জার বা ওজনে কোনো অমিল থাকলে ডেলিভারিম্যানের সামনেই আমাদের জানালে কোনো অতিরিক্ত চার্জ ছাড়াই রিটার্ন বা রিপ্লেসমেন্ট করা হবে।',
    descEn:
      'If an item is incorrect, damaged, or has a weight discrepancy, tell us in front of the delivery person for a return or replacement at no extra charge.',
  },
  {
    titleBn: 'সহজ রিফান্ড নিশ্চয়তা',
    titleEn: 'Simple Refund Assurance',
    descBn:
      'অর্ডারকৃত পণ্য সরবরাহে কোনো সমস্যা হলে বা রিটার্ন অনুমোদিত হলে অগ্রিম পেমেন্ট (যদি থাকে) দ্রুত রিফান্ড করা হবে।',
    descEn:
      'If there is a problem with your order or a return is approved, any advance payment will be refunded promptly.',
  },
];

export function ReturnPolicySection() {
  const { t } = useLanguage();
  return (
    <section id="return-policy" className="scroll-mt-20 bg-background py-12 sm:py-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-wider text-[#65A30D] dark:text-[#A3E635]">
            Return &amp; Refund Policy
          </p>
          <h2 className="mt-1 text-3xl font-bold text-[#14532D] dark:text-[#4ADE80] sm:text-4xl">
            {t('সহজ রিটার্ন ও রিফান্ড পলিসি', 'Easy Returns & Refunds')}
          </h2>
          <p className="mt-2 text-base text-muted-foreground">
            {t('ক্রেতার শতভাগ আস্থা নিশ্চিত করতে আমাদের রয়েছে স্বচ্ছ রিটার্ন ও রিফান্ড নীতিমালা।', 'Our transparent return and refund policy is designed to earn your confidence.')}
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {POLICY_POINTS.map((point) => (
            <div
              key={point.titleEn}
              className="rounded-2xl border border-border bg-card p-6 shadow-xs"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#14532D]/10 text-[#14532D] dark:bg-[#4ADE80]/15 dark:text-[#4ADE80]">
                <RefreshCw className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-[#14532D] dark:text-foreground">
                {t(point.titleBn, point.titleEn)}
              </h3>
              <p className="mt-2 text-base leading-relaxed text-muted-foreground">
                {t(point.descBn, point.descEn)}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-[#65A30D]/30 bg-card px-5 py-4 text-sm text-foreground">
          <ShieldCheck className="h-5 w-5 shrink-0 text-[#65A30D]" />
          <span>
            <strong>{t('শর্তাবলি:', 'Terms:')}</strong> {t('রিটার্ন বা এক্সচেঞ্জের জন্য পণ্যটি অক্ষত ও মূল প্যাকেজিংয়ে থাকতে হবে এবং পণ্য গ্রহণের ২৪ ঘণ্টার মধ্যে আমাদের WhatsApp বা ফোনে জানাতে হবে.', 'Products must be unused and in their original packaging. Contact us by WhatsApp or phone within 24 hours of receiving your order.')}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#14532D] dark:text-[#4ADE80]">
            <CheckCircle2 className="h-4 w-4 text-[#65A30D]" />
            {t('ক্রেতাবান্ধব সহায়তা', 'Customer-Friendly Support')}
          </span>
        </div>
      </div>
    </section>
  );
}
