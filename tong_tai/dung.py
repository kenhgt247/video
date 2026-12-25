"""python tong_tai/dung.py tap1 <thư mục ra> [xem]   -> video.mp4 (hoặc chỉ tấm xem trước)"""
import base64, io, json, os, subprocess, sys, time
import numpy as np
from scipy.io import wavfile
O = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(O, '..', 'ke_chuyen'))
import dung_phim as D
from playwright.sync_api import sync_playwright
goc = D.tieng
def ec():
    r = []
    for a, d, f in ((0, .16, 330), (.2, .3, 420)):
        t = D.t_(d); fr = f + 130 * np.sin(np.pi * t / d); ph = 2 * np.pi * np.cumsum(fr) / D.SR; x = sum(np.sin(h * ph) / h for h in range(1, 14)) * (.6 + .4 * np.sin(2 * np.pi * 42 * t)) + D.on(d, 500, 3000) * .5; r.append((a, D.hinh(D.loc(x, 350, 3200), .5), .32))
    return D.ghep(*r)
D.tieng = lambda ten: ec() if ten == 'ec' else goc(ten)
tap, out = sys.argv[1:3]; xem = len(sys.argv) > 3; os.makedirs(out, exist_ok=True)
kb = json.load(open(f'{O}/{tap}.json', encoding='utf-8')); gd = f'{O}/giong_{tap}'
giong = [D.doc_wav(f'{gd}/{i:02d}.wav') if os.path.exists(f'{gd}/{i:02d}.wav') else (np.sin(np.arange(int(D.SR * len(l['loi'].split()) / 4.2)) * .02) * .15).astype(np.float32) for i, l in enumerate(kb['loi'])]
with sync_playwright() as p:
    a = ['--allow-file-access-from-files', '--force-color-profile=srgb']
    try: b = p.chromium.launch(args=a)
    except Exception: b = p.chromium.launch(args=a, channel='chrome')
    pg = b.new_page(); loi = []; pg.on('pageerror', lambda e: loi.append(str(e))); pg.goto('file://' + O + '/phim.html'); pg.evaluate('nap()')
    tl = pg.evaluate('([k,d])=>dung(k,d)', [kb, [len(x) / D.SR for x in giong]])
    tl['shots'] = []; w, env = D.tron_tieng(tl, giong, 'tuoi_sang', 46, out); pg.evaluate('e=>{ENV=e}', env)
    print('dài', round(tl['T'], 1), loi, flush=True)
    if xem:
        from PIL import Image
        ts = []
        for c in tl['canh']: d = c['t1'] - c['t0']; ts += [c['t0'] + d * q for q in (.3, .8)]
        S = Image.new('RGB', (10 * 216, -(-len(ts) // 10) * 384))
        for i, t in enumerate(ts):
            u = pg.evaluate("t=>{ve(t);return C.toDataURL('image/jpeg',.8)}", t); im = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1])))
            if len(sys.argv) > 4 and str(i) in sys.argv[4].split(','): im.save(f'{out}/k{i}.jpg')
            S.paste(im.resize((216, 384)), (i % 10 * 216, i // 10 * 384))
        S.save(f'{out}/xem.jpg'); print(loi); sys.exit()
    t0 = time.time(); n = int(tl['T'] * 30); f = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-crf', '19', '-preset', 'veryfast', f'{out}/hinh.mp4'], stdin=subprocess.PIPE)
    for i in range(0, n, 10):
        for u in pg.evaluate("([a,n])=>{const r=[];for(let i=a;i<n;i++){ve(i/30);r.push(C.toDataURL('image/jpeg',.92))}return r}", [i, min(n, i + 10)]): f.stdin.write(base64.b64decode(u.split(',')[1]))
    f.stdin.close(); assert f.wait() == 0 and not loi, loi; print('hình', round(time.time() - t0), 's')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{out}/hinh.mp4', '-i', w, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-15:TP=-1.5', '-ar', '44100', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', f'{out}/video.mp4'], check=True)
