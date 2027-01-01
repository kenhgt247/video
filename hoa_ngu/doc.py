"""Đọc lời cho hoạt hình dạy tiếng Trung: câu Việt dùng VieNeu, câu Trung dùng Kokoro (sherpa-onnx), Whisper nghe lại.
python hoa_ngu/doc.py hoa_ngu/tap_01.json out"""
import difflib, json, os, re, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ke_chuyen'))
import dung_phim as D
GIONG = {'ba': [45, 46, 47, 48], 'nam': [49, 50, 51, 52]}; TEN = {45: 'xiaobei', 46: 'xiaoni', 47: 'xiaoxiao', 48: 'xiaoyi', 49: 'yunjian', 50: 'yunxi', 51: 'yunxia', 52: 'yunyang'}
def cao_do(x, sr):
    n = int(.04 * sr); ra = []
    for i in range(0, len(x) - n * 2, n // 2):
        a = x[i:i + n * 2] - x[i:i + n * 2].mean()
        if np.sqrt((a ** 2).mean()) < .25 * np.sqrt((x ** 2).mean()): continue
        c = np.correlate(a, a, 'full')[len(a) - 1:]; lo, hi = int(sr / 420), int(sr / 75); k = lo + int(np.argmax(c[lo:hi]))
        if c[k] > .5 * c[0]: ra.append(sr / k)
    return round(float(np.median(ra)), 1) if ra else 0
def main(tep, out):
    import sherpa_onnx as so
    from faster_whisper import WhisperModel
    os.makedirs(out, exist_ok=True); kb = json.load(open(tep, encoding='utf-8')); m = os.environ['KOKORO']; bao = []
    viet = [l for l in kb['loi'] if l['ai'] == 'ke']; G, kt = D.doc_giong([{'loi': l['vi'], 'giong': 'Adam bựa'} for l in viet], out)
    for l, x in zip(viet, G): wavfile.write(f"{out}/{l['id']}.wav", D.SR, (x * 32767).clip(-32767, 32767).astype(np.int16))
    bao.append({'viet': kt})
    w = WhisperModel('small', device='cpu', compute_type='int8'); gon = lambda s: re.sub(r'[^\u4e00-\u9fff]', '', s)
    for toc in (1.0,):
        t = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(model=f'{m}/model.onnx', voices=f'{m}/voices.bin', tokens=f'{m}/tokens.txt', data_dir=f'{m}/espeak-ng-data', lexicon=f'{m}/lexicon-us-en.txt,{m}/lexicon-zh.txt'), num_threads=4), max_num_sentences=1))
        for l in kb['loi']:
            if l['ai'] == 'ke': continue
            for s in GIONG[l['ai']]:
                a = t.generate(l['doc'], sid=s, speed=.95 if l['ai'] == 'ba' else 1.0); x = np.asarray(a.samples, np.float32); p = f"{out}/{l['id']}_{TEN[s]}.wav"; wavfile.write(p, a.sample_rate, (x / (np.abs(x).max() + 1e-9) * .9 * 32767).astype(np.int16))
                y = resample_poly(x, 2, 3).astype(np.float32); q, _ = w.transcribe(np.concatenate([np.zeros(6000, np.float32), y, np.zeros(6000, np.float32)]), language='zh', beam_size=5, initial_prompt='以下是普通话的简体句子。'); n = ''.join(z.text for z in q)
                bao.append({'id': l['id'], 'giong': TEN[s], 'giay': round(len(x) / a.sample_rate, 2), 'cao': cao_do(x, a.sample_rate), 'nghe': n, 'diem': round(difflib.SequenceMatcher(None, gon(l['doc']), gon(n)).ratio(), 2)}); print(bao[-1], flush=True)
    json.dump(bao, open(f'{out}/bao.json', 'w', encoding='utf-8'), ensure_ascii=False)
main(*sys.argv[1:3])
