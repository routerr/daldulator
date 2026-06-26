import { useCallback, useEffect, useState } from 'react';

export type Theme = 'mocha' | 'latte';

const STORAGE_KEY = 'daldulator.theme';

/** Read the persisted theme, defaulting to Catppuccin Mocha (dark). */
function loadTheme(): Theme {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value === 'latte' || value === 'mocha') return value;
  } catch {
    /* Storage unavailable: fall back to default. */
  }
  return 'mocha';
}

export interface UseTheme {
  theme: Theme;
  toggle: () => void;
}

/** Manage the active theme: applies `data-theme` to <html> and persists it. */
export function useTheme(): UseTheme {
  const [theme, setTheme] = useState<Theme>(loadTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    // Set color-scheme inline so the browser renders the correct light/dark
    // surfaces and does not auto-darken the light theme.
    root.style.colorScheme = theme === 'latte' ? 'light' : 'dark';
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* Ignore persistence failures. */
    }
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme((current) => (current === 'mocha' ? 'latte' : 'mocha'));
  }, []);

  return { theme, toggle };
}
