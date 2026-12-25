"""Đọc lời thoại một tập bằng giọng VieNeu (dùng lại bộ đọc của ke_chuyen).  python tong_tai/doc_giong.py tong_tai/tap1.json tong_tai/giong_tap1"""
import json, os, sys
import numpy as np
from scipy.io import wavfile
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ke_chuyen'))
import dung_phim as D
kb = json.load(open(sys.argv[1], encoding='utf-8')); out = sys.argv[2]; os.makedirs(out, exist_ok=True); os.makedirs('/tmp/gi', exist_ok=True)
g, kt = D.doc_giong(kb['loi'], '/tmp/gi')
for i, x in enumerate(g): wavfile.write(f'{out}/{i:02d}.wav', D.SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
json.dump(kt, open(f'{out}/kiem_tra.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
