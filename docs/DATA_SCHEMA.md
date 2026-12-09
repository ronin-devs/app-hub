# 数据格式 · Data schema

状态：草案 v0.1（2026-12-09），12/16 定稿。**只由后端负责人修改**，改动要在群里通知前端组。\
Status: draft v0.1 (2026-12-09), final on 12/16. **Only the backend owner edits this**, and changes are announced to the frontend group.

所有作品数据都在 `content/` 里：一个作品一个文件，作者只改自己的。样例：`example-app`（App）、`example-miniprogram`（小程序）、`example-coming`（即将上线），都放在 `content/` 对应目录里。复制最像你作品的那个改。样例上线前会删掉。\
All app data lives in `content/`: one file per app, and authors edit only their own. Samples: `example-app` (an app), `example-miniprogram` (a mini program) and `example-coming` (coming soon), each in the matching `content/` folder. Copy the one closest to your app. The samples are removed before launch.

字段名和取值用英文；作品名、介绍、故事这些给用户看的文字用中文。\
Field names and values are English; user-facing text such as names, descriptions and stories is in Chinese.

## 1. 作品 · App: `content/apps/<slug>.json`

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

| 字段<br>Field | 必填<br>Required | 规则<br>Rules |
|---|---|---|
| `slug` | 是<br>Yes | 小写字母、数字、连字符；全站唯一；和文件名一致；也是网址 `/apps/<slug>`<br>Lowercase letters, digits and hyphens; unique; matches the file name; also the URL `/apps/<slug>` |
| `name` | 是<br>Yes | 作品名，30 字以内<br>App name, at most 30 characters |
| `type` | 是<br>Yes | `app` 或 `miniprogram`<br>`app` or `miniprogram` |
| `category` | 是<br>Yes | `game` `health` `tools` `study` `life` `social` `devtools` 之一<br>One of those values |
| `tags` | 否<br>No | 最多 5 个，每个 10 字以内<br>At most 5, each at most 10 characters |
| `platforms` | 是<br>Yes | 至少 1 个：`ios` `android` `web` `wechat` `alipay`<br>At least one of those |
| `tagline` | 是<br>Yes | 一句话介绍，30 字以内<br>One-line pitch, at most 30 characters |
| `description` | 是<br>Yes | 详细介绍，300 字以内<br>Full description, at most 300 characters |
| `icon` | 是<br>Yes | 相对 `content/` 的路径，512×512 PNG<br>Path relative to `content/`, a 512×512 PNG |
| `screenshots` | 否<br>No | 最多 5 张，WebP 或 PNG，每张小于 300KB<br>At most 5, WebP or PNG, each under 300KB |
| `video` | 上线前必填<br>Required before launch | 至少一个链接；30–60 秒演示；视频不放仓库<br>At least one link; a 30–60 s demo; never the video file itself |
| `links` | 否<br>No | 没有的留空字符串；`tryOnline` 是在线试玩地址（网页版、H5 小游戏）<br>Empty string when missing; `tryOnline` is a play-in-browser link (web version, H5 game) |
| `miniprogram` | 小程序必填<br>Required for mini programs | `{ "platform": "wechat", "qrcode": "media/<slug>/qr.png" }`；App 填 `null`<br>Use `null` for apps |
| `makers` | 是<br>Yes | 开发者 id 列表，对应 `content/makers/<id>.json`<br>List of maker ids matching `content/makers/<id>.json` |
| `status` | 是<br>Yes | `live` 已上线、`beta` 测试中、`coming` 即将上线<br>Live, beta or coming soon |
| `featured` | 否<br>No | 是否上首页精选，默认 `false`，由负责人决定，作者不要自己改<br>Featured on the home page; defaults to `false`; decided by the leads, not by authors |
| `createdAt` / `updatedAt` | 是<br>Yes | `YYYY-MM-DD` |

故事不在这个文件里：系统按 `slug` 自动找 `content/stories/<slug>.md`。\
The story isn't in this file: it's found automatically at `content/stories/<slug>.md` by `slug`.

## 2. 开发者 · Maker: `content/makers/<id>.json`

```json
{
  "id": "example-maker",
  "name": "示例开发者",
  "avatar": "media/makers/example-maker.png",
  "bio": "一句话介绍自己，50 字以内",
  "links": { "github": "", "xiaohongshu": "", "website": "" }
}
```

`id` 规则同 `slug`；头像 256×256，小于 100KB；`bio` 50 字以内。\
`id` follows the same rules as `slug`; the avatar is 256×256 and under 100KB; `bio` is at most 50 characters.

## 3. 开发者故事 · Story: `content/stories/<slug>.md`

文件名和作品的 `slug` 一致。开头是 frontmatter，后面是 Markdown 正文。写法见 [STORY_GUIDE.md](STORY_GUIDE.md)。\
The file name matches the app's `slug`. It starts with frontmatter followed by the Markdown body. How to write it: [STORY_GUIDE.md](STORY_GUIDE.md).

```markdown
---
title: 一句吸引人的标题
quote: 想对用户说的一句话
publishedAt: 2026-12-26
---

正文 300–800 字……
```

| 字段<br>Field | 必填<br>Required | 规则<br>Rules |
|---|---|---|
| `title` | 是<br>Yes | 40 字以内<br>At most 40 characters |
| `quote` | 是<br>Yes | 60 字以内，详情页做成大字引用<br>At most 60 characters, shown as a pull quote on the detail page |
| `publishedAt` | 是<br>Yes | `YYYY-MM-DD`，故事列表按这个排序<br>`YYYY-MM-DD`; the story list is sorted by it |

## 4. 图片 · Images: `content/media/<slug>/`

- 每个作品一个文件夹，只放自己作品的图。\
  One folder per app, holding only that app's images.
- 截图小于 300KB；超过的请先压缩成 WebP。\
  Screenshots under 300KB; compress larger ones to WebP first.
- 不放视频，不放原始设计稿。\
  No videos and no source design files.

## 5. 校验 · Validation

改了 `content/` 的 PR 必须先通过校验。第一次用先装依赖（需要 Node 24）：\
PRs that change `content/` must pass validation. Install dependencies the first time (Node 24 required):

```bash
cd backend
npm ci
npm run validate
```

- 报错会指出**哪个文件、哪个字段、怎么改**，中英双语。\
  Errors say **which file, which field and how to fix it**, in Chinese and English.
- `✗` 是错误，必须改完才能提 PR；`!` 是提醒（比如还没有视频或故事），上线前要处理。\
  `✗` is an error and must be fixed before the PR; `!` is a warning (e.g. no video or story yet) to fix before launch.
- 只看一种语言：`npm run validate -- --lang zh` 或 `--lang en`。\
  One language only: `npm run validate -- --lang zh` or `--lang en`.
- 上线前用 `npm run validate:strict`，提醒也算错误。\
  Before launch, `npm run validate:strict` treats warnings as errors.

校验规则的代码在 `backend/src/schema.ts`，和本文档保持一致；改规则时两边一起改。\
The rules are coded in `backend/src/schema.ts` and must match this document; change both together.
