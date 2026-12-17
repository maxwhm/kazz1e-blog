# KaZz1e 的个人博客

KaZz1e 个人博客，使用 Vue 3 + TypeScript + Vite 构建。整体为极简原创风格：全局样式与内联 SVG 图标均为手写原创，未复制任何第三方站点代码或图标库。

当前已实现全部页面功能：

- 首页 `/`：站点标题与简介、信息标签列表、GitHub / Bilibili 外链、近一年贡献摘要与随主题切换的贡献贪吃蛇图、按日期倒序的最近文章列表。
- 文章列表 `/blog`：按日期倒序展示全部文章（标题、日期、阅读时长、摘要）。站内搜索由顶栏放大镜按钮打开弹窗完成（匹配标题、摘要、正文，大小写不敏感）。
- 文章详情 `/blog/:slug`：`marked` 渲染正文，右侧/底部「标题大纲」（由 `extractOutline` 为 h2–h4 生成锚点），页面标题随文章更新；未知 slug 显示 404 提示并可返回首页。
- 标签页 `/tags`：物理交互页。页面只有两根横线——「标签」标题下边框（上边界）与页脚顶部边框（下边界），舞台位于两线之间；5 个胶囊标签（学生、深度学习、计算机视觉、Python、PyTorch；其中深度学习、计算机视觉、Python、PyTorch 带图标，学生无图标；深度学习/计算机视觉为原创 SVG，Python 蓝黄双色标志，PyTorch 来自 Simple Icons CC0）由 `matter-js` 刚体模拟从顶部落下，在底部分界线上碰撞、堆叠并停住；支持用鼠标/触摸拖动胶囊：拖动时以选中位置为抓取点，通过 Matter.js 约束把胶囊悬挂在指针上，在重力下自然摇摆/旋转（抓端部会垂下摆动，抓中间则自然平衡），抓取点/指针可在两根横线之间（锚点限制在舞台两线内，不越过上/下/左/右边界）；松手后移除约束、保留动量，胶囊在重力下自由下落、旋转并与下方胶囊及底部横线碰撞堆叠；支持中英文切换后按新文案宽度重新掉落，`prefers-reduced-motion` 下改为底部横线上方静态居中排布（不可拖动）。
- 关于页 `/about`：个人简介、信息标签与外部链接。
- 页面切换使用淡入淡出过渡；语言切换 300ms 淡出后切换全部文案；主题切换带过渡并持久化。

## 运行

环境：Node.js v24.11.1、npm 11。

```bash
npm install       # 安装依赖
npm run dev       # 本地开发，Vite 默认端口 5173
npm run build     # 类型检查并构建，产物输出到 dist/
npm run preview   # 预览构建产物
npm run typecheck # 仅执行 vue-tsc 类型检查
npm test          # Vitest（jsdom 环境）
```

### 依赖版本说明

- 运行依赖：`vue` 3.5.x、`vue-router` 4.6.x、`marked` 18.x、`matter-js` 0.20.0（标签页 2D 刚体物理模拟）。
- 开发依赖：`vite` 8.x、`@vitejs/plugin-vue` 6.x、`typescript` ~5.9.3、`vue-tsc` 3.x、`vitest` 5.x、`@vue/test-utils` 2.x、`@types/node` 24.x、`@types/matter-js` 0.20.2、`jsdom` 29.x。
- `vue-router` 选用 4.x 最新稳定版（`4.6.5`），使用标准的 `createRouter` / `createWebHistory` API。
- `typescript` 固定为 `~5.9.3`，以保证与 `vue-tsc` 3.x 的兼容性（未采用最新的 TypeScript 7）。
- `jsdom` 选用 29.x（`29.1.1`）：jsdom 30.x / 31.x 的 `engines` 要求 Node `^22.22.2 || ^24.15.0 || >=26.0.0`，当前环境 Node 24.11.1 不满足，因此选用满足 Node `>=24` 的最新稳定版。升级 Node 至 24.15+ 后可直接改用 `jsdom@^31`。
- `@vue/test-utils` 2.6.0 的传递依赖 `js-beautify -> nopt/abbrev` 声明了 Node `^24.15.0`，因此在 Node 24.11.1 下 `npm install` 可能打印 `EBADENGINE` 警告；不影响安装、构建与测试。

## 目录结构

```text
vue-blog/
├─ public/
│  ├─ avatar.jpg          # 头像（同时作为站点 favicon）
│  ├─ snake-Dark.svg      # 暗色贡献图
│  └─ snake-Light.svg     # 亮色贡献图
├─ src/
│  ├─ __tests__/          # i18n / useTheme / useLanguage / App 外壳 / postSearch / markdown / 页面测试
│  ├─ composables/
│  │  ├─ useTheme.ts      # 主题单例：localStorage、系统偏好、过渡类
│  │  └─ useLanguage.ts   # 语言单例：淡入淡出切换、t()、formatDate()
│  ├─ content/
│  │  └─ posts.ts         # 文章与站点数据
│  ├─ core/
│  │  ├─ i18n.ts          # zh / en 字典与 TranslationKey
│  │  ├─ markdown.ts      # 为 h2–h4 生成 id 并提取标题大纲
│  │  └─ postSearch.ts    # 文章搜索与日期倒序
│  ├─ pages/              # HomeView / BlogListView / PostView / TagsView / AboutView
│  ├─ router/
│  │  └─ index.ts         # 路由表与 scrollBehavior
│  ├─ App.vue             # 顶栏、主内容区、页脚外壳
│  ├─ main.ts             # 应用入口
│  ├─ styles.css          # 主题变量、排版、外壳与过渡样式
│  └─ vite-env.d.ts
├─ index.html
├─ package.json
├─ tsconfig.json
├─ tsconfig.app.json
├─ tsconfig.node.json
├─ vite.config.ts
└─ README.md
```

## 内容编辑

所有文章与站点信息集中在 `src/content/posts.ts`：

- `posts`：文章数组，字段为 `slug`、`title`、`summary`、`date`、`readingMinutes`、`body`，可选 `tags`。`slug` 对应路由 `/blog/:slug`，`body` 为 Markdown 文本，由 `marked` 渲染，并用 `src/core/markdown.ts` 为 h2–h4 标题生成 `heading-N` 锚点与大纲。
- `site`：站点标题、GitHub / Bilibili 链接、简介、标签、近一年贡献数与上线日期。

界面文案位于 `src/core/i18n.ts` 的 `zh` 与 `en` 字典中。两者键集合由 TypeScript 的 `satisfies Record<TranslationKey, string>` 约束，新增文案时需同时补齐中英文。主题与语言偏好分别持久化在 `localStorage` 的 `site-theme` 与 `site-lang` 键中。

## 许可

- 第三方依赖：Vue（MIT）、Vue Router（MIT）、marked（MIT）、matter-js（MIT，Copyright (c) Liam Brummitt and contributors）；其余开发依赖遵循各自的开源许可。
- 字体：使用系统字体栈，不打包、不分发任何字体文件。
- 贡献图：`public/snake-Light.svg` 与 `public/snake-Dark.svg` 由 [Platane/snk](https://github.com/Platane/snk) 生成，SVG 内保留原始署名。
- 品牌图标：标签页的 Python 图标为蓝黄双色 Python 标志（商标归 Python Software Foundation 所有）；PyTorch 图标来自 [Simple Icons](https://github.com/simple-icons/simple-icons)，以 CC0 1.0 Universal 授权；相关品牌商标归各自所有者。
- 标签页的深度学习（神经网络节点）与计算机视觉（眼睛）图标为本项目原创内联 SVG。
- 其余样式、组件与内联 SVG 图标为本项目原创。
