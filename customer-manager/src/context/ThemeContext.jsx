import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

const THEME_KEY = 'theme-mode-v1';
const ThemeContext = createContext(null);

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Bỏ qua nếu trình duyệt chặn storage
  }
  return 'light';
}

function applyThemeToDom(mode) {
  const root = document.documentElement;
  root.dataset.theme = mode;
  root.style.colorScheme = mode;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', mode === 'dark' ? '#0e1116' : '#f2f3f5');
  }
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const initial = getInitialTheme();
    applyThemeToDom(initial);
    return initial;
  });

  useEffect(() => {
    applyThemeToDom(theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Bỏ qua
    }
  }, [theme]);

  const toggleTheme = useCallback((event) => {
    const next = theme === 'dark' ? 'light' : 'dark';
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let x = typeof window !== 'undefined' ? window.innerWidth - 64 : 0;
    let y = 32;
    if (event?.currentTarget?.getBoundingClientRect) {
      const rect = event.currentTarget.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;
    } else if (typeof event?.clientX === 'number' && typeof event?.clientY === 'number') {
      x = event.clientX;
      y = event.clientY;
    }

    const endRadius = Math.hypot(
      Math.max(x, (typeof window !== 'undefined' ? window.innerWidth : 1200) - x),
      Math.max(y, (typeof window !== 'undefined' ? window.innerHeight : 800) - y)
    );

    const root = document.documentElement;
    root.style.setProperty('--theme-x', `${Math.round(x)}px`);
    root.style.setProperty('--theme-y', `${Math.round(y)}px`);
    root.style.setProperty('--theme-r', `${Math.ceil(endRadius)}px`);

    if (!reduced && typeof document !== 'undefined' && typeof document.startViewTransition === 'function') {
      root.classList.add('theme-vt-active');
      const transition = document.startViewTransition(() => {
        flushSync(() => {
          setTheme(next);
          applyThemeToDom(next);
        });
      });
      transition.finished.finally(() => {
        root.classList.remove('theme-vt-active');
      });
      return;
    }

    if (!reduced) {
      root.classList.add('theme-transitioning');
      window.setTimeout(() => root.classList.remove('theme-transitioning'), 420);
    }
    setTheme(next);
    applyThemeToDom(next);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, isDark: theme === 'dark', toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme phải nằm trong <ThemeProvider>');
  return ctx;
}
