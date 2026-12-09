// 用法 / Usage:
//   npm run build:api                          生成到 backend/dist · build into backend/dist
//   npm run build:api -- --out <目录/dir>       换输出目录 · another output folder
//   npm run build:api -- --site-url https://…  图片用完整地址 · absolute image URLs (or env SITE_URL)
//   npm run build:api -- <content 目录/dir>     用别的 content · another content folder
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildApi } from "../src/build.ts";

const args = process.argv.slice(2);
const opt = (name: string) => {
  const i = args.indexOf(name);
  return i === -1 ? undefined : args[i + 1];
};
const valued = new Set(["--out", "--site-url"]);
const dirArg = args.find((a, i) => !a.startsWith("--") && !valued.has(args[i - 1] ?? ""));
const here = path.dirname(fileURLToPath(import.meta.url));
const contentDir = path.resolve(dirArg ?? path.join(here, "..", "..", "content"));
const outDir = path.resolve(opt("--out") ?? path.join(here, "..", "dist"));
const siteUrl = opt("--site-url") ?? process.env.SITE_URL;

const result = await buildApi(contentDir, outDir, { siteUrl });
const errors = result.issues.filter((i) => i.level === "error");
if (!result.ok) {
  for (const e of errors) console.error(`✗ ${e.file}${e.field ? ` ${e.field}` : ""}: ${e.message.zh} · ${e.message.en}`);
  console.error(
    `\n✗ 校验没通过，没有生成接口。运行 npm run validate 看详情。` +
      ` · Validation failed, nothing was built. Run npm run validate for details.`,
  );
  process.exitCode = 1;
} else {
  const api = result.files.filter((f) => f.startsWith("api/")).length;
  const media = result.files.filter((f) => f.startsWith("media/")).length;
  console.log(`✓ 生成 ${api} 个接口文件、${media} 张图片 → ${outDir}`);
  console.log(`✓ built ${api} API files and ${media} images → ${outDir}`);
}
