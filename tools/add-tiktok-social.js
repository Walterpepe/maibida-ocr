#!/usr/bin/env node
/**
 * add-tiktok-social.js
 * 把 TikTok 账号 @wenyu702 接入全站：
 *  1) 含 footer 社媒块的页面：在 Facebook 链接后插入 TikTok 图标链接
 *  2) 含 Organization sameAs 的页面：追加 TikTok URL
 *
 * 幂等：已存在 tiktok.com 则跳过对应改动，可重复执行。
 * 纯静态：不引入第三方脚本、不改 CSP。
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TIKTOK_URL = 'https://www.tiktok.com/@wenyu702';
const FACEBOOK_URL = 'https://www.facebook.com/profile.php?id=61595291249603';

// TikTok 品牌 SVG（24x24，currentColor，与现有图标同构）
const TIKTOK_ANCHOR =
  '<a href="' + TIKTOK_URL + '" target="_blank" rel="noopener noreferrer" aria-label="TikTok">' +
  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
  '<path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5.8 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.84-.1z"/>' +
  '</svg></a>';

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === '.git' || entry.name === '.workbuddy' || entry.name === 'node_modules') continue;
      out.push(...walk(full));
    } else if (entry.name.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}

let footerCount = 0;
let sameAsCount = 0;
const skipped = [];

for (const abs of walk(ROOT)) {
  const rel = path.relative(ROOT, abs).split(path.sep).join('/');
  const raw = fs.readFileSync(abs);
  const nl = raw.includes(Buffer.from('\r\n')) ? '\r\n' : '\n';
  let html = raw.toString('utf8');
  let changed = false;

  // 1) footer：Facebook </a> 后插入 TikTok（仅当还没有 tiktok 链接）
  if (html.includes(FACEBOOK_URL) && !html.includes('tiktok.com')) {
    const fbAnchorMatch = html.match(
      /<a href="https:\/\/www\.facebook\.com\/profile\.php[^"]*"[^>]*>.*?<\/a>/s
    );
    if (fbAnchorMatch) {
      html = html.replace(fbAnchorMatch[0], fbAnchorMatch[0] + nl + TIKTOK_ANCHOR);
      footerCount += 1;
      changed = true;
    }
  }

  // 2) sameAs 追加 TikTok URL（独立判断，不依赖 footer；内部对已含 tiktok 的块跳过，保证幂等）
  if (html.includes('sameAs')) {
    const before = html;
    html = html.replace(
      /("sameAs":\s*\[)([\s\S]*?)(\])/g,
      (full, open, inner, close) => {
        if (!inner.includes('facebook.com')) return full;
        if (inner.includes('tiktok.com')) return full;
        if (inner.includes('\n')) {
          // 美化格式：沿用最后一行缩进
          const lastNl = inner.lastIndexOf('\n');
          const indent = inner.slice(lastNl + 1).match(/^\s*/)[0];
          return open + inner.replace(/\s*$/, '') + ',' + nl + indent + '"' + TIKTOK_URL + '"' + nl + '   ' + close;
        }
        // 压缩格式：闭合 ] 前直接追加
        return open + inner + ',"' + TIKTOK_URL + '"' + close;
      }
    );
    if (html !== before) {
      sameAsCount += 1;
      changed = true;
    }
  }

  if (changed) fs.writeFileSync(abs, html, { encoding: 'utf8' });
  else if (!html.includes('tiktok.com')) skipped.push(rel);
}

console.log(`footer 图标注入：${footerCount} 个页面`);
console.log(`sameAs 追加：${sameAsCount} 个文件`);
if (skipped.length) console.log(`未改动（无社媒块/验证页等）：${skipped.length} 个`);
