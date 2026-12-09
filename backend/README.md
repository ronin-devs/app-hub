# backend

后端负责人维护。接口格式见 [docs/API.md](../docs/API.md)，数据格式见 [docs/DATA_SCHEMA.md](../docs/DATA_SCHEMA.md)。\
Maintained by the backend owner. API format: [docs/API.md](../docs/API.md). Data format: [docs/DATA_SCHEMA.md](../docs/DATA_SCHEMA.md).

需要 Node 24（见仓库根目录 `.nvmrc`）。TypeScript 直接用 Node 运行，不需要编译。\
Requires Node 24 (see `.nvmrc` at the repo root). Node runs the TypeScript directly; there's no compile step.

```bash
npm ci                    # 第一次先装依赖 · install dependencies first
npm run validate          # 校验 content/（中英双语提示） · validate content/ (bilingual messages)
npm run validate:strict   # 上线前：提醒也算错误 · pre-launch: warnings become errors
npm run build:api         # 生成静态接口到 dist/（先校验，有错误不生成） · build the static API into dist/ (validates first; nothing is built on errors)
npm run dev:api           # 本地接口服务器 http://localhost:4000，改 content/ 自动重新生成 · local API server, rebuilds when content/ changes
```

写入接口（投稿、点击统计）在本地跑（第一次会下载 wrangler，要等一会儿）：\
Run the write API (submissions, click stats) locally (the first run downloads wrangler, which takes a while):

```bash
cp .dev.vars.example .dev.vars   # 第一次 · first time
npm run db:migrate:local         # 第一次，或者 migrations/ 有新文件时 · first time, or when migrations/ has new files
npm run dev:worker               # http://localhost:8787
```

```bash
npm test                  # 跑测试 · run the tests
npm run typecheck         # TypeScript 类型检查 · TypeScript typecheck
```

## 结构 · Layout

```
src/schema.ts        数据格式的代码版本（和 docs/DATA_SCHEMA.md 保持一致） · the data format in code (kept in sync with docs/DATA_SCHEMA.md)
src/validate.ts      校验 content/：字段、图片、开发者、故事、交叉引用 · validates content/: fields, images, makers, stories, cross-references
src/build.ts         生成静态接口（格式和 docs/API.md 保持一致，开头是接口的 TypeScript 类型） · builds the static API (matches docs/API.md; API types at the top)
src/labels.ts        类型、细分区、平台、状态的中英文名 · Chinese and English names for types, categories, platforms, statuses
src/i18n.ts          中英双语提示 · bilingual messages
src/zod-issues.ts    zod 报错转中英双语（校验脚本和 Worker 共用） · turns zod issues into bilingual messages (shared by the validator and the Worker)
src/worker/          写入接口 Worker：POST /api/submissions、POST /api/events · write-API Worker
scripts/validate.ts  校验命令 · validate command
scripts/build-api.ts 生成命令（--out 输出目录，--site-url 或 SITE_URL 图片完整地址） · build command (--out folder; --site-url or SITE_URL for absolute image URLs)
scripts/serve.ts     本地接口服务器 · local API server
migrations/          D1 表结构（只加新文件，不改旧文件） · D1 tables (add new files, never edit old ones)
wrangler.jsonc       Worker 配置（database_id 上线前换成真的） · Worker config (replace database_id with the real one before launch)
test/                测试（临时目录里造数据，不碰真实 content/） · tests (fixtures in temp folders, never the real content/)
```

## 计划 · Plan

1. ~~`content/` 校验脚本（12/18）~~ 已完成 · ~~content/ validator (12/18)~~ done
2. ~~静态接口生成 `/api/*.json` + 故事 Markdown 转 HTML（12/22–12/24）~~ 已完成 · ~~static API + story Markdown to HTML (12/22–12/24)~~ done
3. Cloudflare Pages 自动部署和 PR 预览（12/24，要等前端技术栈定了一起配）\
   Cloudflare Pages auto-deploy and PR previews (12/24, set up together once the frontend stack is chosen)
4. ~~Cloudflare Worker + D1：投稿和点击统计~~ 代码和测试已完成，01/05 部署（要用后端负责人的 Cloudflare 账号）\
   ~~Cloudflare Worker + D1: submissions and click stats~~ code and tests done; deploy 01/05 (needs the backend owner's Cloudflare account)

## 看投稿和统计（上线后，需要 Cloudflare 账号权限） · Viewing submissions and stats (after launch, needs Cloudflare access)

```bash
npx wrangler@4.172.1 d1 execute app-hub --remote --command "SELECT id, name, contact, created_at FROM submissions WHERE status = 'pending' ORDER BY created_at"
npx wrangler@4.172.1 d1 execute app-hub --remote --command "SELECT slug, type, SUM(count) AS n FROM event_counts GROUP BY slug, type ORDER BY n DESC"
```

投稿里有联系方式，查出来的结果不要截图发群。\
Submissions contain contact details: never screenshot the results into the group chat.
