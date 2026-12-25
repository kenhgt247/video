"""Kịch bản chữ -> phim.  python tong_tai/lam_phim.py <kich_ban.txt> <ra> [loi|xem|ngang|doc]
loi: chỉ ghi lời thoại ra tong_tai/giong_<tên>/loi.json ; xem: tấm xem trước ; mặc định: cả hai khung."""
import base64, io, json, os, subprocess, sys, time
import numpy as np
O = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(O, '..', 'ke_chuyen'))
import dung_phim as D
from playwright.sync_api import sync_playwright
kbf, out = sys.argv[1:3]; che = sys.argv[3] if len(sys.argv) > 3 else 'ca'; os.makedirs(out, exist_ok=True); ten = os.path.splitext(os.path.basename(kbf))[0]; gd = f'{O}/giong_{ten}'
FF = os.environ.get('FFMPEG', 'ffmpeg')
with sync_playwright() as p:
    a = ['--allow-file-access-from-files', '--force-color-profile=srgb']
    try: b = p.chromium.launch(args=a)
    except Exception: b = p.chromium.launch(args=a, channel='chrome')
    pg = b.new_page(); loi = []; pg.on('pageerror', lambda e: loi.append(str(e))); pg.goto(f'file://{O}/may.html')
    kb = pg.evaluate('s=>{window.kb=doc(s);return {ten:kb.ten,nhac:kb.nhac,loi:kb.loi,bao:kb.bao}}', open(kbf, encoding='utf-8').read()); print('Lưu ý:', kb['bao'], loi, flush=True)
    if che == 'loi': os.makedirs(gd, exist_ok=True); json.dump({'ten': kb['ten'], 'loi': kb['loi']}, open(f'{gd}/loi.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print(len(kb['loi']), 'câu'); sys.exit()
    giong = [D.doc_wav(f'{gd}/{i:02d}.wav') if os.path.exists(f'{gd}/{i:02d}.wav') else (np.sin(np.arange(int(D.SR * max(.7, len(l['loi'].split()) / 4.4))) * .02) * .15).astype(np.float32) for i, l in enumerate(kb['loi'])]
    tl = pg.evaluate('d=>dung(kb,d)', [len(x) / D.SR for x in giong]); w, env = D.tron_tieng(tl, giong, kb['nhac'], 50, out); pg.evaluate('async e=>{ENV=e;await nap(kb)}', env); print('dài', round(tl['T'], 1), 's,', len(tl['cu']), 'cú máy', loi, flush=True)
    dat = lambda ng: pg.evaluate('n=>{C.width=n?1920:1080;C.height=n?1080:1920}', ng)
    if che == 'xem':
        from PIL import Image
        for ng, ow, oh, cot in ((1, 384, 216, 6), (0, 216, 384, 10)):
            dat(ng); L = tl['cu']; S = Image.new('RGB', (cot * ow, -(-len(L) // cot) * oh))
            for i, c in enumerate(L):
                u = pg.evaluate("([t,n])=>{ve(t,n);return C.toDataURL('image/jpeg',.8)}", [c['t0'] + (c['t1'] - c['t0']) * .55, ng]); S.paste(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).resize((ow, oh)), (i % cot * ow, i // cot * oh))
            S.save(f"{out}/xem_{'ngang' if ng else 'doc'}.jpg")
        print(loi); sys.exit()
    ban = [n for n in ('doc', 'ngang') if che in ('ca', n)]
    for n in ban:
        ng = int(n == 'ngang'); dat(ng); t0 = time.time(); N = int(tl['T'] * 30); f = subprocess.Popen([FF, '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast', f'{out}/h_{n}.mp4'], stdin=subprocess.PIPE)
        for i in range(0, N, 10):
            for u in pg.evaluate("([a,n,g])=>{const r=[];for(let i=a;i<n;i++){ve(i/30,g);r.push(C.toDataURL('image/jpeg',.92))}return r}", [i, min(N, i + 10), ng]): f.stdin.write(base64.b64decode(u.split(',')[1]))
        f.stdin.close(); assert f.wait() == 0 and not loi, loi; print(n, round(time.time() - t0), 's', flush=True)
for n in ban: subprocess.run([FF, '-v', 'error', '-y', '-i', f'{out}/h_{n}.mp4', '-i', w, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-15:TP=-1.5', '-ar', '44100', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', f'{out}/{ten}_{n}.mp4'], check=True)
