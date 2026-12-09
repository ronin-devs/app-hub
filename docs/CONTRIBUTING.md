# 协作规则

目标：5 个人同时写，互不冲突，每个人的进度别人都看得到。

## 1. 谁能 push、谁能合并

**只有仓库负责人能 push 到本仓库，也只有仓库负责人能合并 PR。** 其他人都用 fork 流程：在自己的 fork 里推代码，再向本仓库开 PR。

## 2. 第一次：fork 并配置

1. 在 GitHub 打开本仓库，点右上角 **Fork**，fork 到你自己的账号。
2. 克隆你自己的 fork，并把本仓库加为 `upstream`：

```bash
git clone https://github.com/<你的用户名>/app-hub.git
cd app-hub
git remote add upstream https://github.com/starstarrr/app-hub.git
```

## 3. 日常流程

```bash
git checkout main
git pull upstream main                  # 拿本仓库最新的 main
git checkout -b feat/<名字>-<内容>       # 例如 feat/fe-detail-page
# ……写代码，更新自己的 progress……
git push origin feat/<名字>-<内容>       # 推到你自己的 fork
# 在 GitHub 上向本仓库的 main 开 PR，填模板，等负责人审核和合并
```

- 负责人审核通过后用 squash merge 合并。审核意见要改的，继续推到同一个分支，PR 会自动更新。
- 每天开工前先 `git pull upstream main`，把最新的 `main` 合进自己的分支。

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
- 随 PR 一起提交。**PR 里没有更新 progress，审核人可以不批。**
- 卡住了：写进「卡住了」，同时在群里 @ 能帮忙的人。

模板见 [progress/TEMPLATE.md](../progress/TEMPLATE.md)。

## 7. 审核 PR

- 合并只由仓库负责人做；其他人可以在 PR 下留评论帮忙看。
- 负责人 24 小时内审完。
- 看三件事：只做了描述里说的事；没改别人的目录；附带了 progress 更新。
- 有页面改动的，点开 Cloudflare Pages 的预览链接实际用一遍。
- 有问题就写出具体改法，不只说「不行」。

## 8. 记录决定

所有影响别人的决定（技术栈、数据格式、分区、风格……）写进 [DECISIONS.md](DECISIONS.md)，格式：日期、决定、原因、谁拍板。
