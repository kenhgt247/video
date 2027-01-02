"""Blocky mode (Thế giới khối): Step 8C — two-character interactions (prop handoff & chase/run-off).
Run: PYTHONIOENCODING=utf-8 python tests/khoi_tuong_tac_hai_nguoi.py   (needs playwright + Chromium)"""
from pathlib import Path
import json, sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]

KB_INTERACT = """TÊN: Thử tương tác hai người
THẾ GIỚI: khối
VAI: Ông = ông nội tóc bạc; Tí = cậu bé áo xanh; Mẹ = mẹ áo hồng; Tèo = cậu bé áo đỏ
CẢNH: Sân nhà, sáng | Ông, Tí
Ông (cười): Cháu ngoan lắm!
KỂ: Ông đưa chiếc cúp cho Tí trước sân nhà. | Ông (cười)
CẢNH: Sân bóng, sáng | Mẹ, Tèo
Mẹ (giận): Đứng lại ngay cho mẹ!
KỂ: Mẹ đuổi theo Tèo quanh sân bóng. | Mẹ (giận)
CẢNH: Ngõ xóm, chiều | Ông, Tí
KỂ: Ông không đưa chiếc cúp cho Tí nữa. | Ông (nghiêm)
"""

JS = """(kb) => {
 thuGia(kb, {kieu:'khoi', khoi:true});
 const tl = TL_;
 // Scene 0: Ông hands cup to Tí
 const c0 = tl.canh[0];
 const ongVat = c0.P['Ông'].vat;
 const tiVat = c0.P['Tí'].vat;
 const handoffOk = ongVat.some(v => v[1] === 'cup') && ongVat.some(v => v[1] === null) && tiVat.some(v => v[1] === 'cup');
 const bothReach = c0.P['Ông'].ev.some(e => (e.cu || []).includes('đưa tay')) && c0.P['Tí'].ev.some(e => (e.cu || []).includes('đưa tay'));

 // Scene 1: Mẹ chases Tèo
 const c1 = tl.canh[1];
 const meRun = c1.P['Mẹ'].di.some(d => d.chay && Math.abs(d.x1 - d.x0) > 1.0);
 const teoRun = c1.P['Tèo'].di.some(d => d.chay && Math.abs(d.x1 - d.x0) > 1.0);
 const sameDir = (() => {
  const a = c1.P['Mẹ'].di.find(d => d.chay), b = c1.P['Tèo'].di.find(d => d.chay);
  return !!(a && b && Math.sign(a.x1 - a.x0) === Math.sign(b.x1 - b.x0));
 })();

 // Scene 2: negated handoff ("không đưa") must NOT give Tí a cup
 const c2 = tl.canh[2];
 const noFalseHandoff = !c2.P['Tí'].vat.some(v => v[1] === 'cup');

 return {
  handoffOk,
  bothReach,
  meRun,
  teoRun,
  sameDir,
  noFalseHandoff,
 };
}"""

with sync_playwright() as p:
    b = p.chromium.launch(args=['--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto((root / 'anime/phim.html').as_uri()); pg.evaluate('san()')
    r = pg.evaluate(JS, KB_INTERACT); b.close()

print(json.dumps(r, ensure_ascii=False))
ok = [
    ('no pageerror', not err, err),
    ('prop transfers from Ông to Tí', r['handoffOk'], r),
    ('both characters reach out (đưa tay)', r['bothReach'], r),
    ('Mẹ runs in chase', r['meRun'], r),
    ('Tèo runs in chase', r['teoRun'], r),
    ('chaser and runner travel in same direction', r['sameDir'], r),
    ('negated handoff does not transfer prop', r['noFalseHandoff'], r),
]
bad = [x for x in ok if not x[1]]
print('PASS' if not bad else 'FAIL', f'{len(ok)-len(bad)}/{len(ok)}')
for n, _, d in bad: print(' -', n, d)
sys.exit(1 if bad else 0)
