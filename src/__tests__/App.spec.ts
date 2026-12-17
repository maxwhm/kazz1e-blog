import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

function stubReducedMotion(reduced: boolean): void {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)' ? reduced : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
}

function resetDocument(): void {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.lang = '';
  document.documentElement.className = '';
  window.history.replaceState({}, '', '/');
}

describe('App shell', () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
    vi.stubGlobal('scrollTo', vi.fn());
    resetDocument();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    resetDocument();
  });

  it('renders the shell, switches theme/language and widens post routes', async () => {
    stubReducedMotion(true);
    vi.resetModules();
    const [{ default: App }, { default: router }] = await Promise.all([
      import('../App.vue'),
      import('../router/index'),
    ]);

    await router.push('/');
    await router.isReady();

    const wrapper = mount(App, { global: { plugins: [router] } });
    await flushPromises();

    const links = wrapper.findAll('.topbar__link');
    expect(links.map((link) => link.attributes('href'))).toEqual(['/', '/blog', '/tags', '/about']);
    expect(links.map((link) => link.text())).toEqual(['主页', '文章', '标签', '关于']);
    expect(links.every((link) => link.find('svg').exists() && link.find('span').exists())).toBe(true);
    expect(links[0].classes()).toContain('is-active');
    expect(wrapper.get('h1').text()).toBe('KaZz1e');
    expect(wrapper.get('.site-footer').text()).toBe('© 2026 KaZz1e · 保留所有权利。');
    expect(wrapper.get('main').classes()).not.toContain('container--wide');

    await wrapper.get('button[aria-label="切换明暗主题"]').trigger('click');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('site-theme')).toBe('dark');
    expect(document.documentElement.classList.contains('theme-transition')).toBe(false);

    await wrapper.get('button[aria-label="切换到英文"]').trigger('click');
    expect(document.documentElement.lang).toBe('en');
    expect(localStorage.getItem('site-lang')).toBe('en');
    expect(wrapper.findAll('.topbar__link').map((link) => link.text())).toEqual([
      'Home',
      'Blog',
      'Tags',
      'About',
    ]);
    expect(wrapper.get('h1').text()).toBe('KaZz1e');
    expect(wrapper.get('.home-bio').text()).toBe("Welcome to KaZz1e's homepage");
    expect(wrapper.get('.site-footer').text()).toBe('© 2026 KaZz1e · All rights reserved.');
    expect(wrapper.get('.lang-btn span.is-active').text()).toBe('EN');

    await router.push('/blog');
    await vi.waitFor(() => {
      expect(wrapper.get('a[href="/blog"]').classes()).toContain('router-link-active');
    });
    expect(wrapper.get('a[href="/"]').classes()).not.toContain('is-active');
    expect(wrapper.get('a[href="/tags"]').classes()).not.toContain('router-link-active');

    await router.push('/blog/welcome');
    await vi.waitFor(() => {
      expect(wrapper.get('main').classes()).toContain('container--wide');
      expect(wrapper.get('h1').text()).toBe('欢迎来到我的个人博客');
    });
    expect(wrapper.get('.toc-title').text()).toBe('Outline');
    expect(wrapper.get('.toc-empty').text()).toBe('No headings');
    expect(document.title).toBe('欢迎来到我的个人博客 · KaZz1e');
    expect(wrapper.get('a[href="/blog"]').classes()).toContain('router-link-active');
    expect(wrapper.get('a[href="/"]').classes()).not.toContain('is-active');

    await router.push('/about');
    await vi.waitFor(() => {
      expect(wrapper.get('.section-title').text()).toBe('Site Policies');
    });
    expect(wrapper.find('h1').exists()).toBe(false);
    expect(wrapper.get('main').classes()).not.toContain('container--wide');
    expect(wrapper.get('a[href="/about"]').classes()).toContain('router-link-active');
    expect(wrapper.get('a[href="/"]').classes()).not.toContain('is-active');

    wrapper.unmount();
  });

  it('redirects unknown paths to the home page', async () => {
    window.history.replaceState({}, '', '/missing-page');
    vi.resetModules();
    const { default: router } = await import('../router/index');

    await router.push('/missing-page');

    expect(router.currentRoute.value.path).toBe('/');
  });
});
