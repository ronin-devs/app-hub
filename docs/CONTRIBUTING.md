# 协作规则 · Contributing

目标：5 个人同时写，互不冲突，每个人的进度别人都看得到。\
Goal: five people working at once without conflicts, with everyone's progress visible to the others.

## 1. 规则 · Rules

5 个人都是组织 [ronin-devs](https://github.com/ronin-devs) 的 owner，权限一样，走标准的 PR 流程：\
All five of us are owners of the [ronin-devs](https://github.com/ronin-devs) organization with equal rights, and we follow the standard PR flow:

**开分支 → push 分支 → 开 PR → 自动检查通过 → 作者本人 squash merge。**\
**Branch → push the branch → open a PR → the automatic check passes → the author squash-merges.**

- `main` 受保护：不能直接推，不能 force push；自动检查没通过合并不了。\
  `main` is protected: no direct pushes, no force pushes, and nothing merges until the check passes.
- **不强制 approve**：大家都忙，自己的 PR 可以自己合。但改到别人负责的目录（见 MUST_READ 第三节）时，在 PR 里 @ 负责人，等对方回复了再合。\
  **No required approval**: everyone is busy, so you may merge your own PR. But if it touches a directory someone else owns (MUST_READ section 3), @ that owner in the PR and wait for their reply before merging.
- **自动检查**（`.github/workflows/check.yml`，检查名 `backend-check`）：每个 PR 自动跑后端类型检查、测试、`content/` 校验和接口生成。PR 页面下方显示红叉就点进去看哪一步错了，改完推到同一个分支会自动重跑。提 PR 前在 `backend/` 里先跑 `npm run validate`，能省一轮等待。\
  **Automatic check** (`.github/workflows/check.yml`, named `backend-check`): every PR runs the backend typecheck, tests, `content/` validation and API build. If the PR page shows a red cross, click it to see which step failed; pushing a fix to the same branch reruns it. Running `npm run validate` in `backend/` before opening the PR saves a round.
- push、开 PR、合并都由**本人亲手**做，不交给 AI 工具。\
  You push, open and merge PRs **yourself**; never hand these to an AI tool.

## 2. 第一次：克隆仓库 · First time: clone the repo

```bash
git clone https://github.com/ronin-devs/app-hub.git
cd app-hub
```

## 3. 日常流程 · Daily flow

```bash
git checkout main
git pull origin main                    # 拿最新的 main · get the latest main
git checkout -b feat/<名字>-<内容>       # 例如 · e.g. feat/fe-detail-page
# ……写代码，更新自己的 progress…… · write code, update your progress
git push -u origin feat/<名字>-<内容>
# 在 GitHub 上开 PR，填模板；自动检查变绿后自己合并
# open a PR on GitHub, fill in the template; merge it yourself once the check is green
```

- 自动检查红了，或者有人提了修改意见：继续推到同一个分支，PR 会自动更新。\
  Check failed, or someone asked for changes? Keep pushing to the same branch; the PR updates itself.
- 自动检查变绿后，**作者本人**点 Squash and merge，然后删掉分支。\
  Once the check is green, **the author** clicks Squash and merge, then deletes the branch.
- 每天开工前先 `git pull origin main`，把最新的 `main` 合进自己的分支。\
  Every day before you start, `git pull origin main` to bring the latest `main` into your branch.

## 4. 分支命名 · Branch names

| 前缀<br>Prefix | 用途<br>Use | 例子<br>Example |
|---|---|---|
| `feat/` | 新功能<br>New feature | `feat/fe-detail-page` |
| `fix/` | 修 bug<br>Bug fix | `fix/be-schema-video` |
| `content/` | 上架或修改作品<br>Add or change an app | `content/petalpal` |
| `docs/` | 改文档<br>Docs | `docs/api-submissions` |

## 5. 防冲突规则 · Avoiding conflicts

1. **只改自己的目录**（见 AGENTS.md 的目录所有权）。要改别人的，先在群里说或开 issue。\
   **Change only your own directories** (see ownership in AGENTS.md). To change someone else's, say so in the group chat or open an issue first.
2. **一个作品一个文件**：作品、故事、开发者信息各自独立，作者只改自己的。\
   **One file per app**: apps, stories and maker info are separate files, and authors edit only their own.
3. **约定先行**：数据格式和接口先定好，前后端各写各的；前端先用 `content/` 里的样例数据开发（`backend/` 里 `npm run dev:api`）。\
   **Contract first**: the data format and API are agreed up front so frontend and backend work independently; the frontend develops against the sample data in `content/` (`npm run dev:api` in `backend/`).
4. **PR 要小**：一个 PR 只做一件事，最好少于 400 行，1–2 天内合并。\
   **Small PRs**: one thing per PR, ideally under 400 lines, merged within 1–2 days.
5. **共享文件谁负责谁改**：根目录配置、`docs/DATA_SCHEMA.md`、`docs/API.md` 由后端负责人改；`frontend/` 的依赖和配置由前端组指定的人改。\
   **Shared files have one owner**: root config, `docs/DATA_SCHEMA.md` and `docs/API.md` are changed by the backend owner; `frontend/` dependencies and config by the person the frontend group picks.
6. 加依赖先在群里说一声。\
   Mention it in the group chat before adding a dependency.

## 6. progress 习惯 · The progress habit

每人一个文件：`progress/<名字>.md`。不要 5 个人共用一个文件，那样每个 PR 都会冲突。\
One file per person: `progress/<name>.md`. Never share one file among five people, or every PR will conflict.

- 每次结束工作前写一条，**新的写在最上面**。\
  Add an entry before you stop working, **newest at the top**.
- 随 PR 一起提交。**PR 里没有更新 progress，就先别合并。**\
  Commit it with your PR. **Don't merge a PR that doesn't update your progress.**
- 卡住了：写进「卡住了」，同时在群里 @ 能帮忙的人。\
  Stuck: write it under "Blocked" and @ someone who can help in the group chat.

模板见 [progress/TEMPLATE.md](../progress/TEMPLATE.md)。\
Template: [progress/TEMPLATE.md](../progress/TEMPLATE.md).

## 7. 合并前自查，帮别人看 PR · Self-check before merging, reviewing others

自己合并前，自己看三件事：只做了描述里说的事；没改别人的目录（改了就先 @ 负责人）；附带了 progress 更新。\
Before merging, check three things yourself: the PR does only what its description says; it doesn't touch others' directories (if it does, @ the owner first); it includes a progress update.

帮别人看 PR（有空就看，不强制）：\
Reviewing others' PRs (when you have time, not required):

- 有页面改动的，点开 Cloudflare Pages 的预览链接实际用一遍。\
  For page changes, open the Cloudflare Pages preview link and actually use it.
- 有问题就写出具体改法，不只说「不行」。\
  If something's wrong, say exactly how to fix it, not just "this doesn't work".

## 8. 记录决定 · Recording decisions

所有影响别人的决定（技术栈、数据格式、分区、风格……）写进 [DECISIONS.md](DECISIONS.md)，格式：日期、决定、原因、谁拍板。\
Every decision that affects others (stack, data format, categories, style…) goes into [DECISIONS.md](DECISIONS.md) with the date, decision, reason and who decided.
