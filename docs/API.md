# 接口约定

状态：草案 v0.1（2026-12-09），12/19 定稿。**只由后端负责人修改。**

前端只通过这些接口拿数据，不直接读 `content/` 目录。

- **读取接口**（GET）：第一版是构建时生成的静态 JSON 文件，和网站同域名。静态文件是否带 `.json` 后缀（如 `/api/apps.json`），12/19 定稿时确定。
- **写入接口**（POST）：Cloudflare Worker，第 3 阶段（01/05 起）可用。

在接口做好之前，前端可以直接用 `content/` 里的样例数据按下面的格式写假数据开发。

## 通用

- 编码 UTF-8，返回 JSON。
- 图片路径都是完整 URL，前端直接用。
- 出错时返回：

```json
{ "error": { "code": "not_found", "message": "作品不存在" } }
```

## 读取接口

### `GET /api/apps`

全部作品的列表（卡片用的精简信息）。筛选和排序第一版由前端做。

```json
{
  "apps": [
    {
      "slug": "example-app",
      "name": "示例 App",
      "type": "app",
      "category": "health",
      "platforms": ["ios", "web"],
      "tagline": "一句话介绍",
      "icon": "https://<域名>/media/example-app/icon.png",
      "status": "live",
      "featured": false,
      "hasStory": true,
      "hasVideo": true,
      "updatedAt": "2026-12-09"
    }
  ],
  "generatedAt": "2026-12-09T12:00:00Z"
}
```

### `GET /api/apps/{slug}`

一个作品的全部信息，包括开发者和故事，详情页一次拿全。

```json
{
  "app": {
    "slug": "example-app",
    "name": "示例 App",
    "...": "DATA_SCHEMA.md 里的全部作品字段，图片换成完整 URL",
    "makers": [
      { "id": "example-maker", "name": "示例开发者", "avatar": "https://…", "bio": "…" }
    ],
    "story": {
      "title": "一句吸引人的标题",
      "quote": "想对用户说的一句话",
      "publishedAt": "2026-12-26",
      "html": "<h2>为什么做它</h2><p>……</p>"
    },
    "related": ["another-app", "third-app"]
  }
}
```

- 没有故事时 `story` 为 `null`。
- `related`：同细分区的其他作品 slug，最多 4 个。

### `GET /api/stories`

故事列表，按 `publishedAt` 倒序。

```json
{
  "stories": [
    {
      "slug": "example-app",
      "title": "一句吸引人的标题",
      "quote": "想对用户说的一句话",
      "publishedAt": "2026-12-26",
      "appName": "示例 App",
      "icon": "https://…",
      "cover": "https://…",
      "makers": [{ "id": "example-maker", "name": "示例开发者", "avatar": "https://…" }]
    }
  ]
}
```

首页「本周故事」取第一条。

### `GET /api/makers/{id}`

```json
{
  "maker": { "id": "example-maker", "name": "示例开发者", "avatar": "https://…", "bio": "…", "links": {} },
  "apps": [ "与 /api/apps 里相同的精简作品信息" ]
}
```

### `GET /api/meta`

分类和平台的中文名，前端不要自己写死。

```json
{
  "types": [{ "id": "app", "name": "App" }, { "id": "miniprogram", "name": "小程序" }],
  "categories": [{ "id": "game", "name": "游戏" }, { "id": "devtools", "name": "开发者工具" }],
  "platforms": [{ "id": "ios", "name": "iOS" }, { "id": "wechat", "name": "微信小程序" }]
}
```

## 写入接口（01/05 起可用）

### `POST /api/submissions`

外部开发者投稿。投稿进 D1，人工审核通过后由我们录入 `content/`。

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
  "contact": "联系方式（邮箱或微信号）"
}
```

响应 `201`：

```json
{ "id": "sub_123", "status": "pending" }
```

- 必填：`name`、`type`、`category`、`tagline`、`contact`。
- 限流：同一 IP 每小时最多 5 次。
- 联系方式只给审核的人看，不会公开。

### `POST /api/events`

统计点击，不需要登录，不记录个人信息。

请求：

```json
{ "type": "click_download", "slug": "example-app", "target": "appStore" }
```

`type` 取值：`view_app`、`click_download`、`click_try`、`play_video`。响应 `204`，没有内容。

## 版本和改动

- 接口格式一旦定稿，只加字段，不删字段、不改字段含义。
- 必须做破坏性改动时，后端提前在群里通知，和前端组约好一起改。
