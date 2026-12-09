# 开发者故事 + 演示视频指南 · Story and demo video guide

App 之家的核心是故事：每个作品都配一段演示视频和一篇开发者故事。\
Stories are the heart of App Hub: every app comes with a demo video and a developer story.

故事用中文写，因为网站主要给中文用户看。\
Write the story in Chinese, since the site mainly serves Chinese-speaking users.

## 1. 故事模板 · Story template

文件：`content/stories/<slug>.md`，300–800 字。负责内容的同学可以拿这些问题采访作者，再帮忙润色。\
File: `content/stories/<slug>.md`, 300–800 characters. Whoever handles content can interview the author with these questions and then help polish it.

```markdown
---
title: 一句吸引人的标题，比如「一个学生怎么做出了情绪花园」
quote: 想对用户说的一句话（详情页会做成大字引用）
publishedAt: 2026-12-26
---

## 为什么做它
遇到了什么问题？想做给谁用？

## 第一版
花了多久？最早长什么样？

## 最难的一关
踩过最大的坑是什么？怎么解决的？

## 一个小故事
第一个用户的反馈、一次深夜改 bug、一个意外的发现……

## 现在和下一步
多少人在用？接下来想做什么？
```

小标题的意思 · What each heading asks:

| 小标题<br>Heading | 写什么<br>What to write |
|---|---|
| 为什么做它 | Why you built it: what problem, and for whom? |
| 第一版 | The first version: how long did it take, what did it look like? |
| 最难的一关 | The hardest part: the biggest pitfall and how you got past it |
| 一个小故事 | A small story: first user feedback, a late-night bug fix, a surprise |
| 现在和下一步 | Now and next: how many people use it, what comes next? |

`publishedAt` 是故事发布日期（`YYYY-MM-DD`），故事列表按它排序。\
`publishedAt` is the story's publish date (`YYYY-MM-DD`); the story list is sorted by it.

### 写故事的原则 · Principles

- 讲真实经历，不写广告词。\
  Tell what really happened; no ad copy.
- 多写具体的细节和数字，少写形容词。\
  More concrete details and numbers, fewer adjectives.
- 可以写失败和踩坑，读者最爱看这部分。\
  Write about failures and pitfalls; readers love that part most.
- 不编造用户数、下载量或评价。\
  Never make up user counts, downloads or reviews.

## 2. 演示视频规范 · Demo video spec

- 30–60 秒，横屏或竖屏都行。\
  30–60 seconds, landscape or portrait.
- **前 5 秒**就展示最核心的功能，不要片头。\
  Show the core feature **in the first 5 seconds**; no intro.
- 可以不配音，但要有字幕说明在做什么。\
  Voiceover is optional, but add captions explaining what's happening.
- 上传到 B 站（国内用户）和 / 或 YouTube，把链接填进作品 JSON 的 `video` 字段。\
  Upload to Bilibili (for users in China) and/or YouTube, and put the link in the `video` field of your app JSON.
- 视频文件**不要**放进仓库。\
  **Never** commit the video file.
- 封面选最好看的一帧，首页「本周故事」会用到。\
  Pick your best frame as the cover; the home page's "Story of the week" uses it.

## 3. 上架前自查 · Checklist before listing

- [ ] 故事 300–800 字，按模板写，有标题、引用和发布日期 · Story is 300–800 characters, follows the template, has a title, quote and publish date
- [ ] 内容同学已经润色过 · The content person has polished it
- [ ] 视频 30–60 秒，链接能播放（用国内网络检查一下 B 站） · Video is 30–60 s and the link plays (check Bilibili from a network in China)
- [ ] 有网页版的，在线试玩链接能打开 · If there's a web version, the try-online link opens
