# AGENTS.md

人和 AI 编程工具（Claude Code、Cursor、Codex、Copilot 等）在这个仓库里都要遵守这些规则。\
These rules apply to people and to AI coding tools (Claude Code, Cursor, Codex, Copilot, etc.) in this repository.

## 开始任何任务前 · Before any task

1. 读 `MUST_READ.md`（必读，里面的红线不能违反），再读 `README.md` 和 `docs/` 里和任务相关的文档。\
   Read `MUST_READ.md` (required; its red lines are absolute), then `README.md` and the docs in `docs/` that relate to the task.
2. 读 `docs/DECISIONS.md`，不要推翻已经定下的决定。想改，先在 DECISIONS.md 提出来，开会讨论。\
   Read `docs/DECISIONS.md` and don't overturn decisions already made. To change one, propose it in DECISIONS.md and discuss it at a meeting.
3. 读自己的 `progress/<名字>.md`，接着上次的进度做。\
   Read your own `progress/<name>.md` and continue from where you left off.

## 目录所有权 · Directory ownership

| 目录<br>Directory | 负责方<br>Owner | 别人要改怎么办<br>If someone else needs a change |
|---|---|---|
| `docs/`、`AGENTS.md`、`CLAUDE.md`、`.github/` | 后端 + 文档<br>Backend + docs | 开 PR，由负责人审<br>Open a PR for the owner to review |
| `backend/` | 后端<br>Backend | 开 issue 说明需求<br>Open an issue describing what you need |
| `frontend/` | 前端组<br>Frontend group | 前端组内部自己定<br>The frontend group decides internally |
| `content/` | 每个作者只改自己的文件<br>Each author edits only their own files | 改别人的作品前先问作者<br>Ask the author before editing their app |
| `progress/<名字>.md`<br>`progress/<name>.md` | 只有本人<br>Only yourself | 不要改别人的<br>Never edit someone else's |

**数据格式（`docs/DATA_SCHEMA.md`）和接口（`docs/API.md`）是前后端的约定。** 要改，必须由后端发 PR，并在群里通知前端组。\
**The data format (`docs/DATA_SCHEMA.md`) and the API (`docs/API.md`) are the contract between frontend and backend.** Changes must come as a backend PR, announced to the frontend group in the group chat.

## 禁止事项 · Not allowed

- 不直接推 `main`；所有改动走 PR，自动检查通过后由作者本人合并；改到别人负责的目录时，先让负责人看过（见 docs/CONTRIBUTING.md）。\
  No pushing to `main`. Every change goes through a PR that the author merges after the check passes; if it touches someone else's directory, that owner looks first (see docs/CONTRIBUTING.md).
- **AI 工具不执行任何远程 Git 操作**：不 push、不开 PR、不 approve、不 merge、不改 GitHub 设置。只在本地改代码，必要时可以本地 commit；这些远程操作由人本人来做。\
  **AI tools perform no remote Git operations**: no push, no opening PRs, no approving, no merging, no changing GitHub settings. They only change code locally and may make local commits; people do the remote steps themselves.
- 不 force push `main`，也不 force push 别人在审的分支。\
  No force push to `main` or to a branch someone else is reviewing.
- 不提交密钥、token、`.env*` 文件。密钥只放在本地 `.env.local` 和部署平台的环境变量里。\
  No secrets, tokens or `.env*` files in commits. Secrets live only in your local `.env.local` and the hosting platform's environment variables.
- 不把视频文件放进仓库：视频传到 B 站 / YouTube，JSON 里只填链接。\
  No video files in the repo: upload to Bilibili / YouTube and put only the link in the JSON.
- AI 工具只改本任务涉及的文件，不顺手重构别人的代码，不擅自升级或新增依赖。\
  AI tools change only the files the task needs: no refactoring other people's code, no adding or upgrading dependencies on their own.
- 不编造作品数据、用户数量或故事内容。\
  Don't make up app data, user numbers or story content.

## 提交前检查 · Before you commit

- 只改了自己负责的目录。\
  You only changed directories you own.
- 改了 `content/` 的话，JSON 格式符合 `docs/DATA_SCHEMA.md`（在 `backend/` 里跑 `npm run validate`）。\
  If you changed `content/`, the JSON follows `docs/DATA_SCHEMA.md` (run `npm run validate` in `backend/`).
- 更新了自己的 `progress/<名字>.md`。\
  You updated your `progress/<name>.md`.
- PR 描述按模板填写；改了页面要附截图。\
  The PR description follows the template; page changes include screenshots.
