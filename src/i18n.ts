export type Lang = 'zh' | 'en';

export const defaultLang: Lang = 'zh';

export const translations = {
	zh: {
		'nav.home': '首页',
		'nav.blog': '博客',
		'home.bio': '欢迎来到KaZz1e的个人主页',
		'home.greeting': '你好，我是',
		'home.tagStudent': '学生',
		'home.tagDeepLearning': '深度学习',
		'home.tagCV': '计算机视觉',
		'home.tabPosts': '文章',
		'home.tabAbout': '关于',
		'home.latest': '最新文章',
		'home.introTitle': '关于我',
		'home.introText': '你好,我是KaZz1e,会分享一些好玩的计算机视觉相关的文章',
		'home.milestoneLaunch': 'KaZz1e的个人博客正式上线',
		'home.contributionsSummary': '过去一年共 {count} 次贡献',
		'post.minRead': '分钟阅读',
		'post.updated': '更新于',
		'footer.rights': '保留所有权利。',
		'blog.searchPlaceholder': '搜索文章...',
		'blog.searchEmpty': '没有找到匹配的文章',
		'toggle.aria': '切换到英文',
	},
	en: {
		'nav.home': 'Home',
		'nav.blog': 'Blog',
		'home.bio': "Welcome to KaZz1e's homepage",
		'home.greeting': "Hello, I'm",
		'home.tagStudent': 'Student',
		'home.tagDeepLearning': 'Deep Learning',
		'home.tagCV': 'Computer Vision',
		'home.tabPosts': 'Posts',
		'home.tabAbout': 'About',
		'home.latest': 'Latest Posts',
		'home.introTitle': 'About Me',
		'home.introText': "Hi, I'm KaZz1e. I share fun articles about computer vision.",
		'home.milestoneLaunch': "KaZz1e's personal blog is officially live",
		'home.contributionsSummary': '{count} contributions in the past year',
		'post.minRead': 'min read',
		'post.updated': 'Last updated on',
		'footer.rights': 'All rights reserved.',
		'blog.searchPlaceholder': 'Search posts...',
		'blog.searchEmpty': 'No matching posts found',
		'toggle.aria': 'Switch to Chinese',
	},
} as const;

export type TranslationKey = keyof typeof translations.zh;
