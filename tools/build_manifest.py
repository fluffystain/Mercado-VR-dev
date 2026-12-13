#!/usr/bin/env python3
"""Builds public/assets/manifest.json from docs/asset-manifest.csv (the approved 149-entry manifest).
The game and the preview read the JSON; humans and ChatGPT read the CSV and the proposal doc.
Run after editing the CSV:  python3 tools/build_manifest.py"""
import csv, json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rows = list(csv.DictReader(open(os.path.join(ROOT, 'docs', 'asset-manifest.csv'), encoding='utf-8')))
out = []
for r in rows:
    f = r['File']
    extra = None
    m = re.match(r'^(\S+)\s*\(\+\s*(.+?)\)\s*$', f)
    if m: f, extra = m.group(1), m.group(2)
    if '{' not in f: f = f.split(',')[0].strip()
    e = {'id': r['ID'], 'pack': r['Pack'], 'category': r['Category'], 'file': f, 'usedBy': r['UsedBy'],
         'replaces': r['Replaces'], 'size': r['Size'], 'format': r['Format'], 'alpha': r['Alpha'], 'lod': r['LOD'],
         'source': r['Source'], 'priority': r['Priority'], 'prompt': r['PromptFull']}
    if extra: e['also'] = extra
    m = re.match(r'^([A-Z]{2}-\d\d)-[A-Z]{1,2}$', r['ID'])
    if m:   # colour variant: albedo only, shares the base material's normal and ORM
        e['variantOf'] = m.group(1); e['variantKey'] = re.search(r'albedo_([a-z]+)', f).group(1)
    m = re.search(r'(\d{3,4})x(\d{3,4})', r['Size'])
    if m and not r['Size'].startswith(('5 ', '2 ')): e['width'], e['height'] = int(m.group(1)), int(m.group(2))
    m = re.search(r'([\d.]+)k tris', r['Size'])
    if m: e['trisBudget'] = int(float(m.group(1)) * 1000)
    out.append(e)
json.dump({'version': 1, 'source': 'docs/asset-manifest.csv', 'count': len(out), 'assets': out},
          open(os.path.join(ROOT, 'public', 'assets', 'manifest.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(out), 'assets')
