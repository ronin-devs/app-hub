// 用法 / Usage:
//   npm run validate                    检查仓库里的 content/ · check the repo's content/
//   npm run validate -- <目录/dir>       检查别的目录 · check another content folder
//   npm run validate -- --lang zh|en    只看一种语言 · one language only (default: both)
//   npm run validate:strict             上线前用，提醒也算错误 · pre-launch: warnings become errors
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Lang, Msg } from "../src/i18n.ts";
import { validateContent, type Issue } from "../src/validate.ts";

const args = process.argv.slice(2);
const strict = args.includes("--strict");
const langIdx = args.indexOf("--lang");
const langArg = langIdx === -1 ? "both" : args[langIdx + 1];
if (langArg !== "zh" && langArg !== "en" && langArg !== "both") {
  console.error("--lang 只能是 zh、en 或 both · --lang must be zh, en or both");
  process.exit(2);
}
const lang: Lang = langArg;
const dirArg = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--lang");
const here = path.dirname(fileURLToPath(import.meta.url));
const contentDir = path.resolve(dirArg ?? path.join(here, "..", "..", "content"));

const say = (zh: string, en: string) =>
  lang === "zh" ? zh : lang === "en" ? en : `${zh} · ${en}`;

const issues = await validateContent(contentDir);
if (strict) for (const i of issues) i.level = "error";

const byFile = new Map<string, Issue[]>();
for (const i of issues) {
  const list = byFile.get(i.file) ?? [];
  list.push(i);
  byFile.set(i.file, list);
}

const lines = (m: Msg) => (lang === "zh" ? [m.zh] : lang === "en" ? [m.en] : [m.zh, m.en]);

for (const [file, list] of [...byFile].sort(([a], [b]) => a.localeCompare(b))) {
  console.log(`\n${file}`);
  for (const i of list) {
    // 只用单宽字符做前缀，第二行才能对齐 · ASCII-only prefix keeps the second line aligned
    const mark = i.level === "error" ? "✗" : "!";
    const prefix = i.field ? `${i.field}: ` : "";
    const [first, ...rest] = lines(i.message);
    console.log(`  ${mark} ${prefix}${first}`);
    const pad = " ".repeat(4 + prefix.length);
    for (const r of rest) console.log(`${pad}${r}`);
  }
}

if (issues.length) console.log(`\n${say("✗ = 错误，必须改；! = 提醒，上线前要处理", "✗ = error, must fix; ! = warning, fix before launch")}`);

const errors = issues.filter((i) => i.level === "error").length;
const warnings = issues.length - errors;
if (errors === 0) {
  console.log(
    `\n${say("✓ 校验通过", "✓ validation passed")}` +
      (warnings ? ` ${say(`（${warnings} 条提醒，上线前要处理）`, `(${warnings} warnings to fix before launch)`)}` : ""),
  );
} else {
  console.log(
    `\n✗ ${say(`${errors} 个错误`, `${errors} errors`)}` +
      (warnings ? `, ${say(`${warnings} 条提醒`, `${warnings} warnings`)}` : "") +
      `. ${say("改完再提交 PR。", "Fix them before opening a PR.")}`,
  );
}
process.exitCode = errors === 0 ? 0 : 1;
