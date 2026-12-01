/**
 * Theme Store & Hook — Shared Dark/Light Mode with Backend Persistence
 */

import { useEffect } from 'react';
import { create } from 'zustand';
import { authApi } from '@/services/auth.service';
import { useAuthStore } from '@/store/authStore';

export type Theme = 'dark' | 'light';

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'dark';
  const stored = localStorage.getItem('theme') as Theme | null;
  if (stored === 'dark' || stored === 'light') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyThemeToDom(theme: Theme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.remove('dark', 'light');
  root.classList.add(theme);
  localStorage.setItem('theme', theme);
}

interface ThemeState {
  theme: Theme;
  setTheme: (theme: Theme, persistRemote?: boolean) => void;
  toggleTheme: () => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: getInitialTheme(),
  setTheme: (theme, persistRemote = true) => {
    applyThemeToDom(theme);
    set({ theme });

    if (persistRemote && useAuthStore.getState().isAuthenticated) {
      useAuthStore.getState().updateUser({ theme });
      authApi.updateProfile({ theme }).catch(() => {
        // Keep local preference even if network fails
      });
    }
  },
  toggleTheme: () => {
    const next: Theme = get().theme === 'dark' ? 'light' : 'dark';
    get().setTheme(next, true);
  },
}));

export function useTheme() {
  const { theme, setTheme, toggleTheme } = useThemeStore();

  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme]);

  return { theme, setTheme, toggleTheme, isDark: theme === 'dark' };
}
