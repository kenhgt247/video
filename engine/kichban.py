# -*- coding: utf-8 -*-
"""Đọc kịch bản và tự chọn hình trong kho.

Kịch bản (mỗi Ô cách nhau 1 dòng trống):

    TIÊU ĐỀ: TOPIK 4 khỏi chứng minh tài chính?
    NGUỒN: Bộ Tư pháp Hàn Quốc (moj.go.kr), thông báo 7/10/2026

    TOPIK 4 | khỏi chứng minh tiền?
    Có TOPIK cấp bốn, sắp không cần chứng minh tài chính khi xin visa du học Hàn?

    1. Miễn chứng minh | tài chính
    Một: người có TOPIK cấp bốn được miễn chứng minh tài chính khi xin visa.

Dòng đầu của Ô = chữ viết lên bảng ("chữ to | chữ nhỏ"). Các dòng sau = lời đọc.
Thêm @ten_hinh để tự chọn hình, @logo cho Ô kết (logo + lời kêu gọi).
"""
import json, os, re, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
KHO = os.path.join(HERE, 'assets', 'kho')

META = {'tieu de': 'title', 'nguon': 'source', 'giong': 'voice', 'truong': 'school'}
ITEM_RX = re.compile(r'^\s*(?:[-•✓✔+]|\u2013)\s+')                # dòng liệt kê trong ô so sánh / các bước / danh sách
KIND = {'sosanh': 'sosanh', 'so_sanh': 'sosanh', 'cacbuoc': 'cacbuoc', 'cac_buoc': 'cacbuoc', 'timeline': 'cacbuoc',
        'danhsach': 'danhsach', 'danh_sach': 'danhsach', 'checklist': 'danhsach'}


def khong_dau(s):
    s = unicodedata.normalize('NFD', s.lower()).replace('đ', 'd')
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn')


def parse(text):
    """Trả về dict: title, source, voice, blocks[], warnings[]."""
    text = (text or '').replace('\r\n', '\n').replace('\r', '\n')
    text = re.sub(r'[\u2060\ufffc\u200b\ufeff]', '', text)          # ký tự rác khi chép link từ ChatGPT
    # "TIÊU ĐỀ: ... NGUỒN: ..." dính chung một dòng -> tách ra
    text = re.sub(r'(?im)^((?:TIÊU ĐỀ|TIEU DE|NGUỒN|NGUON|GIỌNG|GIONG|TRƯỜNG|TRUONG)\s*:[^\n|]*?)\s+((?:NGUỒN|NGUON|GIỌNG|GIONG|TRƯỜNG|TRUONG)\s*:)', r'\1\n\2', text)
    out = {'title': '', 'source': '', 'voice': '', 'school': '', 'blocks': [], 'warnings': []}
    groups, cur = [], []
    last_meta = None
    for raw in text.split('\n'):
        line = raw.strip()
        if '|' not in line and re.match(r'^(KIỂM TRA|KIEM TRA)\b', line):   # phần soát nguồn của AI (viết HOA): không đưa vào video
            break
        m = re.match(r'^([^:|@]{2,12}):\s*(.*)$', line)
        if m and khong_dau(m.group(1)).strip() in META:
            last_meta = META[khong_dau(m.group(1)).strip()]
            out[last_meta] = m.group(2).strip()
            continue
        if line and last_meta and not cur and '|' not in line:   # dòng nối tiếp của NGUỒN / TIÊU ĐỀ
            out[last_meta] = (out[last_meta] + ' ; ' + line).strip(' ;')
            continue
        last_meta = None
        if not line or re.fullmatch(r'-{3,}', line):
            if cur:
                groups.append(cur); cur = []
            continue
        if '|' in line and cur and not ITEM_RX.match(line):   # dòng có "|" luôn là Ô mới (trừ dòng liệt kê "- ")
            groups.append(cur); cur = []
        cur.append(line)
    if cur:
        groups.append(cur)
    for gi, g in enumerate(groups):
        head = g[0]
        g = list(g)
        mi = re.match(r'^(.*?@[A-Za-z0-9_./-]+)\s+([^@].*)$', head)   # "CHỮ TO | chữ nhỏ @hinh Lời đọc..." viết liền một dòng
        if mi and '|' not in mi.group(2):
            head = mi.group(1)
            g = [head, mi.group(2)] + g[1:]
        imgs = re.findall(r'@([A-Za-z0-9_./-]+)', head)
        head = re.sub(r'\s*@[A-Za-z0-9_./-]+', '', head).strip()
        num = None
        m = re.match(r'^(\d{1,2})[.)]\s+(.*)$', head)
        if m:
            num, head = m.group(1), m.group(2)
        parts = [p.strip() for p in head.split('|')]
        big = parts[0] if parts else ''
        small = ' '.join(p for p in parts[1:] if p)
        if not big:                                            # "@logo | chữ" -> lấy chữ nhỏ làm chữ to
            big, small = small, ''
        if not big and imgs and imgs[0].lower() == 'logo':
            big = 'Inbox ngay nhé!'
        items = [ITEM_RX.sub('', l).strip() for l in g[1:] if ITEM_RX.match(l)]
        says = [l for l in g[1:] if not ITEM_RX.match(l)]
        kind = KIND.get((imgs[0] if imgs else '').lower())
        say = ' '.join(says).strip() or ' '.join(p for p in parts if p)
        b = {'big': big, 'small': small, 'say': say, 'num': num,
             'img': None if kind else (imgs[0] if imgs else None), 'cta': bool(imgs and imgs[0].lower() == 'logo')}
        if kind:
            ok = len(items) >= (3 if kind == 'sosanh' else 2)
            if ok:
                b['kind'], b['items'] = kind, items[:6]
            else:
                out['warnings'].append(f'Ô {gi + 1}: @{imgs[0]} cần các dòng bắt đầu bằng "- " (so sánh: dòng đầu là 2 cột, sau đó ít nhất 2 dòng).')
        if len(big) > 26:
            out['warnings'].append(f'Ô {gi + 1}: chữ to dài {len(big)} ký tự, nên dưới 20 để bảng đẹp.')
        if len(small) > 34:
            out['warnings'].append(f'Ô {gi + 1}: chữ nhỏ dài, nên dưới 30 ký tự.')
        if not g[1:]:
            out['warnings'].append(f'Ô {gi + 1}: chưa có lời đọc, máy sẽ đọc chữ trên bảng.')
        out['blocks'].append(b)
    if not out['source']:
        out['warnings'].append('Chưa có dòng NGUỒN: nên ghi nguồn chính thức để nội dung đáng tin.')
    if not out['blocks']:
        out['warnings'].append('Kịch bản trống.')
    return out


def estimate_seconds(blocks):
    """Ước lượng thời lượng: giọng đọc ~ 4,2 tiếng/giây (đo từ video thật) + nghỉ giữa các ô + mở/kết."""
    words = sum(len(b['say'].split()) for b in blocks)
    return round(words / 4.2 + len(blocks) * 0.35 + 4)


# ---------------- chọn hình ----------------
_INDEX = None


def kho_index():
    global _INDEX
    if _INDEX is not None:
        return _INDEX
    try:
        meta = json.load(open(os.path.join(KHO, '_tu_khoa.json'), encoding='utf-8'))
    except Exception:
        meta = {}
    idx = {}
    for f in sorted(os.listdir(KHO)):
        if not f.endswith('.png'):
            continue
        name = f[:-4]
        m = meta.get(name, {})
        kws = [k.lower().strip() for k in m.get('tu_khoa', []) if len(k.strip()) >= 2]
        ten = khong_dau(m.get('ten', ''))
        idx[name] = {'kws': kws, 'ten': ten, 'words': set(name.split('_')) | set(re.findall(r'\w+', ten))}
    df = {}
    for it in idx.values():
        for k in set(it['kws']):
            df[k] = df.get(k, 0) + 1
    for it in idx.values():                       # từ khoá phổ biến (du học, Hàn Quốc...) ít giá trị
        it['w'] = {k: (0.35 if k in CHUNG else 1.0) / (1.0 + df[k] / 14.0) for k in it['kws']}
    _INDEX = idx
    return idx


CHUNG = {'du học', 'hàn quốc', 'đài loan', 'học sinh', 'sinh viên', 'du học sinh', 'nhật bản', 'trung quốc'}
STOP = set('va la co cho cua the nhung mot cac nhieu khi thi se da duoc de den tu voi trong ban minh nay do ra vao len'.split())


TRUONG = os.path.join(HERE, 'assets', 'truong')


def school_photos(school):
    """Ảnh thật của trường: {tên: {'file':..., 'kws': [...]}} (logo để riêng)."""
    d = os.path.join(TRUONG, school or '')
    if not school or not os.path.isdir(d):
        return {}
    try:
        meta = json.load(open(os.path.join(d, '_anh.json'), encoding='utf-8'))
    except Exception:
        meta = {}
    out = {}
    for f in sorted(os.listdir(d)):
        name, ext = os.path.splitext(f)
        if ext.lower() not in ('.jpg', '.jpeg', '.png', '.webp'):
            continue
        m = meta.get(name, {})
        kws = [k.lower() for k in m.get('tu_khoa', [])] + [w for w in name.split('_') if len(w) > 2 and w != 'anh']
        out[name] = {'file': f'truong/{school}/{f}', 'kws': kws, 'logo': 'logo' in name}
    return out


def pick_image(block, used=(), school=None):
    idx = kho_index()
    img = block.get('img')
    if img and '/' in img:
        return img if img.startswith('truong/') else 'truong/' + img
    photos = school_photos(school)
    if img and img in photos:
        return photos[img]['file']
    if img and img in idx:
        return img
    if photos:                                                  # video về trường: ưu tiên ảnh thật khớp nội dung
        text = (block['big'] + ' ' + block['small'] + ' ' + block['say']).lower()
        best, sc0 = None, 0
        for name, ph in photos.items():
            if ph['file'] in used or ph['logo']:                # logo trường chỉ dùng khi ghi rõ @anh_logo_truong
                continue
            sc = sum(1 for k in ph['kws'] if k and k in text)
            if sc > sc0:
                best, sc0 = ph['file'], sc
        if best:
            return best
    big = (block['big'] + ' ' + block['small']).lower()
    say = block['say'].lower()
    words = [w for w in re.findall(r'\w+', khong_dau(big + ' ' + say)) if w not in STOP and len(w) > 2]
    best, score = None, 0.0
    for name, it in idx.items():
        sc = 0.0
        for kw in it['kws']:
            if not kw or not re.search(r'\b' + re.escape(kw) + r'\b', big + ' | ' + say):
                continue
            w = it['w'][kw] * (1 + min(len(kw.split()), 3) * 0.4)
            sc += (4.0 if re.search(r'\b' + re.escape(kw) + r'\b', big) else 1.6) * w
        sc += 0.25 * sum(1 for w in words if w in it['words'])
        if name in used:
            sc *= 0.05
        if sc > score:
            best, score = name, sc
    if best is None:
        for name in ('tu_van_giai_thich', 'ho_so_du_hoc', 'hoc_tieng_han'):
            if name in idx:
                return name
        return next(iter(idx))
    return best


if __name__ == '__main__':
    import sys
    d = parse(open(sys.argv[1], encoding='utf-8').read())
    used = []
    for b in d['blocks']:
        im = 'logo' if b['cta'] else pick_image(b, used, d['school'])
        used.append(im)
        print(f"[{im}] {b['num'] or ''} {b['big']} | {b['small']}  ->  {b['say'][:60]}")
    print('Ước lượng', estimate_seconds(d['blocks']), 'giây'); print('\n'.join(d['warnings']))
