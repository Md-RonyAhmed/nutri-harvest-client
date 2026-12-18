'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';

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

function subscribeTheme(listener: () => void): () => void {
  themeListeners.add(listener);
  return () => {
    themeListeners.delete(listener);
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
  const pref = useSyncExternalStore(subscribeTheme, readThemeSnapshot, getServerSnapshot);

  useEffect(() => {
    resolveAndApply(pref);
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      if (readThemeSnapshot() === 'system') {
        resolveAndApply('system');
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [pref]);

  const cycleTheme = () => {
    const next: ThemePreference =
      pref === 'light' ? 'dark' : pref === 'dark' ? 'system' : 'light';
    setThemePreference(next);
  };

  const label =
    pref === 'dark'
      ? 'Dark Mode (Switch to System)'
      : pref === 'light'
      ? 'Light Mode (Switch to Dark)'
      : 'System Theme (Switch to Light)';

  return (
    <button
      type="button"
      onClick={cycleTheme}
      aria-label={label}
      title={label}
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-secondary cursor-pointer"
    >
      {pref === 'dark' ? (
        <Moon className="h-4 w-4 text-[#4ADE80]" />
      ) : pref === 'light' ? (
        <Sun className="h-4 w-4 text-[#D99A00]" />
      ) : (
        <Monitor className="h-4 w-4 text-muted-foreground" />
      )}
    </button>
  );
}
