"""Kịch bản chữ -> phim anime vẽ bằng code.
python anime/lam_phim.py job.json out              làm trọn trên một máy
python anime/lam_phim.py --giong job.json tam      đọc lời, tính giờ -> tam/du_lieu.json, tieng.m4a, bia_doc.jpg, viec.json
python anime/lam_phim.py --phan tam k              dựng khúc hình thứ k -> tam/hinh_kkk.mp4
python anime/lam_phim.py --ghep tam out            ghép hình + tiếng -> out/<tên>.mp4, info.json
FAKE_TTS=1: thử nhanh không cần giọng.
job['khung'] = 'ngang' dựng khung ngang 1920x1080, bỏ trống là khung dọc 1080x1920."""
import base64, glob, json, os, re, subprocess, sys, threading, time, traceback, unicodedata
import numpy as np
O = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(O, '..', 'ke_chuyen'))
from playwright.sync_api import sync_playwright
FF = os.environ.get('FFMPEG', 'ffmpeg'); FPS = 24; KHUC = float(os.environ.get('GIAY_KHUC', '6'))
log = lambda *a: print(*a, flush=True)
def mo(p, khung=None):
    a = ['--ignore-gpu-blocklist', '--allow-file-access-from-files', '--force-color-profile=srgb']; mt = dict(os.environ); mesa = glob.glob('/usr/share/vulkan/icd.d/lvp_icd*.json')
    if os.environ.get('BO_VE') == 'egl': a += ['--use-angle=gl-egl', '--disable-accelerated-2d-canvas']; mt['LIBGL_ALWAYS_SOFTWARE'] = '1'
    elif mesa: a += ['--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface', '--disable-accelerated-2d-canvas']; mt.update(VK_ICD_FILENAMES=mesa[0], VK_DRIVER_FILES=mesa[0])   # Mesa vẽ nhanh hơn SwiftShader 20 đến 50 lần
    else: a += ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
    try: b = p.chromium.launch(args=a, env=mt)
    except Exception: b = p.chromium.launch(args=a, env=mt, channel='chrome')
    pg = b.new_page(); pg.set_default_timeout(0); loi = []
    if khung == 'ngang': pg.add_init_script("window.KHUNG_HINH='ngang'")
    pg.on('pageerror', lambda e: loi.append(str(e))); pg.goto(f'file://{O}/phim.html'); pg.evaluate('san()'); return b, pg, loi
DOC = "([s,o])=>{window.kb=docKB(s,o);return{ten:kb.ten,kieu:kb.kieu,nhac:kb.nhac,loi:kb.loi,bao:kb.bao,bai:kb.bai,canh:kb.canh.length}}"
def tuy(job): return {'kieu': job.get('che', ''), 'khoi': job.get('che') == 'khoi', 'giongKe': job.get('giong_ke') or None}
def nhanh(x, k, sr): return np.frombuffer(subprocess.run([FF, '-v', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', f'atempo={k}', '-f', 'f32le', '-'], input=x.astype(np.float32).tobytes(), capture_output=True).stdout, np.float32).copy()
def giong(job, tam):
    import dung_phim as D
    t0 = time.time(); os.makedirs(tam, exist_ok=True)
    with sync_playwright() as p:
        b, pg, loi = mo(p, job.get('khung')); kb = pg.evaluate(DOC, [job['script'], tuy(job)]); log('Phim:', kb['ten'], len(kb['loi']), 'câu. Lưu ý:', kb['bao'], loi)
        if not kb['loi']: raise RuntimeError('Kịch bản chưa có câu nào để đọc. Hãy xem kịch bản mẫu.')
        G, kt = D.doc_giong(kb['loi'], tam)
        if kb['kieu'] == 'ke': G = [nhanh(x, 1.08, D.SR) for x in G]
        dai = [round(len(x) / D.SR, 3) for x in G]; tl = pg.evaluate("d=>{const t=dungKB(kb,d);return{T:t.T,noi:t.noi,am:t.am,shots:t.shots.map(s=>({t0:s.t0,t1:s.t1,co:s.co})),canh:t.canh.map(c=>({t0:c.t0,t1:c.t1,amb:c.amb}))}}", dai)
        w, env = D.tron_tieng(tl, G, job.get('nhac') or kb['nhac'], float(job.get('nhac_vol', 50)), tam)
        subprocess.run([FF, '-v', 'error', '-y', '-i', w, '-af', 'loudnorm=I=-15:TP=-1.5', '-ar', '44100', '-c:a', 'aac', '-b:a', '160k', f'{tam}/tieng.m4a'], check=True)
        N = int(round(tl['T'] * FPS)); n = max(1, min(20, -(-N // int(KHUC * FPS)))); moc = [N * i // n for i in range(n + 1)]
        json.dump({'job': job, 'dai': dai, 'env': env, 'moc': moc, 'T': tl['T'], 'kb': {k: kb[k] for k in ('ten', 'kieu', 'bao', 'bai')}, 't0': t0,
                   'doc_chua_ro': [k['cau'] for k in kt if k['diem'] < .8][:20], 'cau_mat_tieng': [k['cau'] for k in kt if k.get('mat_tieng')][:20], 'chua_kiem_giong': any(k.get('chua_kiem') for k in kt)}, open(f'{tam}/du_lieu.json', 'w', encoding='utf-8'), ensure_ascii=False)
        json.dump(list(range(n)), open(f'{tam}/viec.json', 'w')); open(f'{tam}/bia_doc.jpg', 'wb').write(base64.b64decode(pg.evaluate("()=>biaKB().toDataURL('image/jpeg',.92)").split(',')[1])); b.close(); assert not loi, loi
    log(f"Tiếng xong sau {time.time() - t0:.0f}s, phim {tl['T']:.1f}s, chia {n} khúc"); return n
def canh_treo():
    # trình duyệt đôi khi đứng im mãi: quá lâu không ra hình mới thì tự thoát để máy vẽ lại khúc này
    m = [time.time(), 150]
    def f():
        while True:
            time.sleep(3)
            if time.time() - m[0] > m[1]: log(f'Bị treo {m[1]} giây, bỏ lượt này'); os._exit(3)
    threading.Thread(target=f, daemon=True).start(); return m
def phan(tam, k):
    nhip = canh_treo()
    d = json.load(open(f'{tam}/du_lieu.json', encoding='utf-8')); a, c = d['moc'][k], d['moc'][k + 1]; ra = f'{tam}/hinh_{k:03d}.mp4'; t0 = time.time()
    with sync_playwright() as p:
        b, pg, loi = mo(p, d['job'].get('khung')); pg.evaluate(DOC, [d['job']['script'], tuy(d['job'])]); pg.evaluate('([d,e])=>{dungKB(kb,d);ENV_=e}', [d['dai'], d['env']])
        f = subprocess.Popen([FF, '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', str(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-crf', os.environ.get('CRF', '17'), '-preset', os.environ.get('PRESET', 'medium'), ra + '.t.mp4'], stdin=subprocess.PIPE)
        for i in range(a, c):
            f.stdin.write(base64.b64decode(pg.evaluate("t=>veKB(t).toDataURL('image/jpeg',.97)", i / FPS).split(',')[1])); nhip[:] = [time.time(), 45]
            if (i - a) % 24 == 0: log(f'khúc {k}: {i - a}/{c - a} ({time.time() - t0:.0f}s)')
        nhip[:] = [time.time(), 150]; f.stdin.close(); assert f.wait() == 0 and not loi, loi
    os.rename(ra + '.t.mp4', ra)
def ghep(tam, out):
    d = json.load(open(f'{tam}/du_lieu.json', encoding='utf-8')); os.makedirs(out, exist_ok=True); n = len(d['moc']) - 1; thieu = [k for k in range(n) if not os.path.exists(f'{tam}/hinh_{k:03d}.mp4')]
    if thieu: raise RuntimeError(f'Thiếu {len(thieu)} khúc hình, hãy bấm dựng lại.')
    ten = re.sub(r'[^a-z0-9]+', '_', unicodedata.normalize('NFD', d['kb']['ten'].lower().replace('đ', 'd')).encode('ascii', 'ignore').decode()).strip('_')[:50] or 'phim'
    open(f'{tam}/ds.txt', 'w').write(''.join(f"file 'hinh_{k:03d}.mp4'\n" for k in range(n))); subprocess.run([FF, '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{tam}/ds.txt', '-i', f'{tam}/tieng.m4a', '-map', '0:v', '-map', '1:a', '-c', 'copy', '-shortest', '-movflags', '+faststart', f'{out}/{ten}.mp4'], check=True)
    os.replace(f'{tam}/bia_doc.jpg', f'{out}/bia_doc.jpg')
    return {'ok': True, 'loai': 'anime', 'che': d['job'].get('che', ''), 'kieu': d['kb']['kieu'], 'title': d['kb']['ten'], 'seconds': round(d['T'], 1), 'file': ten + '.mp4', 'co_doc': True, 'khung': 'ngang' if d['job'].get('khung') == 'ngang' else 'doc', 'canh_bao': d['kb']['bao'][:30], 'bai': d['kb']['bai'][:3000], 'doc_chua_ro': d['doc_chua_ro'], 'cau_mat_tieng': d['cau_mat_tieng'], 'chua_kiem_giong': d['chua_kiem_giong'], 'phut_dung': round((time.time() - d['t0']) / 60, 1), 'script': d['job']['script']}
XEM = '''([s,o,b])=>{const kb=docKB(s,o);if(!kb.loi.length)return null;dungKB(kb,kb.loi.map(l=>Math.max(.7,l.loi.split(/\\s+/).length/(kb.kieu==='ke'?4.6:4.2))));ENV_=[.5];
 const S=TL_.shots.filter(s=>s.t1-s.t0>.7).slice(0,60),V=kb.tuVe.slice(0,12),n=S.length+V.length,cot=NGANG?4:6,w=NGANG?640:360,h=NGANG?360:640,a=cvs(cot*w,Math.ceil(n/cot)*h),g=a.getContext('2d');window.XT={S,V,cot,w,h,a,g};return{n:S.length,ve:V.map(v=>v.id),cot,tong:n,ten:kb.ten};}'''
XEM1 = '''i=>{const{S,V,cot,w,h,g}=XT,x=i%cot*w,y=(i/cot|0)*h;if(i<S.length){const s=S[i];g.drawImage(veKB(s.t0+(s.t1-s.t0)*.6),x,y,w,h);}else{const v=V[i-S.length];if(v.loai==='nguoi'){const q=Math.round(h*9/16);g.fillStyle='#e6eef4';g.fillRect(x,y,w,h);g.drawImage(anhVai(v.id,q,h),x+(w-q)/2,y,q,h);}else if(v.loai==='do'){g.fillStyle='#efe3ce';g.fillRect(x,y,w,h);g.drawImage(anhVat(v.id,360),x,y+(h-w)/2,w,w);}else{xemCanh(v.id,undefined,1,0);g.drawImage(C,0,NGANG?430:0,W,KH,x,y,w,h);}}}'''
def xem(job, out):
    nhip = canh_treo(); os.makedirs(out, exist_ok=True); t0 = time.time()
    with sync_playwright() as p:
        b, pg, loi = mo(p, job.get('khung')); k = pg.evaluate(XEM, [job['script'], tuy(job), 0])
        if not k: return ghi(out, {'ok': False, 'error': 'Kịch bản chưa có câu nào để đọc.'})
        for i in range(k['tong']): pg.evaluate(XEM1, i); nhip[:] = [time.time(), 60]
        open(f'{out}/xem.jpg', 'wb').write(base64.b64decode(pg.evaluate("()=>XT.a.toDataURL('image/jpeg',.84)").split(',')[1])); assert not loi, loi
    ghi(out, {'ok': True, **k}); log(f"Vẽ thử {k['tong']} hình: {time.time() - t0:.0f}s")
def ghi(out, info): os.makedirs(out, exist_ok=True); json.dump(info, open(f'{out}/info.json', 'w', encoding='utf-8'), ensure_ascii=False)
def loi_(e): traceback.print_exc(); return {'ok': False, 'loai': 'anime', 'error': ('' if isinstance(e, RuntimeError) else 'Máy dựng gặp lỗi, hãy gửi dòng này cho Claude: ') + str(e)[:400]}
if __name__ == '__main__':
    A = sys.argv[1:]
    if A[0] == '--xem': xem(json.load(open(A[1], encoding='utf-8')), A[2]); sys.exit()
    if A[0] == '--phan': phan(A[1], int(A[2])); sys.exit()
    try:
        if A[0] == '--giong': giong(json.load(open(A[1], encoding='utf-8')), A[2]); sys.exit()
        if A[0] == '--ghep': ghi(A[2], ghep(A[1], A[2])); sys.exit()
        job = json.load(open(A[0], encoding='utf-8')) if A[0].endswith('.json') else {'script': open(A[0], encoding='utf-8').read(), 'che': A[2] if len(A) > 2 else ''}; out = A[1]; tam = f'{out}/_tam'
        for k in range(giong(job, tam)): phan(tam, k)
        ghi(out, ghep(tam, out))
    except Exception as e:
        ghi(A[2] if A[0].startswith('--') else A[1], loi_(e)); sys.exit(1)
