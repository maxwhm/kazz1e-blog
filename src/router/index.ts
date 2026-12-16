import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('../pages/HomeView.vue'),
  },
  {
    path: '/blog',
    name: 'blog',
    component: () => import('../pages/BlogListView.vue'),
  },
  {
    path: '/blog/:slug',
    name: 'post',
    component: () => import('../pages/PostView.vue'),
  },
  {
    path: '/tags',
    name: 'tags',
    component: () => import('../pages/TagsView.vue'),
  },
  {
    path: '/about',
    name: 'about',
    component: () => import('../pages/AboutView.vue'),
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    }
    if (to.hash) {
      const reduceMotion =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      return { el: to.hash, top: 76, behavior: reduceMotion ? 'auto' : 'smooth' };
    }
    return { top: 0 };
  },
});

export default router;
