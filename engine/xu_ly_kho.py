# -*- coding: utf-8 -*-
"""Xử lý ảnh tải lên Kho hình qua web.
engine/assets/kho_moi/<mã>.<png|jpg|webp> + <mã>.json {"names": [...], "grid": true/false, "tu_khoa": [[...], ...]}
-> tách nền trắng, (cắt lưới 2x2 nếu là ảnh lưới), lưu engine/assets/kho/<ten_khong_dau>.png
-> ghi tên + từ khoá (có dấu) vào engine/assets/kho/_tu_khoa.json để máy tự chọn hình khi kịch bản nhắc tới.
"""
import json, os, re, sys, unicodedata
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
MOI = os.path.join(HERE, 'assets', 'kho_moi')
KHO = os.path.join(HERE, 'assets', 'kho')
IMG = ('.png', '.jpg', '.jpeg', '.webp')


def khong_dau(s):
    s = unicodedata.normalize('NFD', s.replace('đ', 'd').replace('Đ', 'D'))
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn').lower()


def slug(s):
    return re.sub(r'[^a-z0-9]+', '_', khong_dau(s)).strip('_')[:60] or 'hinh'


def remove_bg(im, tol=40):
    """Tách nền trơn bằng cách loang từ mép ảnh; trả về RGBA cắt sát."""
    if im.mode in ('RGBA', 'LA') or 'transparency' in im.info:
        rgba = im.convert('RGBA')
        if np.asarray(rgba)[:, :, 3].min() < 250:
            bb = rgba.getbbox()
            return rgba.crop(bb) if bb else rgba
    rgb = im.convert('RGB')
    w, h = rgb.size
    if max(w, h) > 2400:
        k = 2400 / max(w, h)
        rgb = rgb.resize((int(w * k), int(h * k)), Image.LANCZOS); w, h = rgb.size
    work = rgb.copy()
    SENT = (255, 0, 254)
    arr = np.asarray(rgb).astype(int)
    bgc = np.median(np.concatenate([arr[0], arr[-1], arr[:, 0], arr[:, -1]]), axis=0)
    border = [(x, 0) for x in range(0, w, 12)] + [(x, h - 1) for x in range(0, w, 12)] + \
             [(0, y) for y in range(0, h, 12)] + [(w - 1, y) for y in range(0, h, 12)]
    for pt in border:
        px = work.getpixel(pt)
        if px != SENT and np.abs(np.array(px) - bgc).max() < tol:
            ImageDraw.floodfill(work, pt, SENT, thresh=tol)
    a = np.asarray(work)
    bg = (a[:, :, 0] == 255) & (a[:, :, 1] == 0) & (a[:, :, 2] == 254)
    alpha = Image.fromarray(np.where(bg, 0, 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    out = rgb.convert('RGBA'); out.putalpha(alpha)
    bb = out.getbbox()
    return out.crop(bb) if bb else out


def _best_cut(profile, center, span):
    lo, hi = max(1, int(center - span)), min(len(profile) - 1, int(center + span))
    seg = profile[lo:hi]
    if len(seg) == 0:
        return int(center)
    idx = np.where(seg <= seg.min() + 1e-6)[0]
    return lo + int(idx[len(idx) // 2])


def split_grid(im, rows=2, cols=2):
    """Cắt ảnh lưới ở khe trắng gần đường chia đều."""
    im = im.convert('RGB')
    a = np.asarray(im).astype(np.int32)
    ink = (a.min(axis=2) < 225).astype(np.float32)
    H, W = ink.shape
    xs = [0] + [_best_cut(ink.sum(axis=0), W * c / cols, W / cols * 0.22) for c in range(1, cols)] + [W]
    ys = [0] + [_best_cut(ink.sum(axis=1), H * r / rows, H / rows * 0.22) for r in range(1, rows)] + [H]
    return [im.crop((xs[c], ys[r], xs[c + 1], ys[r + 1])) for r in range(rows) for c in range(cols)]


def drop_edge_bits(im, frac=0.02):
    """Xoá mẩu nhỏ của hình bên cạnh dính ở mép ô sau khi cắt lưới."""
    from scipy import ndimage
    a = np.asarray(im.convert('RGBA')).copy()
    m = a[:, :, 3] > 20
    lab, n = ndimage.label(m)
    if n <= 1:
        return im
    sizes = ndimage.sum(m, lab, range(1, n + 1))
    big = sizes.max()
    for k in set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}:
        if sizes[k - 1] < big * frac * 10 and sizes[k - 1] < m.sum() * frac:
            a[lab == k, 3] = 0
    out = Image.fromarray(a)
    bb = out.getbbox()
    return out.crop(bb) if bb else out


def save_small(im, dst, max_side=900):
    im = im.convert('RGBA')
    if max(im.size) > max_side:
        k = max_side / max(im.size)
        im = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS)
    im.save(dst)


def main():
    if not os.path.isdir(MOI):
        print('Không có ảnh mới'); return
    meta_p = os.path.join(KHO, '_tu_khoa.json')
    meta = json.load(open(meta_p, encoding='utf-8')) if os.path.exists(meta_p) else {}
    n = 0
    for f in sorted(os.listdir(MOI)):
        base, ext = os.path.splitext(f)
        if ext.lower() not in IMG:
            continue
        src = os.path.join(MOI, f)
        jp = os.path.join(MOI, base + '.json')
        info = json.load(open(jp, encoding='utf-8')) if os.path.exists(jp) else {'names': [base], 'grid': False}
        names = info.get('names') or [base]
        kws = info.get('tu_khoa') or []
        try:
            im = Image.open(src)
            parts = split_grid(im) if info.get('grid') else [im]
            for i, part in enumerate(parts):
                name = (names[i] if i < len(names) else '').strip()
                if not name or name in ('-', 'bỏ', 'bo'):
                    continue
                out = remove_bg(part)
                if info.get('grid'):
                    out = drop_edge_bits(out)
                key = slug(name)
                save_small(out, os.path.join(KHO, key + '.png'))      # cùng tên = thay ảnh cũ
                extra = [k.strip() for k in (kws[i] if i < len(kws) else []) if k.strip()]
                tk = [name.lower()] + [k.lower() for k in extra]
                meta[key] = {'ten': name, 'tu_khoa': list(dict.fromkeys(tk)), 'moi': True}
                print('Thêm vào kho:', key, tk)
                n += 1
        except Exception as e:
            print('Bỏ qua', f, e)
        os.remove(src)
        if os.path.exists(jp):
            os.remove(jp)
    json.dump(meta, open(meta_p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('Đã xử lý', n, 'hình')


if __name__ == '__main__':
    main()
