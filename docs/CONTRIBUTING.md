# 协作规则

目标：5 个人同时写，互不冲突，每个人的进度别人都看得到。

## 1. 日常流程

```bash
git checkout main
git pull origin main
git checkout -b feat/<名字>-<内容>     # 例如 feat/be-schema
# ……写代码……
git push origin feat/<名字>-<内容>
# 在 GitHub 上开 PR，填模板，等审核
```

- `main` 受保护：不能直接推，只能通过 PR 合并，至少 1 人审核，用 squash merge。
- 每天开工前先把最新的 `main` 合进自己的分支。

## 2. 分支命名

| 前缀 | 用途 | 例子 |
|---|---|---|
| `feat/` | 新功能 | `feat/fe-detail-page` |
| `fix/` | 修 bug | `fix/be-schema-video` |
| `content/` | 上架或修改作品 | `content/petalpal` |
| `docs/` | 改文档 | `docs/api-submissions` |

## 3. 防冲突规则

1. **只改自己的目录**（见 AGENTS.md 的目录所有权）。要改别人的，先在群里说或开 issue。
2. **一个作品一个文件**：作品、故事、开发者信息各自独立，作者只改自己的。
3. **约定先行**：数据格式和接口先定好，前后端各写各的；前端先用 `content/` 里的样例数据开发。
4. **PR 要小**：一个 PR 只做一件事，最好少于 400 行，1–2 天内合并。
5. **共享文件谁负责谁改**：根目录配置、`docs/DATA_SCHEMA.md`、`docs/API.md` 由后端负责人改；`frontend/` 的依赖和配置由前端组指定的人改。
6. 加依赖先在群里说一声。

## 4. progress 习惯

每人一个文件：`progress/<名字>.md`。不要 5 个人共用一个文件，那样每个 PR 都会冲突。

- 每次结束工作前写一条，**新的写在最上面**。
- 随 PR 一起提交。**PR 里没有更新 progress，审核人可以不批。**
- 卡住了：写进「卡住了」，同时在群里 @ 能帮忙的人。

模板见 [progress/TEMPLATE.md](../progress/TEMPLATE.md)。

## 5. 审核别人的 PR

- 24 小时内审完。
- 看三件事：只做了描述里说的事；没改别人的目录；附带了 progress 更新。
- 有页面改动的，点开 Cloudflare Pages 的预览链接实际用一遍。
- 有问题就写出具体改法，不只说「不行」。

## 6. 记录决定

所有影响别人的决定（技术栈、数据格式、分区、风格……）写进 [DECISIONS.md](DECISIONS.md)，格式：日期、决定、原因、谁拍板。
