# 30 天 SEM/GEO 投流准备与试投方案

> 状态：执行方案，不代表已开户、已投放或已产生费用。预算、国家、账户与 Google Ads/百度推广授权需用户确认。
> GMO 在本方案中按“搜索/生成式引擎可见度 + 付费搜索试投”理解；若你指其他具体产品，需另行确认。

## 一、投流前硬门槛（第 1–3 天）

| 检查项 | 当前事实 | 动作 |
|---|---|---|
| GTM | 全站有 GTM-MXQP6WWX | 确认 GTM 容器已发布且对应网站数据流 |
| 询盘事件 | `cn/js/contact.js` 仅在表单 POST 成功后推送 `generate_lead`，含 `lead_source`、`language` | GTM 新建/核对自定义事件触发器：事件名精确为 `generate_lead` |
| GA4 转化 | 代码侧无法确认 GTM 标签和 GA4 后台 | 预览模式提交一次测试询盘；确认 GA4 DebugView 收到事件并在后台标记为转化 |
| 重复计数 | 成功一次只 push 一次；需防重复提交 | 实测连续点击与失败请求，确认失败不推送、成功不重复 |
| 落地页 | 中英文 10032 已有高意图定义、FAQ、Article、相关推荐和询盘入口 | 移动端实测表单、WhatsApp、电话和隐私同意 |
| 数据记录 | 暂无 Ads 转化 ID、gclid、预算或线索成本数据 | 不虚构基准；首周建立真实 CPC、CTR、转化率、CPL 基线 |

## 二、账户与市场选择（需确认）

建议先做**英语高意图小范围试投**，不同时铺开 12 语言：

- 核心市场：先选 2–3 个有交付能力的国家/地区，由业务确认。
- 搜索网络：只做 Google Search，暂不做 Display、YouTube、广泛智能扩量。
- 百度：若目标是国内询盘，另开百度推广计划，不和 Google 数据混算。
- 地理/语言：按实际服务能力设置；不要仅按流量规模选国家。
- 预算：由用户设置月度上限和单日上限；本方案不代替你决定金额。

## 三、关键词分组

### Campaign 1：Mold Protection（核心）

- mold protection monitor
- mold protection system
- mold monitoring system
- injection mold protection
- mold protection device
- mold protector
- injection molding machine mold protection
- mold crash prevention

### Campaign 2：功能/场景长尾

- mold cavity monitoring
- insert verification molding
- ejector pin return detection
- part removal verification
- mold residue detection
- slide return monitoring
- prevent mold damage injection molding

### Campaign 3：品牌与竞品（谨慎）

- MAIBIDA / 迈必达品牌词
- 竞品词只在确认商标与广告文案政策后测试；不在广告中虚假宣称“最佳”或与竞品官方关系。

### 否定关键词起始清单

免费、教程、原理课程、招聘、二手、维修手册、DIY、air quality mold、mold removal、mold remediation、fungus、how to remove mold、jobs、salary、PDF download（除非专门做资料获客）。

> 每周根据真实搜索词报告补充否定词；不要一次性大量否定导致漏掉 B2B 变体。

## 四、广告与落地页对应

| 广告组 | 落地页 | 广告主张（需与事实一致） |
|---|---|---|
| 核心产品 | `/product/10032.en-US.html` | IMX-790/760 multi-camera mold protection；cavity/residue/insert/ejector checks；alarm and stop interlock |
| 选型/比较 | `/article/mold-monitor-selection-guide.en-US.html` | Compare by mold, cycle, cameras and validation; request sample-based evaluation |
| 中文国内 | `/product/10032.html` | 模具监视器/保护器，支持残留、镶件、顶针滑块检测与报警停机联动 |

广告扩展：站点链接到规格、检测项目、选型指南、联系页；结构化摘要只使用真实存在的功能。

## 五、30 天节奏

| 时间 | 动作 | 判断标准 |
|---|---|---|
| D1–D3 | 转化链路、国家、预算、账户、隐私同意核对 | 测试询盘在 GA4 只记 1 次；失败提交不记 |
| D4–D7 | 上线核心+长尾广告组，小预算，搜索网络 | 无审核/落地页问题；积累搜索词，不急于频繁改价 |
| D8–D14 | 第一次搜索词清理；按设备/地区/时段看线索；调整出价 | 排除明显无关词；保留有询盘或高相关搜索词 |
| D15–D21 | 对高意图词测试 2 个广告标题；检查落地页速度与表单流失 | 一次只改一个主要变量；记录版本 |
| D22–D30 | 核算 CPL、有效询盘率、销售跟进结果；决定保留/加预算/暂停 | 以有效商机而非仅表单数量评估；无足够数据不做“优胜”结论 |

## 六、报表字段

日期、国家、设备、 campaign/ad group、关键词、搜索词、展示、点击、CPC、花费、表单成功数、generate_lead 数、有效询盘数、销售跟进状态、CPL、有效线索成本。

## 七、GEO 配合（不与付费混为一谈）

- 保持 llms.txt、llms-full.txt、FAQ/Article/Product 数据可抓取。
- 对外技术文章和真实案例被行业站引用，有助于 AI 搜索发现与品牌实体可信度。
- 不用批量生成内容或虚假第三方评测“喂”AI；不承诺被 ChatGPT/Perplexity/文心引用。
