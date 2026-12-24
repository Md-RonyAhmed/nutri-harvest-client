'use client';

import { Banknote, Gift, MapPin, Truck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/context/language-context';

export function DeliveryInfoSection() {
  const { t } = useLanguage();
  return (
    <section
      id="delivery"
      className="scroll-mt-20 border-y border-border bg-card py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-wider text-[#65A30D] dark:text-[#A3E635]">
              Nationwide Free Delivery
            </p>
            <h2 className="mt-1 text-3xl font-bold text-[#14532D] dark:text-[#4ADE80] sm:text-4xl">
              {t('সারা বাংলাদেশে ফ্রি হোম ডেলিভারি', 'Free Home Delivery Across Bangladesh')}
            </h2>
            <p className="mt-2 text-base text-muted-foreground">
              {t('ঢাকা সিটিসহ বাংলাদেশের ৬৪ জেলায় কোনো অতিরিক্ত ডেলিভারি চার্জ ছাড়াই সুরক্ষিত প্যাকেজিংয়ে পণ্য পৌঁছে দেওয়া হয়।', 'We deliver securely packaged products to all 64 districts, including Dhaka city, with no extra delivery charge.')}
            </p>
          </div>

          <Badge className="w-fit border border-[#D99A00]/40 bg-[#D99A00]/15 px-3.5 py-1.5 text-sm font-bold text-[#9A6B00] dark:text-[#FBBF24]">
            {t('সারা বাংলাদেশে ফ্রি ডেলিভারি', 'Free Delivery Nationwide')}
          </Badge>
        </div>

        <div className="mb-6 rounded-2xl border-2 border-[#65A30D]/40 bg-background p-5">
          <div className="flex items-start gap-3">
            <Gift className="mt-0.5 h-6 w-6 shrink-0 text-[#D99A00]" />
            <div>
              <h3 className="text-lg font-bold text-[#14532D] dark:text-foreground">
                {t('সারা বাংলাদেশে সম্পূর্ণ ফ্রি ডেলিভারি!', 'Completely Free Delivery Nationwide!')}
              </h3>
              <p className="mt-1 text-base leading-relaxed text-muted-foreground">
                {t('বর্তমানে NutriHarvest-এর সকল কম্বো প্যাক ও নিয়মিত পণ্যে ঢাকা ও ঢাকার বাইরে ৬৪ জেলায় সম্পূর্ণ ফ্রি হোম ডেলিভারি সুবিধা দেওয়া হচ্ছে।', 'All NutriHarvest combo packs and regular products currently qualify for free home delivery in Dhaka and all 64 districts.')}
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-border bg-background p-5">
            <MapPin className="h-6 w-6 text-[#14532D] dark:text-[#4ADE80]" />
            <h3 className="mt-3 text-lg font-bold text-[#14532D] dark:text-foreground">
              {t('ঢাকা সিটি ডেলিভারি', 'Dhaka City Delivery')}
            </h3>
            <p className="mt-1 text-base text-muted-foreground">
              {t('ঢাকার ভেতরে দ্রুত সরাসরি হোম ডেলিভারি সুবিধা।', 'Fast, direct home delivery within Dhaka.')}
            </p>
            <p className="mt-3 text-sm font-semibold text-[#166534] dark:text-[#86EFAC]">
              {t('ডেলিভারি চার্জ: সম্পূর্ণ ফ্রি (৳০)', 'Delivery Charge: Completely Free (৳0)')}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-background p-5">
            <Truck className="h-6 w-6 text-[#14532D] dark:text-[#4ADE80]" />
            <h3 className="mt-3 text-lg font-bold text-[#14532D] dark:text-foreground">
              {t('সারাদেশে (৬৪ জেলা)', 'Nationwide (64 Districts)')}
            </h3>
            <p className="mt-1 text-base text-muted-foreground">
              {t('দেশের যেকোনো জেলা ও উপজেলায় বিশ্বস্ত কুরিয়ারের মাধ্যমে হোম ডেলিভারি।', 'Home delivery through trusted couriers to districts and sub-districts nationwide.')}
            </p>
            <p className="mt-3 text-sm font-semibold text-[#166534] dark:text-[#86EFAC]">
              {t('ডেলিভারি চার্জ: সম্পূর্ণ ফ্রি (৳০)', 'Delivery Charge: Completely Free (৳0)')}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-background p-5">
            <Banknote className="h-6 w-6 text-[#14532D] dark:text-[#4ADE80]" />
            <h3 className="mt-3 text-lg font-bold text-[#14532D] dark:text-foreground">
              {t('ক্যাশ অন ডেলিভারি (COD)', 'Cash on Delivery (COD)')}
            </h3>
            <p className="mt-1 text-base text-muted-foreground">
              {t('পণ্য হাতে পেয়ে যাচাই করে মূল্য পরিশোধের সুবিধা।', 'Inspect your products and pay after receiving them.')}
            </p>
            <p className="mt-3 text-sm font-semibold text-[#166534] dark:text-[#86EFAC]">
              {t('আগে থেকে কোনো পেমেন্ট প্রয়োজন নেই', 'No advance payment required')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
