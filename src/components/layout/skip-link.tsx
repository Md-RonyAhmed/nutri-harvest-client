'use client';

import { useLanguage } from '@/context/language-context';

export function SkipLink() {
  const { t } = useLanguage();

  return (
    <a
      href="#main-content"
      className="sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:not-sr-only focus:rounded-lg focus:bg-background focus:px-4 focus:py-3 focus:font-semibold focus:text-foreground focus:shadow-lg focus:outline-2 focus:outline-[#14532D]"
    >
      {t('মূল কনটেন্টে যান', 'Skip to main content')}
    </a>
  );
}
