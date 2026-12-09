# 产品需求（PRD） · Product requirements

状态：草案 v0.1（2026-12-09），开工会 12/13 确认。\
Status: draft v0.1 (2026-12-09), to be confirmed at the 12/13 kickoff.

## 1. 定位 · Positioning

**不只是作品列表，更是每个作品背后的故事。**\
**Not just a list of apps, but the story behind each one.**

每个作品 = 一段 30–60 秒演示视频 + 一篇开发者故事 + 下载 / 在线试玩入口。\
Every app = a 30–60 second demo video + a developer story + a download / try-online link.

- 对用户：来了能找到好用的东西，看完视频马上能用。\
  For visitors: find something useful and start using it right after the video.
- 对开发者：能讲自己的故事、宣传自己的作品。\
  For makers: tell their story and promote their work.
- 对社区：先放我们 5 个人的作品，上线时开放外部投稿，靠真实故事让社区有活力。\
  For the community: start with our five people's apps, open external submissions at launch, and keep it lively with real stories.

## 2. 分类 · Categories

| 层级<br>Level | 取值<br>Values |
|---|---|
| 两大分类 `type`<br>Type | `app`（App）、`miniprogram`（小程序 · mini program） |
| 细分区 `category`<br>Category | 游戏 `game`、健康 `health`、效率工具 `tools`、学习 `study`、生活 `life`、社交 `social`、开发者工具 `devtools`<br>Games, Health, Productivity, Study, Lifestyle, Social, Developer tools |
| 平台 `platforms`<br>Platforms | `ios`、`android`、`web`、`wechat`（微信小程序 · WeChat mini program）、`alipay`（支付宝小程序 · Alipay mini program） |
| 状态 `status`<br>Status | `live` 已上线、`beta` 测试中、`coming` 即将上线<br>Live, Beta, Coming soon |

第一版最多 7 个细分区，开工会最终确定；以后按作品数量再加。\
v1 has at most 7 categories, finalized at the kickoff; more get added later as the number of apps grows.

## 3. 第一版页面 · v1 pages

| 页面<br>Page | 必须有的内容<br>Must include |
|---|---|
| 首页 `/`<br>Home | 「本周故事」大卡片（视频封面 + 故事标题 + 作者）、精选作品、最新上架、两大分类和细分区入口、「提交你的作品」入口<br>A large "Story of the week" card (video cover + story title + author), featured apps, newest apps, entry points for types and categories, a "Submit your app" link |
| 分类页 `/apps?type=&category=`<br>Browse | 作品卡片列表，按类型和细分区筛选；筛选条件写在 URL 里，可以直接分享<br>App cards filtered by type and category; filters live in the URL so it can be shared |
| 详情页 `/apps/[slug]`<br>App detail | 从上到下：① 演示视频 → ② 下载 / 在线试玩 / 小程序码 → ③ 开发者故事（长文、作者照片、大字引用）→ 截图 → 同类推荐<br>Top to bottom: ① demo video → ② download / try online / QR code → ③ developer story (long text, author photo, pull quote) → screenshots → related apps |
| 故事列表 `/stories`<br>Stories | 所有开发者故事，按时间倒序<br>All developer stories, newest first |
| 开发者页 `/makers/[id]`<br>Maker | 头像、简介、全部作品<br>Avatar, bio, all their apps |
| 关于 `/about`<br>About | 团队介绍、联系方式<br>The team and how to reach us |
| 投稿 `/submit`<br>Submit | 给外部开发者的说明 + 投稿入口<br>Instructions for outside developers + the submission form |

**详情页的顺序是产品要求**（视频 → 下载 / 试玩 → 故事），前端可以自由设计样式，但不要改顺序。要改，先在 DECISIONS.md 讨论。\
**The detail page order is a product requirement** (video → download / try → story). The frontend designs the look freely but keeps the order. To change it, discuss in DECISIONS.md first.

### 小程序的限制 · Mini program limits

网页里打不开微信小程序。详情页显示小程序码图片和名称，提示「微信扫码打开」。\
A web page can't open a WeChat mini program. The detail page shows the QR code image and name with the hint "Scan with WeChat to open".

## 4. 第一版不做 · Not in v1

用户登录、收藏和点赞、评论、投稿审核后台。\
User accounts, favorites and likes, comments, a submission review dashboard.

外部投稿第一版用最简单的办法：投稿接口收集，人工审核后录入（见 API.md 的 `POST /api/submissions`）。\
v1 handles external submissions the simplest way: collected through the submission API and entered by hand after review (see `POST /api/submissions` in API.md).

**想加新功能**：先写进 DECISIONS.md 的「待讨论」，周日会上定，不要直接开工。\
**Want a new feature?** Add it to "To discuss" in DECISIONS.md; we decide at the Sunday meeting. Don't start building it.

## 5. 成功标准（上线后第一个月） · Success criteria (first month after launch)

- 5 个人的作品全部上架，每个都有故事和视频。\
  All five people's apps are listed, each with a story and a video.
- 收到至少 5 个外部投稿。\
  At least 5 external submissions.
- 每个作品都能看到访问量和下载按钮点击数。\
  Every app has view counts and download-button click counts.
