# -*- coding: utf-8 -*-
"""Tạo đoạn nghe thử cho mọi giọng VieNeu (và giọng nhân bản trong assets/giong).
Chạy: python engine/nghe_thu.py out_dir   -> out_dir/g_XX.m4a + out_dir/giong.json"""
import json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from lam_video import FF, clean_say  # noqa: E402

CAU = ('Xin chào, đây là giọng đọc của Du Học Hải Dương. '
       'Học bổng Bộ Giáo dục Đài Loan hỗ trợ tối đa bốn mươi nghìn Đài tệ mỗi học kỳ. Comment để được tư vấn nhé!')


def main(out):
    os.makedirs(out, exist_ok=True)
    from vieneu import Vieneu
    try:
        tts = Vieneu(precision='fp32')
    except TypeError:
        tts = Vieneu()
    items = []
    for it in tts.list_preset_voices():
        label = str(it[0] if isinstance(it, (list, tuple)) else it)
        vid = str(it[1]) if isinstance(it, (list, tuple)) and len(it) > 1 else label
        items.append((label, {'voice': vid}))
    gdir = os.path.join(HERE, 'assets', 'giong')
    for f in sorted(os.listdir(gdir)) if os.path.isdir(gdir) else []:
        if f.startswith('.'):
            continue
        ref = os.path.join(out, 'ref_' + os.path.splitext(f)[0] + '.wav')
        subprocess.run([FF, '-v', 'error', '-y', '-i', os.path.join(gdir, f), '-ac', '1', '-ar', '24000', '-t', '15', ref], check=True)
        items.append(('clone:' + f, {'ref_audio': ref}))
    text = clean_say(CAU)
    meta = []
    for i, (label, kw) in enumerate(items):
        wav = os.path.join(out, f'g_{i:02d}.wav')
        m4a = os.path.join(out, f'g_{i:02d}.m4a')
        try:
            audio = tts.infer(text, **kw)
            tts.save(audio, wav)
            subprocess.run([FF, '-v', 'error', '-y', '-i', wav, '-ac', '1', '-c:a', 'aac', '-b:a', '96k', m4a], check=True)
            os.remove(wav)
            meta.append({'label': label, 'file': os.path.basename(m4a)})
            print('OK', label, flush=True)
        except Exception as e:                      # một giọng lỗi thì bỏ qua, làm tiếp giọng khác
            print('LOI', label, e, flush=True)
    json.dump(meta, open(os.path.join(out, 'giong.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'nghe_thu')
