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

async function mountAt(
  path: string,
  loader: () => Promise<{ default: object }>,
  attach = false,
) {
  vi.resetModules();
  localStorage.clear();
  localStorage.setItem('site-lang', 'zh');
  document.title = 'KaZz1e';
  const { default: component } = await loader();
  const router = makeRouter();
  await router.push(path);
  await router.isReady();
  const wrapper = mount(component, {
    global: { plugins: [router] },
    ...(attach ? { attachTo: document.body } : {}),
  });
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

  it('renders TagsView as a physics stage with deduplicated tag pills', async () => {
    const { wrapper } = await mountAt('/tags', () => import('../pages/TagsView.vue'));

    const stage = wrapper.get('.tags-stage');
    expect(stage.attributes('role')).toBe('region');
    expect(stage.attributes('aria-label')).toBe('标签');
    const lines = wrapper.findAll('.tags-line');
    expect(lines).toHaveLength(0);
    expect(wrapper.find('.tags-line--top').exists()).toBe(false);
    const pills = wrapper.findAll('.tag-pill');
    expect(pills.map((pill) => pill.text())).toEqual([
      '学生',
      '深度学习',
      '计算机视觉',
      'Python',
      'PyTorch',
    ]);
    expect(wrapper.findAll('.tag-icon--python')).toHaveLength(1);
    expect(wrapper.findAll('.tag-icon--pytorch')).toHaveLength(1);
    expect(wrapper.findAll('.tag-icon--dl')).toHaveLength(1);
    expect(wrapper.findAll('.tag-icon--cv')).toHaveLength(1);
    expect(wrapper.findAll('.tag-pill .tag-icon')).toHaveLength(4);
    const pythonPill = pills.find((pill) => pill.text() === 'Python');
    const pytorchPill = pills.find((pill) => pill.text() === 'PyTorch');
    const dlPill = pills.find((pill) => pill.text() === '深度学习');
    const cvPill = pills.find((pill) => pill.text() === '计算机视觉');
    const pythonIcon = pythonPill?.find('.tag-icon--python');
    expect(pythonIcon?.exists()).toBe(true);
    expect(pythonIcon?.attributes('viewBox')).toBe('0 0 110 110');
    expect(pythonIcon?.attributes('aria-hidden')).toBe('true');
    const pythonPaths = pythonIcon?.findAll('path') ?? [];
    expect(pythonPaths).toHaveLength(2);
    expect(pythonPaths.map((path) => path.attributes('fill'))).toEqual(['#4b8bbe', '#ffd43b']);
    expect(pytorchPill?.find('.tag-icon--pytorch').exists()).toBe(true);
    const dlIcon = dlPill?.find('.tag-icon--dl');
    expect(dlIcon?.exists()).toBe(true);
    expect(dlIcon?.attributes('viewBox')).toBe('0 0 24 24');
    expect(dlIcon?.attributes('aria-hidden')).toBe('true');
    expect(dlIcon?.findAll('circle')).toHaveLength(7);
    const cvIcon = cvPill?.find('.tag-icon--cv');
    expect(cvIcon?.exists()).toBe(true);
    expect(cvIcon?.attributes('viewBox')).toBe('0 0 24 24');
    expect(cvIcon?.attributes('aria-hidden')).toBe('true');
    expect(cvIcon?.findAll('path')).toHaveLength(1);
    expect(cvIcon?.findAll('circle')).toHaveLength(1);
    const withIcons = ['Python', 'PyTorch', '深度学习', '计算机视觉'];
    for (const pill of pills) {
      if (!withIcons.includes(pill.text())) {
        expect(pill.find('.tag-icon').exists()).toBe(false);
      }
    }
    const studentPill = pills.find((pill) => pill.text() === '学生');
    expect(studentPill?.find('.tag-icon').exists()).toBe(false);
    expect(wrapper.find('.section-title').exists()).toBe(false);
    expect(wrapper.find('.post-row').exists()).toBe(false);
    const title = wrapper.get('.page-title');
    expect(title.element.tagName).toBe('H1');
    expect(title.text()).toBe('标签');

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
    expect(hrefs).toContain('https://github.com/liabru/matter-js');
    expect(hrefs).toContain('https://github.com/Platane/snk');
    expect(hrefs).toContain('https://github.com/simple-icons/simple-icons');

    expect(wrapper.findAll('.license-block')).toHaveLength(7);
    expect(wrapper.text()).toContain('matter-js');
    expect(wrapper.text()).toContain('Simple Icons');
    expect(wrapper.text()).toContain('PyTorch icon from Simple Icons');
    expect(wrapper.text()).toContain('CC0 1.0 Universal');
    expect(wrapper.text()).toContain('Permission is hereby granted, free of charge');

    wrapper.unmount();
  });

  it('renders PostView with toc empty state and updates document.title', async () => {
    const { wrapper } = await mountAt('/blog/welcome', () => import('../pages/PostView.vue'));

    expect(wrapper.get('h1').text()).toBe('欢迎来到我的个人博客');
    expect(wrapper.get('.post-toc .toc-title').text()).toBe('标题大纲');
    expect(wrapper.get('.toc-empty').text()).toBe('暂无大纲');
    expect(wrapper.find('.post-toc-mobile').exists()).toBe(false);
    expect(wrapper.find('details').exists()).toBe(false);

    const tab = wrapper.get('.post-toc-tab');
    expect(tab.element.tagName).toBe('BUTTON');
    expect(tab.text()).toBe('大纲');
    expect(tab.attributes('aria-label')).toBe('标题大纲');
    expect(tab.attributes('aria-expanded')).toBe('false');
    expect(tab.attributes('aria-controls')).toBe('post-toc-sheet');
    expect(document.body.querySelector('.toc-overlay')).toBeNull();
    expect(document.body.style.overflow).toBe('');

    await tab.trigger('click');
    expect(tab.attributes('aria-expanded')).toBe('true');
    expect(document.body.style.overflow).toBe('hidden');

    const overlay = document.body.querySelector('.toc-overlay');
    expect(overlay).not.toBeNull();
    const sheet = document.body.querySelector('.toc-sheet');
    expect(sheet).not.toBeNull();
    expect(sheet?.id).toBe('post-toc-sheet');
    expect(sheet?.getAttribute('role')).toBe('dialog');
    expect(sheet?.getAttribute('aria-modal')).toBe('true');
    expect(sheet?.getAttribute('aria-label')).toBe('标题大纲');
    expect(sheet?.querySelector('.toc-sheet-title')?.textContent).toBe('标题大纲');
    expect(sheet?.querySelector('.toc-sheet-close')?.getAttribute('aria-label')).toBe('关闭大纲');
    expect(sheet?.querySelector('.toc-sheet-empty')?.textContent).toBe('暂无大纲');
    expect(sheet?.querySelector('.toc-sheet-list')).toBeNull();

    (sheet?.querySelector('.toc-sheet-close') as HTMLButtonElement).click();
    await vi.waitFor(() => {
      expect(document.body.querySelector('.toc-overlay')).toBeNull();
    });
    expect(tab.attributes('aria-expanded')).toBe('false');
    expect(document.body.style.overflow).toBe('');

    await tab.trigger('click');
    expect(document.body.querySelector('.toc-overlay')).not.toBeNull();
    expect(document.body.style.overflow).toBe('hidden');
    (document.body.querySelector('.toc-overlay') as HTMLElement).click();
    await vi.waitFor(() => {
      expect(document.body.querySelector('.toc-overlay')).toBeNull();
    });
    expect(document.body.style.overflow).toBe('');

    await tab.trigger('click');
    expect(document.body.querySelector('.toc-overlay')).not.toBeNull();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await vi.waitFor(() => {
      expect(document.body.querySelector('.toc-overlay')).toBeNull();
    });
    expect(tab.attributes('aria-expanded')).toBe('false');
    expect(document.body.style.overflow).toBe('');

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
    const { wrapper } = await mountAt(
      '/blog/toc-demo',
      () => import('../pages/PostView.vue'),
      true,
    );

    const items = wrapper.findAll('.toc-list li');
    expect(items).toHaveLength(2);
    expect(items[0].text()).toBe('一级标题');
    expect(items[1].classes()).toContain('toc-level-3');
    expect(wrapper.find('#heading-1').exists()).toBe(true);

    const scrollIntoView = vi.fn();
    const originalScrollIntoView = HTMLElement.prototype.scrollIntoView;
    HTMLElement.prototype.scrollIntoView = scrollIntoView;

    const tab = wrapper.get('.post-toc-tab');
    await tab.trigger('click');
    expect(tab.attributes('aria-expanded')).toBe('true');
    expect(document.body.style.overflow).toBe('hidden');

    const sheet = document.body.querySelector('.toc-sheet');
    expect(sheet).not.toBeNull();
    expect(sheet?.querySelector('.toc-sheet-empty')).toBeNull();
    const sheetItems = sheet?.querySelectorAll('.toc-sheet-list li') ?? [];
    expect(sheetItems).toHaveLength(2);
    expect(sheetItems[0].textContent).toBe('一级标题');
    expect(sheetItems[1].classList.contains('toc-sheet-level-3')).toBe(true);
    const firstLink = sheet?.querySelector('.toc-sheet-list a') as HTMLAnchorElement;
    expect(firstLink.getAttribute('href')).toBe('#heading-1');

    firstLink.click();
    await vi.waitFor(() => {
      expect(document.body.querySelector('.toc-overlay')).toBeNull();
    });
    expect(tab.attributes('aria-expanded')).toBe('false');
    expect(document.body.style.overflow).toBe('');
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
    expect(window.location.hash).toBe('#heading-1');

    HTMLElement.prototype.scrollIntoView = originalScrollIntoView;
    window.history.replaceState({}, '', '/');
    wrapper.unmount();
    vi.doUnmock('../content/posts');
  });
});
