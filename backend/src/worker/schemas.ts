// 写入接口的请求格式。改这里必须同时改 docs/API.md。
// Request formats for the write API. Keep docs/API.md in sync.
import { z } from "zod";
import { zodMsg as m } from "../i18n.ts";
import { CATEGORIES, charCount, hostIs, httpsUrl, SLUG_RE, text, TYPES } from "../schema.ts";

export const STORY_DRAFT_MAX = 3000;

export const submissionSchema = z.strictObject({
  name: text(30),
  type: z.enum(TYPES),
  category: z.enum(CATEGORIES),
  tagline: text(30),
  links: z
    .strictObject({
      appStore: httpsUrl.optional(),
      googlePlay: httpsUrl.optional(),
      web: httpsUrl.optional(),
      tryOnline: httpsUrl.optional(),
    })
    .default({}),
  video: httpsUrl
    .refine((s) => s === "" || hostIs(s, ["bilibili.com", "b23.tv", "youtube.com", "youtu.be"]), {
      message: m("要填 B 站或 YouTube 的链接", "must be a Bilibili or YouTube link"),
    })
    .default(""),
  storyDraft: z
    .string()
    .refine((s) => charCount(s) <= STORY_DRAFT_MAX, {
      message: m(`不能超过 ${STORY_DRAFT_MAX} 字`, `must be at most ${STORY_DRAFT_MAX} characters`),
    })
    .default(""),
  contact: text(100),
  /** 防机器人的隐藏字段，真人不会填 / honeypot: hidden in the form, humans leave it empty */
  website: z.string().optional(),
});

export const EVENT_TYPES = ["view_app", "click_download", "click_try", "play_video"] as const;
export const EVENT_TARGETS = ["appStore", "googlePlay", "web", "tryOnline", "miniprogram", "bilibili", "youtube"] as const;

export const eventSchema = z.strictObject({
  type: z.enum(EVENT_TYPES),
  slug: z.string().regex(SLUG_RE, { message: m("slug 格式不对", "invalid slug") }),
  target: z.enum(EVENT_TARGETS).optional(),
});

export type Submission = z.infer<typeof submissionSchema>;
export type AppEvent = z.infer<typeof eventSchema>;
