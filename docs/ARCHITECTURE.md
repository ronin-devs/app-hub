# 架构 · Architecture

状态：草案 v0.1（2026-12-09）。后端部分由后端负责人定；前端技术栈由前端组定，定了写进 DECISIONS.md。\
Status: draft v0.1 (2026-12-09). The backend owner decides the backend; the frontend group decides the frontend stack and records it in DECISIONS.md.

## 1. 核心思路：数据即文件，接口先行 · Core idea: data as files, API first

```
content/ 里的 JSON 和 Markdown（作者用 PR 提交）
JSON and Markdown in content/ (committed by authors through PRs)
        │  构建时校验 + 生成 · validated and built at build time
        ▼
/api/*.json（静态接口文件 · static API files）  ←── 前端只通过这些接口拿数据 · the frontend's only data source
        │  第二阶段换成真后端，接口地址和格式不变 · later swapped for a real backend, same URLs and format
        ▼
Cloudflare Workers + D1（投稿、统计等需要写入的功能 · writes such as submissions and stats）
```

- **一个作品一个文件**：每个作者只改自己的文件，基本不会冲突，也不需要数据库。\
  **One file per app**: each author edits only their own files, so conflicts are rare and no database is needed.
- **前端只认接口**：不直接读 `content/` 目录。第一版接口是构建时生成的静态 JSON 文件，以后换成真后端，前端不用改。\
  **The frontend only knows the API**: it never reads `content/` directly. v1's API is static JSON generated at build time; when a real backend replaces it, the frontend doesn't change.
- **需要写入的功能**（投稿、点击统计）才用真后端。\
  **Only writes** (submissions, click stats) use a real backend.

## 2. 仓库结构 · Repository layout

```
app-hub/
├── docs/                文档 · docs
├── content/
│   ├── apps/<slug>.json       作品信息 · app info
│   ├── stories/<slug>.md      开发者故事 · developer story
│   ├── makers/<id>.json       开发者信息 · maker info
│   └── media/<slug>/          图标、截图、小程序码（视频不放这里） · icons, screenshots, QR codes (no videos)
├── backend/             后端：校验、静态接口生成、写入接口 Worker · backend: validation, static API build, write-API Worker
├── frontend/            前端：技术栈由前端组定 · frontend: stack chosen by the frontend group
└── progress/            每人一个进度文件 · one progress file per person
```

前端和后端在同一个仓库，但各管各的目录。\
Frontend and backend share one repository but each owns its own directory.

## 3. 后端分阶段 · Backend phases

| 阶段<br>Phase | 内容<br>Scope | 时间<br>When | 进度<br>Status |
|---|---|---|---|
| 1 | 数据格式 + 校验脚本（JSON 写错时报出哪个字段错了）<br>Data format + validator (points to the wrong field) | M0 前（12/19）<br>Before M0 (12/19) | 已完成<br>Done |
| 2 | 生成静态接口 `/api/*.json` + 故事 Markdown 转 HTML<br>Static API `/api/*.json` + story Markdown to HTML | M1 前（12/26）<br>Before M1 (12/26) | 代码已完成，待部署<br>Code done, not deployed |
| 3 | Cloudflare Worker：`POST /api/submissions` 投稿、`POST /api/events` 点击统计，数据存 D1<br>Cloudflare Worker: submissions and click stats, stored in D1 | M3 前（01/09）<br>Before M3 (01/09) | 代码已完成，待部署<br>Code done, not deployed |
| 4（第二版 · v2） | 投稿审核后台、点赞收藏、登录<br>Review dashboard, likes and favorites, accounts | 上线后<br>After launch | — |

## 4. 前端约束（技术栈自选，但要满足这些） · Frontend constraints (any stack, but these hold)

- 只通过 [API.md](API.md) 里的接口拿数据。\
  Get data only from the endpoints in [API.md](API.md).
- 能静态部署到 Cloudflare Pages（静态导出或 Pages 支持的框架都行）。\
  Deployable to Cloudflare Pages (a static export or any framework Pages supports).
- 手机（375px）、平板（768px）、电脑（1280px）都能用。\
  Works on phone (375px), tablet (768px) and desktop (1280px).
- 详情页顺序按 PRD：视频 → 下载 / 试玩 → 故事。\
  Detail page order follows the PRD: video → download / try → story.
- 视频用 B 站 / YouTube 的嵌入播放器，不自己托管视频。\
  Videos use the Bilibili / YouTube embedded players; we never host video ourselves.

## 5. 部署 · Deployment

| 部分<br>Part | 平台<br>Platform | 说明<br>Notes |
|---|---|---|
| 前端 + 静态接口<br>Frontend + static API | Cloudflare Pages（免费 · free） | 合进 main 自动上线，每个 PR 自动生成预览链接；构建时先跑 `backend` 的 `npm run build:api`，再把 `backend/dist/` 里的 `api/`、`media/`、`_headers` 合进前端的输出目录<br>Merging to main deploys automatically and every PR gets a preview link; the build runs `npm run build:api` in `backend` first, then merges `api/`, `media/` and `_headers` from `backend/dist/` into the frontend's output folder |
| 写入接口<br>Write API | Cloudflare Workers + D1 | 和 Pages 同一个域名，走 `/api/` 路径<br>Same domain as Pages, under `/api/` |
| 图片<br>Images | 先放仓库 `content/media/`，太多了再搬到 R2<br>In the repo under `content/media/` for now; moved to R2 if there are too many | 每张截图小于 300KB<br>Each screenshot under 300KB |
| 视频<br>Video | B 站（国内）/ YouTube<br>Bilibili (China) / YouTube | 仓库里只存链接<br>Only links in the repo |

**已知问题**：Cloudflare 在国内访问不太稳定。以后主要面向国内用户的话，要考虑国内服务器和 ICP 备案（见 DECISIONS.md 待讨论）。\
**Known issue**: Cloudflare is not always reliable from mainland China. If we mainly target users in China, we'll need servers there and an ICP filing (see "To discuss" in DECISIONS.md).

## 6. 密钥 · Secrets

- 本地放 `.env.local` 或 `backend/.dev.vars`（都已在 `.gitignore`），线上放 Cloudflare 的环境变量和 secret。\
  Locally in `.env.local` or `backend/.dev.vars` (both in `.gitignore`); in production as Cloudflare environment variables and secrets.
- 不进仓库，不写进代码，不发到群里。\
  Never in the repo, never in code, never in the group chat.
