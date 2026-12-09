# 架构

状态：草案 v0.1（2026-12-09）。后端部分由后端负责人定；前端技术栈由前端组定，定了写进 DECISIONS.md。

## 1. 核心思路：数据即文件，接口先行

```
content/ 里的 JSON 和 Markdown（作者用 PR 提交）
        │  构建时校验 + 生成
        ▼
/api/*.json（静态接口文件）  ←── 前端只通过这些接口拿数据
        │  第二阶段换成真后端，接口地址和格式不变
        ▼
Cloudflare Workers + D1（投稿、统计等需要写入的功能）
```

- **一个作品一个文件**：每个作者只改自己的文件，基本不会冲突，也不需要数据库。
- **前端只认接口**：不直接读 `content/` 目录。第一版接口是构建时生成的静态 JSON 文件，以后换成真后端，前端不用改。
- **需要写入的功能**（投稿、点击统计）才用真后端。

## 2. 仓库结构

```
app-hub/
├── docs/                文档
├── content/
│   ├── apps/<slug>.json       作品信息
│   ├── stories/<slug>.md      开发者故事
│   ├── makers/<id>.json       开发者信息
│   └── media/<slug>/          图标、截图、小程序码（视频不放这里）
├── backend/             后端：校验脚本、静态接口生成、Workers
├── frontend/            前端：技术栈由前端组定
└── progress/            每人一个进度文件
```

前端和后端在同一个仓库，但各管各的目录。

## 3. 后端分阶段

| 阶段 | 内容 | 时间 |
|---|---|---|
| 1 | 数据格式 + 校验脚本（JSON 写错时报出哪个字段错了） | M0 前（12/19） |
| 2 | 生成静态接口 `/api/*.json` + 故事 Markdown 转 HTML | M1 前（12/26） |
| 3 | Cloudflare Worker：`POST /api/submissions` 投稿、`POST /api/events` 点击统计，数据存 D1 | M3 前（01/09） |
| 4（第二版） | 投稿审核后台、点赞收藏、登录 | 上线后 |

## 4. 前端约束（技术栈自选，但要满足这些）

- 只通过 [API.md](API.md) 里的接口拿数据。
- 能静态部署到 Cloudflare Pages（静态导出或 Pages 支持的框架都行）。
- 手机（375px）、平板（768px）、电脑（1280px）都能用。
- 详情页顺序按 PRD：视频 → 下载 / 试玩 → 故事。
- 视频用 B 站 / YouTube 的嵌入播放器，不自己托管视频。

## 5. 部署

| 部分 | 平台 | 说明 |
|---|---|---|
| 前端 + 静态接口 | Cloudflare Pages（免费） | 合进 main 自动上线，每个 PR 自动生成预览链接；构建时先跑 `backend` 的 `npm run build:api`，再把 `backend/dist/` 里的 `api/`、`media/`、`_headers` 合进前端的输出目录 |
| 写入接口 | Cloudflare Workers + D1 | 和 Pages 同一个域名，走 `/api/` 路径 |
| 图片 | 先放仓库 `content/media/`，太多了再搬到 R2 | 每张截图小于 300KB |
| 视频 | B 站（国内）/ YouTube | 仓库里只存链接 |

**已知问题**：Cloudflare 在国内访问不太稳定。以后主要面向国内用户的话，要考虑国内服务器和 ICP 备案（见 DECISIONS.md 待讨论）。

## 6. 密钥

- 本地放 `.env.local`（已在 `.gitignore`），线上放 Cloudflare 的环境变量。
- 不进仓库，不写进代码，不发到群里。
