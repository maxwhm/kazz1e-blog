<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { useLanguage } from '../composables/useLanguage';
import { posts } from '../content/posts';
import { filterPosts } from '../core/postSearch';

const open = defineModel<boolean>('open', { default: false });

const { t, formatDate } = useLanguage();
const query = ref('');
const inputEl = ref<HTMLInputElement | null>(null);
const results = computed(() => filterPosts(posts, query.value));

let savedOverflow: string | null = null;
let previousActive: HTMLElement | null = null;

function close(): void {
  open.value = false;
}

function restoreBody(): void {
  if (savedOverflow !== null) {
    document.body.style.overflow = savedOverflow;
    savedOverflow = null;
  }
}

watch(open, async (isOpen) => {
  if (isOpen) {
    query.value = '';
    previousActive =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    savedOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    await nextTick();
    inputEl.value?.focus();
  } else {
    restoreBody();
    previousActive?.focus();
    previousActive = null;
  }
});

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && open.value) {
    close();
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown));

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown);
  restoreBody();
});
</script>

<template>
  <Teleport to="body">
    <Transition name="search">
      <div v-if="open" class="search-overlay" @click.self="close">
        <div class="search-panel" role="dialog" aria-modal="true" :aria-label="t('search.title')">
          <div class="search-field">
            <svg
              class="search-field-icon"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <circle cx="7" cy="7" r="4.5" />
              <path d="m13.5 13.5-3.5-3.5" />
            </svg>
            <input
              ref="inputEl"
              v-model="query"
              type="search"
              class="search-input"
              :placeholder="t('blog.searchPlaceholder')"
              :aria-label="t('search.title')"
              autocomplete="off"
            />
            <button
              type="button"
              class="search-esc"
              :aria-label="t('search.close')"
              @click="close"
            >
              ESC
            </button>
          </div>

          <div class="search-results">
            <template v-if="results.length > 0">
              <RouterLink
                v-for="post in results"
                :key="post.slug"
                class="search-result"
                :to="`/blog/${post.slug}`"
                @click="close"
              >
                <div class="search-result-title">{{ post.title }}</div>
                <div class="search-result-meta">
                  {{ formatDate(post.date) }} · {{ post.readingMinutes }} {{ t('post.minRead') }}
                </div>
                <div class="search-result-summary">{{ post.summary }}</div>
              </RouterLink>
            </template>
            <p v-else class="search-empty">{{ t('blog.empty') }}</p>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.search-overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 12vh 20px 24px;
  background: rgba(8, 9, 12, 0.45);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
}

.search-panel {
  width: 100%;
  max-width: 620px;
  background: var(--bg-elev);
  border: 1px solid var(--border);
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
}

.search-field {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 18px;
  height: 56px;
  border-bottom: 1px solid var(--border);
}

.search-field-icon {
  flex: none;
  width: 16px;
  height: 16px;
  color: var(--muted);
}

.search-input {
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  color: var(--text);
  font: inherit;
  font-size: 16px;
  outline: none;
}

.search-input::placeholder {
  color: var(--muted);
}

.search-input::-webkit-search-cancel-button {
  -webkit-appearance: none;
}

.search-input::-webkit-search-decoration {
  -webkit-appearance: none;
}

.search-esc {
  flex: none;
  padding: 2px 6px;
  border: 1px solid var(--border);
  border-radius: 6px;
  color: var(--muted);
  font-size: 11px;
  line-height: 1.4;
  letter-spacing: 0.04em;
  transition: color 0.2s, border-color 0.2s, background-color 0.2s;
}

.search-esc:hover {
  color: var(--text-strong);
  background: var(--hover);
}

.search-results {
  max-height: 50vh;
  overflow-y: auto;
  padding: 8px;
}

.search-result {
  display: block;
  padding: 12px 14px;
  border-radius: 8px;
  text-decoration: none;
  color: inherit;
}

.search-result:hover {
  background: var(--hover);
}

.search-result-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-strong);
  line-height: 1.5;
}

.search-result-meta {
  margin-top: 2px;
  font-size: 12px;
  color: var(--muted);
  line-height: 1.5;
}

.search-result-summary {
  margin-top: 4px;
  font-size: 13px;
  color: var(--text);
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.search-empty {
  margin: 0;
  padding: 20px 16px;
  font-size: 14px;
  color: var(--muted);
  text-align: center;
}

.search-enter-active,
.search-leave-active {
  transition: opacity 0.2s ease;
}

.search-enter-active .search-panel,
.search-leave-active .search-panel {
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.search-enter-from,
.search-leave-to {
  opacity: 0;
}

.search-enter-from .search-panel,
.search-leave-to .search-panel {
  transform: translateY(-8px) scale(0.98);
  opacity: 0;
}

@media (max-width: 640px) {
  .search-overlay {
    padding: 8vh 12px 16px;
  }

  .search-panel {
    border-radius: 12px;
  }

  .search-field {
    padding: 0 14px;
    height: 52px;
  }

  .search-results {
    max-height: 55vh;
    padding: 6px;
  }

  .search-result {
    padding: 12px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .search-enter-active,
  .search-leave-active,
  .search-enter-active .search-panel,
  .search-leave-active .search-panel {
    transition: none;
  }
}
</style>
