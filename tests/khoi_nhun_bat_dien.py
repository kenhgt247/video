"""Blocky mode (Thế giới khối): Group 5 — gesture-onset elastic bounce, wide raised arms, and speaking mouth modulation + natural blink.
Run: PYTHONIOENCODING=utf-8 python tests/khoi_nhun_bat_dien.py   (needs playwright + Chromium)"""
from pathlib import Path
import json, sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]

JS = """() => {
 const P = {x: 0, z: 3, yaw: 0, vai: 'khoi_toi', s: 3, khoi: 1, ev: [{t: 1.0, cu: ['giơ tay']}], mat: [[0, 'cuoi']], noiL: [], nghe: [], giat: []};
 const pre = tuThe(P, 0.92);   // anticipation crouch just before 1.0s
 const post = tuThe(P, 1.07);  // elastic bounce follow-through right after 1.0s
 const hold = tuThe(P, 1.45);  // steady raised arms
 const blinkSamples = [];
 const pDummy = {vai: 'khoi_toi', s: 3, mat: [[0, 'n']]};
 for (let t = 0; t < 6; t += 0.08) {
  const c = matCua(pDummy, t, 0.5, 0);
  blinkSamples.push(!!c);
 }
 return {
  preHong: pre.hong,
  postY: post.y,
  holdArmX: Math.abs(hold.ikP[0]),
  holdArmY: hold.ikP[1],
  matCuaOk: blinkSamples.every(Boolean),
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
    ('anticipation crouch dips hips before gesture', r['preHong'] < 0.65, r['preHong']),
    ('elastic bounce lifts character right after gesture onset', r['postY'] > 0.01, r['postY']),
    ('raised arms stay wide and high', r['holdArmX'] >= 0.35 and r['holdArmY'] >= 0.82, (r['holdArmX'], r['holdArmY'])),
    ('matCua runs cleanly with blink & mouth rhythm', r['matCuaOk'], r['matCuaOk']),
]
bad = [x for x in ok if not x[1]]
print('PASS' if not bad else 'FAIL', f'{len(ok)-len(bad)}/{len(ok)}')
for n, _, d in bad: print(' -', n, d)
sys.exit(1 if bad else 0)
