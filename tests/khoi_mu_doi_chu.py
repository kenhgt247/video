"""Blocky mode: story hats move between heads as the narration says (timeline only, no frame renders).
Run: PYTHONIOENCODING=utf-8 python tests/khoi_mu_doi_chu.py   (needs playwright + Chromium)"""
from pathlib import Path
import json, sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
SCRIPT = """TÊN: Thử đổi mũ
THẾ GIỚI: khối
VAI: Boong = cậu bé áo xanh; Ông Nội = ông nội tóc bạc đội mũ len; Bé Na = em gái váy tím; Thằng Bự = thằng bạn áo sọc đỏ đội mũ lưỡi trai; Chú Tư = chú hàng xóm đội mũ phớt; Cô Lan = cô hàng xóm áo vàng
CẢNH: Vườn cây ăn trái, sáng | Boong, Ông Nội, Bé Na
KỂ: Ở xóm này ai đội nhầm mũ của người khác là làm y chang chủ nó. | Boong (cười)
KỂ: Hôm trước Bé Na đội nhầm mũ của Ông Nội, thế là ngủ gật luôn. | Bé Na (buồn ngủ)
KỂ: Boong nghĩ bụng chỉ cần lén tráo mũ của Ông Nội là xong. | Boong (vênh)
CẢNH: Sân bóng, sáng | Boong, Thằng Bự, Chú Tư
KỂ: Boong lén đổi mũ cho Thằng Bự ngay trước vạch xuất phát. | Boong (cười)
KỂ: Thằng Bự đội mũ lên cười, Boong mới tá hỏa: mình lấy nhầm chiếc mũ phớt của Chú Tư rồi! | Boong (ngạc nhiên)
CẢNH: Quán vỉa hè, sáng | Thằng Bự, Chú Tư, Cô Lan
KỂ: Chú Tư định giật chiếc mũ lại, nhưng vấp ngã làm chiếc mũ bay vút trúng đầu Cô Lan! | Cô Lan (ngạc nhiên)
KỂ: Thằng Bự vớ đại chiếc mũ len của Ông Nội dưới đất đội lên, rồi chạy biến. | Thằng Bự (sợ)
CẢNH: Ngõ xóm, chiều | Thằng Bự, Cô Lan, Boong, Bé Na
KỂ: Trời đổ mưa, tất cả những chiếc mũ đồng loạt tuột ra. | Boong (cười)
KỂ: Boong chống nạnh giảng đạo lý một tràng dài. | Boong (vênh)
Bé Na (cười): Anh Boong ơi, anh đang đội nhầm mũ của em kìa!
CẢNH: Vườn cây ăn trái, sáng | Boong, Ông Nội, Thằng Bự
KỂ: Sáng ra, ai cũng viết tên lên mũ cho khỏi đội nhầm. | Boong (cười)
"""
JS = """(s)=>{thuGia(s,{kieu:'khoi',khoi:true});const tl=TL_,H=28|512|1024;
 const hat=(ci,n,t)=>{const p=tl.canh[ci].P[n];let id=p.vai;for(const q of p.muT||[])if(q[0]<=t)id=q[1];return VAI[id].pk&H;};
 const c=tl.canh,mid=(ci,k)=>c[ci].t0+(c[ci].t1-c[ci].t0)*k;
 return {na0:hat(0,'Bé Na',mid(0,.5)),ong0:hat(0,'Ông Nội',mid(0,.5)),naEnd:hat(0,'Bé Na',c[0].t1-.05),ongEnd:hat(0,'Ông Nội',c[0].t1-.05),
  bu1:hat(1,'Thằng Bự',c[1].t1-.05),tu1:hat(1,'Chú Tư',c[1].t1-.05),lan2:hat(2,'Cô Lan',c[2].t1-.05),bu2:hat(2,'Thằng Bự',c[2].t1-.05),
  bay:(tl.bay||[]).map(b=>[b.id,b.ai]),rain:['Thằng Bự','Cô Lan'].map(n=>hat(3,n,mid(3,.55))),boong3:hat(3,'Boong',c[3].t1-.05),
  sang:[hat(4,'Ông Nội',c[4].t1-.05),hat(4,'Thằng Bự',c[4].t1-.05),hat(4,'Boong',c[4].t1-.05)]};}"""

with sync_playwright() as p:
    b = p.chromium.launch(args=['--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto((root / 'anime/phim.html').as_uri()); pg.evaluate('san()'); r = pg.evaluate(JS, SCRIPT); b.close()
print(json.dumps(r, ensure_ascii=False))
ok = [
    ('no page errors', not err),
    ('"Hôm trước Bé Na đội nhầm mũ của Ông Nội": she wears his knit hat, he is bareheaded', r['na0'] == 8 and r['ong0'] == 0),
    ('the flashback only lasts its line; "nghĩ bụng ... tráo mũ" changes nothing', r['naEnd'] == 0 and r['ongEnd'] == 8),
    ('"đổi mũ cho Thằng Bự" + next line "mũ phớt của Chú Tư": Bự wears the fedora, Chú Tư has none', r['bu1'] == 16 and r['tu1'] == 0),
    ('"chiếc mũ bay vút trúng đầu Cô Lan": the flying thing is the fedora and it lands on her', r['lan2'] == 16 and any(i.startswith('mu_bay_16') and a == 'Cô Lan' for i, a in r['bay'])),
    ('"vớ chiếc mũ len của Ông Nội đội lên": Bự wears the knit hat', r['bu2'] == 8),
    ('"tất cả những chiếc mũ đồng loạt tuột ra": everyone bareheaded', r['rain'] == [0, 0]),
    ('"anh đang đội nhầm mũ của em": Boong wears Bé Na\'s hat', r['boong3'] != 0),
    ('"Sáng ra": everyone back in their own hat', r['sang'] == [8, 4, 0]),
]
bad = [n for n, v in ok if not v]
for n, v in ok: print('ok  ' if v else 'FAIL', n)
print('ERR', err) if err else None
sys.exit(1 if bad else 0)
