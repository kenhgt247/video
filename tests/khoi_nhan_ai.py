"""Blocky mode (Thế giới khối): Group B — AI prop labels (held & flying props) with catalog whitelist and keyword fallback.
Run: PYTHONIOENCODING=utf-8 python tests/khoi_nhan_ai.py   (needs playwright + Chromium)"""
from pathlib import Path
import json, sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
SCRIPT_WITH_LABELS = """TÊN: Thử nhãn AI
THẾ GIỚI: khối
VAI: Tôi = cậu bé áo xanh; Ông = ông nội tóc bạc
CẢNH: Sân nhà, sáng | Ông, Tôi
KỂ: Ông giấu món đồ quý trong tay. | Ông (cười)
KỂ: Một vật lạ trong bếp bay vút trúng mặt tôi. | Tôi (sợ)
KỂ: Hai vật to từ trên cao rớt xuống đầu tôi. | Tôi (sợ)
KỂ: Một con cá mập lao qua cửa sổ, tát bốp vào mặt tôi. | Tôi (sợ)
NHÃN ĐẠO CỤ: [{"i":0,"cam":[{"ai":"Ông","id":"cup"},{"ai":"Ông","id":"sung_laser_bia"}]},{"i":1,"bay":[{"id":"chao_bay","ai":"Tôi","k":"bay","sz":0.65,"nem":"Ông"},{"id":"id_khong_ton_tai","ai":"Tôi","k":"bay","sz":0.5}]},{"i":2,"bay":[{"id":"sau_rieng","ai":"Tôi","k":"roi","sz":0.5,"so":2}]}]
"""

JS = """(s) => {
 const cat = dsDaoCuAI();
 const catIds = new Set(cat.map(x => x.id));
 thuGia(s, {kieu:'khoi', khoi:true});
 const tl = TL_;
 const c0 = tl.canh[0];
 const heldOng = c0 && c0.P['Ông'] ? c0.P['Ông'].vat.map(q => q[1]).filter(Boolean) : [];
 const bays = tl.bay.map(b => ({
  id: b.id, ai: b.ai, k: b.k, sz: b.sz, so: b.so || 1, tu: b.tu, nem: b.nem || null,
  aiLabel: !!b.aiLabel, hasShot: tl.shots.some(sh => sh.vb === b && (sh.ai || [])[0] === b.ai)
 }));
 // Also test passing labels via options (docKB(s, {nhan}))
 const noBlock = s.split('NHÃN ĐẠO CỤ:')[0];
 const kbOpt = docKB(noBlock, {kieu:'khoi', khoi:true, nhan: [{i: 0, cam: [{ai:'Tôi', id:'den_pin'}]}]});
 return {
  catCount: cat.length,
  catHasGood: catIds.has('sau_rieng') && catIds.has('chao_bay') && catIds.has('cup') && catIds.has('ca_map'),
  catExcludesInternal: !catIds.has('tuong_gach_vo') && !catIds.has('tau_than') && !catIds.has('cay_sau_rieng'),
  heldOng,
  bays,
  optParsed: !!(kbOpt.nhan && kbOpt.nhan[0] && kbOpt.nhan[0].cam[0].id === 'den_pin'),
 };
}"""

with sync_playwright() as p:
    b = p.chromium.launch(args=['--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto((root / 'anime/phim.html').as_uri()); pg.evaluate('san()')
    r = pg.evaluate(JS, SCRIPT_WITH_LABELS); b.close()

print(json.dumps(r, ensure_ascii=False))
bays = r['bays']
ok = [
    ('no page errors', not err),
    ('dsDaoCuAI exports catalog props and excludes internal meshes', r['catCount'] > 30 and r['catHasGood'] and r['catExcludesInternal']),
    ('AI held prop label gives Ông the trophy (cup) and ignores fake id', r['heldOng'] == ['cup']),
    ('AI flying prop label applies chao_bay with custom size 0.65 and thrower Ông', len(bays) >= 1 and bays[0]['id'] == 'chao_bay' and abs(bays[0]['sz'] - 0.65) < 1e-6 and bays[0]['nem'] == 'Ông' and bays[0]['aiLabel'] and bays[0]['hasShot']),
    ('AI falling prop label applies 2 durians (so=2) with impact shot', len(bays) >= 2 and bays[1]['id'] == 'sau_rieng' and bays[1]['k'] == 'roi' and bays[1]['so'] == 2 and bays[1]['aiLabel'] and bays[1]['hasShot']),
    ('unlabeled line falls back cleanly to existing keyword rules (shark through window)', len(bays) == 3 and bays[2]['id'] == 'ca_map' and bays[2]['tu'] == 'cuaso' and not bays[2]['aiLabel'] and bays[2]['hasShot']),
    ('options.nhan parameter also works in docKB', r['optParsed']),
]
bad = [n for n, v in ok if not v]
for n, v in ok: print('ok  ' if v else 'FAIL', n)
if err: print('ERR', err)
sys.exit(1 if bad else 0)
