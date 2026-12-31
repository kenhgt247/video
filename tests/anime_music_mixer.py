"""Check user-provided audio formats and mute behavior using synthetic test tones."""
import sys
import tempfile
import subprocess
from pathlib import Path

import numpy as np
from scipy.io import wavfile

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / 'ke_chuyen'))
import dung_phim as mixer

with tempfile.TemporaryDirectory() as temp:
    mixer.GOC = temp
    folder = Path(temp) / 'engine' / 'assets' / 'nhac'
    folder.mkdir(parents=True)
    sr = mixer.SR
    tone = (np.sin(2 * np.pi * 440 * np.arange(sr * 2) / sr) * 16000).astype(np.int16)
    source = folder / 'source.wav'
    wavfile.write(source, sr, tone)
    tl = {'T': 3., 'noi': [], 'am': [], 'canh': [], 'shots': []}
    for ext in ['wav', 'mp3', 'm4a', 'ogg', 'aac']:
        target = folder / ('tl_test.' + ext)
        if ext == 'wav':
            target.write_bytes(source.read_bytes())
        else:
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(source), str(target)], check=True)
        path, _ = mixer.tron_tieng(tl, [], 'tl_test', 50, temp)
        assert np.any(wavfile.read(path)[1]), f'{ext}: no audio'
        path, _ = mixer.tron_tieng(tl, [], 'tl_test', 0, temp)
        assert not np.any(wavfile.read(path)[1]), f'{ext}: mute failed'
        target.unlink()
    try:
        mixer.tron_tieng(tl, [], 'tl_missing', 50, temp)
    except RuntimeError:
        pass
    else:
        raise AssertionError('Missing audio must fail rather than render silently')
print('PASS: uploaded audio formats, mute, missing file')
