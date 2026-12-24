'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useLanguage } from '@/context/language-context';

export type ThemePreference = 'light' | 'dark' | 'system';

const THEME_KEY = 'nutriharvest_theme';
const themeListeners = new Set<() => void>();

function readThemeSnapshot(): ThemePreference {
  if (typeof window === 'undefined') return 'system';
  try {
    const val = window.localStorage.getItem(THEME_KEY);
    if (val === 'light' || val === 'dark' || val === 'system') return val;
    return 'system';
  } catch {
    return 'system';
  }
}

function getServerSnapshot(): ThemePreference {
  return 'system';
}

function readIsDarkSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  const pref = readThemeSnapshot();
  if (pref === 'dark') return true;
  if (pref === 'light') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function getIsDarkServerSnapshot(): boolean {
  return false;
}

function subscribeTheme(listener: () => void): () => void {
  themeListeners.add(listener);
  if (typeof window === 'undefined') {
    return () => {
      themeListeners.delete(listener);
    };
  }

  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const onMediaChange = () => {
    if (readThemeSnapshot() === 'system') {
      resolveAndApply('system');
      listener();
    }
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_KEY) {
      resolveAndApply(readThemeSnapshot());
      listener();
    }
  };

  mq.addEventListener('change', onMediaChange);
  window.addEventListener('storage', onStorage);
  return () => {
    themeListeners.delete(listener);
    mq.removeEventListener('change', onMediaChange);
    window.removeEventListener('storage', onStorage);
  };
}

function resolveAndApply(pref: ThemePreference) {
  if (typeof window === 'undefined') return;
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = pref === 'dark' || (pref === 'system' && prefersDark);
  document.documentElement.classList.toggle('dark', isDark);
}

function setThemePreference(next: ThemePreference) {
  try {
    window.localStorage.setItem(THEME_KEY, next);
  } catch {
    // Ignore storage errors
  }
  resolveAndApply(next);
  themeListeners.forEach((listener) => listener());
}

export function ThemeToggle() {
  const { t } = useLanguage();
  const pref = useSyncExternalStore(subscribeTheme, readThemeSnapshot, getServerSnapshot);
  const isDark = useSyncExternalStore(subscribeTheme, readIsDarkSnapshot, getIsDarkServerSnapshot);

  useEffect(() => {
    resolveAndApply(pref);
  }, [pref]);

  const toggleTheme = () => {
    setThemePreference(isDark ? 'light' : 'dark');
  };

  const label = isDark
    ? t('ডার্ক মোড চালু আছে — লাইট মোডে যান', 'Dark mode is on — switch to light mode')
    : t('লাইট মোড চালু আছে — ডার্ক মোডে যান', 'Light mode is on — switch to dark mode');

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-secondary cursor-pointer max-[380px]:h-8 max-[380px]:w-8"
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-[#FBBF24]" />
      ) : (
        <Moon className="h-4 w-4 text-[#14532D]" />
      )}
    </button>
  );
}
