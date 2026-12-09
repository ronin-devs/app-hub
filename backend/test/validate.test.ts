import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import zlib from "node:zlib";
import { pngSize, validateContent, type Issue } from "../src/validate.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoContent = path.join(here, "..", "..", "content");
const tmpRoots: string[] = [];
after(async () => {
  for (const d of tmpRoots) await rm(d, { recursive: true, force: true });
});

// ---------- 造测试数据 / fixture helpers ----------

function png(w: number, h: number): Buffer {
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

const goodApp = (over: Record<string, unknown> = {}) => ({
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

const goodMaker = { id: "alice", name: "Alice", avatar: "media/makers/alice.png", bio: "独立开发者", links: { github: "", xiaohongshu: "", website: "" } };

const longBody = "这是一段足够长的开发者故事。".repeat(30);
const goodStory = `---\ntitle: 好用的故事\nquote: 谢谢你来用\npublishedAt: 2026-12-26\n---\n\n## 为什么做它\n${longBody}\n`;

type Files = Record<string, string | Buffer | object>;

/** 在临时目录里造一个 content/，返回它的路径 / build a temporary content/ folder */
async function makeContent(files: Files): Promise<string> {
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

const baseFiles = (): Files => ({
  "apps/good-app.json": goodApp(),
  "makers/alice.json": goodMaker,
  "stories/good-app.md": goodStory,
  "media/good-app/icon.png": png(512, 512),
  "media/makers/alice.png": png(256, 256),
});

const errors = (issues: Issue[]) => issues.filter((i) => i.level === "error");
const warnings = (issues: Issue[]) => issues.filter((i) => i.level === "warning");
const has = (issues: Issue[], field: string | undefined, zhPart: string) =>
  issues.some((i) => i.field === field && i.message.zh.includes(zhPart));

async function run(files: Files) {
  return validateContent(await makeContent(files));
}

// ---------- 测试 / tests ----------

describe("合格的数据 / valid content", () => {
  test("仓库里的样例没有错误 / the repo's sample content has no errors", async () => {
    assert.deepEqual(errors(await validateContent(repoContent)), []);
  });

  test("完整的 App 没有错误也没有提醒 / a complete app has no errors or warnings", async () => {
    assert.deepEqual(await run(baseFiles()), []);
  });

  test("完整的小程序没有错误 / a complete mini program has no errors", async () => {
    const files = baseFiles();
    files["apps/good-app.json"] = goodApp({
      type: "miniprogram",
      platforms: ["wechat"],
      miniprogram: { platform: "wechat", qrcode: "media/good-app/qr.png" },
      links: { appStore: "", googlePlay: "", web: "", tryOnline: "" },
    });
    files["media/good-app/qr.png"] = png(300, 300);
    assert.deepEqual(await run(files), []);
  });

  test("30 个汉字的 tagline 刚好可以 / exactly 30 Chinese characters is allowed", async () => {
    const files = baseFiles();
    files["apps/good-app.json"] = goodApp({ tagline: "字".repeat(30) });
    assert.deepEqual(errors(await run(files)), []);
  });
});

describe("每条消息都是双语 / every message is bilingual", () => {
  test("zh 和 en 都不为空，且不一样 / zh and en are both set and differ", async () => {
    const files = baseFiles();
    files["apps/good-app.json"] = goodApp({ tagline: "字".repeat(31), category: "food", extra: 1 });
    const issues = await run(files);
    assert.ok(issues.length >= 3);
    for (const i of issues) {
      assert.ok(i.message.zh && i.message.en, JSON.stringify(i));
      assert.notEqual(i.message.zh, i.message.en);
    }
  });
});

describe("能抓到的错误 / errors it catches", () => {
  test("JSON 格式错误 / invalid JSON", async () => {
    const files = baseFiles();
    files["apps/good-app.json"] = '{ "slug": "good-app", }';
    assert.ok(has(await run(files), undefined, "不是合法的 JSON"));
  });

  test("字段拼错：报不认识的字段，也报缺少必填字段 / typo: unknown field and missing field", async () => {
    const files = baseFiles();
    const { tagline, ...rest } = goodApp();
    files["apps/good-app.json"] = { ...rest, tagLine: tagline };
    const issues = await run(files);
    assert.ok(has(issues, "tagLine", "不认识的字段"));
    assert.ok(has(issues, "tagline", "缺少必填字段"));
  });

  test("超过字数 / too long", async () => {
    const files = baseFiles();
    files["apps/good-app.json"] = goodApp({ tagline: "字".repeat(31) });
    assert.ok(has(await run(files), "tagline", "不能超过 30 字"));
  });

  test("细分区写错 / unknown category", async () => {
    const files = baseFiles();
    files["apps/good-app.json"] = goodApp({ category: "food" });
    assert.ok(has(await run(files), "category", "只能是这些值之一"));
  });

  test("类型不对 / wrong type", async () => {
    const files = baseFiles();
    files["apps/good-app.json"] = goodApp({ platforms: "ios" });
    assert.ok(has(await run(files), "platforms", "类型不对"));
  });

  test("slug 和文件名不一致 / slug doesn't match file name", async () => {
    const files = baseFiles();
    files["apps/good-app.json"] = goodApp({ slug: "other-app" });
    assert.ok(has(await run(files), "slug", "要和文件名"));
  });

  test("开发者不存在 / unknown maker", async () => {
    const files = baseFiles();
    files["apps/good-app.json"] = goodApp({ makers: ["bob"] });
    assert.ok(has(await run(files), "makers[0]", "找不到开发者"));
  });

  test("图标尺寸不对 / wrong icon size", async () => {
    const files = baseFiles();
    files["media/good-app/icon.png"] = png(100, 100);
    assert.ok(has(await run(files), "icon", "尺寸应为 512×512"));
  });

  test("图片文件不存在 / missing image", async () => {
    const files = baseFiles();
    files["apps/good-app.json"] = goodApp({ screenshots: ["media/good-app/1.webp"] });
    assert.ok(has(await run(files), "screenshots[0]", "找不到文件"));
  });

  test("截图太大 / screenshot too large", async () => {
    const files = baseFiles();
    files["apps/good-app.json"] = goodApp({ screenshots: ["media/good-app/1.webp"] });
    files["media/good-app/1.webp"] = Buffer.alloc(301 * 1024);
    assert.ok(has(await run(files), "screenshots[0]", "文件太大"));
  });

  test("小程序没填 miniprogram / mini program without miniprogram", async () => {
    const files = baseFiles();
    files["apps/good-app.json"] = goodApp({ type: "miniprogram", platforms: ["wechat"] });
    assert.ok(has(await run(files), "miniprogram", "小程序必须填"));
  });

  test("小程序平台不在 platforms 里 / mini program platform missing from platforms", async () => {
    const files = baseFiles();
    files["apps/good-app.json"] = goodApp({
      type: "miniprogram",
      platforms: ["ios"],
      miniprogram: { platform: "wechat", qrcode: "media/good-app/qr.png" },
    });
    files["media/good-app/qr.png"] = png(300, 300);
    assert.ok(has(await run(files), "platforms", "要包含小程序的平台"));
  });

  test("视频链接不是 B 站 / bilibili field with a non-Bilibili link", async () => {
    const files = baseFiles();
    files["apps/good-app.json"] = goodApp({ video: { bilibili: "https://example.com/v", youtube: "" } });
    assert.ok(has(await run(files), "video.bilibili", "bilibili.com"));
  });

  test("http 链接不行 / plain http links are rejected", async () => {
    const files = baseFiles();
    files["apps/good-app.json"] = goodApp({
      links: { appStore: "http://apps.apple.com/app/id1", googlePlay: "", web: "", tryOnline: "" },
    });
    assert.ok(has(await run(files), "links.appStore", "https://"));
  });

  test("不存在的日期 / impossible date", async () => {
    const files = baseFiles();
    files["apps/good-app.json"] = goodApp({ createdAt: "2026-02-30" });
    assert.ok(has(await run(files), "createdAt", "不是一个真实存在的日期"));
  });

  test("故事找不到对应作品 / story without an app", async () => {
    const files = baseFiles();
    files["stories/ghost.md"] = goodStory;
    assert.ok(has(await run(files), undefined, "找不到对应的作品"));
  });

  test("故事缺 frontmatter 字段 / story missing frontmatter field", async () => {
    const files = baseFiles();
    files["stories/good-app.md"] = `---\ntitle: 只有标题\npublishedAt: 2026-12-26\n---\n${longBody}`;
    assert.ok(has(await run(files), "quote", "缺少必填字段"));
  });

  test("视频文件放进了仓库 / video committed to media/", async () => {
    const files = baseFiles();
    files["media/good-app/demo.mp4"] = Buffer.alloc(10);
    assert.ok(has(await run(files), undefined, "视频不要放进仓库"));
  });
});

describe("提醒 / warnings", () => {
  test("没有视频、没有故事、没有入口 / no video, no story, no entry", async () => {
    const files = baseFiles();
    delete files["stories/good-app.md"];
    files["apps/good-app.json"] = goodApp({
      video: { bilibili: "", youtube: "" },
      links: { appStore: "", googlePlay: "", web: "", tryOnline: "" },
    });
    const issues = await run(files);
    assert.deepEqual(errors(issues), []);
    const w = warnings(issues);
    assert.ok(has(w, "video", "还没有演示视频"));
    assert.ok(has(w, undefined, "还没有开发者故事"));
    assert.ok(has(w, "links", "没有任何下载"));
  });

  test("没人引用的图片 / unreferenced image", async () => {
    const files = baseFiles();
    files["media/good-app/old.png"] = png(10, 10);
    assert.ok(has(warnings(await run(files)), undefined, "没有被任何 JSON 引用"));
  });
});

describe("命令行 / CLI", () => {
  const exec = promisify(execFile);
  const cli = path.join(here, "..", "scripts", "validate.ts");
  const runCli = async (args: string[]) => {
    try {
      const r = await exec(process.execPath, ["--disable-warning=ExperimentalWarning", cli, ...args]);
      return { code: 0, out: r.stdout };
    } catch (e) {
      const err = e as { code: number; stdout: string };
      return { code: err.code, out: err.stdout };
    }
  };

  test("通过时退出码 0 / exit 0 when valid", async () => {
    const { code, out } = await runCli([await makeContent(baseFiles())]);
    assert.equal(code, 0);
    assert.match(out, /校验通过 · ✓ validation passed/);
  });

  test("有错误时退出码 1 / exit 1 on errors", async () => {
    const files = baseFiles();
    files["apps/good-app.json"] = goodApp({ category: "food" });
    const { code } = await runCli([await makeContent(files)]);
    assert.equal(code, 1);
  });

  test("--strict 时提醒也算错误 / --strict turns warnings into errors", async () => {
    const files = baseFiles();
    delete files["stories/good-app.md"];
    const dir = await makeContent(files);
    assert.equal((await runCli([dir])).code, 0);
    assert.equal((await runCli([dir, "--strict"])).code, 1);
  });

  test("--lang en 只输出英文 / --lang en prints English only", async () => {
    const files = baseFiles();
    files["apps/good-app.json"] = goodApp({ category: "food" });
    const { out } = await runCli([await makeContent(files), "--lang", "en"]);
    assert.match(out, /must be one of/);
    assert.doesNotMatch(out, /只能是/);
  });
});

test("pngSize 读出宽高 / pngSize reads dimensions", () => {
  assert.deepEqual(pngSize(png(512, 256)), { width: 512, height: 256 });
  assert.equal(pngSize(Buffer.from("not a png")), null);
});
