# backend

后端负责人维护。接口格式见 [docs/API.md](../docs/API.md)，数据格式见 [docs/DATA_SCHEMA.md](../docs/DATA_SCHEMA.md)。

需要 Node 24（见仓库根目录 `.nvmrc`）。TypeScript 直接用 Node 运行，不需要编译。

```bash
npm ci                    # 第一次先装依赖
npm run validate          # 校验 content/（中英双语提示）
npm run validate:strict   # 上线前：提醒也算错误
npm run build:api         # 生成静态接口到 dist/（先校验，有错误不生成）
npm run dev:api           # 本地接口服务器 http://localhost:4000，改 content/ 自动重新生成
```

写入接口（投稿、点击统计）在本地跑（第一次会下载 wrangler，要等一会儿）：

```bash
cp .dev.vars.example .dev.vars   # 第一次
npm run db:migrate:local         # 第一次，或者 migrations/ 有新文件时
npm run dev:worker               # http://localhost:8787
```

```bash
npm test                  # 跑测试
npm run typecheck         # TypeScript 类型检查
```

## 结构

```
src/schema.ts        数据格式的代码版本（和 docs/DATA_SCHEMA.md 保持一致）
src/validate.ts      校验 content/：字段、图片、开发者、故事、交叉引用
src/build.ts         生成静态接口（格式和 docs/API.md 保持一致，开头是接口的 TypeScript 类型）
src/labels.ts        类型、细分区、平台、状态的中英文名
src/i18n.ts          中英双语提示
scripts/validate.ts  校验命令
scripts/build-api.ts 生成命令（--out 输出目录，--site-url 或 SITE_URL 图片完整地址）
scripts/serve.ts     本地接口服务器
src/zod-issues.ts    zod 报错转中英双语（校验脚本和 Worker 共用）
src/worker/          写入接口 Worker：POST /api/submissions、POST /api/events
migrations/          D1 表结构（只加新文件，不改旧文件）
wrangler.jsonc       Worker 配置（database_id 上线前换成真的）
test/              测试（临时目录里造数据，不碰真实 content/）
```

## 计划

1. ~~`content/` 校验脚本（12/18）~~ 已完成
2. ~~静态接口生成 `/api/*.json` + 故事 Markdown 转 HTML（12/22–12/24）~~ 已完成
3. Cloudflare Pages 自动部署和 PR 预览（12/24，要等前端技术栈定了一起配）
4. ~~Cloudflare Worker + D1：投稿和点击统计~~ 代码和测试已完成，01/05 部署（要用后端负责人的 Cloudflare 账号）

## 看投稿和统计（上线后，需要 Cloudflare 账号权限）

```bash
npx wrangler@4.172.1 d1 execute app-hub --remote --command "SELECT id, name, contact, created_at FROM submissions WHERE status = 'pending' ORDER BY created_at"
npx wrangler@4.172.1 d1 execute app-hub --remote --command "SELECT slug, type, SUM(count) AS n FROM event_counts GROUP BY slug, type ORDER BY n DESC"
```

投稿里有联系方式，查出来的结果不要截图发群。
