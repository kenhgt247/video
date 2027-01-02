"""Blocky mode (Thế giới khối): Group 1 — auto time-of-day split, listener stale-expression reset, tree-kick/doze alignment, and fruit-pile person clearance.
Run: PYTHONIOENCODING=utf-8 python tests/khoi_lien_tuc_dien_xuat.py   (needs playwright + Chromium)"""
from pathlib import Path
import json, sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
KB_SAU_RIENG = (root / 'out/thu_web/kb_sau_rieng.txt').read_text(encoding='utf-8')
KB_LISTENER = """TÊN: Thử biểu cảm người nghe
THẾ GIỚI: khối
VAI: Tôi = cậu bé áo xanh; Ông = ông nội tóc bạc
CẢNH: Sân nhà, sáng | Ông, Tôi
KỂ: Một cơn gió mạnh thổi qua làm tôi giật mình hoảng sợ. | Tôi (sợ)
KỂ: Mọi thứ lắng xuống rất nhanh. | Ông (cười)
Ông (cười): Đừng lo cháu nhé, có ông ở đây rồi!
"""

JS = """([kb1, kb2]) => {
 // 1. Auto time-of-day split on kb_sau_rieng ("Sáng ra..." inside a night scene -> switches to 'sang' and keeps durian tree)
 thuGia(kb1, {kieu:'khoi', khoi:true});
 const tl1 = TL_;
 const scenes1 = tl1.canh.map(c => ({id: c.id, b: c.b}));
 // Check fallen fruit pile clearance from cast positions in the fruit-rain scene
 const muaScene = (tl1.bay.find(b => b.k === 'mua') || {}).ci;
 const rainDan = tl1.dan.filter(o => o.ci === muaScene);
 const danClear = rainDan.length >= 8 && rainDan.every(o => {
  const c = tl1.canh[o.ci];
  return Object.values(c.P).filter(p => p.cho && !p.phu).every(p => Math.hypot(o.x - p.cho.x, o.z - p.cho.z) >= 0.78);
 });
 // Check tree kick camera shake entry exists
 const hasKickShake = !!(RUNG_K && RUNG_K['đạp']);

 // 2. Stale fear/shock expression on listener clears when Ông delivers a warm smiling line
 thuGia(kb2, {kieu:'khoi', khoi:true});
 const tl2 = TL_;
 const c2 = tl2.canh[0];
 const ongSpeak = c2.P['Ông'].noi[0];
 const toiBefore = matLuc(c2.P['Tôi'], ongSpeak[0] - 0.1);
 const toiDuring = matLuc(c2.P['Tôi'], ongSpeak[0] + 0.3);

 return {
  scenes1,
  lastIsMorning: scenes1.length >= 6 && scenes1[scenes1.length - 1].b === 'sang' && scenes1[scenes1.length - 2].b === 'dem',
  lastHasTree: scenes1[scenes1.length - 1].id.includes('cay_sau_rieng'),
  danCount: tl1.dan.length,
  danClear,
  hasKickShake,
  toiBefore,
  toiDuring,
 };
}"""

with sync_playwright() as p:
    b = p.chromium.launch(args=['--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto((root / 'anime/phim.html').as_uri()); pg.evaluate('san()')
    r = pg.evaluate(JS, [KB_SAU_RIENG, KB_LISTENER]); b.close()

print(json.dumps(r, ensure_ascii=False))
ok = [
    ('no page errors', not err),
    ('"Sáng ra..." splits night scene into a morning scene', r['lastIsMorning']),
    ('split morning scene preserves cay_sau_rieng', r['lastHasTree']),
    ('fallen fruit pile keeps clear of seated/standing characters', r['danCount'] >= 8 and r['danClear']),
    ('tree kick triggers camera impact shake', r['hasKickShake']),
    ('stale shocked expression on listener clears to smile on warm dialogue', r['toiBefore'] == 'ngac' and r['toiDuring'] == 'cuoi'),
]
bad = [n for n, v in ok if not v]
for n, v in ok: print('ok  ' if v else 'FAIL', n)
if err: print('ERR', err)
sys.exit(1 if bad else 0)
