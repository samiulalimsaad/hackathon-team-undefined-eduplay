import { create } from 'zustand'

/**
 * Light/dark theme. Persisted to localStorage under `eduplay-theme`; first load
 * falls back to the OS `prefers-color-scheme`. The active theme is reflected as
 * a `dark` class on <html> (Tailwind `darkMode: 'class'`). The initial class is
 * set by an inline script in index.html to avoid a flash before hydration.
 */
type Theme = 'light' | 'dark'

const STORAGE_KEY = 'eduplay-theme'

function readInitialTheme(): Theme {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === 'light' || stored === 'dark') return stored
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

function applyTheme(theme: Theme) {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  localStorage.setItem(STORAGE_KEY, theme)
}

interface ThemeState {
  theme: Theme
  toggle: () => void
  setTheme: (theme: Theme) => void
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: readInitialTheme(),
  toggle: () => get().setTheme(get().theme === 'dark' ? 'light' : 'dark'),
  setTheme: (theme) => {
    applyTheme(theme)
    set({ theme })
  },
}))

// Keep the DOM class in sync with the store's initial value (e.g. when the
// stored theme differs from what the inline script assumed).
applyTheme(useThemeStore.getState().theme)
