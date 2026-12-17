<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import { useLanguage } from '../composables/useLanguage';
import { useTheme } from '../composables/useTheme';
import { posts, site } from '../content/posts';

const { t, formatDate, lang } = useLanguage();
const { theme } = useTheme();

const avatarUrl = '/avatar.jpg';
const sortedPosts = computed(() => [...posts].sort((a, b) => b.date.localeCompare(a.date)));
</script>

<template>
  <div>
    <div class="home-header">
      <h1 class="page-title home-title">{{ site.title }}</h1>
      <img
        class="home-avatar"
        :src="avatarUrl"
        :alt="lang === 'zh' ? 'KaZz1e 头像' : 'KaZz1e avatar'"
        width="160"
        height="160"
      />
    </div>
    <p class="home-bio">{{ t('home.bio') }}</p>

    <h2 class="section-title">{{ t('home.info') }}</h2>
    <ul class="home-list">
      <li v-for="tag in site.tags" :key="tag">{{ t(tag) }}</li>
    </ul>

    <h2 class="section-title">{{ t('home.links') }}</h2>
    <ul class="home-list">
      <li>
        <a :href="site.github" target="_blank" rel="noopener noreferrer">GitHub</a>
      </li>
      <li>
        <a :href="site.bilibili" target="_blank" rel="noopener noreferrer">Bilibili</a>
      </li>
    </ul>

    <div class="snake-wrap">
      <p class="snake-summary">
        {{ t('home.contributions', { count: site.contributionsLastYear }) }}
      </p>
      <img
        class="snake"
        :src="theme === 'dark' ? '/snake-Dark.svg' : '/snake-Light.svg'"
        :alt="lang === 'zh' ? 'GitHub 贡献贪吃蛇动画' : 'GitHub contribution snake animation'"
        width="880"
        height="192"
      />
    </div>

    <h2 class="section-title">{{ t('home.recent') }}</h2>
    <p v-if="sortedPosts.length === 0" class="muted">{{ t('blog.noPosts') }}</p>
    <template v-else>
      <article v-for="post in sortedPosts" :key="post.slug" class="post-row">
        <h3 class="post-title">
          <RouterLink :to="`/blog/${post.slug}`">{{ post.title }}</RouterLink>
        </h3>
        <p class="post-meta">
          {{ formatDate(post.date) }} · {{ post.readingMinutes }} {{ t('post.minRead') }}
        </p>
        <p class="post-summary">{{ post.summary }}</p>
      </article>
    </template>
  </div>
</template>

<style scoped>
.home-header {
  position: relative;
  margin-bottom: 24px;
}

.home-title {
  box-sizing: border-box;
  display: flex;
  align-items: flex-end;
  height: 80px;
  margin: 0;
  padding: 0 0 10px;
  border-bottom: 1px solid var(--border);
  font-size: 30px;
  line-height: 1.2;
}

.home-avatar {
  position: absolute;
  top: 0;
  right: 0;
  width: 160px;
  height: 160px;
  object-fit: cover;
  display: block;
  border-radius: 24px;
  border: 1px solid var(--border);
  background: var(--bg-elev);
}

@media (max-width: 640px) {
  .home-header {
    margin-bottom: 24px;
  }

  .home-title {
    height: 64px;
    font-size: 26px;
  }

  .home-avatar {
    width: 128px;
    height: 128px;
    border-radius: 20px;
  }
}

.home-bio {
  margin: 0 0 4px;
  font-size: 15px;
  line-height: 1.8;
  color: var(--text);
}

.home-list {
  margin: 0;
  padding-left: 20px;
}

.home-list li {
  margin: 4px 0;
}

.home-list a {
  color: var(--accent);
  text-decoration: none;
}

.home-list a:hover {
  text-decoration: underline;
}

.snake-wrap {
  margin: 28px 0 8px;
}

.snake-summary {
  margin: 0 0 10px;
  font-size: 14px;
  color: var(--muted);
}

.snake-wrap img {
  display: block;
  width: 100%;
  max-width: 880px;
  height: auto;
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

@media (max-width: 640px) {
  .home-bio {
    padding-right: 136px;
    font-size: 14px;
    line-height: 1.7;
  }

  .snake-wrap {
    margin: 20px 0 8px;
  }

  .post-row {
    padding: 14px 0;
  }

  .post-title {
    font-size: 17px;
    overflow-wrap: anywhere;
  }

  .post-summary {
    line-height: 1.65;
    overflow-wrap: anywhere;
  }
}
</style>
