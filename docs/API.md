# 接口约定 · API contract

状态：草案 v0.2（2026-12-09），读取接口已按 `backend/` 的真实生成结果写好；12/13 开工会过一遍，12/19 定稿。**只由后端负责人修改。**\
Status: draft v0.2 (2026-12-09); the read endpoints match what `backend/` actually generates. Reviewed at the 12/13 kickoff, final on 12/19. **Only the backend owner edits this.**

前端只通过这些接口拿数据，不直接读 `content/` 目录。\
The frontend gets data only from these endpoints and never reads `content/` directly.

- **读取接口**（GET）：构建时生成的静态 JSON 文件，和网站同域名，**路径带 `.json` 后缀**（如 `/api/apps.json`）。\
  **Read endpoints** (GET): static JSON files generated at build time, on the same domain as the site, **with a `.json` suffix** (e.g. `/api/apps.json`).
- **写入接口**（POST）：Cloudflare Worker，第 3 阶段（01/05 起）可用，路径不带后缀。\
  **Write endpoints** (POST): a Cloudflare Worker, available from phase 3 (01/05), with no suffix.
- 字段的 TypeScript 类型在 [`backend/src/build.ts`](../backend/src/build.ts) 开头（`AppSummary`、`AppDetail`、`StorySummary`），前端用 TypeScript 可以照抄。\
  TypeScript types for every field are at the top of [`backend/src/build.ts`](../backend/src/build.ts) (`AppSummary`, `AppDetail`, `StorySummary`); a TypeScript frontend can copy them.

## 本地开发 · Local development

```bash
cd backend
npm ci            # 第一次 · first time
npm run dev:api   # http://localhost:4000/api/apps.json
```

- 改了 `content/` 会自动重新生成，刷新就能看到。\
  Changes to `content/` rebuild automatically; just refresh.
- 已开 CORS，前端开发服务器（任意端口）可以直接请求。\
  CORS is on, so a frontend dev server on any port can call it.
- 换端口：`PORT=5000 npm run dev:api`。\
  Another port: `PORT=5000 npm run dev:api`.
- 只想生成文件：`npm run build:api`，输出到 `backend/dist/`（`api/`、`media/`、`_headers`）。\
  Files only: `npm run build:api` writes to `backend/dist/` (`api/`, `media/`, `_headers`).

## 通用 · General

- 编码 UTF-8，返回 JSON。\
  UTF-8, JSON responses.
- **图片地址以 `/media/` 开头**（同域名），前端直接放进 `src`；部署时设了 `SITE_URL` 会变成完整地址。\
  **Image URLs start with `/media/`** (same domain) and go straight into `src`; with `SITE_URL` set at deploy time they become absolute.
- 没有值的链接是空字符串 `""`，前端要判断空的不显示。\
  Missing links are empty strings `""`; the frontend should hide them.
- 列表接口带 `generatedAt`（生成时间，UTC）。\
  List endpoints include `generatedAt` (build time, UTC).
- 不存在的地址返回 404。\
  Unknown paths return 404.
- 出错时（本地服务器和写入接口）统一返回，`message` 中英双语，字段错误时多一个 `issues`：\
  Errors (local server and write API) share one shape: `message` is bilingual, and field errors add `issues`:

```json
{
  "error": {
    "code": "invalid_request",
    "message": { "zh": "有字段没填对", "en": "some fields are invalid" },
    "issues": [{ "field": "links.web", "message": { "zh": "要么留空，要么填完整的 https:// 链接", "en": "leave empty or use a full https:// URL" } }]
  }
}
```

## 读取接口 · Read endpoints

### `GET /api/apps.json`

全部作品，卡片用的精简信息（下面叫「作品卡片」）。\
All apps with the compact info a card needs (called an "app card" below).

```json
{
  "apps": [
    {
      "slug": "example-app",
      "name": "示例 App",
      "type": "app",
      "category": "health",
      "platforms": ["ios", "web"],
      "tags": ["日记", "情绪"],
      "tagline": "App 样例：照着它填你自己的作品",
      "icon": "/media/example-app/icon.png",
      "status": "live",
      "featured": false,
      "hasStory": true,
      "hasVideo": false,
      "makers": [{ "id": "example-maker", "name": "示例开发者", "avatar": "/media/makers/example-maker.png" }],
      "updatedAt": "2026-12-09"
    }
  ],
  "generatedAt": "2026-12-09T12:00:00Z"
}
```

- 默认顺序：`featured` 的在前 → 已上线、测试中、即将上线 → 更新时间新的在前。\
  Default order: `featured` first → live, beta, coming soon → most recently updated first.
- 筛选（按类型、细分区、平台）第一版由前端做。\
  In v1 the frontend does the filtering (by type, category, platform).

### `GET /api/apps/{slug}.json`

一个作品的全部信息，详情页一次拿全。\
Everything about one app, so the detail page needs a single request.

```json
{
  "app": {
    "...": "DATA_SCHEMA.md 里的全部作品字段，图片换成地址；tags、screenshots 没填时是 []，featured 没填时是 false · every app field from DATA_SCHEMA.md with images as URLs; tags and screenshots default to [], featured to false",
    "videoEmbed": {
      "bilibili": "https://player.bilibili.com/player.html?bvid=BV1xx411c7mD&autoplay=0",
      "youtube": null
    },
    "hasStory": true,
    "hasVideo": true,
    "makers": [
      {
        "id": "example-maker",
        "name": "示例开发者",
        "avatar": "/media/makers/example-maker.png",
        "bio": "……",
        "links": { "github": "", "xiaohongshu": "", "website": "" }
      }
    ],
    "story": {
      "title": "一句吸引人的标题",
      "quote": "想对用户说的一句话",
      "publishedAt": "2026-12-26",
      "html": "<h2>为什么做它</h2>\n<p>……</p>\n"
    },
    "related": ["作品卡片，最多 4 个 · app cards, at most 4"]
  }
}
```

- `videoEmbed`：直接放进 `<iframe src>` 的播放器地址。`b23.tv` 短链接解析不了，是 `null`，这时用 `video` 里的原链接做跳转。\
  `videoEmbed`: player URLs ready for `<iframe src>`. `b23.tv` short links can't be resolved and give `null`; link to the original URL in `video` instead.
- `story`：没有故事时为 `null`。`html` 已经转好、安全（作者写的 HTML 标签会被转义），可以直接插入页面，样式由前端定。\
  `story`: `null` when there's no story. `html` is already converted and safe (author HTML is escaped), ready to insert; the frontend styles it.
- `miniprogram`：小程序是 `{ "platform": "wechat", "qrcode": "/media/<slug>/qrcode.png" }`，App 是 `null`。\
  `miniprogram`: `{ "platform": "wechat", "qrcode": "/media/<slug>/qrcode.png" }` for mini programs, `null` for apps.
- `related`：同细分区的其他作品卡片，按默认顺序，最多 4 个。\
  `related`: other app cards in the same category, in default order, at most 4.

### `GET /api/stories.json`

故事列表，按 `publishedAt` 倒序。首页「本周故事」取第一条。\
All stories, newest `publishedAt` first. The home page's "Story of the week" is the first one.

```json
{
  "stories": [
    {
      "slug": "example-app",
      "title": "一句吸引人的标题",
      "quote": "想对用户说的一句话",
      "publishedAt": "2026-12-26",
      "appName": "示例 App",
      "icon": "/media/example-app/icon.png",
      "cover": "/media/example-app/1.webp",
      "makers": [{ "id": "example-maker", "name": "示例开发者", "avatar": "/media/makers/example-maker.png" }]
    }
  ],
  "generatedAt": "2026-12-09T12:00:00Z"
}
```

- `cover`：作品的第一张截图，没有截图就用图标。\
  `cover`: the app's first screenshot, or its icon if there are none.

### `GET /api/makers.json`

全部开发者（关于页用）。\
All makers (for the About page).

```json
{
  "makers": [
    { "id": "example-maker", "name": "示例开发者", "avatar": "/media/makers/example-maker.png", "bio": "……", "appCount": 3 }
  ],
  "generatedAt": "2026-12-09T12:00:00Z"
}
```

### `GET /api/makers/{id}.json`

```json
{
  "maker": {
    "id": "example-maker",
    "name": "示例开发者",
    "avatar": "/media/makers/example-maker.png",
    "bio": "……",
    "links": { "github": "", "xiaohongshu": "", "website": "" }
  },
  "apps": ["作品卡片，按默认顺序 · app cards in default order"]
}
```

### `GET /api/meta.json`

类型、细分区、平台、状态的中英文名，前端不要自己写死。\
Chinese and English names for types, categories, platforms and statuses; the frontend should never hard-code them.

```json
{
  "types": [{ "id": "app", "name": "App", "nameEn": "App" }, { "id": "miniprogram", "name": "小程序", "nameEn": "Mini program" }],
  "categories": [{ "id": "game", "name": "游戏", "nameEn": "Games" }],
  "platforms": [{ "id": "ios", "name": "iOS", "nameEn": "iOS" }],
  "statuses": [{ "id": "live", "name": "已上线", "nameEn": "Live" }],
  "generatedAt": "2026-12-09T12:00:00Z"
}
```

（上面只列了每类的第一个，完整列表看生成结果。）\
(Only the first item of each list is shown; see the generated file for all of them.)

## 写入接口（代码已完成，01/05 部署上线） · Write endpoints (code done, deployed 01/05)

Cloudflare Worker + D1，代码在 `backend/src/worker/`，表结构在 `backend/migrations/`。线上和网站同域名，不需要跨域。\
A Cloudflare Worker + D1; code in `backend/src/worker/`, tables in `backend/migrations/`. In production it shares the site's domain, so no CORS is needed.

本地开发（端口 8787）：\
Local development (port 8787):

```bash
cd backend
cp .dev.vars.example .dev.vars   # 第一次 · first time
npm run db:migrate:local         # 第一次，或者 migrations/ 有新文件时 · first time, or when migrations/ has new files
npm run dev:worker               # http://localhost:8787/api/submissions
```

本地已允许 `localhost` 任意端口跨域。\
Locally, CORS allows any `localhost` port.

### `POST /api/submissions`

外部开发者投稿。投稿进 D1，人工审核通过后由我们录入 `content/`。`Content-Type: application/json`。\
Submissions from outside developers. They go into D1, and after a manual review we add them to `content/`. `Content-Type: application/json`.

请求 · Request:

```json
{
  "name": "作品名",
  "type": "app",
  "category": "tools",
  "tagline": "一句话介绍",
  "links": { "web": "https://…" },
  "video": "https://www.bilibili.com/video/…",
  "storyDraft": "开发者故事初稿，可选",
  "contact": "联系方式（邮箱或微信号）",
  "website": ""
}
```

| 字段<br>Field | 必填<br>Required | 规则<br>Rules |
|---|---|---|
| `name` | 是<br>Yes | 最多 30 字<br>At most 30 characters |
| `type` | 是<br>Yes | `app` 或 `miniprogram`<br>`app` or `miniprogram` |
| `category` | 是<br>Yes | 同 DATA_SCHEMA 的细分区<br>Same categories as DATA_SCHEMA |
| `tagline` | 是<br>Yes | 最多 30 字<br>At most 30 characters |
| `links` | 否<br>No | `appStore`、`googlePlay`、`web`、`tryOnline`，都要 `https://`<br>All must be `https://` |
| `video` | 否<br>No | B 站或 YouTube 链接<br>A Bilibili or YouTube link |
| `storyDraft` | 否<br>No | 最多 3000 字<br>At most 3000 characters |
| `contact` | 是<br>Yes | 最多 100 字<br>At most 100 characters |
| `website` | 否<br>No | **防机器人的隐藏字段**：表单里放一个用户看不见的输入框，名字叫 website，真人不会填；填了的请求会假装成功但不保存<br>**Honeypot**: a hidden input named website that humans never see or fill; requests that fill it get a fake success and nothing is stored |

响应 · Responses:

| 状态码<br>Status | 含义<br>Meaning |
|---|---|
| `201` | `{ "id": "sub_…", "status": "pending" }` |
| `400` | 字段错误，`issues` 里逐个说明（中英双语），可以直接显示在对应输入框下面<br>Invalid fields; `issues` explains each one in both languages, ready to show under the matching input |
| `413` | 请求超过 16KB<br>Body over 16KB |
| `415` | 不是 JSON<br>Not JSON |
| `429` | 同一 IP 一小时内超过 5 次，`Retry-After` 头给出秒数<br>More than 5 from one IP within an hour; the `Retry-After` header gives the seconds to wait |

- 联系方式只给审核的人看，不会公开。限流只保存 IP 加盐后的哈希，1 天后删除。\
  Contact details are seen only by reviewers and never published. Rate limiting stores only salted IP hashes, deleted after 1 day.

### `POST /api/events`

统计点击，不需要登录，不记录个人信息（只按天累计次数）。\
Click stats: no login and no personal data (daily counters only).

请求 · Request:

```json
{ "type": "click_download", "slug": "example-app", "target": "appStore" }
```

- `type`：`view_app`、`click_download`、`click_try`、`play_video`。
- `target`（可选 · optional）：`appStore`、`googlePlay`、`web`、`tryOnline`、`miniprogram`、`bilibili`、`youtube`。
- 响应 `204`，没有内容；格式错误返回 `400`。\
  Responds `204` with no body; `400` for a malformed request.
- 推荐用 `navigator.sendBeacon("/api/events", JSON.stringify({...}))`，页面跳走也能发出去（发出的是 `text/plain`，这个接口接受）。\
  Prefer `navigator.sendBeacon("/api/events", JSON.stringify({...}))`, which still sends when the page navigates away (it sends `text/plain`, which this endpoint accepts).

## 版本和改动 · Versioning and changes

- 接口格式一旦定稿，只加字段，不删字段、不改字段含义。\
  Once final, the format only gains fields; fields are never removed or given a new meaning.
- 必须做破坏性改动时，后端提前在群里通知，和前端组约好一起改。\
  If a breaking change is unavoidable, the backend announces it in the group chat ahead of time and agrees with the frontend group to change together.
