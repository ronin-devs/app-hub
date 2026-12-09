import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, test } from "node:test";
import { promisify } from "node:util";
import { bilibiliEmbed, buildApi, youtubeEmbed, type AppDetail, type AppSummary, type StorySummary } from "../src/build.ts";
import { CATEGORIES, PLATFORMS, STATUSES, TYPES } from "../src/schema.ts";
import { baseFiles, goodApp, goodMaker, goodStory, here, makeContent, png, repoContent, tmpRoots, type Files } from "./helpers.ts";

const NOW = new Date("2026-12-20T08:30:00.123Z");

async function outDir() {
  const d = await mkdtemp(path.join(tmpdir(), "app-hub-out-"));
  tmpRoots.push(d);
  return d;
}

async function build(files: Files, opts: { siteUrl?: string } = {}) {
  const out = await outDir();
  const result = await buildApi(await makeContent(files), out, { now: NOW, ...opts });
  const read = async <T>(rel: string): Promise<T> => JSON.parse(await readFile(path.join(out, rel), "utf8")) as T;
  return { out, result, read };
}

const exists = (p: string) =>
  readFile(p).then(
    () => true,
    () => false,
  );

/** 多个作品的数据 / several apps for ordering and related tests */
function manyApps(): Files {
  const files = baseFiles();
  const add = (slug: string, over: Record<string, unknown>) => {
    files[`apps/${slug}.json`] = goodApp({ slug, icon: `media/${slug}/icon.png`, ...over });
    files[`media/${slug}/icon.png`] = png(512, 512);
  };
  add("old-tool", { updatedAt: "2026-12-02" });
  add("new-tool", { updatedAt: "2026-12-08" });
  add("beta-tool", { status: "beta", updatedAt: "2026-12-09" });
  add("soon-tool", { status: "coming", links: { appStore: "", googlePlay: "", web: "", tryOnline: "" } });
  add("star-tool", { featured: true, updatedAt: "2026-12-03" });
  add("a-game", { category: "game" });
  return files;
}

describe("生成结果 / build output", () => {
  test("仓库里的样例能生成 / the repo's sample content builds", async () => {
    const out = await outDir();
    const r = await buildApi(repoContent, out, { now: NOW });
    assert.equal(r.ok, true);
    for (const f of ["api/apps.json", "api/stories.json", "api/makers.json", "api/meta.json", "_headers"]) {
      assert.ok(r.files.includes(f), f);
    }
  });

  test("作品列表：精简字段、图片路径、生成时间 / app list: summary fields, image paths, build time", async () => {
    const { result, read } = await build(baseFiles());
    assert.equal(result.ok, true);
    const { apps, generatedAt } = await read<{ apps: AppSummary[]; generatedAt: string }>("api/apps.json");
    assert.equal(generatedAt, "2026-12-20T08:30:00Z");
    assert.deepEqual(apps, [
      {
        slug: "good-app",
        name: "好用的 App",
        type: "app",
        category: "tools",
        platforms: ["ios"],
        tags: ["效率"],
        tagline: "一句话介绍",
        icon: "/media/good-app/icon.png",
        status: "live",
        featured: false,
        hasStory: true,
        hasVideo: true,
        makers: [{ id: "alice", name: "Alice", avatar: "/media/makers/alice.png" }],
        updatedAt: "2026-12-09",
      },
    ]);
  });

  test("--site-url 让图片变成完整地址 / siteUrl makes image URLs absolute", async () => {
    const { read } = await build(baseFiles(), { siteUrl: "https://apphub.example/" });
    const { apps } = await read<{ apps: AppSummary[] }>("api/apps.json");
    assert.equal(apps[0]!.icon, "https://apphub.example/media/good-app/icon.png");
  });

  test("作品详情：开发者、故事 HTML、播放器地址 / app detail: makers, story HTML, embed URL", async () => {
    const { read } = await build(baseFiles());
    const { app } = await read<{ app: AppDetail }>("api/apps/good-app.json");
    assert.deepEqual(app.makers, [{ ...goodMaker, avatar: "/media/makers/alice.png" }]);
    assert.equal(app.story?.title, "好用的故事");
    assert.equal(app.story?.publishedAt, "2026-12-26");
    assert.match(app.story!.html, /^<h2>为什么做它<\/h2>\n<p>/);
    assert.equal(app.videoEmbed.bilibili, "https://player.bilibili.com/player.html?bvid=BV1xx411c7mD&autoplay=0");
    assert.equal(app.videoEmbed.youtube, null);
    assert.deepEqual(app.related, []);
  });

  test("小程序码换成图片地址 / mini program QR code becomes a URL", async () => {
    const files = baseFiles();
    files["apps/good-app.json"] = goodApp({
      type: "miniprogram",
      platforms: ["wechat"],
      miniprogram: { platform: "wechat", qrcode: "media/good-app/qr.png" },
      links: { appStore: "", googlePlay: "", web: "", tryOnline: "" },
    });
    files["media/good-app/qr.png"] = png(300, 300);
    const { read, out } = await build(files);
    const { app } = await read<{ app: AppDetail }>("api/apps/good-app.json");
    assert.deepEqual(app.miniprogram, { platform: "wechat", qrcode: "/media/good-app/qr.png" });
    assert.ok(await exists(path.join(out, "media/good-app/qr.png")));
  });

  test("没有故事时 story 是 null / story is null without a story file", async () => {
    const files = baseFiles();
    delete files["stories/good-app.md"];
    const { read } = await build(files);
    const { app } = await read<{ app: AppDetail }>("api/apps/good-app.json");
    assert.equal(app.story, null);
    assert.equal(app.hasStory, false);
    assert.deepEqual((await read<{ stories: unknown[] }>("api/stories.json")).stories, []);
  });

  test("故事里的 HTML 和 javascript: 链接不会生效 / raw HTML and javascript: links are neutralised", async () => {
    const files = baseFiles();
    files["stories/good-app.md"] = `${goodStory}\n<script>alert(1)</script>\n\n[点我](javascript:alert(1))\n`;
    const { read } = await build(files);
    const { app } = await read<{ app: AppDetail }>("api/apps/good-app.json");
    assert.ok(!app.story!.html.includes("<script>"));
    assert.ok(app.story!.html.includes("&lt;script&gt;"));
    assert.ok(!app.story!.html.includes('href="javascript:'));
  });
});

describe("排序和推荐 / ordering and related", () => {
  test("推荐优先，再按状态，再按更新时间 / featured, then status, then newest", async () => {
    const { read } = await build(manyApps());
    const { apps } = await read<{ apps: AppSummary[] }>("api/apps.json");
    assert.deepEqual(
      apps.map((a) => a.slug),
      ["star-tool", "a-game", "good-app", "new-tool", "old-tool", "beta-tool", "soon-tool"],
    );
  });

  test("related：同细分区、不含自己、最多 4 个 / related: same category, not itself, max 4", async () => {
    const { read } = await build(manyApps());
    const { app } = await read<{ app: AppDetail }>("api/apps/good-app.json");
    assert.deepEqual(
      app.related.map((a) => a.slug),
      ["star-tool", "new-tool", "old-tool", "beta-tool"],
    );
    const game = await read<{ app: AppDetail }>("api/apps/a-game.json");
    assert.deepEqual(game.app.related, []);
  });

  test("故事按发布时间倒序，封面优先用第一张截图 / stories newest first; cover is the first screenshot", async () => {
    const files = manyApps();
    files["stories/new-tool.md"] = goodStory.replace("2026-12-26", "2026-12-30");
    files["apps/new-tool.json"] = goodApp({
      slug: "new-tool",
      icon: "media/new-tool/icon.png",
      screenshots: ["media/new-tool/1.png"],
    });
    files["media/new-tool/1.png"] = png(390, 844);
    const { read } = await build(files);
    const { stories } = await read<{ stories: StorySummary[] }>("api/stories.json");
    assert.deepEqual(
      stories.map((s) => [s.slug, s.cover]),
      [
        ["new-tool", "/media/new-tool/1.png"],
        ["good-app", "/media/good-app/icon.png"],
      ],
    );
  });

  test("开发者页和开发者列表 / maker page and maker list", async () => {
    const { read } = await build(manyApps());
    const { maker, apps } = await read<{ maker: { avatar: string }; apps: AppSummary[] }>("api/makers/alice.json");
    assert.equal(maker.avatar, "/media/makers/alice.png");
    assert.equal(apps.length, 7);
    const list = await read<{ makers: { id: string; appCount: number }[] }>("api/makers.json");
    assert.deepEqual(list.makers.map((m) => [m.id, m.appCount]), [["alice", 7]]);
  });
});

describe("meta 和文件 / meta and files", () => {
  test("meta 覆盖所有取值，每个都有中英文名 / meta covers every value with zh and en names", async () => {
    const { read } = await build(baseFiles());
    const meta = await read<Record<string, { id: string; name: string; nameEn: string }[]>>("api/meta.json");
    const ids = (k: string) => meta[k]!.map((x) => x.id);
    assert.deepEqual(ids("types"), [...TYPES]);
    assert.deepEqual(ids("categories"), [...CATEGORIES]);
    assert.deepEqual(ids("platforms"), [...PLATFORMS]);
    assert.deepEqual(ids("statuses"), [...STATUSES]);
    for (const k of ["types", "categories", "platforms", "statuses"]) {
      for (const x of meta[k]!) assert.ok(x.name && x.nameEn, `${k}.${x.id}`);
    }
  });

  test("只复制被引用的图片 / only referenced images are copied", async () => {
    const files = baseFiles();
    files["media/good-app/unused.png"] = png(10, 10);
    const { out, result } = await build(files);
    assert.ok(result.files.includes("media/good-app/icon.png"));
    assert.ok(!(await exists(path.join(out, "media/good-app/unused.png"))));
  });

  test("重新生成会删掉旧接口文件，但不动别的文件 / rebuild removes stale API files but keeps others", async () => {
    const out = await outDir();
    await mkdir(path.join(out, "api", "apps"), { recursive: true });
    await writeFile(path.join(out, "api", "apps", "deleted-app.json"), "{}");
    await writeFile(path.join(out, "index.html"), "<h1>frontend</h1>");
    const r = await buildApi(await makeContent(baseFiles()), out, { now: NOW });
    assert.equal(r.ok, true);
    assert.ok(!(await exists(path.join(out, "api", "apps", "deleted-app.json"))));
    assert.ok(await exists(path.join(out, "index.html")));
  });

  test("校验有错误时什么都不写 / nothing is written when validation fails", async () => {
    const files = baseFiles();
    files["apps/good-app.json"] = goodApp({ category: "unknown" });
    const out = path.join(await outDir(), "dist");
    const r = await buildApi(await makeContent(files), out, { now: NOW });
    assert.equal(r.ok, false);
    assert.ok(r.issues.some((i) => i.level === "error" && i.field === "category"));
    assert.deepEqual(r.files, []);
    assert.ok(!(await exists(path.join(out, "api", "apps.json"))));
  });
});

describe("播放器地址 / embed URLs", () => {
  test("B 站 / Bilibili", () => {
    assert.equal(
      bilibiliEmbed("https://www.bilibili.com/video/BV1xx411c7mD/?spm_id_from=333"),
      "https://player.bilibili.com/player.html?bvid=BV1xx411c7mD&autoplay=0",
    );
    assert.equal(bilibiliEmbed("https://m.bilibili.com/video/av170001"), "https://player.bilibili.com/player.html?aid=170001&autoplay=0");
    assert.equal(bilibiliEmbed("https://b23.tv/abc123"), null);
    assert.equal(bilibiliEmbed(""), null);
  });

  test("YouTube", () => {
    const want = "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ";
    assert.equal(youtubeEmbed("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10"), want);
    assert.equal(youtubeEmbed("https://youtu.be/dQw4w9WgXcQ?si=x"), want);
    assert.equal(youtubeEmbed("https://youtube.com/shorts/dQw4w9WgXcQ"), want);
    assert.equal(youtubeEmbed("https://www.youtube.com/@somechannel"), null);
    assert.equal(youtubeEmbed(""), null);
  });
});

describe("命令行 / CLI", () => {
  const cli = path.join(here, "..", "scripts", "build-api.ts");
  const runCli = (args: string[]) =>
    promisify(execFile)(process.execPath, ["--disable-warning=ExperimentalWarning", cli, ...args]).then(
      (r) => ({ code: 0, ...r }),
      (e: { code: number; stdout: string; stderr: string }) => e,
    );

  test("成功时退出码 0 / exit 0 on success", async () => {
    const out = await outDir();
    const r = await runCli([await makeContent(baseFiles()), "--out", out, "--site-url", "https://x.example"]);
    assert.equal(r.code, 0);
    const { apps } = JSON.parse(await readFile(path.join(out, "api", "apps.json"), "utf8")) as { apps: AppSummary[] };
    assert.equal(apps[0]!.icon, "https://x.example/media/good-app/icon.png");
  });

  test("校验失败时退出码 1 / exit 1 when validation fails", async () => {
    const files = baseFiles();
    files["apps/good-app.json"] = "{ broken";
    const r = await runCli([await makeContent(files), "--out", await outDir()]);
    assert.equal(r.code, 1);
    assert.match(r.stderr, /npm run validate/);
  });
});
