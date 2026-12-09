// 校验提示统一中英双语。
export interface Msg {
  zh: string;
  en: string;
}

export const msg = (zh: string, en: string): Msg => ({ zh, en });

// zod 的自定义报错只能是字符串，所以把两种语言用分隔符拼在一起，报错时再拆开。
const SEP = "␞";
export const zodMsg = (zh: string, en: string) => `${zh}${SEP}${en}`;
export const fromZodMessage = (s: string): Msg => {
  const i = s.indexOf(SEP);
  return i === -1 ? { zh: s, en: s } : { zh: s.slice(0, i), en: s.slice(i + SEP.length) };
};

export type Lang = "zh" | "en" | "both";
