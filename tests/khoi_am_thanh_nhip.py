"""Blocky mode (Thế giới khối): Group 7 — scene ambience (vuon_cay/ngo_xom/san_bong + rain override), comedic SFX beats, and Python san_bong ambience synthesis.
Run: PYTHONIOENCODING=utf-8 python tests/khoi_am_thanh_nhip.py   (needs playwright + Chromium)"""
from pathlib import Path
import json, sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / 'ke_chuyen'))
import dung_phim as D  # noqa: E402

KB_SFX = """TÊN: Thử nhịp âm thanh
THẾ GIỚI: khối
VAI: Tí = cậu bé áo xanh; Tèo = cậu bé áo đỏ
CẢNH: Vườn cây ăn trái, sáng | Tí, Tèo
KỂ: Nắng vàng ấm áp và một cơn gió mạnh thổi qua vườn. | Tí (cười)
Tèo (giận): Sao cậu lại lấy xoài của tớ!
DỪNG HÌNH (Tèo): BẮT TẠI TRẬN
CẢNH: Ngõ xóm, chiều | Tí, Tèo
KỂ: Trời đổ mưa to tầm tã dọc theo ngõ xóm. | Tí (lo)
Tí (lo): Cậu có mang ô không?
CẢNH: Sân bóng, sáng | Tí, Tèo
Tèo (cười): Tuyệt vời quá cậu ơi!
"""

JS = """(kb) => {
 thuGia(kb, {kieu:'khoi', khoi:true});
 const tl = TL_;
 const ambs = tl.canh.map(c => ({id: c.id, amb: c.amb}));
 const sfx = tl.am.map(a => a.ten);
 const dungShot = tl.shots.find(s => s.k === 'dung');
 const dungHasPunch = dungShot && tl.am.some(a => a.ten === 'scratch' && Math.abs(a.t - dungShot.t0) < .1) && tl.am.some(a => a.ten === 'dau' && Math.abs(a.t - (dungShot.t0 + .04)) < .1);
 return {
  ambs,
  sfx,
  dungHasPunch: !!dungHasPunch,
  hasWindSfx: sfx.includes('vut_nhe'),
  hasSunSfx: sfx.includes('ting_ting'),
  hasQuestionSfx: sfx.includes('bup'),
  hasSmileExclSfx: sfx.includes('ting'),
 };
}"""

# Verify Python ambience synthesis for san_bong
wav = D.nen_tieng('san_bong', 2.0)
san_bong_audio_ok = len(wav) == int(2.0 * D.SR) and float(abs(wav).max()) > 0.005

with sync_playwright() as p:
    b = p.chromium.launch(args=['--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto((root / 'anime/phim.html').as_uri()); pg.evaluate('san()')
    r = pg.evaluate(JS, KB_SFX); b.close()

r['sanBongAudioOk'] = san_bong_audio_ok
print(json.dumps(r, ensure_ascii=False))
ok = [
    ('no pageerror', not err, err),
    ('vuon_cay uses que ambience', r['ambs'][0]['amb'] == 'que', r['ambs']),
    ('rainy ngo_xom overrides to mua ambience', r['ambs'][1]['amb'] == 'mua', r['ambs']),
    ('san_bong uses san_bong ambience', r['ambs'][2]['amb'] == 'san_bong', r['ambs']),
    ('DỪNG HÌNH has scratch + dau punch', r['dungHasPunch'], r['sfx']),
    ('wind weather emits vut_nhe', r['hasWindSfx'], r['sfx']),
    ('sun weather emits ting_ting', r['hasSunSfx'], r['sfx']),
    ('question dialogue emits bup', r['hasQuestionSfx'], r['sfx']),
    ('smiling exclamation emits ting', r['hasSmileExclSfx'], r['sfx']),
    ('Python nen(san_bong) synthesizes audio', r['sanBongAudioOk'], r['sanBongAudioOk']),
]
bad = [x for x in ok if not x[1]]
print('PASS' if not bad else 'FAIL', f'{len(ok)-len(bad)}/{len(ok)}')
for n, _, d in bad: print(' -', n, d)
sys.exit(1 if bad else 0)
