<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watchEffect } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { marked } from 'marked';
import { useLanguage } from '../composables/useLanguage';
import { posts, site } from '../content/posts';
import { extractOutline, type OutlineItem } from '../core/markdown';

const route = useRoute();
const { t, formatDate } = useLanguage();

const slug = computed(() => String(route.params.slug ?? ''));
const post = computed(() => posts.find((p) => p.slug === slug.value));

const tocOpen = ref(false);
let savedBodyOverflow: string | null = null;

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

function lockBodyScroll(): void {
  if (savedBodyOverflow === null) {
    savedBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
}

function unlockBodyScroll(): void {
  if (savedBodyOverflow !== null) {
    document.body.style.overflow = savedBodyOverflow;
    savedBodyOverflow = null;
  }
}

function openToc(): void {
  tocOpen.value = true;
  lockBodyScroll();
}

function closeToc(): void {
  tocOpen.value = false;
  unlockBodyScroll();
}

function jumpToHeading(event: MouseEvent, id: string): void {
  event.preventDefault();
  closeToc();
  void nextTick(() => {
    const target = document.getElementById(id);
    if (!target) {
      return;
    }
    if (typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
    }
    window.history.replaceState(null, '', '#' + id);
  });
}

function handleKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && tocOpen.value) {
    closeToc();
  }
}

let desktopQuery: MediaQueryList | null = null;

function handleDesktopChange(event: MediaQueryListEvent): void {
  if (event.matches && tocOpen.value) {
    closeToc();
  }
}

// v-html 仅渲染仓库本地可信的 src/content/posts.ts 中的 Markdown，不引入第三方 HTML。
const rendered = computed(() => {
  const p = post.value;
  if (!p) {
    return { html: '', outline: [] as OutlineItem[] };
  }
  const raw = marked.parse(p.body, { async: false });
  return extractOutline(typeof raw === 'string' ? raw : '');
});

watchEffect(() => {
  document.title = post.value ? `${post.value.title} · ${site.title}` : site.title;
});

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
  if (typeof window.matchMedia === 'function') {
    desktopQuery = window.matchMedia('(min-width: 861px)');
    if (typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', handleDesktopChange);
    } else if (typeof desktopQuery.addListener === 'function') {
      desktopQuery.addListener(handleDesktopChange);
    }
  }
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
  if (desktopQuery) {
    if (typeof desktopQuery.removeEventListener === 'function') {
      desktopQuery.removeEventListener('change', handleDesktopChange);
    } else if (typeof desktopQuery.removeListener === 'function') {
      desktopQuery.removeListener(handleDesktopChange);
    }
    desktopQuery = null;
  }
  closeToc();
  document.title = site.title;
});
</script>

<template>
  <div>
    <div v-if="post" class="post-layout">
      <button
        type="button"
        class="post-toc-tab"
        :aria-label="t('toc.title')"
        :aria-expanded="tocOpen"
        aria-controls="post-toc-sheet"
        @click="openToc"
      >
        {{ t('toc.open') }}
      </button>
      <article class="prose post-article">
        <p class="back">
          <RouterLink to="/blog">← {{ t('post.back') }}</RouterLink>
        </p>
        <h1 class="page-title">{{ post.title }}</h1>
        <p class="post-meta">
          {{ formatDate(post.date) }} · {{ post.readingMinutes }} {{ t('post.minRead') }}
        </p>
        <div class="post-body" v-html="rendered.html"></div>
      </article>
      <aside class="post-toc" :aria-label="t('toc.title')">
        <h2 class="toc-title">{{ t('toc.title') }}</h2>
        <ul v-if="rendered.outline.length > 0" class="toc-list">
          <li
            v-for="item in rendered.outline"
            :key="item.id"
            :class="{ 'toc-level-3': item.level === 3, 'toc-level-4': item.level === 4 }"
          >
            <a :href="'#' + item.id">{{ item.text }}</a>
          </li>
        </ul>
        <p v-else class="toc-empty">{{ t('toc.empty') }}</p>
      </aside>
    </div>

    <div v-else class="prose">
      <h1 class="page-title">{{ t('notFound.title') }}</h1>
      <p><RouterLink to="/">{{ t('notFound.back') }}</RouterLink></p>
    </div>

    <Teleport to="body">
      <Transition name="toc-sheet">
        <div v-if="tocOpen" class="toc-overlay" @click.self="closeToc">
          <div
            id="post-toc-sheet"
            class="toc-sheet"
            role="dialog"
            aria-modal="true"
            :aria-label="t('toc.title')"
          >
            <div class="toc-sheet-head">
              <h2 class="toc-sheet-title">{{ t('toc.title') }}</h2>
              <button
                type="button"
                class="toc-sheet-close"
                :aria-label="t('toc.close')"
                @click="closeToc"
              >
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.6"
                  stroke-linecap="round"
                  aria-hidden="true"
                >
                  <path d="m4 4 8 8M12 4l-8 8" />
                </svg>
              </button>
            </div>
            <div class="toc-sheet-body">
              <ul v-if="rendered.outline.length > 0" class="toc-sheet-list">
                <li
                  v-for="item in rendered.outline"
                  :key="item.id"
                  :class="{
                    'toc-sheet-level-3': item.level === 3,
                    'toc-sheet-level-4': item.level === 4,
                  }"
                >
                  <a :href="'#' + item.id" @click="jumpToHeading($event, item.id)">{{ item.text }}</a>
                </li>
              </ul>
              <p v-else class="toc-sheet-empty">{{ t('toc.empty') }}</p>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.post-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 210px;
  gap: 44px;
  align-items: start;
}

.post-article {
  min-width: 0;
}

.post-toc {
  position: sticky;
  top: 82px;
  max-height: calc(100vh - 110px);
  overflow-y: auto;
  font-size: 13px;
  line-height: 1.6;
}

.toc-title {
  margin: 0 0 10px;
  padding-bottom: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-strong);
  border-bottom: 1px solid var(--border);
}

.toc-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.toc-list a {
  color: var(--muted);
  text-decoration: none;
}

.toc-list a:hover {
  color: var(--accent);
}

.toc-level-3 {
  padding-left: 12px;
}

.toc-level-4 {
  padding-left: 24px;
}

.toc-empty {
  margin: 0;
  color: var(--muted);
}

.post-toc-tab {
  display: none;
}

.toc-overlay {
  position: fixed;
  inset: 0;
  z-index: 120;
  display: flex;
  align-items: flex-end;
  background: rgba(8, 9, 12, 0.45);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
}

.toc-sheet {
  width: 100%;
  height: 50vh;
  max-height: 50vh;
  background: var(--bg-elev);
  border-top: 1px solid var(--border);
  border-radius: 16px 16px 0 0;
  box-shadow: 0 -12px 40px rgba(0, 0, 0, 0.3);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.toc-sheet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 20px;
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}

.toc-sheet-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: var(--text-strong);
}

.toc-sheet-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 999px;
  border: 1px solid var(--border);
  color: var(--muted);
  background: transparent;
}

.toc-sheet-close:hover {
  color: var(--text-strong);
  border-color: var(--accent);
}

.toc-sheet-close svg {
  width: 14px;
  height: 14px;
}

.toc-sheet-body {
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding: 12px 20px calc(20px + env(safe-area-inset-bottom));
}

.toc-sheet-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: 14px;
  line-height: 1.5;
}

.toc-sheet-list a {
  display: block;
  padding: 4px 0;
  color: var(--text);
  text-decoration: none;
  overflow-wrap: anywhere;
}

.toc-sheet-list a:hover,
.toc-sheet-list a:active {
  color: var(--accent);
}

.toc-sheet-level-3 {
  padding-left: 14px;
}

.toc-sheet-level-4 {
  padding-left: 28px;
}

.toc-sheet-empty {
  margin: 0;
  font-size: 14px;
  color: var(--muted);
}

.toc-sheet-enter-active,
.toc-sheet-leave-active {
  transition: opacity 0.2s ease;
}

.toc-sheet-enter-active .toc-sheet,
.toc-sheet-leave-active .toc-sheet {
  transition: transform 0.25s ease;
}

.toc-sheet-enter-from,
.toc-sheet-leave-to {
  opacity: 0;
}

.toc-sheet-enter-from .toc-sheet,
.toc-sheet-leave-to .toc-sheet {
  transform: translateY(100%);
}

@media (min-width: 861px) {
  .toc-overlay {
    display: none;
  }
}

.back {
  margin: 0 0 16px;
  font-size: 14px;
}

.back a {
  color: var(--muted);
  text-decoration: none;
}

.back a:hover {
  color: var(--accent);
}

.post-meta {
  margin: -8px 0 24px;
  font-size: 13px;
  color: var(--muted);
}

@media (max-width: 860px) {
  .post-layout {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .post-toc {
    display: none;
  }

  .post-toc-tab {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    position: fixed;
    right: 0;
    top: 50%;
    transform: translateY(-50%);
    z-index: 40;
    writing-mode: vertical-rl;
    text-orientation: mixed;
    padding: 14px 8px;
    border-radius: 10px 0 0 10px;
    border: 1px solid var(--border);
    border-right: none;
    background: var(--bg-elev);
    color: var(--text-strong);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 2px;
    line-height: 1;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.18);
  }
}

@media (max-width: 640px) {
  .post-meta {
    margin: -6px 0 18px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .toc-sheet-enter-active,
  .toc-sheet-leave-active,
  .toc-sheet-enter-active .toc-sheet,
  .toc-sheet-leave-active .toc-sheet {
    transition: none;
  }
}
</style>
