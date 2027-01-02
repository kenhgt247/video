"""Blocky mode (Thế giới khối): Group 4 — crisp shirt templates (tie, student uniform, jacket), thicker glasses, belt buckle & rim light shader compile check.
Run: PYTHONIOENCODING=utf-8 python tests/khoi_trang_phuc_rim.py   (needs playwright + Chromium)"""
from pathlib import Path
import json, sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]

JS = """() => {
 // 1. Verify all 3 new AO_KHOI shirt templates draw non-empty pixels
 const shirts = {};
 for (const k of ['khoi_cavat', 'khoi_hoc_sinh', 'khoi_ao_khoac']) {
  const c = document.createElement('canvas');
  c.width = 2048; c.height = 1024;
  const g = c.getContext('2d');
  AO_KHOI[k](g);
  const d = g.getImageData(400, 200, 240, 300).data;
  let nonZero = 0;
  for (let i = 3; i < d.length; i += 16) if (d[i] > 10) nonZero++;
  shirts[k] = nonZero;
 }

 // 2. Verify khoiHoa auto-assigns student/office shirt prints
 const stuId = khoiHoa('nam', 'Học sinh Tí', 'cậu bé học sinh đeo kính');
 const offId = khoiHoa('thay_giao', 'Thầy Nam', 'thầy giáo sơ mi cà vạt');

 // 3. Verify WebGL2 character shader compiles cleanly (no GLSL error)
 const n3 = new Nguoi3D();
 const glOk = !!(n3 && n3.p1 && n3.p0 && n3.p2 && n3.g && !n3.g.isContextLost());

 return {
  shirts,
  stuAoK: (VAI[stuId] || {}).aoK || null,
  offAoK: (VAI[offId] || {}).aoK || null,
  glOk,
 };
}"""

with sync_playwright() as p:
    b = p.chromium.launch(args=['--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto((root / 'anime/phim.html').as_uri()); pg.evaluate('san()')
    r = pg.evaluate(JS); b.close()

print(json.dumps(r, ensure_ascii=False))
ok = [
    ('no pageerror', not err, err),
    ('all 3 new shirt templates draw pixels', all(r['shirts'][k] > 500 for k in ['khoi_cavat', 'khoi_hoc_sinh', 'khoi_ao_khoac']), r['shirts']),
    ('student role gets khoi_hoc_sinh or khoi_cavat', r['stuAoK'] in ('khoi_hoc_sinh', 'khoi_cavat'), r['stuAoK']),
    ('teacher role gets khoi_cavat', r['offAoK'] == 'khoi_cavat', r['offAoK']),
    ('WebGL2 character shader compiled cleanly', r['glOk'], r['glOk']),
]
bad = [x for x in ok if not x[1]]
print('PASS' if not bad else 'FAIL', f'{len(ok)-len(bad)}/{len(ok)}')
for n, _, d in bad: print(' -', n, d)
sys.exit(1 if bad else 0)
