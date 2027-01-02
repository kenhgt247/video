"""Dựng phim hoạt hình tiếng Việt: python hoa_ngu/dung_viet.py viet_47.json thu_muc_giong phim_47.html nhac ra.mp4"""
import json,os,subprocess,sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from scipy.io import wavfile
O=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,O);sys.path.insert(0,os.path.join(O,'..','ke_chuyen'));import dung_phim as D,dung as H
SR=D.SR;FPS=30;FF='ffmpeg'
def trang(p,html):
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1080,'height':1920});pg.goto(f'file://{O}/{html}');pg.evaluate('document.fonts.load("800 40px T")');return b,pg
def khuc(a):
    from playwright.sync_api import sync_playwright
    d,i0,i1,f,html=a
    with sync_playwright() as p:
        b,pg=trang(p,html);pg.evaluate('d=>{batDau(d)}',d);e=subprocess.Popen([FF,'-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',str(FPS),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-crf','18','-preset','veryfast',f],stdin=subprocess.PIPE)
        for i in range(i0,i1):pg.evaluate('t=>ve(t)',i/FPS);e.stdin.write(pg.screenshot(type='jpeg',quality=93))
        e.stdin.close();assert e.wait()==0;b.close()
    return f
def main(tep,giong,html,nhac,ra):
    from playwright.sync_api import sync_playwright
    d=json.load(open(tep,encoding='utf-8'));X={}
    for l in d['loi']:
        x=D.doc_wav(f"{giong}/{l['id']}.wav");x=H.loc(x,f"atempo={d.get('toc_do',1.08)}"+(',highpass=f=450,lowpass=f=3000,volume=1.5' if l['ai']=='kia' else ''))
        X[l['id']]=x;l['dai']=round(len(x)/SR,3);h=SR//50;k=len(x)//h;e=np.sqrt((x[:k*h].reshape(k,h)**2).mean(1));e=np.convolve(e,[.25,.5,.25],'same');l['env']=[round(float(v),2) for v in np.clip(e/(np.percentile(e,92)+1e-9),0,1)]
    with sync_playwright() as p:b,pg=trang(p,html);r=pg.evaluate('d=>batDau(d)',d);b.close()
    T,L=r['T'],r['L'];N=int(T*SR);vo=np.zeros(N+SR*3);fx=vo.copy()
    for i,x in X.items():j=int(L[i]['a']*SR);vo[j:j+len(x)]+=x
    for ten,t,to in r['am']:x=D.tieng(ten);j=max(0,int(t*SR));m=min(len(x),len(fx)-j);fx[j:j+m]+=x[:m]*to
    raw=subprocess.run([FF,'-v','error','-i',f'{O}/../engine/assets/nhac/{nhac}.m4a','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout;m=np.frombuffer(raw,np.float32).astype(float);m=m/(np.sqrt((m**2).mean())+1e-9)*.17*10**(-17/20);mu=np.tile(m,len(vo)//len(m)+1)[:len(vo)]
    t=np.arange(len(vo))/SR;noi=np.clip(np.convolve((np.abs(vo)>.01)[::441].astype(float),np.ones(40)/40,'same')*1.6,0,1);mu*=1-.5*np.interp(t,np.arange(len(noi))*.01,noi)
    for a,b in r['lang']:mu*=1-np.clip((t-a)/.15,0,1)*np.clip((b-t)/.3,0,1)
    y=(vo*1.5+fx*.8+mu)[:N];k=int(.6*SR);y[-k:]*=np.linspace(1,0,k);y=np.tanh(y);tam=ra+'_tam';os.makedirs(tam,exist_ok=True);wavfile.write(f'{tam}/t.wav',SR,(y/np.abs(y).max()*.9*32767).astype(np.int16))
    F=int(T*FPS);n=os.cpu_count();M=[F*i//n for i in range(n+1)]
    with ProcessPoolExecutor(n) as ex:fs=list(ex.map(khuc,[(d,M[i],M[i+1],f'{tam}/{i:02d}.mp4',html) for i in range(n)]))
    open(f'{tam}/ds.txt','w').write(''.join(f"file '{os.path.abspath(f)}'\n" for f in fs))
    subprocess.run([FF,'-v','error','-y','-f','concat','-safe','0','-i',f'{tam}/ds.txt','-i',f'{tam}/t.wav','-map','0:v','-map','1:a','-c:v','copy','-af','loudnorm=I=-15:TP=-1.5','-ar','44100','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',ra],check=True);json.dump(d,open(f'{tam}/d.json','w'));print(T,{i:(round(v['a'],2),round(v['b'],2)) for i,v in L.items()})
if __name__=='__main__':main(*sys.argv[1:6])
