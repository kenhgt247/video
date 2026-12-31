"""Render a muted visual-only preview with the project's actual Anime engine."""
from pathlib import Path
import base64
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[1]
script = (root / 'anime/mau/boong_trong_luc_hanh_dong.txt').read_text(encoding='utf-8')
out = root / 'preview-story'
out.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(args=['--no-sandbox','--allow-file-access-from-files','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width':1080,'height':1920})
    page.set_default_timeout(300000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto((root / 'anime/phim.html').as_uri())
    page.evaluate('san()')
    data = page.evaluate("""s=>{
      const kb=docKB(s);
      if(kb.bao.length||kb.thieu.length||kb.canh.length!==3)throw Error(JSON.stringify(kb));
      const cues=kb.canh.flatMap(c=>c.muc.flatMap(m=>(m.nguoi||[]).flatMap(n=>n.cu||[])));
      for(const cue of ['thả bóng boong','nhảy chậm boong'])if(!cues.includes(cue))throw Error('Missing cue '+cue);
      const tl=dungKB(kb,kb.loi.map(()=>3.2));
      ENV_=Array.from({length:Math.ceil(tl.T*60)+60},()=>0);
      tl.phude=[]; KB_.khung=[]; // Visual-only preview: no subtitles or title.
      return {scenes:tl.canh.map(c=>({t0:c.t0,t1:c.t1})),cues};
    }""", script)
    print(data, flush=True)
    for scene_index, c in enumerate(data['scenes']):
        for frame in range(6):
            t = min(c['t1']-.15, c['t0']+.28+frame*.50)
            result = page.evaluate("""t=>{
              const cv=veKB(t),d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
              let min=255,max=0; for(let i=0;i<d.length;i+=80){const v=(d[i]+d[i+1]+d[i+2])/3;min=Math.min(min,v);max=Math.max(max,v);}
              return {range:max-min,png:cv.toDataURL('image/png').split(',')[1]};
            }""", t)
            if result['range']<20: raise AssertionError('Blank frame '+str(t))
            name = f'frame_{scene_index * 6 + frame:03}.png'
            (out / name).write_bytes(base64.b64decode(result['png']))
            print(name, 'time', round(t,2), 'range', result['range'], flush=True)
    if errors: raise AssertionError(errors)
    browser.close()
print('PASS: actual WebGL frames without subtitles', flush=True)
