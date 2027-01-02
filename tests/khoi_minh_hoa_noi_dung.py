"""Blocky mode (Thế giới khối): Step 8B — comic emotion/thought icons (veIconKB) and readable story-critical inset cards (veTheKB).
Run: PYTHONIOENCODING=utf-8 python tests/khoi_minh_hoa_noi_dung.py   (needs playwright + Chromium)"""
from pathlib import Path
import json, sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]

KB_VISUAL = """TÊN: Thử minh họa nội dung
THẾ GIỚI: khối
VAI: Tí = cậu bé áo xanh; Mẹ = mẹ áo hồng
CẢNH: Lớp học, sáng | Tí, Mẹ
KỂ: Tí mở bài kiểm tra 0 điểm ra mà mồ hôi chảy ròng ròng. | Tí (lo)
Mẹ (giận): Chuyện gì thế này, sao lại thế?
KỂ: Bất ngờ điện thoại hiện tin nhắn "Nhầm bài rồi em ơi!". | Tí (ngạc nhiên)
KỂ: Tí chợt nảy ra ý hay, mở ví rỗng tuếch ra xem rồi cười ấm áp. | Tí (cười)
"""

JS = """(kb) => {
 thuGia(kb, {kieu:'khoi', khoi:true});
 const tl = TL_;
 const icKinds = (tl.ic || []).map(x => x.k);
 const theList = (tl.the || []).map(x => ({k: x.k, tieu: x.tieu, chu: x.chu}));

 // Render both veIconKB and veTheKB onto a 2D canvas with synthetic head positions
 const cv = document.createElement('canvas');
 cv.width = W; cv.height = H;
 const ctx = cv.getContext('2d');
 DAU_['Tí'] = [420, 620, 80];
 DAU_['Mẹ'] = [700, 600, 80];
 let drawOk = true;
 try {
  for (const ic of tl.ic || []) veIconKB(ctx, {ci: ic.ci}, (ic.t0 + ic.t1) / 2);
  for (const c of tl.the || []) veTheKB(ctx, {ci: c.ci}, (c.t0 + c.t1) / 2);
 } catch (e) {
  drawOk = String(e);
 }

 return {
  icKinds,
  theList,
  drawOk,
 };
}"""

with sync_playwright() as p:
    b = p.chromium.launch(args=['--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto((root / 'anime/phim.html').as_uri()); pg.evaluate('san()')
    r = pg.evaluate(JS, KB_VISUAL); b.close()

print(json.dumps(r, ensure_ascii=False))
ok = [
    ('no pageerror', not err, err),
    ('sweat/anger/shock/idea icons detected', {'mohoi', 'gian', 'cham', 'y_tuong'}.issubset(set(r['icKinds'])), r['icKinds']),
    ('exam 0 score card detected', any(c['k'] == 'diem' and c['chu'] == '0 ĐIỂM' for c in r['theList']), r['theList']),
    ('phone message card with quoted text detected', any(c['k'] == 'dt' and 'Nhầm bài' in c['chu'] for c in r['theList']), r['theList']),
    ('empty wallet card detected', any(c['k'] == 'vi' and c['chu'] == '0 ĐỒNG' for c in r['theList']), r['theList']),
    ('veIconKB and veTheKB render cleanly', r['drawOk'] is True, r['drawOk']),
]
bad = [x for x in ok if not x[1]]
print('PASS' if not bad else 'FAIL', f'{len(ok)-len(bad)}/{len(ok)}')
for n, _, d in bad: print(' -', n, d)
sys.exit(1 if bad else 0)
