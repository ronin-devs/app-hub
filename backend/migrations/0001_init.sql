-- App Hub 写入接口的数据表（Cloudflare D1 / SQLite）。改表结构只能加新的迁移文件，不要改这个文件。
-- Tables for the write API (Cloudflare D1 / SQLite). Add a new migration file; never edit this one.

-- 外部投稿：人工审核，通过后由我们录入 content/。contact 只给审核的人看。
-- External submissions: reviewed by hand. contact is only for reviewers.
CREATE TABLE submissions (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  type        TEXT NOT NULL,
  category    TEXT NOT NULL,
  tagline     TEXT NOT NULL,
  links       TEXT NOT NULL,             -- JSON: {"web": "https://…", …}
  video       TEXT NOT NULL DEFAULT '',
  story_draft TEXT NOT NULL DEFAULT '',
  contact     TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at  TEXT NOT NULL              -- ISO 8601 UTC
);
CREATE INDEX submissions_by_status ON submissions (status, created_at);

-- 投稿限流：只存 IP 加盐后的哈希，超过 1 天的记录会被删掉。
-- Rate limiting: salted IP hashes only; rows older than 1 day are deleted.
CREATE TABLE submission_attempts (
  ip_hash    TEXT NOT NULL,
  created_at INTEGER NOT NULL            -- Unix 毫秒 / Unix ms
);
CREATE INDEX submission_attempts_by_ip ON submission_attempts (ip_hash, created_at);

-- 点击统计：按天累计次数，不存任何个人信息。
-- Click stats: daily counters, no personal data.
CREATE TABLE event_counts (
  day    TEXT NOT NULL,                  -- YYYY-MM-DD (UTC)
  type   TEXT NOT NULL,
  slug   TEXT NOT NULL,
  target TEXT NOT NULL DEFAULT '',
  count  INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, type, slug, target)
);
