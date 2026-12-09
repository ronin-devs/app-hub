# App 之家 · App Hub

> 独立开发者作品展示站：每个作品 = 一段演示视频 + 一篇开发者故事 + 下载 / 在线试玩入口。\
> A showcase for indie developers: every app = a demo video + a developer story + a download / try-online link.

我们 5 个人把自己做的 App 和小程序放在一起，共同展示、共同推广。以后也开放给其他独立开发者投稿：大家上来能找到好用的东西，也能讲自己的故事、宣传自己的作品。\
Five of us put the apps and mini programs we've built in one place to show and promote them together. Later we'll open it to submissions from other indie developers: visitors find useful things, and makers get to tell their story and promote their work.

由 [独立开发者军团 ronin-devs](https://github.com/ronin-devs) 共同维护。\
Maintained by [ronin-devs (独立开发者军团)](https://github.com/ronin-devs).

> **第一次来？先读 [MUST_READ.md](MUST_READ.md)，读完再动手。**\
> **New here? Read [MUST_READ.md](MUST_READ.md) before doing anything.**

**状态**：想法阶段（2026-12-09）。文档先行，开工会 2026-12-13，目标 2027-01-10 上线。\
**Status**: idea stage (2026-12-09). Docs first; kickoff meeting 2026-12-13; target launch 2027-01-10.

## 先读这些 · Start here

| 文档<br>Doc | 内容<br>What's in it |
|---|---|
| [docs/PRD.md](docs/PRD.md) | 做什么：定位、分类、页面、第一版范围<br>What: positioning, categories, pages, v1 scope |
| [docs/ROADMAP.md](docs/ROADMAP.md) | 什么时候交付：里程碑和每周任务<br>When: milestones and weekly tasks |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | 怎么搭：仓库结构、前后端分工、部署<br>How: repo layout, frontend/backend split, deployment |
| [docs/DATA_SCHEMA.md](docs/DATA_SCHEMA.md) | 作品、开发者、故事的数据格式<br>Data format for apps, makers and stories |
| [docs/API.md](docs/API.md) | 前端怎么拿数据：接口约定<br>How the frontend gets data: the API contract |
| [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) | 怎么协作：分支、PR、防冲突规则<br>How we collaborate: branches, PRs, avoiding conflicts |
| [docs/STORY_GUIDE.md](docs/STORY_GUIDE.md) | 怎么写开发者故事、怎么录演示视频<br>How to write a developer story and record a demo video |
| [docs/DECISIONS.md](docs/DECISIONS.md) | 已经定了什么、还有什么要开会定<br>What's decided and what's still open |
| [AGENTS.md](AGENTS.md) | 人和 AI 都要遵守的规则<br>Rules for people and AI tools |

## 分工 · Roles

| 方向<br>Area | 负责<br>Owner | 说明<br>Notes |
|---|---|---|
| 后端 + 文档<br>Backend + docs | 发起人<br>Founder | 定大方向、数据格式、接口约定、后端和部署<br>Overall direction, data format, API contract, backend and deployment |
| 前端<br>Frontend | 前端组<br>Frontend group | 框架、视觉风格、页面怎么写，前端组自己决定，写进 DECISIONS.md<br>The group picks the framework, visual style and implementation, and records it in DECISIONS.md |
| 内容 + 推广 + 测试<br>Content + promotion + QA | 待定<br>TBD | 收集作品资料、润色故事、推广排期、上线前测试<br>Collect app materials, polish stories, plan promotion, test before launch |

具体到人在开工会上认领，写进 [docs/DECISIONS.md](docs/DECISIONS.md)。\
Who does what is claimed at the kickoff meeting and recorded in [docs/DECISIONS.md](docs/DECISIONS.md).

## 仓库结构 · Repository layout

```
docs/            文档（先写这里） · docs (written first)
content/         作品数据：一个作品一个文件，作者自己提交 · app data: one file per app, committed by its author
  apps/          <slug>.json   作品信息 · app info
  stories/       <slug>.md     开发者故事 · developer story
  makers/        <id>.json     开发者信息 · maker info
  media/         图标、截图、小程序码 · icons, screenshots, QR codes
backend/         后端：校验、静态接口、写入接口 · backend: validation, static API, write API
frontend/        前端（前端组负责，技术栈自选） · frontend (frontend group, their choice of stack)
progress/        每人一个进度文件 · one progress file per person
```

## 怎么参与 · How to contribute

1. 读 [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md)。\
   Read [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md).
2. 从最新的 `main` 开自己的分支 → push → 开 PR → 自动检查通过 → 你自己 squash merge。不直接推 `main`。\
   Branch from the latest `main` → push → open a PR → the check passes → squash-merge it yourself. Never push to `main`.
3. 每次结束工作前，在 `progress/<你的名字>.md` 写一条进度。\
   Before you stop working, add an entry to `progress/<your-name>.md`.
4. 上架自己的作品：照着 `content/` 里的样例（`example-app`、`example-miniprogram`、`example-coming`）各加一个文件。\
   To list your app: copy the samples in `content/` (`example-app`, `example-miniprogram`, `example-coming`) and add your own files.
