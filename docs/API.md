# 接口约定

状态：草案 v0.2（2026-12-09），读取接口已按 `backend/` 的真实生成结果写好；12/13 开工会过一遍，12/19 定稿。**只由后端负责人修改。**

前端只通过这些接口拿数据，不直接读 `content/` 目录。

- **读取接口**（GET）：构建时生成的静态 JSON 文件，和网站同域名，**路径带 `.json` 后缀**（如 `/api/apps.json`）。
- **写入接口**（POST）：Cloudflare Worker，第 3 阶段（01/05 起）可用，路径不带后缀。
- 字段的 TypeScript 类型在 [`backend/src/build.ts`](../backend/src/build.ts) 开头（`AppSummary`、`AppDetail`、`StorySummary`），前端用 TypeScript 可以照抄。

## 本地开发

```bash
cd backend
npm ci            # 第一次
npm run dev:api   # http://localhost:4000/api/apps.json
```

- 改了 `content/` 会自动重新生成，刷新就能看到。
- 已开 CORS，前端开发服务器（任意端口）可以直接请求。
- 换端口：`PORT=5000 npm run dev:api`。
- 只想生成文件：`npm run build:api`，输出到 `backend/dist/`（`api/`、`media/`、`_headers`）。

## 通用

- 编码 UTF-8，返回 JSON。
- **图片地址以 `/media/` 开头**（同域名），前端直接放进 `src`；部署时设了 `SITE_URL` 会变成完整地址。
- 没有值的链接是空字符串 `""`，前端要判断空的不显示。
- 列表接口带 `generatedAt`（生成时间，UTC）。
- 不存在的地址返回 404。
- 出错时（本地服务器和写入接口）统一返回，`message` 中英双语，字段错误时多一个 `issues`：

```json
{
  "error": {
    "code": "invalid_request",
    "message": { "zh": "有字段没填对", "en": "some fields are invalid" },
    "issues": [{ "field": "links.web", "message": { "zh": "要么留空，要么填完整的 https:// 链接", "en": "leave empty or use a full https:// URL" } }]
  }
}
```

## 读取接口

### `GET /api/apps.json`

全部作品，卡片用的精简信息（下面叫「作品卡片」）。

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

- 默认顺序：`featured` 的在前 → 已上线、测试中、即将上线 → 更新时间新的在前。
- 筛选（按类型、细分区、平台）第一版由前端做。

### `GET /api/apps/{slug}.json`

一个作品的全部信息，详情页一次拿全。

```json
{
  "app": {
    "...": "DATA_SCHEMA.md 里的全部作品字段，图片换成地址；tags、screenshots 没填时是 []，featured 没填时是 false",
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
    "related": ["作品卡片，最多 4 个"]
  }
}
```

- `videoEmbed`：直接放进 `<iframe src>` 的播放器地址。`b23.tv` 短链接解析不了，是 `null`，这时用 `video` 里的原链接做跳转。
- `story`：没有故事时为 `null`。`html` 已经转好、安全（作者写的 HTML 标签会被转义），可以直接插入页面，样式由前端定。
- `miniprogram`：小程序是 `{ "platform": "wechat", "qrcode": "/media/<slug>/qrcode.png" }`，App 是 `null`。
- `related`：同细分区的其他作品卡片，按默认顺序，最多 4 个。

### `GET /api/stories.json`

故事列表，按 `publishedAt` 倒序。首页「本周故事」取第一条。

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

- `cover`：作品的第一张截图，没有截图就用图标。

### `GET /api/makers.json`

全部开发者（关于页用）。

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
  "apps": ["作品卡片，按默认顺序"]
}
```

### `GET /api/meta.json`

类型、细分区、平台、状态的中英文名，前端不要自己写死。

```json
{
  "types": [{ "id": "app", "name": "App", "nameEn": "App" }, { "id": "miniprogram", "name": "小程序", "nameEn": "Mini program" }],
  "categories": [{ "id": "game", "name": "游戏", "nameEn": "Games" }],
  "platforms": [{ "id": "ios", "name": "iOS", "nameEn": "iOS" }],
  "statuses": [{ "id": "live", "name": "已上线", "nameEn": "Live" }],
  "generatedAt": "2026-12-09T12:00:00Z"
}
```

（上面只列了每类的第一个，完整列表看生成结果。）

## 写入接口（代码已完成，01/05 部署上线）

Cloudflare Worker + D1，代码在 `backend/src/worker/`，表结构在 `backend/migrations/`。线上和网站同域名，不需要跨域。

本地开发（端口 8787）：

```bash
cd backend
cp .dev.vars.example .dev.vars   # 第一次
npm run db:migrate:local         # 第一次，或者 migrations/ 有新文件时
npm run dev:worker               # http://localhost:8787/api/submissions
```

本地已允许 `localhost` 任意端口跨域。

### `POST /api/submissions`

外部开发者投稿。投稿进 D1，人工审核通过后由我们录入 `content/`。`Content-Type: application/json`。

请求：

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

| 字段 | 必填 | 规则 |
|---|---|---|
| `name` | 是 | 最多 30 字 |
| `type` | 是 | `app` 或 `miniprogram` |
| `category` | 是 | 同 DATA_SCHEMA 的细分区 |
| `tagline` | 是 | 最多 30 字 |
| `links` | 否 | `appStore`、`googlePlay`、`web`、`tryOnline`，都要 `https://` |
| `video` | 否 | B 站或 YouTube 链接 |
| `storyDraft` | 否 | 最多 3000 字 |
| `contact` | 是 | 最多 100 字 |
| `website` | 否 | **防机器人的隐藏字段**：表单里放一个用户看不见的输入框，名字叫 website，真人不会填；填了的请求会假装成功但不保存 |

响应：

| 状态码 | 含义 |
|---|---|
| `201` | `{ "id": "sub_…", "status": "pending" }` |
| `400` | 字段错误，`issues` 里逐个说明（中英双语），可以直接显示在对应输入框下面 |
| `413` | 请求超过 16KB |
| `415` | 不是 JSON |
| `429` | 同一 IP 一小时内超过 5 次，`Retry-After` 头给出秒数 |

- 联系方式只给审核的人看，不会公开。限流只保存 IP 加盐后的哈希，1 天后删除。

### `POST /api/events`

统计点击，不需要登录，不记录个人信息（只按天累计次数）。

请求：

```json
{ "type": "click_download", "slug": "example-app", "target": "appStore" }
```

- `type`：`view_app`、`click_download`、`click_try`、`play_video`。
- `target`（可选）：`appStore`、`googlePlay`、`web`、`tryOnline`、`miniprogram`、`bilibili`、`youtube`。
- 响应 `204`，没有内容；格式错误返回 `400`。
- 推荐用 `navigator.sendBeacon("/api/events", JSON.stringify({...}))`，页面跳走也能发出去（发出的是 `text/plain`，这个接口接受）。

## 版本和改动

- 接口格式一旦定稿，只加字段，不删字段、不改字段含义。
- 必须做破坏性改动时，后端提前在群里通知，和前端组约好一起改。
