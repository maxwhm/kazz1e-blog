import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

function stubMatchMedia(options: { reducedMotion?: boolean } = {}): void {
  const { reducedMotion = false } = options;
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)' ? reducedMotion : false,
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

async function loadUseLanguage() {
  vi.resetModules();
  return import('../composables/useLanguage');
}

describe('useLanguage', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.lang = '';
    document.documentElement.className = '';
    delete (document as unknown as { startViewTransition?: unknown }).startViewTransition;
    vi.unstubAllGlobals();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    localStorage.clear();
    document.documentElement.lang = '';
    document.documentElement.className = '';
    delete (document as unknown as { startViewTransition?: unknown }).startViewTransition;
  });

  it('defaults to Chinese and formats dates in Chinese', async () => {
    const { useLanguage } = await loadUseLanguage();
    const { lang, t, formatDate } = useLanguage();

    expect(lang.value).toBe('zh');
    expect(document.documentElement.lang).toBe('zh-CN');
    expect(t('home.bio')).toBe('欢迎来到KaZz1e的个人主页');
    expect(t('home.contributions', { count: 17 })).toBe('过去一年共 17 次贡献');
    expect(formatDate('2026-12-15')).toBe('2026年12月15日');
  });

  it('restores a stored English preference and formats English dates', async () => {
    localStorage.setItem('site-lang', 'en');

    const { useLanguage } = await loadUseLanguage();
    const { lang, t, formatDate } = useLanguage();

    expect(lang.value).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(t('nav.home')).toBe('Home');
    expect(t('home.contributions', { count: 17 })).toBe('17 contributions in the past year');
    expect(t('blog.empty')).toBe('No matching posts found');
    expect(formatDate('2026-12-15')).toBe('Dec 15, 2026');
  });

  it('cross-fades with native View Transitions and locks while switching', async () => {
    stubMatchMedia({ reducedMotion: false });
    const startViewTransition = vi.fn((cb: () => void | Promise<void>) => {
      const p = Promise.resolve().then(cb);
      return { finished: p.then(() => undefined) };
    });
    const doc = document as unknown as {
      startViewTransition?: (cb: () => void | Promise<void>) => { finished: Promise<unknown> };
    };
    doc.startViewTransition = startViewTransition;

    const { useLanguage } = await loadUseLanguage();
    const { lang, toggleLanguage, t } = useLanguage();
    const root = document.documentElement;

    toggleLanguage();
    expect(startViewTransition).toHaveBeenCalledTimes(1);
    expect(root.classList.contains('lang-fading')).toBe(false);
    expect(root.classList.contains('lang-entering')).toBe(false);

    // Re-entrant calls are ignored while the transition is in flight.
    toggleLanguage();
    expect(startViewTransition).toHaveBeenCalledTimes(1);

    await vi.waitFor(() => {
      expect(lang.value).toBe('en');
    });
    expect(t('home.bio')).toBe("Welcome to KaZz1e's homepage");
    expect(localStorage.getItem('site-lang')).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(root.classList.contains('lang-fading')).toBe(false);
    expect(root.classList.contains('lang-entering')).toBe(false);

    // Let the transition's finished promise settle and unlock.
    await new Promise((resolve) => setTimeout(resolve, 0));

    toggleLanguage();
    expect(startViewTransition).toHaveBeenCalledTimes(2);

    await vi.waitFor(() => {
      expect(lang.value).toBe('zh');
    });
    expect(document.documentElement.lang).toBe('zh-CN');
    expect(localStorage.getItem('site-lang')).toBe('zh');

    delete doc.startViewTransition;
  });

  it('switches immediately with an entering class when View Transitions are unavailable', async () => {
    stubMatchMedia({ reducedMotion: false });
    const doc = document as unknown as { startViewTransition?: unknown };
    delete doc.startViewTransition;

    const { useLanguage } = await loadUseLanguage();
    const { lang, toggleLanguage, t } = useLanguage();
    const root = document.documentElement;

    vi.useFakeTimers();

    toggleLanguage();
    expect(lang.value).toBe('en');
    expect(t('home.bio')).toBe("Welcome to KaZz1e's homepage");
    expect(document.documentElement.lang).toBe('en');
    expect(localStorage.getItem('site-lang')).toBe('en');
    expect(root.classList.contains('lang-entering')).toBe(true);
    expect(root.classList.contains('lang-fading')).toBe(false);

    // Re-entrant calls are ignored while the entering animation runs.
    toggleLanguage();
    expect(lang.value).toBe('en');

    vi.advanceTimersByTime(399);
    expect(root.classList.contains('lang-entering')).toBe(true);

    vi.advanceTimersByTime(1);
    expect(root.classList.contains('lang-entering')).toBe(false);

    // The lock is released and the next toggle switches back.
    toggleLanguage();
    expect(lang.value).toBe('zh');
    expect(root.classList.contains('lang-entering')).toBe(true);
    expect(root.classList.contains('lang-fading')).toBe(false);
  });

  it('switches synchronously when reduced motion is preferred', async () => {
    stubMatchMedia({ reducedMotion: true });
    const { useLanguage } = await loadUseLanguage();
    const { lang, toggleLanguage, t, formatDate } = useLanguage();

    toggleLanguage();

    expect(lang.value).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(localStorage.getItem('site-lang')).toBe('en');
    expect(document.documentElement.classList.contains('lang-fading')).toBe(false);
    expect(document.documentElement.classList.contains('lang-entering')).toBe(false);
    expect(t('notFound.title')).toBe('Page not found');
    expect(formatDate('2026-12-15')).toBe('Dec 15, 2026');

    toggleLanguage();
    expect(lang.value).toBe('zh');
    expect(document.documentElement.lang).toBe('zh-CN');
    expect(localStorage.getItem('site-lang')).toBe('zh');
    expect(document.documentElement.classList.contains('lang-entering')).toBe(false);
  });

  it('handles environments without matchMedia safely', async () => {
    const { useLanguage } = await loadUseLanguage();
    const { lang, toggleLanguage } = useLanguage();
    const root = document.documentElement;

    vi.useFakeTimers();

    toggleLanguage();
    expect(lang.value).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(localStorage.getItem('site-lang')).toBe('en');
    expect(root.classList.contains('lang-entering')).toBe(true);
    expect(root.classList.contains('lang-fading')).toBe(false);

    vi.advanceTimersByTime(400);
    expect(root.classList.contains('lang-entering')).toBe(false);
  });

  it('shares one language state across calls', async () => {
    const { useLanguage } = await loadUseLanguage();
    const first = useLanguage();
    const second = useLanguage();

    expect(first.lang).toBe(second.lang);
    expect(first.t).toBe(second.t);
  });
});
