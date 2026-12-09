# MUST_READ：进仓库必读

> 每个人第一次进这个仓库，**先读完这一页再动手**。只要 3 分钟。
> 读完后，在你自己的 `progress/<名字>.md` 第一条写上：`已读 MUST_READ.md（日期）`。
> 这一页更新时会在群里通知，届时请重新读一遍。

## 一、红线（违反了 PR 一律不合并）

1. **不直接推 `main`，一切改动走 PR。** 流程：开自己的分支 → push 分支 → 开 PR → **自动检查通过** → 作者本人合并（squash merge）。**改到别人负责的目录时，合并前先让负责人看过**（在 PR 里 @ 对方，对方回复了再合）。不要想办法绕过 PR 和自动检查。
2. **不 force push。** `main` 绝对不行；别人在审的 PR 分支也不要 force push。
3. **不改别人负责的目录。** 要改，先在群里问负责人，或者开 issue。谁负责什么见下面第三节。
4. **不改数据格式和接口约定。** `docs/DATA_SCHEMA.md` 和 `docs/API.md` 只由后端负责人改。觉得不合理就提出来，不要自己改完了事。
5. **不提交密钥。** token、密码、`.env*` 文件一律不进仓库，也不发到群里。
6. **不把视频和大文件放进仓库。** 视频传 B 站 / YouTube，仓库里只放链接；截图每张小于 300KB。
7. **不编造内容。** 作品数据、用户数量、开发者故事都必须真实。

## 二、每次干活都要做的

1. **开工前**：`git pull origin main`，把最新的 `main` 合进自己的分支。
2. **一个 PR 只做一件事**：最好少于 400 行，1–2 天内合并，不要攒一周再交。
3. **改了 `content/`**：提 PR 前在 `backend/` 里跑 `npm run validate`，有 `✗` 就先改完（见 docs/DATA_SCHEMA.md 第 5 节）。
4. **收工前**：在 `progress/<名字>.md` 最上面写一条进度。**PR 里没有更新 progress，就先别合并。**
5. **卡住了**：写进 progress 的「卡住了」，同时在群里 @ 能帮忙的人，不要闷头等。
6. **想加新功能、改分区、换技术方案**：先写进 `docs/DECISIONS.md` 的「待讨论」，周日会上定，不要直接开工。

## 三、谁负责什么

| 目录 / 文件 | 负责方 |
|---|---|
| 合并 PR | 作者本人，自动检查通过后就能合；改到别人负责的目录，先让那个负责人看过 |
| `MUST_READ.md`、`AGENTS.md`、`docs/`、`.github/`（自动检查） | 后端 + 文档负责人 |
| `backend/` | 后端 |
| `frontend/` | 前端组（技术栈和风格前端组自己定，定了写进 DECISIONS.md） |
| `content/` 里你自己作品的文件 | 作者本人 |
| `progress/<名字>.md` | 本人 |

## 四、用 AI 写代码的人注意

Claude Code、Cursor、Codex、Copilot 都可以用，但是：

- 先让 AI 读 `MUST_READ.md` 和 `AGENTS.md`（仓库里已经配好，大多数工具会自动读）。
- AI 只能改本任务涉及的文件，**不许顺手重构、改格式、升级依赖**。
- **不许让 AI 执行 push、开 PR、approve、merge 之类的远程操作**。AI 只在本地改代码；push、开 PR、合并都由你本人亲手做。
- 提交前**自己逐个文件看一遍** AI 改了什么。AI 写的代码出了问题，算提交人的。

## 五、接着读什么

1. [README.md](README.md)：项目是什么
2. [docs/PRD.md](docs/PRD.md)：要做什么
3. [docs/ROADMAP.md](docs/ROADMAP.md)：你哪天要交什么
4. [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md)：协作细节
5. 前端读 [docs/API.md](docs/API.md)，上架作品读 [docs/DATA_SCHEMA.md](docs/DATA_SCHEMA.md) 和 [docs/STORY_GUIDE.md](docs/STORY_GUIDE.md)

拿不准的事，**先问再做**。
