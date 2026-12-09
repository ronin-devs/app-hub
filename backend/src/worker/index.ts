// 写入接口：POST /api/submissions 投稿、POST /api/events 点击统计。跑在 Cloudflare Workers 上，数据存 D1。
// Write API on Cloudflare Workers + D1. Format: docs/API.md. Tables: backend/migrations/.
// 这里不能引用 node: 模块 / no node: imports here (it runs on Workers).
import type { z } from "zod";
import { msg, type Msg } from "../i18n.ts";
import { zodIssues, type ZodIssueMsg } from "../zod-issues.ts";
import { eventSchema, submissionSchema } from "./schemas.ts";

/** Cloudflare D1 里用到的部分 / the part of the D1 API we use */
export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
}
export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<unknown[]>;
}

export interface Env {
  DB: D1Database;
  /** 给 IP 加盐的密钥，用 wrangler secret 设置 / secret salt for IP hashes (wrangler secret) */
  IP_SALT?: string;
  /** 允许跨域的来源，逗号分隔，支持 http://localhost:* / CORS origins, comma-separated */
  ALLOWED_ORIGINS?: string;
}

export const LIMITS = {
  bodyBytes: 16 * 1024,
  submissionsPerWindow: 5,
  windowMs: 60 * 60 * 1000,
  keepAttemptsMs: 24 * 60 * 60 * 1000,
} as const;

interface Ctx {
  req: Request;
  env: Env;
  now: Date;
  data: unknown;
  headers: Headers;
}

const ROUTES: Record<string, { textOk: boolean; handler: (c: Ctx) => Promise<Response> }> = {
  "/api/submissions": { textOk: false, handler: submit },
  // navigator.sendBeacon 发字符串时是 text/plain / sendBeacon sends strings as text/plain
  "/api/events": { textOk: true, handler: track },
};

export async function handle(req: Request, env: Env, now = new Date()): Promise<Response> {
  const headers = corsHeaders(req.headers.get("Origin"), env.ALLOWED_ORIGINS);
  const route = ROUTES[new URL(req.url).pathname.replace(/\/+$/, "")];
  if (!route) return fail(404, "not_found", msg("接口不存在", "no such endpoint"), headers);

  if (req.method === "OPTIONS") {
    headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Content-Type");
    headers.set("Access-Control-Max-Age", "86400");
    return new Response(null, { status: 204, headers });
  }
  if (req.method !== "POST") {
    headers.set("Allow", "POST, OPTIONS");
    return fail(405, "method_not_allowed", msg("只支持 POST", "only POST is allowed"), headers);
  }

  const type = (req.headers.get("Content-Type") ?? "").split(";")[0]!.trim().toLowerCase();
  if (type !== "application/json" && !(route.textOk && type === "text/plain")) {
    return fail(415, "unsupported_media_type", msg("请用 JSON 发送（Content-Type: application/json）", "send JSON (Content-Type: application/json)"), headers);
  }
  if (Number(req.headers.get("Content-Length") ?? 0) > LIMITS.bodyBytes) return tooLarge(headers);
  const raw = await req.text();
  if (new TextEncoder().encode(raw).length > LIMITS.bodyBytes) return tooLarge(headers);
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return fail(400, "invalid_json", msg("不是合法的 JSON", "invalid JSON"), headers);
  }

  try {
    return await route.handler({ req, env, now, data, headers });
  } catch (e) {
    console.error(e);
    return fail(500, "internal", msg("服务器出错了，请稍后再试", "server error, please try again later"), headers);
  }
}

export default {
  fetch: (req: Request, env: Env) => handle(req, env),
};

// ---------- POST /api/submissions ----------

async function submit({ req, env, now, data, headers }: Ctx): Promise<Response> {
  if (!env.IP_SALT) {
    console.error("IP_SALT is not set");
    return fail(500, "internal", msg("服务器配置不完整", "server is not configured"), headers);
  }
  const parsed = submissionSchema.safeParse(data);
  if (!parsed.success) return invalid(parsed.error, data, headers);
  const s = parsed.data;

  // 机器人填了隐藏字段：假装成功，不存 / bot filled the honeypot: pretend success, store nothing
  if (s.website) return json(201, { id: newId(), status: "pending" }, headers);

  const ipHash = await sha256(`${env.IP_SALT}:${req.headers.get("CF-Connecting-IP") ?? "unknown"}`);
  const t = now.getTime();
  const recent = await env.DB.prepare("SELECT COUNT(*) AS n FROM submission_attempts WHERE ip_hash = ? AND created_at > ?")
    .bind(ipHash, t - LIMITS.windowMs)
    .first<{ n: number }>();
  if ((recent?.n ?? 0) >= LIMITS.submissionsPerWindow) {
    headers.set("Retry-After", String(LIMITS.windowMs / 1000));
    return fail(429, "rate_limited", msg("提交太频繁了，请一小时后再试", "too many submissions, try again in an hour"), headers);
  }

  const id = newId();
  const links = Object.fromEntries(Object.entries(s.links).filter(([, v]) => v));
  await env.DB.batch([
    env.DB.prepare("DELETE FROM submission_attempts WHERE created_at < ?").bind(t - LIMITS.keepAttemptsMs),
    env.DB.prepare("INSERT INTO submission_attempts (ip_hash, created_at) VALUES (?, ?)").bind(ipHash, t),
    env.DB.prepare(
      `INSERT INTO submissions (id, name, type, category, tagline, links, video, story_draft, contact, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(id, s.name, s.type, s.category, s.tagline, JSON.stringify(links), s.video, s.storyDraft, s.contact, now.toISOString()),
  ]);
  return json(201, { id, status: "pending" }, headers);
}

// ---------- POST /api/events ----------

async function track({ env, now, data, headers }: Ctx): Promise<Response> {
  const parsed = eventSchema.safeParse(data);
  if (!parsed.success) return invalid(parsed.error, data, headers);
  const e = parsed.data;
  await env.DB.prepare(
    `INSERT INTO event_counts (day, type, slug, target, count) VALUES (?, ?, ?, ?, 1)
     ON CONFLICT (day, type, slug, target) DO UPDATE SET count = count + 1`,
  )
    .bind(now.toISOString().slice(0, 10), e.type, e.slug, e.target ?? "")
    .run();
  return new Response(null, { status: 204, headers });
}

// ---------- 工具函数 / helpers ----------

function json(status: number, body: unknown, headers: Headers): Response {
  headers.set("Content-Type", "application/json; charset=utf-8");
  headers.set("Cache-Control", "no-store");
  return new Response(JSON.stringify(body), { status, headers });
}

function fail(status: number, code: string, message: Msg, headers: Headers, issues?: ZodIssueMsg[]): Response {
  return json(status, { error: { code, message, ...(issues ? { issues } : {}) } }, headers);
}

function invalid(error: z.ZodError, data: unknown, headers: Headers): Response {
  return fail(400, "invalid_request", msg("有字段没填对", "some fields are invalid"), headers, zodIssues(error, data));
}

const tooLarge = (headers: Headers) =>
  fail(413, "too_large", msg(`内容太长，上限 ${LIMITS.bodyBytes / 1024}KB`, `body too large, limit ${LIMITS.bodyBytes / 1024}KB`), headers);

const newId = () => `sub_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;

async function sha256(s: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** 同域名请求不需要 CORS；本地开发时前端在别的端口 / same-origin needs no CORS; local dev does */
function corsHeaders(origin: string | null, allowed = ""): Headers {
  const headers = new Headers({ Vary: "Origin" });
  if (!origin) return headers;
  const ok = allowed
    .split(",")
    .map((a) => a.trim())
    .filter(Boolean)
    .some((a) => a === origin || (a.endsWith(":*") && new RegExp(`^${escapeRe(a.slice(0, -2))}:\\d+$`).test(origin)));
  if (ok) headers.set("Access-Control-Allow-Origin", origin);
  return headers;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
