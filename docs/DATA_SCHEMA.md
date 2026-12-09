# 数据格式

状态：草案 v0.1（2026-12-09），12/16 定稿。**只由后端负责人修改**，改动要在群里通知前端组。

所有作品数据都在 `content/` 里：一个作品一个文件，作者只改自己的。样例：`example-app`（App）、`example-miniprogram`（小程序）、`example-coming`（即将上线），都放在 `content/` 对应目录里。复制最像你作品的那个改。样例上线前会删掉。

## 1. 作品：`content/apps/<slug>.json`

```json
{
  "slug": "example-app",
  "name": "示例 App",
  "type": "app",
  "category": "health",
  "tags": ["日记", "情绪"],
  "platforms": ["ios", "web"],
  "tagline": "一句话介绍",
  "description": "详细介绍",
  "icon": "media/example-app/icon.png",
  "screenshots": ["media/example-app/1.webp"],
  "video": { "bilibili": "", "youtube": "" },
  "links": { "appStore": "", "googlePlay": "", "web": "", "tryOnline": "" },
  "miniprogram": null,
  "makers": ["example-maker"],
  "status": "live",
  "featured": false,
  "createdAt": "2026-12-09",
  "updatedAt": "2026-12-09"
}
```

| 字段 | 必填 | 规则 |
|---|---|---|
| `slug` | 是 | 小写字母、数字、连字符；全站唯一；和文件名一致；也是网址 `/apps/<slug>` |
| `name` | 是 | 作品名，30 字以内 |
| `type` | 是 | `app` 或 `miniprogram` |
| `category` | 是 | `game` `health` `tools` `study` `life` `social` `devtools` 之一 |
| `tags` | 否 | 最多 5 个，每个 10 字以内 |
| `platforms` | 是 | 至少 1 个：`ios` `android` `web` `wechat` `alipay` |
| `tagline` | 是 | 一句话介绍，30 字以内 |
| `description` | 是 | 详细介绍，300 字以内 |
| `icon` | 是 | 相对 `content/` 的路径，512×512 PNG |
| `screenshots` | 否 | 最多 5 张，WebP 或 PNG，每张小于 300KB |
| `video` | 上线前必填 | 至少一个链接；30–60 秒演示；视频不放仓库 |
| `links` | 否 | 没有的留空字符串；`tryOnline` 是在线试玩地址（网页版、H5 小游戏） |
| `miniprogram` | 小程序必填 | `{ "platform": "wechat", "qrcode": "media/<slug>/qr.png" }`；App 填 `null` |
| `makers` | 是 | 开发者 id 列表，对应 `content/makers/<id>.json` |
| `status` | 是 | `live` 已上线、`beta` 测试中、`coming` 即将上线 |
| `featured` | 否 | 是否上首页精选，默认 `false`，由负责人决定，作者不要自己改 |
| `createdAt` / `updatedAt` | 是 | `YYYY-MM-DD` |

故事不在这个文件里：系统按 `slug` 自动找 `content/stories/<slug>.md`。

## 2. 开发者：`content/makers/<id>.json`

```json
{
  "id": "example-maker",
  "name": "示例开发者",
  "avatar": "media/makers/example-maker.png",
  "bio": "一句话介绍自己，50 字以内",
  "links": { "github": "", "xiaohongshu": "", "website": "" }
}
```

`id` 规则同 `slug`；头像 256×256，小于 100KB。

## 3. 开发者故事：`content/stories/<slug>.md`

文件名和作品的 `slug` 一致。开头是 frontmatter，后面是 Markdown 正文。写法见 [STORY_GUIDE.md](STORY_GUIDE.md)。

```markdown
---
title: 一句吸引人的标题
quote: 想对用户说的一句话
publishedAt: 2026-12-26
---

正文 300–800 字……
```

| 字段 | 必填 | 规则 |
|---|---|---|
| `title` | 是 | 40 字以内 |
| `quote` | 是 | 60 字以内，详情页做成大字引用 |
| `publishedAt` | 是 | `YYYY-MM-DD`，故事列表按这个排序 |

## 4. 图片：`content/media/<slug>/`

- 每个作品一个文件夹，只放自己作品的图。
- 截图小于 300KB；超过的请先压缩成 WebP。
- 不放视频，不放原始设计稿。

## 5. 校验

改了 `content/` 的 PR 必须先通过校验。第一次用先装依赖（需要 Node 24）：

```bash
cd backend
npm ci
npm run validate
```

- 报错会指出**哪个文件、哪个字段、怎么改**，中英双语。
- `✗` 是错误，必须改完才能提 PR；`!` 是提醒（比如还没有视频或故事），上线前要处理。
- 只看一种语言：`npm run validate -- --lang zh` 或 `--lang en`。
- 上线前用 `npm run validate:strict`，提醒也算错误。

校验规则的代码在 `backend/src/schema.ts`，和本文档保持一致；改规则时两边一起改。
