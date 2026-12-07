#!/usr/bin/env node
/**
 * build-related-links.js
 * 在产品/列表页正文后、FAQ 区块前注入"相关推荐"内链模块。
 *
 * 设计原则：
 * - 数据驱动：关联关系集中在 RELATIONS，新增页面只改映射表
 * - 幂等：已存在 related-links 模块则先移除再重建，重复执行不产生重复块
 * - 静态生成：纯 HTML，无运行时 JS/查询，适配纯静态站
 * - 死链校验：注入前校验每个目标文件存在，缺失即报错中止
 *
 * 试点范围：中文 7 个产品/列表页（多语言推广时扩展 PAGES 与文案表）
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

// 页面短名（卡片文案，避免用过长 H1）
const NAMES = {
  'product/10032.html': '模具监视器',
  'product/smart-camera.html': 'AI 智能相机',
  'productlist/10029.html': '视觉并联上料机器人',
  'productlist/10030.html': '连接器在线检测设备',
  'productlist/10034.html': 'Insert Molding 带料检测设备',
  'productlist/10036.html': '塑料件在线检测设备',
  'productlist/10039.html': '视觉筛选机',
  'article/mold-monitor-principle.html': '模具监视器工作原理',
  'article/mold-monitor-selection-guide.html': '模具监视器选型指南',
  'article/ccd-inline-inspection-guide.html': 'CCD 在线检测详解',
  'article/vision-sorting-vs-manual-inspection.html': '视觉筛选 vs 人工质检',
  'article/flexible-feeding-tray-loading-guide.html': '柔性上料摆盘方案',
};

// 关联规则：key=当前页，value=相关页面（顺序即展示顺序，自动排除自身）
const RELATIONS = {
  'product/10032.html': [
    'product/smart-camera.html',
    'article/mold-monitor-principle.html',
    'article/mold-monitor-selection-guide.html',
    'article/ccd-inline-inspection-guide.html',
  ],
  'product/smart-camera.html': [
    'product/10032.html',
    'article/ccd-inline-inspection-guide.html',
    'article/vision-sorting-vs-manual-inspection.html',
  ],
  'productlist/10029.html': [
    'product/10032.html',
    'article/flexible-feeding-tray-loading-guide.html',
  ],
  'productlist/10030.html': [
    'product/smart-camera.html',
    'product/10032.html',
    'article/ccd-inline-inspection-guide.html',
  ],
  'productlist/10034.html': [
    'product/smart-camera.html',
    'product/10032.html',
    'article/ccd-inline-inspection-guide.html',
  ],
  'productlist/10036.html': [
    'product/smart-camera.html',
    'product/10032.html',
    'article/ccd-inline-inspection-guide.html',
  ],
  'productlist/10039.html': [
    'product/smart-camera.html',
    'article/vision-sorting-vs-manual-inspection.html',
    'article/ccd-inline-inspection-guide.html',
  ],
};

// 计算从当前页到目标页的相对链接
function relativeHref(currentPage, targetPage) {
  const currentDir = path.posix.dirname(currentPage); // product / productlist
  const depth = currentDir === '.' ? 0 : currentDir.split('/').length;
  const prefix = depth === 0 ? '' : '../'.repeat(depth);
  return prefix + targetPage;
}

function cardType(targetPage) {
  if (targetPage.startsWith('product/')) return '相关产品';
  if (targetPage.startsWith('productlist/')) return '相关设备';
  return '相关文章';
}

function buildBlock(currentPage, targets) {
  const nl = '\r\n';
  const cards = targets
    .filter((t) => t !== currentPage)
    .map((t) => {
      const href = relativeHref(currentPage, t);
      const type = cardType(t);
      const name = NAMES[t];
      if (!name) throw new Error(`缺少短名配置: ${t}`);
      return `    <a class="related-card" href="${href}">${nl}` +
        `      <span class="related-type">${type}</span>${nl}` +
        `      <span class="related-name">${name}</span>${nl}` +
        `    </a>`;
    });
  return [
    '<nav class="wrap related-links" aria-labelledby="related-heading">',
    '  <h2 id="related-heading" class="related-title">相关推荐</h2>',
    '  <div class="related-grid">',
    cards.join(nl),
    '  </div>',
    '</nav>',
  ].join(nl);
}

function processPage(page) {
  const file = path.join(ROOT, page);
  if (!fs.existsSync(file)) throw new Error(`页面不存在: ${page}`);
  const raw = fs.readFileSync(file);
  const nl = raw.includes(Buffer.from('\r\n')) ? '\r\n' : '\n';
  let html = raw.toString('utf8');

  // 幂等：移除已注入的旧模块
  const existing = html.match(/<nav class="wrap related-links"[\s\S]*?<\/nav>/);
  if (existing) html = html.replace(existing[0] + nl, '');

  const targets = RELATIONS[page];
  if (!targets) throw new Error(`缺少关联规则: ${page}`);

  // 死链校验
  for (const t of targets) {
    if (t === page) continue;
    if (!fs.existsSync(path.join(ROOT, t))) throw new Error(`关联目标不存在: ${t} <- ${page}`);
  }

  const block = buildBlock(page, targets);
  const anchor = '<div class="wrap product-faq"';
  const idx = html.indexOf(anchor);
  if (idx < 0) throw new Error(`未找到 FAQ 锚点，无法插入: ${page}`);

  html = html.slice(0, idx) + block + nl + html.slice(idx);
  fs.writeFileSync(file, html, { encoding: 'utf8' });
  console.log(`OK ${page} (${targets.filter((t) => t !== page).length} 条内链)`);
}

const pages = Object.keys(RELATIONS);
for (const p of pages) processPage(p);
console.log(`\n完成：${pages.length} 个页面已注入相关推荐模块`);
