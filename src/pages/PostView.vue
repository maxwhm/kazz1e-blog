<script setup lang="ts">
import { computed, onUnmounted, watchEffect } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { marked } from 'marked';
import { useLanguage } from '../composables/useLanguage';
import { posts, site } from '../content/posts';
import { extractOutline, type OutlineItem } from '../core/markdown';

const route = useRoute();
const { t, formatDate } = useLanguage();

const slug = computed(() => String(route.params.slug ?? ''));
const post = computed(() => posts.find((p) => p.slug === slug.value));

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

onUnmounted(() => {
  document.title = site.title;
});
</script>

<template>
  <div>
    <div v-if="post" class="post-layout">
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
    gap: 28px;
  }

  .post-toc {
    position: static;
    max-height: none;
    padding-top: 16px;
    border-top: 1px solid var(--border);
    overflow: visible;
  }
}
</style>
