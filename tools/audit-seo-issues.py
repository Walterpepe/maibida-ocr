# -*- coding: utf-8 -*-
"""Generate actionable SEO audit CSVs from current static HTML (no third-party crawler)."""
import csv, glob, json, os, re, subprocess
from collections import defaultdict, Counter
from html import unescape

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'seo', 'audit-20261221')
os.makedirs(OUT, exist_ok=True)

def content_files():
    # Tracked files only, avoiding unrelated material/node directories.
    out = subprocess.run(['git', 'ls-files', '*.html'], cwd=ROOT, capture_output=True, text=True).stdout.splitlines()
    return [f.replace('\\', '/') for f in out if f != 'en-AU']

def clean(x):
    x = re.sub(r'<script[\s\S]*?</script>|<style[\s\S]*?</style>', ' ', x, flags=re.I)
    x = re.sub(r'<[^>]+>', ' ', x)
    return re.sub(r'\s+', ' ', unescape(x)).strip()

def attr(tag, name):
    m = re.search(r'\b%s\s*=\s*"([^"]*)"' % re.escape(name), tag, re.I)
    return unescape(m.group(1)) if m else ''

files = content_files()
rows_tdk, rows_h1, rows_img, rows_links, rows_issues = [], [], [], [], []
title_map, desc_map = defaultdict(list), defaultdict(list)

for rel in files:
    path = os.path.join(ROOT, rel)
    raw = open(path, 'rb').read()
    s = raw.decode('utf-8', errors='ignore')
    title_m = re.search(r'<title[^>]*>([\s\S]*?)</title>', s, re.I)
    title = clean(title_m.group(1)) if title_m else ''
    desc = ''
    for m in re.finditer(r'<meta\b[^>]*>', s, re.I):
        if attr(m.group(0), 'name').lower() == 'description':
            desc = attr(m.group(0), 'content')
            if not desc:
                cm = re.search(r'\bcontent\s*=\s*"([^"]*)"', m.group(0), re.I)
                desc = unescape(cm.group(1)) if cm else ''
            break
    canonical = ''
    for m in re.finditer(r'<link\b[^>]*>', s, re.I):
        if attr(m.group(0), 'rel').lower() == 'canonical':
            canonical = attr(m.group(0), 'href'); break
    h1s = [clean(m.group(1)) for m in re.finditer(r'<h1\b[^>]*>([\s\S]*?)</h1>', s, re.I)]
    lang_m = re.search(r'<html\b[^>]*\blang="([^"]+)"', s, re.I)
    lang = lang_m.group(1) if lang_m else ''
    robots = ''
    for m in re.finditer(r'<meta\b[^>]*>', s, re.I):
        if attr(m.group(0), 'name').lower() == 'robots': robots = attr(m.group(0), 'content')
    title_map[title].append(rel); desc_map[desc].append(rel)
    rows_tdk.append([rel, lang, len(title), title, len(desc), desc, canonical, robots])
    if len(h1s) != 1:
        rows_h1.append([rel, len(h1s), ' | '.join(h1s)[:1000], 'missing' if not h1s else 'multiple'])
    for i, tag in enumerate(re.findall(r'<img\b[^>]*>', s, re.I), 1):
        src = attr(tag, 'src').split('?')[0]
        alt = attr(tag, 'alt') if re.search(r'\balt\s*=', tag, re.I) else None
        if not src or re.match(r'^(?:https?:|data:|//)', src, re.I):
            local = True
            exists = True
        else:
            p = src.lstrip('/') if src.startswith('/') else os.path.normpath(os.path.join(os.path.dirname(rel), src))
            p = p.replace('\\', '/')
            exists = os.path.exists(os.path.join(ROOT, p))
            local = True
        size = os.path.getsize(os.path.join(ROOT, p)) if local and exists and not src.startswith('/') and not src.startswith('http') and os.path.exists(os.path.join(ROOT, p)) else ''
        decorative = os.path.basename(src) == 'logo3.webp' and attr(tag, 'width') == '18' and attr(tag, 'height') == '18'
        if (alt is None or (not alt.strip() and not decorative) or len(alt) > 160 or not exists or (size != '' and size > 300000)):
            reason = []
            if alt is None: reason.append('missing-alt-attr')
            elif not alt.strip() and not decorative: reason.append('empty-alt')
            if alt and len(alt) > 160: reason.append('alt-too-long')
            if not exists: reason.append('missing-file')
            if size != '' and size > 300000: reason.append('image-over-300KB')
            rows_img.append([rel, i, os.path.basename(src), alt if alt is not None else '<NO ALT>', len(alt or ''), size, ';'.join(reason)])
    # Local href/src integrity; ignore forms and API endpoints handled by server.
    for m in re.finditer(r'\b(?:href|src)="([^"]+)"', s, re.I):
        ref = m.group(1)
        if not ref or re.match(r'^(?:https?:|mailto:|tel:|javascript:|data:|//|#)', ref, re.I): continue
        ref = ref.split('#')[0].split('?')[0]
        if not ref or ref.endswith('.aspx'): continue
        p = ref.lstrip('/') if ref.startswith('/') else os.path.normpath(os.path.join(os.path.dirname(rel), ref))
        p = p.replace('\\', '/')
        if not os.path.exists(os.path.join(ROOT, p)):
            rows_links.append([rel, ref, p, 'missing-local-target'])

# TDK duplicates and length issues as issue rows.
for title, fs in title_map.items():
    if title and len(fs) > 1:
        for f in fs: rows_issues.append(['Page Titles', 'duplicate-title', f, title[:180], len(fs)])
    if not title:
        for f in fs: rows_issues.append(['Page Titles', 'missing-title', f, '', 1])
    elif len(title) > 65:
        for f in fs: rows_issues.append(['Page Titles', 'title-over-65-chars', f, title[:180], len(title)])
for desc, fs in desc_map.items():
    if desc and len(fs) > 1:
        for f in fs: rows_issues.append(['Meta Description', 'duplicate-description', f, desc[:180], len(fs)])
    if not desc:
        for f in fs: rows_issues.append(['Meta Description', 'missing-description', f, '', 1])
    elif len(desc) > 165:
        for f in fs: rows_issues.append(['Meta Description', 'description-over-165-chars', f, desc[:180], len(desc)])
for r in rows_h1: rows_issues.append(['H1', r[3], r[0], r[2], r[1]])
for r in rows_links: rows_issues.append(['Links', r[3], r[0], r[1], 1])
for r in rows_img: rows_issues.append(['Images', r[6], r[0], r[2], 1])

def write(name, header, rows):
    with open(os.path.join(OUT, name), 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f); w.writerow(header); w.writerows(rows)

write('titles-descriptions.csv', ['page','lang','title_chars','title','desc_chars','description','canonical','robots'], rows_tdk)
write('h1-issues.csv', ['page','h1_count','h1_text','issue'], rows_h1)
write('images-issues.csv', ['page','img_index','file','alt','alt_chars','bytes','issue'], rows_img)
write('broken-local-links.csv', ['page','reference','resolved_path','issue'], rows_links)
write('issues-all.csv', ['category','issue','page','detail','count'], rows_issues)
summary = Counter((x[0], x[1]) for x in rows_issues)
with open(os.path.join(OUT, 'issues-summary.csv'), 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.writer(f); w.writerow(['category','issue','affected_rows']);
    for (cat, issue), n in sorted(summary.items(), key=lambda x: (-x[1], x[0])): w.writerow([cat, issue, n])
print(json.dumps({'html_pages': len(files), 'tdk_rows': len(rows_tdk), 'h1_issues': len(rows_h1), 'image_issues': len(rows_img), 'broken_links': len(rows_links), 'issues': len(rows_issues)}, ensure_ascii=False))
for (cat, issue), n in sorted(summary.items(), key=lambda x: -x[1])[:25]: print(cat, issue, n)
