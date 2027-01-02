"""Blocky mode (Thế giới khối): Group A — fruit trees in scenes, falling fruits in VBAY, and 4 new poses from text.
Run: PYTHONIOENCODING=utf-8 python tests/khoi_cay_trai_tu_the.py   (needs playwright + Chromium)"""
from pathlib import Path
import json, sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
KB_SAU_RIENG = (root / 'out/thu_web/kb_sau_rieng.txt').read_text(encoding='utf-8')
KB_XOAI_DUA = """TÊN: Vườn xoài và cây dừa
THẾ GIỚI: khối
VAI: Tôi = cậu bé áo xanh; Tí = cậu bé áo đỏ
CẢNH: Sân nhà, sáng | Tôi, Tí
KỂ: Trước sân có một cây xoài trĩu quả. | Tôi (cười)
KỂ: Một quả xoài rơi xuống trúng bốp đầu Tí. | Tí (sợ)
CẢNH: Làng quê, chiều | Tôi, Tí
KỂ: Bên bờ ao có một cây dừa cao vút. | Tôi (cười)
KỂ: Tí trèo cây hái dừa, một quả dừa rơi xuống trúng bốp đầu Tí. | Tí (sợ)
"""

JS = """([kb1, kb2]) => {
 // 1. Run kb_sau_rieng.txt
 thuGia(kb1, {kieu:'khoi', khoi:true});
 const tl1 = TL_;
 const trees1 = tl1.canh.map(c => ({id: c.id, hasTree: c.id.includes('cay_sau_rieng'), kCay: !!(KHO[c.id] && KHO[c.id].dung)}));
 // Verify tree mesh builds cleanly with vertices
 const Lsr = new Luoi(); VAT.cay_sau_rieng.ve(Lsr, () => [0,0,.001,.001]);
 const Lxo = new Luoi(); VAT.cay_xoai.ve(Lxo, () => [0,0,.001,.001]);
 const Ldu = new Luoi(); VAT.cay_dua.ve(Ldu, () => [0,0,.001,.001]);
 const roi1 = tl1.bay.filter(b => b.k === 'roi').map(b => ({id: b.id, ai: b.ai, sz: b.sz, so: b.so || 1, hasShot: tl1.shots.some(s => s.vb === b && (s.ai || [])[0] === b.ai)}));
 const mua1 = tl1.bay.filter(b => b.k === 'mua').map(b => ({id: b.id, dur: b.t1 - b.t}));
 const hasPose = (name, pose) => tl1.canh.some(c => c.P[name] && c.P[name].ev.some(e => (e.cu || []).includes(pose)));
 const hasFace = (name, f) => tl1.canh.some(c => c.P[name] && c.P[name].mat.some(m => m[1] === f));
 // Sample tuThe directly for the 4 new poses to verify joint kinematics
 const samplePose = (pose, u) => {
  const P = {x:0, z:3, yaw:0, vai:'nam', s:1, khoi:1, ev:[{t:0, cu:[pose], cat:1}]};
  return tuThe(P, u);
 };
 const pTreo = samplePose('trèo', 0.5);
 const pDap = samplePose('đạp', 0.35);
 const pNgu = samplePose('ngủ gật', 0.8);
 const pNem = samplePose('ném lên', 0.42);

 // 2. Run mango & coconut script
 thuGia(kb2, {kieu:'khoi', khoi:true});
 const tl2 = TL_;
 const trees2 = tl2.canh.map(c => c.id);
 const roi2 = tl2.bay.filter(b => b.k === 'roi').map(b => ({id: b.id, ai: b.ai, sz: b.sz, hasShot: tl2.shots.some(s => s.vb === b)}));
 const tiTreo = tl2.canh[1] && tl2.canh[1].P['Tí'] && tl2.canh[1].P['Tí'].ev.some(e => (e.cu || []).includes('trèo'));

 // Check relative sizes in VBAY
 const szOf = id => (VBAY.find(x => x.id === id) || {}).sz || 0;
 return {
  meshVerts: [Lsr.v.length, Lxo.v.length, Ldu.v.length],
  trees1, roi1, mua1,
  poses1: {
   treo: hasPose('Chú Tư', 'trèo'),
   nemLen: hasPose('Bin', 'ném lên'),
   dap: hasPose('Thương lái', 'đạp'),
   nguGat: hasPose('Ông', 'ngủ gật'),
   ongNham: hasFace('Ông', 'nham'),
  },
  kin: {
   treoY: pTreo.y, treoHandY: Math.max(pTreo.ikT[1], pTreo.ikP[1]),
   dapFootZ: pDap.botP[2], dapFootY: pDap.botP[1],
   nguGh: pNgu.gh, nguHeadPitch: pNgu.dau[0],
   nemHandY: pNem.ikP[1], nemHeadPitch: pNem.dau[0],
  },
  trees2, roi2, tiTreo,
  sizes: [szOf('xoai'), szOf('qua_dua'), szOf('sau_rieng'), szOf('qua_mit')],
 };
}"""

with sync_playwright() as p:
    b = p.chromium.launch(args=['--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto((root / 'anime/phim.html').as_uri()); pg.evaluate('san()')
    r = pg.evaluate(JS, [KB_SAU_RIENG, KB_XOAI_DUA]); b.close()

print(json.dumps(r, ensure_ascii=False))
sz = r['sizes']
ok = [
    ('no page errors', not err),
    ('durian, mango, coconut tree meshes build with vertices', all(v > 100 for v in r['meshVerts'])),
    ('kb_sau_rieng places cay_sau_rieng in all outdoor scenes', all(t['hasTree'] for t in r['trees1'])),
    ('3 durian hits on Chú Tư, Bin, Thương lái', [(x['id'], x['ai']) for x in r['roi1']] == [('sau_rieng', 'Chú Tư'), ('sau_rieng', 'Bin'), ('sau_rieng', 'Thương lái')]),
    ('third hit drops 3 durians at once', len(r['roi1']) == 3 and r['roi1'][2]['so'] == 3),
    ('every falling durian gets a close impact shot on the target', all(x['hasShot'] for x in r['roi1'])),
    ('"quả rơi lộp bộp khắp sân" triggers durian rain', len(r['mua1']) == 1 and r['mua1'][0]['id'] == 'sau_rieng' and r['mua1'][0]['dur'] > 1),
    ('Chú Tư climbs (trèo)', r['poses1']['treo'] and r['kin']['treoY'] > 0.2 and r['kin']['treoHandY'] > 0.75),
    ('Bin throws up (ném lên)', r['poses1']['nemLen'] and r['kin']['nemHandY'] > 0.8 and r['kin']['nemHeadPitch'] < -0.1),
    ('Thương lái kicks (đạp)', r['poses1']['dap'] and r['kin']['dapFootZ'] > 0.3 and r['kin']['dapFootY'] > 0.3),
    ('Ông dozes off (ngủ gật + eyes shut)', r['poses1']['nguGat'] and r['poses1']['ongNham'] and r['kin']['nguGh'] == 1 and r['kin']['nguHeadPitch'] > 0.15),
    ('mango & coconut trees placed in their scenes', 'cay_xoai' in r['trees2'][0] and 'cay_dua' in r['trees2'][1]),
    ('mango & coconut fall with impact shots', [(x['id'], x['hasShot']) for x in r['roi2']] == [('xoai', True), ('qua_dua', True)]),
    ('"Tí trèo cây" gives trèo pose', r['tiTreo']),
    ('fruit sizes scale realistically (mango < coconut < durian < jackfruit)', sz[0] < sz[1] < sz[2] < sz[3]),
]
bad = [n for n, v in ok if not v]
for n, v in ok: print('ok  ' if v else 'FAIL', n)
if err: print('ERR', err)
sys.exit(1 if bad else 0)
