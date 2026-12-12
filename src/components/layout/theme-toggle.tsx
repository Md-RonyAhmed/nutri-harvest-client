'use client';

import { useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';

const THEME_KEY = 'nutriharvest_theme';
const themeListeners = new Set<() => void>();

function readThemeSnapshot(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  try {
    return window.localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function getServerSnapshot(): 'light' | 'dark' {
  return 'light';
}

function subscribeTheme(listener: () => void): () => void {
  themeListeners.add(listener);
  return () => {
    themeListeners.delete(listener);
  };
}

function applyTheme(next: 'light' | 'dark') {
  try {
    window.localStorage.setItem(THEME_KEY, next);
  } catch {
    // Ignore storage errors
  }
  document.documentElement.classList.toggle('dark', next === 'dark');
  themeListeners.forEach((listener) => listener());
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeTheme, readThemeSnapshot, getServerSnapshot);

  const toggle = () => {
    applyTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-secondary cursor-pointer"
    >
      {theme === 'dark' ? (
        <Sun className="h-4 w-4 text-[#D99A00]" />
      ) : (
        <Moon className="h-4 w-4 text-[#14532D]" />
      )}
    </button>
  );
}
