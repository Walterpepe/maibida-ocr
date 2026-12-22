# 模具监视器 P1 内容与外联草稿（2026-12-22）

> 状态：内部审阅草稿，未联系媒体、未发送邮件、未发布视频。
> 原则：只使用 10032 已公开的功能与参数；不虚构客户、识别率、良率、ROI 或测试结论；对外投稿前需确认媒体政策、作者身份和商业关系披露要求。

## 1. 真实案例资料模板

每个项目只在取得客户授权、确认可公开范围后整理。未确认前，统一使用“检测画面与应用示例”，不写客户成功案例。

- 行业 / 产品 / 模具类型：
- 原问题与发生工序：
- 希望避免的后果：
- 检测项与相机视角：
- 光源、安装和治具：
- 触发、判定与 I/O 联锁方式：
- 成型周期及可用拍照窗口：
- 试运行样件数量与统计周期：
- 误报、漏报及复核口径：
- 换模、清洁、权限与培训：
- 可公开的图片 / 视频 / 客户名称 / 数字：
- 客户授权与审阅人：

## 2. 英文视频脚本：What Happens Before Mold Closing?

建议时长：60–90 秒。画面必须来自真实设备和经授权的模具；不通过剪辑把单次演示包装成长期成功率。

| 镜头 | 画面 | 英文旁白/字幕 |
|---|---|---|
| 1 | 开模、顶出、机器人取件 | Before mold closing, retained parts, missing inserts or unreturned pins can create serious tooling risk. |
| 2 | 相机与光源、实际检测区域 | A mold monitoring system checks defined areas of the mold and confirms the required state. |
| 3 | 产品残留或异常样件的识别框 | Each project starts with the failure modes, camera views, lighting and OK/NG samples. |
| 4 | 报警画面与 I/O 状态 | When an abnormality is detected, the system follows the agreed alarm or interlock logic. |
| 5 | 人员按现场流程检查、恢复、复位 | Operators must follow the site's safety and reset procedure. The system does not replace machinery safety protection. |
| 6 | 正常合模 | Detection timing and stop integration must be validated with the press, robot and molding cycle. |
| 7 | IMX-790 主机与参数页 | Compare IMX-790 and IMX-760 specifications and request a pilot checklist from MAIBIDA. |

视频标题候选：

1. `Mold Monitoring Before Mold Closing: Inspection, Alarm and Interlock | MAIBIDA`
2. `How a Mold Protection Monitor Checks Residue, Inserts and Ejector Pins`

简介必须包含：适用边界、10032 对应语言 URL、真实设备说明、联系方式；不写未经证实的准确率或零压模承诺。

## 3. 外联选题 A：合模前检测的时序设计

**适合：** MoldMaking Technology、Injection Molding Magazine、Automation World。

**英文标题：** `Before the Mold Closes: Designing the Inspection and Interlock Sequence`

**文章提纲：**

1. 为什么“能拍到异常”不等于“能在合模前完成处置”。
2. 梳理开模、顶出、机器人取件、顶针退回、安全门与合模信号。
3. 分别计算触发、拍照、图像传输、ROI 判定、输出和机台响应时间。
4. 讨论相机视角、遮挡、反光、油污和景深对可用性的影响。
5. 明确报警、禁止顶出、禁止合模和人工复位的责任边界。
6. 用一张通用周期时序图说明，不公开客户图纸或专有参数。
7. 试点记录：每个周期的时间戳、报警、复核和停机原因。

**可引用的我方资料：** 10032 动作监视流程、I/O 输出、ROI 与现有技术声明。
**禁止加入：** 未经实测的统一响应时间、适配所有注塑机的承诺、绕过安全回路的接线建议。

## 4. 外联选题 B：如何评价误报、漏报与试点收益

**适合：** Quality Magazine、Plastics News、Injection Molding Magazine。

**英文标题：** `A Practical Pilot Framework for Mold Monitoring: Samples, False Alarms and Acceptance Criteria`

**文章提纲：**

1. 先定义异常：残留、缺件、镶件、顶针/滑块、短射或外观缺陷。
2. 建立 OK/NG 样件与安全的模拟异常；不鼓励为测试制造真实压模风险。
3. 固定模具、材料、工艺、人员和统计周期。
4. 分开统计漏检、误报、人工复核、报警停机和不可检测项目。
5. 记录换模调整、清洁、环境光和产品颜色变化。
6. 将报废、返工、质量隔离、排查时间与维护成本分开核算。
7. 在采购前约定样件数量、测试周期、阈值、验收边界和交付资料。

**可引用的我方资料：** 10032 良品率文章的试点框架、新增试点验收清单。
**禁止加入：** 无来源的 99.9%、固定 ROI 月数、良率提升比例或“替代全部检验员”。

## 5. 外联选题 C：哪些异常适合视觉，哪些不适合

**适合：** Vision Systems Design、Quality Magazine。

**英文标题：** `What Mold Vision Can and Cannot Detect: Views, Lighting and Process Limits`

**文章提纲：**

1. 相机只能判断可见区域内、具有足够对比度和稳定特征的变化。
2. 分析遮挡、深腔、反光、油污、粉尘、环境光、振动和景深。
3. 对比残留、镶件、顶针复位与内部缺陷的可检测性。
4. 说明多相机、红外/白光、ROI 和基准图的作用及限制。
5. 强调模具维护、传感器、工艺管理和机械安全仍不可替代。
6. 给出试样阶段的视角与成像检查清单。

## 6. 首封英文外联邮件草稿

> 发送前必须确认收件人、投稿政策、是否接受 contributed content、署名及披露要求。本草稿不代表媒体已同意采用。

**Subject:** Technical article outline: mold inspection timing and pilot validation

Dear [Editor name],

I am [name/role] from Kunshan Maibida Intelligent Equipment Co., Ltd. I read [specific recent article/section] and would like to propose a practical technical article for [publication].

The proposed article, “Before the Mold Closes: Designing the Inspection and Interlock Sequence,” explains how to map trigger, image capture, judgment, I/O output and press response within the molding cycle. It also covers camera obstruction, lighting, false alarms and manual reset boundaries. The content is educational and does not require customer names or confidential mold data.

I can provide a 900–1,200-word draft, a generic cycle-sequence diagram and a pilot acceptance checklist. Any commercial relationship or contributed-content arrangement would be disclosed according to your policy. Could you let me know whether this topic fits your readership and what submission requirements apply?

Best regards,
[Verified name]
[Verified role]
[Company]
[Official website]
[Verified contact details]

## 7. 执行记录字段

实际外联后再填写：媒体、记者/编辑、URL、联系日期、采用状态、费用/商业披露、发布日期、文章 URL、链接位置、follow/nofollow、带来的引荐访问和询盘。未发布前不得标记为“已获得外链”。
