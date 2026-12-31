"""Landscape (16:9) frame check for the anime renderer, no TTS or network.
Run: python tests/khung_ngang_preview.py [script.txt] [out_dir] [--doc]
 --doc renders the same frames in portrait for comparison.
Renders one frame per shot kind (rong, nhom, trung, can, tia, hinh, bang, xoay, ket) plus the cover.
"""
from pathlib import Path
import base64, os, sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
args = [a for a in sys.argv[1:] if not a.startswith('--')]
doc = '--doc' in sys.argv
script = Path(args[0] if args else root / 'anime/mau/mot_nguoi_ke.txt').read_text(encoding='utf-8')
out = Path(args[1] if len(args) > 1 else root / ('out/khung_doc' if doc else 'out/khung_ngang')); out.mkdir(parents=True, exist_ok=True)
W, H = (1080, 1920) if doc else (1920, 1080)

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,
        args=['--no-sandbox', '--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    page = browser.new_page(); page.set_default_timeout(0)
    if not doc: page.add_init_script("window.KHUNG_HINH='ngang'")
    errors = []; page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((root / 'anime/phim.html').as_uri()); page.evaluate('san()')
    shots = page.evaluate("""s=>{const kb=docKB(s);const tl=dungKB(kb,kb.loi.map(l=>Math.max(1.2,l.loi.split(/\\s+/).length/4.4)));
      ENV_=Array.from({length:Math.ceil(tl.T*60)+60},(_,i)=>Math.abs(Math.sin(i*.21))*.8);
      const seen={},r=[];for(const s of tl.shots){if(seen[s.k])continue;seen[s.k]=1;r.push([s.k,Math.min(s.t1-.05,s.t0+Math.min(1.2,(s.t1-s.t0)*.6))]);}return r;}""", script)
    print('shots:', shots, flush=True)
    def save(name, url):
        (out / name).write_bytes(base64.b64decode(url.split(',')[1])); print('wrote', out / name, flush=True)
    for k, t in shots:
        r = page.evaluate("t=>{const c=veKB(t);return [c.width,c.height,c.toDataURL('image/jpeg',.9)]}", t)
        assert r[:2] == [W, H], r[:2]
        save(f'{k}.jpg', r[2])
    r = page.evaluate("()=>{const c=biaKB();return [c.width,c.height,c.toDataURL('image/jpeg',.9)]}")
    assert r[:2] == [W, H], r[:2]
    save('bia.jpg', r[2])
    assert not errors, errors
    browser.close()
print('PASS', W, 'x', H, flush=True)
