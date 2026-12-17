<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { useLanguage } from '../composables/useLanguage';
import { posts } from '../content/posts';

const { t, formatDate } = useLanguage();
const sortedPosts = [...posts].sort((a, b) => b.date.localeCompare(a.date));
</script>

<template>
  <div>
    <h1 class="page-title">{{ t('blog.title') }}</h1>

    <p v-if="sortedPosts.length === 0" class="muted">{{ t('blog.noPosts') }}</p>
    <div v-else class="post-list">
      <article v-for="post in sortedPosts" :key="post.slug" class="post-row">
        <h3 class="post-title">
          <RouterLink :to="`/blog/${post.slug}`">{{ post.title }}</RouterLink>
        </h3>
        <p class="post-meta">
          {{ formatDate(post.date) }} · {{ post.readingMinutes }} {{ t('post.minRead') }}
        </p>
        <p class="post-summary">{{ post.summary }}</p>
      </article>
    </div>
  </div>
</template>

<style scoped>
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

@media (max-width: 640px) {
  .post-row {
    padding: 14px 0;
  }

  .post-title {
    font-size: 17px;
    line-height: 1.5;
    overflow-wrap: anywhere;
  }

  .post-meta {
    margin: 0 0 8px;
  }

  .post-summary {
    line-height: 1.65;
    overflow-wrap: anywhere;
  }
}
</style>
