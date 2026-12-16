import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createMemoryHistory, createRouter, type Router } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

function makeRouter(): Router {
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

function overlay(): HTMLElement | null {
  return document.body.querySelector('.search-overlay');
}

async function mountApp(): Promise<{ wrapper: VueWrapper; router: Router }> {
  localStorage.setItem('site-lang', 'zh');
  document.documentElement.removeAttribute('data-theme');
  vi.resetModules();
  const { default: App } = await import('../App.vue');
  const router = makeRouter();
  await router.push('/');
  await router.isReady();
  const host = document.createElement('div');
  document.body.appendChild(host);
  const wrapper = mount(App, {
    global: { plugins: [router] },
    attachTo: host,
  });
  await flushPromises();
  return { wrapper, router };
}

async function openSearch(wrapper: VueWrapper): Promise<void> {
  await wrapper.get('button[aria-label="搜索文章"]').trigger('click');
  await flushPromises();
}

describe('SearchOverlay', () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
    vi.stubGlobal('scrollTo', vi.fn());
    localStorage.clear();
    document.body.innerHTML = '';
    document.body.style.overflow = '';
    document.documentElement.lang = '';
    document.documentElement.className = '';
    window.history.replaceState({}, '', '/');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.doUnmock('../content/posts');
    localStorage.clear();
    document.body.innerHTML = '';
    document.body.style.overflow = '';
  });

  it('places the search button between language and theme buttons', async () => {
    const { wrapper } = await mountApp();

    const labels = wrapper
      .findAll('.topbar__actions button')
      .map((button) => button.attributes('aria-label'));
    expect(labels).toEqual(['切换到英文', '搜索文章', '切换明暗主题']);
    expect(wrapper.get('button[aria-label="搜索文章"]').text()).toBe('');

    wrapper.unmount();
  });

  it('opens the overlay, lists all posts and focuses the input', async () => {
    const { wrapper } = await mountApp();

    expect(overlay()).toBeNull();
    await openSearch(wrapper);

    const root = overlay();
    expect(root).not.toBeNull();

    const panel = root!.querySelector('.search-panel') as HTMLElement;
    expect(panel.getAttribute('role')).toBe('dialog');
    expect(panel.getAttribute('aria-modal')).toBe('true');
    expect(panel.getAttribute('aria-label')).toBe('搜索文章');

    const input = root!.querySelector('.search-input') as HTMLInputElement;
    expect(input).not.toBeNull();
    expect(input.placeholder).toBe('搜索文章...');
    expect(document.activeElement).toBe(input);
    expect(document.body.style.overflow).toBe('hidden');

    const results = root!.querySelectorAll('.search-result');
    expect(results).toHaveLength(1);
    expect(results[0].getAttribute('href')).toBe('/blog/welcome');
    expect(results[0].querySelector('.search-result-title')?.textContent).toBe(
      '欢迎来到我的个人博客',
    );

    wrapper.unmount();
    expect(overlay()).toBeNull();
    expect(document.body.style.overflow).toBe('');
  });

  it('filters results by query and shows the empty state', async () => {
    const { wrapper } = await mountApp();
    await openSearch(wrapper);

    const input = overlay()!.querySelector('.search-input') as HTMLInputElement;

    input.value = '个人博客';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await flushPromises();

    let results = overlay()!.querySelectorAll('.search-result');
    expect(results).toHaveLength(1);
    expect(results[0].textContent).toContain('欢迎来到我的个人博客');

    input.value = '不存在';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await flushPromises();

    results = overlay()!.querySelectorAll('.search-result');
    expect(results).toHaveLength(0);
    const empty = overlay()!.querySelector('.search-empty') as HTMLElement;
    expect(empty).not.toBeNull();
    expect(empty.textContent).toBe('没有找到匹配的文章');

    wrapper.unmount();
  });

  it('closes on Escape, backdrop click and the ESC button, but not on panel click', async () => {
    const { wrapper } = await mountApp();
    const trigger = wrapper.get('button[aria-label="搜索文章"]');
    (trigger.element as HTMLButtonElement).focus();

    await openSearch(wrapper);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await vi.waitFor(() => expect(overlay()).toBeNull());
    expect(document.body.style.overflow).toBe('');
    expect(document.activeElement).toBe(trigger.element);

    await openSearch(wrapper);
    // Clicking inside the panel should not close the overlay.
    (overlay()!.querySelector('.search-panel') as HTMLElement).click();
    await flushPromises();
    expect(overlay()).not.toBeNull();

    // Clicking the backdrop itself closes it.
    (overlay() as HTMLElement).click();
    await vi.waitFor(() => expect(overlay()).toBeNull());

    await openSearch(wrapper);
    (overlay()!.querySelector('.search-esc') as HTMLElement).click();
    await vi.waitFor(() => expect(overlay()).toBeNull());

    wrapper.unmount();
  });

  it('navigates to the post and closes when a result is clicked', async () => {
    const { wrapper, router } = await mountApp();
    await openSearch(wrapper);

    const result = overlay()!.querySelector('.search-result') as HTMLAnchorElement;
    result.click();
    await flushPromises();

    await vi.waitFor(() => {
      expect(router.currentRoute.value.path).toBe('/blog/welcome');
      expect(overlay()).toBeNull();
    });
    expect(document.body.style.overflow).toBe('');

    wrapper.unmount();
  });
});
