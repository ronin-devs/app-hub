// 把 zod 的报错换成中英双语提示。校验脚本和 Worker 共用，不能引用 node: 模块。
// Turns zod issues into bilingual messages. Shared by the validator and the Worker: no node: imports.
import type { z } from "zod";
import { fromZodMessage, msg, type Msg } from "./i18n.ts";

export interface ZodIssueMsg {
  /** 出错的字段 / offending field, e.g. links.web or screenshots[1] */
  field?: string;
  message: Msg;
}

const TYPE_NAMES: Record<string, Msg> = {
  string: msg("文字（用双引号括起来）", "a string (in double quotes)"),
  number: msg("数字", "a number"),
  boolean: msg("true 或 false", "true or false"),
  array: msg("列表 [ ]", "a list [ ]"),
  object: msg("对象 { }", "an object { }"),
  null: msg("null", "null"),
};

export function zodIssues(error: z.ZodError, data: unknown): ZodIssueMsg[] {
  const out: ZodIssueMsg[] = [];
  const add = (message: Msg, field?: string) => out.push({ field, message });
  for (const issue of error.issues) {
    const field = formatPath(issue.path);
    switch (issue.code) {
      case "unrecognized_keys":
        for (const key of issue.keys) {
          add(
            msg("不认识的字段，是不是拼错了？", "unknown field; is it a typo?"),
            field ? `${field}.${key}` : key,
          );
        }
        break;
      case "invalid_type": {
        if (getAt(data, issue.path) === undefined) {
          add(msg("缺少必填字段", "required field is missing"), field);
        } else {
          const want = TYPE_NAMES[issue.expected] ?? msg(issue.expected, issue.expected);
          add(msg(`类型不对：应该是${want.zh}`, `wrong type: expected ${want.en}`), field);
        }
        break;
      }
      case "invalid_value": {
        const values = issue.values.map(String);
        add(msg(`只能是这些值之一：${values.join("、")}`, `must be one of: ${values.join(", ")}`), field);
        break;
      }
      default:
        add(fromZodMessage(issue.message), field);
    }
  }
  return out;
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
