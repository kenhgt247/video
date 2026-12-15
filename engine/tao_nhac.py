# -*- coding: utf-8 -*-
"""Tự soạn nhạc nền bằng máy (không dùng bản ghi của ai nên không dính bản quyền).
Mỗi bài là một vòng lặp liền mạch; phần mềm tự lặp cho đủ độ dài video.
Chạy: python engine/tao_nhac.py  -> engine/assets/nhac/<mã>.m4a + _danh_sach.json
"""
import json, os, subprocess, sys
import numpy as np

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'assets', 'nhac')

NOTE = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}


def hz(name, octave):
    return 440.0 * 2 ** ((NOTE[name] + 12 * (octave + 1) - 69) / 12)


def midi_hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def env_adsr(n, a=0.005, d=0.0, s=1.0, r=0.05, tau=None):
    t = np.arange(n) / SR
    e = np.ones(n, np.float32)
    na = max(1, int(a * SR))
    e[:na] = np.linspace(0, 1, na)
    if tau:
        e[na:] *= np.exp(-(t[na:] - a) / tau)
    nr = min(n, int(r * SR))
    if nr > 0:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


# ---------------- nhạc cụ ----------------
def epiano(f, dur, vel=1.0):
    """Đàn piano điện êm: âm cơ bản + vài hoạ âm tắt nhanh hơn + rung nhẹ."""
    n = int(dur * SR); t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * f * t) * np.exp(-t / 1.6)
         + 0.28 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.55)
         + 0.08 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t / 0.25)
         + 0.05 * np.sin(2 * np.pi * 4.01 * f * t) * np.exp(-t / 0.08))
    y *= 1 + 0.07 * np.sin(2 * np.pi * 4.6 * t)
    return (y * env_adsr(n, a=0.004, r=0.12) * vel).astype(np.float32)


def pluck(f, dur, vel=1.0, bright=0.5, seed=0):
    """Dây gảy (kiểu ukulele) theo thuật toán Karplus-Strong."""
    n = int(dur * SR)
    p = max(2, int(SR / f))
    rng = np.random.default_rng(seed)
    buf = rng.uniform(-1, 1, p).astype(np.float32)
    for _ in range(2):                                   # bớt chói
        buf = 0.5 * (buf + np.roll(buf, 1))
    out = np.empty(n, np.float32)
    decay = 0.996 - (1 - bright) * 0.004
    i = 0
    while i < n:
        k = min(p, n - i)
        out[i:i + k] = buf[:k]
        nb = decay * 0.5 * (buf + np.roll(buf, -1))
        buf = nb
        i += k
    return out * env_adsr(n, a=0.002, r=0.08) * vel


def pad(freqs, dur, vel=1.0):
    """Lớp nền mềm: mỗi nốt 3 dây hơi lệch cao độ, vào chậm ra chậm."""
    n = int(dur * SR); t = np.arange(n) / SR
    y = np.zeros(n, np.float32)
    for f in freqs:
        for det in (-0.0035, 0.0, 0.0042):
            ff = f * (1 + det)
            y += (np.sin(2 * np.pi * ff * t) + 0.22 * np.sin(2 * np.pi * 2 * ff * t) + 0.06 * np.sin(2 * np.pi * 3 * ff * t)).astype(np.float32)
    y /= max(1, 3 * len(freqs))
    e = np.minimum(1, t / 0.7) * np.minimum(1, (dur - t) / 0.9)
    return (y * np.clip(e, 0, 1) * vel).astype(np.float32)


def bass(f, dur, vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) + 0.18 * np.sin(2 * np.pi * 2 * f * t)
    return (y * env_adsr(n, a=0.008, r=0.08, tau=0.9) * vel).astype(np.float32)


def kick(vel=1.0):
    n = int(0.32 * SR); t = np.arange(n) / SR
    f = 48 + 70 * np.exp(-t / 0.035)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.exp(-t / 0.11) * vel).astype(np.float32)


def shaker(vel=1.0, seed=0):
    n = int(0.09 * SR); t = np.arange(n) / SR
    x = np.random.default_rng(seed).standard_normal(n).astype(np.float32)
    x = np.diff(x, prepend=0)                            # bỏ âm trầm, chỉ còn tiếng "xè"
    return (x * np.exp(-t / 0.022) * 0.25 * vel).astype(np.float32)


def snap(vel=1.0, seed=0):
    n = int(0.18 * SR); t = np.arange(n) / SR
    x = np.random.default_rng(seed + 9).standard_normal(n).astype(np.float32)
    k = 6
    x = np.convolve(x, np.ones(k) / k, mode='same')
    return (x * np.exp(-t / 0.045) * 0.55 * vel).astype(np.float32)


def reverb(x, wet=0.2, length=1.6, tau=0.42, seed=1):
    n = int(length * SR); t = np.arange(n) / SR
    ir = np.random.default_rng(seed).standard_normal(n).astype(np.float32) * np.exp(-t / tau)
    ir = np.convolve(ir, np.ones(24) / 24, mode='same')  # tiếng vang ấm, không xì
    ir /= np.sqrt((ir ** 2).sum())
    L = len(x) + n
    nfft = 1 << (L - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, nfft) * np.fft.rfft(ir, nfft), nfft)[:len(x) + n].astype(np.float32)
    out = np.zeros(len(x) + n, np.float32)
    out[:len(x)] += x * (1 - wet)
    out += y * wet * 0.9
    return out


def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x); acc = 0.0
    # lọc một cực (chạy theo khối cho nhanh bằng lfilter nếu có scipy)
    try:
        from scipy.signal import lfilter
        return lfilter([1 - a], [1, -a], x).astype(np.float32)
    except Exception:
        for i, v in enumerate(x):
            acc = (1 - a) * v + a * acc
            y[i] = acc
        return y


class Song:
    def __init__(self, bpm, bars, beats=4):
        self.bpm, self.bars, self.beats = bpm, bars, beats
        self.spb = 60.0 / bpm
        self.length = bars * beats * self.spb
        self.tail = 2.5
        self.tracks = {}

    def add(self, track, t, sig):
        buf = self.tracks.setdefault(track, np.zeros(int((self.length + self.tail + 4) * SR), np.float32))
        i = max(0, int(t * SR))
        k = min(len(sig), len(buf) - i)
        if k > 0:
            buf[i:i + k] += sig[:k]

    def render(self, mix, rev):
        n = int((self.length + self.tail) * SR)
        out = np.zeros(n + int(2 * SR), np.float32)
        for name, buf in self.tracks.items():
            b = buf[:n] * mix.get(name, 1.0)
            if rev.get(name):
                b = reverb(b, wet=rev[name])[:len(out)]
            out[:len(b)] += b[:len(out)]
        L = int(self.length * SR)
        loop = out[:L].copy()
        tail = out[L:L + int(self.tail * SR)]
        loop[:len(tail)] += tail                         # phần ngân ở cuối cộng vào đầu -> lặp liền mạch
        loop = lowpass(loop, 9000)
        loop -= loop.mean()
        rms = np.sqrt((loop ** 2).mean()) + 1e-9
        loop = np.tanh(loop / rms * 0.1 * 2.2) / 2.2     # chuẩn độ to + nén nhẹ
        return loop.astype(np.float32)


def chord(names, octave=4):
    """'C E G' -> các tần số, nốt sau thấp hơn nốt trước thì lên quãng tám."""
    out, last = [], -1
    for nm in names.split():
        m = NOTE[nm] + 12 * (octave + 1)
        while m <= last:
            m += 12
        out.append(m); last = m
    return out


# ---------------- 3 bài ----------------
def bai_nhe_nhang():
    """Nhẹ nhàng (mặc định cho video kiến thức): piano lofi ấm, trống rất nhẹ."""
    s = Song(84, 16)
    prog = [('F A C E', 'F'), ('E G B D', 'E'), ('D F A C', 'D'), ('C E G B', 'C')]
    rng = np.random.default_rng(5)
    penta = [0, 2, 4, 7, 9]
    for bar in range(s.bars):
        t0 = bar * 4 * s.spb
        ch, root = prog[bar % 4]
        ms = chord(ch, 4)
        for k, m in enumerate(ms):                          # rải hợp âm nhẹ
            s.add('piano', t0 + k * 0.03, epiano(midi_hz(m), 2.8, 0.26))
        for k, m in enumerate(ms[1:]):
            s.add('piano', t0 + 2.5 * s.spb + k * 0.025, epiano(midi_hz(m + 12), 1.6, 0.09))
        s.add('bass', t0, bass(hz(root, 2), 2 * s.spb, 0.55))
        s.add('bass', t0 + 2.5 * s.spb, bass(hz(root, 2) * (1.5 if bar % 2 else 1.0), 1.4 * s.spb, 0.4))
        for b_ in range(4):
            if b_ in (0, 2) and bar >= 2:
                s.add('drum', t0 + b_ * s.spb, kick(0.55 if b_ == 0 else 0.4))
            if b_ in (1, 3) and bar >= 4:
                s.add('drum', t0 + b_ * s.spb, snap(0.28, bar * 4 + b_))
            if bar >= 2:
                for h in (0, 0.5):
                    s.add('hat', t0 + (b_ + h) * s.spb + 0.012 * rng.standard_normal(), shaker(0.5 if h else 0.3, bar * 8 + b_))
        if bar >= 4 and bar % 4 in (0, 2):                 # giai điệu thưa, ngũ cung
            base = 79
            for st in (0.0, 1.0, 1.5, 2.5):
                m = base + penta[int(rng.integers(0, 5))] - (12 if rng.random() < 0.2 else 0)
                s.add('lead', t0 + st * s.spb, epiano(midi_hz(m), 1.2, 0.1))
    return s.render({'piano': 1.0, 'bass': 0.28, 'drum': 0.3, 'hat': 1.2, 'lead': 1.1},
                    {'piano': 0.28, 'lead': 0.35, 'drum': 0.08})


def bai_tuoi_sang():
    """Tươi sáng (học bổng, tin vui, đi làm): ukulele gảy rải + vỗ tay nhẹ."""
    s = Song(100, 16)
    prog = [('C E G', 'C'), ('G B D', 'G'), ('A C E', 'A'), ('F A C', 'F')]
    pat = [0, 1, 2, 1, 0, 1, 2, 1]
    rng = np.random.default_rng(9)
    for bar in range(s.bars):
        t0 = bar * 4 * s.spb
        ch, root = prog[bar % 4]
        ms = chord(ch, 4)
        for k, idx in enumerate(pat):
            s.add('uke', t0 + k * 0.5 * s.spb + 0.006 * rng.standard_normal(),
                  pluck(midi_hz(ms[idx]), 1.1, 0.42 if k % 2 == 0 else 0.3, seed=bar * 8 + k))
        s.add('pad', t0, pad([midi_hz(m - 12) for m in ms], 4 * s.spb + 0.3, 0.22))
        s.add('bass', t0, bass(hz(root, 2), 1.5 * s.spb, 0.55))
        s.add('bass', t0 + 2 * s.spb, bass(hz(root, 2), 1.5 * s.spb, 0.45))
        if bar >= 2:
            s.add('drum', t0, kick(0.5)); s.add('drum', t0 + 2 * s.spb, kick(0.4))
            s.add('drum', t0 + 1 * s.spb, snap(0.3, bar)); s.add('drum', t0 + 3 * s.spb, snap(0.3, bar + 50))
            for h in range(8):
                s.add('hat', t0 + h * 0.5 * s.spb, shaker(0.4 if h % 2 else 0.22, bar * 8 + h))
        if bar >= 8 and bar % 2 == 0:                      # câu "huýt sáo" đơn giản
            mel = [ms[2] + 12, ms[1] + 12, ms[0] + 12, ms[1] + 12]
            for k, m in enumerate(mel):
                s.add('lead', t0 + k * s.spb, epiano(midi_hz(m), 0.9, 0.08))
    return s.render({'uke': 2.2, 'pad': 0.7, 'bass': 0.25, 'drum': 0.25, 'hat': 1.2, 'lead': 1.2},
                    {'uke': 0.2, 'pad': 0.3, 'lead': 0.3})


def bai_tram_lang():
    """Trầm lắng (lưu ý, cảnh báo, chuyện thật): lớp nền dày + vài nốt piano chậm."""
    s = Song(70, 16)
    prog = [('A C E', 'A'), ('F A C', 'F'), ('C E G', 'C'), ('G B D', 'G')]
    for bar in range(s.bars):
        t0 = bar * 4 * s.spb
        ch, root = prog[bar % 4]
        ms = chord(ch, 3)
        s.add('pad', t0, pad([midi_hz(m) for m in ms] + [midi_hz(ms[0] - 12)], 4 * s.spb + 0.6, 0.5))
        s.add('bass', t0, bass(hz(root, 2), 3.5 * s.spb, 0.5))
        for k, st in enumerate((0, 1.5, 3)):
            m = ms[(k + bar) % 3] + 24
            s.add('piano', t0 + st * s.spb, epiano(midi_hz(m), 2.5, 0.16))
        if bar >= 4:
            s.add('drum', t0, kick(0.35)); s.add('drum', t0 + 0.35 * s.spb, kick(0.22))   # nhịp tim nhẹ
    return s.render({'pad': 1.0, 'bass': 0.25, 'piano': 1.3, 'drum': 0.3}, {'pad': 0.3, 'piano': 0.4})


BAI = {
    'nhe_nhang': ('Nhẹ nhàng (mặc định)', 'Piano ấm, trống rất nhẹ. Hợp đa số video kiến thức du học.', bai_nhe_nhang),
    'tuoi_sang': ('Tươi sáng', 'Ukulele vui tươi. Hợp tin vui: học bổng, đỗ visa, đi làm.', bai_tuoi_sang),
    'tram_lang': ('Trầm lắng', 'Nền dày, chậm. Hợp video lưu ý, cảnh báo, chuyện thật.', bai_tram_lang),
}


def ffmpeg():
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


def main():
    os.makedirs(OUT, exist_ok=True)
    meta = {}
    for key, (ten, mo_ta, fn) in BAI.items():
        y = fn()
        pcm = (np.clip(y, -1, 1) * 32767).astype(np.int16)
        p = subprocess.Popen([ffmpeg(), '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-',
                              '-c:a', 'aac', '-b:a', '128k', os.path.join(OUT, key + '.m4a')], stdin=subprocess.PIPE)
        p.communicate(pcm.tobytes())
        meta[key] = {'ten': ten, 'mo_ta': mo_ta, 'giay': round(len(y) / SR, 1), 'tu_soan': True}
        print(key, round(len(y) / SR, 1), 's')
    old = {}
    try:
        old = json.load(open(os.path.join(OUT, '_danh_sach.json'), encoding='utf-8'))
    except Exception:
        pass
    old.update(meta)
    json.dump(old, open(os.path.join(OUT, '_danh_sach.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
