'use client';

import { useLanguage } from '@/context/language-context';

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();
  const banglaLabel = language === 'bn' ? 'বাংলা' : 'BN';

  return (
    <div
      role="group"
      aria-label="Choose language"
      className="inline-flex h-9 shrink-0 items-center gap-0.5 rounded-xl border border-border bg-secondary/70 p-0.5 shadow-inner max-[380px]:h-8"
    >
      <button
        type="button"
        onClick={() => setLanguage('bn')}
        aria-pressed={language === 'bn'}
        title="Bangla"
        className={`inline-flex h-8 items-center justify-center rounded-[9px] px-2 text-xs font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring max-[380px]:h-7 max-[380px]:px-1.5 ${
          language === 'bn'
            ? 'bg-[#14532D] text-white shadow-sm dark:bg-[#22C55E] dark:text-[#0B140F]'
            : 'text-muted-foreground hover:bg-background/80 hover:text-foreground'
        }`}
      >
        {banglaLabel}
      </button>
      <button
        type="button"
        onClick={() => setLanguage('en')}
        aria-pressed={language === 'en'}
        title="English"
        className={`inline-flex h-8 items-center justify-center rounded-[9px] px-2 text-xs font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring max-[380px]:h-7 max-[380px]:px-1.5 ${
          language === 'en'
            ? 'bg-[#14532D] text-white shadow-sm dark:bg-[#22C55E] dark:text-[#0B140F]'
            : 'text-muted-foreground hover:bg-background/80 hover:text-foreground'
        }`}
      >
        EN
      </button>
    </div>
  );
}
