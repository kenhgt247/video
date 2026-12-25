"""Vẽ bảng xem kho nhân vật.  python tong_tai/bang.py <thư mục ra>"""
import base64, os, sys
from playwright.sync_api import sync_playwright
O = os.path.dirname(os.path.abspath(__file__)); out = sys.argv[1]
JS = """async k=>{await document.fonts.load('900 40px T','Ắ');const c=document.getElementById('c'),g=c.getContext('2d');
const chu=(s,x,y,z,f,w=900)=>{g.font=w+' '+z+'px T';g.textAlign='center';g.textBaseline='middle';g.fillStyle=f;g.fillText(s,x,y)};
if(k<4){const [t,L]=KHO[k];c.width=1500;c.height=1980;g.fillStyle='#f3ead9';g.fillRect(0,0,1500,1980);g.fillStyle='#17130f';g.fillRect(0,0,1500,120);chu(t,750,62,58,'#ffd93b');
L.forEach(([ma,ten,,e],i)=>{const x=250+i%3*500,y=120+(i/3|0)*620;g.fillStyle=['#dfeaf2','#f7e3d3','#e3efdc'][(i+(i/3|0))%3];g.beginPath();g.roundRect(x-235,y+15,470,590,28);g.fill();const cao=['vua','phuong','mu_tru','non','bui_nam','dai_nam','mu_quan','co_nu'].includes(AI[ma].toc);nguoi(g,ma,{x:x,y:y+520,s:cao?.9:1,e,t:1,tayP:AI[ma].gay?[.5,.1]:[.3,.15],tayT:[.3,.15]});g.setTransform(1,0,0,1,0,0);chu(ten,x,y+566,34,'#17130f',800)});}
else{const E=[['lanh','Lạnh lùng'],['vua','Vênh váo'],['gian','Tức giận'],['soc','Sốc'],['khoc','Khóc'],['cuoi','Cười'],['ngo','Ngơ ngác'],['thuong','Ái ngại'],['yeu','Xao xuyến']];c.width=1500;c.height=1980;g.fillStyle='#f3ead9';g.fillRect(0,0,1500,1980);g.fillStyle='#17130f';g.fillRect(0,0,1500,120);chu('9 NÉT MẶT, VAI NÀO CŨNG DÙNG ĐƯỢC',750,62,52,'#ffd93b');
E.forEach(([e,ten],i)=>{const x=250+i%3*500,y=120+(i/3|0)*620;g.fillStyle='#e7eef3';g.beginPath();g.roundRect(x-235,y+15,470,590,28);g.fill();g.save();g.beginPath();g.rect(x-235,y+15,470,520);g.clip();nguoi(g,'tong_tai',{x:x-112,y:y+590,s:.86,e,t:1});nguoi(g,'nu_ngheo',{x:x+118,y:y+640,s:.86,e,t:1,lat:1});g.restore();chu(ten,x,y+570,36,'#17130f',800)});}
return c.toDataURL('image/jpeg',.9)}"""
with sync_playwright() as p:
    a = ['--allow-file-access-from-files']
    try: b = p.chromium.launch(args=a)
    except Exception: b = p.chromium.launch(args=a, channel='chrome')
    pg = b.new_page(); pg.on('pageerror', lambda e: print('LỖI', e)); pg.goto('file://' + O + '/phim.html')
    for k in range(5): open(f'{out}/bang{k}.jpg', 'wb').write(base64.b64decode(pg.evaluate(JS, k).split(',')[1]))
