# 决策记录 · Decisions

新的写在最上面。格式：日期、决定、原因、谁拍板。\
Newest first. Format: date, decision, reason, who decided.

## 已定 · Decided

### 2026-12-09 · 文档中英双语 · Bilingual docs
- 决定：仓库里的文档都写成中英双语，中文在前、英文紧跟在下面；代码、注释、commit 信息、PR 标题可以只用英文；`content/` 里的作品和故事用中文。progress 用中文或英文都可以。\
  Decision: all docs in the repo are bilingual, Chinese first with English right below; code, comments, commit messages and PR titles may be English only; apps and stories in `content/` are in Chinese. Progress files may use either language.
- 原因：队友都是中文用户，规则要让每个人读得懂；英文让仓库对外更专业。网站主要给中文用户看。\
  Reason: teammates are Chinese speakers and must understand the rules; English makes the repo look professional to outsiders. The site mainly serves Chinese-speaking users.
- 拍板 · Decided by：发起人 · founder

### 2026-12-09 · 写入接口的防刷和隐私 · Write API abuse protection and privacy
- 决定：投稿限流按 IP 每小时 5 次，只存 IP 加盐后的哈希（盐用 Cloudflare secret），1 天后删除；投稿表单加隐藏字段 `website` 挡机器人，先不用验证码；点击统计只按天累计次数，不存 IP、不存设备信息；错误信息统一为 `{ code, message: { zh, en }, issues? }`。\
  Decision: submissions are limited to 5 per IP per hour, storing only salted IP hashes (salt is a Cloudflare secret), deleted after 1 day; the form has a hidden `website` honeypot field instead of a CAPTCHA for now; click stats are daily counters with no IP or device data; errors always look like `{ code, message: { zh, en }, issues? }`.
- 原因：不需要额外账号和费用；不收集用不到的个人信息；前端能把字段错误直接显示在输入框下面。被刷得厉害再加 Cloudflare Turnstile。\
  Reason: no extra accounts or cost; no personal data we don't need; the frontend can show field errors right under each input. Add Cloudflare Turnstile if spam gets bad.
- 拍板 · Decided by：发起人 · founder

### 2026-12-09 · 静态接口的格式细节 · Static API format details
- 决定：读取接口路径带 `.json` 后缀（`/api/apps.json`）；图片地址以 `/media/` 开头（同域名，部署时可用 `SITE_URL` 换成完整地址）；`related` 直接给作品卡片而不是 slug；`meta` 给中英文名（`name`、`nameEn`）；故事 Markdown 在构建时转成 HTML，作者写的 HTML 标签一律转义；额外给 `videoEmbed` 播放器地址和 `/api/makers.json` 开发者列表。\
  Decision: read endpoints end in `.json` (`/api/apps.json`); image URLs start with `/media/` (same domain; `SITE_URL` can make them absolute at deploy time); `related` returns app cards rather than slugs; `meta` gives Chinese and English names (`name`, `nameEn`); story Markdown becomes HTML at build time with any author HTML escaped; we also provide `videoEmbed` player URLs and a `/api/makers.json` maker list.
- 原因：Cloudflare Pages 不会自动给 `.json` 补后缀，带后缀最稳；PR 预览链接域名每次都不一样，相对路径的图片在预览里也能显示；前端少发请求、少写解析代码；不让故事里混进脚本。\
  Reason: Cloudflare Pages won't add `.json` for you, so the suffix is safest; PR previews get a different domain each time and root-relative images still work there; fewer requests and less parsing code for the frontend; no scripts sneaking into stories.
- 状态：写在 API.md v0.2，12/13 开工会过一遍，前端组有意见 12/19 前提。\
  Status: in API.md v0.2; reviewed at the 12/13 kickoff; the frontend group raises objections before 12/19.
- 拍板 · Decided by：发起人 · founder

### 2026-12-09 · PR 自动检查 · Automatic PR check
- 决定：每个 PR 和每次合进 main 都用 GitHub Actions 跑后端类型检查、测试、`content/` 校验和接口生成（检查名 `backend-check`），设为合并必需条件。\
  Decision: every PR and every merge to main runs the backend typecheck, tests, `content/` validation and API build in GitHub Actions (check name `backend-check`), required for merging.
- 原因：数据写错在合并前就拦住，不靠大家自觉。\
  Reason: bad data is stopped before merging instead of relying on everyone to remember.
- 拍板 · Decided by：发起人 · founder

### 2026-12-09 · 5 人平等，走 PR 流程，可以自己合并 · Five equal owners, PR flow, self-merge
- 决定：仓库放在组织 ronin-devs（独立开发者军团）下，5 人都是组织 owner；所有改动开分支 → 开 PR → 自动检查通过 → 作者本人 squash merge，**不强制 approve**。改到别人负责的目录时，先在 PR 里 @ 负责人，对方回复了再合。`main` 开分支保护（必须走 PR、必须过自动检查、禁止 force push）。push、开 PR、合并都由本人操作，AI 工具不做任何远程 Git 操作。\
  Decision: the repo lives in the ronin-devs (独立开发者军团) organization and all 5 are owners; every change goes branch → PR → check passes → the author squash-merges, **with no required approval**. When touching someone else's directory, @ the owner in the PR and wait for a reply. `main` is protected (PRs required, check required, no force push). People push, open and merge PRs themselves; AI tools do no remote Git operations.
- 原因：大家都忙，等别人 approve 会卡住进度；改动仍然都有 PR 记录，写错的数据有自动检查拦着。分支保护对 owner 同样生效，大家都是 owner 也不要改保护规则。\
  Reason: everyone is busy and waiting for approvals would stall progress; every change still has a PR record and the check catches bad data. Branch protection applies to owners too; being an owner doesn't mean changing the protection rules.
- 修订：当天早些时候要求「至少 1 位其他成员 approve」，因为大家没空审，改成自己可以合并。\
  Revision: earlier that day it required "at least 1 approval from another member"; changed to self-merge because nobody has time to review.
- 拍板 · Decided by：发起人 · founder

### 2026-12-09 · 发起人负责后端 + 文档，前端交给前端组 · Founder owns backend + docs, frontend group owns frontend
- 决定：发起人负责定大方向、写文档、做后端和部署；前端的技术栈、视觉风格、页面实现由前端组自己决定。\
  Decision: the founder sets the direction, writes the docs, and builds the backend and deployment; the frontend group decides the frontend stack, visual style and implementation.
- 原因：分工清楚，前端组有充分的自主权；前后端通过 DATA_SCHEMA.md 和 API.md 对接。\
  Reason: clear split and real autonomy for the frontend group; the two sides meet at DATA_SCHEMA.md and API.md.
- 拍板 · Decided by：发起人 · founder

### 2026-12-09 · 每个作品都要有故事感 · Every app tells a story
- 决定：每个作品 = 30–60 秒演示视频 + 开发者故事 + 下载 / 在线试玩入口；详情页顺序为视频 → 下载 / 试玩 → 故事。\
  Decision: every app = a 30–60 s demo video + a developer story + a download / try-online link; the detail page order is video → download / try → story.
- 原因：独立开发者社区的反馈：只放作品列表没意思，开发者的故事和在线试玩才能留住人。\
  Reason: feedback from the indie developer community: a plain list is boring; makers' stories and trying apps online are what keep people around.
- 拍板 · Decided by：发起人 · founder

### 2026-12-09 · 不用 Replit，本地开发 + GitHub + Cloudflare · No Replit: local dev + GitHub + Cloudflare
- 决定：每人在自己电脑上开发，推到 GitHub 后开 PR；前端和静态接口部署到 Cloudflare Pages，写入接口用 Cloudflare Workers + D1。\
  Decision: everyone develops on their own computer and opens PRs on GitHub; the frontend and static API deploy to Cloudflare Pages, the write API to Cloudflare Workers + D1.
- 原因：Cloudflare 免费，PR 自带预览链接；发起人熟悉 Cloudflare。\
  Reason: Cloudflare is free and gives PR preview links; the founder knows Cloudflare well.
- 拍板 · Decided by：发起人 · founder

### 2026-12-09 · 数据即文件 · Data as files
- 决定：第一版作品数据放在 `content/` 里，一个作品一个文件，不用数据库；前端只通过 `/api/` 接口拿数据。\
  Decision: v1 app data lives in `content/`, one file per app, with no database; the frontend gets data only through `/api/`.
- 原因：基本不会冲突；不需要服务器；以后换成真后端时前端不用改。\
  Reason: almost no conflicts; no server needed; the frontend won't change when a real backend arrives.
- 拍板 · Decided by：发起人 · founder

## 待讨论（开工会 12/13） · To discuss (kickoff 12/13)

- [ ] 每个人认领的分工 · Who takes which role
- [ ] 站名（暂定「App 之家」）和域名 · Site name (working title "App 之家 / App Hub") and domain
- [ ] 细分区最终列表（PRD 里的 7 个是否都要） · Final category list (keep all 7 from the PRD?)
- [ ] 前端技术栈（前端组定） · Frontend stack (frontend group decides)
- [ ] 视觉风格（前端组定；参考：极简商店、Bento 网格、编辑杂志、手绘暖色、新野兽派、暗色科技） · Visual style (frontend group decides; references: minimal store, bento grid, editorial magazine, warm hand-drawn, neo-brutalism, dark tech)
- [ ] 外部投稿：上线时直接开放，还是先只放我们 5 个人的作品 · External submissions: open at launch, or start with only our five apps?
- [ ] 主要面向国内还是海外用户（影响服务器和 ICP 备案） · Mainly users in China or abroad? (affects servers and the ICP filing)
