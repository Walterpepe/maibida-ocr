#!/usr/bin/env node
/**
 * build-related-links.js
 * 为产品/列表页注入"相关推荐"内链模块（中文 + 11 外语，共 84 页）。
 *
 * 设计：
 * - 数据驱动：关联关系在 RELATIONS，本地化文案在 I18N，新增页面只改数据表
 * - 幂等：已存在 related-links 模块先移除再重建，重复执行不产生重复块
 * - 静态生成：纯 HTML 无运行时 JS；同语言互链，不跨语言串链
 * - 死链校验：注入前校验目标文件存在，缺失即中止
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

// 页面逻辑 key -> 相对路径（不含语言后缀）
const PAGES = {
  p10032: 'product/10032',
  pcamera: 'product/smart-camera',
  l10029: 'productlist/10029',
  l10030: 'productlist/10030',
  l10034: 'productlist/10034',
  l10036: 'productlist/10036',
  l10039: 'productlist/10039',
  aprinciple: 'article/mold-monitor-principle',
  aselect: 'article/mold-monitor-selection-guide',
  accd: 'article/ccd-inline-inspection-guide',
  asorting: 'article/vision-sorting-vs-manual-inspection',
  afeeding: 'article/flexible-feeding-tray-loading-guide',
};

// 关联规则：key=当前页，value=相关页（自动排除自身，顺序即展示顺序）
const RELATIONS = {
  p10032: ['pcamera', 'aprinciple', 'aselect', 'accd'],
  pcamera: ['p10032', 'accd', 'asorting'],
  l10029: ['p10032', 'afeeding'],
  l10030: ['pcamera', 'p10032', 'accd'],
  l10034: ['pcamera', 'p10032', 'accd'],
  l10036: ['pcamera', 'p10032', 'accd'],
  l10039: ['pcamera', 'asorting', 'accd'],
};

// 需要生成模块的 7 个产品/列表页 key
const TARGET_KEYS = Object.keys(RELATIONS);

// 本地化文案：title=模块标题，type=三类标签，names=12 页面短名
const I18N = {
  'zh-CN': {
    title: '相关推荐',
    type: { product: '相关产品', list: '相关设备', article: '相关文章' },
    names: {
      p10032: '模具监视器', pcamera: 'AI 智能相机',
      l10029: '视觉并联上料机器人', l10030: '连接器在线检测设备',
      l10034: 'Insert Molding 带料检测设备', l10036: '塑料件在线检测设备', l10039: '视觉筛选机',
      aprinciple: '模具监视器工作原理', aselect: '模具监视器选型指南',
      accd: 'CCD 在线检测详解', asorting: '视觉筛选 vs 人工质检', afeeding: '柔性上料摆盘方案',
    },
  },
  'en-US': {
    title: 'Related',
    type: { product: 'Related Product', list: 'Related Equipment', article: 'Related Article' },
    names: {
      p10032: 'Mold Protection Monitor', pcamera: 'AI Vision Sensor',
      l10029: 'Vision-Guided Parallel Feeding Robot', l10030: 'Connector Inline Inspection',
      l10034: 'Insert Molding Strip Inspection', l10036: 'Plastic Parts Inline Inspection', l10039: 'Vision Sorting Machine',
      aprinciple: 'How Mold Monitors Work', aselect: 'Mold Monitor Selection Guide',
      accd: 'CCD Inline Inspection Guide', asorting: 'Vision Sorting vs Manual', afeeding: 'Flexible Feeding & Tray Loading',
    },
  },
  'en-SG': {
    title: 'Related',
    type: { product: 'Related Product', list: 'Related Equipment', article: 'Related Article' },
    names: {
      p10032: 'Mold Protection Monitor', pcamera: 'AI Vision Sensor',
      l10029: 'Vision-Guided Parallel Feeding Robot', l10030: 'Connector Inline Inspection',
      l10034: 'Insert Molding Strip Inspection', l10036: 'Plastic Parts Inline Inspection', l10039: 'Vision Sorting Machine',
      aprinciple: 'How Mold Monitors Work', aselect: 'Mold Monitor Selection Guide',
      accd: 'CCD Inline Inspection Guide', asorting: 'Vision Sorting vs Manual', afeeding: 'Flexible Feeding & Tray Loading',
    },
  },
  'es-ES': {
    title: 'Relacionado',
    type: { product: 'Producto relacionado', list: 'Equipo relacionado', article: 'Artículo relacionado' },
    names: {
      p10032: 'Monitor de protección de molde', pcamera: 'Sensor de visión con IA',
      l10029: 'Robot paralelo de alimentación por visión', l10030: 'Inspección en línea de conectores',
      l10034: 'Inspección de tiras Insert Molding', l10036: 'Inspección en línea de piezas plásticas', l10039: 'Máquina clasificadora por visión',
      aprinciple: 'Cómo funciona un monitor de molde', aselect: 'Guía de selección de monitor de molde',
      accd: 'Guía de inspección inline CCD', asorting: 'Clasificación visual vs inspección manual', afeeding: 'Alimentación flexible y cargado de bandejas',
    },
  },
  'es-MX': {
    title: 'Relacionado',
    type: { product: 'Producto relacionado', list: 'Equipo relacionado', article: 'Artículo relacionado' },
    names: {
      p10032: 'Monitor de protección de molde', pcamera: 'Sensor de visión con IA',
      l10029: 'Robot paralelo de alimentación por visión', l10030: 'Inspección en línea de conectores',
      l10034: 'Inspección de tiras Insert Molding', l10036: 'Inspección en línea de piezas plásticas', l10039: 'Máquina clasificadora por visión',
      aprinciple: 'Cómo funciona un monitor de molde', aselect: 'Guía de selección de monitor de molde',
      accd: 'Guía de inspección inline CCD', asorting: 'Clasificación visual vs inspección manual', afeeding: 'Alimentación flexible y acomodo en charolas',
    },
  },
  'id-ID': {
    title: 'Terkait',
    type: { product: 'Produk Terkait', list: 'Peralatan Terkait', article: 'Artikel Terkait' },
    names: {
      p10032: 'Mold Protection Monitor', pcamera: 'Sensor Visi AI',
      l10029: 'Robot Pengumpan Paralel Berbasis Visi', l10030: 'Inspeksi Inline Konektor',
      l10034: 'Inspeksi Strip Insert Molding', l10036: 'Inspeksi Inline Komponen Plastik', l10039: 'Mesin Sortir Visi',
      aprinciple: 'Cara Kerja Mold Protection Monitor', aselect: 'Panduan Memilih Mold Protection Monitor',
      accd: 'Panduan Inspeksi Inline CCD', asorting: 'Sortasi Visi vs Inspeksi Manual', afeeding: 'Flexible Feeding & Tray Loading',
    },
  },
  'ja-JP': {
    title: '関連',
    type: { product: '関連製品', list: '関連装置', article: '関連記事' },
    names: {
      p10032: '金型モニター', pcamera: 'AI ビジョンセンサー',
      l10029: 'ビジョン誘導パラレル供給ロボット', l10030: 'コネクタインライン検査装置',
      l10034: 'Insert Molding キャリアテープ検査装置', l10036: '樹脂部品インライン検査装置', l10039: '画像選別機',
      aprinciple: '金型モニターの仕組み', aselect: '金型モニター選定ガイド',
      accd: 'CCD インライン検査ガイド', asorting: '画像選別 vs 目視検査', afeeding: 'フレキシブル供給とトレイ整列',
    },
  },
  'ko-KR': {
    title: '관련',
    type: { product: '관련 제품', list: '관련 장비', article: '관련 글' },
    names: {
      p10032: '금형 모니터', pcamera: 'AI 비전 센서',
      l10029: '비전 유도 병렬 공급 로봇', l10030: '커넥터 인라인 검사 장비',
      l10034: 'Insert Molding 캐리어 테이프 검사 장비', l10036: '플라스틱 부품 인라인 검사 장비', l10039: '비전 선별기',
      aprinciple: '금형 모니터 작동 원리', aselect: '금형 모니터 선택 가이드',
      accd: 'CCD 인라인 검사 가이드', asorting: '비전 선별 vs 수동 검사', afeeding: '유연 피딩과 트레이 로딩',
    },
  },
  'ms-MY': {
    title: 'Berkaitan',
    type: { product: 'Produk Berkaitan', list: 'Peralatan Berkaitan', article: 'Artikel Berkaitan' },
    names: {
      p10032: 'Mold Protection Monitor', pcamera: 'Sensor Penglihatan AI',
      l10029: 'Robot Suapan Selari Berasaskan Visi', l10030: 'Pemeriksaan In-line Penyambung',
      l10034: 'Pemeriksaan Jalur Insert Molding', l10036: 'Pemeriksaan In-line Komponen Plastik', l10039: 'Mesin Pengasingan Visi',
      aprinciple: 'Cara Mold Protection Monitor Berfungsi', aselect: 'Panduan Memilih Mold Protection Monitor',
      accd: 'Panduan Pemeriksaan In-line CCD', asorting: 'Isih Visi vs Pemeriksaan Manual', afeeding: 'Suapan Fleksibel & Muatan Dulang',
    },
  },
  'ru-RU': {
    title: 'Похожее',
    type: { product: 'Похожий продукт', list: 'Похожее оборудование', article: 'Похожая статья' },
    names: {
      p10032: 'Монитор защиты пресс-форм', pcamera: 'Датчик технического зрения с ИИ',
      l10029: 'Параллельный робот подачи с машинным зрением', l10030: 'Инлайн-контроль коннекторов',
      l10034: 'Контроль лент Insert Molding', l10036: 'Инлайн-контроль пластиковых деталей', l10039: 'Машина визуальной сортировки',
      aprinciple: 'Как работает монитор защиты пресс-форм', aselect: 'Руководство по выбору монитора формы',
      accd: 'Руководство по инлайн-контролю CCD', asorting: 'Сортировка зрением vs ручной контроль', afeeding: 'Гибкая подача и укладка в лоток',
    },
  },
  'th-TH': {
    title: 'ที่เกี่ยวข้อง',
    type: { product: 'ผลิตภัณฑ์ที่เกี่ยวข้อง', list: 'อุปกรณ์ที่เกี่ยวข้อง', article: 'บทความที่เกี่ยวข้อง' },
    names: {
      p10032: 'มอนิเตอร์ป้องกันแม่พิมพ์', pcamera: 'เซนเซอร์วิชัน AI',
      l10029: 'หุ่นยนต์ป้อนขนานนำทางด้วยวิชัน', l10030: 'อุปกรณ์ตรวจสอบคอนเน็กเตอร์อินไลน์',
      l10034: 'อุปกรณ์ตรวจสอบแถบชิ้นงาน Insert Molding', l10036: 'อุปกรณ์ตรวจสอบชิ้นงานพลาสติกอินไลน์', l10039: 'เครื่องคัดแยกด้วยวิชัน',
      aprinciple: 'มอนิเตอร์ป้องกันแม่พิมพ์ทำงานอย่างไร', aselect: 'คู่มือเลือกมอนิเตอร์ป้องกันแม่พิมพ์',
      accd: 'คู่มือการตรวจสอบ CCD อินไลน์', asorting: 'คัดแยกวิชัน vs ตรวจด้วยตา', afeeding: 'การป้อนยืดหยุ่นและจัดถาด',
    },
  },
  'vi-VN': {
    title: 'Liên quan',
    type: { product: 'Sản phẩm liên quan', list: 'Thiết bị liên quan', article: 'Bài viết liên quan' },
    names: {
      p10032: 'Thiết bị giám sát khuôn', pcamera: 'Cảm biến thị giác AI',
      l10029: 'Robot cấp song song dẫn hướng thị giác', l10030: 'Kiểm tra inline đầu nối',
      l10034: 'Kiểm tra dải liệu Insert Molding', l10036: 'Kiểm tra inline chi tiết nhựa', l10039: 'Máy phân loại thị giác',
      aprinciple: 'Thiết bị giám sát khuôn hoạt động thế nào', aselect: 'Hướng dẫn chọn thiết bị giám sát khuôn',
      accd: 'Hướng dẫn kiểm tra inline CCD', asorting: 'Sàng lọc thị giác vs kiểm tra thủ công', afeeding: 'Cấp phôi linh hoạt và xếp khay',
    },
  },
};

// 语言后缀：zh-CN 无后缀，其余 .lang
function suffix(lang) {
  return lang === 'zh-CN' ? '' : '.' + lang;
}
function filePath(pageKey, lang) {
  return path.join(ROOT, PAGES[pageKey] + suffix(lang) + '.html');
}
function targetPath(targetKey, lang) {
  return PAGES[targetKey] + suffix(lang) + '.html';
}
function cardType(targetKey, dict) {
  if (targetKey.startsWith('p')) return dict.type.product;
  if (targetKey.startsWith('l')) return dict.type.list;
  return dict.type.article;
}
function relativeHref(currentFile, targetFile) {
  const dir = path.posix.dirname(currentFile);
  const depth = dir === '.' ? 0 : dir.split('/').length;
  return (depth === 0 ? '' : '../'.repeat(depth)) + targetFile;
}

function buildBlock(currentKey, lang, dict, nl) {
  const currentFile = PAGES[currentKey] + suffix(lang) + '.html';
  const cards = RELATIONS[currentKey]
    .filter((k) => k !== currentKey)
    .map((k) => {
      const href = relativeHref(currentFile, targetPath(k, lang));
      return `    <a class="related-card" href="${href}">${nl}` +
        `      <span class="related-type">${cardType(k, dict)}</span>${nl}` +
        `      <span class="related-name">${dict.names[k]}</span>${nl}` +
        `    </a>`;
    });
  return [
    '<nav class="wrap related-links" aria-labelledby="related-heading">',
    '  <h2 id="related-heading" class="related-title">' + dict.title + '</h2>',
    '  <div class="related-grid">',
    cards.join(nl),
    '  </div>',
    '</nav>',
  ].join(nl);
}

let count = 0;
for (const lang of Object.keys(I18N)) {
  const dict = I18N[lang];
  for (const key of TARGET_KEYS) {
    const file = filePath(key, lang);
    if (!fs.existsSync(file)) throw new Error('页面不存在: ' + file);
    const raw = fs.readFileSync(file);
    const nl = raw.includes(Buffer.from('\r\n')) ? '\r\n' : '\n';
    let html = raw.toString('utf8');

    // 幂等：移除旧模块
    const existing = html.match(/<nav class="wrap related-links"[\s\S]*?<\/nav>/);
    if (existing) html = html.replace(existing[0] + nl, '');

    // 死链校验（同语言目标）
    for (const t of RELATIONS[key]) {
      if (t === key) continue;
      if (!fs.existsSync(filePath(t, lang))) throw new Error(`关联目标不存在: ${t} (${lang}) <- ${key}`);
    }

    const block = buildBlock(key, lang, dict, nl);
    const anchor = '<div class="wrap product-faq"';
    const idx = html.indexOf(anchor);
    if (idx < 0) throw new Error('未找到 FAQ 锚点: ' + file);

    html = html.slice(0, idx) + block + nl + html.slice(idx);
    fs.writeFileSync(file, html, { encoding: 'utf8' });
    count += 1;
  }
}
console.log(`完成：${count} 个页面已注入/刷新相关推荐模块（${Object.keys(I18N).length} 语言）`);
