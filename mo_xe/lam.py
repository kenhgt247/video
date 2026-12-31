"""Kịch bản chữ -> video "Mổ xẻ 3D": món đồ bung ra từng linh kiện rồi ráp lại, có giọng đọc VieNeu.
Cách gọi giống anime/lam_phim.py (dùng chung phần chia khúc, đọc lời, ghép phim):
python mo_xe/lam.py job.json out | --giong job.json tam | --phan tam k | --ghep tam out
python mo_xe/lam.py kich_ban.txt out      dựng thử từ tệp chữ.  FAKE_TTS=1: tiếng bíp thay giọng đọc."""
import json, os, sys
import numpy as np
O = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(O, '..', 'anime'), os.path.join(O, '..', 'ke_chuyen')]
import lam_phim as L
L.O = O; L.FPS = 30
def them_tieng():
    """Tiếng riêng của trang này: khớp linh kiện, quạt chạy."""
    import dung_phim as D
    t0, n0 = D.tieng, D.nen_tieng
    def lach():
        t = D.t_(.16); return np.exp(-55 * t) * np.sin(2 * np.pi * 1400 * t) * .16 + np.exp(-28 * t) * np.sin(2 * np.pi * 190 * t) * .34 + D.on(.16, 1500, 9000) * np.exp(-200 * t) * .2
    def quat(d):
        n = int(d * D.SR); t = np.arange(n) / D.SR; y = D.on(d, 180, 1500) * .055 * (1 + .25 * np.sin(2 * np.pi * 19 * t)) + np.sin(2 * np.pi * 95 * t) * .016
        k = min(int(.9 * D.SR), n // 3); y[:k] *= np.linspace(0, 1, k); y[-k:] *= np.linspace(1, 0, k); return y
    def ru():  # điện thoại rung trên bàn
        t = D.t_(.5); v = np.minimum(1, t / .03) * np.minimum(1, (.5 - t) / .05); return (np.sin(2 * np.pi * 172 * t) * .4 + np.sign(np.sin(2 * np.pi * 172 * t)) * .1 + D.on(.5, 300, 1400) * .12) * v * .8
    def u_u(d):  # quạt kẹt, chỉ kêu ù
        n = int(d * D.SR); t = np.arange(n) / D.SR; y = (np.sin(2 * np.pi * 100 * t) + .5 * np.sin(2 * np.pi * 200 * t) + .25 * np.sin(2 * np.pi * 300 * t)) * .035 * (1 + .15 * np.sin(2 * np.pi * 1.3 * t))
        k = min(int(.15 * D.SR), n // 3); y[:k] *= np.linspace(0, 1, k); y[-k:] *= np.linspace(1, 0, k); return y
    def quet():  # tia quét biến vật cổ thành linh kiện
        t = D.t_(1.0); f = 240 * 2 ** (2.2 * t); ph = 2 * np.pi * np.cumsum(f) / D.SR; e = np.sin(np.pi * t) ** 1.3
        return (np.sin(ph) * .10 + np.sin(1.5 * ph) * .05 + D.on(1.0, 2500, 9000) * .10 * (.6 + .4 * np.sin(2 * np.pi * 23 * t))) * e
    def so():    # số năm chạy
        y = np.zeros(int(.95 * D.SR)); p = 0.0; k = .035
        while p < .85:
            z = D.t_(.03); i = int(p * D.SR); y[i:i + len(z)] += np.sin(2 * np.pi * 2100 * z) * np.exp(-190 * z) * .3; p += k; k *= 1.09
        return y
    def zap():   # tia laser
        t = D.t_(.28); ph = 2 * np.pi * np.cumsum(2600 * np.exp(-14 * t) + 180) / D.SR; return (np.sign(np.sin(ph)) * .10 + np.sin(ph) * .16 + D.on(.28, 2500, 11000) * .16) * np.exp(-13 * t)
    def bum():   # giọt thiếc nổ
        t = D.t_(1.1); return np.sin(2 * np.pi * (44 * t + 5 * (1 - np.exp(-16 * t)))) * np.exp(-4.6 * t) * .75 + D.on(1.1, 90, 900) * np.exp(-7 * t) * .4
    def phut():  # lửa phụt
        t = D.t_(2.2); v = np.minimum(1, t / .05) * np.exp(-1.3 * t); return (D.on(2.2, 60, 700) * .6 + D.on(2.2, 700, 5000) * .16 * (.6 + .4 * np.sin(2 * np.pi * 13 * t))) * v
    def xi():    # khí xì ra
        t = D.t_(1.3); return D.on(1.3, 3000, 11000) * .22 * np.minimum(1, t / .08) * np.exp(-1.8 * t)
    RIENG = {'phut': phut, 'xi': xi, 'zap': zap, 'bum': bum, 'lach': lach, 'ru': ru, 'quet': quet, 'so': so}
    D.tieng = lambda ten: RIENG[ten]() if ten in RIENG else t0(ten)
    D.nen_tieng = lambda loai, d: quat(d) if loai == 'quat' else u_u(d) if loai == 'u_u' else n0(loai, d)
def ghep(tam, out): return {**L.ghep(tam, out), 'loai': 'mo_xe'}
if __name__ == '__main__':
    A = sys.argv[1:]
    if A[0] == '--phan': L.phan(A[1], int(A[2])); sys.exit()
    try:
        if A[0] == '--ghep': L.ghi(A[2], ghep(A[1], A[2])); sys.exit()
        them_tieng(); i = 1 if A[0] == '--giong' else 0; f = A[i]
        job = json.load(open(f, encoding='utf-8')) if f.endswith('.json') else {'script': open(f, encoding='utf-8').read()}
        if 'phim' in next((d.lower() for d in job['script'].split('\n') if d.strip().upper().startswith('ĐỒ:')), ''):   # phim ngắn: đọc nhanh, dứt khoát
            cu = L.nhanh; L.nhanh = lambda x, k, sr: cu(x, float(job.get('toc_do') or 1.2), sr)
        if i: L.giong(job, A[2]); sys.exit()
        tam = f'{A[1]}/_tam'
        for k in range(L.giong(job, tam)): L.phan(tam, k)
        L.ghi(A[1], ghep(tam, A[1]))
    except Exception as e:
        L.ghi(A[2] if A[0].startswith('--') else A[1], {**L.loi_(e), 'loai': 'mo_xe'}); sys.exit(1)
