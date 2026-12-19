/* Add a scenario-based buying section and matching FAQ to existing selection guides. */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const DATE = '2026-12-19';

const COPY = {
  'article/mold-monitor-selection-guide.html': {
    anchor: '<h2>七、相关产品与下一步</h2>',
    section: `<h2>七、有没有“最好”的模具保护产品？按产线场景选择</h2>
<p>不存在脱离模具、节拍和预算的“最好产品”。所谓最佳方案，是能覆盖关键异常、在合模前稳定完成判定、误报可接受，并能与注塑机及现场管理流程配合的系统。比较品牌时，不要只比较相机像素或屏幕尺寸，应要求用自己的模具和样件做验证。</p>
<ul>
<li><strong>普通两板模、以残留和脱模确认为主：</strong>优先确认基础相机视角、模穴覆盖、触发与联锁方式，不必为用不到的功能付费。</li>
<li><strong>多滑块、多顶针或镶件模具：</strong>重点评估相机数量、安装空间、视角遮挡、光源和 ROI 独立设置，以及异常图像记录。</li>
<li><strong>高速周期或全自动产线：</strong>核算触发、拍照、判定和输出总耗时，确认机器人、注塑机与停机信号的时序配合。</li>
<li><strong>需要质量追溯和 MES 对接：</strong>重点确认不良图片、时间、模具/班次、报警类型及数据导出能力；接口和字段需另行确认。</li>
<li><strong>多品种、频繁换模：</strong>重点评估配方保存与调用、换模后的位置修正、权限管理和维护培训。</li>
</ul>
<p>建议让候选供应商用同一副模具、同一组 OK/NG 样件和相同统计周期测试，分别记录真实漏检、误报、停机次数、换模调整时间和数据完整性，再比较采购、安装、维护与停机损失等综合成本。</p>`,
    oldNext: '<h2>七、相关产品与下一步</h2>',
    newNext: '<h2>八、相关产品与下一步</h2>',
    faqQ: '最好的模具保护系统是哪一种？',
    faqA: '没有适用于所有产线的唯一最佳产品。应按模具结构、检测项目、成型节拍、相机视角、联锁方式、数据追溯和换模维护选择，并用本企业模具与 OK/NG 样件验证漏检、误报及总耗时后再决定。',
    descAdd: '并按普通模具、多滑块镶件、高速自动化和 MES 追溯等场景给出选型与试样比较方法。',
  },
  'article/mold-monitor-selection-guide.en-US.html': {
    anchor: '<h3>7. Related Products and Next Step</h3>',
    section: `<h3>7. Is There a “Best” Mold Protection Product? Match the System to the Line</h3>
<p>There is no single best product independent of the mold, cycle and budget. The right system covers the critical abnormalities, completes judgment before mold closing with acceptable false alarms, and works with the press and the plant's response process. Compare vendors using your own molds and samples rather than camera megapixels or screen size alone.</p>
<ul>
<li><strong>Standard two-plate molds focused on residue and part removal:</strong> verify basic camera views, cavity coverage, triggering and interlock logic before paying for unused features.</li>
<li><strong>Molds with multiple slides, ejectors or inserts:</strong> assess camera count, mounting space, blocked views, lighting, independent ROI settings and abnormal-image recording.</li>
<li><strong>High-speed cycles or fully automated lines:</strong> calculate total trigger, capture, judgment and output time, and verify timing with the robot, press and stop signal.</li>
<li><strong>Quality traceability or MES integration:</strong> confirm defect images, timestamp, mold/shift, alarm type and export capability; interface details and fields require separate confirmation.</li>
<li><strong>High-mix production with frequent mold changes:</strong> evaluate recipe storage and recall, position correction after changeover, permissions and operator training.</li>
</ul>
<p>Ask shortlisted suppliers to test the same mold, the same OK/NG samples and the same measurement period. Record actual misses, false alarms, stops, changeover adjustment time and data completeness, then compare total cost including purchase, installation, maintenance and downtime risk.</p>`,
    oldNext: '<h3>7. Related Products and Next Step</h3>',
    newNext: '<h3>8. Related Products and Next Step</h3>',
    faqQ: 'Which is the best mold protection system?',
    faqA: 'There is no universal best system. Choose by mold design, inspection items, cycle time, camera views, interlock method, traceability and changeover maintenance. Validate misses, false alarms and total inspection time with your own mold and OK/NG samples before purchase.',
    descAdd: ' It also explains how to compare systems for standard molds, complex slides and inserts, high-speed automation and MES traceability.',
  },
};
COPY['article/mold-monitor-selection-guide.en-SG.html'] = JSON.parse(JSON.stringify(COPY['article/mold-monitor-selection-guide.en-US.html']));

for (const [rel, c] of Object.entries(COPY)) {
  const file = path.join(ROOT, rel);
  let s = fs.readFileSync(file, 'utf8');
  if (s.includes('data-selection-intent="2026-12"')) { console.log('SKIP', rel); continue; }
  const nl = s.includes('\r\n') ? '\r\n' : '\n';
  const marker = '<!-- data-selection-intent="2026-12" -->';
  const anchorIdx = s.indexOf(c.anchor);
  if (anchorIdx < 0) throw new Error('anchor missing ' + rel);
  let section = marker + nl + c.section;
  s = s.slice(0, anchorIdx) + section + nl + s.slice(anchorIdx);
  s = s.replace(c.oldNext, c.newNext);
  // Visible FAQ: insert immediately after the last details inside .article-faq.
  const faqStart = s.indexOf('<div class="article-faq">');
  const faqEnd = faqStart >= 0 ? s.indexOf('</div>', s.indexOf('</details>', faqStart)) : -1;
  if (faqEnd < 0) throw new Error('FAQ container missing ' + rel);
  const beforeFaq = s.slice(faqStart, faqEnd);
  const lastDetails = beforeFaq.lastIndexOf('</details>');
  if (lastDetails < 0) throw new Error('FAQ details missing ' + rel);
  const insertAt = faqStart + lastDetails + '</details>'.length;
  const details = `<details><summary>${c.faqQ}</summary><p>${c.faqA}</p></details>`;
  s = s.slice(0, insertAt) + nl + details + s.slice(insertAt);
  // FAQPage JSON-LD: insert a Question before the closing of mainEntity.
  let faqDone = false;
  s = s.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (full, body) => {
    if (!body.includes('"FAQPage"')) return full;
    const data = JSON.parse(body);
    data.mainEntity.push({ '@type': 'Question', name: c.faqQ, acceptedAnswer: { '@type': 'Answer', text: c.faqA } });
    faqDone = true;
    return '<script type="application/ld+json">' + JSON.stringify(data) + '</script>';
  });
  if (!faqDone) throw new Error('FAQPage missing ' + rel);
  // Article metadata dateModified/description.
  s = s.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (full, body) => {
    if (!body.includes('"Article"') || body.includes('"FAQPage"')) return full;
    const data = JSON.parse(body);
    if (data['@type'] !== 'Article') return full;
    data.dateModified = DATE;
    if (!String(data.description).includes(c.descAdd.trim().slice(0, 20))) data.description = String(data.description).replace(/[。.]?$/, '') + c.descAdd;
    return '<script type="application/ld+json">' + JSON.stringify(data) + '</script>';
  });
  fs.writeFileSync(file, s.replace(/\r?\n/g, nl), 'utf8');
  console.log('OK', rel);
}
