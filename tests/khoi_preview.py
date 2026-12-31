"""Still images of the blocky toy characters (Thế giới khối), no TTS or network.
Run: python tests/khoi_preview.py [out_dir]   (default: out/khoi_preview)
Writes: dan_vai.png (6 roles), bieu_cam.png (hero expressions), canh_1..N.png (in-scene frames).
Requires playwright + Chromium; optionally set CHROMIUM_PATH.
"""
from pathlib import Path
import base64, os, sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
args = [a for a in sys.argv[1:] if not a.startswith('--')]; ONLY = next((a[7:] for a in sys.argv[1:] if a.startswith('--only=')), '')  # --only=canh|dan_vai|bieu_cam
out = Path(args[0] if args else root / 'out/khoi_preview'); out.mkdir(parents=True, exist_ok=True)
ROLES = ['khoi_toi', 'khoi_em_gai', 'khoi_ban_than', 'khoi_me', 'khoi_ke_xau', 'khoi_ong_chu']
SCRIPT = """TÊN: Thử nhân vật khối
NHẠC: tat
VAI: Tôi = tôi khối; Em = em gái khối; Tuấn = bạn thân khối; Mẹ = mẹ khối; Trùm = kẻ xấu khối; Sếp = ông chủ khối
CẢNH: phố boong | Tôi, Em, Tuấn
Tôi (cười): Hôm nay tôi có siêu năng lực.
Em (ngạc nhiên): Anh nói thật hả?
Tuấn (cười): Cho tớ xem với!
CẢNH: phòng thí nghiệm boong | Mẹ, Trùm, Sếp
Mẹ (giận): Con lại bày trò gì nữa đây?
Trùm (lạnh lùng): Tao biết bí mật của mày.
Sếp (ngạc nhiên): Cái gì cơ?
"""
# Portrait / close-up of one role on a plain gradient, same lighting as the library card (anhVai).
JS_PORTRAIT = """([id,e,close,w,h])=>{moCanh('cong_vien');const g=G0,k=VAI[id];g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
 const G=g.createLinearGradient(0,0,0,H);G.addColorStop(0,'#bfe0f4');G.addColorStop(1,'#f6e8cc');g.fillStyle=G;g.fillRect(0,0,W,H);
 const d=dien(b=>({...dung(b,1),x:0,y:0,z:2.2,yaw:Math.PI-.18,dau:[.02,0,.03],ikT:[-.24,.02,.12,-.9,-.4,-.1],ikP:[.24,.02,.12,.9,-.4,-.1],sc:k.sc||1}),1);
 const s=k.sc||1,cam=close?{x:0,y:1.52*s,z:.55,f:2600,hor:960}:{x:0,y:1.0,z:-1.2,f:1950,hor:1010},N=KN.N;N.anh(N.tS,aoCua(id));const B=BUOI.nhaSang;
 g.drawImage(N.ve(cam,d,matVai(id,e,{nx:.1,m:e==='noi'?.8:undefined}),{vien:6,khongBaLo:1,vai:k,L:[-.38,.6,-.62],MS:B.MS,MB:B.MB,RIM:B.RIM,RD:[.75,.5,.45]}),0,0);
 const c=cvs(w,h),q=c.getContext('2d');q.drawImage(C,0,0,W,H,0,0,w,h);q.font='800 34px T';q.textAlign='center';q.lineWidth=8;q.strokeStyle='#fff';q.fillStyle='#1d1a24';
 const t=close?e:k.ten;q.strokeText(t,w/2,h-28);q.fillText(t,w/2,h-28);return c.toDataURL('image/png');}"""

def save(name, data_url):
    (out / name).write_bytes(base64.b64decode(data_url.split(',')[1])); print('wrote', out / name, flush=True)

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,
        args=['--no-sandbox', '--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 1080, 'height': 1920}); page.set_default_timeout(0)
    errors = []; page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((root / 'anime/phim.html').as_uri()); page.evaluate('san()')
    # Load the engine once (creates KN) through a short parse + timeline.
    info = page.evaluate("""s=>{const kb=docKB(s);const tl=dungKB(kb,kb.loi.map(()=>2.2));
      ENV_=Array.from({length:Math.ceil(tl.T*60)+60},(_,i)=>Math.abs(Math.sin(i*.21))*.8);
      return {vai:kb.vai,bao:kb.bao,thieu:kb.thieu,shots:tl.shots.map(s=>[s.t0,s.t1,s.k,(s.ai||[]).join(',')])};}""", SCRIPT)
    print(info, flush=True)
    assert all(v.startswith('khoi_') for v in info['vai'].values()), info['vai']
    frames = [(a + b) / 2 for a, b, k, _ in info['shots']]
    for i, t in enumerate(frames if ONLY in ('', 'canh') else []):
        save(f'canh_{i + 1}.png', page.evaluate("t=>veKB(t).toDataURL('image/png')", t))
    # Contact sheets: 6 roles, then hero expressions.
    if ONLY in ('', 'dan_vai'):
     tiles = [page.evaluate(JS_PORTRAIT, [r, 'cuoi', False, 540, 960]) for r in ROLES]
     save('dan_vai.png', page.evaluate("""async L=>{const c=cvs(1620,1920),g=c.getContext('2d');
      for(let i=0;i<L.length;i++){const im=new Image();im.src=L[i];await im.decode();g.drawImage(im,(i%3)*540,Math.floor(i/3)*960);}return c.toDataURL('image/png');}""", tiles))
    EX = ['n', 'cuoi', 'noi', 'ngac', 'gian', 'buon', 'khoc', 'vua']
    if ONLY in ('', 'bieu_cam'):
     tiles = [page.evaluate(JS_PORTRAIT, ['khoi_toi', e, True, 480, 480]) for e in EX]
     tiles += [page.evaluate(JS_PORTRAIT, [r, 'n', True, 480, 480]) for r in ROLES[1:]]
     save('bieu_cam.png', page.evaluate("""async L=>{const c=cvs(1920,480*Math.ceil(L.length/4)),g=c.getContext('2d');g.fillStyle='#f6f1e6';g.fillRect(0,0,c.width,c.height);
      for(let i=0;i<L.length;i++){const im=new Image();im.src=L[i];await im.decode();g.drawImage(im,(i%4)*480,Math.floor(i/4)*480);}return c.toDataURL('image/png');}""", tiles))
    assert not errors, errors
    browser.close()
print('PASS: khoi roles parsed and rendered.', flush=True)
