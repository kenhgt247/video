"""Ghép tiếng và quay phim: python hoa_ngu/dung.py tap_01.json thu_muc_giong ra.mp4"""
import json,os,subprocess,sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from scipy.io import wavfile
O=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(O,'..','ke_chuyen'));import dung_phim as D
SR=D.SR;FPS=30;FF='ffmpeg';CHON={'ba':'xiaobei','nam':'yunxi'}
def loc(x,af):return np.frombuffer(subprocess.run([FF,'-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',af,'-f','f32le','-ar',str(SR),'-'],input=x.astype(np.float32).tobytes(),capture_output=True,check=True).stdout,np.float32).copy()
def trang(p):
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1080,'height':1920});pg.goto(f'file://{O}/phim.html');pg.evaluate('document.fonts.load("800 40px T")');return b,pg
def khuc(a):
    from playwright.sync_api import sync_playwright
    d,i0,i1,f=a
    with sync_playwright() as p:
        b,pg=trang(p);pg.evaluate('d=>{batDau(d)}',d);e=subprocess.Popen([FF,'-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',str(FPS),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-crf','18','-preset','veryfast',f],stdin=subprocess.PIPE)
        for i in range(i0,i1):pg.evaluate('t=>ve(t)',i/FPS);e.stdin.write(pg.screenshot(type='jpeg',quality=93))
        e.stdin.close();assert e.wait()==0;b.close()
    return f
def main(tep,giong,ra):
    from playwright.sync_api import sync_playwright
    d=json.load(open(tep,encoding='utf-8'));X={}
    for l in d['loi']:
        x=D.doc_wav(f"{giong}/{l['id']}.wav" if l['ai']=='ke' else f"{giong}/{l['id']}_{CHON[l['ai']]}.wav")
        if l['ai']=='ba':x=loc(x,f'asetrate={int(SR*.86)},aresample={SR},atempo=1.12')      # trầm hơn cho ra giọng bà
        if l['id'][0]=='o' and l['ai']=='nam':x=loc(x,'atempo=0.8')                            # phần đọc theo: chậm lại
        X[l['id']]=x;l['dai']=round(len(x)/SR,3);h=SR//50;k=len(x)//h;e=np.sqrt((x[:k*h].reshape(k,h)**2).mean(1));e=np.convolve(e,[.25,.5,.25],'same');l['env']=[round(float(v),2) for v in np.clip(e/(np.percentile(e,92)+1e-9),0,1)]
        if l.get('zh','').count('！')>1:
            n=D.nhip_cau(x);g=max(range(1,len(n)),key=lambda i:n[i][0]-n[i-1][1]) if len(n)>1 else None
            if l['id']=='b1':l['giua']=n[g][0] if g else l['dai']*.5
    with sync_playwright() as p:b,pg=trang(p);r=pg.evaluate('d=>batDau(d)',d);b.close()
    T,L,K=r['T'],r['L'],r['K'];N=int(T*SR);vo=np.zeros(N+SR*3);fx=vo.copy()
    for i,x in X.items():j=int(L[i]['a']*SR);vo[j:j+len(x)]+=x
    def am(ten,t,to):x=D.tieng(ten);j=max(0,int(t*SR));m=min(len(x),len(fx)-j);fx[j:j+m]+=x[:m]*to
    am('bup',.05,1);[am('buoc',L['b1']['a']-.5+.22*i,.8) for i in range(4)]
    for i in('b1','n1','b2','n2','b3','n3','b4','n4'):am('bup',L[i]['a']-.08,.8)
    for i,v in(('n1',.5),('n2',.75),('n3',1)):am('boong',L[i]['a']+.3,v*.55)
    for i in('n2','n3'):am('vut_nhe',L[i]['a']-.1,.9)
    am('vut',K['soi'],.9);am('tram',K['soi']+.25,.8);am('dau',K['do'],1.3);am('vut',L['n4']['a']+.15,.8);am('ting',L['n4']['a']+.85,1);am('tien',L['n4']['a']+.8,.8);am('vut',K['hoc'],.7)
    for i in('o1','o2','o3'):am('bup',L[i]['a']-.25,.9);am('ting',L[i]['b']+.1,.45)
    am('vut',K['cuoi'],.6);am('chuong',T+9,0)
    raw=subprocess.run([FF,'-v','error','-i',f'{O}/../engine/assets/nhac/tinh_nghich.m4a','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout;m=np.frombuffer(raw,np.float32).astype(float);m=m/(np.sqrt((m**2).mean())+1e-9)*.17*10**(-16/20);mu=np.tile(m,len(vo)//len(m)+1)[:len(vo)]
    t=np.arange(len(vo))/SR;noi=np.clip(np.convolve((np.abs(vo)>.01)[::441].astype(float),np.ones(40)/40,'same')*1.6,0,1);mu*=1-.5*np.interp(t,np.arange(len(noi))*.01,noi)
    mu*=1-np.clip((t-K['soi'])/.15,0,1)*np.clip((L['n4']['a']+.5-t)/.3,0,1)                     # lặng nhạc lúc bị bắt quả tang
    y=(vo*1.5+fx*.85+mu)[:N];k=int(.6*SR);y[-k:]*=np.linspace(1,0,k);y=np.tanh(y);tam=ra+'_tam';os.makedirs(tam,exist_ok=True);wavfile.write(f'{tam}/t.wav',SR,(y/np.abs(y).max()*.9*32767).astype(np.int16))
    F=int(T*FPS);n=os.cpu_count();M=[F*i//n for i in range(n+1)]
    with ProcessPoolExecutor(n) as ex:fs=list(ex.map(khuc,[(d,M[i],M[i+1],f'{tam}/{i:02d}.mp4') for i in range(n)]))
    open(f'{tam}/ds.txt','w').write(''.join(f"file '{os.path.abspath(f)}'\n" for f in fs))
    subprocess.run([FF,'-v','error','-y','-f','concat','-safe','0','-i',f'{tam}/ds.txt','-i',f'{tam}/t.wav','-map','0:v','-map','1:a','-c:v','copy','-af','loudnorm=I=-15:TP=-1.5','-ar','44100','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',ra],check=True);json.dump(d,open(f'{tam}/d.json','w'));print(T,K,{i:(round(v['a'],2),round(v['b'],2)) for i,v in L.items()},d['loi'][1].get('giua'))
if __name__=='__main__':main(*sys.argv[1:4])
