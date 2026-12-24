'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowUp } from 'lucide-react';
import { useLanguage } from '@/context/language-context';

export function ScrollManager() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const [showButton, setShowButton] = useState(false);

  // Automatically scroll to the top of the page on route navigation
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  // Show floating scroll-to-top button when scrolled down
  useEffect(() => {
    const onScroll = () => {
      setShowButton(window.scrollY > 300);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!showButton) return null;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label={t('উপরে ফিরে যান', 'Back to top')}
      title="Back to top"
      className="fixed right-4 bottom-24 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-[#14532D] text-white shadow-lg transition-all hover:bg-[#166534] active:scale-95 dark:bg-[#22C55E] dark:text-[#0B140F] dark:hover:bg-[#4ADE80] md:right-6 md:bottom-6 cursor-pointer"
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}
