import { nextTick, ref, type Ref } from 'vue';
import { en, zh, type TranslationKey } from '../core/i18n';

export type Lang = 'zh' | 'en';
export type TranslationParams = Record<string, string | number>;

const STORAGE_KEY = 'site-lang';
const ENTER_CLASS = 'lang-entering';
const ENTER_MS = 400;

type ViewTransitionLike = { finished: Promise<unknown> };
type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void | Promise<void>) => ViewTransitionLike;
};

function readStoredLang(): Lang {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'zh' || stored === 'en') {
      return stored;
    }
  } catch {
    // localStorage may be unavailable (private mode, SSR, etc.)
  }
  return 'zh';
}

function syncDocumentLang(value: Lang): void {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = value === 'zh' ? 'zh-CN' : 'en';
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

const lang: Ref<Lang> = ref<Lang>(readStoredLang());
let switching = false;

syncDocumentLang(lang.value);

function applyLang(next: Lang): void {
  lang.value = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // ignore storage errors
  }
  syncDocumentLang(next);
}

function toggleLanguage(): void {
  if (switching) {
    return;
  }

  const next: Lang = lang.value === 'zh' ? 'en' : 'zh';
  if (
    typeof document === 'undefined' ||
    typeof window === 'undefined' ||
    prefersReducedMotion()
  ) {
    applyLang(next);
    return;
  }

  switching = true;
  const doc = document as DocumentWithViewTransition;
  const root = document.documentElement;

  if (typeof doc.startViewTransition === 'function') {
    try {
      const transition = doc.startViewTransition(async () => {
        applyLang(next);
        await nextTick();
      });
      void transition.finished
        .catch(() => undefined)
        .finally(() => {
          switching = false;
        });
    } catch {
      switching = false;
      applyLang(next);
    }
    return;
  }

  applyLang(next);
  root.classList.remove(ENTER_CLASS);
  // Force reflow so back-to-back toggles restart the entering animation.
  void root.offsetWidth;
  root.classList.add(ENTER_CLASS);
  window.setTimeout(() => {
    root.classList.remove(ENTER_CLASS);
    switching = false;
  }, ENTER_MS);
}

function t(key: TranslationKey, params?: TranslationParams): string {
  const dict: Record<TranslationKey, string> = lang.value === 'zh' ? zh : en;
  let text: string = dict[key];
  if (params) {
    for (const [name, value] of Object.entries(params)) {
      text = text.replaceAll(`{${name}}`, String(value));
    }
  }
  return text;
}

function formatDate(iso: string): string {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(iso)
    ? new Date(`${iso}T00:00:00Z`)
    : new Date(iso);

  if (lang.value === 'zh') {
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    });
  }

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function useLanguage(): {
  lang: Ref<Lang>;
  toggleLanguage: () => void;
  t: (key: TranslationKey, params?: TranslationParams) => string;
  formatDate: (iso: string) => string;
} {
  return { lang, toggleLanguage, t, formatDate };
}
