# AGENTS.md

人和 AI 编程工具（Claude Code、Cursor、Codex、Copilot 等）在这个仓库里都要遵守这些规则。

## 开始任何任务前

1. 读 `MUST_READ.md`（必读，里面的红线不能违反），再读 `README.md` 和 `docs/` 里和任务相关的文档。
2. 读 `docs/DECISIONS.md`，不要推翻已经定下的决定。想改，先在 DECISIONS.md 提出来，开会讨论。
3. 读自己的 `progress/<名字>.md`，接着上次的进度做。

## 目录所有权

| 目录 | 负责方 | 别人要改怎么办 |
|---|---|---|
| `docs/`、`AGENTS.md`、`CLAUDE.md`、`.github/` | 后端 + 文档 | 开 PR，由负责人审 |
| `backend/` | 后端 | 开 issue 说明需求 |
| `frontend/` | 前端组 | 前端组内部自己定 |
| `content/` | 每个作者只改自己的文件 | 改别人的作品前先问作者 |
| `progress/<名字>.md` | 只有本人 | 不要改别人的 |

**数据格式（`docs/DATA_SCHEMA.md`）和接口（`docs/API.md`）是前后端的约定。** 要改，必须由后端发 PR，并在群里通知前端组。

## 禁止事项

- 不直接推 `main`；所有改动走 PR，自动检查通过后由作者本人合并；改到别人负责的目录时，先让负责人看过（见 docs/CONTRIBUTING.md）。
- **AI 工具不执行任何远程 Git 操作**：不 push、不开 PR、不 approve、不 merge、不改 GitHub 设置。只在本地改代码，必要时可以本地 commit；这些远程操作由人本人来做。
- 不 force push `main`，也不 force push 别人在审的分支。
- 不提交密钥、token、`.env*` 文件。密钥只放在本地 `.env.local` 和部署平台的环境变量里。
- 不把视频文件放进仓库：视频传到 B 站 / YouTube，JSON 里只填链接。
- AI 工具只改本任务涉及的文件，不顺手重构别人的代码，不擅自升级或新增依赖。
- 不编造作品数据、用户数量或故事内容。

## 提交前检查

- 只改了自己负责的目录。
- 改了 `content/` 的话，JSON 格式符合 `docs/DATA_SCHEMA.md`。
- 更新了自己的 `progress/<名字>.md`。
- PR 描述按模板填写；改了页面要附截图。
