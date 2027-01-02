"""Blocky mode (Thế giới khối): Step 8A — AI Director labels (dien: pose/expression/gaze, goc: framing) with strict whitelist & fallback.
Run: PYTHONIOENCODING=utf-8 python tests/khoi_dao_dien_ai.py   (needs playwright + Chromium)"""
from pathlib import Path
import json, sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]

KB_DIRECTOR = """TÊN: Thử AI đạo diễn
THẾ GIỚI: khối
VAI: Tí = cậu bé áo xanh; Tèo = cậu bé áo đỏ
CẢNH: Sân nhà, sáng | Tí, Tèo
KỂ: Tí đứng suy nghĩ rất lâu về chuyện hôm qua. | Tí
Tèo: Sao cậu lại làm thế?
KỂ: Cuối cùng cả hai lại làm hòa và vỗ tay vui vẻ. | Tí, Tèo
NHÃN ĐẠO CỤ: [{"i":0,"cam":[],"bay":[],"dien":[{"ai":"Tí","cu":"suy nghĩ","e":"buon","nhin":"Tèo"}],"goc":"can"},{"i":1,"cam":[],"bay":[],"dien":[{"ai":"Tèo","cu":"chỉ tay","e":"gian","nhin":"Tí"},{"ai":"Tí","cu":"khong_ton_tai","e":"ngac"}],"goc":"rong"},{"i":2,"cam":[],"bay":[],"dien":[{"ai":"Tí","cu":"vỗ tay","e":"cuoi"}]}]
"""

JS = """(kb) => {
 thuGia(kb, {kieu:'khoi', khoi:true});
 const tl = TL_;
 const c = tl.canh[0];
 const ti = c.P['Tí'] || {ev:[], mat:[]};
 const teo = c.P['Tèo'] || {ev:[], mat:[]};
 const tiEv = ti.ev.flatMap(e => e.cu || []);
 const teoEv = teo.ev.flatMap(e => e.cu || []);
 const tiMat = ti.mat.map(m => m[1]);
 const teoMat = teo.mat.map(m => m[1]);
 const aiGocs = tl.shots.filter(s => s.aiGoc).map(s => s.aiGoc);
 return {
  keys: Object.keys(c.P),
  kieu: KB_.kieu,
  tiEv,
  teoEv,
  tiMat,
  teoMat,
  aiGocs,
  invalidPoseBlocked: !tiEv.includes('khong_ton_tai'),
 };
}"""

with sync_playwright() as p:
    b = p.chromium.launch(args=['--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto((root / 'anime/phim.html').as_uri()); pg.evaluate('san()')
    r = pg.evaluate(JS, KB_DIRECTOR); b.close()

print(json.dumps(r, ensure_ascii=False))
ok = [
    ('no pageerror', not err, err),
    ('AI applies suy nghĩ pose to Tí', 'suy nghĩ' in r['tiEv'], r['tiEv']),
    ('AI applies vỗ tay pose to Tí', 'vỗ tay' in r['tiEv'], r['tiEv']),
    ('AI applies chỉ tay pose to Tèo', 'chỉ tay' in r['teoEv'], r['teoEv']),
    ('AI applies expressions to Tí and Tèo', 'buon' in r['tiMat'] and 'gian' in r['teoMat'], (r['tiMat'], r['teoMat'])),
    ('invalid pose from AI is blocked', r['invalidPoseBlocked'], r['tiEv']),
    ('AI goc framing applied (can & rong)', 'can' in r['aiGocs'] and 'rong' in r['aiGocs'], r['aiGocs']),
]
bad = [x for x in ok if not x[1]]
print('PASS' if not bad else 'FAIL', f'{len(ok)-len(bad)}/{len(ok)}')
for n, _, d in bad: print(' -', n, d)
sys.exit(1 if bad else 0)
