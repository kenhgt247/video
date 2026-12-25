"""Đọc lời thoại bằng giọng VieNeu. Câu đã đọc rồi (cùng lời, cùng giọng) thì dùng lại, chỉ đọc câu mới hoặc câu đã sửa.
python tong_tai/doc_giong.py <loi.json> <thư mục giọng>"""
import json, os, sys
import numpy as np
from scipy.io import wavfile
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ke_chuyen'))
loi = json.load(open(sys.argv[1], encoding='utf-8'))['loi']; out = sys.argv[2]; kf = f'{out}/kiem_tra.json'
cu = json.load(open(kf, encoding='utf-8')) if os.path.exists(kf) else []
kho = {(k['cau'], k.get('giong')): (k, wavfile.read(f'{out}/{i:02d}.wav')[1]) for i, k in enumerate(cu) if os.path.exists(f'{out}/{i:02d}.wav')}
moi = [l for l in loi if (l['loi'], l['giong']) not in kho]
if not moi and [k['cau'] for k in cu] == [l['loi'] for l in loi]: print(out, 'không có câu mới'); sys.exit()
import dung_phim as D
if moi:
    os.makedirs('/tmp/gi', exist_ok=True); g, kt = D.doc_giong(moi, '/tmp/gi')
    for l, x, k in zip(moi, g, kt): k['giong'] = l['giong']; kho[(l['loi'], l['giong'])] = (k, (np.clip(x, -1, 1) * 32767).astype(np.int16))
ra = [kho[(l['loi'], l['giong'])] for l in loi]
for f in os.listdir(out):
    if f.endswith('.wav'): os.remove(f'{out}/{f}')
for i, (_, x) in enumerate(ra): wavfile.write(f'{out}/{i:02d}.wav', 44100, x)
json.dump([k for k, _ in ra], open(kf, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
