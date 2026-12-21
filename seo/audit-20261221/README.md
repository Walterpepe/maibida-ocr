# SEO 复查报告（2026-12-21）

数据来源：
- 线上低并发复测：sitemap 180 个 URL，顺序请求、间隔 0.4s、失败最多 2 次。
- 当前仓库静态审计：`git ls-files *.html` 共 199 个文件（含验证文件，排除 en-AU）。
- Screaming Frog 截图仅覆盖 2026-12-20 21:48 的 Response Codes / Indexability 总览，未包含完整 Issues/H1/TDK/Images 导出。

## P0：522 复查

- 180 个 sitemap URL：179 个 `200`，1 个 `301`，**0 个 522/5xx**。
- 平均 TTFB **0.204s**，中位数 **0.184s**，最大 **0.688s**。
- 唯一 301：`/product/smart-camera.es-ES.html`，第二次请求仍为 301，需结合实际 Location 判断是否为预期语言/路径跳转。
- 服务器当前负载、内存正常；12-20 目标时段日志已轮转，无法从现有 access/error log 证明当时 522 原因。
- 结论：当前无持续 522。上次更像 EdgeOne 回源/网络/限流或爬虫并发导致的短时异常。仍需在 EdgeOne 控制台核查 12-20 21:30–22:00 的回源 5xx、CC/WAF/限流记录。

详细数据：`http-status-low-concurrency.csv`

## P1：本轮发现并已修复的真实问题

### 220 个文章产品链接少了 `../product/` 目录

- 范围：5 篇文章 × 11 个语言版本，共 55 个 HTML、220 处链接。
- 原错误：文章页写成 `10032.en-US.html`、`smart-camera.en-US.html`，解析为 `/article/10032...`。
- 线上实测：`/article/10032.en-US.html`、`/article/smart-camera.html` 均为 **404**。
- 已改为：`../product/10032...`、`../product/smart-camera...`。
- 修复后本地全站死链审计：**0**。

### 页脚品牌 logo alt

- 156 个 `maibida-logo-header.webp`：页头 i1 保持公司/品牌 alt；其余页脚 logo 统一为 `MAIBIDA`，中文为公司全称。
- 153 个 18×18 `logo3.webp` 是“中国”旁的装饰国旗，`alt=""` 正确，不计为缺失 alt。

## H1

`h1-issues.csv` 仅 2 个：
- `google21c1d58f6b8471b4.html`
- `baidu_verify_codeva-ITbIW0VGi3.html`

两者是搜索引擎验证文件，不是正常内容页，**无需 H1**。其余 197 个内容 HTML 均为唯一 H1。

## Images

`images-issues.csv` 当前 **0 项**（缺失 alt、非装饰空 alt、超长 alt、缺文件、>300KB 图片的审计规则下）。

注意：这不是完整的图片性能审计；未转换图片格式、未检查实际显示尺寸与 srcset，也未做 LCP 优化。

## Page Titles / Meta Description

`titles-descriptions.csv` 含全部 199 页的长度、内容、canonical、robots。

机器规则报告：
- Title 超过 65 字符：56 行。
- Description 超过 165 字符：56 行。
- 完全重复 title：20 行（10 组）。
- 完全重复 description：22 行（11 组）。
- 缺 title：2 个验证文件，无需处理。
- 缺 description：3 个，其中 2 个验证文件 + `50x.html`，均无需处理。

### 重复 TDK 的性质

全部来自同文区域版本：
- en-US / en-SG 的 5 篇文章；
- es-ES / es-MX 的 5 篇文章；
- en-US / en-SG 的 contact description。

这些页面有各自 canonical/hreflang，不是多语言错误配置；是否做区域化 TDK 属低优先级内容优化，不影响抓取。

### 核心英文页确实偏长（建议人工精简）

| 页面 | Title 字符 | Description 字符 |
|---|---:|---:|
| `index.en-US.html` | 71 | 167 |
| `product/10032.en-US.html` | 76 | 182 |
| `index.en-SG.html` | 61 | 154 |
| `product/10032.en-SG.html` | 63 | 151 |

字符数不是像素宽度，俄语/泰语等不能直接套用 65/165 的英文阈值；是否截断需看 SERP 像素。本轮未批量改写。

## 404 / 5xx 完整 URL

- sitemap 主动死链：0。
- 本地引用死链：修复后 0。
- Screaming Frog 截图中的 22 个历史 404 具体 URL 未包含在截图内，仍需导出 Response Codes 列表；不能凭空生成。
- 线上历史 404 若来自外部旧链接，需按具体 URL 决定 301 或保留 404。

## 仍需外部平台/人工提供

1. Screaming Frog：Issues 总览、Response Codes 的 4xx/5xx 完整 URL。
2. EdgeOne：12-20 21:30–22:00 回源 5xx、CC/WAF/限流记录。
3. Google Search Console：实际抓取错误、收录与排名数据。
4. 若要继续优化 TDK：确认是否只精简 en-US 首页与 10032，还是 en-SG 同步区域化。

## 本轮文件状态

- 修改：55 篇文章的产品链接、相关页面页脚 logo alt。
- 新增：审计脚本 `tools/audit-seo-issues.py` 与本目录 CSV/报告。
- 尚未提交、推送或部署。
