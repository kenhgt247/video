# -*- coding: utf-8 -*-
"""HD Vẽ Tay – dựng video vẽ tay du học từ kịch bản.

Cách chạy:  python engine/lam_video.py job.json out/
job.json:   {"id": "...", "script": "<kịch bản>", "voice": "auto:nam"}

Phong cách: một tấm bảng lớn, máy quay lia theo lời đọc, nét đen là chính + một điểm màu,
chữ viết tay từng nét, máy quay phóng vào chỗ quan trọng, cuối mỗi chương lùi ra xem toàn cảnh.
"""
import json, math, os, re, subprocess, sys, wave
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import stroke
import kichban as KB

A = os.path.join(HERE, 'assets') + '/'
W, H, FPS = 1080, 1920, 30
PAPER = (247, 243, 233)
INK = (38, 36, 34); RED = (206, 40, 44); OR = (236, 124, 22); BLUE = (32, 70, 170)
CW, CH = 1080, 1060                       # một ô trên bảng (khít vùng nội dung)
GX, GY = 220, 200                         # khe giữa các ô (chỗ vẽ mũi tên)
COLS = 3
SCX, SCY = 540, 830                       # tâm vùng nội dung trên màn hình
SUB_Y = 1440
PER_CHAPTER = 8                           # tối đa số ô nội dung trên một bảng
DEFAULT_PHONE = 'Hotline/Zalo: 0912 434 666'
GAP = 0.32                                # nghỉ giữa các ô
OVERVIEW = 1.15                           # lùi máy xem toàn cảnh cuối chương (ngắn + có tiếng vút để không bị hẫng)
LEAD = 0.25
HANDF = A + 'PatrickHand-Regular.ttf'


def ffmpeg_exe():
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return 'ffmpeg'


FF = ffmpeg_exe()


def log(*a):
    print(*a, flush=True)


# =========================================================== phát âm, lời đọc
_PA = None


def phat_am():
    global _PA
    if _PA is None:
        try:
            d = json.load(open(os.path.join(HERE, 'phat_am.json'), encoding='utf-8'))
        except Exception:
            d = {}
        mp = {str(k).strip().lower(): str(v).strip() for k, v in d.items() if str(k).strip() and str(v).strip()}
        keys = sorted(mp, key=len, reverse=True)
        rx = re.compile(r'(?<![\w])(' + '|'.join(re.escape(k) for k in keys) + r')(?![\w])', re.I) if keys else None
        _PA = (rx, mp)
    return _PA


def clean_say(text):
    """Chuẩn hoá lời đọc cho giọng máy (chữ trên bảng giữ nguyên)."""
    rx, mp = phat_am()
    if rx:
        text = rx.sub(lambda m: mp.get(m.group(1).lower(), m.group(1)), text)
    t = re.sub(r'\b(\d{1,2})/(\d{1,2})/(\d{4})\b', r'ngày \1 tháng \2 năm \3', text)
    t = re.sub(r'\b(\d{1,2})/(\d{4})\b', r'tháng \1 năm \2', t)
    t = re.sub(r'(\d)\s*[–-]\s*(\d)', r'\1 đến \2', t)
    t = re.sub(r'(\d)\s*%', r'\1 phần trăm', t)
    t = t.replace('…', ', ').replace('...', ', ').replace('–', ', ').replace('&', ' và ').replace('*', '')
    t = t.replace('→', ' sang ').replace('=', ' là ').replace('+', ' cộng ')
    t = re.sub(r'[\[\]{}<>#|_~^@]', ' ', t)
    t = re.sub(r'\s*,\s*,+', ', ', t)
    return re.sub(r'\s+', ' ', t).strip()


# =========================================================== giọng đọc
def read_wav(path):
    """Đọc wav bất kỳ -> mono float32 44.1 kHz (đổi qua ffmpeg cho chắc)."""
    tmp = path + '.44k.wav'
    subprocess.run([FF, '-v', 'error', '-y', '-i', path, '-ac', '1', '-ar', '44100', '-sample_fmt', 's16', tmp], check=True)
    with wave.open(tmp) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    os.remove(tmp)
    return a


def trim(a, sr=44100):
    """Cắt khoảng lặng đầu/cuối, chừa 0,06 giây."""
    if len(a) == 0:
        return a
    env = np.convolve(np.abs(a), np.ones(441) / 441, mode='same')
    thr = max(0.004, env.max() * 0.03)
    idx = np.nonzero(env > thr)[0]
    if len(idx) == 0:
        return a
    s, e = max(0, idx[0] - int(0.06 * sr)), min(len(a), idx[-1] + int(0.08 * sr))
    return a[s:e]


VOICES, USED_VOICE = [], ['']


def tts_all(texts, voice, work):
    """Đọc từng ô bằng VieNeu-TTS (chạy tiến trình riêng). FAKE_TTS=1: tạo im lặng để thử."""
    outs = [os.path.join(work, f'say_{i:03d}.wav') for i in range(len(texts))]
    if os.environ.get('FAKE_TTS'):
        for t, o in zip(texts, outs):
            n = int(44100 * max(1.0, len(t.split()) / 3.3))
            with wave.open(o, 'wb') as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(44100)
                tone = (np.sin(np.arange(n) / 44100 * 2 * np.pi * 180) * 600).astype(np.int16)
                w.writeframes(tone.tobytes())
        return outs
    jf = os.path.join(work, 'tts.json')
    job = {'texts': texts, 'outs': outs, 'voice': voice or 'auto:nam'}
    if voice and voice.startswith('clone:'):                     # giọng nhân bản từ file ghi âm trong kho
        src = os.path.join(HERE, 'assets', 'giong', voice[6:])
        if not os.path.exists(src):
            raise RuntimeError('Không tìm thấy file giọng mẫu: ' + voice[6:])
        ref = os.path.join(work, 'giong_mau.wav')
        subprocess.run([FF, '-v', 'error', '-y', '-i', src, '-ac', '1', '-ar', '24000', '-t', '15', ref], check=True)
        job = {'texts': texts, 'outs': outs, 'ref_audio': ref}
    json.dump(job, open(jf, 'w', encoding='utf-8'), ensure_ascii=False)
    p = subprocess.run([sys.executable, os.path.join(HERE, 'vieneu_worker.py'), jf], capture_output=True, text=True)
    log(p.stdout[-2000:])
    VOICES[:] = [l.split('\t', 1)[1] for l in p.stdout.splitlines() if l.startswith('VOICE\t')]
    picked = [l.split('\t', 1)[1] for l in p.stdout.splitlines() if l.startswith('PICKED\t')]
    if picked:
        USED_VOICE[0] = picked[0]
    if p.returncode != 0 or not all(os.path.exists(o) for o in outs):
        raise RuntimeError('Không tạo được giọng đọc VieNeu.\n' + (p.stderr or '')[-1500:])
    return outs


# =========================================================== hình, chữ, nét
def paper(w, h, seed=1):
    rng = np.random.RandomState(seed)
    n = rng.normal(0, 1, (h // 4 + 1, w // 4 + 1)).astype(np.float32)
    n = cv2.resize(n, (w, h), interpolation=cv2.INTER_CUBIC)
    n = cv2.GaussianBlur(n, (0, 0), 2.5)
    return (np.array(PAPER, np.float32)[None, None, :] + n[:, :, None] * 4.0).clip(0, 255).astype(np.uint8)


def over(dst, src, x, y, mult=1.0):
    h, w = src.shape[:2]
    x0, y0 = max(0, x), max(0, y)
    x1, y1 = min(dst.shape[1], x + w), min(dst.shape[0], y + h)
    if x1 <= x0 or y1 <= y0:
        return
    s = src[y0 - y:y1 - y, x0 - x:x1 - x]
    a = s[:, :, 3:4].astype(np.float32) * (mult / 255.0)
    d = dst[y0:y1, x0:x1]
    d[:] = (d * (1 - a) + s[:, :, :3] * a).astype(np.uint8)


def load_hand(name):
    im = np.asarray(Image.open(A + name + '.png').convert('RGBA')).copy()
    tip = json.load(open(A + name + '.json'))['tip']
    sh = np.zeros_like(im); sh[:, :, :3] = (30, 28, 26)
    sh[:, :, 3] = cv2.GaussianBlur((im[:, :, 3] * 0.22).astype(np.uint8), (0, 0), 7)
    return im, sh, tip


class Item:
    """Một thứ được vẽ: lớp RGBA + thời điểm hiện từng điểm ảnh + đường đi đầu bút."""
    def __init__(self, layer, x, y, rev, pen, kind='line', weight=1.0, hand=True):
        self.layer, self.x, self.y = layer, int(x), int(y)
        self.rev, self.pen, self.kind = rev, pen, kind
        self.weight, self.hand = weight, hand
        self.t0 = self.t1 = 0.0
        self.baked = False

    def part(self, p):
        if p >= 1:
            return self.layer
        out = self.layer.copy()
        out[:, :, 3] = np.where(self.rev <= p, out[:, :, 3], 0)
        return out


def plan_layer(layer, mode='img'):
    m = layer[:, :, 3] > 40
    res = stroke.plan(m, mode, unit=30 if mode == 'text' else 40)
    if res is None:
        rev = np.where(m, 0.0, np.inf).astype(np.float32)
        h, w = m.shape
        return rev, np.array([[0, w / 2, h / 2], [1, w / 2, h / 2]], np.float32)
    rev, pen = res
    return np.where(m, rev, np.inf).astype(np.float32), pen


def mk(layer, x, y, mode='img', **kw):
    rev, pen = plan_layer(layer, mode)
    return Item(layer, x, y, rev, pen, **kw)


def hand_text(text, size, color, maxw=960):
    text = text.replace('→', '»').replace('⇒', '»').replace('➜', '»').replace('✓', '•').replace('✔', '•')   # font viết tay không có các ký tự này
    f = ImageFont.truetype(HANDF, size)
    while f.getlength(text) > maxw and size > 44:
        size -= 4; f = ImageFont.truetype(HANDF, size)
    if f.getlength(text) > maxw:                          # vẫn dài: xuống dòng
        words, lines, cur = text.split(), [], ''
        for wd in words:
            t = (cur + ' ' + wd).strip()
            if f.getlength(t) > maxw and cur:
                lines.append(cur); cur = wd
            else:
                cur = t
        lines.append(cur)
    else:
        lines = [text]
    lh = int(size * 1.12)
    wmax = int(max(f.getlength(l) for l in lines))
    im = Image.new('RGBA', (wmax + 20, lh * len(lines) + int(size * 0.35)), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for i, l in enumerate(lines):
        lw = f.getlength(l)
        d.text(((wmax - lw) / 2 + 10, i * lh + 4), l, font=f, fill=color + (255,), stroke_width=1, stroke_fill=color + (255,))
    return np.asarray(im).copy()


def text_item(text, size, color, maxw=960):
    lay = hand_text(text, size, color, maxw)
    return mk(lay, 0, 0, 'text', weight=0.25 + 0.045 * len(text))


def shape(w, h, fn, width=9, color=RED):
    im = Image.new('RGBA', (max(4, int(w)), max(4, int(h))), (0, 0, 0, 0))
    fn(ImageDraw.Draw(im), color + (255,), width)
    return np.asarray(im).copy()


def rough_circle(w, h, color=RED, width=9, seed=0):
    rng = np.random.RandomState(seed)
    def fn(d, c, wd):
        pts = []
        for i in range(70):
            a = -2.4 + i / 70 * 6.28 * 1.08
            r = 1 + 0.04 * math.sin(i * 0.4 + rng.rand())
            pts.append((w / 2 + (w / 2 - 12) * r * math.cos(a), h / 2 + (h / 2 - 12) * r * math.sin(a)))
        d.line(pts, fill=c, width=wd, joint='curve')
    return shape(w, h, fn, width, color)


def underline(w, color=RED, width=9):
    def fn(d, c, wd):
        d.line([(8 + i, 16 + 5 * math.sin(i / 40.0)) for i in range(0, int(w) - 16, 6)], fill=c, width=wd, joint='curve')
    return shape(w, 34, fn, width, color)


def cross(w, h, color=RED, width=14):
    def fn(d, c, wd):
        d.line([(16, 16), (w - 16, h - 16)], fill=c, width=wd)
        d.line([(w - 16, 16), (16, h - 16)], fill=c, width=wd)
    return shape(w, h, fn, width, color)


def arrow(x0, y0, x1, y1, color=(70, 66, 62), width=9, bend=0.2):
    pad = 40
    ox, oy = min(x0, x1) - pad, min(y0, y1) - pad
    w, h = abs(x1 - x0) + 2 * pad, abs(y1 - y0) + 2 * pad
    ax, ay, bx, by = x0 - ox, y0 - oy, x1 - ox, y1 - oy
    mx, my = (ax + bx) / 2, (ay + by) / 2
    nx, ny = -(by - ay), (bx - ax)
    L = max(1.0, math.hypot(nx, ny))
    cx, cy = mx + nx / L * bend * L * 0.5, my + ny / L * bend * L * 0.5
    pts = [((1 - u) ** 2 * ax + 2 * (1 - u) * u * cx + u * u * bx, (1 - u) ** 2 * ay + 2 * (1 - u) * u * cy + u * u * by)
           for u in np.linspace(0, 1, 40)]
    def fn(d, c, wd):
        d.line(pts, fill=c, width=wd, joint='curve')
        (px, py), (qx, qy) = pts[-4], pts[-1]
        ang = math.atan2(qy - py, qx - px)
        for s in (2.6, -2.6):
            d.line([(qx, qy), (qx + 34 * math.cos(ang + s), qy + 34 * math.sin(ang + s))], fill=c, width=wd)
    lay = shape(w, h, fn, width, color)
    it = mk(lay, ox, oy, hand=False, weight=0.0)
    return it


def kho_items(name, box=600, color=False):
    im = Image.open(A + 'kho/' + name + '.png').convert('RGBA')
    k = min(box / im.width, (box - 40) / im.height)
    im = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS)
    a = np.asarray(im).copy()
    lum = a[:, :, :3].astype(np.int32).mean(axis=2)
    m = (a[:, :, 3] > 120) & (lum < 100)
    lay = a.copy(); lay[:, :, :3] = INK; lay[:, :, 3] = np.where(m, 255, 0).astype(np.uint8)
    rev, pen = stroke.plan(m, 'img', unit=40) or (np.zeros(m.shape, np.float32), np.array([[0, 0, 0], [1, 0, 0]], np.float32))
    out = [Item(lay, 0, 0, np.where(m, rev, np.inf).astype(np.float32), pen, weight=2.2)]
    if color:
        cm = a[:, :, 3] > 30
        res = stroke.brush(a, cm)
        if res is not None:
            crev, cpen = res
            out.append(Item(a, 0, 0, np.where(cm, crev, np.inf).astype(np.float32), cpen, kind='color', weight=1.6))
    return out, (a.shape[1], a.shape[0])


def photo_items(path, k=0):
    """Ảnh thật (trường): ảnh logo trong suốt thì tô hiện dần; ảnh chụp thì in kiểu ảnh polaroid dán băng keo."""
    src = Image.open(A + path).convert('RGBA')
    is_logo = 'logo' in os.path.basename(path)
    if is_logo:
        src.thumbnail((520, 500))
        a = np.asarray(src).copy()
        cm = a[:, :, 3] > 30
        res = stroke.brush(a, cm) if cm.any() else None
        crev, cpen = res if res is not None else (np.zeros(cm.shape, np.float32), np.array([[0, 0, 0, 0], [1, 0, 0, 0]], np.float32))
        return [Item(a, 0, 0, np.where(cm, crev, np.inf).astype(np.float32), cpen, kind='color', weight=1.4)], (a.shape[1], a.shape[0])
    src = src.convert('RGB')
    kk = min(600 / src.width, 440 / src.height)
    src = src.resize((int(src.width * kk), int(src.height * kk)), Image.LANCZOS)
    bw, bt, bb = 18, 18, 62
    card = Image.new('RGBA', (src.width + 2 * bw, src.height + bt + bb), (255, 255, 255, 255))
    card.paste(src, (bw, bt))
    ang = (-3, 2.5, -2, 3)[k % 4]
    pad = 60
    canvas = Image.new('RGBA', (card.width + 2 * pad, card.height + 2 * pad), (0, 0, 0, 0))
    sh = Image.new('RGBA', card.size, (30, 28, 26, 70))
    canvas.alpha_composite(sh, (pad + 10, pad + 14))
    canvas = Image.fromarray(np.dstack([np.asarray(canvas)[:, :, :3], cv2.GaussianBlur(np.asarray(canvas)[:, :, 3], (0, 0), 9)]))
    canvas.alpha_composite(card, (pad, pad))
    d = ImageDraw.Draw(canvas)
    for tx in (pad + 30, pad + card.width - 150):                 # băng keo
        d.rectangle((tx, pad - 22, tx + 120, pad + 24), fill=(240, 226, 170, 200))
    canvas = canvas.rotate(ang, resample=Image.BICUBIC, expand=True)
    a = np.asarray(canvas).copy()
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    rev = (yy / h * 0.8 + xx / w * 0.2).astype(np.float32)        # hiện dần từ trên xuống như đang dán ảnh
    rev = np.where(a[:, :, 3] > 10, rev, np.inf).astype(np.float32)
    pen = np.array([[0, w / 2, 0], [1, w / 2, h]], np.float32)
    return [Item(a, 0, 0, rev, pen, kind='photo', weight=1.0, hand=False)], (w, h)


def logo_items():
    lg = Image.open(A + 'logo.png').convert('RGBA'); lg.thumbnail((520, 500))
    a = np.asarray(lg).copy()
    cm = a[:, :, 3] > 30
    res = stroke.brush(a, cm)
    crev, cpen = res if res is not None else (np.zeros(cm.shape, np.float32), np.array([[0, 0, 0, 0], [1, 0, 0, 0]], np.float32))
    return [Item(a, 0, 0, np.where(cm, crev, np.inf).astype(np.float32), cpen, kind='color', weight=1.4)], (a.shape[1], a.shape[0])


# =========================================================== dựng một ô
STRIKE = re.compile(r'\b(miễn|không|bỏ|cấm|hết|ngừng|huỷ|hủy|giảm|không cần)\b', re.I)


GREY = (120, 114, 106)


def rough_box(sz, color=INK, width=7, seed=0):
    rng = np.random.RandomState(seed)
    def fn(d, c, wd):
        j = lambda: rng.uniform(-3, 3)
        p = [(8 + j(), 8 + j()), (sz - 8 + j(), 8 + j()), (sz - 8 + j(), sz - 8 + j()), (8 + j(), sz - 8 + j()), (8 + j(), 10 + j())]
        d.line(p, fill=c, width=wd, joint='curve')
    return shape(sz, sz, fn, width, color)


def tick_mark(sz, color=BLUE, width=13):
    def fn(d, c, wd):
        d.line([(sz * 0.12, sz * 0.55), (sz * 0.4, sz * 0.82), (sz * 0.92, sz * 0.1)], fill=c, width=wd, joint='curve')
    return shape(sz, sz, fn, width, color)


def num_circle(n, sz=104, color=OR, seed=0):
    lay = rough_circle(sz, sz, color, 8, seed)
    t = hand_text(str(n), int(sz * 0.62), color, sz)
    im = Image.fromarray(lay); im.alpha_composite(Image.fromarray(t), ((sz - t.shape[1]) // 2, (sz - t.shape[0]) // 2 - 2))
    return np.asarray(im).copy()


def vline(h, color=INK, width=7):
    def fn(d, c, wd):
        d.line([(10 + 3 * math.sin(i / 50.0), i) for i in range(4, int(h) - 4, 6)], fill=c, width=wd, joint='curve')
    return shape(20, h, fn, width, color)


def left_text(text, size, color, maxw):
    """Chữ viết tay canh trái (nhiều dòng thì từng dòng canh trái)."""
    f = ImageFont.truetype(HANDF, size)
    words, lines, cur = text.split(), [], ''
    for wd in words:
        t = (cur + ' ' + wd).strip()
        if f.getlength(t) > maxw and cur:
            lines.append(cur); cur = wd
        else:
            cur = t
    lines.append(cur)
    lh = int(size * 1.08)
    wmax = int(max(f.getlength(l) for l in lines))
    im = Image.new('RGBA', (wmax + 16, lh * len(lines) + int(size * 0.3)), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for i, l in enumerate(lines):
        d.text((6, i * lh + 2), l, font=f, fill=color + (255,), stroke_width=1, stroke_fill=color + (255,))
    return np.asarray(im).copy()


def fit_text(fn, text, size, color, maxw, maxh, minsize=40):
    """Giảm cỡ chữ đến khi vừa khung."""
    while True:
        lay = fn(text, size, color, maxw)
        if lay.shape[0] <= maxh or size <= minsize:
            return lay
        size -= 4


def build_special(b, k, ox, oy):
    """Ô so sánh 2 cột / các bước / danh sách tick: chữ to ở trên, nội dung vẽ tay lần lượt theo lời đọc."""
    tl = []
    bigsz = 118 if len(b['big']) <= 14 else (100 if len(b['big']) <= 20 else 86)
    big = text_item(b['big'], bigsz, RED, 980)
    big.x, big.y = ox + (CW - big.layer.shape[1]) // 2, oy + 24
    tl.append(big)
    y = oy + 24 + int(big.layer.shape[0] * 0.86)
    if b['small']:
        sm = text_item(b['small'], 66, INK, 980)
        sm.x, sm.y = ox + (CW - sm.layer.shape[1]) // 2, y
        tl.append(sm); y += sm.layer.shape[0]
    ul = mk(underline(min(900, big.layer.shape[1] + 40), RED), ox + (CW - min(900, big.layer.shape[1] + 40)) // 2, y + 4, weight=0.2)
    tl.append(ul)
    top, bottom = y + 70, oy + CH - 30
    items = b['items']
    kind = b['kind']
    if kind == 'danhsach':
        n = len(items); rh = min(170, (bottom - top) / n); fs = int(min(70, rh * 0.5))
        for i, t in enumerate(items):
            ry = top + i * rh
            bx = mk(rough_box(78, INK, 7, k * 7 + i), ox + 80, int(ry + (rh - 78) / 2), weight=0.22)
            lay = fit_text(left_text, t, fs, INK, 780, int(rh - 6))
            tx = mk(lay, ox + 190, int(ry + (rh - lay.shape[0]) / 2), 'text', weight=0.2 + 0.04 * len(t))
            tk = mk(tick_mark(92, BLUE), ox + 82, int(ry + (rh - 78) / 2 - 22), weight=0.22)
            tl += [bx, tx, tk]
    elif kind == 'cacbuoc':
        n = len(items); rh = min(185, (bottom - top) / n); fs = int(min(70, rh * 0.48)); cs = int(min(104, rh * 0.62))
        cx = ox + 150
        for i, t in enumerate(items):
            ry = top + i * rh
            ci = mk(num_circle(i + 1, cs, OR, k * 5 + i), cx - cs // 2, int(ry + (rh - cs) / 2), weight=0.3)
            lay = fit_text(left_text, t, fs, RED if i == n - 1 else INK, 760, int(rh - 6))
            tx = mk(lay, ox + 250, int(ry + (rh - lay.shape[0]) / 2), 'text', weight=0.2 + 0.04 * len(t))
            tl += [ci, tx]
            if i + 1 < n:
                gap0 = int(ry + (rh + cs) / 2) + 6
                gap1 = int(ry + rh + (rh - cs) / 2) - 6
                if gap1 - gap0 > 16:
                    tl.append(mk(vline(gap1 - gap0, GREY, 6), cx - 10, gap0, weight=0.08))
    else:                                                       # so sánh 2 cột
        head = [x.strip() for x in items[0].split('|')]
        if len(head) < 2:
            head = (head + ['', ''])[:2]
        rows = []
        for t in items[1:]:
            parts = [x.strip() for x in t.split('|')]
            crit = ''
            if len(parts) >= 3:
                crit, parts = parts[0], parts[1:3]
            elif ':' in parts[0]:
                crit, parts[0] = [x.strip() for x in parts[0].split(':', 1)]
            parts = (parts + [''])[:2]
            rows.append((crit, parts))
        c1, c2 = ox + 280, ox + 800
        for txt, cx, col in ((head[0], c1, BLUE), (head[1], c2, OR)):
            lay = fit_text(hand_text, txt, 80, col, 470, 130)
            it = mk(lay, cx - lay.shape[1] // 2, top - 20, 'text', weight=0.2 + 0.04 * len(txt))
            tl.append(it)
            uw = min(460, lay.shape[1])
            tl.append(mk(underline(uw, col, 8), cx - uw // 2, top - 20 + lay.shape[0] - 14, weight=0.12))
        htop = top + 130
        tl.append(mk(vline(150, GREY, 6), ox + 530, top - 20, weight=0.06))
        n = max(1, len(rows)); rh = (bottom - htop) / n
        has_crit = any(c for c, _ in rows)
        for i, (crit, (a, bb)) in enumerate(rows):
            ry = htop + i * rh
            vy = ry
            if has_crit and crit:
                cl = fit_text(hand_text, crit, 54, GREY, 900, 70)
                cit = mk(cl, ox + (CW - cl.shape[1]) // 2, int(ry), 'text', weight=0.12 + 0.02 * len(crit))
                # chừa chỗ ngang qua đường kẻ giữa
                tl.append(cit); vy = ry + cl.shape[0] - 6
            room = int(ry + rh - vy - 8)
            fs = int(min(66, room * 0.62))
            if room > 30:
                tl.append(mk(vline(room, GREY, 6), ox + 530, int(vy), weight=0.05))
            for txt, cx in ((a, c1), (bb, c2)):
                lay = fit_text(hand_text, txt, fs, INK, 460, room)
                tl.append(mk(lay, cx - lay.shape[1] // 2, int(vy + (room - lay.shape[0]) / 2), 'text', weight=0.2 + 0.04 * len(txt)))
    return tl, [big], []


def build_cell(b, k, ox, oy, used_color):
    """Trả về (items, focus_box_items, focus_trigger_items)."""
    if b.get('kind'):
        return build_special(b, k, ox, oy)
    if b['cta']:
        its, (iw, ih) = logo_items()
    elif b['image'].startswith('truong/'):
        its, (iw, ih) = photo_items(b['image'], k)
    else:
        its, (iw, ih) = kho_items(b['image'], 600, color=used_color)
    ix, iy = ox + (CW - iw) // 2, oy + 40 + (560 - ih) // 2
    for it in its:
        it.x, it.y = ix, iy
    tl = []
    if b['num']:
        c = rough_circle(130, 130, OR, 9, k)
        tl.append(mk(c, ox + 70, oy + 50, weight=0.35))
        ni = text_item(b['num'], 100, OR); ni.weight = 0.25
        ni.x, ni.y = ox + 135 - ni.layer.shape[1] // 2, oy + 115 - ni.layer.shape[0] // 2 - 6
        tl.append(ni)
    ty = oy + 620
    bigsz = 150 if len(b['big']) <= 10 else (124 if len(b['big']) <= 16 else 100)
    big = text_item(b['big'], bigsz, RED, 960)
    big.x, big.y = ox + (CW - big.layer.shape[1]) // 2, ty
    tl.append(big)
    ty += int(big.layer.shape[0] * 0.86)
    small = None
    if b['small']:
        small = text_item(b['small'], 88 if len(b['small']) <= 22 else 74, INK, 960)
        small.x, small.y = ox + (CW - small.layer.shape[1]) // 2, ty
        tl.append(small)
    items = its[:1] + tl + its[1:]
    # nhấn mạnh tự động
    extra = []
    if b['cta']:
        pass
    elif re.search(r'\d', b['big']) or (small is not None and re.search(r'\d', b['small'])):   # có con số -> khoanh tròn
        tgt = big if re.search(r'\d', b['big']) else small
        w, h = tgt.layer.shape[1] + 90, tgt.layer.shape[0] + 40
        extra.append(mk(rough_circle(w, h, RED, 8, k), tgt.x - 45, tgt.y - 20, weight=0.4))
    elif STRIKE.match(b['big'].strip()) and not used_color:      # chữ to mở đầu bằng "miễn/không/bỏ" -> gạch chéo lên hình
        extra.append(mk(cross(iw - 120, ih - 80), ix + 60, iy + 40, weight=0.4))
    else:                                                          # còn lại: gạch chân chữ to
        lay = underline(big.layer.shape[1] - 10, RED)
        extra.append(mk(lay, big.x + 5, big.y + big.layer.shape[0] - 30, weight=0.3))
    items += extra
    if extra and extra[0].layer.shape[0] > 200 and extra[0].x == ix + 60:  # gạch chéo: phóng vào hình
        fbox, ftrig = its[:1] + extra, extra
    else:
        fbox, ftrig = [big] + extra, [big] + extra
    return items, fbox, ftrig


# =========================================================== phụ đề
def F(sz, w='Bold'):
    f = ImageFont.truetype(A + 'fonts/Montserrat.ttf', sz)
    try:
        f.set_variation_by_name(w)
    except Exception:
        pass
    return f


SUBF = None


def sub_chunks(text, maxw=7):
    words = text.split()
    out, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) >= maxw or (re.search(r'[.,:;?!]$', w) and len(cur) >= 3):
            out.append(cur); cur = []
    if cur:
        if out and len(cur) <= 2:
            out[-1] += cur
        else:
            out.append(cur)
    return out


_subcache = {}


def subtitle_img(words, wi):
    global SUBF
    key = (' '.join(words), wi)
    if key in _subcache:
        return _subcache[key]
    if SUBF is None:
        SUBF = F(52, 'Bold')
    f = SUBF
    d = ImageDraw.Draw(Image.new('L', (1, 1)))
    sp = d.textlength(' ', font=f)
    ws = [d.textlength(w, font=f) for w in words]
    tw = sum(ws) + sp * (len(words) - 1)
    scale = min(1.0, 880 / (tw + 80))
    im = Image.new('RGBA', (int(tw) + 80, 104), (0, 0, 0, 0)); dd = ImageDraw.Draw(im)
    dd.rounded_rectangle((0, 0, im.width - 1, 103), radius=26, fill=(255, 255, 255), outline=(226, 220, 208), width=3)
    x = 40
    for i, (w, ww) in enumerate(zip(words, ws)):
        if i == wi:
            dd.rounded_rectangle((x - 10, 16, x + ww + 10, 88), radius=12, fill=OR)
            dd.text((x, 22), w, font=f, fill='white')
        else:
            dd.text((x, 22), w, font=f, fill=INK)
        x += ww + sp
    if scale < 1:
        im = im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS)
    a = np.asarray(im).copy()
    _subcache[key] = a
    return a


# =========================================================== khung cố định
def _icon(kind, size=96, color=RED):
    im = Image.new('RGBA', (size, size), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.ellipse((0, 0, size - 1, size - 1), fill=(255, 255, 255, 255), outline=(226, 220, 208), width=3)
    c, r = size / 2, size * 0.26
    if kind == 'tim':
        d.ellipse((c - r, c - r * 0.75, c, c + r * 0.25), fill=color); d.ellipse((c, c - r * 0.75, c + r, c + r * 0.25), fill=color)
        d.polygon([(c - r * 0.97, c - r * 0.1), (c + r * 0.97, c - r * 0.1), (c, c + r * 1.05)], fill=color)
    elif kind == 'luu':
        d.polygon([(c - r * 0.7, c - r), (c + r * 0.7, c - r), (c + r * 0.7, c + r), (c, c + r * 0.45), (c - r * 0.7, c + r)], fill=OR)
    elif kind == 'chiase':
        d.polygon([(c + r, c - r * 0.1), (c + r * 0.1, c - r * 0.9), (c + r * 0.1, c + r * 0.7)], fill=BLUE)
        d.line([(c + r * 0.2, c - r * 0.1), (c - r * 0.3, c - r * 0.05), (c - r * 0.8, c + r * 0.5), (c - r * 0.9, c + r)], fill=BLUE, width=int(size * 0.09), joint='curve')
    else:                                                      # theo dõi: người + dấu cộng
        d.ellipse((c - r * 0.9, c - r * 0.95, c - r * 0.1, c - r * 0.15), fill=INK)
        d.pieslice((c - r * 1.3, c - r * 0.05, c + r * 0.3, c + r * 1.55), 180, 360, fill=INK)
        d.rectangle((c + r * 0.35, c - r * 0.12, c + r * 1.15, c + r * 0.12), fill=RED)
        d.rectangle((c + r * 0.62, c - r * 0.4, c + r * 0.88, c + r * 0.4), fill=RED)
    return im


def pop_sound(sr, k):
    """Tiếng "tách" ngắn khi biểu tượng bật ra (cao dần theo thứ tự)."""
    n = int(0.09 * sr); t = np.arange(n) / sr
    f = 1500 + 180 * k
    tone = np.sin(2 * np.pi * (f * t - 2500 * t * t)) * np.exp(-t * 55)
    click = np.random.default_rng(k).standard_normal(n) * np.exp(-t * 400) * 0.35
    return ((tone + click) * 0.5).astype(np.float32)


def whoosh(sr, dur=0.55):
    """Tiếng vút nhẹ (nhiễu lọc, to dần rồi nhỏ dần)."""
    n = int(dur * sr); t = np.arange(n) / n
    rng = np.random.default_rng(7)
    x = rng.standard_normal(n).astype(np.float32)
    k = 1 + (np.sin(np.pi * t) * 60).astype(int)                   # lọc thông thấp thay đổi theo thời gian
    cs = np.cumsum(np.concatenate([[0], x]))
    idx = np.arange(n)
    lo = np.maximum(0, idx - k)
    y = (cs[idx + 1] - cs[lo]) / (idx + 1 - lo)
    env = np.sin(np.pi * t) ** 2
    y = y * env
    return (y / (np.abs(y).max() + 1e-6) * 0.16).astype(np.float32)


# =========================================================== nhạc nền
def music_bed(key, voice, sr, vol=50):
    """Nhạc nền đủ dài bằng voice, nhỏ dần khi có lời (ducking), vào/ra êm.
    vol 0..100: 50 = nhạc nhỏ hơn giọng khoảng 17 dB (chuẩn video nói)."""
    folder = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets', 'nhac')
    path = None
    for f in sorted(os.listdir(folder)) if os.path.isdir(folder) else []:
        if os.path.splitext(f)[0] == key and not f.startswith(('.', '_')):
            path = os.path.join(folder, f); break
    if not path:
        log('Không thấy nhạc', key); return None
    raw = subprocess.run([FF, '-v', 'error', '-i', path, '-f', 's16le', '-ac', '1', '-ar', str(sr), '-'], capture_output=True).stdout
    m = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    if len(m) < sr:
        return None
    n = len(voice)
    tu_soan = key in ('nhe_nhang', 'tuoi_sang', 'tram_lang')
    if tu_soan:                                                    # vòng lặp liền mạch sẵn
        reps = n // len(m) + 1
        bed = np.tile(m, reps)[:n]
    else:                                                          # nhạc tải lên: nối vòng có đan chéo 1,5 giây
        xf = int(1.5 * sr); bed = m.copy()
        while len(bed) < n:
            r = np.linspace(0, 1, xf, dtype=np.float32)
            bed = np.concatenate([bed[:-xf], bed[-xf:] * (1 - r) + m[:xf] * r, m[xf:]])
        bed = bed[:n]
    fi, fo = int(0.8 * sr), int(2.2 * sr)
    bed[:fi] *= np.linspace(0, 1, fi); bed[-fo:] *= np.linspace(1, 0, fo)
    # độ to: so với giọng đọc (đo trên đoạn có lời)
    win = int(0.05 * sr)
    env = np.sqrt(np.convolve(voice ** 2, np.ones(win) / win, mode='same'))
    act = env > 0.02
    v_rms = float(np.sqrt((voice[act] ** 2).mean())) if act.any() else 0.1
    m_rms = float(np.sqrt((bed[bed != 0] ** 2).mean())) + 1e-9
    rel_db = -17 + (float(vol) - 50) * 0.24
    bed *= v_rms * 10 ** (rel_db / 20) / m_rms
    # nhỏ nhạc khi đang nói (khoảng 6 dB), lên lại từ từ trong khoảng lặng
    a = np.clip(env / 0.04, 0, 1)
    k = int(0.35 * sr)
    a = np.convolve(a, np.ones(k) / k, mode='same')
    bed *= 1 - 0.5 * np.clip(a * 1.6, 0, 1)
    return bed.astype(np.float32)


ICONS = ['tim', 'luu', 'chiase', 'theodoi']
MIX = [None]
VOICE_ONLY = [None]
POP0, POPD = 0.35, 0.34                                            # biểu tượng đầu bật sau 0.35s, cách nhau 0.34s


def draw_icons(fr, dt, size=150):
    """Vẽ 4 biểu tượng tim / lưu / chia sẻ / theo dõi bật lần lượt (dt = giây kể từ lúc bắt đầu đoạn cuối)."""
    gap = 70
    tw = len(ICONS) * size + (len(ICONS) - 1) * gap
    x0, cy = (W - tw) // 2, 1250
    for i, k in enumerate(ICONS):
        u = dt - (POP0 + i * POPD)
        if u <= 0:
            continue
        sc = 1.18 * ease(u / 0.16) if u < 0.16 else 1.18 - 0.18 * ease((u - 0.16) / 0.14) if u < 0.3 else 1.0
        if sc <= 0.05:
            continue
        key = (k, int(sc * 100))
        im = _ICON_CACHE.get(key)
        if im is None:
            big = _icon(k, size * 2)
            sh = Image.new('RGBA', (size * 2 + 40, size * 2 + 40), (0, 0, 0, 0))
            ImageDraw.Draw(sh).ellipse((20, 30, size * 2 + 20, size * 2 + 30), fill=(0, 0, 0, 60))
            sh = sh.filter(ImageFilter.GaussianBlur(10)); sh.alpha_composite(big, (20, 20))
            s2 = max(8, int((size + 20) * sc))
            im = np.asarray(sh.resize((s2, s2), Image.LANCZOS)).copy()
            _ICON_CACHE[key] = im
        cx = x0 + i * (size + gap) + size // 2
        over(fr, im, cx - im.shape[1] // 2, cy - im.shape[0] // 2)


_ICON_CACHE = {}


def top_band():
    band = np.zeros((300, W, 4), np.uint8); band[:, :, :3] = PAPER
    al = np.ones(300, np.float32); al[230:] = np.linspace(1, 0, 70)
    band[:, :, 3] = (al[:, None] * 255).astype(np.uint8)
    im = Image.fromarray(band)
    logo = Image.open(A + 'logo.png').convert('RGBA'); logo.thumbnail((240, 122))
    im.alpha_composite(logo, (64, 140))
    d = ImageDraw.Draw(im); f = F(34, 'Bold'); t = 'CHUYỆN DU HỌC'; tw = d.textlength(t, font=f)
    d.rounded_rectangle((W - 170 - tw - 60, 164, W - 170, 226), radius=31, fill=BLUE)
    d.text((W - 170 - tw - 30, 172), t, font=f, fill='white')
    return np.asarray(im).copy()


def bottom_band():
    band = np.zeros((560, W, 4), np.uint8); band[:, :, :3] = PAPER
    al = np.ones(560, np.float32); al[:90] = np.linspace(0, 1, 90)
    band[:, :, 3] = (al[:, None] * 255).astype(np.uint8)
    return band


def ease(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)


def lerp(a, b, u):
    return tuple(x + (y - x) * u for x, y in zip(a, b))


# =========================================================== chương = một tấm bảng
class Chapter:
    def __init__(self, blocks, first, last):
        self.blocks = blocks
        n = len(blocks)
        self.cols = COLS if n > 4 else 2
        self.rows = math.ceil(n / self.cols)
        self.snake = []
        for i in range(n):
            r, c = divmod(i, self.cols)
            self.snake.append((r, c if r % 2 == 0 else self.cols - 1 - c))
        self.BW = CW * self.cols + GX * (self.cols - 1)
        self.BH = CH * self.rows + GY * (self.rows - 1)
        self.first, self.last = first, last
        self.board = paper(self.BW, self.BH, seed=len(blocks) + 3)
        self.items, self.focus, self.conns = [], {}, {}

    def origin(self, k):
        r, c = self.snake[k]
        return c * (CW + GX), r * (CH + GY)

    def center(self, k):
        ox, oy = self.origin(k)
        return ox + CW / 2, oy + CH / 2

    def build(self, n_color):
        self.cells = []
        for k, b in enumerate(self.blocks):
            ox, oy = self.origin(k)
            col = (self.first and k == 0) or (k in n_color)
            items, fb, ft = build_cell(b, k, ox, oy, col)
            self.cells.append(items)
            self.focus[k] = (fb, ft)
            if k > 0:
                (r0, c0), (r1, c1) = self.snake[k - 1], self.snake[k]
                px, py = self.origin(k - 1)
                if r0 == r1:
                    y = py + 330
                    a = (px + CW - 60, y, ox + 60, y) if c1 > c0 else (px + 60, y, ox + CW - 60, y)
                else:
                    x = px + CW // 2 + (300 if c0 == self.cols - 1 else -300)
                    a = (x, py + CH - 30, x, oy + 40)
                self.conns[k] = arrow(*a)
        self.all = [it for c in self.cells for it in c] + list(self.conns.values())

    def schedule(self, times):
        """times[k] = (bắt đầu nói, hết nói) của ô k. Gán thời gian cho từng nét + sự kiện phóng to."""
        self.starts, self.ends = [], []
        n = len(self.blocks)
        for k in range(n):
            if k == 0:
                self.starts.append(self.t_begin)
            elif self.blocks[k]['cta']:
                self.starts.append(times[k][0] - 0.55)
            else:
                self.starts.append(times[k][0] - 0.45)
        for k in range(n):
            if k + 1 < n and not self.blocks[k + 1]['cta']:
                self.ends.append(self.starts[k + 1])
            else:
                self.ends.append(times[k][1] + 0.35)
        self.fev = {}
        for k, items in enumerate(self.cells):
            hook = self.first and k == 0
            if hook:                                            # chữ ô đầu hiện sẵn: giữ người xem từ giây đầu
                txt = [it for it in items[1:] if it.kind == 'line' and it.weight > 0.31 and it.layer.shape[0] > 60 and it.hand]
                for it in txt:
                    it.t0 = it.t1 = -1.0
                draw = [it for it in items if it not in txt]
                win0, win1 = self.starts[0] + 0.05, self.ends[0] - 0.4
            else:
                draw = items
                win0, win1 = self.starts[k] + (0.5 if k > 0 else 0.15), self.ends[k] - 0.3
                if k in self.conns:
                    c = self.conns[k]; c.t0, c.t1 = self.starts[k] + 0.05, self.starts[k] + 0.45
            tot = sum(it.weight for it in draw) or 1
            span = max(0.8, win1 - win0)
            rate = min(1.0, span / (tot * 0.55)) * 0.55
            t = win0
            for it in draw:
                d = it.weight * rate
                it.t0, it.t1 = t, t + d
                t += d
            fb, ft = self.focus[k]
            if ft and not self.blocks[k]['cta']:
                x0 = min(i.x for i in fb); y0 = min(i.y for i in fb)
                x1 = max(i.x + i.layer.shape[1] for i in fb); y1 = max(i.y + i.layer.shape[0] for i in fb)
                fs = max(1.3, min(1.75, 0.8 * min(W / max(1, x1 - x0), 1000 / max(1, y1 - y0))))
                f0 = max(0.0, min(i.t0 for i in ft)) - 0.15
                f1 = min(max(i.t1 for i in ft) + 0.9, self.ends[k] - 0.45)
                if f1 - f0 > 0.6:
                    self.fev[k] = (f0, f1, (x0 + x1) / 2, (y0 + y1) / 2, fs)
        self.s_full = min(1000 / self.BW, 1080 / self.BH)
        for it in self.all:
            if it.t0 < 0:
                over(self.board, it.layer, it.x, it.y); it.baked = True

    def camera(self, t):
        full = (self.BW / 2, self.BH / 2, self.s_full)
        n = len(self.blocks)
        z0 = self.ends[-1]
        cta = self.blocks[-1]['cta']
        last_main = n - 2 if cta else n - 1
        if cta and self.starts[n - 1] - 0.0 <= t:                   # ô kết: vào viết lời kêu gọi rồi lùi ra
            zin = self.starts[n - 1]
            if t < zin + 0.55:
                return lerp(full, self.center(n - 1) + (1.0,), ease((t - (zin)) / 0.55))
            if t < self.ends[n - 1]:
                return self.center(n - 1) + (1.0,)
            return self.center(n - 1) + (1.0,)                    # giữ máy ở ô kết để đọc rõ hotline
        if t >= self.ends[last_main]:
            zout = self.ends[last_main]
            return lerp(self.center(last_main) + (1.0,), full, ease((t - zout) / 1.1))
        k = max(i for i, s in enumerate(self.starts) if s <= t + 1e-6)
        dur = max(0.5, self.ends[k] - self.starts[k])
        c = self.center(k) + (1.0 + 0.04 * ease((t - self.starts[k]) / dur),)
        if k > 0 and t < self.starts[k] + 0.5:
            return lerp(self.center(k - 1) + (1.0,), self.center(k) + (1.0,), ease((t - self.starts[k]) / 0.5))
        fe = self.fev.get(k)
        if fe:
            f0, f1, fx, fy, fs = fe
            if f0 <= t <= f1 + 0.4:
                w = 1 - (1 - min(1.0, (t - f0) / 0.32)) ** 3
                if t > f1:
                    w *= 1 - ease((t - f1) / 0.4)
                c = lerp(c, (fx, fy, fs), w)
        return c

    def frame(self, t):
        """Trả về (khung hình RGB, vị trí tay hoặc None)."""
        for it in self.all:
            if not it.baked and it.t1 <= t and it.t0 >= 0:
                over(self.board, it.layer, it.x, it.y); it.baked = True
        work = self.board
        active = [it for it in self.all if not it.baked and it.t0 <= t < it.t1]
        if active:
            work = self.board.copy()
            for it in active:
                over(work, it.part((t - it.t0) / max(1e-3, it.t1 - it.t0)), it.x, it.y)
        cx, cy, s = self.camera(t)
        if abs(s - 1.0) < 1e-4:
            x0, y0 = int(cx - SCX), int(cy - SCY)
            fr = np.full((H, W, 3), PAPER, np.uint8)
            sx0, sy0 = max(0, x0), max(0, y0)
            sx1, sy1 = min(self.BW, x0 + W), min(self.BH, y0 + H)
            if sx1 > sx0 and sy1 > sy0:
                fr[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0] = work[sy0:sy1, sx0:sx1]
        else:
            M = np.float32([[s, 0, SCX - cx * s], [0, s, SCY - cy * s]])
            fr = cv2.warpAffine(work, M, (W, H), flags=cv2.INTER_AREA if s < 1 else cv2.INTER_LINEAR,
                                borderMode=cv2.BORDER_CONSTANT, borderValue=PAPER)
        hand = None
        if s >= 0.9:
            for it in active:
                if it.hand:
                    p = (t - it.t0) / max(1e-3, it.t1 - it.t0)
                    px, py = stroke.pen_at(it.pen, p)
                    lift = stroke.pen_lift(it.pen, p) if it.kind == 'color' else 0.0
                    hand = (it.kind, SCX + (it.x + px - cx) * s, SCY + (it.y + py - cy) * s, lift)
        return fr, hand


# =========================================================== ảnh bìa cho TikTok / Reels / Shorts
def make_cover(b, title, outpath):
    """Ảnh bìa 9:16. Lưới hồ sơ TikTok chỉ hiện phần giữa 3:4 (y 240..1680), nên chữ và hình đặt gọn trong đó;
    đáy phần đó tối dần để số lượt xem màu trắng đọc rõ."""
    im = Image.fromarray(paper(W, H, seed=7)).convert('RGBA')
    d = ImageDraw.Draw(im)
    # nhãn chủ đề
    t = KB.khong_dau(title + ' ' + b['say'])
    tag = 'DU HỌC ĐÀI LOAN' if 'dai loan' in t else ('DU HỌC HÀN QUỐC' if ('han quoc' in t or 'topik' in t) else 'CHUYỆN DU HỌC')
    if b.get('image', '').startswith('truong/') or re.search(r'\btap \d+', t):
        tag = 'MỖI NGÀY MỘT TRƯỜNG'
    f = F(46, 'ExtraBold'); tw = d.textlength(tag, font=f)
    d.rounded_rectangle(((W - tw) / 2 - 36, 300, (W + tw) / 2 + 36, 376), radius=38, fill=BLUE)
    d.text(((W - tw) / 2, 310), tag, font=f, fill='white')
    # tiêu đề viết tay thật to
    big = hand_text(b['big'], 190 if len(b['big']) <= 10 else 150, RED, 980)
    y = 410
    im.alpha_composite(Image.fromarray(big), ((W - big.shape[1]) // 2, y)); y += int(big.shape[0] * 0.9)
    if b['small']:
        sm = hand_text(b['small'], 104, INK, 980)
        im.alpha_composite(Image.fromarray(sm), ((W - sm.shape[1]) // 2, y)); y += sm.shape[0]
    # hình màu
    if b.get('image') and b['image'] != 'logo' and not b['image'].startswith('@'):
        pic = Image.open(A + (b['image'] if b['image'].startswith('truong/') else 'kho/' + b['image'] + '.png')).convert('RGBA')
        room = 1560 - y - 20
        k = min(900 / pic.width, room / pic.height)
        if k > 0.2:
            pic = pic.resize((int(pic.width * k), int(pic.height * k)), Image.LANCZOS)
            im.alpha_composite(pic, ((W - pic.width) // 2, y + 10))
    # đáy tối dần (chỗ TikTok in số lượt xem) + logo
    g = np.zeros((H, W, 4), np.uint8); g[:, :, :3] = (24, 34, 70)
    al = np.zeros(H, np.float32); al[1440:1700] = np.linspace(0, 0.78, 260); al[1700:] = 0.78
    g[:, :, 3] = (al[:, None] * 255).astype(np.uint8)
    im.alpha_composite(Image.fromarray(g))
    logo = Image.open(A + 'logo.png').convert('RGBA'); logo.thumbnail((170, 150))
    im.alpha_composite(logo, (W - logo.width - 60, 1500))
    im.convert('RGB').save(outpath, quality=92)
    return outpath


# =========================================================== tự kiểm tra video sau khi làm
def qa_check(job, blocks, chapters, timeline, out_mp4, total, sr, tail):
    """Trả về danh sách lỗi/lưu ý (rỗng = ổn)."""
    out = []
    # 1) khoảng lặng: đoạn không có lời quá dài (trừ phần kết), và đoạn im hẳn (kể cả nhạc)
    try:
        v = VOICE_ONLY[0]; m = MIX[0]
        win = int(0.05 * sr)
        def gaps(x, thr, min_len):
            e = np.sqrt(np.convolve(x ** 2, np.ones(win) / win, mode='same'))
            quiet = e < thr
            res, i, n = [], int(LEAD * sr), int((total - tail) * sr)
            while i < n:
                if quiet[i]:
                    j = i
                    while j < n and quiet[j]:
                        j += 1
                    if (j - i) / sr >= min_len:
                        res.append((i / sr, j / sr))
                    i = j
                else:
                    i += 1
            return res
        for a, b in gaps(m, 0.003, 1.0):
            out.append(f'Im lặng hoàn toàn {b - a:.1f} giây ở giây {a:.0f}. Nên bật nhạc nền hoặc kiểm tra lại.')
        speech = [(a, b) for a, b in gaps(v, 0.01, 2.4)]
        for a, b in speech:
            out.append(f'Không có lời đọc {b - a:.1f} giây ở giây {a:.0f}.')
    except Exception as e:
        log('Không kiểm được âm thanh:', e)
    # 2) chữ / hình tràn khỏi ô
    for ch in chapters:
        for k, items in enumerate(ch.cells):
            ox, oy = ch.origin(k)
            for it in items:
                h, w = it.layer.shape[:2]
                if it.x < ox - 12 or it.y < oy - 12 or it.x + w > ox + CW + 12 or it.y + h > oy + CH + 12:
                    out.append(f'Ô "{ch.blocks[k]["big"]}": chữ hoặc hình bị tràn khỏi ô. Nên rút ngắn chữ.'); break
    # 3) hình lặp lại
    seen = {}
    for b in blocks:
        im = b.get('image') or ''
        if im and im != 'logo' and not im.startswith('@'):
            seen.setdefault(im, []).append(b['big'])
    for im, bs in seen.items():
        if len(bs) > 1:
            out.append(f'Hình "{im}" dùng {len(bs)} lần (ô: {", ".join(bs)}). Nên đổi hình cho đỡ lặp.')
    # 4) con số trên bảng không có trong phần KIỂM TRA nguồn (nếu kịch bản có phần này)
    raw = job.get('script', '')
    mk_ = re.search(r'(?m)^\s*(KIỂM TRA|KIEM TRA)\b(.*)', raw, re.S)
    if mk_:
        src = mk_.group(0)
        srcn = re.sub(r'[.,\s]', '', src)
        for b in blocks:
            if b['cta']:
                continue
            for num in re.findall(r'\d[\d.,]*', b['big'] + ' ' + b['small'] + ' ' + ' '.join(b.get('items') or [])):
                key = re.sub(r'[.,]', '', num)
                if len(key) >= 2 and key not in srcn:
                    out.append(f'Con số "{num}" (ô "{b["big"]}") không thấy trong phần KIỂM TRA nguồn. Kiểm tra lại trước khi đăng.')
    # 5) file video: đủ độ dài, có tiếng
    try:
        r = subprocess.run([FF, '-v', 'error', '-i', out_mp4, '-map', '0:a:0', '-f', 'null', '-'], capture_output=True, text=True)
        info = subprocess.run([FF, '-i', out_mp4], capture_output=True, text=True).stderr
        md = re.search(r'Duration: (\d+):(\d+):([\d.]+)', info)
        dur = int(md.group(1)) * 3600 + int(md.group(2)) * 60 + float(md.group(3)) if md else 0
        if abs(dur - total) > 1.0:
            out.append(f'Video dài {dur:.1f} giây, lệch so với dự tính {total:.1f} giây.')
        if 'Audio' not in info:
            out.append('Video không có tiếng.')
        if r.returncode != 0 or r.stderr.strip():
            out.append('File video có lỗi khi đọc lại. Nên làm lại video.')
    except Exception as e:
        log('Không kiểm được file:', e)
    return out


# =========================================================== chính
def make(job, outdir):
    os.makedirs(outdir, exist_ok=True)
    work = os.path.join(outdir, 'tmp'); os.makedirs(work, exist_ok=True)
    d = KB.parse(job.get('script', ''))
    blocks = [b for b in d['blocks'] if b['say'] or b['big']]
    if not blocks:
        raise RuntimeError('Kịch bản trống.')
    if not any(b['cta'] for b in blocks):
        blocks.append({'big': 'Inbox Du Học Hải Dương', 'small': '', 'num': None, 'img': 'logo', 'cta': True,
                       'say': 'Cần tư vấn, inbox Du Học Hải Dương nhé.'})
    cta = [b for b in blocks if b['cta']][-1]
    blocks = [b for b in blocks if not b['cta']] + [cta]           # ô kết luôn ở cuối
    used = []
    school = d.get('school') or job.get('school') or ''
    for b in blocks:
        b['image'] = 'logo' if b['cta'] else ('@' + b['kind'] if b.get('kind') else KB.pick_image(b, used, school))
        used.append(b['image'])
    if school:                                                     # ảnh thật chưa dùng: đặt vào các ô chưa có ảnh trường
        rest = [p['file'] for p in KB.school_photos(school).values() if p['file'] not in used and not p['logo']]
        if rest and not blocks[0].get('img') and not blocks[0].get('kind') and not blocks[0]['image'].startswith('truong/'):
            blocks[0]['image'] = rest.pop(0)                       # mở đầu bằng ảnh thật của trường
        for i, b in enumerate(blocks[1:-1], start=1):
            if not rest:
                break
            if not b.get('img') and not b.get('kind') and not b['image'].startswith('truong/') and i % 3 == 1:
                b['image'] = rest.pop(0)
    log('Số ô:', len(blocks))
    # ---- giọng đọc
    phone = (job['phone'] if 'phone' in job else DEFAULT_PHONE).strip()
    want_cta = job.get('cta', True)
    last = blocks[-1]
    if want_cta or phone:                                          # ô kết luôn: Inbox Du Học Hải Dương + hotline
        last['big'] = 'Inbox Du Học Hải Dương'
        last['small'] = phone or last['small']
    if want_cta:                                                   # tự thêm lời nhắc thả tim / lưu / theo dõi nếu chưa có
        low = last['say'].lower()
        if 'theo dõi' not in low and 'thả tim' not in low:
            last['say'] = last['say'].rstrip() + ' Thả tim, lưu video và theo dõi kênh để biết thêm nhiều thông tin hữu ích nhé.'
    say_txt = [clean_say(b['say']) for b in blocks]
    wavs = tts_all(say_txt, job.get('voice') or d.get('voice') or 'auto:nam', work)
    clips = [trim(read_wav(w)) for w in wavs]
    # ---- chia chương
    main = blocks[:-1]
    nch = max(1, math.ceil(len(main) / PER_CHAPTER))
    per = math.ceil(len(main) / nch) if main else 0
    chapters = []
    for c in range(nch):
        part = main[c * per:(c + 1) * per]
        if c == nch - 1:
            part = part + [blocks[-1]]
        chapters.append(Chapter(part, c == 0, c == nch - 1))
    # ---- dòng thời gian âm thanh
    sr = 44100
    t = LEAD
    timeline = []                                                  # (block index, start, end)
    sfx = []
    bi = 0
    audio = [np.zeros(int(LEAD * sr), np.float32)]
    for ci, ch in enumerate(chapters):
        ch.t_begin = t - (LEAD if ci == 0 else 0.0)
        times = []
        for k, b in enumerate(ch.blocks):
            if b['cta']:
                sfx.append(t)
                pad = np.zeros(int(OVERVIEW * sr), np.float32); audio.append(pad); t += OVERVIEW
            clip = clips[bi]
            times.append((t, t + len(clip) / sr))
            timeline.append((bi, t, t + len(clip) / sr))
            audio.append(clip); t += len(clip) / sr
            audio.append(np.zeros(int(GAP * sr), np.float32)); t += GAP
            bi += 1
        if not ch.last:
            sfx.append(t)                                          # lùi máy ra
            sfx.append(t + OVERVIEW + 0.45 - 0.55)                 # trượt sang bảng mới
            audio.append(np.zeros(int((OVERVIEW + 0.45) * sr), np.float32)); t += OVERVIEW + 0.45
        ch.times = times
        ch.t_end = t
        log(f'Chương {ci + 1}: {ch.t_begin:.1f}s → {t:.1f}s')
    TAIL = 0.2 + POP0 + 3 * POPD + 1.3 if want_cta else 1.4       # đủ chỗ cho 4 biểu tượng bật ra
    t_icons = t + 0.2                                              # ngay sau câu kêu gọi
    total = t + TAIL
    tail = np.zeros(int(TAIL * sr), np.float32)
    if want_cta:
        for i in range(len(ICONS)):
            a0 = int((0.2 + POP0 + i * POPD) * sr); snd = pop_sound(sr, i)
            tail[a0:a0 + len(snd)] += snd[:len(tail) - a0]
    audio.append(tail)
    mix = np.concatenate(audio)
    for st in sfx:                                                 # tiếng vút nhẹ lấp khoảng lặng khi lùi máy / sang bảng
        a0 = int(st * sr); w_ = whoosh(sr)[:max(0, len(mix) - a0)]
        mix[a0:a0 + len(w_)] += w_
    VOICE_ONLY[0] = mix.copy()
    nhac = job.get('nhac', 'nhe_nhang')
    if nhac and nhac != 'tat':
        bed = music_bed(nhac, mix.copy(), sr, job.get('nhac_vol', 50))
        if bed is not None:
            mix = mix + bed
            log('Nhạc nền:', nhac, 'âm lượng', job.get('nhac_vol', 50))
    MIX[0] = mix
    pcm = (mix.clip(-1, 1) * 32767).astype(np.int16)
    voice_wav = os.path.join(work, 'voice.wav')
    with wave.open(voice_wav, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.tobytes())
    # ---- dựng bảng
    for ci, ch in enumerate(chapters):
        log('Chương', ci + 1, ':', len(ch.blocks), 'ô')
        n = len(ch.blocks)
        colored = {n - 2} if ch.last and n >= 3 else set()
        if job.get('mau') == 'het':                                # tô màu tất cả các ô (trừ ô kết)
            colored = {k for k, b in enumerate(ch.blocks) if not b['cta']}
        ch.build(colored)
        ch.schedule(ch.times)
    # ---- phụ đề: từng cụm, chia thời gian theo độ dài chữ
    subs = []
    for bi_, s0, s1 in timeline:
        chunks = sub_chunks(blocks[bi_]['say'])
        lens = [sum(len(w) + 1 for w in c) for c in chunks]
        tot = sum(lens) or 1
        tt = s0
        for c, ln in zip(chunks, lens):
            d_ = (s1 - s0) * ln / tot
            subs.append((tt, tt + d_, c))
            tt += d_

    def sub_at(tm):
        for i, (a, b_, words) in enumerate(subs):
            nxt = subs[i + 1][0] if i + 1 < len(subs) else total
            if a - 0.05 <= tm < min(nxt, b_ + 0.35):
                wi = min(len(words) - 1, int((tm - a) / max(0.01, b_ - a) * len(words)))
                return words, max(0, wi)
        return None

    # ---- ghi video
    TB, BB = top_band(), bottom_band()
    HAND, HAND_C = load_hand('hand'), load_hand('hand_to')
    out_mp4 = os.path.join(outdir, 'video.mp4')
    n = int(total * FPS)
    ff = subprocess.Popen([FF, '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                           '-i', '-', '-i', voice_wav, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20',
                           '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11',
                           '-shortest', '-movflags', '+faststart', out_mp4], stdin=subprocess.PIPE)
    only = job.get('_frames')
    cover = None
    for fi in ([x if x >= 0 else n + x for x in only] if only else range(n)):
        tm = fi / FPS
        ci = max(i for i, ch in enumerate(chapters) if ch.t_begin <= tm + 1e-6)
        ch = chapters[ci]
        fr, hand = ch.frame(tm)
        if ci + 1 < len(chapters) and tm > ch.t_end - 0.55:        # sang bảng mới: trượt ngang
            u = ease((tm - (ch.t_end - 0.55)) / 0.55)
            nx_, _ = chapters[ci + 1].frame(chapters[ci + 1].t_begin)
            off = int(W * u)
            fr = np.concatenate([fr[:, off:], nx_[:, :off]], axis=1) if off > 0 else fr
            hand = None
        if hand:
            im, sh, tip = HAND if hand[0] != 'color' else HAND_C
            hx, hy = hand[1] - tip[0] + hand[3] * 16, hand[2] - tip[1] - hand[3] * 30
            over(fr, sh, int(hx + 22), int(hy + 30)); over(fr, im, int(hx), int(hy))
        over(fr, TB, 0, 0); over(fr, BB, 0, 1360)
        s = sub_at(tm)
        if s:
            sb = subtitle_img(*s)
            over(fr, sb, 520 - sb.shape[1] // 2, SUB_Y)
        if want_cta and tm > t_icons:                              # 4 biểu tượng bật lần lượt + tiếng tách
            draw_icons(fr, tm - t_icons)
        cv2.rectangle(fr, (80, 1600), (960, 1612), (230, 225, 215), -1)
        cv2.rectangle(fr, (80, 1600), (80 + max(12, int(880 * min(1, tm / total))), 1612), OR, -1)
        if only:
            Image.fromarray(fr).resize((540, 960)).save(os.path.join(outdir, f'thu_{fi:05d}.jpg'), quality=85)
            continue
        ff.stdin.write(fr.tobytes())
        if cover is None and tm >= 2.6:
            cover = fr.copy()
        if fi % 300 == 0:
            log(f'Khung {fi}/{n}')
    ff.stdin.close(); ff.wait()
    title = d.get('title') or blocks[0]['big']
    try:
        make_cover(blocks[0], title, os.path.join(outdir, 'bia.jpg'))
    except Exception as e:                                         # bìa lỗi: dùng khung hình trong video
        log('Không vẽ được bìa:', e)
        if cover is not None:
            Image.fromarray(cover).save(os.path.join(outdir, 'bia.jpg'), quality=88)
    kiem_tra = qa_check(job, blocks, chapters, timeline, out_mp4, total, sr, TAIL)
    slug = re.sub(r'[^a-z0-9]+', '-', KB.khong_dau(title)).strip('-')[:60] or 'video'
    info = {'ok': True, 'file': f'{slug}.mp4', 'title': title, 'source': d.get('source', ''),
            'seconds': round(total, 1), 'cells': len(blocks), 'images': [b['image'] for b in blocks],
            'warnings': d['warnings'], 'voice': USED_VOICE[0] or job.get('voice') or 'auto:nam', 'voices': VOICES,
            'script': job.get('script', '')[:60000], 'kiem_tra': kiem_tra, 'nhac': job.get('nhac', 'nhe_nhang')}
    json.dump(info, open(os.path.join(outdir, 'info.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    log('Xong', info)
    return info


if __name__ == '__main__':
    job = json.load(open(sys.argv[1], encoding='utf-8'))
    out = sys.argv[2] if len(sys.argv) > 2 else 'out'
    try:
        make(job, out)
    except Exception as e:
        import traceback; traceback.print_exc()
        os.makedirs(out, exist_ok=True)
        json.dump({'ok': False, 'error': str(e)[:1500]}, open(os.path.join(out, 'info.json'), 'w', encoding='utf-8'),
                  ensure_ascii=False)
        sys.exit(1)
