# 协作规则

目标：5 个人同时写，互不冲突，每个人的进度别人都看得到。

## 1. 规则

5 个人都是组织 [ronin-devs](https://github.com/ronin-devs) 的 owner，权限一样，走标准的 PR 流程：

**开分支 → push 分支 → 开 PR → 自动检查通过 → 作者本人 squash merge。**

- `main` 受保护：不能直接推，不能 force push；自动检查没通过合并不了。
- **不强制 approve**：大家都忙，自己的 PR 可以自己合。但改到别人负责的目录（见 MUST_READ 第三节）时，在 PR 里 @ 负责人，等对方回复了再合。
- **自动检查**（`.github/workflows/check.yml`，检查名 `backend-check`）：每个 PR 自动跑后端类型检查、测试和 `content/` 校验。PR 页面下方显示红叉就点进去看哪一步错了，改完推到同一个分支会自动重跑。提 PR 前在 `backend/` 里先跑 `npm run validate`，能省一轮等待。
- push、开 PR、合并都由**本人亲手**做，不交给 AI 工具。

## 2. 第一次：克隆仓库

```bash
git clone https://github.com/ronin-devs/app-hub.git
cd app-hub
```

## 3. 日常流程

```bash
git checkout main
git pull origin main                    # 拿最新的 main
git checkout -b feat/<名字>-<内容>       # 例如 feat/fe-detail-page
# ……写代码，更新自己的 progress……
git push -u origin feat/<名字>-<内容>
# 在 GitHub 上开 PR，填模板；自动检查变绿后自己合并
```

- 自动检查红了，或者有人提了修改意见：继续推到同一个分支，PR 会自动更新。
- 自动检查变绿后，**作者本人**点 Squash and merge，然后删掉分支。
- 每天开工前先 `git pull origin main`，把最新的 `main` 合进自己的分支。

## 4. 分支命名

| 前缀 | 用途 | 例子 |
|---|---|---|
| `feat/` | 新功能 | `feat/fe-detail-page` |
| `fix/` | 修 bug | `fix/be-schema-video` |
| `content/` | 上架或修改作品 | `content/petalpal` |
| `docs/` | 改文档 | `docs/api-submissions` |

## 5. 防冲突规则

1. **只改自己的目录**（见 AGENTS.md 的目录所有权）。要改别人的，先在群里说或开 issue。
2. **一个作品一个文件**：作品、故事、开发者信息各自独立，作者只改自己的。
3. **约定先行**：数据格式和接口先定好，前后端各写各的；前端先用 `content/` 里的样例数据开发。
4. **PR 要小**：一个 PR 只做一件事，最好少于 400 行，1–2 天内合并。
5. **共享文件谁负责谁改**：根目录配置、`docs/DATA_SCHEMA.md`、`docs/API.md` 由后端负责人改；`frontend/` 的依赖和配置由前端组指定的人改。
6. 加依赖先在群里说一声。

## 6. progress 习惯

每人一个文件：`progress/<名字>.md`。不要 5 个人共用一个文件，那样每个 PR 都会冲突。

- 每次结束工作前写一条，**新的写在最上面**。
- 随 PR 一起提交。**PR 里没有更新 progress，就先别合并。**
- 卡住了：写进「卡住了」，同时在群里 @ 能帮忙的人。

模板见 [progress/TEMPLATE.md](../progress/TEMPLATE.md)。

## 7. 合并前自查，帮别人看 PR

自己合并前，自己看三件事：只做了描述里说的事；没改别人的目录（改了就先 @ 负责人）；附带了 progress 更新。

帮别人看 PR（有空就看，不强制）：
- 有页面改动的，点开 Cloudflare Pages 的预览链接实际用一遍。
- 有问题就写出具体改法，不只说「不行」。

## 8. 记录决定

所有影响别人的决定（技术栈、数据格式、分区、风格……）写进 [DECISIONS.md](DECISIONS.md)，格式：日期、决定、原因、谁拍板。
