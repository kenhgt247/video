"""Cắt ảnh 4 ô thành 4 nền.  python tong_tai/cat_nen.py anh.png ma1 ma2 ma3 ma4"""
import os, sys
import numpy as np
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB'); a = np.asarray(im).astype(int); h, w = a.shape[:2]; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'nen'); os.makedirs(O, exist_ok=True)
def vach(m, n):  # dải trắng gần giữa
    i = [k for k in range(int(n * .45), int(n * .55)) if m[k] > 235]; assert i, 'không thấy vạch trắng'; return i[0] - 3, i[-1] + 4
xa, xb = vach(np.percentile(a.min(2), 20, axis=0), w); ya, yb = vach(np.percentile(a.min(2), 20, axis=1), h); print(im.size, xa, xb, ya, yb)
for ma, (x0, y0, x1, y1) in zip(sys.argv[2:], [(0, 0, xa, ya), (xb, 0, w, ya), (0, yb, xa, h), (xb, yb, w, h)]):
    cw, ch = x1 - x0, y1 - y0; t = 2420 / 1351
    if cw / ch > t: d = int((cw - ch * t) / 2); x0 += d; x1 -= d
    else: d = int((ch - cw / t) / 2); y0 += d; y1 -= d
    im.crop((x0, y0, x1, y1)).resize((2420, 1351), Image.LANCZOS).save(f'{O}/{ma}.jpg', quality=91)
