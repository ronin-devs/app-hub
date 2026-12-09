// 本地接口服务器，给前端开发用：生成一次，content/ 一改就重新生成。
// Local API server for frontend development: builds once, rebuilds when content/ changes.
//
//   npm run dev:api                 http://localhost:4000/api/apps.json
//   PORT=5000 npm run dev:api       换端口 · another port
import { watch } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildApi } from "../src/build.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
const contentDir = path.resolve(here, "..", "..", "content");
const outDir = path.resolve(here, "..", "dist");
const port = Number(process.env.PORT ?? 4000);

const TYPES: Record<string, string> = {
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

async function rebuild() {
  const r = await buildApi(contentDir, outDir);
  const time = new Date().toLocaleTimeString();
  if (r.ok) console.log(`[${time}] ✓ 已生成 · built`);
  else {
    const n = r.issues.filter((i) => i.level === "error").length;
    console.log(`[${time}] ✗ ${n} 个错误，接口没更新，运行 npm run validate 看详情 · ${n} errors, API not updated; run npm run validate`);
  }
}

await rebuild();

let timer: NodeJS.Timeout | undefined;
let running = Promise.resolve();
watch(contentDir, { recursive: true }, () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    running = running.then(rebuild, rebuild);
  }, 200);
});

const notFound = { error: { code: "not_found", message: { zh: "不存在", en: "not found" } } };

createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "no-store");
  const pathname = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname);
  const file = path.join(outDir, pathname);
  const allowed = (pathname.startsWith("/api/") || pathname.startsWith("/media/")) && file.startsWith(outDir + path.sep);
  if (req.method === "GET" && allowed) {
    try {
      await running;
      if ((await stat(file)).isFile()) {
        res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] ?? "application/octet-stream" });
        res.end(await readFile(file));
        return;
      }
    } catch {
      // 落到 404 / fall through to 404
    }
  }
  res.writeHead(404, { "Content-Type": TYPES[".json"] });
  res.end(JSON.stringify(notFound));
}).listen(port, () => {
  console.log(`接口服务器 · API server: http://localhost:${port}/api/apps.json`);
  console.log("改 content/ 会自动重新生成，Ctrl+C 停止 · edits to content/ rebuild automatically, Ctrl+C to stop");
});
