# App 之家

> 独立开发者作品展示站：每个作品 = 一段演示视频 + 一篇开发者故事 + 下载 / 在线试玩入口。

我们 5 个人把自己做的 App 和小程序放在一起，共同展示、共同推广。以后也开放给其他独立开发者投稿：大家上来能找到好用的东西，也能讲自己的故事、宣传自己的作品。

由 [独立开发者军团 ronin-devs](https://github.com/ronin-devs) 共同维护。

> **第一次来？先读 [MUST_READ.md](MUST_READ.md)，读完再动手。**

**状态**：想法阶段（2026-12-09）。文档先行，开工会 2026-12-13，目标 2027-01-10 上线。

## 先读这些

| 文档 | 内容 |
|---|---|
| [docs/PRD.md](docs/PRD.md) | 做什么：定位、分类、页面、第一版范围 |
| [docs/ROADMAP.md](docs/ROADMAP.md) | 什么时候交付：里程碑和每周任务 |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | 怎么搭：仓库结构、前后端分工、部署 |
| [docs/DATA_SCHEMA.md](docs/DATA_SCHEMA.md) | 作品、开发者、故事的数据格式 |
| [docs/API.md](docs/API.md) | 前端怎么拿数据：接口约定 |
| [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) | 怎么协作：分支、PR、防冲突规则 |
| [docs/STORY_GUIDE.md](docs/STORY_GUIDE.md) | 怎么写开发者故事、怎么录演示视频 |
| [docs/DECISIONS.md](docs/DECISIONS.md) | 已经定了什么、还有什么要开会定 |
| [AGENTS.md](AGENTS.md) | 人和 AI 都要遵守的规则 |

## 分工

| 方向 | 负责 | 说明 |
|---|---|---|
| 后端 + 文档 | 发起人 | 定大方向、数据格式、接口约定、后端和部署 |
| 前端 | 前端组 | 框架、视觉风格、页面怎么写，前端组自己决定，写进 DECISIONS.md |
| 内容 + 推广 + 测试 | 待定 | 收集作品资料、润色故事、推广排期、上线前测试 |

具体到人在开工会上认领，写进 [docs/DECISIONS.md](docs/DECISIONS.md)。

## 仓库结构（计划）

```
docs/            文档（先写这里）
content/         作品数据：一个作品一个文件，作者自己提交
  apps/          <slug>.json   作品信息
  stories/       <slug>.md     开发者故事
  makers/        <id>.json     开发者信息
backend/         后端（后端负责）
frontend/        前端（前端组负责，技术栈自选）
progress/        每人一个进度文件
```

## 怎么参与

1. 读 [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md)。
2. 从最新的 `main` 开自己的分支 → push → 开 PR → 自动检查通过 → 你自己 squash merge。不直接推 `main`。
3. 每次结束工作前，在 `progress/<你的名字>.md` 写一条进度。
4. 上架自己的作品：照着 `content/` 里的 `example-app` 样例各加一个文件。
