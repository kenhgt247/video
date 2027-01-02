"""Blocky mode (Thế giới khối): Groups 9-12 — contact shadows, drifting clouds, speed-lines, companion pet ("Con Mực"), and close-up facial accents.
Run: PYTHONIOENCODING=utf-8 python tests/khoi_hinh_anh_nang_cao.py   (needs playwright + Chromium)"""
from pathlib import Path
import json, sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]

KB_PET = """TÊN: Boong và Con Mực
THẾ GIỚI: khối
VAI: Boong = cậu bé áo xanh; Ông Nội = ông nội tóc bạc
CẢNH: Vườn cây ăn trái, sáng | Boong, Ông Nội
KỂ: Chú chó Con Mực luôn chạy lon ton bên cạnh Boong mỗi sáng. | Boong (cười)
Boong (mừng rỡ): Con Mực ơi, chạy thi với anh nào!
"""

JS = """(kb) => {
 thuGia(kb, {kieu:'khoi', khoi:true});
 const tl = TL_;
 const pet = (tl.dan || []).find(o => o.pet && o.id === 'cho');

 // Test Group 9 + 10 Canvas 2D renderers
 const cv = document.createElement('canvas');
 cv.width = W; cv.height = H;
 const ctx = cv.getContext('2d');
 const cam = {x: 0, y: 1.4, z: -1.5, f: 1200, hor: 900, yaw: 0, pitch: 0};
 const L = [{an: 0, p: {ten: 'Boong', di: [{t: 0, d: 2, chay: 1}]}, d: {vt: [0, 0.15, 3], sc: 1}}];
 let fxOk = true;
 try {
  veBongDatKB(ctx, cam, L, {b: 'sang'}, {ngoaiTroi: 1}, 0.8);
  veLucKB(ctx, cam, {zoom: 1, k: 'can'}, L, 0.8, {b: 'sang'}, {ngoaiTroi: 1});
  veLucKB(ctx, cam, {zoom: 0, k: 'rong'}, L, 0.8, {b: 'dem'}, {ngoaiTroi: 1});
 } catch (e) {
  fxOk = String(e);
 }

 // Test Group 12 matKhoi accents (gloom uam, anger temple vein, cheering cheek stars)
 const fc = document.createElement('canvas');
 fc.width = 1024; fc.height = 1024;
 const fg = fc.getContext('2d');
 const facePx = {};
 for (const [name, e, rx, ry] of [['uam', 'uam', 512, 200], ['gian', 'gian', 790, 290], ['het', 'het', 808, 690]]) {
  fg.clearRect(0, 0, 1024, 1024);
  matKhoi(fg, e, {khoi: 1});
  const d = fg.getImageData(rx - 20, ry - 20, 40, 40).data;
  let count = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i] > 20) count++;
  facePx[name] = count;
 }

 return {
  petSpawned: !!(pet && pet.ai === 'Boong'),
  fxOk,
  facePx,
 };
}"""

with sync_playwright() as p:
    b = p.chromium.launch(args=['--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto((root / 'anime/phim.html').as_uri()); pg.evaluate('san()')
    r = pg.evaluate(JS, KB_PET); b.close()

print(json.dumps(r, ensure_ascii=False))
ok = [
    ('no pageerror', not err, err),
    ('companion dog Con Mực spawns for Boong', r['petSpawned'], r),
    ('contact shadows, dust, clouds, evening halos, speed-lines render cleanly', r['fxOk'] is True, r['fxOk']),
    ('uam gloom forehead accent draws pixels', r['facePx']['uam'] > 100, r['facePx']),
    ('gian anger temple vein draws pixels', r['facePx']['gian'] > 100, r['facePx']),
    ('het cheering cheek stars draw pixels', r['facePx']['het'] > 100, r['facePx']),
]
bad = [x for x in ok if not x[1]]
print('PASS' if not bad else 'FAIL', f'{len(ok)-len(bad)}/{len(ok)}')
for n, _, d in bad: print(' -', n, d)
sys.exit(1 if bad else 0)
