// 测试共用的造数据工具 / shared test fixtures
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { after } from "node:test";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";

export const here = path.dirname(fileURLToPath(import.meta.url));
export const repoContent = path.join(here, "..", "..", "content");
export const tmpRoots: string[] = [];
after(async () => {
  for (const d of tmpRoots) await rm(d, { recursive: true, force: true });
});

// ---------- 造测试数据 / fixture helpers ----------

export function png(w: number, h: number): Buffer {
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (b: Buffer) => {
    let c = 0xffffffff;
    for (const x of b) c = crcTable[(c ^ x) & 0xff]! ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
    const c = Buffer.alloc(4);
    c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(w * 3, 0x80)]);
  const raw = Buffer.concat(Array.from({ length: h }, () => row));
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

export const goodApp = (over: Record<string, unknown> = {}) => ({
  slug: "good-app",
  name: "好用的 App",
  type: "app",
  category: "tools",
  tags: ["效率"],
  platforms: ["ios"],
  tagline: "一句话介绍",
  description: "详细介绍",
  icon: "media/good-app/icon.png",
  screenshots: [],
  video: { bilibili: "https://www.bilibili.com/video/BV1xx411c7mD", youtube: "" },
  links: { appStore: "https://apps.apple.com/app/id1", googlePlay: "", web: "", tryOnline: "" },
  miniprogram: null,
  makers: ["alice"],
  status: "live",
  featured: false,
  createdAt: "2026-12-01",
  updatedAt: "2026-12-09",
  ...over,
});

export const goodMaker = { id: "alice", name: "Alice", avatar: "media/makers/alice.png", bio: "独立开发者", links: { github: "", xiaohongshu: "", website: "" } };

export const longBody = "这是一段足够长的开发者故事。".repeat(30);
export const goodStory = `---\ntitle: 好用的故事\nquote: 谢谢你来用\npublishedAt: 2026-12-26\n---\n\n## 为什么做它\n${longBody}\n`;

export type Files = Record<string, string | Buffer | object>;

/** 在临时目录里造一个 content/，返回它的路径 / build a temporary content/ folder */
export async function makeContent(files: Files): Promise<string> {
  const root = await mkdtemp(path.join(tmpdir(), "app-hub-"));
  tmpRoots.push(root);
  const content = path.join(root, "content");
  for (const d of ["apps", "makers", "stories", "media"]) await mkdir(path.join(content, d), { recursive: true });
  for (const [rel, body] of Object.entries(files)) {
    const full = path.join(content, rel);
    await mkdir(path.dirname(full), { recursive: true });
    const data = Buffer.isBuffer(body) || typeof body === "string" ? body : JSON.stringify(body, null, 2);
    await writeFile(full, data);
  }
  return content;
}

export const baseFiles = (): Files => ({
  "apps/good-app.json": goodApp(),
  "makers/alice.json": goodMaker,
  "stories/good-app.md": goodStory,
  "media/good-app/icon.png": png(512, 512),
  "media/makers/alice.png": png(256, 256),
});
