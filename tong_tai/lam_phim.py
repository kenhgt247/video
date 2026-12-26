"""Kịch bản chữ -> phim kịch tính.
python tong_tai/lam_phim.py job.json out          máy dựng trên GitHub (job: script, nhac, nhac_vol, khung)
python tong_tai/lam_phim.py kich_ban.txt out loi  chỉ ghi lời thoại ra tong_tai/giong_<tên>/loi.json
python tong_tai/lam_phim.py kich_ban.txt out [xem|ca|doc|ngang]   dùng giọng đã có trong tong_tai/giong_<tên>"""
import base64, io, json, os, re, subprocess, sys, time, unicodedata
import numpy as np
O = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(O, '..', 'ke_chuyen'))
import dung_phim as D
from playwright.sync_api import sync_playwright
FF = D.FF; FPS = 30
def mo(p, script):
    a = ['--allow-file-access-from-files', '--force-color-profile=srgb']
    try: b = p.chromium.launch(args=a)
    except Exception: b = p.chromium.launch(args=a, channel='chrome')
    pg = b.new_page(); loi = []; pg.on('pageerror', lambda e: loi.append(str(e))); pg.goto(f'file://{O}/may.html')
    try: pg.evaluate('d=>themNoi(d)', json.load(open(os.path.join(O, '..', 'ke_chuyen', 'nen', '_them.json'), encoding='utf-8')))   # hình nền tự tải lên
    except FileNotFoundError: pass
    kb = pg.evaluate('s=>{window.kb=doc(s);return {ten:kb.ten,kieu:kb.kieu,nhac:kb.nhac,loi:kb.loi,bao:kb.bao,bai:kb.bai,canh:kb.canh.length}}', script); return b, pg, loi, kb
anh = lambda pg, js, *a: base64.b64decode(pg.evaluate(js, *a).split(',')[1])
def phan(tam, n, a, b):  # một tiến trình dựng một khúc hình
    d = json.load(open(f'{tam}/du_lieu.json', encoding='utf-8')); ng = int(n == 'ngang'); ra = f'{tam}/{n}_{a:06d}.mp4'
    with sync_playwright() as p:
        br, pg, loi, _ = mo(p, d['script']); pg.evaluate('async ([d,e])=>{dung(kb,d);ENV=e;await nap(kb)}', [d['dai'], d['env']]); pg.evaluate('n=>{C.width=n?1920:1080;C.height=n?1080:1920}', ng)
        f = subprocess.Popen([FF, '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', str(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-crf', '21', '-preset', 'veryfast', '-threads', '2', ra + '.t.mp4'], stdin=subprocess.PIPE)
        for i in range(a, b, 10):
            for u in pg.evaluate("([a,n,g])=>{const r=[];for(let i=a;i<n;i++){ve(i/30,g);r.push(C.toDataURL('image/jpeg',.92))}return r}", [i, min(b, i + 10), ng]): f.stdin.write(base64.b64decode(u.split(',')[1]))
        f.stdin.close(); assert f.wait() == 0 and not loi, loi
    os.rename(ra + '.t.mp4', ra)
def nhanh(x, k):  # kể liền mạch: đọc nhanh hơn một chút, giữ nguyên cao độ
    y = subprocess.run([FF, '-v', 'error', '-f', 'f32le', '-ar', str(D.SR), '-ac', '1', '-i', '-', '-af', f'atempo={k}', '-f', 'f32le', '-'], input=x.astype(np.float32).tobytes(), capture_output=True).stdout; return np.frombuffer(y, np.float32).copy()
def lam(job, out, gd=None, che='ca'):
    t0 = time.time(); os.makedirs(out, exist_ok=True); tam = f'{out}/_tam'; os.makedirs(tam, exist_ok=True); kt = []
    with sync_playwright() as p:
        br, pg, loi, kb = mo(p, job['script']); D.log('Phim:', kb['ten'], len(kb['loi']), 'câu', 'Lưu ý:', kb['bao'], loi)
        if not kb['loi']: raise RuntimeError('Kịch bản chưa có câu thoại nào đúng dạng "Tên (nét mặt): lời". Hãy xem kịch bản mẫu.')
        if gd: giong = [D.doc_wav(f'{gd}/{i:02d}.wav') for i in range(len(kb['loi']))]
        else: giong, kt = D.doc_giong(kb['loi'], tam)
        if kb['kieu'] == 'ke': giong = [nhanh(x, 1.1) for x in giong]
        D.log(f'Giọng xong sau {time.time() - t0:.0f}s'); dai = [round(len(x) / D.SR, 3) for x in giong]; tl = pg.evaluate('d=>dung(kb,d)', dai)
        w, env = D.tron_tieng(tl, giong, job.get('nhac') or kb['nhac'], float(job.get('nhac_vol', 50)), tam); json.dump({'script': job['script'], 'dai': dai, 'env': env}, open(f'{tam}/du_lieu.json', 'w', encoding='utf-8'), ensure_ascii=False)
        ban = [n for n in ('doc', 'ngang') if che in ('ca', n)]; pg.evaluate('async()=>{await nap(kb)}')
        for n in ban: pg.evaluate('n=>{C.width=n?1920:1080;C.height=n?1080:1920}', int(n == 'ngang')); open(f'{out}/bia_{n}.jpg', 'wb').write(anh(pg, "n=>{bia(n);return C.toDataURL('image/jpeg',.92)}", int(n == 'ngang')))
        br.close(); assert not loi, loi
    N = int(tl['T'] * FPS); may = max(2, os.cpu_count() or 2); khuc = max(300, -(-N // (may * 2))); viec = [(n, a, min(N, a + khuc)) for n in ban for a in range(0, N, khuc)]; chay = []
    while viec or chay:
        while viec and len(chay) < may: n, a, b = viec.pop(0); chay.append(subprocess.Popen([sys.executable, os.path.abspath(__file__), '--phan', tam, n, str(a), str(b)]))
        time.sleep(1)
        for c in chay[:]:
            if c.poll() is not None: chay.remove(c); assert c.returncode == 0, 'Lỗi khi dựng hình'; D.log(f'  còn {len(viec) + len(chay)} khúc ({time.time() - t0:.0f}s)')
    ten = re.sub(r'[^a-z0-9]+', '_', unicodedata.normalize('NFD', kb['ten'].lower().replace('đ', 'd')).encode('ascii', 'ignore').decode()).strip('_')[:50] or 'phim'; tep = {}
    aac = f'{tam}/tieng.m4a'; subprocess.run([FF, '-v', 'error', '-y', '-i', w, '-af', 'loudnorm=I=-15:TP=-1.5', '-ar', '44100', '-c:a', 'aac', '-b:a', '160k', aac], check=True)
    for n in ban:
        ds = sorted(f for f in os.listdir(tam) if f.startswith(n + '_') and f.endswith('.mp4') and not f.endswith('.t.mp4')); open(f'{tam}/{n}.txt', 'w').write(''.join(f"file '{f}'\n" for f in ds)); tep[n] = ten + ('_ngang_16x9' if n == 'ngang' else '') + '.mp4'
        subprocess.run([FF, '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{tam}/{n}.txt', '-i', aac, '-map', '0:v', '-map', '1:a', '-c', 'copy', '-shortest', '-movflags', '+faststart', f'{out}/{tep[n]}'], check=True)
    return {'ok': True, 'loai': 'kich_tinh', 'kieu': kb['kieu'], 'title': kb['ten'], 'seconds': round(tl['T'], 1), 'file': tep.get('doc') or tep.get('ngang'), 'file_ngang': tep.get('ngang', ''), 'co_doc': 'doc' in tep, 'canh_bao': kb['bao'], 'bai': kb['bai'][:3000], 'doc_chua_ro': [k['cau'] for k in kt if k['diem'] < .8][:20], 'cau_mat_tieng': [k['cau'] for k in kt if k.get('mat_tieng')][:20], 'chua_kiem_giong': any(k.get('chua_kiem') for k in kt), 'phut_dung': round((time.time() - t0) / 60, 1), 'script': job['script']}
if __name__ == '__main__':
    if sys.argv[1] == '--phan': phan(sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5])); sys.exit()
    f, out = sys.argv[1:3]; che = sys.argv[3] if len(sys.argv) > 3 else 'ca'; os.makedirs(out, exist_ok=True)
    if f.endswith('.json'):
        job = json.load(open(f, encoding='utf-8'))
        try: info = lam(job, out, che={'doc': 'doc', 'ngang': 'ngang'}.get(job.get('khung'), 'ca'))
        except Exception as e:
            import traceback; traceback.print_exc(); info = {'ok': False, 'loai': 'kich_tinh', 'error': ('' if isinstance(e, RuntimeError) else 'Máy dựng gặp lỗi, hãy gửi dòng này cho Claude: ') + str(e)[:400]}
        json.dump(info, open(f'{out}/info.json', 'w', encoding='utf-8'), ensure_ascii=False); sys.exit(0 if info['ok'] else 1)
    s = open(f, encoding='utf-8').read(); ten = os.path.splitext(os.path.basename(f))[0]; gd = f'{O}/giong_{ten}'
    if che in ('loi', 'xem'):
        with sync_playwright() as p:
            br, pg, loi, kb = mo(p, s); print('Lưu ý:', kb['bao'], loi)
            if che == 'loi': os.makedirs(gd, exist_ok=True); json.dump({'ten': kb['ten'], 'loi': kb['loi']}, open(f'{gd}/loi.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print(len(kb['loi']), 'câu'); sys.exit()
            from PIL import Image
            tl = pg.evaluate('d=>dung(kb,d)', [max(.7, len(l['loi'].split()) / 4.3) for l in kb['loi']]); pg.evaluate('async()=>{await nap(kb)}'); print('dài', tl['T'])
            for ng, ow, oh, cot in ((1, 384, 216, 6), (0, 216, 384, 10)):
                pg.evaluate('n=>{C.width=n?1920:1080;C.height=n?1080:1920}', ng); L = tl['cu']; S = Image.new('RGB', (cot * ow, -(-len(L) // cot) * oh))
                for i, c in enumerate(L): S.paste(Image.open(io.BytesIO(anh(pg, "([t,n])=>{ve(t,n);return C.toDataURL('image/jpeg',.8)}", [c['t0'] + (c['t1'] - c['t0']) * .55, ng]))).resize((ow, oh)), (i % cot * ow, i // cot * oh))
                S.save(f"{out}/xem_{'ngang' if ng else 'doc'}.jpg")
            print(loi); sys.exit()
    print({k: v for k, v in lam({'script': s}, out, gd, che).items() if k != 'script'})
