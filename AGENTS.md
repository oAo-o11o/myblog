# AGENTS.md — 给下一个智能体的交接文档

> 接手这个项目前，请先读完本文。这里记录了站点的定位、架构、硬性规则和所有踩过的坑。
> 仓库很小，但决定很多；不了解背景的建议（浅色主题、动画、评论系统、后端搜索）都会重复已经否定的方向。

---

## 一、这个站是什么

「思考角落」（digital corner）——一个**记录思考过程**的个人站，不是一个作品集，也不是技术博客。

**一句话定位**：把没说清楚的东西，一点一点说清楚。这里留下的是过程，不是结论。

首页主张：「想清楚之前，先写下来。」
首页题记：「学计算机，学数学，读哲学，做的其实是同一件事……这里留下的是过程。有些事情后来想通了，多数还没有。」

**内容按"想清楚了没有"分类，而不是按领域分类**：

| 抽屉 | 含义 | 路由 |
|---|---|---|
| 想法 | 没想完的短句，无标题 | `/notes`（每条另有单页 `/notes/[slug]`） |
| 文章 | 想得久、写完整的长文 | `/blog` + `/blog/[slug]` |
| 逆向学习 | 随记和实验记录，按日期排列，可按其他题目筛选 | `/reverse`（详情沿用想法和文章单页） |
| 生活 | 与思考无关的日常记录（图在前、文在后，按月归档） | `/life` |
| 题目 | 反复回到的问题，可写引言（"我目前怎么想"） | `/topics` + `/topics/[topic]` |
| 关于 / 画廊 / 时间线 | 静态页面 | `/about` `/gallery` `/timeline` |

**语气**：第一人称、短句、承认"还没想完"。禁止口号式对仗（"不是……而是……"）、三段排比、格言腔。允许引用哲学家但不引原文装权威。

**视觉规则（硬性）**：
- 只有深色，5 套皮肤（olive/ink/plum/warm/neon），全站无浅色主题
- **无动画**——唯一的例外是进站画面（约 4 秒，见下）
- 无边框卡片、无阴影、无渐变装饰、无彩色图标
- 层级只靠字号/留白/字距：中文标题 400 字重（禁止 font-black），英文只作 9px 脚注
- 排版令牌在 `app/globals.css`：`.type-display-1/2`、`.epigraph`、`.body-text`、`.note`、`.label-rule`、`.meta-line`、`.term`、`.type-count`、`.kind-mark`、`.filter-term`——改样式优先改这些类，不要新造任意 px 值

**进站画面**：SSR 渲染的刊头（不是客户端组件），CSS 自己走完时序；逐字显影→字距收紧→细线横扫→站名 FLIP 飞到左上角接力成导航品牌。同一会话只播一次（sessionStorage），后台/减少动效/`?nointro` 跳过。判定逻辑在 `app/layout.tsx` 里的一段**真内联 script**（`<Script strategy="beforeInteractive">` 在 App Router 是排队执行，抢不到首屏，别改回去）。

---

## 二、技术形态

- **Next.js 16（App Router, Turbopack）+ React 19 + Tailwind CSS 4**（无 tailwind.config，用 `@theme inline`）
- **文件系统当数据库**：`content/posts/*.mdx` + `content/{about,timeline,photos,videos,site,topics}.json`
- **线上是纯静态**：GitHub Pages 子路径 `https://oao-o11o.github.io/myblog/`（另有 `oAo-o11o.github.io` 跳转仓库）
- **后台只在本地**：`npm run dev` → `localhost:3000/admin`（JWT + 登录限流；线上没有后台，也不该有）
- 本地写 → `git push` → Actions 自动构建发布（约 1 分钟）

**关键文件地图**：

```
app/
  layout.tsx            根布局：metadata/OG、内联 boot script、Intro+IntroHandoff、Navbar/Footer
  page.tsx              首页：hero 背景 + 想法流(折叠) + 文章 + 题目侧栏
  reverse/page.tsx      逆向学习专栏，Journal.tsx 处理筛选和顺序，lib/reverse.ts 存放共享规则
  life/page.tsx         生活专栏：月份大数字锚点 + 左侧日期栏 + 图在前文在后
  topics/[topic]/       专题页：可显示引言（content/topics.json）
  notes/[slug]/         想法单页
  sitemap.ts robots.ts feed.xml/route.ts   静态导出的 SEO 三件套
  admin/**              本地后台（静态导出时会被 CI 移走）
  api/**                本地 API（同上）
lib/
  mdx.ts                内容读取；LIFE_TOPIC='生活' 常量：带它的内容只进生活专栏
  site.ts               site.json 的读写（name/nameEn/url/tagline/epigraph/skin/backdrop/footerNote）
  topics.ts             专题引言
  asset.ts              asset(path) 补部署前缀，媒体/图片路径必须包它
components/
  layout/Intro.tsx      SSR 刊头画面；IntroHandoff.tsx FLIP 接力
  content/MediaStrip.tsx 服务端组件（读 fs 拿尺寸）——**别被客户端组件 import**
  content/ThoughtItem.tsx 想法条目：140 字截断 + 读全文链接
deploy/
  发布手册.md           面向站主的使用说明
  github-pages/prepare-static.sh  CI 里的静态化改造（详见下）
```

---

## 三、内容模型（frontmatter）

```yaml
---
kind: thought            # 或 article
date: "2026-11-07"
title: "数轴上的一段"     # 文章必填；想法无标题
excerpt: "一句话摘要"     # 文章列表显示
topics: ["选择", "自我困境"]
media: ["xxx.jpg"]       # 文件名，不带路径；第一张=封面
---
正文（Markdown）
```

- `topics` 是唯一的分类维度（没有 tags，tags 是废弃字段）
- 题目含 `生活` 的内容**只出现在生活专栏**，不再进想法流（`lib/mdx.ts` 的 `isLifeEntry`）
- 后台「记逆向学习」自动填入题目 `逆向学习`。随记用 thought，实验记录用 article。保留这个题目，其他题目可作筛选项。记录不混入普通想法和文章列表，首页侧栏显示最新一条。不要同时选生活。
- 正文插图用 `![](/photos/xxx.jpg)`，会走 `PostBody` 的 img 映射自动补前缀、自动包"查看原图"链接
- 图片**不压缩、不设上限**（站主的明确要求）；懒加载 + 点击开原图
- 后台删除进 `content/.trash/`（不进 git），不真删

---

## 四、发布链路（最容易出错的地方）

`deploy/github-pages/prepare-static.sh` 在 CI 里做这些改造后 `next build`：

1. 把 `app/api`、`app/admin`、`proxy.ts` 移到 `.disabled/`（export 模式不允许）
2. 删掉所有 `export const dynamic = 'force-dynamic'`
3. 媒体路径 `/api/media/photos/` → `/photos/`
4. 生成画廊 json、`touch out/.nojekyll`（否则 `_next` 被 Jekyll 吞掉，全站白屏）
5. **内容为 0 时**把 `blog/[slug]`、`topics/[topic]`、`notes/[slug]` 移走——export 模式禁止"空参数的动态路由"

`next.config.ts`：`BUILD_TARGET=static` 时才 `output:'export' + trailingSlash`；`BASE_PATH=/myblog`；`images.unoptimized=true`；`env.NEXT_PUBLIC_BASE_PATH` 内联给 `lib/asset.ts`。

workflow：`.github/workflows/deploy.yml`（build 后 `actions/deploy-pages`）。

**中文题目路径**：`generateStaticParams` 必须返回**原始中文名**（别 encodeURIComponent，否则目录名变成字面的 `%E8%AE%A1...`，线上 404）。

---

## 五、已知的坑（都真实踩过）

| 坑 | 症状 | 解法 |
|---|---|---|
| Turbopack 样式缓存 | 改了 globals.css 页面不变 | 删 `.next` 重启 dev |
| dev server 僵尸进程 | 端口被占、请求超时、无法起第二个 | `Get-NetTCPConnection -LocalPort 3000` 找 PID 杀掉，再 `npm run dev` |
| `'use client'` 不在第一行 | 组件静默变成服务端组件、页面崩 | 永远是文件第一句 |
| 客户端组件 import 服务端组件 | `Can't resolve 'fs'` | 保持 MediaStrip 只被服务端引用 |
| github.com:443 被墙 | `git push` 报 Connection was reset | 重试 2-3 次；不行走 `gh api -X PUT repos/.../contents/<path>`（base64 提交，api.github.com 可用）；或用 codeload tarball 恢复工作区 |
| `git fetch` 失败后 `git reset --hard origin/main` | 工作区被过期引用回退 | fetch 成功前**不要** reset |
| Pages 部署连续失败 | `Deployment failed, try again later`（deployment_queued 反复） | 取消发布再启用：`gh api -X DELETE repos/.../pages` → `gh api -X POST .../pages -f build_type=workflow` → 重跑 workflow |
| 首页闪一下才出进站画面 | 进站画面写成客户端组件/beforeInteractive | 必须 SSR + body 最前面真内联 script |
| 图片 404 | 路径没补 basePath | 所有 public 资源用 `asset()`；正文 img 走 PostBody 映射 |

---

## 六、常用命令

```powershell
npm run dev                  # 本地（localhost:3000，后台 /admin/login）
npm run check                # tsc --noEmit
npm run build                # 本地生产构建（非静态）
npm run verify               # 体检：本地 29 项 / 线上静态模式自动切换
npm run publish -- "说明"    # 一键：检查→提交→推送→等部署（deploy/publish.ps1）
```

验证脚本 `scripts/verify.mjs` 会**自动探测模式**：探测 `/api/site` 是否 200 来区分本地服务器和线上静态站，静态站只查页面/配图/画廊数据。

推送失败时的 API 提交模板：

```powershell
$b64=[Convert]::ToBase64String([IO.File]::ReadAllBytes("文件路径"))
gh api -X PUT "repos/oAo-o11o/myblog/contents/<url编码路径>" -f "message=说明" -f "content=$b64" -f "branch=main" -f "sha=<现有sha>"
```

---

## 七、不要做的事（已经决定过）

- 浅色主题、亮色模式切换
- 页面动画、视差、粒子（"去掉动态"是明确指令；进站画面是唯一例外）
- 评论系统 / 点赞 / 阅读数（要后端或第三方，毁掉纯静态）
- 后端搜索（内容少，客户端过滤够用；等 30 篇再说）
- tags 字段复活（topics 已取代）
- 压缩用户图片（明确不要；可以加"展示用副本"，但别动原图）
- 把 admin 搬上线（线上是只读成品）
- `next/image` 的优化器（静态导出必须 unoptimized）

## 八、当前状态快照（2026-11）

- 线上：https://oao-o11o.github.io/myblog/ （root 有跳转仓库）
- 内容：文章 2 篇（《万一》《数轴上的一段》）、想法 3 条（1 条抄录 + 2 条生活）
- 题目：自我困境 / 选择 / 生活；「选择」有引言
- 皮肤：olive；背景图：`04-white-hydrangea-minimal.webp`（hero 段渐隐，非整页）
- 待办（按站主意愿排序）：草稿态、相关条目、归档页、访问统计
