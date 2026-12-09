# backend

后端负责人维护。接口格式见 [docs/API.md](../docs/API.md)，数据格式见 [docs/DATA_SCHEMA.md](../docs/DATA_SCHEMA.md)。

需要 Node 24（见仓库根目录 `.nvmrc`）。TypeScript 直接用 Node 运行，不需要编译。

```bash
npm ci                    # 第一次先装依赖
npm run validate          # 校验 content/（中英双语提示）
npm run validate:strict   # 上线前：提醒也算错误
npm test                  # 跑测试
npm run typecheck         # TypeScript 类型检查
```

## 结构

```
src/schema.ts      数据格式的代码版本（和 docs/DATA_SCHEMA.md 保持一致）
src/validate.ts    校验 content/：字段、图片、开发者、故事、交叉引用
src/i18n.ts        中英双语提示
scripts/validate.ts  命令行入口
test/              测试（临时目录里造数据，不碰真实 content/）
```

## 计划

1. ~~`content/` 校验脚本（12/18）~~ 已完成
2. 静态接口生成 `/api/*.json` + 故事 Markdown 转 HTML（12/22–12/24）
3. Cloudflare Worker + D1：投稿和点击统计（01/05–01/07）
