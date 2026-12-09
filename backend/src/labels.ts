// 分类、平台、状态的显示名，给 /api/meta.json 用。前端不要自己写死这些名字。
// Display names for /api/meta.json, so the frontend never hard-codes them.
// 加新的取值时：先改 schema.ts 和 docs/DATA_SCHEMA.md，再在这里补名字（漏了 typecheck 会报错）。
import type { CATEGORIES, PLATFORMS, STATUSES, TYPES } from "./schema.ts";

export interface Label {
  name: string;
  nameEn: string;
}

const l = (name: string, nameEn: string): Label => ({ name, nameEn });

export const TYPE_LABELS: Record<(typeof TYPES)[number], Label> = {
  app: l("App", "App"),
  miniprogram: l("小程序", "Mini program"),
};

export const CATEGORY_LABELS: Record<(typeof CATEGORIES)[number], Label> = {
  game: l("游戏", "Games"),
  health: l("健康", "Health"),
  tools: l("效率工具", "Productivity"),
  study: l("学习", "Study"),
  life: l("生活", "Lifestyle"),
  social: l("社交", "Social"),
  devtools: l("开发者工具", "Developer tools"),
};

export const PLATFORM_LABELS: Record<(typeof PLATFORMS)[number], Label> = {
  ios: l("iOS", "iOS"),
  android: l("Android", "Android"),
  web: l("网页", "Web"),
  wechat: l("微信小程序", "WeChat mini program"),
  alipay: l("支付宝小程序", "Alipay mini program"),
};

export const STATUS_LABELS: Record<(typeof STATUSES)[number], Label> = {
  live: l("已上线", "Live"),
  beta: l("测试中", "Beta"),
  coming: l("即将上线", "Coming soon"),
};
