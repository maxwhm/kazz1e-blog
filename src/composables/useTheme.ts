import { ref, type Ref } from 'vue';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'site-theme';
const TRANSITION_CLASS = 'theme-transition';
const TRANSITION_DURATION = 400;

function readStoredTheme(): Theme | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
  } catch {
    // localStorage may be unavailable (private mode, SSR, etc.)
  }
  return null;
}

function prefersDarkScheme(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function getInitialTheme(): Theme {
  return readStoredTheme() ?? (prefersDarkScheme() ? 'dark' : 'light');
}

const theme: Ref<Theme> = ref<Theme>(getInitialTheme());

let transitionTimer: number | null = null;

function syncDocumentTheme(value: Theme): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = value;
  }
}

function playThemeTransition(): void {
  if (
    prefersReducedMotion() ||
    typeof document === 'undefined' ||
    typeof window === 'undefined'
  ) {
    return;
  }

  const root = document.documentElement;
  root.classList.add(TRANSITION_CLASS);

  if (transitionTimer !== null) {
    window.clearTimeout(transitionTimer);
  }
  transitionTimer = window.setTimeout(() => {
    root.classList.remove(TRANSITION_CLASS);
    transitionTimer = null;
  }, TRANSITION_DURATION);
}

function toggleTheme(): void {
  const next: Theme = theme.value === 'dark' ? 'light' : 'dark';
  theme.value = next;
  syncDocumentTheme(next);

  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // ignore storage errors
  }

  playThemeTransition();
}

syncDocumentTheme(theme.value);

export function useTheme(): { theme: Ref<Theme>; toggleTheme: () => void } {
  return { theme, toggleTheme };
}
