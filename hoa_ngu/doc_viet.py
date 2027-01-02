"""Đọc lời phim hoạt hình tiếng Việt bằng VieNeu: python hoa_ngu/doc_viet.py tep.json out"""
import json, os, sys
import numpy as np
from scipy.io import wavfile
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ke_chuyen'))
import dung_phim as D
tep, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True); d = json.load(open(tep, encoding='utf-8'))
G, kt = D.doc_giong([{'loi': l.get('doc', l['vi']), 'giong': d['giong'][l['ai']]} for l in d['loi']], out)
for l, x in zip(d['loi'], G): wavfile.write(f"{out}/{l['id']}.wav", D.SR, (x * 32767).clip(-32767, 32767).astype(np.int16))
json.dump(kt, open(f'{out}/bao.json', 'w', encoding='utf-8'), ensure_ascii=False)
