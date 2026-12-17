<script setup lang="ts">
import { computed, ref } from 'vue';
import { RouterLink, RouterView, useRoute } from 'vue-router';
import SearchOverlay from './components/SearchOverlay.vue';
import { useLanguage } from './composables/useLanguage';
import { useTheme } from './composables/useTheme';

const route = useRoute();
const { lang, toggleLanguage, t } = useLanguage();
const { theme, toggleTheme } = useTheme();

const searchOpen = ref(false);
function openSearch(): void {
  searchOpen.value = true;
}

const isPostRoute = computed(() => /^\/blog\/[^/?#]+$/.test(route.path));
const isBlogRoute = computed(() => /^\/blog(?:\/|$)/.test(route.path));
</script>

<template>
  <header class="topbar">
    <div class="topbar__inner">
      <nav class="topbar__nav" :aria-label="lang === 'zh' ? '主导航' : 'Main navigation'">
        <RouterLink
          class="topbar__link"
          to="/"
          active-class=""
          exact-active-class="is-active"
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M2.5 7.5 8 2.5l5.5 5" />
            <path d="M4 6.5V13h3V9.5h2V13h3V6.5" />
          </svg>
          <span>{{ t('nav.home') }}</span>
        </RouterLink>
        <RouterLink
          class="topbar__link"
          :class="{ 'router-link-active': isBlogRoute }"
          to="/blog"
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="2" width="10" height="12" rx="1.5" />
            <path d="M5.5 5.5h5M5.5 8h5M5.5 10.5h3" />
          </svg>
          <span>{{ t('nav.blog') }}</span>
        </RouterLink>
        <RouterLink class="topbar__link" to="/tags">
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M2.5 2.5h4.6l6.4 6.4-4.6 4.6-6.4-6.4V2.5z" />
            <circle cx="5.5" cy="5.5" r="1" />
          </svg>
          <span>{{ t('nav.tags') }}</span>
        </RouterLink>
        <RouterLink class="topbar__link" to="/about">
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="8" cy="5.5" r="2.5" />
            <path d="M3 13.5c0-2.4 2.2-3.8 5-3.8s5 1.4 5 3.8" />
          </svg>
          <span>{{ t('nav.about') }}</span>
        </RouterLink>
      </nav>

      <div class="topbar__actions">
        <button
          type="button"
          class="icon-btn lang-btn"
          :aria-label="t('lang.toggle')"
          @click="toggleLanguage"
        >
          <span :class="{ 'is-active': lang === 'zh' }">中</span><span class="sep">/</span><span :class="{ 'is-active': lang === 'en' }">EN</span>
        </button>
        <button
          type="button"
          class="icon-btn"
          :aria-label="t('search.title')"
          @click="openSearch"
        >
          <svg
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
        </button>
        <button
          type="button"
          class="icon-btn"
          :aria-label="t('theme.toggle')"
          @click="toggleTheme"
        >
          <svg
            v-if="theme === 'dark'"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="8" cy="8" r="3" />
            <path
              d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1.05 1.05M11.55 11.55l1.05 1.05M12.6 3.4l-1.05 1.05M4.45 11.55 3.4 12.6"
            />
          </svg>
          <svg
            v-else
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M13 9.6A5.5 5.5 0 0 1 6.4 3 5.5 5.5 0 1 0 13 9.6z" />
          </svg>
        </button>
      </div>
    </div>
  </header>

  <main class="container" :class="{ 'container--wide': isPostRoute }">
    <RouterView v-slot="{ Component }">
      <Transition name="page" mode="out-in">
        <component :is="Component" :key="route.path" />
      </Transition>
    </RouterView>
  </main>

  <footer class="site-footer">© 2026 KaZz1e · {{ t('footer.rights') }}</footer>

  <SearchOverlay v-model:open="searchOpen" />
</template>
