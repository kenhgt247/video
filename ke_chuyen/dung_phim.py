# -*- coding: utf-8 -*-
"""Dựng phim người que từ kịch bản.  python ke_chuyen/dung_phim.py job.json out
job.json = {"id": "...", "script": "...", "kenh": "...", "nhac_vol": 50}
FAKE_TTS=1: thử nhanh không cần giọng đọc."""
import base64, difflib, json, os, re, subprocess, sys, time, unicodedata
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter, resample_poly

HERE = os.path.dirname(os.path.abspath(__file__)); GOC = os.path.dirname(HERE); SR = 44100; FPS = 30
FF = os.environ.get('FFMPEG', 'ffmpeg')
def log(*a): print(*a, flush=True)

# ---------------- lời đọc ----------------
def phat_am():
    try: d = json.load(open(os.path.join(GOC, 'engine', 'phat_am.json'), encoding='utf-8'))
    except Exception: d = {}
    mp = {k.strip().lower(): v.strip() for k, v in d.items() if k.strip() and v.strip()}
    rx = re.compile(r'(?<!\w)(' + '|'.join(re.escape(k) for k in sorted(mp, key=len, reverse=True)) + r')(?!\w)', re.I) if mp else None
    return rx, mp
def sach(t, rx, mp):
    if rx: t = rx.sub(lambda m: mp.get(m.group(1).lower(), m.group(1)), t)
    t = re.sub(r'(\d)\.(\d{3})(?!\d)', r'\1\2', t); t = re.sub(r'(\d)\.(\d{3})(?!\d)', r'\1\2', t)
    t = re.sub(r'(\d)\s*%', r'\1 phần trăm', t); t = re.sub(r'(\d)\s*[–-]\s*(\d)', r'\1 đến \2', t)
    t = t.replace('…', ', ').replace('...', ', ').replace('–', ', ').replace('—', ', ').replace('&', ' và ')
    t = re.sub(r'["“”\[\]{}<>#|_~^@*()]', ' ', t); t = re.sub(r'\s*,\s*([.!?])', r'\1', t)
    return re.sub(r'\s+', ' ', re.sub(r'(\s*,\s*){2,}', ', ', t)).strip(' ,')
def tron(s):
    s = unicodedata.normalize('NFC', s.lower()); s = re.sub(r'[^\w\s]', ' ', s); return ' '.join(s.split())

_SO = {'một': '1', 'hai': '2', 'ba': '3', 'bốn': '4', 'năm': '5', 'sáu': '6', 'bảy': '7', 'tám': '8', 'chín': '9', 'mười': '10'}
def so_chu(s): return ' '.join(_SO.get(w, w) for w in s.split())

# Chỉ dùng giọng miền Bắc: giọng Nam/Trung đổi sang giọng Bắc cùng giới
GIONG_BAC = ['Hải Đăng', 'Quốc Tuấn', 'Phạm Tuyên', 'Xuân Vĩnh', 'Thiện Minh', 'Thanh Bình', 'Minh Đức', 'Thiền Tâm Đức', 'Adam bựa',
             'Đoan Trang', 'Ngọc Huyền', 'Trúc Ly', 'Ngọc Linh', 'Quỳnh Anh', 'Mai Anh']
DOI_BAC = {'Quang Sơn': 'Phạm Tuyên', 'Thái Sơn': 'Thiện Minh', 'Minh Triết': 'Minh Đức', 'Đức Trí': 'Thanh Bình', 'Adam': 'Hải Đăng',
           'Ngọc Trân': 'Trúc Ly', 'Thùy Dung': 'Mai Anh', 'Thục Đoan': 'Ngọc Linh', 'Mỹ Duyên': 'Quỳnh Anh', 'Kim Thanh': 'Đoan Trang'}
def giong_bac(g):
    g = (g or '').strip()
    if g in GIONG_BAC: return g
    for k, v in DOI_BAC.items():
        if k.lower() == g.lower(): return v
    return g if any(b.lower() in g.lower() for b in GIONG_BAC) else 'Thiện Minh'

# Giọng Boong nhân bản từ Boong-Studio (ke_chuyen/giong_boong/voices.json): tên giọng là "boong_…"
BOONG_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'giong_boong')
def giong_boong():
    try: return {x['name']: x for x in json.load(open(os.path.join(BOONG_DIR, 'voices.json'), encoding='utf-8'))}
    except Exception: return {}

def doc_giong(loi, work):
    """Đọc mỗi câu vài lượt, cho Whisper nghe lại, giữ lượt rõ chữ nhất."""
    rx, mp = phat_am(); ra = []
    if os.environ.get('FAKE_TTS'):
        for l in loi:
            n = int(SR * max(.8, len(l['loi'].split()) / 4.4)); t = np.arange(n) / SR
            ra.append((np.sin(2 * np.pi * 170 * t) * .12 * np.abs(np.sin(t * 13))).astype(np.float32))
        return ra, []
    from vieneu import Vieneu
    try: tts = Vieneu(precision='fp32')
    except TypeError: tts = Vieneu()
    ds = [str(x[1] if isinstance(x, (list, tuple)) else x) for x in tts.list_preset_voices()]
    BG = giong_boong(); can = {(l.get('giong') or '').strip() for l in loi} & set(BG); thong = {}
    for ten in sorted(can):                                              # chỉ nạp giọng Boong nào kịch bản thật sự dùng
        try:
            x = BG[ten]; tts.add_voice(ten, os.path.join(BOONG_DIR, x['file']), description=x.get('description', ''), gender=x.get('gender', ''))
            thong[ten] = {k: x[k] for k in ('temperature', 'top_k', 'top_p', 'silence_p') if x.get(k) is not None}; log('  nạp giọng', ten)
        except Exception as e: log('  không nạp được giọng', ten, e)
    def noi(chu, g, bieu=0):
        o = dict(thong.get(g, {}))
        if bieu and o.get('temperature'): o['temperature'] = min(1.12, o['temperature'] + .07)   # dialogue read by the narrator: a touch livelier, same voice
        return tts.infer(chu, voice=g, **o)
    LUOT = int(os.environ.get('SO_LUOT', '3')); tep = []; giong_cua = []; cam = []
    for i, l in enumerate(loi):
        chu = sach(l['loi'], rx, mp); gb = (l['giong'] or '').strip() if (l['giong'] or '').strip() in thong else giong_bac(l['giong']); g = gb if gb in thong or gb in ds else next((d for d in ds if gb.lower() in d.lower()), next((d for d in ds if 'Thiện Minh' in d), ds[0])); f = []
        for k in range(LUOT):
            p = os.path.join(work, f'g{i:03d}_{k}.wav')
            try:
                tts.save(noi(chu, g, l.get('bieu')), p)
                if co_tieng(p): f.append(p)
                else: log('  câu không ra tiếng, đọc lại', i, k)
            except Exception as e: log('  lỗi giọng', i, k, e)
        if not f:                                                       # một câu hỏng không được làm hỏng cả phim
            p = os.path.join(work, f'g{i:03d}_im.wav'); n = int(SR * max(1, len(chu.split()) / 4)); wavfile.write(p, SR, np.zeros(n, np.int16)); cam.append(l['loi']); log('  BỎ QUA câu không đọc được:', l['loi'][:60]); f = [p]
        giong_cua.append(g); tep.append((chu, f)); log(f'  giọng {i + 1}/{len(loi)} {g}: {chu[:50]}')
    kt = []; m = None
    try:
        from faster_whisper import WhisperModel
        m = WhisperModel(os.environ.get('WHISPER', 'small'), device='cpu', compute_type='int8')
    except Exception as e: log('Không có Whisper, lấy lượt đầu.', e)
    for i, (chu, f) in enumerate(tep):
        tot, best = -1, f[0]; nghe = ''
        if m:
            q = 0
            while q < len(f):
                p = f[q]; q += 1
                try:
                    a = resample_poly(doc_wav(p), 160, 441).astype(np.float32)      # 44,1 kHz -> 16 kHz
                    s, _ = m.transcribe(np.concatenate([np.zeros(4800, np.float32), a, np.zeros(4800, np.float32)]), language='vi', beam_size=3); n = ' '.join(q.text for q in s).strip()
                except Exception as e: log('Whisper lỗi, bỏ qua kiểm tra:', e); m = None; break
                d = difflib.SequenceMatcher(None, so_chu(tron(chu)), so_chu(tron(n))).ratio()
                if d > tot: tot, best, nghe = d, p, n
                if d > .985: break
                if q == len(f) and tot < .92 and len(f) < LUOT + 3:          # chưa rõ chữ: đọc thêm lượt
                    p2 = os.path.join(work, f'g{i:03d}_{len(f)}.wav')
                    try:
                        tts.save(noi(chu, giong_cua[i]), p2)
                        if co_tieng(p2): f.append(p2)
                        else: break
                    except Exception: break
        if m: log(f'  nghe lại {i + 1}: {tot:.2f} | {nghe}')
        kt.append({'cau': loi[i]['loi'], 'nghe': nghe, 'diem': 0 if loi[i]['loi'] in cam else round(tot, 2) if tot >= 0 else 1, 'mat_tieng': loi[i]['loi'] in cam, 'chua_kiem': tot < 0 and loi[i]['loi'] not in cam}); ra.append(doc_wav(best))
    return ra, kt

def co_tieng(p):
    r, x = wavfile.read(p); return len(x) > r * .15 and float(np.abs(x.astype(np.float64)).max()) > (90 if x.dtype == np.int16 else .003)

def nhip_cau(x):
    """Các đoạn có tiếng trong câu [[đầu, cuối], …] (giây), để phụ đề từng chữ chạy đúng lúc giọng nói và ngừng khi giọng ngừng."""
    h = SR // 50; k = len(x) // h
    if k < 5: return []
    e = np.sqrt((x[:k * h].reshape(k, h) ** 2).mean(1)); e = np.convolve(e, np.ones(3) / 3, 'same')
    if e.max() < 1e-3: return []
    q = np.nonzero(e > max(.012, .09 * e.max()))[0]; ra = []
    for i in q:
        if ra and (i - ra[-1][1]) * .02 < .14: ra[-1][1] = int(i)
        else: ra.append([int(i), int(i)])
    return [[round(a * .02, 2), round((b + 1) * .02, 2)] for a, b in ra if b - a >= 2]

def doc_wav(p):
    r, x = wavfile.read(p); x = x.astype(np.float32) / (32768 if x.dtype == np.int16 else 2147483648 if x.dtype == np.int32 else 1)
    if x.ndim > 1: x = x.mean(1)
    if r != SR:
        from math import gcd
        k = gcd(r, SR); x = resample_poly(x, SR // k, r // k)
    if len(x) < 2000 or np.abs(x).max() < 1e-4: return np.zeros(max(len(x), SR), np.float32)
    e = np.convolve(np.abs(x), np.ones(441) / 441, 'same'); w = np.nonzero(e > max(.003, .02 * e.max()))[0]
    x = x[max(0, w[0] - 1500): w[-1] + 3000].copy(); n = min(400, len(x) // 4); x[:n] *= np.linspace(0, 1, n); n = min(1500, len(x) // 3); x[-n:] *= np.linspace(1, 0, n)
    b, a = butter(2, 80 / (SR / 2), 'high'); x = lfilter(b, a, x); act = np.abs(x) > .03 * np.abs(x).max(); x = x / (np.sqrt((x[act] ** 2).mean()) + 1e-9) * .17
    return (np.tanh(x * 1.4) / 1.4).astype(np.float32)

# ---------------- tiếng động ----------------
rg = np.random.default_rng(7)
def loc(x, lo, hi): b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
def on(d, lo, hi): x = loc(rg.normal(size=int(d * SR)), lo, hi); return x / (np.abs(x).max() + 1e-9)
def hinh(x, p=1): return x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** p
def t_(d): return np.arange(int(d * SR)) / SR
def not_(f, d, tau=4): t = t_(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t) * np.exp(-6 * t)) * np.exp(-tau * t) * np.minimum(1, t / .004)
def ghep(*q):
    n = max(int(a * SR) + len(x) for a, x, v in q); y = np.zeros(n)
    for a, x, v in q: i = int(a * SR); y[i:i + len(x)] += x * v
    return y
AM_DIR = os.path.join(GOC, 'engine', 'assets', 'am')
# event name -> (file stem in engine/assets/am, level). Recorded ToonKit comic sounds; variants _1.._3 are cycled.
AM_TEP = {'dam': ('hit', .6), 'boing': ('boing', .45), 'te_nga': ('thud', .6), 'go_gay': ('crunch', .5),
          'tuot': ('wahwah', .3), 'ting_ting': ('sparkle', .3), 'bay_vut': ('rocket_whoosh', .4)}
_AM_DEM = {}


def am_tep(ten):
    """A recorded sound for this event from engine/assets/am, or None when there is none."""
    if ten not in AM_TEP or not os.path.isdir(AM_DIR): return None
    goc, muc = AM_TEP[ten]; L = sorted(f for f in os.listdir(AM_DIR) if f.startswith(goc + '_') and f.endswith('.wav'))
    if not L: return None
    k = _AM_DEM.get(ten, 0); _AM_DEM[ten] = k + 1
    r, x = wavfile.read(os.path.join(AM_DIR, L[k % len(L)])); x = x.astype(np.float32) / (32768 if x.dtype == np.int16 else 1)
    if x.ndim > 1: x = x.mean(1)
    if r != SR: x = np.interp(np.arange(int(len(x) * SR / r)) * r / SR, np.arange(len(x)), x)
    return x / (np.abs(x).max() + 1e-9) * muc


def tieng(ten):
    x = am_tep(ten)
    if x is not None: return x
    if ten == 'dam': return tieng('dau')
    t = t_(.35)
    return {
        'scratch': lambda: (lambda u: (np.sin(2 * np.pi * np.cumsum(260 + 1500 * np.abs(np.sin(u * 11))) / SR) * .55 + on(len(u) / SR, 900, 5000) * .45) * np.exp(-3.2 * u) * np.minimum(1, u / .004))(t_(.5)) * .5,
        'tua': lambda: ghep((0, hinh(on(1.9, 2200, 7500), 1), .07), *[(k * .1, np.sin(2 * np.pi * (1500 + (k % 4) * 260) * t_(.07)) * np.exp(-28 * t_(.07)), .22) for k in range(19)]),
        'vut': lambda: hinh(on(.5, 400, 4500), 2) * .35, 'vut_nhe': lambda: hinh(on(.35, 600, 3500), 2) * .16, 'bup': lambda: np.sin(2 * np.pi * (420 * t_(.12) + 2600 * t_(.12) ** 2)) * np.exp(-32 * t_(.12)) * .22,
        'vo': lambda: ghep((0, hinh(on(.09, 1500, 9000), .4), .5), (0, np.sin(2 * np.pi * 120 * t) * np.exp(-26 * t), .4), *[(.02 + .045 * k, np.sin(2 * np.pi * (2300 + (k * 937) % 2900) * t_(.3)) * np.exp(-(17 + k) * t_(.3)), .13 - .009 * k) for k in range(9)]),
        'chuongxe': lambda: ghep(*[(k, sum(np.sin(2 * np.pi * f * t_(.7)) * a for f, a in ((2093, .6), (4210, .22))) * np.exp(-6 * t_(.7)), .16) for k in (0, .13, .4, .53)]),
        'buoc': lambda: hinh(on(.07, 120, 800)) * .3, 'chuong': lambda: ghep(*[(k * .42, hinh(np.sign(np.sin(2 * np.pi * 148 * t_(.3))) * .5 + np.sin(2 * np.pi * 296 * t_(.3)) * .4, .4), .13) for k in range(2)]),
        'may_in': lambda: hinh(on(.34, 500, 5000) * (.35 + .65 * (np.sin(2 * np.pi * 38 * t_(.34)) > 0)), .35) * .16, 'but': lambda: hinh(on(.38, 1400, 5200) * (.6 + .4 * np.sin(2 * np.pi * 9 * t_(.38))), .6) * .15,
        'tien': lambda: ghep(*[(k * .13, hinh(on(.1, 2500, 9000)), .16) for k in range(4)]), 'giay': lambda: ghep((0, hinh(on(.22, 1800, 8000)), .16), (.2, hinh(on(.16, 1800, 8000)), .1)),
        'tu': lambda: ghep((0, hinh(np.sin(2 * np.pi * (210 * t_(.6) + 60 * np.sin(5 * t_(.6)))) * .3 + on(.6, 200, 900) * .6), .18), (.55, np.sin(2 * np.pi * 95 * t) * np.exp(-16 * t), .4)),
        'tram': lambda: ghep((0, np.sin(2 * np.pi * (58 * t_(1.6) + 14 * np.exp(-9 * t_(1.6)))) * np.exp(-2.6 * t_(1.6)), .5), (0, hinh(on(1.2, 80, 400), 2), .12)), 'tach': lambda: not_(160, .25, 18) * .5, 'ting': lambda: ghep((0, not_(1046, .9), .24), (.09, not_(1318, .9), .24)),
        'dau': lambda: ghep((0, np.sin(2 * np.pi * (70 * t + 25 * np.exp(-20 * t))) * np.exp(-11 * t), .75), (0, hinh(on(.08, 300, 3000)), .3)), 'boong': lambda: np.sin(2 * np.pi * (300 * t + 500 * t * t)) * np.exp(-9 * t) * .4, 'chot': lambda: ghep((0, hinh(on(.08, 300, 3000)), .25), (0, not_(233, .3, 9), .4), (.17, not_(175, 1.1, 3.2), .5)), 'nuoc': lambda: hinh(on(2.6, 900, 6000), .5) * .13, 'may': lambda: ghep(*[(k * .5, not_(95, .2, 20) + on(.2, 300, 2000) * np.exp(-30 * t_(.2)) * .5, .2) for k in range(5)]), 'vali': lambda: hinh(on(1.1, 150, 1200), .6) * .14,
    }.get(ten, lambda: fx_khoi(ten))()
def _lien(f0, f1, d, p=1):
    # pitch glide from f0 to f1 over d seconds
    t = t_(d); f = f0 + (f1 - f0) * (t / d) ** p; return np.sin(2 * np.pi * np.cumsum(f) / SR)
def _keng(f, d):
    # bright brass-like note for comic stingers
    t = t_(d); return sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 7)) * np.minimum(1, t / .02) * np.exp(-1.6 * t) * np.minimum(1, (d - t) / .06)
def fx_khoi(ten):
    """Comic sound effects for Thế giới khối (breaks, falls, jumps, mood stingers)."""
    t = t_(.9); r = np.random.default_rng(len(ten) * 31)
    if ten == 'gach_do':
        cr = [(r.uniform(.05, .8), hinh(on(.04, 700, 5000)), r.uniform(.05, .14)) for _ in range(16)]
        return ghep((0, np.sin(2 * np.pi * (52 * t + 30 * np.exp(-12 * t))) * np.exp(-4.5 * t), .75), (0, on(.9, 120, 2600) * np.exp(-3.2 * t), .5), *cr)
    if ten == 'kinh_vo':
        tk = [(r.uniform(.15, 1.0), not_(r.uniform(3200, 6400), .28, 22), r.uniform(.04, .09)) for _ in range(12)]
        return ghep((0, tieng('vo'), 1.0), *tk)
    if ten == 'go_gay':
        sp = [(r.uniform(.08, .45), hinh(on(.03, 1200, 6000)), r.uniform(.05, .12)) for _ in range(8)]
        return ghep((0, hinh(on(.06, 1500, 7000), .3), .6), (0, not_(170, .3, 20), .55), (.04, on(.2, 400, 2400) * np.exp(-18 * t_(.2)), .35), *sp)
    if ten == 'boing':
        u = t_(.75); f = 300 + 260 * u + 150 * np.sin(2 * np.pi * 15 * u) * np.exp(-3 * u)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-3.4 * u) * np.minimum(1, u / .005) * .4
    if ten == 'te_nga':
        return ghep((0, hinh(_lien(1300, 320, .36), .6), .22), (.36, tieng('dau'), .9), (.36, hinh(on(.12, 200, 1800)), .25))
    if ten == 'bay_vut':
        return ghep((0, hinh(_lien(380, 1900, .65, 1.6), .7), .2), (0, hinh(on(.65, 500, 5500), 2), .32))
    if ten == 'run_cap':
        return ghep(*[(k * .055, hinh(on(.022, 2000, 8000)), .3) for k in range(12)])
    if ten == 'dun_dun':
        return ghep((0, _keng(110, .26), .22), (.3, _keng(92.5, .9), .26))
    if ten == 'tuot':
        q = [(233, .3), (220, .3), (208, .3), (196, 1.0)]; o = []; a = 0
        for f, d in q:
            u = t_(d); o.append((a, np.sin(2 * np.pi * (f * u + (.012 * f / 5.5) * np.sin(2 * np.pi * 5.5 * u) * (d > .5))) * np.minimum(1, u / .03) * np.minimum(1, (d - u) / .08) * (1 + .4 * np.sin(2 * np.pi * 2 * f * u)), .22)); a += d + .04
        return ghep(*o)
    if ten == 'vo_tay':
        # a crowd clapping and cheering: many short hand claps spread over ~1.6 s under a soft rising "yay"
        cl = [(r.uniform(0, 1.5), hinh(on(.025, 900, 6000)), r.uniform(.05, .13)) for _ in range(44)]
        u = t_(1.4); yay = on(1.4, 350, 2600) * np.minimum(1, u / .25) * np.exp(-1.6 * u)
        return ghep((0, yay, .16), *cl)
    if ten == 'ting_ting':
        return ghep((0, not_(1568, .45, 8), .18), (.07, not_(2093, .45, 8), .18), (.14, not_(2637, .6, 6), .2))
    return np.zeros(10)
def nen_tieng(loai, d):
    """Tiếng nền của từng nơi: chim, dế, mưa, xưởng máy, phố..."""
    n = int(d * SR); t = np.arange(n) / SR; y = on(d, 60, 500) * .05
    if loai == 'que':
        for _ in range(int(d * 1.1)):
            a = int(rg.uniform(0, max(.1, d - .5)) * SR); f = rg.uniform(2300, 3900); k = rg.integers(2, 5)
            for q in range(k): z = t_(.07); s = np.sin(2 * np.pi * (f * z + rg.uniform(2000, 6000) * z * z)) * np.sin(np.pi * z / .07); i = a + int(q * .11 * SR); e = min(n, i + len(s)); y[i:e] += s[:max(0, e - i)] * .035
        y += on(d, 1500, 6000) * .008
    elif loai == 'dem': y += np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 15 * t) > 0) * (np.sin(2 * np.pi * .7 * t) > -.3) * .011 + np.sin(2 * np.pi * 3700 * t) * (np.sin(2 * np.pi * 11 * t + 1) > 0) * (np.sin(2 * np.pi * .45 * t + 2) > 0) * .008
    elif loai == 'mua': y += on(d, 900, 9000) * .13 + on(d, 200, 900) * .06
    elif loai == 'xuong': y += np.sin(2 * np.pi * 100 * t) * .022 + on(d, 80, 300) * .06 + np.where((t % 1.4) < .12, on(d, 400, 2500) * .07, 0)
    elif loai == 'pho': y += on(d, 80, 700) * (.07 + .04 * np.sin(2 * np.pi * .13 * t)) + on(d, 400, 2200) * .02
    elif loai == 'san_bay':
        y += on(d, 150, 1400) * .05
        for q, f in enumerate([784, 659, 523]):
            s = not_(f, 1.4, 2.4) * .045; i = int((.35 + q * .38) * SR); e = min(n, i + len(s))
            if i < n: y[i:e] += s[:e - i]
    elif loai == 'may_bay': y += on(d, 70, 420) * .16 + on(d, 600, 2500) * .02
    elif loai == 'bien':
        # sea shore: slow wave swells (wash in, hiss out) every ~4-6 s, a low surf rumble, a gull now and then
        sw = np.zeros(n); a0 = rg.uniform(0, 1.5)
        while a0 < d:
            L = rg.uniform(2.6, 3.8); i = int(a0 * SR); m = min(n - i, int(L * SR))
            if m > 0: u = np.arange(m) / SR; sw[i:i + m] += np.sin(np.pi * u / L) ** 2 * np.exp(-1.1 * u / L) * rg.uniform(.7, 1)
            a0 += rg.uniform(4, 6)
        y += on(d, 250, 5000) * .09 * sw + on(d, 40, 200) * .05
        for _ in range(int(d / 7)):
            i = int(rg.uniform(0, max(.1, d - 1)) * SR); z = t_(.32); f = rg.uniform(1500, 1900)
            s = np.sin(2 * np.pi * np.cumsum(f * (1 - .35 * z / .32)) / SR) * np.sin(np.pi * z / .32) * .02; e = min(n, i + len(s)); y[i:e] += s[:e - i]
    elif loai == 'bep': y += on(d, 1500, 7000) * .035 + on(d, 100, 600) * .04
    elif loai == 'san_bong':
        # open-field ambience: soft crowd murmur + light breeze + occasional distant whistle chirp
        y += on(d, 220, 1400) * (.045 + .02 * np.sin(2 * np.pi * .28 * t)) + on(d, 1400, 4200) * .012
        for _ in range(max(1, int(d / 6))):
            i = int(rg.uniform(.4, max(.5, d - .5)) * SR); z = t_(.16)
            s = np.sin(2 * np.pi * (2850 * z + 140 * np.sin(2 * np.pi * 24 * z))) * np.sin(np.pi * z / .16) * .018
            e = min(n, i + len(s)); y[i:e] += s[:max(0, e - i)]
    k = min(int(.3 * SR), n // 3); y[:k] *= np.linspace(0, 1, k); y[-k:] *= np.linspace(1, 0, k); return y

def tron_tieng(tl, giong, nhac, vol, work):
    N = int(tl['T'] * SR); vo = np.zeros(N + SR * 8); fx = np.zeros(N + SR * 8); am = np.zeros(N + SR * 8)
    for q, x in zip(tl['noi'], giong):
        i = int(q['t'] * SR); vo[i:i + len(x)] += x
    for a in tl['am']:
        x = tieng(a['ten']); i = max(0, int(a['t'] * SR)); m = min(len(x), len(fx) - i); fx[i:i + m] += x[:m] * a['to']
    for c in tl['canh']:
        a, b = c['t0'], min(c['t1'], tl['T']); x = nen_tieng(c['amb'], b - a + .25); i = int(a * SR); am[i:i + len(x)] += x[:len(am) - i]
    v = np.convolve((np.abs(vo) > .01)[::441].astype(float), np.ones(45) / 45, 'same'); T = np.arange(len(vo)) / SR; noi = np.clip(np.interp(T, np.arange(len(v)) * .01, v) * 1.6, 0, 1)
    mu = np.zeros_like(vo); f = next((os.path.join(GOC, 'engine', 'assets', 'nhac', nhac + e) for e in ('.m4a', '.mp3', '.wav', '.ogg', '.aac') if os.path.exists(os.path.join(GOC, 'engine', 'assets', 'nhac', nhac + e))), None)
    if not f and nhac.startswith('tl_'): raise RuntimeError('Không tìm thấy nhạc đã chọn: ' + nhac)
    if f and nhac != 'tat' and vol > 0:
        decoded = subprocess.run([FF, '-v', 'error', '-i', f, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True)
        if decoded.returncode or not decoded.stdout: raise RuntimeError('Không đọc được tệp nhạc nền: ' + os.path.basename(f))
        m = np.frombuffer(decoded.stdout, np.int16).astype(np.float64) / 32768
        m = m / (np.sqrt((m ** 2).mean()) + 1e-9) * .17 * 10 ** ((-13.5 + (vol - 50) * .24) / 20); mu = np.tile(m, len(mu) // len(m) + 1)[:len(mu)] * (1 - .5 * noi)
        k = SR; mu[:k] *= np.linspace(0, 1, k)
    doi = [c for c in tl['canh'] if c.get('nhac') and c['nhac'] != nhac]   # blocky: a scene may switch to a mood track
    f2 = doi and f and nhac != 'tat' and vol > 0 and next((os.path.join(GOC, 'engine', 'assets', 'nhac', doi[0]['nhac'] + e) for e in ('.m4a', '.mp3') if os.path.exists(os.path.join(GOC, 'engine', 'assets', 'nhac', doi[0]['nhac'] + e))), None)
    if f2:
        d2 = subprocess.run([FF, '-v', 'error', '-i', f2, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True)
        if not d2.returncode and d2.stdout:
            m2 = np.frombuffer(d2.stdout, np.int16).astype(np.float64) / 32768; m2 = m2 / (np.sqrt((m2 ** 2).mean()) + 1e-9) * .17 * 10 ** ((-13.5 + (vol - 50) * .24) / 20)
            w = np.zeros_like(vo)
            for c in doi: w = np.maximum(w, np.clip((T - c['t0'] + .4) / .8, 0, 1) * np.clip((c['t1'] - T + .4) / .8, 0, 1))
            mu = mu * (1 - w) + np.tile(m2, len(mu) // len(m2) + 1)[:len(mu)] * (1 - .5 * noi) * w
    for s in tl['shots']:                                        # màn chữ và chỗ "lặng": nhạc lùi xuống
        if s['co'] == 'chu': mu *= 1 - .75 * np.clip((T - s['t0'] + .2) / .4, 0, 1) * np.clip((s['t1'] - T) / .6, 0, 1)
    y = (vo * 1.5 + fx * .85 * (1 - .25 * noi) + am * (1 - .35 * noi) + mu)[:N]; k = int(1.1 * SR); y[-k:] *= np.linspace(1, 0, k); y = np.tanh(y); p = os.path.join(work, 'tieng.wav')
    wavfile.write(p, SR, (y / (np.abs(y).max() + 1e-9) * .9 * 32767).astype(np.int16)); h = SR // 60; e = np.sqrt(np.add.reduceat(vo[:N] ** 2, np.arange(0, N, h)) / h)
    return p, [round(float(z), 2) for z in np.clip(e / .22, 0, 1.1)]

# ---------------- dựng hình ----------------
def mo_trang(p):
    args = ['--allow-file-access-from-files', '--force-color-profile=srgb']
    try: b = p.chromium.launch(args=args)
    except Exception: b = p.chromium.launch(args=args, channel='chrome')
    pg = b.new_page(); loi = []; pg.on('pageerror', lambda e: loi.append(str(e))); pg.goto('file://' + os.path.join(HERE, 'dung.html'))
    pg.evaluate("Promise.all([500,600,700,800].map(w=>Promise.all([document.fonts.load(w+' 40px \"KC Chu\"','Ắ'),document.fonts.load(w+' 40px \"KC Than\"','Ắ')])).concat([document.fonts.load('40px \"KC Tay\"','Ắ')]))"); return b, pg, loi

def dung(job, out):
    from playwright.sync_api import sync_playwright
    t0 = time.time(); os.makedirs(out, exist_ok=True); work = os.path.join(out, '_tam'); os.makedirs(work, exist_ok=True)
    with sync_playwright() as p:
        b, pg, loi_js = mo_trang(p)
        try: pg.evaluate('d=>KC.themNen(d)', json.load(open(os.path.join(HERE, 'nen', '_them.json'), encoding='utf-8')))   # nơi anh tự thêm trên trang web
        except FileNotFoundError: pass
        pg.evaluate('o=>KC.dat(o)', {k: job[k] for k in ('kenh', 'ghichu', 'che') if job.get(k) is not None})
        kb = pg.evaluate('s=>{window.kb=KC.parse(s);return {ten:kb.ten,nhac:kb.nhac,bao:kb.bao,loi:KC.loiCua(kb)}}', job['script'])
        if not kb['loi']: raise RuntimeError('Kịch bản chưa có câu nào để đọc. Hãy xem lại kịch bản mẫu.')
        log(f"Phim: {kb['ten']} – {len(kb['loi'])} câu"); giong, kt = doc_giong(kb['loi'], work); log(f'Giọng xong sau {time.time() - t0:.0f}s')
        tl = pg.evaluate("([d,nh])=>{window.tl=KC.build(kb,d,nh);return {T:tl.T,phan:tl.phan||[],noi:tl.noi,am:tl.am,canh:tl.canh.map(c=>({t0:c.t0,t1:c.t1,amb:c.amb})),shots:tl.shots.map(s=>({t0:s.t0,t1:s.t1,co:s.co}))}}", [[round(len(x) / SR, 3) for x in giong], [nhip_cau(x) for x in giong]])
        nhac = job.get('nhac') or kb['nhac']; tieng_f, env = tron_tieng(tl, giong, nhac, float(job.get('nhac_vol', 50)), work)
        pg.evaluate("async e=>{window.ENV=e;window.G=document.getElementById('c').getContext('2d',{alpha:false});await KC.load([tl]);window.KH=(t,n)=>{KC.draw(G,tl,t,x=>ENV[Math.floor(x*60)]||0,n);return document.getElementById('c').toDataURL('image/jpeg',.92)}}", env)
        n = int(tl['T'] * FPS); co_ngang = pg.evaluate("tl.kb.kieu!=='tranh'"); khung = job.get('khung') or 'ca_hai'
        if khung == 'ngang' and co_ngang: ban = [('video.mp4', 1)]                     # YouTube: chỉ dựng khung ngang
        elif khung == 'doc' or not co_ngang: ban = [('video.mp4', 0)]                  # TikTok: chỉ dựng khung dọc
        else: ban = [('video.mp4', 0), ('video_ngang.mp4', 1)]                         # cả hai: chung giọng, chung nhịp
        khung = 'ngang' if ban == [('video.mp4', 1)] else 'doc' if len(ban) == 1 else 'ca_hai'
        for ten_f, ng in ban:
          pg.evaluate("n=>{const c=document.getElementById('c');c.width=n?1920:1080;c.height=n?1080:1920}", ng)
          f = subprocess.Popen([FF, '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', str(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-crf', '19', '-preset', 'veryfast', os.path.join(work, ten_f)], stdin=subprocess.PIPE)
          for i in range(0, n, 10):
            for u in pg.evaluate('([a,n,g])=>{const r=[];for(let i=a;i<n;i++)r.push(KH(i/%d,g));return r}' % FPS, [i, min(n, i + 10), ng]): f.stdin.write(base64.b64decode(u.split(',')[1]))
            if i % 600 == 0: log(f'  hình {"ngang" if ng else "dọc"} {i}/{n} ({time.time() - t0:.0f}s)')
          f.stdin.close(); assert f.wait() == 0, 'ffmpeg lỗi'
        bia = pg.evaluate("o=>{const c=document.getElementById('c');c.width=o.ngang?1920:1080;c.height=o.ngang?1080:1920;KC.bia(c.getContext('2d'),tl,o);return c.toDataURL('image/jpeg',.92)}", {**(job.get('bia') or {}), 'ngang': 1 if khung == 'ngang' else 0}); open(os.path.join(out, 'bia.jpg'), 'wb').write(base64.b64decode(bia.split(',')[1])); b.close()
        if loi_js: raise RuntimeError('Lỗi vẽ: ' + loi_js[0])
    aac = os.path.join(work, 'tieng.m4a'); subprocess.run([FF, '-v', 'error', '-y', '-i', tieng_f, '-af', 'loudnorm=I=-15:TP=-1.5', '-ar', '44100', '-c:a', 'aac', '-b:a', '160k', aac], check=True)
    for ten_f, _ in ban: subprocess.run([FF, '-v', 'error', '-y', '-i', os.path.join(work, ten_f), '-i', aac, '-map', '0:v', '-map', '1:a', '-c', 'copy', '-shortest', '-movflags', '+faststart', os.path.join(out, ten_f)], check=True)
    ten = re.sub(r'[^a-z0-9]+', '_', unicodedata.normalize('NFD', kb['ten'].lower().replace('đ', 'd')).encode('ascii', 'ignore').decode()).strip('_')[:50] or 'video'
    info = {'ok': True, 'loai': 'ke_chuyen', 'title': kb['ten'], 'seconds': round(tl['T'], 1), 'file': ten + '.mp4', 'file_ngang': ten + '_ngang_16x9.mp4' if len(ban) > 1 else '', 'khung': khung, 'chuong': tl.get('phan') or [], 'che': job.get('che') or 'duhoc', 'script': job['script'], 'canh_bao': kb['bao'], 'doc_chua_ro': [k for k in kt if k['diem'] < .8], 'cau_mat_tieng': [k['cau'] for k in kt if k.get('mat_tieng')], 'chua_kiem_giong': any(k.get('chua_kiem') for k in kt), 'phut_dung': round((time.time() - t0) / 60, 1)}
    json.dump(kt, open(os.path.join(out, 'kiem_tra_giong.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); return info

if __name__ == '__main__':
    job = json.load(open(sys.argv[1], encoding='utf-8')); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    try: info = dung(job, out)
    except Exception as e:
        import traceback; traceback.print_exc(); info = {'ok': False, 'loai': 'ke_chuyen', 'error': ('' if isinstance(e, RuntimeError) else 'Máy dựng gặp lỗi, hãy gửi dòng này cho Claude: ') + str(e)[:400]}
    json.dump(info, open(os.path.join(out, 'info.json'), 'w', encoding='utf-8'), ensure_ascii=False); log(json.dumps({k: v for k, v in info.items() if k != 'script'}, ensure_ascii=False)); sys.exit(0 if info['ok'] else 1)
