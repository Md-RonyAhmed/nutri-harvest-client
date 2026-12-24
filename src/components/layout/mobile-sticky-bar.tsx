'use client';

import { ShoppingBag } from 'lucide-react';
import { ContactChannelButton } from '@/components/layout/contact-actions';
import { useOrder } from '@/context/order-context';
import { useLanguage } from '@/context/language-context';

export function MobileStickyBar() {
  const { totalCount, openDrawer } = useOrder();
  const { t } = useLanguage();

  return (
    <div
      role="region"
      aria-label="Quick Order and Contact Bar"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-2.5 py-2 shadow-[0_-4px_16px_rgba(20,83,45,0.08)] backdrop-blur-sm md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-[repeat(4,minmax(0,1fr))] gap-1.5">
        <button
          type="button"
          onClick={() => openDrawer('mobile_sticky_bar')}
          aria-label={totalCount > 0 ? `${t('কার্ট', 'Cart')}, ${totalCount} ${t('টি পণ্য', 'items')}` : t('কার্ট', 'Cart')}
          className="relative inline-flex min-w-0 items-center justify-center gap-1 rounded-lg bg-[#14532D] px-2 py-2 text-xs font-semibold text-white shadow-sm active:bg-[#166534] cursor-pointer max-[360px]:px-1.5"
        >
          <ShoppingBag className="h-4 w-4 shrink-0" />
          <span className="max-[360px]:hidden">{t('কার্ট', 'Cart')}</span>
          {totalCount > 0 && (
            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D99A00] px-1 text-[10px] font-bold text-[#1F2937]">
              {totalCount}
            </span>
          )}
        </button>

        <ContactChannelButton
          channel="whatsapp"
          location="mobile_sticky_bar"
          label="WhatsApp"
          compact
          className="bg-[#166534]/15 text-[#14532D] hover:bg-[#166534]/25 dark:bg-[#22C55E]/15 dark:text-[#4ADE80]"
        />

        <ContactChannelButton
          channel="messenger"
          location="mobile_sticky_bar"
          label="Messenger"
          compact
          className="bg-secondary text-foreground hover:bg-secondary/80"
        />

        <ContactChannelButton
          channel="call"
          location="mobile_sticky_bar"
          label={t('কল করুন', 'Call')}
          compact
          className="bg-[#D99A00]/20 text-[#9A6B00] hover:bg-[#D99A00]/30 dark:text-[#FBBF24]"
        />
      </div>
    </div>
  );
}
