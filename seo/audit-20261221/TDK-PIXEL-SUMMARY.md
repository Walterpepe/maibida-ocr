# TDK 像素复核（2026-12-21）

测量方式：Edge/Chromium Canvas；Title 20px Arial，Description 14px Arial。
风险阈值：Title >600px 为 over，560–600px 为 near；Description >920px 为 over，850–920px 为 near。
这是桌面 SERP 截断风险估算，不是 Google 官方固定限制；设备、字体、查询与结果版式会影响实际截断。

## 原字符规则命中的 5 个小语种（id/ms/ru/th/vi）

共 25 页（5 篇文章 × 5 语言），Title 全部 >600px，Description 全部 >920px。

| 语言 | 页数 | Title 像素范围 | Description 像素范围 |
|---|---:|---:|---:|
| id-ID | 5 | 725–1054 | 1339–1935 |
| ms-MY | 5 | 784–1048 | 1395–2017 |
| ru-RU | 5 | 749–1196 | 1307–2021 |
| th-TH | 5 | 682–871 | 1143–1386 |
| vi-VN | 5 | 773–964 | 1220–1674 |

结论：不是字符长度阈值造成的误判；这些标题和描述确实需要精简。优先保留“产品/主题 + 核心场景 + MAIBIDA”，描述压缩到约 150–160 个英文等价字符，并按各语言实际像素复测。

## 其他已测语言

全部 199 页均已测量，见 `tdk-pixel-review.csv`。es-ES/es-MX 的长文章 TDK 也普遍超宽；中文/日文/韩文部分文章同样超过建议像素，不应只处理 5 个小语种。

## 25 页处理结果（2026-12-21 已改写）

- 仅修改 5 篇文章 × id-ID/ms-MY/ru-RU/th-TH/vi-VN 的 Title 与 Meta Description。
- 复测：Title >600px = **0**；Description >920px = **0**。
- Title：16 页 fit、9 页 near（560–600px），最大 **599.9px**。
- Description：14 页 fit、11 页 near（850–920px），最大 **910.5px**。
- 未改正文、H1、canonical、hreflang、keywords 或 JSON-LD；同文件 diff 中的产品链接和 logo alt 属于上一轮修复。
- 前后文案与像素见 `tdk-25-before-after.csv` 和更新后的 `tdk-pixel-review.csv`。

## 注意

- 像素阈值是风险线，不代表一定会被惩罚；TDK 过长主要影响搜索结果展示，不是抓取故障。
- 本轮只测量并出报告，未修改 TDK。
- 修改时须遵守 `localization-glossary.csv`，尤其产品名：mold monitor / Mold Protection Monitor 按中文原词区分。
