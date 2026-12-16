<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import { useLanguage } from '../composables/useLanguage';
import { posts } from '../content/posts';
import { groupPostsByTag } from '../core/tags';

const { t, formatDate } = useLanguage();
const groups = computed(() => groupPostsByTag(posts));
</script>

<template>
  <div>
    <h1 class="page-title">{{ t('tags.title') }}</h1>

    <p v-if="groups.length === 0" class="muted">{{ t('tags.empty') }}</p>
    <template v-else>
      <section v-for="group in groups" :key="group.tag" class="tag-group">
        <h2 class="section-title">
          {{ group.tag }}
          <span class="tag-count">{{ t('tags.posts', { count: group.posts.length }) }}</span>
        </h2>
        <article v-for="post in group.posts" :key="post.slug" class="post-row">
          <h3 class="post-title">
            <RouterLink :to="`/blog/${post.slug}`">{{ post.title }}</RouterLink>
          </h3>
          <p class="post-meta">
            {{ formatDate(post.date) }} · {{ post.readingMinutes }} {{ t('post.minRead') }}
          </p>
          <p class="post-summary">{{ post.summary }}</p>
        </article>
      </section>
    </template>
  </div>
</template>

<style scoped>
.tag-count {
  margin-left: 8px;
  font-size: 13px;
  font-weight: 400;
  color: var(--muted);
}

.post-row {
  padding: 16px 0;
  border-bottom: 1px solid var(--border);
}

.post-title {
  margin: 0 0 4px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.5;
}

.post-title a {
  color: var(--text-strong);
  text-decoration: none;
}

.post-title a:hover {
  color: var(--accent);
}

.post-meta {
  margin: 0 0 6px;
  font-size: 12px;
  color: var(--muted);
}

.post-summary {
  margin: 0;
  font-size: 14px;
  color: var(--text);
}
</style>
