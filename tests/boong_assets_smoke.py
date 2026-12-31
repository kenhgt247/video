"""Smoke test without TTS, music, network or GitHub secrets.
Run: python tests/boong_assets_smoke.py
Requires playwright and Chromium, optionally set CHROMIUM_PATH.
"""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
script = (root/'anime/mau/boong_what_if.txt').read_text(encoding='utf-8')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,
        args=['--no-sandbox','--allow-file-access-from-files','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1080,'height':1920})
    errors=[]
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.goto((root/'anime/phim.html').as_uri())
    page.evaluate('san()')
    result=page.evaluate("""s=>{
      const actors=Object.values(VAI).filter(x=>x.boongAsset);
      const scenes=Object.entries(KHO).filter(([,x])=>x.boongAsset);
      const props=Object.values(VAT).filter(x=>x.boongAsset);
      if(actors.length!==5||scenes.length!==4||props.length!==4)throw Error('Catalogue counts');
      for(const a of actors){if(timVai(a.ten)!==a.id)throw Error('Actor alias '+a.id);}
      for(const [id,s] of scenes){if(timNoi(s.ten)?.id!==id)throw Error('Scene alias '+id);
        const l=new Luoi();s.dung(l,s.buoi[0]);if(!l.v.length||l.v.some(x=>!Number.isFinite(x)))throw Error('Scene mesh '+id);}
      for(const a of props){if(timDo(a.ten)!==a.id)throw Error('Prop alias '+a.id);
        const l=new Luoi();a.ve(l);if(!l.v.length||l.v.some(x=>!Number.isFinite(x)))throw Error('Prop mesh '+a.id);}
      for(const pose of ['quan sát boong','giật mình boong','giải thích boong'])if(timCu(pose)!==pose)throw Error('Gesture '+pose);
      const kb=docKB(s);
      if(kb.bao.length||kb.thieu.length)throw Error(JSON.stringify({warnings:kb.bao,missing:kb.thieu}));
      if(kb.vai.Boong!=='boong'||kb.canh.length!==3)throw Error('Unexpected parsed script '+JSON.stringify(kb.vai));
      const tl=dungKB(kb,kb.loi.map(()=>2.5));
      ENV_=Array.from({length:Math.ceil(tl.T*60)+60},(_,i)=>Math.abs(Math.sin(i*.21))*.8);
      return {actors:actors.length,scenes:scenes.length,props:props.length,gestures:3,scriptScenes:kb.canh.map(c=>c.id),duration:tl.T,frames:tl.canh.map(c=>(c.t0+c.t1)/2)};
    }""",script)
    print(result,flush=True)
    for i,t in enumerate(result['frames']):
        metrics=page.evaluate("""t=>{const c=veKB(t),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
          let lit=0, min=255,max=0;for(let i=0;i<d.length;i+=52){const v=(d[i]+d[i+1]+d[i+2])/3;min=Math.min(min,v);max=Math.max(max,v);if(v>12&&d[i+3])lit++;}
          return {width:c.width,height:c.height,lit,min,max};}""",t)
        assert metrics['width']==1080 and metrics['height']==1920 and metrics['lit']>1000 and metrics['max']-metrics['min']>20,metrics
        if os.getenv('BOONG_PREVIEW_DIR'):
            out=Path(os.environ['BOONG_PREVIEW_DIR']);out.mkdir(parents=True,exist_ok=True)
            import base64
            b64=page.evaluate('C.toDataURL("image/png").split(",")[1]')
            (out/f'scene_{i+1}.png').write_bytes(base64.b64decode(b64))
        print('scene frame',i+1,metrics,flush=True)
    assert not errors,errors
    shared=browser.new_page()
    shared.set_content('<html><body></body></html>')
    shared.add_script_tag(path=str(root/'anime/hinh_chung.js'))
    assert shared.evaluate("Object.keys(HP.KHO).filter(k=>k.startsWith('boong_')).length")==4
    assert shared.evaluate("Object.keys(HP.VAT).filter(k=>k.startsWith('boong_')).length")==4
    browser.close()
    print('PASS: runtime catalog, aliases, geometry, script parsing, 3 WebGL frames, shared bundle.',flush=True)
