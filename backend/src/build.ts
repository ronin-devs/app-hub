// 把 content/ 生成静态接口文件。接口格式见 docs/API.md，改格式必须两边一起改。
// Builds the static API from content/. Output format: docs/API.md (keep both in sync).
//
// 输出 / output (outDir 默认 backend/dist):
//   api/apps.json  api/apps/<slug>.json  api/stories.json
//   api/makers.json  api/makers/<id>.json  api/meta.json
//   media/...   (只复制被引用的图片 / referenced images only)
//   _headers    (Cloudflare Pages 响应头 / response headers)
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import MarkdownIt from "markdown-it";
import { parse as parseYaml } from "yaml";
import { CATEGORY_LABELS, PLATFORM_LABELS, STATUS_LABELS, TYPE_LABELS, type Label } from "./labels.ts";
import { appSchema, makerSchema, storyFrontmatterSchema, type App, type Maker } from "./schema.ts";
import { FRONTMATTER_RE, validateContent, type Issue } from "./validate.ts";

// ---------- 接口类型 / API types (docs/API.md) ----------

export interface MakerRef {
  id: string;
  name: string;
  avatar: string;
}

export interface AppSummary {
  slug: string;
  name: string;
  type: App["type"];
  category: App["category"];
  platforms: App["platforms"];
  tags: string[];
  tagline: string;
  icon: string;
  status: App["status"];
  featured: boolean;
  hasStory: boolean;
  hasVideo: boolean;
  makers: MakerRef[];
  updatedAt: string;
}

export interface StoryDetail {
  title: string;
  quote: string;
  publishedAt: string;
  html: string;
}

export interface AppDetail extends Omit<App, "makers" | "tags" | "screenshots" | "featured"> {
  tags: string[];
  screenshots: string[];
  featured: boolean;
  /** 可以直接放进 <iframe> 的播放器地址，解析不了时为 null / iframe player URL, null if unparseable */
  videoEmbed: { bilibili: string | null; youtube: string | null };
  hasStory: boolean;
  hasVideo: boolean;
  makers: (Maker & { avatar: string })[];
  story: StoryDetail | null;
  related: AppSummary[];
}

export interface StorySummary {
  slug: string;
  title: string;
  quote: string;
  publishedAt: string;
  appName: string;
  icon: string;
  cover: string;
  makers: MakerRef[];
}

export interface BuildOptions {
  /** 图片地址前缀，比如 https://apphub.example；不填就用 /media/... / image URL prefix; default root-relative */
  siteUrl?: string;
  /** 生成时间，测试用 / build time, for tests */
  now?: Date;
}

export interface BuildResult {
  ok: boolean;
  issues: Issue[];
  /** 写出的文件，相对 outDir / written files, relative to outDir */
  files: string[];
}

const RELATED_MAX = 4;
const STATUS_ORDER: Record<App["status"], number> = { live: 0, beta: 1, coming: 2 };

const md = new MarkdownIt({ html: false, linkify: true });

/** 先校验，有错误就不生成。Validates first; nothing is written if there are errors. */
export async function buildApi(contentDir: string, outDir: string, opts: BuildOptions = {}): Promise<BuildResult> {
  const issues = await validateContent(contentDir);
  if (issues.some((i) => i.level === "error")) return { ok: false, issues, files: [] };

  const siteUrl = (opts.siteUrl ?? "").replace(/\/+$/, "");
  const generatedAt = (opts.now ?? new Date()).toISOString().replace(/\.\d{3}Z$/, "Z");
  const media = new Set<string>();
  const url = (mediaRel: string) => {
    media.add(mediaRel);
    return `${siteUrl}/${mediaRel}`;
  };

  // ---------- 读数据（已校验过）/ load data (already validated) ----------
  const makers = new Map<string, Maker>();
  for (const file of await jsonFiles(contentDir, "makers")) {
    const m = makerSchema.parse(JSON.parse(await readFile(file, "utf8")));
    makers.set(m.id, m);
  }
  const apps: App[] = [];
  for (const file of await jsonFiles(contentDir, "apps")) {
    apps.push(appSchema.parse(JSON.parse(await readFile(file, "utf8"))));
  }
  const stories = new Map<string, StoryDetail>();
  for (const app of apps) {
    let raw: string;
    try {
      raw = await readFile(path.join(contentDir, "stories", `${app.slug}.md`), "utf8");
    } catch {
      continue;
    }
    const m = FRONTMATTER_RE.exec(raw)!;
    const fm = storyFrontmatterSchema.parse(parseYaml(m[1]!));
    stories.set(app.slug, { ...fm, html: md.render(m[2]!) });
  }

  // ---------- 拼接口 / assemble ----------
  const makerRef = (id: string): MakerRef => {
    const m = makers.get(id)!;
    return { id: m.id, name: m.name, avatar: url(m.avatar) };
  };
  const hasVideo = (a: App) => a.video.bilibili !== "" || a.video.youtube !== "";

  apps.sort(
    (a, b) =>
      Number(b.featured ?? false) - Number(a.featured ?? false) ||
      STATUS_ORDER[a.status] - STATUS_ORDER[b.status] ||
      b.updatedAt.localeCompare(a.updatedAt) ||
      a.slug.localeCompare(b.slug),
  );

  const summaries = new Map<string, AppSummary>();
  for (const a of apps) {
    summaries.set(a.slug, {
      slug: a.slug,
      name: a.name,
      type: a.type,
      category: a.category,
      platforms: a.platforms,
      tags: a.tags ?? [],
      tagline: a.tagline,
      icon: url(a.icon),
      status: a.status,
      featured: a.featured ?? false,
      hasStory: stories.has(a.slug),
      hasVideo: hasVideo(a),
      makers: a.makers.map(makerRef),
      updatedAt: a.updatedAt,
    });
  }

  const out = new Map<string, unknown>();
  out.set("api/apps.json", { apps: [...summaries.values()], generatedAt });

  for (const a of apps) {
    const detail: AppDetail = {
      ...a,
      tags: a.tags ?? [],
      icon: url(a.icon),
      screenshots: (a.screenshots ?? []).map(url),
      miniprogram: a.miniprogram && { ...a.miniprogram, qrcode: url(a.miniprogram.qrcode) },
      featured: a.featured ?? false,
      videoEmbed: { bilibili: bilibiliEmbed(a.video.bilibili), youtube: youtubeEmbed(a.video.youtube) },
      hasStory: stories.has(a.slug),
      hasVideo: hasVideo(a),
      makers: a.makers.map((id) => {
        const m = makers.get(id)!;
        return { ...m, avatar: url(m.avatar) };
      }),
      story: stories.get(a.slug) ?? null,
      related: apps
        .filter((b) => b.slug !== a.slug && b.category === a.category)
        .slice(0, RELATED_MAX)
        .map((b) => summaries.get(b.slug)!),
    };
    out.set(`api/apps/${a.slug}.json`, { app: detail });
  }

  const storyList: StorySummary[] = apps
    .filter((a) => stories.has(a.slug))
    .map((a) => {
      const s = stories.get(a.slug)!;
      return {
        slug: a.slug,
        title: s.title,
        quote: s.quote,
        publishedAt: s.publishedAt,
        appName: a.name,
        icon: url(a.icon),
        cover: url(a.screenshots?.[0] ?? a.icon),
        makers: a.makers.map(makerRef),
      };
    })
    .sort((x, y) => y.publishedAt.localeCompare(x.publishedAt) || x.slug.localeCompare(y.slug));
  out.set("api/stories.json", { stories: storyList, generatedAt });

  const makerList = [...makers.values()].sort((a, b) => a.id.localeCompare(b.id));
  out.set("api/makers.json", {
    makers: makerList.map((m) => ({
      ...makerRef(m.id),
      bio: m.bio,
      appCount: apps.filter((a) => a.makers.includes(m.id)).length,
    })),
    generatedAt,
  });
  for (const m of makerList) {
    out.set(`api/makers/${m.id}.json`, {
      maker: { ...m, avatar: url(m.avatar) },
      apps: apps.filter((a) => a.makers.includes(m.id)).map((a) => summaries.get(a.slug)!),
    });
  }

  const list = (labels: Record<string, Label>) => Object.entries(labels).map(([id, l]) => ({ id, ...l }));
  out.set("api/meta.json", {
    types: list(TYPE_LABELS),
    categories: list(CATEGORY_LABELS),
    platforms: list(PLATFORM_LABELS),
    statuses: list(STATUS_LABELS),
    generatedAt,
  });

  // ---------- 写文件 / write ----------
  // 只清理自己生成的东西，不删 outDir 本身 / only remove what we generate, never outDir itself
  for (const p of ["api", "media", "_headers"]) await rm(path.join(outDir, p), { recursive: true, force: true });

  const files: string[] = [];
  for (const [rel, data] of out) {
    await writeOut(outDir, rel, `${JSON.stringify(data, null, 2)}\n`);
    files.push(rel);
  }
  for (const rel of [...media].sort()) {
    const dest = path.join(outDir, rel);
    await mkdir(path.dirname(dest), { recursive: true });
    await copyFile(path.join(contentDir, rel), dest);
    files.push(rel);
  }
  await writeOut(outDir, "_headers", HEADERS);
  files.push("_headers");

  return { ok: true, issues, files: files.sort() };
}

// Cloudflare Pages 的响应头规则 / Cloudflare Pages header rules
const HEADERS = `# 由 backend 生成，不要手改 · generated by backend, do not edit
/api/*
  Access-Control-Allow-Origin: *
  Cache-Control: public, max-age=60
/media/*
  Cache-Control: public, max-age=3600
`;

// ---------- 视频播放器地址 / video embed URLs ----------

/** bilibili.com/video/BV.../ 或 av123 → 播放器地址；b23.tv 短链接解析不了，返回 null */
export function bilibiliEmbed(link: string): string | null {
  if (!link) return null;
  try {
    const u = new URL(link);
    if (!u.hostname.endsWith("bilibili.com")) return null;
    const bv = /\/video\/(BV[0-9A-Za-z]{10})/.exec(u.pathname)?.[1];
    if (bv) return `https://player.bilibili.com/player.html?bvid=${bv}&autoplay=0`;
    const av = /\/video\/av(\d+)/i.exec(u.pathname)?.[1];
    if (av) return `https://player.bilibili.com/player.html?aid=${av}&autoplay=0`;
  } catch {
    // 校验已保证是合法链接 / validated already
  }
  return null;
}

/** watch?v=、youtu.be/、shorts/、embed/、live/ → youtube-nocookie 播放器地址 */
export function youtubeEmbed(link: string): string | null {
  if (!link) return null;
  try {
    const u = new URL(link);
    const host = u.hostname.replace(/^(www|m)\./, "");
    let id: string | null | undefined;
    if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
    else if (host === "youtube.com") {
      id = u.searchParams.get("v") ?? /^\/(?:shorts|embed|live)\/([^/]+)/.exec(u.pathname)?.[1];
    }
    if (id && /^[A-Za-z0-9_-]{11}$/.test(id)) return `https://www.youtube-nocookie.com/embed/${id}`;
  } catch {
    // 校验已保证是合法链接 / validated already
  }
  return null;
}

// ---------- 工具函数 / helpers ----------

async function jsonFiles(contentDir: string, sub: string) {
  const dir = path.join(contentDir, sub);
  return (await readdir(dir))
    .filter((n) => n.endsWith(".json"))
    .sort()
    .map((n) => path.join(dir, n));
}

async function writeOut(outDir: string, rel: string, body: string) {
  const dest = path.join(outDir, rel);
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, body);
}
