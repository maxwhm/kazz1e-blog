import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

function stubMatchMedia(options: { dark?: boolean; reducedMotion?: boolean } = {}): void {
  const { dark = false, reducedMotion = false } = options;
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches:
        query === '(prefers-color-scheme: dark)'
          ? dark
          : query === '(prefers-reduced-motion: reduce)'
            ? reducedMotion
            : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
}

async function loadUseTheme() {
  vi.resetModules();
  return import('../composables/useTheme');
}

describe('useTheme', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.className = '';
    vi.unstubAllGlobals();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.className = '';
  });

  it('defaults to light without a stored preference or matchMedia', async () => {
    const { useTheme } = await loadUseTheme();
    const { theme } = useTheme();

    expect(theme.value).toBe('light');
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('prefers the stored theme over the system preference', async () => {
    localStorage.setItem('site-theme', 'dark');
    stubMatchMedia({ dark: false });

    const { useTheme } = await loadUseTheme();

    expect(useTheme().theme.value).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('falls back to prefers-color-scheme when nothing is stored', async () => {
    stubMatchMedia({ dark: true });

    const { useTheme } = await loadUseTheme();

    expect(useTheme().theme.value).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('shares a single theme ref across calls', async () => {
    const { useTheme } = await loadUseTheme();
    const first = useTheme();
    const second = useTheme();

    expect(first.theme).toBe(second.theme);

    first.toggleTheme();

    expect(second.theme.value).toBe('dark');
  });

  it('toggles the theme, persists it and resets the 400ms transition timer', async () => {
    stubMatchMedia();
    const { useTheme } = await loadUseTheme();
    const { theme, toggleTheme } = useTheme();
    const root = document.documentElement;

    vi.useFakeTimers();

    toggleTheme();
    expect(theme.value).toBe('dark');
    expect(root.dataset.theme).toBe('dark');
    expect(localStorage.getItem('site-theme')).toBe('dark');
    expect(root.classList.contains('theme-transition')).toBe(true);

    vi.advanceTimersByTime(300);
    toggleTheme();
    expect(theme.value).toBe('light');
    expect(root.dataset.theme).toBe('light');
    expect(localStorage.getItem('site-theme')).toBe('light');

    vi.advanceTimersByTime(399);
    expect(root.classList.contains('theme-transition')).toBe(true);

    vi.advanceTimersByTime(1);
    expect(root.classList.contains('theme-transition')).toBe(false);
  });

  it('skips the transition class when reduced motion is preferred', async () => {
    stubMatchMedia({ reducedMotion: true });
    const { useTheme } = await loadUseTheme();
    const { theme, toggleTheme } = useTheme();
    const root = document.documentElement;

    vi.useFakeTimers();

    toggleTheme();
    expect(theme.value).toBe('dark');
    expect(root.dataset.theme).toBe('dark');
    expect(localStorage.getItem('site-theme')).toBe('dark');
    expect(root.classList.contains('theme-transition')).toBe(false);

    vi.advanceTimersByTime(500);
    expect(root.classList.contains('theme-transition')).toBe(false);
  });
});
