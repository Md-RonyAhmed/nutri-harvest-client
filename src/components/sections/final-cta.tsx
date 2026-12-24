'use client';

import { ShoppingBag } from 'lucide-react';
import { ContactChannelButton } from '@/components/layout/contact-actions';
import { Button } from '@/components/ui/button';
import { siteConfig } from '@/config/site';
import { useOrder } from '@/context/order-context';
import { useLanguage } from '@/context/language-context';

export function FinalCtaSection() {
  const { openDrawer } = useOrder();
  const { t } = useLanguage();

  return (
    <section className="bg-background py-12 sm:py-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#14532D] px-6 py-10 text-center text-white shadow-lg sm:px-10 sm:py-12">
          <p className="text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
            {siteConfig.primarySlogan}
          </p>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
            {t('পরিবারের জন্য বিশুদ্ধ খাবার বেছে নিন আজই', 'Choose wholesome food for your family today')}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#FAF8EF]/85">
            {t('নিজেই অর্ডার তালিকা তৈরি করে WhatsApp-এ পাঠান অথবা সরাসরি আমাদের সাথে কথা বলুন।', 'Build your order and send it to us on WhatsApp, or contact us directly.')}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button
              size="lg"
              onClick={() => openDrawer('final_cta')}
              className="h-12 bg-[#D99A00] px-6 text-sm font-bold text-[#1F2937] hover:bg-[#c28900] cursor-pointer"
            >
              <ShoppingBag className="mr-2 h-4 w-4" />
              <span>{t('এখনই অর্ডার করুন', 'Order Now')}</span>
            </Button>

            <ContactChannelButton
              channel="whatsapp"
              location="final_cta"
              label="WhatsApp"
              className="h-12 bg-white text-[#14532D] hover:bg-[#FAF8EF]"
            />

            <ContactChannelButton
              channel="messenger"
              location="final_cta"
              label="Messenger"
              className="h-12 border border-white/30 bg-white/10 text-white hover:bg-white/20"
            />

            <ContactChannelButton
              channel="call"
              location="final_cta"
              label="Call Now"
              className="h-12 border border-white/30 bg-white/10 text-white hover:bg-white/20"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
