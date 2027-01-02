"""Blocky mode (Thế giới khối): Group 2 — weather overlays (wind+leaves, rain, sunbeams) and 3 new blocky scenes (vuon_cay, ngo_xom, san_bong).
Run: PYTHONIOENCODING=utf-8 python tests/khoi_moi_truong_canh.py   (needs playwright + Chromium)"""
from pathlib import Path
import json, sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]

KB_WEATHER_SCENES = """TÊN: Thử thời tiết và cảnh mới
THẾ GIỚI: khối
VAI: Tí = cậu bé áo đỏ; Tèo = cậu bé áo xanh
CẢNH: Vườn cây ăn trái, sáng | Tí, Tèo
KỂ: Nắng vàng ấm áp chiếu xuyên qua tán lá trong vườn. | Tí (cười)
KỂ: Bỗng một cơn gió mạnh thổi ào qua làm lá bay tung tóe. | Tèo (ngạc nhiên)
CẢNH: Ngõ xóm, chiều | Tí, Tèo
KỂ: Trời đổ mưa to tầm tã dọc theo con ngõ nhỏ. | Tí (lo)
CẢNH: Sân bóng đá, sáng | Tí, Tèo
KỂ: Trời lại tạnh, một trận mưa cá rơi xuống sân bóng thật kỳ lạ. | Tèo (cười)
"""

JS = """(kb) => {
 thuGia(kb, {kieu:'khoi', khoi:true});
 const tl = TL_;
 const sceneIds = tl.canh.map(c => c.id);

 // Build 3D scene geometry for each new blocky scene and verify non-trivial mesh
 const meshCounts = {};
 for (const id of ['vuon_cay', 'ngo_xom', 'san_bong']) {
  const L = new Luoi();
  KHO[id].dung(L, 'sang');
  meshCounts[id] = L.v ? L.v.length : 0;
 }

 const tt = tl.tt || [];
 const hasNang = tt.some(w => w.k === 'nang' && w.ci === 0 && w.t1 > w.t0);
 const hasGio = tt.some(w => w.k === 'gio' && w.ci === 0 && w.t1 > w.t0);
 const hasMuaTroi = tt.some(w => w.k === 'mua_troi' && w.ci === 1 && w.t1 > w.t0);
 // "mưa cá" in scene 2 must NOT trigger weather rain
 const noFalseMua = !tt.some(w => w.k === 'mua_troi' && w.ci === 2);

 // Render veThoiTietKB onto an offscreen 2D canvas for every weather entry
 const cv = document.createElement('canvas');
 cv.width = W; cv.height = H;
 const ctx = cv.getContext('2d');
 let drawOk = true;
 try {
  for (const w of tt) veThoiTietKB(ctx, {ci: w.ci}, (w.t0 + w.t1) / 2);
 } catch (e) {
  drawOk = String(e);
 }

 return {
  sceneIds,
  meshCounts,
  ttCount: tt.length,
  hasNang,
  hasGio,
  hasMuaTroi,
  noFalseMua,
  drawOk,
 };
}"""

with sync_playwright() as p:
    b = p.chromium.launch(args=['--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto((root / 'anime/phim.html').as_uri()); pg.evaluate('san()')
    r = pg.evaluate(JS, KB_WEATHER_SCENES); b.close()

print(json.dumps(r, ensure_ascii=False))
ok = [
    ('no pageerror', not err, err),
    ('vuon_cay mapped', r['sceneIds'][0] == 'vuon_cay', r['sceneIds']),
    ('ngo_xom mapped', r['sceneIds'][1] == 'ngo_xom', r['sceneIds']),
    ('san_bong mapped', r['sceneIds'][2] == 'san_bong', r['sceneIds']),
    ('all 3 scenes have meshes', all(r['meshCounts'][k] > 500 for k in ['vuon_cay', 'ngo_xom', 'san_bong']), r['meshCounts']),
    ('nang triggered in scene 0', r['hasNang'], r['ttCount']),
    ('gio triggered in scene 0', r['hasGio'], r['ttCount']),
    ('mua_troi triggered in scene 1', r['hasMuaTroi'], r['ttCount']),
    ('item rain does not trigger mua_troi', r['noFalseMua'], r['ttCount']),
    ('veThoiTietKB renders cleanly', r['drawOk'] is True, r['drawOk']),
]
bad = [x for x in ok if not x[1]]
print('PASS' if not bad else 'FAIL', f'{len(ok)-len(bad)}/{len(ok)}')
for n, _, d in bad: print(' -', n, d)
sys.exit(1 if bad else 0)
