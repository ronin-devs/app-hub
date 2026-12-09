// 用 Node 自带的 SQLite 跑真实的迁移文件来测 Worker / tests the Worker against the real migration on node:sqlite
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { describe, test } from "node:test";
import { handle, LIMITS, type D1Database, type D1PreparedStatement, type Env } from "../src/worker/index.ts";
import { here } from "./helpers.ts";

/** 用 node:sqlite 模拟 D1 / a D1 stand-in backed by node:sqlite */
function fakeD1(): { d1: D1Database; db: DatabaseSync } {
  const db = new DatabaseSync(":memory:");
  const dir = path.join(here, "..", "migrations");
  for (const f of readdirSync(dir).sort()) db.exec(readFileSync(path.join(dir, f), "utf8"));
  const stmt = (sql: string, params: unknown[] = []): D1PreparedStatement & { exec(): void } => ({
    bind: (...values) => stmt(sql, values),
    first: async <T>() => (db.prepare(sql).get(...(params as SQLInputValue[])) as T | undefined) ?? null,
    run: async () => db.prepare(sql).run(...(params as SQLInputValue[])),
    exec: () => void db.prepare(sql).run(...(params as SQLInputValue[])),
  });
  const d1: D1Database = {
    prepare: (sql) => stmt(sql),
    batch: async (list) => {
      db.exec("BEGIN");
      try {
        for (const s of list) (s as ReturnType<typeof stmt>).exec();
        db.exec("COMMIT");
      } catch (e) {
        db.exec("ROLLBACK");
        throw e;
      }
      return [];
    },
  };
  return { d1, db };
}

const NOW = new Date("2026-12-20T08:30:00Z");

function setup(over: Partial<Env> = {}) {
  const { d1, db } = fakeD1();
  const env: Env = { DB: d1, IP_SALT: "test-salt", ALLOWED_ORIGINS: "http://localhost:*", ...over };
  const call = (
    pathname: string,
    init: { method?: string; body?: unknown; type?: string; ip?: string; origin?: string; raw?: string } = {},
    now = NOW,
  ) => {
    const headers = new Headers();
    if (init.type !== "") headers.set("Content-Type", init.type ?? "application/json");
    headers.set("CF-Connecting-IP", init.ip ?? "203.0.113.7");
    if (init.origin) headers.set("Origin", init.origin);
    const method = init.method ?? "POST";
    const body = method === "POST" || method === "PUT" ? (init.raw ?? JSON.stringify(init.body ?? {})) : undefined;
    return handle(new Request(`https://apphub.example${pathname}`, { method, headers, body }), env, now);
  };
  return { db, env, call };
}

const goodSubmission = (over: Record<string, unknown> = {}) => ({
  name: "番茄钟",
  type: "app",
  category: "tools",
  tagline: "专注 25 分钟",
  links: { web: "https://tomato.example" },
  video: "https://www.bilibili.com/video/BV1xx411c7mD",
  storyDraft: "大三期末周做的。",
  contact: "dev@example.com",
  ...over,
});

const body = async (r: Response) => (await r.json()) as Record<string, any>;

describe("POST /api/submissions", () => {
  test("合格的投稿存进数据库 / a valid submission is stored", async () => {
    const { call, db } = setup();
    const r = await call("/api/submissions", { body: goodSubmission() });
    assert.equal(r.status, 201);
    const b = await body(r);
    assert.match(b.id, /^sub_[0-9a-f]{16}$/);
    assert.equal(b.status, "pending");
    const row = db.prepare("SELECT * FROM submissions WHERE id = ?").get(b.id) as Record<string, unknown>;
    assert.equal(row.name, "番茄钟");
    assert.equal(row.links, '{"web":"https://tomato.example"}');
    assert.equal(row.contact, "dev@example.com");
    assert.equal(row.status, "pending");
    assert.equal(row.created_at, "2026-12-20T08:30:00.000Z");
  });

  test("只填必填字段也可以 / required fields alone are enough", async () => {
    const { call, db } = setup();
    const r = await call("/api/submissions", {
      body: { name: "小游戏", type: "miniprogram", category: "game", tagline: "一分钟一局", contact: "wx: abc" },
    });
    assert.equal(r.status, 201);
    const row = db.prepare("SELECT links, video, story_draft FROM submissions").get() as Record<string, unknown>;
    assert.deepEqual({ ...row }, { links: "{}", video: "", story_draft: "" });
  });

  test("字段错误返回 400 和中英双语说明 / invalid fields give 400 with bilingual issues", async () => {
    const { call, db } = setup();
    const r = await call("/api/submissions", {
      body: goodSubmission({ category: "nope", links: { web: "http://insecure.example" }, contact: undefined, extra: 1 }),
    });
    assert.equal(r.status, 400);
    const { error } = await body(r);
    assert.equal(error.code, "invalid_request");
    assert.ok(error.message.zh && error.message.en);
    const fields = error.issues.map((i: { field: string }) => i.field).sort();
    assert.deepEqual(fields, ["category", "contact", "extra", "links.web"]);
    for (const i of error.issues) assert.ok(i.message.zh && i.message.en, i.field);
    assert.equal((db.prepare("SELECT COUNT(*) AS n FROM submissions").get() as { n: number }).n, 0);
  });

  test("视频只能是 B 站或 YouTube / video must be Bilibili or YouTube", async () => {
    const { call } = setup();
    const r = await call("/api/submissions", { body: goodSubmission({ video: "https://vimeo.com/1" }) });
    assert.equal(r.status, 400);
    assert.equal((await body(r)).error.issues[0].field, "video");
  });

  test("同一 IP 每小时最多 5 次 / at most 5 per IP per hour", async () => {
    const { call } = setup();
    for (let i = 0; i < LIMITS.submissionsPerWindow; i++) {
      assert.equal((await call("/api/submissions", { body: goodSubmission() })).status, 201);
    }
    const blocked = await call("/api/submissions", { body: goodSubmission() });
    assert.equal(blocked.status, 429);
    assert.equal(blocked.headers.get("Retry-After"), "3600");
    assert.equal((await body(blocked)).error.code, "rate_limited");
    // 别的 IP 不受影响 / other IPs are unaffected
    assert.equal((await call("/api/submissions", { body: goodSubmission(), ip: "198.51.100.1" })).status, 201);
    // 一小时后又可以了 / allowed again an hour later
    const later = new Date(NOW.getTime() + LIMITS.windowMs + 1000);
    assert.equal((await call("/api/submissions", { body: goodSubmission() }, later)).status, 201);
  });

  test("只存 IP 的哈希，1 天前的记录会删掉 / only IP hashes are stored and old ones are purged", async () => {
    const { call, db } = setup();
    await call("/api/submissions", { body: goodSubmission() });
    const rows = db.prepare("SELECT ip_hash FROM submission_attempts").all() as { ip_hash: string }[];
    assert.equal(rows.length, 1);
    assert.match(rows[0]!.ip_hash, /^[0-9a-f]{64}$/);
    const dump = JSON.stringify(db.prepare("SELECT * FROM submission_attempts").all());
    assert.ok(!dump.includes("203.0.113.7"));
    const nextDay = new Date(NOW.getTime() + LIMITS.keepAttemptsMs + 1000);
    await call("/api/submissions", { body: goodSubmission(), ip: "198.51.100.1" }, nextDay);
    assert.equal((db.prepare("SELECT COUNT(*) AS n FROM submission_attempts").get() as { n: number }).n, 1);
  });

  test("机器人填了隐藏字段：返回成功但不存 / honeypot: success response, nothing stored", async () => {
    const { call, db } = setup();
    const r = await call("/api/submissions", { body: goodSubmission({ website: "https://spam.example" }) });
    assert.equal(r.status, 201);
    assert.equal((db.prepare("SELECT COUNT(*) AS n FROM submissions").get() as { n: number }).n, 0);
  });

  test("没设 IP_SALT 时拒绝 / refuses without IP_SALT", async () => {
    const { call } = setup({ IP_SALT: undefined });
    assert.equal((await call("/api/submissions", { body: goodSubmission() })).status, 500);
  });

  test("投稿不接受 text/plain / submissions reject text/plain", async () => {
    const { call } = setup();
    assert.equal((await call("/api/submissions", { body: goodSubmission(), type: "text/plain" })).status, 415);
  });
});

describe("POST /api/events", () => {
  test("按天累计次数 / counts per day", async () => {
    const { call, db } = setup();
    const ev = { type: "click_download", slug: "good-app", target: "appStore" };
    assert.equal((await call("/api/events", { body: ev })).status, 204);
    assert.equal((await call("/api/events", { body: ev })).status, 204);
    assert.equal((await call("/api/events", { body: ev }, new Date("2026-12-21T01:00:00Z"))).status, 204);
    assert.equal((await call("/api/events", { body: { type: "view_app", slug: "good-app" } })).status, 204);
    const rows = db.prepare("SELECT day, type, slug, target, count FROM event_counts ORDER BY day, type").all();
    assert.deepEqual(
      rows.map((r) => ({ ...r })),
      [
        { day: "2026-12-20", type: "click_download", slug: "good-app", target: "appStore", count: 2 },
        { day: "2026-12-20", type: "view_app", slug: "good-app", target: "", count: 1 },
        { day: "2026-12-21", type: "click_download", slug: "good-app", target: "appStore", count: 1 },
      ],
    );
  });

  test("sendBeacon 发的 text/plain 也可以 / text/plain from sendBeacon works", async () => {
    const { call } = setup();
    const r = await call("/api/events", { body: { type: "play_video", slug: "good-app", target: "bilibili" }, type: "text/plain;charset=UTF-8" });
    assert.equal(r.status, 204);
  });

  test("不认识的事件类型返回 400 / unknown event type gives 400", async () => {
    const { call } = setup();
    const r = await call("/api/events", { body: { type: "hack", slug: "../x" } });
    assert.equal(r.status, 400);
    const fields = (await body(r)).error.issues.map((i: { field: string }) => i.field).sort();
    assert.deepEqual(fields, ["slug", "type"]);
  });
});

describe("通用 / common", () => {
  test("不存在的路径 404 / unknown path 404", async () => {
    const { call } = setup();
    const r = await call("/api/nope", { body: {} });
    assert.equal(r.status, 404);
    assert.equal((await body(r)).error.code, "not_found");
  });

  test("GET 返回 405 / GET gives 405", async () => {
    const { call } = setup();
    const r = await call("/api/submissions", { method: "GET" });
    assert.equal(r.status, 405);
    assert.equal(r.headers.get("Allow"), "POST, OPTIONS");
  });

  test("坏 JSON 返回 400 / bad JSON gives 400", async () => {
    const { call } = setup();
    const r = await call("/api/events", { raw: "{ nope" });
    assert.equal(r.status, 400);
    assert.equal((await body(r)).error.code, "invalid_json");
  });

  test("超过 16KB 返回 413 / over 16KB gives 413", async () => {
    const { call } = setup();
    const r = await call("/api/submissions", { body: goodSubmission({ storyDraft: "长".repeat(6000) }) });
    assert.equal(r.status, 413);
  });

  test("CORS：允许 localhost 任意端口，别的来源不给 / CORS: any localhost port, nothing else", async () => {
    const { call } = setup();
    const pre = await call("/api/events", { method: "OPTIONS", origin: "http://localhost:5173", type: "" });
    assert.equal(pre.status, 204);
    assert.equal(pre.headers.get("Access-Control-Allow-Origin"), "http://localhost:5173");
    assert.match(pre.headers.get("Access-Control-Allow-Methods") ?? "", /POST/);
    const evil = await call("/api/events", { body: { type: "view_app", slug: "a" }, origin: "https://evil.example" });
    assert.equal(evil.headers.get("Access-Control-Allow-Origin"), null);
    const tricky = await call("/api/events", { body: { type: "view_app", slug: "a" }, origin: "http://localhost.evil.example:80" });
    assert.equal(tricky.headers.get("Access-Control-Allow-Origin"), null);
  });

  test("数据库出错返回 500，不泄露细节 / database errors give a generic 500", async () => {
    const { call, db } = setup();
    db.exec("DROP TABLE event_counts");
    const orig = console.error;
    console.error = () => {};
    try {
      const r = await call("/api/events", { body: { type: "view_app", slug: "a" } });
      assert.equal(r.status, 500);
      const b = await body(r);
      assert.equal(b.error.code, "internal");
      assert.ok(!JSON.stringify(b).includes("event_counts"));
    } finally {
      console.error = orig;
    }
  });
});

test("Worker 用到的代码都不引用 node: 模块 / no node: imports anywhere the Worker loads", () => {
  const seen = new Set<string>();
  const visit = (file: string) => {
    if (seen.has(file)) return;
    seen.add(file);
    const src = readFileSync(file, "utf8");
    assert.ok(!/from\s+["']node:/.test(src), `${path.relative(here, file)} imports a node: module`);
    for (const [, spec] of src.matchAll(/from\s+["'](\.{1,2}\/[^"']+)["']/g)) visit(path.resolve(path.dirname(file), spec!));
  };
  visit(path.join(here, "..", "src", "worker", "index.ts"));
  assert.ok(seen.size >= 5);
});
