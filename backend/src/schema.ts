// 数据格式的代码版本。改这里必须同时改 docs/DATA_SCHEMA.md，并在群里通知前端组。
import { z } from "zod";
import { zodMsg as m } from "./i18n.ts";

export const TYPES = ["app", "miniprogram"] as const;
export const CATEGORIES = ["game", "health", "tools", "study", "life", "social", "devtools"] as const;
export const PLATFORMS = ["ios", "android", "web", "wechat", "alipay"] as const;
export const STATUSES = ["live", "beta", "coming"] as const;
export const MINIPROGRAM_PLATFORMS = ["wechat", "alipay"] as const;

export const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** 按字符数算长度，中文和 emoji 都算 1 个字。 */
export const charCount = (s: string) => Array.from(s).length;

export const text = (max: number) =>
  z
    .string()
    .refine((s) => s.trim().length > 0, { message: m("不能为空", "must not be empty") })
    .refine((s) => charCount(s) <= max, {
      message: m(`不能超过 ${max} 字`, `must be at most ${max} characters`),
    });

const slug = z.string().regex(SLUG_RE, {
  message: m("只能用小写字母、数字和连字符，比如 my-app", "use only lowercase letters, digits and hyphens, e.g. my-app"),
});

const date = z
  .string()
  .regex(DATE_RE, { message: m("日期格式应为 YYYY-MM-DD，比如 2026-12-09", "date must be YYYY-MM-DD, e.g. 2026-12-09") })
  .refine((s) => {
    const d = new Date(`${s}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
  }, { message: m("不是一个真实存在的日期", "not a real calendar date") });

export const httpsUrl = z.string().refine((s) => {
  if (s === "") return true;
  try {
    return new URL(s).protocol === "https:";
  } catch {
    return false;
  }
}, { message: m("要么留空，要么填完整的 https:// 链接", "leave empty or use a full https:// URL") });

export const hostIs = (s: string, hosts: string[]) => {
  try {
    const h = new URL(s).hostname.replace(/^www\.|^m\./, "");
    return hosts.includes(h);
  } catch {
    return false;
  }
};

/** content/ 下的相对路径，比如 media/my-app/icon.png */
const mediaPath = z.string().refine((s) => /^media\/[^/].*[^/]$/.test(s) && !s.includes(".."), {
  message: m(
    "要写 content/ 下的相对路径，以 media/ 开头，比如 media/my-app/icon.png",
    "use a path relative to content/ starting with media/, e.g. media/my-app/icon.png",
  ),
});

export const appSchema = z.strictObject({
  slug,
  name: text(30),
  type: z.enum(TYPES),
  category: z.enum(CATEGORIES),
  tags: z
    .array(text(10))
    .max(5, { message: m("最多 5 个标签", "at most 5 tags") })
    .optional(),
  platforms: z
    .array(z.enum(PLATFORMS))
    .min(1, { message: m("至少选 1 个平台", "pick at least 1 platform") })
    .refine((a) => new Set(a).size === a.length, { message: m("平台重复了", "duplicate platform") }),
  tagline: text(30),
  description: text(300),
  icon: mediaPath,
  screenshots: z.array(mediaPath).max(5, { message: m("截图最多 5 张", "at most 5 screenshots") }).optional(),
  video: z.strictObject({
    bilibili: httpsUrl.refine((s) => s === "" || hostIs(s, ["bilibili.com", "b23.tv"]), {
      message: m("要填 bilibili.com 或 b23.tv 的链接", "must be a bilibili.com or b23.tv link"),
    }),
    youtube: httpsUrl.refine((s) => s === "" || hostIs(s, ["youtube.com", "youtu.be"]), {
      message: m("要填 youtube.com 或 youtu.be 的链接", "must be a youtube.com or youtu.be link"),
    }),
  }),
  links: z.strictObject({
    appStore: httpsUrl,
    googlePlay: httpsUrl,
    web: httpsUrl,
    tryOnline: httpsUrl,
  }),
  miniprogram: z
    .strictObject({
      platform: z.enum(MINIPROGRAM_PLATFORMS),
      qrcode: mediaPath,
    })
    .nullable(),
  makers: z
    .array(slug)
    .min(1, { message: m("至少要有 1 个开发者", "list at least 1 maker") })
    .refine((a) => new Set(a).size === a.length, { message: m("开发者重复了", "duplicate maker") }),
  status: z.enum(STATUSES),
  featured: z.boolean().optional(),
  createdAt: date,
  updatedAt: date,
});

export const makerSchema = z.strictObject({
  id: slug,
  name: text(30),
  avatar: mediaPath,
  bio: text(50),
  links: z.strictObject({
    github: httpsUrl,
    xiaohongshu: z.string().refine((s) => charCount(s) <= 100, { message: m("不能超过 100 字", "must be at most 100 characters") }),
    website: httpsUrl,
  }),
});

export const storyFrontmatterSchema = z.strictObject({
  title: text(40),
  quote: text(60),
  // YAML 会把 2026-12-26 解析成日期对象，统一转回字符串再检查
  publishedAt: z.preprocess(
    (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v),
    date,
  ),
});

export type App = z.infer<typeof appSchema>;
export type Maker = z.infer<typeof makerSchema>;
export type StoryFrontmatter = z.infer<typeof storyFrontmatterSchema>;

/** 文件大小上限（字节） */
export const LIMITS = {
  screenshotBytes: 300 * 1024,
  iconBytes: 300 * 1024,
  qrcodeBytes: 300 * 1024,
  avatarBytes: 100 * 1024,
  storyMinChars: 300,
  storyMaxChars: 800,
} as const;
