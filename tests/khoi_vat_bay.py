"""Blocky mode (Thế giới khối): flying / falling things and props taken from the words. Timeline only, no frame renders.
Run: PYTHONIOENCODING=utf-8 python tests/khoi_vat_bay.py   (needs playwright + Chromium)"""
from pathlib import Path
import json, sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
SCRIPT = """TÊN: Thử cá bay
THẾ GIỚI: khối
VAI: Tôi = cậu bé áo đỏ; Chú Ba = chú có râu; Cô bán cá = cô bán cá đội nón lá; Bé Na = em gái; Mẹ = mẹ đeo tạp dề; Bố = bố có râu; Bà = bà tóc bạc; Bác Hai = bác trai có ria
CẢNH: Trong nhà, tối | Chú Ba, Tôi
KỂ: Một con cá mập lao qua cửa sổ, tát bốp vào mặt chú. | Chú Ba (sợ)
KỂ: Nói dối nhỏ thì cá cơm tát bốp. Nói dối to thì cá lóc tát bốp. | Chú Ba (ngạc nhiên)
CẢNH: Chợ quê, sáng | Cô bán cá, Tôi
KỂ: Con cá ươn trên mẹt bật dậy, tát bốp cô một cái. | Cô bán cá (ngạc nhiên)
Cô bán cá (cười): Thím Ba tát chồng cũng không đau bằng.
CẢNH: Sân nhà, chiều | Tôi, Mẹ
KỂ: Trời tối sầm. Cá rơi như mưa suốt ba ngày. | Tôi (sợ, ôm đầu)
KỂ: Tôi nhắm mắt chờ. Một giây. | Tôi (sợ)
CẢNH: Bến sông, tối | Tôi, Bé Na
KỂ: Đêm nào bé Na cũng cầm đèn ra bến đợi. | Bé Na (buồn)
Bé Na (buồn): Anh ơi, mai bố có về không?
CẢNH: Sân nhà, sáng | Tôi, Bé Na
KỂ: Sáng nay, Bé Na hắt xì một cái. | Tôi (cười)
KỂ: Bé Na ném chiếc dép trúng bốp đầu tôi. | Tôi (sợ)
KỂ: Ai trêu em sẽ bị dép bay vào mặt. | Tôi (sợ)
KỂ: Một con mèo lao tới, tát bốp vào mặt tôi. | Tôi (sợ)
KỂ: Một quả thanh long từ trên trời rơi xuống, trúng bốp đầu tôi. | Tôi (sợ)
KỂ: Tôi ăn một cái tát bốp vào mặt. | Tôi (sợ)
CẢNH: Trong nhà, tối | Bác Hai, Tôi
Bác Hai (cười): Bác bỏ rượu từ năm ngoái rồi.
KỂ: Cả nhà nhìn chai rượu trên tay bác. | Tôi (ngạc nhiên)
KỂ: Một con cá lóc lao tới, tát bốp vào mặt bác. | Tôi (sợ)
CẢNH: Sân nhà, tối | Bà, Tôi
KỂ: Nhưng có một người chưa bao giờ bị dép bay trúng. Là bà. | Tôi (buồn)
KỂ: Dép cũng không hề đập trúng ai. | Tôi (buồn)
KỂ: Một chiếc dép bay vút qua sân. | Tôi (buồn)
KỂ: Bữa nào bà cũng bê nồi cơm ra, xới hết cho tôi. | Tôi (buồn)
CẢNH: Làng quê, sáng | Mẹ, Bố, Tôi
KỂ: Mẹ tôi đánh rơi cả nồi canh. | Mẹ (ngạc nhiên)
KỂ: Cả làng im lặng nhìn chai rượu trên tay bố. | Tôi (ngạc nhiên)
KỂ: Lần này là một con cá voi rơi từ trên trời xuống, tát bốp. | Bố (sợ)
"""
JS = """(s)=>{thuGia(s,{kieu:'khoi',khoi:true});const tl=TL_;const held=(n,t)=>{for(const c of tl.canh){const p=c.P[n];if(p&&p.cho&&t>=c.t0&&t<c.t1){const v=dien_(p,t).vat;const x=v&&v(t);return x&&x.id;}}return null;};
 const e=k=>tl.bay.filter(b=>b.k===k).map(b=>({id:b.id,ai:b.ai,tu:b.tu,t:b.t,t1:b.t1}));const mat=(n,x)=>tl.canh.some(c=>c.P[n]&&c.P[n].mat.some(m=>m[1]===x));
 const tuot=tl.bay.find(b=>b.k==='tuot'),voi=tl.bay.find(b=>b.k==='de'),na=tl.canh.find(c=>c.P['Bé Na']);
 return {bay:e('bay'),mua:e('mua'),de:e('de'),tuot:tuot&&{id:tuot.id,ai:tuot.ai,before:held('Mẹ',tuot.t-.2),after:held('Mẹ',tuot.t+.3)},vb:tl.shots.filter(s=>s.vb).length,
  den:na&&held('Bé Na',na.t1-.3),nem:(()=>{const e=tl.bay.find(b=>b.nem);if(!e)return null;const c=tl.canh[e.ci],i=tl.shots.findIndex(s=>s.vb===e);return [e.nem,e.ai,c.P['Bé Na'].ev.some(v=>(v.cu||[]).includes('ném')),i>0&&tl.shots[i-1].ai[0],tl.bay.filter(b=>b.ci===e.ci&&b.id==='dep_bay').length];})(),lo:(tl.lo||[]).map(e=>[e.ai,e.id,tl.shots.some(s=>s.lv===e&&s.ai[0]===e.ai)]),tu:[tl.bay.some(b=>b.id==='meo'&&b.ai==='Tôi'),docKB(s,{kieu:'khoi',khoi:true}).thieu.map(x=>x.ten),docKB('THẾ GIỚI: khối\\nVAI: Ông = ông nội tóc bạc; Tôi = cậu bé\\nCẢNH: Sân nhà, tối | Ông, Tôi\\nKỂ: Vậy mà không một quả dừa nào rơi trúng ông. | Tôi (ngạc nhiên)',{kieu:'khoi',khoi:true}).thieu.length],hat:(()=>{const c=tl.canh.filter(c=>c.P['Bé Na']).pop();return c&&['Bé Na','Tôi'].map(n=>c.P[n].ev.some(e=>(e.cu||[]).includes('hắt hơi')));})(),bac:(()=>{const c=tl.canh.find(c=>c.P['Bác Hai']);return c&&[held('Bác Hai',c.t0+.4),(tl.bay.find(b=>b.ci===tl.canh.indexOf(c))||{}).ai];})(),noi:(()=>{const c=tl.canh.find(c=>c.P['Bà']);return c&&[held('Bà',c.t1-.3),held('Tôi',c.t1-.3),tl.bay.filter(b=>b.ci===tl.canh.indexOf(c)).length,c.P['Tôi'].ev.some(e=>/bay|nhảy/.test((e.cu||[]).join()))];})(),chai:voi&&held('Bố',voi.t-.5),me:held('Cô bán cá',tl.canh[1].t0+.5),nham:mat('Tôi','nham'),dau:mat('Chú Ba','dau')||mat('Chú Ba','dau2'),chong:mat('Bố','chong')};}"""

with sync_playwright() as p:
    b = p.chromium.launch(args=['--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto((root / 'anime/phim.html').as_uri()); pg.evaluate('san()'); r = pg.evaluate(JS, SCRIPT); b.close()
print(json.dumps(r, ensure_ascii=False))
bay = r['bay']; ids = [x['id'] for x in bay]
ok = [
    ('no page errors', not err),
    ('shark, anchovy, snakehead, rotten fish fly in (in that order)', ids[:4] == ['ca_map', 'ca_com', 'ca_loc', 'ca_uon']),
    ('shark comes through the window', bay[0]['tu'] == 'cuaso'),
    ('the fish on the tray jumps up at the seller', bay[3]['tu'] == 'duoi' and bay[3]['ai'] == 'Cô bán cá'),
    ('the role name "Cô bán cá" and a person slapping a person are not flying fish', len([b for b in bay if b['ai'] not in ('Bác Hai',) and b['tu'] != 'nem' and b['id'] != 'meo']) == 4),
    ('fish rain lasts the line', len(r['mua']) == 1 and r['mua'][0]['t1'] - r['mua'][0]['t'] > 1),
    ('whale falls and squashes Bố', len(r['de']) == 1 and r['de'][0]['ai'] == 'Bố' and r['chong']),
    ('every hit gets its impact shot', r['vb'] == 8),
    ('pot in hand, then dropped', r['tuot'] and r['tuot']['before'] == 'noi_canh' and not r['tuot']['after']),
    ('lantern stays in Bé Na\'s hand to the end of the scene', r['den'] == 'den_long'),
    ('bottle in Bố\'s hand', r['chai'] == 'chai'),
    ('fish seller holds her tray', r['me'] == 'me_ca'),
    ('eyes shut, hit face', r['nham'] and r['dau']),
    ('"chưa bao giờ bị dép bay trúng" / "không hề đập trúng": nothing flies', r['noi'] and r['noi'][2] == 0),
    ('"một chiếc dép bay vút qua sân": the slipper flies, Tôi stays on the ground', r['noi'] and r['noi'][3] is False),
    ('"chai rượu trên tay bác": Bác Hai holds it from the start of the scene', r['bac'] and r['bac'][0] == 'chai'),
    ('"tát bốp vào mặt bác": "bác" is Bác Hai', r['bac'] and r['bac'][1] == 'Bác Hai'),
    ('"Bé Na hắt xì" in a line about Tôi: Bé Na sneezes, Tôi does not', r['hat'] == [True, False]),
    ('"Bé Na ném chiếc dép trúng đầu tôi": Bé Na winds up and throws, a beat on her, then the hit on Tôi', r['nem'] and r['nem'][:4] == ['Bé Na', 'Tôi', True, 'Bé Na']),
    ('"bị dép bay vào mặt" with no throw is only a threat', r['nem'] and r['nem'][4] == 1),
    ('"chai rượu trên tay bác" cuts to Bác Hai holding it', ['Bác Hai', 'chai', True] in r['lo']),
    ('"một con mèo lao tới, tát bốp": anything in the catalog can fly', r['tu'][0]),
    ('"quả thanh long" (not in the catalog) goes to the auto-draw list; "một cái tát" is not a thing', r['tu'][1] == ['quả thanh long']),
    ('"không" stays a negation when a cast member is called "Ông" (no "quả dừa" to draw)', r['tu'][2] == 0),
    ('"bà bê nồi cơm, xới cho tôi": the pot goes to Bà, not Tôi', r['noi'] and r['noi'][0] == 'noi_' and r['noi'][1] != 'noi_'),
]
bad = [n for n, v in ok if not v]
for n, v in ok: print('ok  ' if v else 'FAIL', n)
print('ERR', err) if err else None
sys.exit(1 if bad else 0)
