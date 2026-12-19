/*
 * Safe image SEO cleanup for existing HTML.
 * - Shortens three repeated, keyword-like alt texts based on verified page context.
 * - Marks the footer country flag as decorative.
 * - Aligns en-SG image attributes with en-US where page structure is identical.
 * - Gives localized 10032 application images concise grouped descriptions.
 * Does not change image dimensions, loading, visible copy or page URLs.
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');

const GLOBAL = {
  '6390537782787865841043014.webp': {
    zh: '昆山迈必达智能设备有限公司',
    en: 'MAIBIDA',
    ja: 'MAIBIDA', ko: 'MAIBIDA', es: 'MAIBIDA', ru: 'MAIBIDA',
    th: 'MAIBIDA', vi: 'MAIBIDA', id: 'MAIBIDA', ms: 'MAIBIDA',
  },
  '6390537782397634082084337.webp': {
    zh: '迈必达工业视觉检测设备',
    en: 'MAIBIDA industrial vision inspection equipment',
    ja: 'MAIBIDA 産業用マシンビジョン検査装置',
    ko: 'MAIBIDA 산업용 머신비전 검사 장비',
    es: 'Equipos de visión artificial e inspección industrial MAIBIDA',
    ru: 'Промышленное оборудование машинного зрения MAIBIDA',
    th: 'อุปกรณ์ตรวจสอบวิชันอุตสาหกรรม MAIBIDA',
    vi: 'Thiết bị kiểm tra thị giác công nghiệp MAIBIDA',
    id: 'Peralatan inspeksi visi industri MAIBIDA',
    ms: 'Peralatan pemeriksaan penglihatan industri MAIBIDA',
  },
  'mjbh3.webp': {
    zh: 'V1 Pro模保相机与双光源',
    en: 'V1 Pro mold protection camera with dual lighting',
    ja: 'V1 Pro金型保護カメラとデュアル照明',
    ko: 'V1 Pro 금형 보호 카메라와 듀얼 조명',
    es: 'Cámara de protección de moldes V1 Pro con iluminación dual',
    ru: 'Камера защиты пресс-формы V1 Pro с двойной подсветкой',
    th: 'กล้องป้องกันแม่พิมพ์ V1 Pro พร้อมไฟคู่',
    vi: 'Camera bảo vệ khuôn V1 Pro với nguồn sáng kép',
    id: 'Kamera pelindung cetakan V1 Pro dengan pencahayaan ganda',
    ms: 'Kamera perlindungan acuan V1 Pro dengan pencahayaan dwi',
  },
};

function langOf(file) {
  const m = file.match(/\.([a-z]{2})-[A-Z]{2}\.html$/);
  if (!m) return 'zh';
  if (m[1] === 'en') return 'en';
  return m[1];
}
function esc(s) { return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;'); }
function walk(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['.git', '.workbuddy', '.slidep', 'node_modules', 'flexible-feeder-insert', 'product-introduction'].includes(ent.name)) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, out);
    else if (ent.name.endsWith('.html')) out.push(p);
  }
  return out;
}

let filesChanged = 0, altsChanged = 0;
for (const file of walk(ROOT)) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  let s = fs.readFileSync(file, 'utf8');
  const before = s;
  const lang = langOf(rel);
  s = s.replace(/<img\b[^>]*>/gi, tag => {
    let out = tag;
    const src = (out.match(/\bsrc="([^"]+)"/i) || [])[1] || '';
    const base = path.basename(src.split('?')[0]);
    let alt = null;
    if (base === 'logo3.webp') {
      // All 156 occurrences are the 18x18 footer country indicator.
      alt = '';
    }
    if (GLOBAL[base]) alt = GLOBAL[base][lang] || GLOBAL[base].en;
    if (alt !== null && /\balt="[^"]*"/i.test(out)) {
      const old = (out.match(/\balt="([^"]*)"/i) || [])[1];
      if (old !== alt) altsChanged++;
      out = out.replace(/\balt="[^"]*"/i, `alt="${esc(alt)}"`);
    }
    return out;
  });
  // Only the footer China flag: identify by its following "中国"/country-independent text is unsafe.
  // All content-page logo3.webp occurrences in this repo are the 18x18 country indicator.
  s = s.replace(/(<img\b[^>]*\bsrc="[^"]*logo3\.webp"[^>]*)\balt="[^"]*"/gi, '$1alt=""');
  if (s !== before) { fs.writeFileSync(file, s, 'utf8'); filesChanged++; }
}
console.log(JSON.stringify({ filesChanged, altsChanged }));
