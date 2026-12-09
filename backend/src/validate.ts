// 校验 content/ 目录：作品、开发者、故事、图片。规则见 docs/DATA_SCHEMA.md。
// Validates content/: apps, makers, stories and images. Rules: docs/DATA_SCHEMA.md.
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import type { z } from "zod";
import { fromZodMessage, msg, type Msg } from "./i18n.ts";
import {
  appSchema,
  charCount,
  LIMITS,
  makerSchema,
  SLUG_RE,
  storyFrontmatterSchema,
  type App,
  type Maker,
} from "./schema.ts";

/** 故事文件：--- frontmatter --- 正文 / story file: frontmatter block, then body */
export const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

export type Level = "error" | "warning";
export interface Issue {
  level: Level;
  /** 相对仓库根目录的路径 / path from the repo root, e.g. content/apps/my-app.json */
  file: string;
  /** 出错的字段 / offending field, e.g. links.web or screenshots[1] */
  field?: string;
  message: Msg;
}

const IGNORED = new Set([".DS_Store", ".gitkeep"]);
const VIDEO_EXT = new Set([".mp4", ".mov", ".webm", ".avi", ".mkv", ".m4v"]);
const IMAGE_EXT = new Set([".png", ".jpg", ".jpeg", ".webp"]);

const TYPE_NAMES: Record<string, Msg> = {
  string: msg("文字（用双引号括起来）", "a string (in double quotes)"),
  number: msg("数字", "a number"),
  boolean: msg("true 或 false", "true or false"),
  array: msg("列表 [ ]", "a list [ ]"),
  object: msg("对象 { }", "an object { }"),
  null: msg("null", "null"),
};

type Add = (level: Level, file: string, message: Msg, field?: string) => void;

export async function validateContent(contentDir: string): Promise<Issue[]> {
  const issues: Issue[] = [];
  const repoRoot = path.dirname(contentDir);
  const rel = (p: string) => path.relative(repoRoot, p).split(path.sep).join("/");
  const add: Add = (level, file, message, field) =>
    issues.push({ level, file: rel(file), field, message });

  const referencedMedia = new Set<string>();

  /** 检查图片：存在、格式、大小、PNG 尺寸。Check an image: exists, format, size, PNG dimensions. */
  async function checkMedia(
    owner: string,
    field: string,
    mediaRel: string,
    opts: { exts: string[]; maxBytes: number; png?: { width: number; height: number } },
  ) {
    referencedMedia.add(mediaRel);
    const abs = path.join(contentDir, mediaRel);
    const ext = path.extname(mediaRel).toLowerCase();
    const allowed = opts.exts.join(" / ");
    if (!opts.exts.includes(ext)) {
      add(
        "error",
        owner,
        msg(
          `格式应为 ${allowed}，现在是 ${ext || "没有扩展名"}`,
          `format must be ${allowed}, got ${ext || "no extension"}`,
        ),
        field,
      );
    }
    let size: number;
    try {
      size = (await stat(abs)).size;
    } catch {
      add("error", owner, msg(`找不到文件 content/${mediaRel}`, `file not found: content/${mediaRel}`), field);
      return;
    }
    if (size > opts.maxBytes) {
      add(
        "error",
        owner,
        msg(
          `文件太大：${kb(size)}，上限 ${kb(opts.maxBytes)}。请先压缩（截图建议转成 WebP）`,
          `file too large: ${kb(size)}, limit ${kb(opts.maxBytes)}. Compress it first (WebP works well for screenshots)`,
        ),
        field,
      );
    }
    if (opts.png && ext === ".png") {
      const dims = pngSize(await readFile(abs));
      const want = `${opts.png.width}×${opts.png.height}`;
      if (!dims) {
        add("error", owner, msg("不是有效的 PNG 文件", "not a valid PNG file"), field);
      } else if (dims.width !== opts.png.width || dims.height !== opts.png.height) {
        const got = `${dims.width}×${dims.height}`;
        add("error", owner, msg(`尺寸应为 ${want}，现在是 ${got}`, `size must be ${want}, got ${got}`), field);
      }
    }
  }

  // ---------- 开发者 / makers ----------
  const makers = new Map<string, Maker>();
  for (const file of await listDir(contentDir, "makers", ".json", add)) {
    const id = path.basename(file, ".json");
    const data = await readJson(file, add);
    if (data === undefined) continue;
    const parsed = makerSchema.safeParse(data);
    if (!parsed.success) {
      reportZod(parsed.error, data, file, add);
      continue;
    }
    const maker = parsed.data;
    if (maker.id !== id) {
      add(
        "error",
        file,
        msg(`id「${maker.id}」要和文件名「${id}」一致`, `id "${maker.id}" must match the file name "${id}"`),
        "id",
      );
    }
    makers.set(maker.id, maker);
    await checkMedia(file, "avatar", maker.avatar, {
      exts: [".png", ".jpg", ".jpeg", ".webp"],
      maxBytes: LIMITS.avatarBytes,
      png: { width: 256, height: 256 },
    });
  }

  // ---------- 作品 / apps ----------
  const apps = new Map<string, App>();
  for (const file of await listDir(contentDir, "apps", ".json", add)) {
    const slug = path.basename(file, ".json");
    if (!SLUG_RE.test(slug)) {
      add(
        "error",
        file,
        msg(
          "文件名只能用小写字母、数字和连字符，比如 my-app.json",
          "file name may only use lowercase letters, digits and hyphens, e.g. my-app.json",
        ),
      );
    }
    const data = await readJson(file, add);
    if (data === undefined) continue;
    const parsed = appSchema.safeParse(data);
    if (!parsed.success) {
      reportZod(parsed.error, data, file, add);
      continue;
    }
    const app = parsed.data;
    apps.set(app.slug, app);

    if (app.slug !== slug) {
      add(
        "error",
        file,
        msg(`slug「${app.slug}」要和文件名「${slug}」一致`, `slug "${app.slug}" must match the file name "${slug}"`),
        "slug",
      );
    }

    await checkMedia(file, "icon", app.icon, {
      exts: [".png"],
      maxBytes: LIMITS.iconBytes,
      png: { width: 512, height: 512 },
    });
    for (const [i, shot] of (app.screenshots ?? []).entries()) {
      await checkMedia(file, `screenshots[${i}]`, shot, {
        exts: [".webp", ".png"],
        maxBytes: LIMITS.screenshotBytes,
      });
    }

    if (app.type === "miniprogram") {
      if (app.miniprogram === null) {
        add(
          "error",
          file,
          msg("小程序必须填 miniprogram（平台和小程序码）", "mini programs must fill in miniprogram (platform and QR code)"),
          "miniprogram",
        );
      } else {
        const mp = app.miniprogram.platform;
        if (!app.platforms.includes(mp)) {
          add(
            "error",
            file,
            msg(`platforms 里要包含小程序的平台「${mp}」`, `platforms must include the mini program platform "${mp}"`),
            "platforms",
          );
        }
        await checkMedia(file, "miniprogram.qrcode", app.miniprogram.qrcode, {
          exts: [".png", ".jpg", ".jpeg", ".webp"],
          maxBytes: LIMITS.qrcodeBytes,
        });
      }
    } else if (app.miniprogram !== null) {
      add("error", file, msg("App 的 miniprogram 要填 null", "miniprogram must be null for an app"), "miniprogram");
    }

    for (const [i, makerId] of app.makers.entries()) {
      if (!makers.has(makerId)) {
        add(
          "error",
          file,
          msg(
            `找不到开发者「${makerId}」：请先添加 content/makers/${makerId}.json`,
            `maker "${makerId}" not found: add content/makers/${makerId}.json first`,
          ),
          `makers[${i}]`,
        );
      }
    }

    if (app.updatedAt < app.createdAt) {
      add("error", file, msg("updatedAt 不能早于 createdAt", "updatedAt must not be before createdAt"), "updatedAt");
    }

    if (!app.video.bilibili && !app.video.youtube) {
      add(
        "warning",
        file,
        msg(
          "还没有演示视频，上线前必须补上（B 站或 YouTube 链接）",
          "no demo video yet; add a Bilibili or YouTube link before launch",
        ),
        "video",
      );
    }
    const hasEntry = Object.values(app.links).some((v) => v !== "") || app.miniprogram !== null;
    if (app.status !== "coming" && !hasEntry) {
      add(
        "warning",
        file,
        msg(
          "状态不是「即将上线」，但没有任何下载、试玩或小程序入口",
          'status is not "coming", but there is no download, try-online or mini program entry',
        ),
        "links",
      );
    }
  }

  // ---------- 故事 / stories ----------
  const storySlugs = new Set<string>();
  for (const file of await listDir(contentDir, "stories", ".md", add)) {
    const slug = path.basename(file, ".md");
    storySlugs.add(slug);
    if (!apps.has(slug)) {
      add(
        "error",
        file,
        msg(
          `找不到对应的作品：故事文件名要和作品 slug 一致（content/apps/${slug}.json）`,
          `no matching app: the story file name must match an app slug (content/apps/${slug}.json)`,
        ),
      );
    }
    const raw = await readFile(file, "utf8");
    const m = FRONTMATTER_RE.exec(raw);
    if (!m) {
      add(
        "error",
        file,
        msg(
          "开头要有 --- 包起来的 frontmatter（title、quote、publishedAt），见 docs/STORY_GUIDE.md",
          "must start with a --- frontmatter block (title, quote, publishedAt); see docs/STORY_GUIDE.md",
        ),
      );
      continue;
    }
    let fm: unknown;
    try {
      fm = parseYaml(m[1]!);
    } catch (e) {
      const why = (e as Error).message.split("\n")[0];
      add("error", file, msg(`frontmatter 不是合法的 YAML：${why}`, `frontmatter is not valid YAML: ${why}`));
      continue;
    }
    const parsed = storyFrontmatterSchema.safeParse(fm ?? {});
    if (!parsed.success) reportZod(parsed.error, fm ?? {}, file, add);

    const body = m[2]!
      .replace(/^#+\s.*$/gm, "") // 小标题不算字数 / headings don't count
      .replace(/\s+/g, "");
    const n = charCount(body);
    const { storyMinChars: lo, storyMaxChars: hi } = LIMITS;
    if (n < lo || n > hi) {
      add(
        "warning",
        file,
        msg(
          `正文 ${n} 字，建议 ${lo}–${hi} 字（不算小标题和空白）`,
          `body is ${n} characters; aim for ${lo}–${hi} (headings and whitespace excluded)`,
        ),
      );
    }
  }
  for (const [slug] of apps) {
    if (!storySlugs.has(slug)) {
      add(
        "warning",
        path.join(contentDir, "apps", `${slug}.json`),
        msg(
          `还没有开发者故事，上线前要补上 content/stories/${slug}.md`,
          `no developer story yet; add content/stories/${slug}.md before launch`,
        ),
      );
    }
  }

  // ---------- 图片目录 / media ----------
  for (const file of await walk(path.join(contentDir, "media"))) {
    const mediaRel = path.relative(contentDir, file).split(path.sep).join("/");
    const ext = path.extname(file).toLowerCase();
    const top = mediaRel.split("/")[1];
    if (VIDEO_EXT.has(ext)) {
      add(
        "error",
        file,
        msg(
          "视频不要放进仓库：传到 B 站 / YouTube，在作品 JSON 的 video 里填链接",
          "don't commit videos: upload to Bilibili / YouTube and put the link in the app's video field",
        ),
      );
      continue;
    }
    if (!IMAGE_EXT.has(ext)) {
      add("error", file, msg("media/ 里只放图片（png / jpg / webp）", "media/ may only contain images (png / jpg / webp)"));
      continue;
    }
    if (top !== "makers" && top !== undefined && !apps.has(top)) {
      add(
        "warning",
        file,
        msg(`media/${top}/ 没有对应的作品 content/apps/${top}.json`, `media/${top}/ has no matching app content/apps/${top}.json`),
      );
    }
    if (!referencedMedia.has(mediaRel)) {
      add(
        "warning",
        file,
        msg("这张图没有被任何 JSON 引用，没用的话请删掉", "this image isn't referenced by any JSON; delete it if unused"),
      );
    }
  }

  return issues;
}

// ---------- 工具函数 / helpers ----------

/** 列出 content/<sub> 下的文件 / list files in content/<sub>; wrong extensions are errors */
async function listDir(contentDir: string, sub: string, ext: string, add: Add) {
  const dir = path.join(contentDir, sub);
  let names: string[];
  try {
    names = await readdir(dir);
  } catch {
    add("error", dir, msg(`缺少目录 content/${sub}/`, `missing folder content/${sub}/`));
    return [];
  }
  const files: string[] = [];
  for (const name of names.sort()) {
    if (IGNORED.has(name)) continue;
    const full = path.join(dir, name);
    if ((await stat(full)).isDirectory()) {
      add("error", full, msg(`content/${sub}/ 里不要放子目录`, `no subfolders allowed in content/${sub}/`));
    } else if (path.extname(name) !== ext) {
      add("error", full, msg(`content/${sub}/ 里只放 ${ext} 文件`, `content/${sub}/ may only contain ${ext} files`));
    } else {
      files.push(full);
    }
  }
  return files;
}

async function readJson(file: string, add: Add): Promise<unknown> {
  const raw = await readFile(file, "utf8");
  try {
    return JSON.parse(raw);
  } catch (e) {
    const why = (e as Error).message;
    add(
      "error",
      file,
      msg(
        `不是合法的 JSON：${why}。常见原因：多了逗号、少了引号、用了中文引号`,
        `invalid JSON: ${why}. Common causes: trailing comma, missing quote, Chinese quotation marks`,
      ),
    );
    return undefined;
  }
}

async function walk(dir: string): Promise<string[]> {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const out: string[] = [];
  for (const e of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    if (IGNORED.has(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

/** 把 zod 报错翻译成双语 / translate zod issues into bilingual messages */
function reportZod(error: z.ZodError, data: unknown, file: string, add: Add) {
  for (const issue of error.issues) {
    const field = formatPath(issue.path);
    switch (issue.code) {
      case "unrecognized_keys":
        for (const key of issue.keys) {
          add(
            "error",
            file,
            msg("不认识的字段，是不是拼错了？", "unknown field; is it a typo?"),
            field ? `${field}.${key}` : key,
          );
        }
        break;
      case "invalid_type": {
        if (getAt(data, issue.path) === undefined) {
          add("error", file, msg("缺少必填字段", "required field is missing"), field);
        } else {
          const want = TYPE_NAMES[issue.expected] ?? msg(issue.expected, issue.expected);
          add("error", file, msg(`类型不对：应该是${want.zh}`, `wrong type: expected ${want.en}`), field);
        }
        break;
      }
      case "invalid_value": {
        const values = issue.values.map(String);
        add("error", file, msg(`只能是这些值之一：${values.join("、")}`, `must be one of: ${values.join(", ")}`), field);
        break;
      }
      default:
        add("error", file, fromZodMessage(issue.message), field);
    }
  }
}

function formatPath(p: PropertyKey[]): string | undefined {
  if (p.length === 0) return undefined;
  return p
    .map((k, i) => (typeof k === "number" ? `[${k}]` : i === 0 ? String(k) : `.${String(k)}`))
    .join("");
}

function getAt(data: unknown, p: PropertyKey[]): unknown {
  let cur: unknown = data;
  for (const k of p) {
    if (cur === null || typeof cur !== "object") return undefined;
    cur = (cur as Record<PropertyKey, unknown>)[k];
  }
  return cur;
}

/** 读 PNG 文件头里的宽高 / read width and height from a PNG header */
export function pngSize(buf: Buffer): { width: number; height: number } | null {
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (buf.length < 24 || !sig.every((b, i) => buf[i] === b)) return null;
  if (buf.toString("ascii", 12, 16) !== "IHDR") return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

const kb = (bytes: number) => `${Math.round(bytes / 1024)}KB`;
