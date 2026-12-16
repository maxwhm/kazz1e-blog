import { flushPromises, mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

function makeRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div />' } },
      { path: '/blog', component: { template: '<div />' } },
      { path: '/blog/:slug', component: { template: '<div />' } },
      { path: '/tags', component: { template: '<div />' } },
      { path: '/about', component: { template: '<div />' } },
    ],
  });
}

async function mountAt(path: string, loader: () => Promise<{ default: object }>) {
  vi.resetModules();
  localStorage.clear();
  localStorage.setItem('site-lang', 'zh');
  document.title = 'KaZz1e';
  const { default: component } = await loader();
  const router = makeRouter();
  await router.push(path);
  await router.isReady();
  const wrapper = mount(component, { global: { plugins: [router] } });
  await flushPromises();
  return { wrapper, router };
}

describe('pages', () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    document.title = 'KaZz1e';
  });

  it('renders BlogListView without a search bar, listed by date descending', async () => {
    const { wrapper } = await mountAt('/blog', () => import('../pages/BlogListView.vue'));

    expect(wrapper.get('h1').text()).toBe('文章');
    expect(wrapper.find('.blog-search').exists()).toBe(false);
    expect(wrapper.find('.blog-search-input').exists()).toBe(false);
    expect(wrapper.find('input[type="search"]').exists()).toBe(false);
    expect(wrapper.findAll('input')).toHaveLength(0);

    const rows = wrapper.findAll('.post-row');
    expect(rows.length).toBeGreaterThan(0);
    expect(rows[0].find('.post-title a').exists()).toBe(true);
    expect(rows[0].find('.post-meta').exists()).toBe(true);
    expect(rows[0].find('.post-summary').exists()).toBe(true);

    wrapper.unmount();
  });

  it('renders TagsView groups with post count', async () => {
    const { wrapper } = await mountAt('/tags', () => import('../pages/TagsView.vue'));

    expect(wrapper.get('h1').text()).toBe('标签');
    const headings = wrapper.findAll('.section-title');
    expect(headings).toHaveLength(1);
    expect(headings[0].text()).toContain('公告');
    expect(headings[0].get('.tag-count').text()).toBe('1 篇文章');
    expect(wrapper.findAll('.post-row')).toHaveLength(1);
    expect(wrapper.get('.post-title a').attributes('href')).toBe('/blog/welcome');

    wrapper.unmount();
  });

  it('renders AboutView with policies and open source licenses', async () => {
    const { wrapper } = await mountAt('/about', () => import('../pages/AboutView.vue'));

    expect(wrapper.find('h1').exists()).toBe(false);
    expect(wrapper.findAll('.section-title').map((el) => el.text())).toEqual([
      '网站政策',
      '协议',
      '开源许可',
    ]);
    expect(wrapper.text()).toContain('版权政策');
    expect(wrapper.text()).not.toContain('评论政策');
    expect(wrapper.text()).toContain('开源许可');
    expect(wrapper.text()).not.toContain('你好,我是KaZz1e');

    const hrefs = wrapper.findAll('a').map((link) => link.attributes('href'));
    expect(hrefs).toContain('https://creativecommons.org/licenses/by/4.0/');
    expect(hrefs).toContain('https://creativecommons.org/publicdomain/zero/1.0/');
    expect(hrefs).toContain('https://github.com/vuejs/core');
    expect(hrefs).toContain('https://github.com/Platane/snk');

    expect(wrapper.findAll('.license-block')).toHaveLength(5);
    expect(wrapper.text()).toContain('Permission is hereby granted, free of charge');

    wrapper.unmount();
  });

  it('renders PostView with toc empty state and updates document.title', async () => {
    const { wrapper } = await mountAt('/blog/welcome', () => import('../pages/PostView.vue'));

    expect(wrapper.get('h1').text()).toBe('欢迎来到我的个人博客');
    expect(wrapper.get('.post-toc .toc-title').text()).toBe('标题大纲');
    expect(wrapper.get('.toc-empty').text()).toBe('暂无大纲');
    expect(document.title).toBe('欢迎来到我的个人博客 · KaZz1e');

    wrapper.unmount();
    expect(document.title).toBe('KaZz1e');
  });

  it('renders PostView not-found state for unknown slugs', async () => {
    const { wrapper } = await mountAt('/blog/nope', () => import('../pages/PostView.vue'));

    expect(wrapper.get('h1').text()).toBe('页面不存在');
    expect(wrapper.get('a').attributes('href')).toBe('/');
    expect(document.title).toBe('KaZz1e');

    wrapper.unmount();
  });

  it('renders PostView outline for a post with headings', async () => {
    vi.resetModules();
    vi.doMock('../content/posts', () => ({
      posts: [
        {
          slug: 'toc-demo',
          title: 'TOC Demo',
          summary: 'demo',
          date: '2026-12-15',
          readingMinutes: 2,
          body: '## 一级标题\n\n正文\n\n### 二级标题',
          tags: [],
        },
      ],
      site: {
        title: 'KaZz1e',
        github: 'https://github.com/maxwhm',
        bilibili: 'https://space.bilibili.com/482075899',
        bio: '',
        tags: [],
        contributionsLastYear: 0,
        launchDate: '2026-12-15',
      },
    }));
    const { wrapper } = await mountAt('/blog/toc-demo', () => import('../pages/PostView.vue'));

    const items = wrapper.findAll('.toc-list li');
    expect(items).toHaveLength(2);
    expect(items[0].text()).toBe('一级标题');
    expect(items[1].classes()).toContain('toc-level-3');
    expect(wrapper.find('#heading-1').exists()).toBe(true);

    wrapper.unmount();
    vi.doUnmock('../content/posts');
  });
});
