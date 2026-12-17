export interface Post {
  slug: string;
  title: string;
  summary: string;
  date: string;
  readingMinutes: number;
  body: string;
  tags?: string[];
}

export const posts: Post[] = [
  {
    slug: 'welcome',
    title: '欢迎来到我的个人博客',
    summary: '欢迎大家来到我的个人博客主页',
    date: '2026-12-15',
    readingMinutes: 1,
    body: '欢迎大家来到我的个人博客主页。',
  },
];

export const site = {
  title: 'KaZz1e',
  github: 'https://github.com/maxwhm',
  bilibili: 'https://space.bilibili.com/482075899',
  bio: '欢迎来到KaZz1e的个人主页',
  tags: ['tag.student', 'tag.dl', 'tag.cv', 'tag.python', 'tag.pytorch'] as const,
  contributionsLastYear: 17,
  launchDate: '2026-12-15',
};
