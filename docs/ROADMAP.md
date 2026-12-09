# 时间表 · Roadmap

状态：草案 v0.1（2026-12-09）。日期在开工会上确认；12 月下旬到元旦是假期，第 2 阶段任务较少。\
Status: draft v0.1 (2026-12-09). Dates are confirmed at the kickoff; late December to New Year is a holiday, so phase 2 is lighter.

「交付」= PR 已合进 `main`，并且自己的 progress 已更新。只在自己分支里做完不算交付。\
"Delivered" = the PR is merged into `main` and your progress is updated. Finished only on your own branch doesn't count.

## 里程碑 · Milestones

| 编号<br>ID | 截止<br>Due | 里程碑<br>Milestone | 验收标准<br>Done when |
|---|---|---|---|
| 准备<br>Prep | 12/10 周四 Thu | 人员到位<br>Team ready | 5 人都已加入组织 ronin-devs（owner），电脑装好 Node.js 和 Git<br>All 5 have joined ronin-devs as owners and installed Node.js and Git |
| K | 12/13 周日 Sun 20:00 | 开工会<br>Kickoff | 认领分工；确定站名、细分区、域名；前端组定技术栈和视觉风格；全部写进 DECISIONS.md<br>Roles claimed; site name, categories and domain decided; frontend stack and style chosen; all recorded in DECISIONS.md |
| M0 | 12/19 周六 Sat | 文档冻结 v1<br>Docs freeze v1 | PRD、数据格式、接口约定定稿；校验脚本能跑；前端组的设计规范写好<br>PRD, data format and API final; validator runs; frontend design spec written |
| M1 | 12/26 周六 Sat | 骨架可点<br>Clickable skeleton | 用样例数据走通「首页 → 分类 → 详情」；预览链接能打开；每人提交自己作品的 JSON 和故事初稿<br>Home → browse → detail works with sample data; preview links open; everyone has committed their app JSON and story draft |
| M2 | 01/02 周六 Sat | 真数据上线预览站<br>Real data on preview | 全部换成真实作品；每个作品有故事和视频；手机上能用<br>All real apps; each has a story and video; works on phones |
| M3 | 01/09 周六 Sat | 上线候选版<br>Release candidate | 正式域名能访问；投稿和统计接口可用；测试清单全部通过；代码冻结<br>Live on the real domain; submission and stats APIs work; test checklist passes; code freeze |
| 上线<br>Launch | 01/10 周日 Sun | 正式上线<br>Launch | 开放外部投稿；5 人同一天发布推广<br>External submissions open; all 5 promote on the same day |
| 复盘<br>Retro | 01/17 周日 Sun | 复盘会<br>Retrospective | 看数据、列问题、定第二版计划<br>Review data, list problems, plan v2 |

## 后端 + 文档（发起人） · Backend + docs (founder)

| 截止<br>Due | 交付<br>Deliverable |
|---|---|
| 12/10 | 仓库建好，仓库迁到组织 ronin-devs，4 人加为组织 owner，开启 main 分支保护；本仓库的初版文档<br>Repo created and moved to ronin-devs, 4 people added as owners, main protected; first version of the docs |
| 12/13 | 开工会：过一遍文档，记录决定<br>Kickoff: walk through the docs, record decisions |
| 12/16 | `DATA_SCHEMA.md` 定稿 + `content/` 样例数据（App、小程序、即将上线各 1 条）；样例已完成（12/09）<br>`DATA_SCHEMA.md` final + sample data (one app, one mini program, one coming soon); samples done (12/09) |
| 12/18 | 校验脚本：`content/` 里的文件写错时报出具体字段；已完成（12/09）<br>Validator: points to the exact field when a `content/` file is wrong; done (12/09) |
| 12/19 | `API.md` 定稿（M0）<br>`API.md` final (M0) |
| 12/22 | 静态接口生成：`/api/apps.json`、`/api/apps/<slug>.json` 等；已完成（12/09）<br>Static API build: `/api/apps.json`, `/api/apps/<slug>.json`, etc.; done (12/09) |
| 12/24 | 故事 Markdown 转 HTML（已完成，12/09）；Cloudflare Pages 自动部署和 PR 预览链接可用<br>Story Markdown to HTML (done, 12/09); Cloudflare Pages auto-deploy and PR previews working |
| 01/05 | Worker + D1：`POST /api/submissions` 投稿接口（代码和测试已完成，12/09；01/05 部署）<br>Worker + D1: submission API (code and tests done 12/09; deploy 01/05) |
| 01/07 | `POST /api/events` 点击统计（代码已完成，12/09）；正式域名 + HTTPS<br>Click stats API (code done 12/09); real domain + HTTPS |
| 01/09 | 上线前检查（M3）：删掉 `example-*` 样例；`npm run validate:strict` 通过<br>Pre-launch check (M3): remove the `example-*` samples; `npm run validate:strict` passes |

## 前端组（分工和细节由前端组自己定） · Frontend group (they decide roles and details)

| 截止<br>Due | 交付<br>Deliverable |
|---|---|
| 12/13 | 定技术栈、视觉风格、组内分工，写进 DECISIONS.md<br>Choose stack, visual style and roles; record in DECISIONS.md |
| 12/17 | 设计规范（颜色、字体、组件）+ 首页、分类页、详情页线框图<br>Design spec (colors, type, components) + wireframes for home, browse and detail |
| 12/26 | 用样例数据走通首页、分类页、详情页（M1）<br>Home, browse and detail working with sample data (M1) |
| 01/02 | 换成真实数据；手机和平板适配；故事列表页、开发者页（M2）<br>Real data; phone and tablet layouts; stories and maker pages (M2) |
| 01/08 | 视觉打磨，修完 bug，代码冻结<br>Visual polish, bugs fixed, code freeze |

## 内容 + 推广 + 测试 · Content + promotion + QA

| 截止<br>Due | 交付<br>Deliverable |
|---|---|
| 12/16 | 把作品资料收集表发给全员<br>Send the app materials form to everyone |
| 12/18 | `STORY_GUIDE.md` 定稿；测试清单初稿<br>`STORY_GUIDE.md` final; first test checklist |
| 12/30 | 审完所有作品资料，帮每个人润色故事<br>Review all app materials and help everyone polish their story |
| 01/02 | 推广素材初稿：每个作品一张海报 + 一段文案<br>First promo materials: one poster + one blurb per app |
| 01/07 | 在正式域名上全面测试，问题开 issue<br>Full test on the real domain; file issues |
| 01/08 | 推广排期：谁、哪天、在哪个平台、发什么<br>Promotion schedule: who, which day, which platform, what |

## 全员 · Everyone

| 截止<br>Due | 交付<br>Deliverable |
|---|---|
| 12/26 | 自己作品的 `content/apps/<slug>.json`、图片、`content/stories/<slug>.md` 故事初稿、`content/makers/<id>.json`<br>Your app's `content/apps/<slug>.json`, images, story draft `content/stories/<slug>.md` and `content/makers/<id>.json` |
| 12/30 | 演示视频（30–60 秒）上传 B 站 / YouTube，链接填进自己的 JSON<br>Demo video (30–60 s) on Bilibili / YouTube, link added to your JSON |
| 01/10–01/15 | 上线周：每天一个作品故事，作者本人发小红书 / 公众号，其他人转发<br>Launch week: one app story per day, posted by its author on Xiaohongshu / WeChat Official Accounts and shared by the rest |

## 固定节奏 · Regular rhythm

- 每周日 20:00：同步会 30 分钟，每人演示本周合并的内容。\
  Every Sunday 20:00: 30-minute sync where everyone demos what they merged that week.
- 平时异步沟通，进度写在 progress 文件里；卡住了在群里 @ 对应的人。\
  Otherwise async: progress goes in your progress file; when stuck, @ the right person in the group chat.
- PR 自动检查通过后作者自己合并；改到别人的目录时 @ 负责人，负责人尽量 24 小时内回复。\
  Authors merge their own PRs once the check passes; when touching someone else's directory, @ the owner, who tries to reply within 24 hours.
