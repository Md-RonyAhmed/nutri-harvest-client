'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

export type Language = 'bn' | 'en';

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (bangla: string, english: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);
const LANGUAGE_STORAGE_KEY = 'nutriharvest_language';

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('bn');
  const userSelectedLanguage = useRef(false);

  useEffect(() => {
    const storedLanguage = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (
      !userSelectedLanguage.current &&
      (storedLanguage === 'bn' || storedLanguage === 'en')
    ) {
      const frame = window.requestAnimationFrame(() => {
        if (!userSelectedLanguage.current) setLanguage(storedLanguage);
      });
      return () => window.cancelAnimationFrame(frame);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const selectLanguage = useCallback((nextLanguage: Language) => {
    userSelectedLanguage.current = true;
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
    setLanguage(nextLanguage);
  }, []);
  const translate = useCallback(
    (bangla: string, english: string) => (language === 'bn' ? bangla : english),
    [language]
  );

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage: selectLanguage,
        t: translate,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
