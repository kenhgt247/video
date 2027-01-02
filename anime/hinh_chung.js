// TỆP TỰ SINH bởi anime/gop_hinh.py, đừng sửa tay
const HP=(()=>{const bo=s=>s.normalize('NFC').toLowerCase().trim(),coTu=(s,w)=>new RegExp('(^|[^\\p{L}])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'($|[^\\p{L}])','u').test(s);
const VAI={},MU_={},ghepVai=()=>({id:null}),VO=()=>{};
// Camera rotation: cam.yaw (turn right +) and cam.pitch (look up +). camR gives the camera's right/up/forward
// axes in world space, camQ maps a world point into camera space (x right, y up, z forward), camM is the GLSL mat3.
const camR=cam=>{const y=cam.yaw||0,p=cam.pitch||0;if(!y&&!p)return null;const cy=Math.cos(y),sy=Math.sin(y),cp=Math.cos(p),sp=Math.sin(p),f=[sy*cp,sp,cy*cp],r=[cy,0,-sy];return[r,[f[1]*r[2]-f[2]*r[1],f[2]*r[0]-f[0]*r[2],f[0]*r[1]-f[1]*r[0]],f];};
const camQ=(cam,p)=>{const d=[p[0]-cam.x,p[1]-cam.y,p[2]-cam.z],R=camR(cam);return R?R.map(a=>a[0]*d[0]+a[1]*d[1]+a[2]*d[2]):d;};
const camM=cam=>{const R=camR(cam)||[[1,0,0],[0,1,0],[0,0,1]];return new Float32Array([...R[0],...R[1],...R[2]]);};
// CẢNH: trời, mây, núi, tre, mái ngói, cỏ: vẽ bằng nét cọ code. Khung dọc 1080x1920.
// Khung ngang (window.KHUNG_HINH='ngang' hoặc ?khung=ngang): khung ảo rộng 1920, cao 1920 như cũ; ảnh xuất 1920x1080 là dải giữa (từ KY).
const NGANG=typeof window!=='undefined'&&(window.KHUNG_HINH==='ngang'||typeof location!=='undefined'&&/[?&]khung=ngang(&|$)/.test(location.search||''));
const W=NGANG?1920:1080,H=1920,KH=NGANG?1080:1920;const sr=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};const kep=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mem=x=>{x=kep(x);return x*x*(3-2*x);},tr=(a,b,k)=>a+(b-a)*k;
const mix=(a,b,k)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const A=p(a),B=p(b);return'#'+A.map((x,i)=>Math.round(tr(x,B[i],kep(k))).toString(16).padStart(2,'0')).join('');};
const LW=2600,CT=1500; // mỗi lớp rộng 2600, chân trời của lớp ở CT
function cham(g,x,y,r,mau,R,det=1){ // một mảng cọ gồ ghề
 g.fillStyle=mau;g.beginPath();const n=9;for(let i=0;i<=n;i++){const a=i/n*6.283,q=r*(.82+.3*R())*(i===n?1:1);const X=x+Math.cos(a)*q,Y=y+Math.sin(a)*q*.86;i?g.quadraticCurveTo(x+Math.cos(a-.35)*q*1.12,y+Math.sin(a-.35)*q*.98,X,Y):g.moveTo(X,Y);}g.fill();}
function troi(){const c=cvs(W,H),g=c.getContext('2d'),R=sr(5);const G=g.createLinearGradient(0,0,0,1420);[[0,'#16308c'],[.3,'#2553b8'],[.55,'#4c83d6'],[.76,'#9fb0dd'],[.9,'#f6bfae'],[1,'#ffd9a8']].forEach(q=>G.addColorStop(...q));g.fillStyle=G;g.fillRect(0,0,W,H);
 for(let i=0;i<900;i++){g.globalAlpha=.028;g.fillStyle=R()<.5?'#fff':'#102a80';g.beginPath();const y=R()*1300;g.ellipse(R()*W,y,60+R()*160,5+R()*9,-.05,0,7);g.fill();}g.globalAlpha=1;
 for(let i=0;i<70;i++){g.globalAlpha=.35+.6*R();g.fillStyle='#fff';g.beginPath();g.arc(R()*W,R()*800,1+R()*2.6,0,7);g.fill();}g.globalAlpha=1;return c;}
function may(g,R,x,y,s){ // khối mây tích: nhiều múi lớn chồng lên nhau, sáng từ trái
 const P=[];const cot=5+(R()*2|0),cao=[...Array(cot)].map((_,k)=>s*(.45+.95*Math.pow(Math.sin(Math.PI*(k+.7)/(cot+.4)),1.4))*(.75+.45*R()));
 cao.forEach((h,k)=>{const cx=(k/(cot-1)-.5)*s*1.9;for(let i=0;i<9;i++){const q=i/8;P.push([cx+(R()-.5)*s*.34*(1.1-q*.7),-q*h,s*(.30-.13*q)*(.85+.35*R()),q*h/s]);}});P.sort((a,b)=>a[1]-b[1]);
 for(const p of P)cham(g,x+p[0]+p[2]*.06,y+p[1]+p[2]*.04,p[2]*1.06,'#8088c8',R);
 for(const p of P){const q=p[3],X=x+p[0],Y=y+p[1],r=p[2];const G=g.createRadialGradient(X-r*.45,Y-r*.5,r*.1,X,Y,r*1.25);G.addColorStop(0,mix('#e79bab','#ffd3bd',q*.95));G.addColorStop(.42,mix('#d08db4','#ffb3a4',q*.9));G.addColorStop(.72,mix('#a487c4','#d68fb4',q*.8));G.addColorStop(1,'#8a88ca');cham(g,X,Y,r,G,R);}
 for(const p of P){const q=p[3];if(q<.35||R()<.25)continue;const X=x+p[0],Y=y+p[1],r=p[2];g.globalAlpha=.75;for(let i=0;i<3;i++){const a=3.5+R()*1.1,z=r*(.30+.12*R());cham(g,X+Math.cos(a)*r*.52,Y+Math.sin(a)*r*.5,z,i?'#ffd8c4':'#ffc3b0',R);}g.globalAlpha=1;}
 const m=g.createLinearGradient(0,y-s*.25,0,y+s*.32);m.addColorStop(0,'rgba(0,0,0,0)');m.addColorStop(.9,'rgba(0,0,0,1)');g.save();g.globalCompositeOperation='destination-out';g.fillStyle=m;g.fillRect(x-s*1.6,y-s*.25,s*3.2,s*.8);g.restore();}
function lopMay(){const c=cvs(LW,1700),g=c.getContext('2d'),R=sr(21);const V=[[1330,1260,230],[330,1240,330],[2330,1230,330],[830,1190,420],[1820,1170,430]];
 for(const v of V){const t=cvs(LW,1700);may(t.getContext('2d'),R,...v);g.drawImage(t,0,0);}
 for(const [x,y,l] of[[500,420,420],[1500,300,520],[2200,520,300],[1050,640,260]])for(let i=0;i<26;i++){g.globalAlpha=.3;g.fillStyle=i%2?'#ffc3b4':'#e8b2c8';g.beginPath();g.ellipse(x+(R()-.5)*l,y+(R()-.5)*34-(R()*20),l*.22*R()+30,4+R()*7,-.14,0,7);g.fill();}g.globalAlpha=1;return c;}
function lopNui(){const c=cvs(LW,1700),g=c.getContext('2d'),R=sr(9);const nui=(x,w,h,a,b)=>{const p=new Path2D();p.moveTo(x-w,CT);p.bezierCurveTo(x-w*.7,CT-h*.5,x-w*.52,CT-h*.95,x-w*.1,CT-h);p.bezierCurveTo(x+w*.38,CT-h*1.02,x+w*.5,CT-h*.55,x+w,CT);const G=g.createLinearGradient(0,CT-h,0,CT);G.addColorStop(0,a);G.addColorStop(1,b);g.fillStyle=G;g.fill(p);g.save();g.clip(p);for(let i=0;i<70;i++){g.globalAlpha=.16;g.fillStyle=R()<.5?'#fff0ea':'#4c5fa6';const X=x+(R()-.5)*2*w,Y=CT-R()*h;g.beginPath();g.ellipse(X,Y,6+R()*16,24+R()*60,.25*(R()-.5),0,7);g.fill();}g.restore();g.globalAlpha=1;};
 for(const v of[[180,260,300],[620,200,390],[960,270,260],[1420,220,360],[1760,300,280],[2120,210,400],[2480,260,300]])nui(v[0],v[1],v[2],'#8c9ad2','#d9bfd2');for(const v of[[60,300,170],[800,340,190],[1580,360,170],[2300,340,190]])nui(v[0],v[1],v[2],'#7289bd','#b9b4d2');return c;}
function cay(g,R,x,y,s,A){ // cây tán tròn
 g.strokeStyle=A[3];g.lineCap='round';for(const [a,b,w] of[[0,-1.0,.085],[-.28,-1.2,.045],[.3,-1.15,.045],[.08,-1.4,.04]]){g.lineWidth=w*s;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+a*s*.1,y-s*.6,x+a*s,y+b*s);g.stroke();}
 const P=[];for(let i=0;i<62;i++){const a=R()*6.283,r=Math.sqrt(R());P.push([Math.cos(a)*r*.62,-1.28+Math.sin(a)*r*.42]);}
 P.sort((a,b)=>b[1]-a[1]);for(const p of P)la(g,R,x+p[0]*s,y+p[1]*s,s*.17,A[0],12);for(const p of P)la(g,R,x+p[0]*s-.03*s,y+p[1]*s-.05*s,s*.13,A[1],9);for(const p of P)if(p[1]<-1.22||R()<.25)la(g,R,x+p[0]*s-.06*s,y+p[1]*s-.09*s,s*.09,A[2],8);}
function la(g,R,x,y,r,mau,n){g.fillStyle=mau;for(let i=0;i<n;i++){const a=R()*6.283,q=r*Math.sqrt(R());g.beginPath();g.ellipse(x+Math.cos(a)*q,y+Math.sin(a)*q,r*(.24+.18*R()),r*(.14+.1*R()),R()*3,0,7);g.fill();}}
function tre(g,R,x,y,s,A){for(let i=0;i<17;i++){const d=(R()-.5)*1.5,h=s*(1.05+.6*R()),bx=x+(R()-.5)*s*.4,ex=bx+d*s*.62,ey=y-h;g.strokeStyle=R()<.5?A[3]:A[0];g.lineWidth=s*.022;g.beginPath();g.moveTo(bx,y);g.bezierCurveTo(bx+d*s*.05,y-h*.5,bx+d*s*.2,y-h*.92,ex,ey);g.stroke();
  for(let k=0;k<34;k++){const t=.35+.65*R(),u=1-t,X=u*u*u*bx+3*u*u*t*(bx+d*s*.05)+3*u*t*t*(bx+d*s*.2)+t*t*t*ex,Y=u*u*u*y+3*u*u*t*(y-h*.5)+3*u*t*t*(y-h*.92)+t*t*t*ey;const L=s*(.09+.09*R()),a=(d>0?.7:2.4)+(R()-.5)*1.7;g.fillStyle=A[R()<.42?0:R()<.62?1:2];g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+Math.cos(a+.3)*L*.5,Y+Math.sin(a+.3)*L*.5,X+Math.cos(a)*L,Y+Math.sin(a)*L);g.quadraticCurveTo(X+Math.cos(a-.3)*L*.5,Y+Math.sin(a-.3)*L*.5,X,Y);g.fill();}}}
function cau(g,R,x,y,s,A){g.strokeStyle='#7d7484';g.lineWidth=s*.045;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+s*.05,y-s*.8,x+s*.02,y-s*1.6);g.stroke();for(let i=0;i<9;i++){const a=-Math.PI*(i+.2)/8.6,L=s*(.5+.1*R()),ex=x+s*.02+Math.cos(a)*L,ey=y-s*1.6+Math.sin(a)*L*.55+L*.28;for(let k=0;k<22;k++){const t=k/21,X=tr(x+s*.02,ex,t),Y=tr(y-s*1.6,ey,t)-Math.sin(t*3.14)*s*.13;g.strokeStyle=A[k%3===0?2:a<-1.57?1:0];g.lineWidth=s*.016;g.beginPath();g.moveTo(X,Y);g.lineTo(X+Math.cos(a)*s*.05,Y+s*(.13*Math.sin(t*3)+.02));g.stroke();}}}
function nha(g,R,x,y,s,o={}){const w=s*1.5,h=s*.5;g.fillStyle=o.t||'#d9b48f';g.fillRect(x-w/2,y-h,w,h);g.fillStyle='rgba(80,50,110,.33)';g.fillRect(x-w/2,y-h,w,h*.24);g.fillRect(x+w*.26,y-h,w*.24,h);
 for(let i=0;i<18;i++){g.globalAlpha=.16;g.fillStyle=R()<.5?'#fff':'#6a4a66';g.fillRect(x-w/2+R()*w*.9,y-h+R()*h,s*.1*R()+4,s*.05*R()+3);}g.globalAlpha=1;
 for(const k of[-.32,0,.32]){g.fillStyle='#4d2f3c';g.fillRect(x+k*w-s*.1,y-h*.76,s*.2,k?h*.44:h*.76);g.fillStyle='#ffcf6b';g.fillRect(x+k*w-s*.075,y-h*.7,s*.15,k?h*.32:h*.62);g.fillStyle='#4d2f3c';g.fillRect(x+k*w-s*.008,y-h*.72,s*.016,k?h*.36:h*.7);}
 const p=new Path2D();p.moveTo(x-w*.6,y-h*.92);p.quadraticCurveTo(x-w*.47,y-h*1.25,x-w*.42,y-h*2.0);p.lineTo(x+w*.42,y-h*2.0);p.quadraticCurveTo(x+w*.47,y-h*1.25,x+w*.6,y-h*.92);p.closePath();g.fillStyle='#c5523c';g.fill(p);g.save();g.clip(p);for(let j=0;j<11;j++)for(let i=-24;i<25;i++){const Y=y-h*2+j*h*.105,X=x+(i+(j%2)*.5)*s*.045*(1+j*.03);g.fillStyle=['#d9654a','#b8452f','#e98a62','#a03c33'][(R()*4)|0];g.beginPath();g.ellipse(X,Y,s*.024,s*.03,0,0,7);g.fill();}const G=g.createLinearGradient(x-w*.5,0,x+w*.5,0);G.addColorStop(0,'rgba(255,190,140,.35)');G.addColorStop(.6,'rgba(90,40,100,.0)');G.addColorStop(1,'rgba(60,30,100,.45)');g.fillStyle=G;g.fillRect(x-w,y-h*2.1,w*2,h*2);g.restore();g.fillStyle='#8a3530';g.fillRect(x-w*.44,y-h*2.06,w*.88,h*.1);}
const XA=['#54709a','#7f9ab4','#b3bfc6','#5c5a7c'],GAN=['#1f4a48','#3a7450','#8bb35e','#4a3a4e'];
function lopLang(){const c=cvs(LW,1700),g=c.getContext('2d'),R=sr(33);for(let x=0;x<LW;x+=88)la(g,R,x+R()*50,CT-34,74,XA[R()<.5?0:1],26);for(const v of[[150,210],[760,250],[1500,230],[2260,250]])cay(g,R,v[0],CT,v[1],XA);for(const v of[[420,190],[1130,210],[1900,190]])tre(g,R,v[0],CT,v[1],XA);
 return c;}
function lopGan(){const c=cvs(LW,1700),g=c.getContext('2d'),R=sr(48);tre(g,R,130,CT+6,330,GAN);nha(g,R,560,CT+8,250);cau(g,R,835,CT+6,260,GAN);cau(g,R,905,CT+8,215,GAN);cay(g,R,1180,CT+8,300,GAN);tre(g,R,1560,CT+6,360,GAN);nha(g,R,1970,CT+8,230,{t:'#c9c08d'});cay(g,R,2330,CT+8,330,GAN);cau(g,R,1745,CT+8,250,GAN);
 for(let x=0;x<LW;x+=40)la(g,R,x+R()*30,CT-4,34,GAN[R()<.55?0:1],12);for(let x=0;x<LW;x+=54)la(g,R,x+R()*40,CT-16,18,GAN[2],6);
 g.strokeStyle='#3b3350';g.fillStyle='#3b3350';for(const x of[330,1400,2470]){g.fillRect(x-6,CT-540,12,545);g.fillRect(x-52,CT-520,104,8);g.fillRect(x-40,CT-490,80,8);}g.lineWidth=2.6;for(const[a,b]of[[330,1400],[1400,2470],[-740,330],[2470,3540]])for(const d of[-46,46,-34,34]){g.beginPath();g.moveTo(a+d,CT-505);g.quadraticCurveTo((a+b)/2,CT-430,b+d,CT-505);g.stroke();}return c;}
let L_;function chuanBi(){const mo=(c,b)=>{const r=cvs(c.width,c.height),g=r.getContext('2d');g.filter=`blur(${b}px)`;g.drawImage(c,0,0);return r;};const a=troi(),b=lopMay(),n=lopNui(),l=lopLang(),k=lopGan();L_={troi:a,may:b,nui:n,lang:l,gan:k,mayM:mo(b,9),nuiM:mo(n,9),langM:mo(l,11),ganM:mo(k,13),ganN:mo(k,3),langN:mo(l,2.5),nuiN:mo(n,2),mayN:mo(b,1.4)};
 const R=sr(77);L_.co=[];for(let i=0;i<19000;i++){const z=.55*Math.pow(40,R()*R()*.35+R()*.65);L_.co.push([ (R()-.5)*(3+z*1.5),z,.05+.085*R(),(R()-.5)*.09,R(),R()]);}L_.co.sort((p,q)=>q[1]-p[1]);L_.hoa=[...Array(34)].map(()=>[R(),R(),R(),R()]);L_.N=new Nguoi3D(W,H);L_.N.anh(L_.N.tS,aoNguoi());}
const nhieu=(x,y)=>Math.sin(x*1.3+Math.sin(y*.9)*1.7)+Math.sin(y*1.1+x*.6+2)+Math.sin(x*3.1-y*2.3)*.5;
// cam {x,y,z,f,hor}; m: mức mờ 0|1 ; nền
function nen(g,cam,o={}){const m=o.mo?'M':'N',f=cam.f/1500,h=cam.hor;g.drawImage(L_.troi,0,Math.min(0,(h-1350)*.6)-0,W,H);
 const lop=(c,d,s,dy)=>{const w=LW*s,x=((-cam.x*cam.f/d-(cam.yaw||0)*cam.f-w/2+W/2+(o.dx||0)*s)%w+w)%w;for(let q=x-w;q<W;q+=w)if(q+w>0)g.drawImage(c,q,h+dy-CT*s,w,1700*s);};const z=Math.pow(f,.55);
 lop(L_['may'+m],260,.92*z,30-(o.bay||0)*.1);lop(L_['nui'+m],120,.8*z,8);
 const G=g.createLinearGradient(0,h-260*z,0,h+20);G.addColorStop(0,'rgba(255,190,170,0)');G.addColorStop(1,'rgba(255,208,180,.55)');g.fillStyle=G;g.fillRect(0,h-260*z,W,290*z);
 lop(L_['lang'+m],52,.72*z,12);const G2=g.createLinearGradient(0,h-120*z,0,h+20);G2.addColorStop(0,'rgba(255,200,180,0)');G2.addColorStop(1,'rgba(255,214,190,.5)');g.fillStyle=G2;g.fillRect(0,h-120*z,W,150*z);lop(L_['gan'+m],26,.8*z,16);}
const NEN_CO=[['#0d3f45','#17604c','#2f8a4c','#7cc24f','#d6e86a'],['#1c5f5d','#3a8a68','#74b970','#b9dc7c','#fff0a8']];
function co(g,cam,t,gan,xa,o={}){const h=cam.hor;if(!o.khong){const G=g.createLinearGradient(0,h,0,H);G.addColorStop(0,'#bcd08e');G.addColorStop(.06,'#6fa566');G.addColorStop(.25,'#2f7a50');G.addColorStop(1,'#0c3a40');g.fillStyle=G;g.fillRect(0,h,W,H-h);}
 for(const b of L_.co){let z=b[1];if(z<gan||z>xa)continue;const s=cam.f/z,R=3+z*1.5;let X=((b[0]-cam.x)%R+R*1.5)%R-R/2;const px=W/2+X*s;if(px<-60||px>W+60)continue;const wx=X+cam.x,py=h+cam.y*s;if(py>H+260)continue;const n=nhieu(wx*1.1,z*1.4),gio=Math.sin(t*2.2+wx*1.4+z*.7)*.022+Math.sin(t*5+b[4]*20)*.006,hh=b[2]*(o.cao||1)*s*(1+.35*(n>0?1:0)),w=Math.max(1.6,.0125*s),tip=(b[3]+gio)*s;
  const sang=n>.25,i=Math.floor(b[4]*2.6)+(sang?2:0),xam=kep((z-3.5)/16);let mau=NEN_CO[0][Math.min(4,i)];if(xam>.05)mau=mix(mau,'#d9dca6',xam*.8);
  g.fillStyle=mau;g.beginPath();g.moveTo(px-w,py+3);g.quadraticCurveTo(px-w*.6+tip*.3,py-hh*.55,px+tip,py-hh);g.quadraticCurveTo(px+w*.8+tip*.35,py-hh*.5,px+w,py+3);g.fill();
  if(b[5]<.012&&z<9){g.fillStyle=b[4]<.5?'#fff6e0':'#ffb3c6';for(let k=0;k<5;k++){const a=k*1.257;g.beginPath();g.ellipse(px+tip+Math.cos(a)*s*.013,py-hh+Math.sin(a)*s*.011,s*.012,s*.009,a,0,7);g.fill();}g.fillStyle='#ffc23d';g.beginPath();g.arc(px+tip,py-hh,s*.007,0,7);g.fill();}}}
function canhHoa(g,t,s=1){for(const p of L_.hoa){const x=((p[0]*1500+t*(90+90*p[2])+Math.sin(t*1.3+p[3]*9)*60)%1400)-160,y=((p[1]*2100+t*(70+60*p[3]))%2100)-90,r=(6+14*p[2])*s,a=t*(1.5+p[3]*2)+p[0]*9;g.save();g.translate(x,y);g.rotate(a);g.scale(1,.35+.6*Math.abs(Math.cos(a*1.4)));g.fillStyle=p[3]<.6?'#ffc1cf':'#ffe2b0';g.beginPath();g.moveTo(-r,0);g.quadraticCurveTo(0,-r*.9,r,0);g.quadraticCurveTo(0,r*.9,-r,0);g.fill();g.restore();}}
function bongDat(g,cam,x,z,r,a=.45,dx=.12){const s=cam.f/(z-cam.z);g.save();g.globalAlpha=a;g.fillStyle='#062b3a';g.filter='blur(7px)';g.beginPath();g.ellipse(W/2+(x-cam.x+dx)*s,cam.hor+cam.y*s,r*s,r*s*.24,0,0,7);g.fill();g.restore();}
// lửa phẳng có viền
function lua(g,x,y,w,h,t,M,s0=0){const lo=(k,mau,ho,vi)=>{const n=5,P=[];for(let i=0;i<n;i++){const u=(i+.5)/n*2-1,c=(1-u*u*.72)*(.86+.14*Math.sin(t*9+i*2.4+s0))*[.62,.98,.74,1.0,.6][i];P.push([x+u*w*k,y-h*k*c*ho,x+(i/n*2-1)*w*k,x+((i+1)/n*2-1)*w*k]);}const p=new Path2D();p.moveTo(x-w*k*.86,y);P.forEach((q,i)=>{const d=Math.sin(t*7+i*1.7+s0)*w*.10;const vy=y-h*k*.20*(1.2-Math.abs(i/n*2-1));p.bezierCurveTo(q[2]-w*.03*k,y-h*k*.32,q[0]+d-w*.15,q[1]+h*.13*k,q[0]+d,q[1]);p.bezierCurveTo(q[0]+d+w*.03,q[1]+h*.20*k,q[3]+w*.03*k,y-h*k*.42,q[3]*.98+x*.02,vy);});p.lineTo(x+w*k*.86,y);p.closePath();if(vi){g.lineWidth=20;g.lineJoin='round';g.strokeStyle=vi;g.stroke(p);}g.fillStyle=mau;g.fill(p);};lo(1,M[0],1,M[3]);lo(.76,M[1],.86);lo(.5,M[2],.72);}
// dải cọ xoáy quanh người
function dai(g,cx,cy,rx,h,t,truoc,M){for(let k=0;k<26;k++){const R=sr(k*7+3),a0=t*7.5+k*.11+(k%2)*Math.PI,len=2.2+R()*1.3,w=5+R()*17,dy=(R()-.5)*85,rr=rx*(.86+R()*.3),n=34;let pr=null;g.fillStyle=M[k%M.length];for(let i=0;i<=n;i++){const u=i/n,a=a0-u*len,z=Math.sin(a),yy=cy+h*.5-h*(1-u*len/9-((k%2)*.18))*.9+dy*(1-u)+z*rx*.22,X=cx+Math.cos(a)*rr,q=w*Math.sin(Math.PI*(.04+.94*u))*(.7+.4*z);if(pr&&(z>0)===truoc){g.beginPath();g.moveTo(pr[0],pr[1]-pr[2]);g.lineTo(X,yy-q);g.lineTo(X,yy+q);g.lineTo(pr[0],pr[1]+pr[2]);g.fill();}pr=[X,yy,q];}}}
function tia(g,cx,cy,t,M,n=150,r0=230){const R=sr(Math.floor(t*12)*13+1);g.fillStyle=M[0];g.fillRect(0,0,W,H);for(let i=0;i<n;i++){const a=R()*6.283,w=.006+R()*R()*.05,r=r0*(.8+R()*1.6);g.fillStyle=M[1+(R()*(M.length-1)|0)];g.beginPath();g.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);g.lineTo(cx+Math.cos(a-w)*2400,cy+Math.sin(a-w)*2400);g.lineTo(cx+Math.cos(a+w)*2400,cy+Math.sin(a+w)*2400);g.fill();}}
function chu(g,s,x,y,co_,mau,o={}){g.save();g.translate(x,y);g.transform(1,-.05,-.16,1,0,0);g.scale(o.k||1,o.k||1);g.font=`900 ${co_}px T`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=co_*.26;g.strokeStyle=o.v||'#160a18';g.strokeText(s,0,0);g.fillStyle=mau;g.fillText(s,0,0);g.restore();}
let GR;function phu(g,o={}){const v=g.createRadialGradient(W/2,H*.48,560,W/2,H*.5,1260);v.addColorStop(0,'rgba(20,8,50,0)');v.addColorStop(1,'rgba(20,8,50,.5)');g.fillStyle=v;g.fillRect(0,0,W,H);if(!GR){GR=cvs(540,960);const q=GR.getContext('2d'),d=q.createImageData(540,960),R=sr(3);for(let i=0;i<d.data.length;i+=4){const x=R()*255;d.data[i]=d.data[i+1]=d.data[i+2]=x;d.data[i+3]=9;}q.putImageData(d,0,0);}g.drawImage(GR,0,0,W,H);
 const l=g.createRadialGradient(-80,260,20,-80,260,1150);l.addColorStop(0,'rgba(255,186,120,.42)');l.addColorStop(1,'rgba(255,160,120,0)');g.save();g.globalCompositeOperation='screen';g.fillStyle=l;g.fillRect(0,0,W,H);g.restore();}
const C=cvs(W,H),G0=C.getContext('2d'),CO=NGANG?cvs(W,KH):C;const T=11.5;
const TAY0=[.1,.14,.3];
function ve(t){const g=G0;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;const ta=Math.floor(t*12+.001)/12;const N=L_.N;
 if(t<3.4){ // 1: đi trên đê
  const u=t/3.4,x=ta*.95,cam={x:x*1+.0+tr(-.12,.05,u),y:tr(.36,.42,u),z:0,f:tr(1480,1680,mem(u)),hor:1290},w=ta*7.2,s=Math.sin(w),c=Math.cos(w);nen(g,cam,{dx:300});co(g,cam,t,3.35,30,{cao:.8});bongDat(g,cam,x,3.3,.34);
  const d=dang({yaw:Math.PI-.78,x,y:-.03+Math.abs(c)*.035,z:3.3,than:[.06,s*.10,c*.015],dau:[-.05,-s*.06+.12,Math.sin(w)*.03],tayT:[-s*.62,.10,.42],tayP:[s*.62,.10,.42],chanT:[s*.52,0,.18+.62*kep(c)*(1)],chanP:[-s*.52,0,.18+.62*kep(-c)]});
  const nh=(ta>1.2&&ta<1.36);g.drawImage(N.ve(cam,d,matNguoi('n',{nx:.25,ny:-.2,nham:nh?1:0}),{vien:5}),0,0);co(g,cam,t,.5,3.32,{khong:1,cao:.62});canhHoa(g,t);phu(g);
  const k=mem((t-.4)/.3)*(1-mem((t-3.0)/.3));if(k>0){g.globalAlpha=k;chu(g,'Hai năm đi làm thuê…',540,300,66,'#fff');g.globalAlpha=1;}
 }else if(t<6.1){ // 2: mở hộ chiếu, cận mặt
  const q=t-3.4,a=ta-3.4,no=a>1.25,z=no?tr(1,1.17,mem((q-1.25)/.16))+(q-1.4)*.02:1+q*.02,r=no&&q<1.6?Math.sin(q*90)*9*(1.6-q)*3:0;const cam={x:3.2+r*.0006,y:1.28,z:0,f:2250*z,hor:1060+r+(z-1)*300};nen(g,cam,{mo:1,dx:900});{const k=L_.tam||(L_.tam=cvs(W,H)),q2=k.getContext('2d');q2.clearRect(0,0,W,H);co(q2,cam,t,3.6,30);g.save();g.filter='blur(9px)';g.drawImage(k,0,0);g.drawImage(k,0,0);g.restore();const G=g.createLinearGradient(0,cam.hor-70,0,cam.hor+120);G.addColorStop(0,'rgba(255,205,185,0)');G.addColorStop(.4,'rgba(255,214,180,.45)');G.addColorStop(1,'rgba(255,214,180,0)');g.fillStyle=G;g.fillRect(0,cam.hor-70,W,190);}
  const mo=mem(a/.45);const d=dang({yaw:Math.PI-.24,x:3.2,y:0,z:2.75,than:[.04,0,Math.sin(a*2.2)*.01],dau:[no?-.06:.14,no?.1:.16,no?-.05:.05+Math.sin(a*1.6)*.015],tayT:[.12,.16,.35],tayP:[tr(.2,.62,mo),tr(.1,.30,mo),tr(.4,1.42,mo),-.25],chanT:[0,.05,0],chanP:[0,.05,0],hc:1});
  if(no){g.save();g.globalAlpha=.55*(1-mem((q-2.2)/.4));g.restore();}g.drawImage(N.ve(cam,d,matNguoi(no?'ngac':'n',{nx:no?-.1:-.5,ny:no?.05:.75,nham:(a>.62&&a<.75)?1:0}),{vien:6.5}),0,0);canhHoa(g,t,1.7);phu(g);
  if(!no){const k=mem((q-.15)/.3);g.globalAlpha=k;chu(g,'Nhận lại hộ chiếu…',540,1640,70,'#fff');g.globalAlpha=1;}else{for(let i=0;i<34;i++){const R=sr(i+Math.floor(t*12)*50),b=R()*6.283,w=.004+.014*R(),r0=820+R()*200;g.fillStyle='#fff';g.beginPath();g.moveTo(540+Math.cos(b)*r0*.8,900+Math.sin(b)*r0*1.1);g.lineTo(540+Math.cos(b-w)*2200,900+Math.sin(b-w)*2200);g.lineTo(540+Math.cos(b+w)*2200,900+Math.sin(b+w)*2200);g.fill();}}
 }else if(t<7.0){ // 3: khung hình bùng nổ
  const q=t-6.1,cam={x:0,y:.9,z:0,f:1500*(1+q*.12),hor:930},i=Math.floor(q*12)%4;const M=[['#d81e2c','#fff8ea','#1a0610','#1a0610','#ff5a3c'],['#160610','#fff8ea','#d81e2c','#d81e2c'],['#ffb11f','#fff8ea','#d81e2c','#1a0610'],['#d81e2c','#fff8ea','#1a0610','#ffb11f']][i];tia(g,540,930,t,M);
  const d=dang({yaw:Math.PI-.1,x:0,y:-.05,z:3.0,hong:.60,than:[.18,0,0],dau:[-.1,0,0],tayT:[-.3,.55,1.5],tayP:[-.3,.55,1.5],chanT:[.75,.22,1.1],chanP:[.75,.22,1.1]});g.drawImage(N.ve(cam,d,matNguoi('het'),{vien:7,bong:1}),0,0);
 }else{ // 4: nhảy lên, lửa và dải cọ
  const q=t-7,a=ta-7,len=1-Math.pow(1-kep(a/.55),3),lo=Math.sin(a*2.0)*.03,Y=.50*len+lo,rg=q<.35?Math.sin(q*100)*20*(1-q/.35):0,cam={x:6+rg*.0008,y:.30,z:0,f:tr(1850,1620,mem(q/1.4))*(1+q*.008),hor:1500+rg};nen(g,cam,{dx:1500});co(g,cam,t,3.6,30);
  const s=cam.f/3.4,cx=540,cy=cam.hor-(Y+.70-.3)*s;const b=kep(q/.25),hh=tr(.2,1,1-Math.pow(1-b,3));
  lua(g,cx-190,cam.hor+cam.y*s+10,400,1130*hh,t,['#ff1f7a','#ff8fa8','#fff0e6','#5a0838'],0);lua(g,cx+250,cam.hor+cam.y*s+14,370,980*hh,t,['#ff7a12','#ffd27a','#fffbe8','#6a1a08'],2.2);
  dai(g,cx,cy+250,430,560,t,false,['#ffd23a','#fff','#ff5a2a','#fff3c0','#ff2f6e']);
  const d=dang({yaw:Math.PI-.22+Math.sin(a*1.4)*.05,x:6,y:Y,z:3.4,than:[-.10,-.12,-.05],dau:[-.14,.12,-.06+Math.sin(a*5)*.02],tayT:[.1,1.15+Math.sin(a*6)*.05,.5],tayP:[2.95,-.62,.12],chanT:[.95,.08,1.75],chanP:[-.22,.14,.85,.5],hc:1});
  g.drawImage(N.ve(cam,d,matNguoi('het'),{vien:6}),0,0);dai(g,cx,cy+250,430,560,t,true,['#ffd23a','#fff','#ff5a2a','#fff3c0','#ff2f6e']);co(g,cam,t,.5,3.42,{khong:1,cao:.8});canhHoa(g,t*1.5,1.3);phu(g);
  if(q<.12){g.globalAlpha=1-q/.12;g.fillStyle='#fff';g.fillRect(0,0,W,H);g.globalAlpha=1;}const k=q-.25;if(k>0){const z=k<.16?tr(2.2,1,mem(k/.16)):1+Math.sin(t*6)*.008;g.globalAlpha=kep(k/.08);chu(g,'ĐẬU VISA RỒI!',540,250,118,'#ffe14a',{k:z});g.globalAlpha=1;}if(q>1.3){g.globalAlpha=mem((q-1.3)/.3);chu(g,'Mẹ ơi, con đi được rồi!',540,1755,64,'#fff');g.globalAlpha=1;}
 }return C;}

let KHOI_CANH=0; // dựng cảnh kiểu Thế giới khối: tán cây, mây, nệm thành khối vuông, đồ tròn thành khối cạnh
// PHÒNG DỰNG BẰNG CODE: các khối trong không gian thật, đèn bàn chiếu và đổ bóng thật.
const PV=`#version 300 es
in vec3 a,n,c;in vec2 u;in float m;uniform vec3 CAM;uniform mat3 CR;uniform float F,HOR,T;uniform vec2 R;out vec3 P,N,K;out vec2 U_;flat out float M;
void main(){vec3 w=a;if(m>7.5&&m<8.5){float g=sin(T*1.6+a.x*1.1+a.z*.8)+.5*sin(T*3.7+a.x*3.+a.y*2.);w.x+=g*u.x;w.y-=abs(g)*u.x*.2;}P=w;N=n;K=c;U_=u;M=m;vec3 q=(w-CAM)*CR;float z=q.z;gl_Position=vec4(2.*F*q.x/R.x,2.*F*q.y/R.y+z*(1.-2.*HOR/R.y),(z*30.05-3.)/29.95,z);}`;
const PF=`#version 300 es
precision highp float;precision highp int;layout(location=0) out vec4 oC;layout(location=1) out vec4 oN;in vec3 P,N,K;in vec2 U_;flat in float M;
uniform vec3 CAM,LP,CW;uniform float LS,NEO,CS;uniform vec3 B0[44],B1[44];uniform int NB;uniform vec4 S[64];uniform int NS;uniform sampler2D AT;uniform float T,NG,FK,KB,LW;uniform vec3 SD,SUN,AMB,FOG,TROI;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float che(vec3 o,vec3 d,float L){vec3 id=1./d;for(int i=0;i<NB;i++){vec3 a=(B0[i]-o)*id,b=(B1[i]-o)*id,mn=min(a,b),mx=max(a,b);float n=max(max(mn.x,mn.y),mn.z),f=min(min(mx.x,mx.y),mx.z);if(n<f&&f>.0&&n<L&&n>-.0001)return 0.;}
 for(int i=0;i<NS;i++){vec3 q=o-S[i].xyz;float b=dot(q,d),c=dot(q,q)-S[i].w*S[i].w,h=b*b-c;if(h>0.&&-b>0.&&-b<L)return 0.;}return 1.;}
void main(){vec3 n=normalize(N),V=normalize(CAM-P);if(dot(n,V)<0.)n=-n;vec3 al=K;vec2 q=abs(n.y)>.6?P.xz:abs(n.x)>.6?P.zy:P.xy;
 float br=KB>.5?.5:vn(q*vec2(5.,16.)+3.)*.6+vn(q*vec2(17.,43.))*.4;
 if(M>.2&&M<.4){vec2 c=q/.36,i=floor(c),f=abs(fract(c)-.5);vec3 a2=max(max(al.x,al.y),al.z)-min(min(al.x,al.y),al.z)<.30&&NG>.01?al*.88:vec3(.74,.33,.24);al=mix(al,a2,mod(i.x+i.y,2.)*.8);al*=.94+.1*br;al*=1.-.45*smoothstep(.478,.488,max(f.x,f.y));}
 else if(M>.4&&M<.6){vec2 c=q/vec2(.2,.1),i=floor(c);c.x+=mod(i.y,2.)*.5;i=floor(c);vec2 f=abs(fract(c)-.5)*vec2(.2,.1);al*=.94+.1*h2(i);al*=1.-.32*max(step(.0955,f.x),step(.0455,f.y));}
 else if(M<1.5&&M>.9){al*=.93+.14*floor(br*4.)/3.;}
 else if(M<2.5&&M>1.5){float w=.23,i=floor(P.x/w),v=h2(vec2(i,floor((P.z+h2(vec2(i,3.))*2.)/1.3)));al*=.78+.34*v;al*=KB>.5?1.:.93+.13*step(.5,vn(vec2(P.x*40.,P.z*3.+i*7.)));float e=abs(fract(P.x/w)-.5);al*=1.-.55*smoothstep(.475,.49,e);float zz=abs(fract((P.z+h2(vec2(i,3.))*2.)/1.3)-.5);al*=1.-.5*smoothstep(.492,.496,zz);}
 else if(M<3.5&&M>2.5){al*=.9+.2*step(.52,vn(vec2(q.x*4.,q.y*46.)));}
 else if(M<4.5&&M>3.5){float s=step(.5,fract(U_.x*7.)),t=step(.5,fract(U_.y*7.));al=mix(al,vec3(.94,.90,.84),(s+t)*.28);al*=.95+.1*br;}
 else if(M<5.5&&M>4.5){vec4 t=texture(AT,U_);al=t.rgb;}
 else if(M>9.5&&M<10.5){vec2 c=U_*vec2(5.5,4.);float i=floor(c.y);c.x+=mod(i,2.)*.5;vec2 f=fract(c);al*=.86+.26*h2(floor(c));al*=1.-.5*smoothstep(.80,.97,f.y+.35*pow(abs(f.x-.5)*2.,2.)-.12);al*=1.-.28*smoothstep(.40,.5,abs(f.x-.5));}
 else if(M>10.5&&M<11.5){float k=vn(vec2(U_.x*26.,U_.y*3.));al*=.72+.5*k;al*=1.-.35*smoothstep(.86,.98,fract(U_.y*2.2+.12*vn(vec2(U_.x*5.,1.))));}
 else if(M>11.5&&M<12.5){vec2 c=q/vec2(.46,.27);float i=floor(c.y);c.x+=h2(vec2(i,2.))*.8;vec2 f=abs(fract(c)-.5);al*=.80+.32*h2(floor(c));al*=.93+.14*br;al*=1.-.42*max(smoothstep(.46,.485,f.x),smoothstep(.44,.475,f.y));}
 else if(M>12.5&&M<13.5){al*=.80+.34*floor((vn(q*2.1)*.6+vn(q*7.)*.4)*5.)/4.;}
 if(KB>.5){
  if(M>.9&&M<1.5&&abs(n.y)>.6){vec2 f=fract(q/.6);al=K*(1.-.22*max(1.-smoothstep(.01,.025,f.x),1.-smoothstep(.01,.025,f.y)));}
  else if(M>.9&&M<1.5){vec2 c=q/vec2(.8,.4);float i=floor(c.y);c.x+=mod(i,2.)*.5;vec2 f=fract(c);al=K*(.95+.07*h2(floor(c)));al*=1.-.30*max(1.-smoothstep(.015,.035,f.x),1.-smoothstep(.03,.06,f.y));al*=1.+.07*smoothstep(.86,.96,f.y);}
  else if((M>2.5&&M<3.5||M>12.5&&M<13.5)&&n.y>.6){vec2 c=floor(P.xz/1.),f=fract(P.xz/1.);al=K*(.95+.08*h2(c))*(1.+.04*mod(c.x+c.y,2.));al*=1.-.14*max(1.-smoothstep(.0,.02,f.x),1.-smoothstep(.0,.02,f.y));}
  else if(M>2.5&&M<3.5||M>12.5&&M<13.5)al=K*(.96+.06*h2(floor(q*3.)));
  else if(M>10.5&&M<11.5){al=K*(.9+.14*step(.5,fract(U_.y*6.)));}
 }
 if(M>8.5&&M<9.5){vec3 v=normalize(P-CAM);float fr=pow(1.-abs(v.y),1.6);float w=vn(vec2(P.x*1.3+T*.18,P.z*5.-T*.35))*.6+vn(vec2(P.x*3.4-T*.25,P.z*14.+T*.2))*.4;vec3 c=mix(K,TROI,fr*.52);c=mix(c,c*1.22+.03,step(.56,w)*.7);c=mix(c,mix(TROI,vec3(1.),.65),step(.76,w)*.8);c*=1.-.20*step(w,.24);vec3 l=normalize(LP-P);float dl=distance(LP,P);c+=vec3(.9,.5,.2)*LS*NG*step(.5,w)*.5/(1.+dl*dl);c=mix(c,FOG,clamp((distance(CAM,P)-7.)/30.,0.,1.)*FK);oC=vec4(c,1.);oN=vec4(.5,1.,.5,distance(CAM,P));return;}
 else if(M>6.5&&M<7.5){vec4 t=texture(AT,U_);oC=vec4(t.rgb*K,1.);oN=vec4(n*.5+.5,distance(CAM,P));return;}
 else if(M>5.5&&M<6.5){oC=vec4(K,1.);oN=vec4(n*.5+.5,distance(CAM,P));return;}
 vec3 l=LP-P;float d=length(l);l/=d;float nl=dot(n,l),sh=nl>.01?che(P+n*.012,l,d-.10):0.;float e=max(nl,0.)*1.55/(.45+d*d*.55)*sh*LS+ (br-.5)*.035;
 float b1=smoothstep(.045,.075,e),b2=smoothstep(.27,.32,e),b3=smoothstep(.78,.86,e);
 vec3 amb=mix(vec3(.235,.235,.47),vec3(.32,.33,.58),clamp(n.y*.5+.5,0.,1.));amb*=.82+.25*smoothstep(3.2,.2,P.y);amb=mix(amb,vec3(1.)*(NG>.95?.88+.16*n.y:.97+.06*n.y),NG)*AMB;
 vec3 c=al*(amb+vec3(.30,.17,.07)*b1+vec3(.36,.25,.10)*b2+vec3(.22,.20,.12)*b3);
 // ánh cửa sổ hắt vào
 vec3 w=CW-P;float wd=length(w);float we=max(dot(n,w/wd),0.)/(.5+wd*wd*.5);c+=al*mix(vec3(.09,.22,.36),vec3(.24,.10,.27),NEO)*CS*smoothstep(.12,.17,we)*(n.y<-.5?.25:abs(n.x)>.6?.55:1.);

 if(dot(SUN,SUN)>.001){bool la=M>7.5&&M<8.5;float k=dot(n,SD);if(la)k=k*.75+.25;float bg=k>.05?che(P+n*.015+(vec3(vn(P.xz*3.),0.,vn(P.zx*3.+5.))-.5)*.28*NG,SD,40.):0.;c+=al*SUN*(smoothstep(.12,.19,k)*.78+smoothstep(.70,.78,k)*.30)*bg;}
 if(KB>.5){
  // blocky: warm unshadowed falloff around the practical lamp, so nearby walls glow
  c+=al*vec3(.34,.19,.07)*LS*LW*(.55+.45*max(nl,0.))/(1.+d*d*.8);
  // soft contact shadows: analytic sphere occlusion from characters and round props, footprint darkening under props
  float ao=0.;for(int i=0;i<NS;i++){vec3 v=S[i].xyz-P;float r=S[i].w,dd=max(dot(v,v),r*r);ao+=clamp(dot(n,v)*inversesqrt(dd),0.,1.)*r*r/dd;if(n.y>.6&&v.y>-.05){float hz=max(v.y,0.),k=length(v.xz)/(r*1.6+hz*.32);ao+=.20*exp(-k*k*1.6)*exp(-hz*.9);}}
  if(n.y>.6)for(int i=0;i<NB;i++)if(B0[i].y<P.y+.08&&B1[i].y>P.y+.12){vec2 f=max(max(B0[i].xz-P.xz,P.xz-B1[i].xz),0.);ao+=.30*exp(-length(f)*8.);}
  c*=1.-.5*smoothstep(0.,1.,ao*1.3);
 }
 c=mix(c,FOG,clamp((distance(CAM,P)-7.)/30.,0.,1.)*FK);
 oC=vec4(c,1.);oN=vec4((M>7.5&&M<8.5)?vec3(.5):n*.5+.5,distance(CAM,P));}`;
const PE=`#version 300 es
precision highp float;uniform sampler2D C,N,ND,NP;uniform vec2 R;uniform float W,OC;uniform vec4 GQ[8];uniform vec3 GC[8];uniform int NQ;out vec4 o;
void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec4 c=texelFetch(C,p,0),n=texelFetch(N,p,0);if(OC>.5&&(c.a<.01||mod(texelFetch(ND,p,0).w,20.)<n.w-.012||texelFetch(NP,p,0).w<n.w-.05))discard;float e=0.;vec3 b=n.xyz*2.-1.;bool mem_=dot(b,b)<.05;vec4 s=c;float k=1.;
 for(int i=0;i<8;i++){float a=float(i)*.7854+.3;vec2 q=gl_FragCoord.xy+vec2(cos(a),sin(a))*W;vec4 m=texture(N,q/R),cc=texture(C,q/R);vec3 mb=m.xyz*2.-1.;if(mem_)e+=step(.5+n.w*.09,m.w-n.w)*.7;else e+=max(step(.05+n.w*.012,m.w-n.w)*.9,dot(mb,mb)<.05?0.:step(dot(mb,b),.6)*.6);if(i%2==0){s+=texture(C,(gl_FragCoord.xy+vec2(cos(a),sin(a))*.6)/R);k+=1.;}}
 s/=k;e=smoothstep(.8,3.2,e);vec3 col=mix(s.rgb/max(s.a,.001),vec3(.07,.045,.13),e*.72);o=vec4(col*s.a,s.a);
 for(int i=0;i<NQ;i++){vec4 q=GQ[i];if(texture(N,q.xy/R).w<q.w-.35)continue;if(n.w<q.w-.3)continue;float r=length(gl_FragCoord.xy-q.xy)/q.z,h=exp(-r*r*2.2)*.55+exp(-r*5.)*.35;vec3 hc=GC[i]*h;o=vec4(o.rgb+hc*(1.-o.rgb),max(o.a,min(1.,max(max(hc.r,hc.g),hc.b))));}}`;
class Luoi{constructor(){this.v=[];this.b=[];this.s=[];this.q=[];}
 q_(x,y,z,r,c){if(this.q.length>=24)return;const C=typeof c==='string'?mau(c):c;if(C&&C[0]*.3+C[1]*.59+C[2]*.11>.72)this.q.push([x,y,z,r,C]);}
 d(p,n,c,u,m){this.v.push(...p,...n,...c,...u,m);}
 tu(p,n,c,m,u=[[0,1],[1,1],[1,0],[0,0]]){for(const i of[0,1,2,0,2,3])this.d(p[i],n,c,u[i],m);}
 hop(x0,y0,z0,x1,y1,z1,c,m=0,o={}){const C=mau(c),U=o.u;const f=(p,n,mm=m,u)=>this.tu(p,n,C,mm,u);
  f([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],[0,0,-1],U?5:m,U&&[[U[0],U[3]],[U[2],U[3]],[U[2],U[1]],[U[0],U[1]]]);f([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[0,0,1]);f([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[-1,0,0]);f([[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],[1,0,0]);f([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],[0,1,0]);f([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],[0,-1,0]);if(o.b)this.b.push([[x0,y0,z0],[x1,y1,z1]]);}
 tien(x,y,z,P,c,m=0,o={}){if(m===6&&!Array.isArray(c))this.q_(x,y+(P[0][1]+P[P.length-1][1])/2,z,Math.max(...P.map(q=>q[0])),c);const n=KHOI_CANH?Math.min(o.n||28,8):o.n||28,Cs=Array.isArray(c)?c.map(mau):P.map(()=>mau(c));for(let j=0;j<P.length-1;j++){const[r0,y0]=P[j],[r1,y1]=P[j+1],L=Math.hypot(r1-r0,y1-y0)||1,nr=(y1-y0)/L,ny=-(r1-r0)/L;for(let i=0;i<n;i++){const A=i/n*6.2832,B=(i+1)/n*6.2832,q=(a,r,Y)=>[x+Math.cos(a)*r,y+Y,z+Math.sin(a)*r],nn=a=>[Math.cos(a)*nr,ny,Math.sin(a)*nr],U=o.u,w=a=>U?[tr(U[0],U[2],((a/6.2832*2+(o.lech||0))%1+1)%1),0]:[0,0];const V=[[A,r0,y0],[B,r0,y0],[B,r1,y1],[A,r1,y1]];for(const k of[0,1,2,0,2,3]){const[a,r,Y]=V[k];const uv=U?[tr(U[0],U[2],i/n*2%1+(a===B?2/n:0)),tr(U[3],U[1],(Y-P[0][1])/(P[P.length-1][1]-P[0][1]))]:[0,0];this.d(q(a,r,Y),nn(a),Cs[j],uv,U&&j===o.vong?5:m);}}}}
 mem(x,y,z,a,b,c,co,m=0,e=.35,f){if(m===6&&!f)this.q_(x,y,z,Math.max(a,b,c),co);if(KHOI_CANH&&!f){const k=.88;return this.hop(x-a*k,y-b*k,z-c*k,x+a*k,y+b*k,z+c*k,co,m);}const N1=26,N2=14,s=(v,k)=>Math.sign(v)*Math.pow(Math.abs(v),k),q=(i,j)=>{const A=i/N1*6.2832,B=(j/N2-.5)*3.1416;const p=[x+a*s(Math.cos(A),e)*s(Math.cos(B),e),y+b*s(Math.sin(B),e*1.5),z+c*s(Math.sin(A),e)*s(Math.cos(B),e)];return f?f(p):p;};const C=mau(co);for(let i=0;i<N1;i++)for(let j=0;j<N2;j++){const V=[q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1)],nn=k=>{const p=V[k],d=[(p[0]-x)/a,(p[1]-y)/b,(p[2]-z)/c].map((v,i)=>s(v,2.2)/[a,b,c][i]),L=Math.hypot(...d)||1;return d.map(v=>v/L);};for(const k of[0,1,2,0,2,3])this.d(V[k],nn(k),C,[(V[k][0]-x)*.9,(V[k][2]-z)*.9],m);}}
 vai(x0,x1,y0,y1,z,bien,tan,c,m=0){const n=60,C=mau(c),X=i=>tr(x0,x1,i/n),Z=(i,y)=>z+Math.sin(i/n*6.2832*tan)*bien*(1-.35*y)+Math.sin(i/n*13)*bien*.2;for(let i=0;i<n;i++)for(let j=0;j<6;j++){const a=j/6,b=(j+1)/6,p=(i,q)=>[X(i),tr(y0,y1,q),Z(i,q)],V=[p(i,a),p(i+1,a),p(i+1,b),p(i,b)],dz=(Z(i+1,a)-Z(i,a))/(X(1)-X(0)),L=Math.hypot(dz,1);for(const k of[0,1,2,0,2,3])this.d(V[k],[dz/L,0,-1/L],C,[0,0],m);}}
}
const mau=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
class Phong{constructor(N,L,atlas,LP){const g=this.g=N.g;this.N=N;const w=N.c.width,h=N.c.height;this.LP=LP;this.p=this.mk(PV,PF,['a','n','c','u','m']);this.e=N.mk(VS,PE);this.L=L;
  this.tC=N.tx(g.RGBA8,g.RGBA,g.UNSIGNED_BYTE);this.tN=N.tx(g.RGBA16F,g.RGBA,g.HALF_FLOAT);this.fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.tC,0);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT1,g.TEXTURE_2D,this.tN,0);const d=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,d);g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT24,w,h);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,d);g.drawBuffers([g.COLOR_ATTACHMENT0,g.COLOR_ATTACHMENT1]);
  this.tA=g.createTexture();N.anh(this.tA,atlas);this.vao=g.createVertexArray();g.bindVertexArray(this.vao);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(L.v),g.STATIC_DRAW);[[0,3,0],[1,3,12],[2,3,24],[3,2,36],[4,1,44]].forEach(q=>{g.enableVertexAttribArray(q[0]);g.vertexAttribPointer(q[0],q[1],g.FLOAT,false,48,q[2]);});g.bindVertexArray(null);}
 mk(v,f,at){const g=this.g,p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));g.attachShader(p,x);}at.forEach((n,i)=>g.bindAttribLocation(p,i,n));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));return p;}
 ve(cam,S=[],o={}){const g=this.g,w=this.N.c.width,h=this.N.c.height,U=n=>g.getUniformLocation(this.p,n);g.useProgram(this.p);g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.viewport(0,0,w,h);g.disable(g.SCISSOR_TEST);g.enable(g.DEPTH_TEST);g.clearBufferfv(g.COLOR,0,[0,0,0,0]);g.clearBufferfv(g.COLOR,1,[.5,.5,.5,60]);g.clearBufferfv(g.DEPTH,0,[1]);
  g.uniform3f(U('CAM'),cam.x,cam.y,cam.z);g.uniformMatrix3fv(U('CR'),false,camM(cam));g.uniform1f(U('F'),cam.f);g.uniform1f(U('HOR'),cam.hor);g.uniform2f(U('R'),w,h);g.uniform3fv(U('LP'),this.LP);g.uniform1f(U('LS'),o.den??1);g.uniform1f(U('NEO'),o.neo||0);g.uniform3fv(U('CW'),o.cw||[0,1.85,4.1]);g.uniform1f(U('CS'),o.cs??1);g.uniform1f(U('T'),o.t||0);g.uniform1f(U('NG'),o.ngoai?1:0);g.uniform1f(U('FK'),o.suong||0);g.uniform1f(U('KB'),o.khoi?1:0);g.uniform1f(U('LW'),o.am||0);for(const[k,v]of[['SD',o.huong||[-.5,.7,-.5]],['SUN',o.nang||[0,0,0]],['AMB',o.amb||[1,1,1]],['FOG',o.mauSuong||[.8,.75,.8]],['TROI',o.mauTroi||[.6,.7,.9]]])g.uniform3fv(U(k),v);S=S.concat(this.L.s).slice(0,64);const B=this.L.b.slice(0,44);g.uniform1i(U('NB'),B.length);g.uniform3fv(U('B0'),B.flatMap(b=>b[0]));g.uniform3fv(U('B1'),B.flatMap(b=>b[1]));g.uniform1i(U('NS'),S.length);if(S.length)g.uniform4fv(U('S'),S.flat());g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.tA);g.uniform1i(U('AT'),0);
  g.bindVertexArray(this.vao);g.drawArrays(g.TRIANGLES,0,this.L.v.length/12);g.bindVertexArray(null);g.disable(g.DEPTH_TEST);
  g.useProgram(this.e);g.bindFramebuffer(g.FRAMEBUFFER,null);const V=n=>g.getUniformLocation(this.e,n);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.tC);g.uniform1i(V('C'),0);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,this.tN);g.uniform1i(V('N'),1);g.uniform2f(V('R'),w,h);g.uniform1f(V('W'),o.vien||2.2);g.uniform1f(V('OC'),0);{const Q=o.quang?this.L.q.map(([x,y,z,r,c])=>{const q=camQ(cam,[x,y,z]);if(q[2]<.3)return null;const d=Math.hypot(x-cam.x,y-cam.y,z-cam.z),X=w/2+cam.f*q[0]/q[2],Y=h-cam.hor+cam.f*q[1]/q[2],rp=Math.max(36,r*3.2*cam.f/d);return X>-rp&&X<w+rp&&Y>-rp&&Y<h+rp?[X,Y,rp,d,c]:null;}).filter(Boolean).sort((a,b)=>a[3]-b[3]).slice(0,8):[];g.uniform1i(V('NQ'),Q.length);if(Q.length){g.uniform4fv(V('GQ'),Q.flatMap(q=>q.slice(0,4)));g.uniform3fv(V('GC'),Q.flatMap(q=>q[4].map((v,i)=>v*[1,.84,.58][i]*o.quang)));}}for(const[k,i]of[['ND',2],['NP',3]]){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,this.N.tN0);g.uniform1i(V(k),i);}g.drawArrays(g.TRIANGLES,0,3);g.finish();return this.N.c;}}
// bóng người đổ lên đồ vật: xấp xỉ bằng các quả cầu theo khung xương
function cauNguoi(d){const c=Math.cos(d.yaw),s=Math.sin(d.yaw),k=d.sc||1,W=j=>[(j[0]*c+j[2]*s)*k+d.vt[0],j[1]*k+d.vt[1],(-j[0]*s+j[2]*c)*k+d.vt[2]],m=(a,b)=>a.map((x,i)=>(x+b[i])/2),J=d.J;return[[W(J[2]),.27],[W(J[1]),.17],[W(m(J[0],J[1])),.17],[W(J[0]),.16],[W(m(J[0],m(J[1],J[2]))),.12],[W(J[4]),.07],[W(m(J[4],J[5])),.055],[W(J[5]),.06],[W(J[7]),.07],[W(m(J[7],J[8])),.055],[W(J[10]),.10],[W(m(J[10],J[11])),.09],[W(J[13]),.10],[W(m(J[13],J[14])),.09],[W(J[11]),.08],[W(J[14]),.08]].map(q=>[...q[0],q[1]]);}

// KHO ĐỒ VẬT dùng chung cho mọi cảnh. L = lưới (Luoi). Đơn vị: người lớn cao khoảng 1,95
const RL={la:['#2f7a4a','#4d9a4c','#86bd58','#1f5a48'],laDa:['#24604a','#3b8350','#6fae58','#17443f'],laDem:['#1c4a66','#2a6a7c','#3f93a0','#123248'],dao:['#f58fb0','#ffb3c8','#ffd6e0','#d86a94'],tre:['#4f8f45','#7fb653','#b4d768','#35703f'],thu:['#d9762f','#f0a23e','#ffcb5e','#a84c2a']};
const chuan=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l);},cheo=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
Object.assign(Luoi.prototype,{
 ong(a,b,ra,rb,c,m=0,n=10){const C=mau(c),d=chuan(b.map((x,i)=>x-a[i])),t=chuan(cheo(Math.abs(d[1])>.9?[1,0,0]:[0,1,0],d)),s=cheo(d,t);for(let i=0;i<n;i++){const q=k=>{const w=k/n*6.2832,e=[0,1,2].map(j=>Math.cos(w)*t[j]+Math.sin(w)*s[j]);return e;},e0=q(i),e1=q(i+1),P=[[a,ra,e0],[a,ra,e1],[b,rb,e1],[b,rb,e0]].map(([p,r,e])=>[p.map((x,j)=>x+e[j]*r),e]);for(const k of[0,1,2,0,2,3])this.d(P[k][0],P[k][1],C,[0,0],m);for(const[p,r,g]of[[a,ra,-1],[b,rb,1]]){this.d(p,d.map(x=>x*g),C,[0,0],m);this.d(p.map((x,j)=>x+e0[j]*r),d.map(x=>x*g),C,[0,0],m);this.d(p.map((x,j)=>x+e1[j]*r),d.map(x=>x*g),C,[0,0],m);}}},
 la(p,n,s,c,w,R,dai=.55,huong){if(KHOI_CANH){const h=s*.26;R&&R();return this.hop(p[0]-h,p[1]-h,p[2]-h,p[0]+h,p[1]+h,p[2]+h,c,0);}const t=huong||chuan([R()-.5,R()-.5,R()-.5]),b=chuan(cheo(n,t)),T=huong||chuan(cheo(b,n)),C=mau(c),V=[p.map((x,i)=>x-T[i]*s*.5),p.map((x,i)=>x+b[i]*s*dai*.5),p.map((x,i)=>x+T[i]*s*.5),p.map((x,i)=>x-b[i]*s*dai*.5)];for(const k of[0,1,2,0,2,3])this.d(V[k],n,C,[w,0],8);},
 // mái dốc: 4 góc a(b trái dưới) b(phải dưới) c(phải trên) d(trái trên); cong: vểnh hai đầu
 mai(a,b,c,d,co,m,o={}){const n=o.cong?18:1,C=mau(co),D=mau(o.day||'#5a3a30'),e=o.day_||.07,W=Math.hypot(...b.map((x,i)=>x-a[i])),Hh=Math.hypot(...d.map((x,i)=>x-a[i])),q=(u,v)=>{const lo=a.map((x,i)=>x+(b[i]-x)*u),hi=d.map((x,i)=>x+(c[i]-x)*u),p=lo.map((x,i)=>x+(hi[i]-x)*v);const k=Math.pow(Math.abs(u*2-1),4)*(o.cong||0)*(1-v);p[1]+=k-(o.cong?.10*Math.sin(Math.PI*v):0);return p;},nn=chuan(cheo(d.map((x,i)=>x-a[i]),b.map((x,i)=>x-a[i]))).map(x=>x);if(nn[1]<0)nn.forEach((x,i)=>nn[i]=-x);const nv_=o.cong?6:1;
  for(let i=0;i<n;i++)for(let j=0;j<nv_;j++){const u0=i/n,u1=(i+1)/n,v0=j/nv_,v1=(j+1)/nv_,P=[q(u0,v0),q(u1,v0),q(u1,v1),q(u0,v1)],U=[[u0*W,Hh*(1-v0)],[u1*W,Hh*(1-v0)],[u1*W,Hh*(1-v1)],[u0*W,Hh*(1-v1)]];for(const k of[0,1,2,0,2,3])this.d(P[k],nn,C,U[k],m);const Q=P.map(p=>[p[0],p[1]-e,p[2]]);for(const k of[0,1,2,0,2,3])this.d(Q[k],[0,-1,0],D,[0,0],0);if(!j){const F=[P[0],P[1],Q[1],Q[0]];for(const k of[0,1,2,0,2,3])this.d(F[k],[0,0,-1],D,[0,0],0);}}
  for(const u of[0,1]){const A=q(u,0),B_=q(u,1),F=[A,B_,[B_[0],B_[1]-e,B_[2]],[A[0],A[1]-e,A[2]]];for(const k of[0,1,2,0,2,3])this.d(F[k],[u?1:-1,0,0],D,[0,0],0);}},
 mat(p,c,m=0,u){const n=chuan(cheo(p[1].map((x,i)=>x-p[0][i]),p[3].map((x,i)=>x-p[0][i])));this.tu(p,n,mau(c),m,u);}
});
const RR=sr(1);
// ---- cây cỏ ----
function cayTan(L,x,z,o={}){const h=o.h||2.6,r=o.r||1.1,R=sr(o.s||((x*97+z*31)|0)+7),A=RL[o.la||'la'],y=o.y||0,T=o.than||'#6a4a3c',w=o.w||.10*h/2.6,e=[x+(R()-.5)*.3,y+h,z];L.ong([x,y,z],[x+(R()-.5)*.1,y+h*.45,z],w*1.35,w*.85,T,3);L.ong([x,y+h*.44,z],e,w*.85,w*.45,T,3);for(let i=0;i<4;i++){const a=i*1.6+R();L.ong([x,y+h*(.5+.1*i),z],[x+Math.cos(a)*r*.6,y+h*(.85+.12*R()),z+Math.sin(a)*r*.45],w*.45,w*.18,T,3,6);}
 const K=o.k||8;for(let i=0;i<K;i++){const a=i/K*6.283+R(),q=i?r*(.45+.3*R()):0,c=[x+Math.cos(a)*q,y+h+(R()-.35)*r*.6+(i?0:r*.35),z+Math.sin(a)*q*.7],br=r*(.42+.2*R());L.mem(c[0],c[1],c[2],br*.80,br*.62,br*.8,A[3],8,1);for(let j=0;j<(o.n||85);j++){const u=R()*2-1,f=R()*6.283,s=Math.sqrt(1-u*u),n=[Math.cos(f)*s,u,Math.sin(f)*s];if(n[2]>.55)continue;L.la([c[0]+n[0]*br,c[1]+n[1]*br*.78,c[2]+n[2]*br],n,br*(.34+.22*R()),A[u>.25?(R()<.55?2:1):u>-.35?(R()<.6?1:0):0],.012,R,.7);}}
 L.s.push([x,y+h+r*.15,z,r*.95]);}
function bui(L,x,z,r=.4,la='la',s=1){const R=sr(((x*53+z*17)|0)+s),A=RL[la];for(let i=0;i<3;i++){const c=[x+(R()-.5)*r*1.4,r*.42,z+(R()-.5)*r*.5],b=r*(.6+.25*R());L.mem(c[0],c[1],c[2],b*.85,b*.68,b*.8,A[3],8,1);for(let j=0;j<60;j++){const u=R()*1.4-.4,f=R()*6.283,q=Math.sqrt(Math.max(0,1-u*u)),n=[Math.cos(f)*q,u,Math.sin(f)*q];if(n[2]>.6)continue;L.la([c[0]+n[0]*b,c[1]+n[1]*b*.8,c[2]+n[2]*b],n,b*.42,A[u>.3?2:R()<.6?1:0],.006,R,.7);}}}
function khomTre(L,x,z,h=3.4,n=13,s=3){const R=sr(s+((x*13)|0)),A=RL.tre;for(let i=0;i<n;i++){const a=R()*6.283,bx=x+Math.cos(a)*.28,bz=z+Math.sin(a)*.22,hh=h*(.75+.4*R()),dx=Math.cos(a)*(.3+.7*R()),dz=Math.sin(a)*.35,q=t=>[bx+dx*t*t*1.1,hh*(t-.10*t*t*t),bz+dz*t*t];for(let k=0;k<5;k++)L.ong(q(k/5),q((k+1)/5),.030*(1-k*.13),.030*(1-(k+1)*.13),k%2?'#7fa04c':'#94b45a',0,6);for(let k=0;k<26;k++){const t=.42+.58*R(),p=q(t),f=R()*6.283,d=chuan([Math.cos(f),-.55+.4*R(),Math.sin(f)*.6]);L.la(p.map((v,j)=>v+d[j]*.16),chuan([d[0]*.3,.8,-.5]),.34+.12*R(),A[(R()*3)|0],.03,R,.26,d);}}}
function cayCau(L,x,z,h=3.2,s=1,to=1){const R=sr(s*7+3),k=.12*(R()-.5);for(let i=0;i<6;i++)L.ong([x+k*i*i/9,h*i/6,z],[x+k*(i+1)*(i+1)/9,h*(i+1)/6,z],.055*to*(1.15-i*.06),.055*to*(1.09-i*.06),i%2?'#9a9486':'#aaa394',0,9);const T=[x+k*4,h,z],A=RL.la;L.ong([T[0],h-.02,z],[T[0],h+.35*to,z],.06*to,.03*to,'#7fae4c',0,8);for(let i=0;i<10;i++){const a=i/10*6.283+R()*.4,D=(.95+.25*R())*to,up=.35+.35*R();for(let j=0;j<11;j++){const t=(j+1)/11,q=u=>[T[0]+Math.cos(a)*D*u,h+.3*to+(up*u-1.05*u*u)*to,z+Math.sin(a)*D*u*.8],p=q(t),p0=q(t-.08);if(j%2)L.ong(p0,p,.012,.010,'#6f9a45',0,4);for(const g of[-1,1]){const d=chuan([Math.cos(a)*.5-Math.sin(a)*g,-.75,Math.sin(a)*.5+Math.cos(a)*g]);L.la(p.map((v,m)=>v+d[m]*.13*to),chuan([0,.8,-.6]),.36*to*(1-.45*t),A[t>.6?2:R()<.5?1:0],.03,R,.20,d);}}}}
function cayChuoi(L,x,z,h=1.5,s=1){const R=sr(s+90);L.ong([x,0,z],[x,h,z],.09,.06,'#9aae62',0,9);for(let i=0;i<8;i++){const a=i/8*6.283+R()*.5,D=.95+.3*R(),q=t=>[x+Math.cos(a)*D*t,h+(1.0*t-1.25*t*t)*.95,z+Math.sin(a)*D*t*.8],sd=[-Math.sin(a),0,Math.cos(a)];for(let j=0;j<7;j++){const t0=j/7,t1=(j+1)/7,w=t=>.17*Math.sin(Math.PI*Math.min(1,.12+t*.88))+.015;for(const g of[-1,1]){const A=q(t0),B=q(t1),e=(p,ww)=>p.map((v,k)=>v+sd[k]*g*ww-(k===1?ww*.35:0)),P=[A,B,e(B,w(t1)),e(A,w(t0))],C=mau(g>0?'#5aa04e':'#7dbb58');for(const k of[0,1,2,0,2,3])L.d(P[k],chuan([0,1,-.4]),C,[.02*t0,0],8);}}}}
// thảm cỏ. tranh(x,z) trả true thì không mọc
function thamCo(L,x0,x1,z0,z1,n,o={}){const R=sr(o.s||5),A=o.mau||['#2f7a4a','#4d9a4c','#86bd58','#c3dc72'];for(let i=0;i<n*2.6;i++){const z=tr(z0,z1,Math.pow(R(),1.7)),x=(R()*2-1)*(1.0+.56*(z+1.9));if(x<x0||x>x1)continue;if(o.tranh&&o.tranh(x,z))continue;const h=(o.h||.14)*(.6+.8*R()),w=.017+.012*Math.max(0,z)/6,dx=(R()-.5)*h*.9,v=nhieu(x*1.1,z*1.3)>.2?1:0,c=mau(A[Math.min(3,((R()*2.4)|0)+v)]),d=c.map(q=>q*.70),N_=chuan([0,.95,-.35]),y=o.y||0;L.d([x-w,y,z],N_,d,[0,0],8);L.d([x+w,y,z],N_,d,[0,0],8);L.d([x+dx,y+h,z],N_,c,[h*.18,0],8);if(o.hoa&&R()<o.hoa){const m=['#fff6e0','#ffb3c6','#ffd35a','#c9a6ff'][(R()*4)|0];for(let k=0;k<2;k++)L.la([x+dx,y+h,z-.01],chuan([0,.4,-1]),.055,m,h*.18,R,.8);}}}
function datNen(L,c,x=9,z0=-1.6,z1=13,m=13,y=0){L.hop(-x,y-.1,z0,x,y,z1,c,m);}
// ---- nhà cửa ----
function cuaGo(L,x,z,w,h,c='#7a4a2c',o={}){L.hop(x-w/2-.05,0,z-.05,x+w/2+.05,h+.06,z,'#4d3024',3);const n=o.n||2;for(let i=0;i<n;i++){const a=x-w/2+i*w/n;L.hop(a+.012,.02,z-.075,a+w/n-.012,h,z-.045,o.mo?'#ffcf78':c,o.mo?6:3);for(let j=0;j<3;j++)if(!o.mo)L.hop(a+.05,h*(.08+.31*j),z-.09,a+w/n-.05,h*(.32+.31*j),z-.07,mix(c,'#ffffff',.12),3);else L.hop(a+.012,h*(.3+.3*j),z-.085,a+w/n-.012,h*(.3+.3*j)+.03,z-.07,c,3);}}
function cuaSo(L,x,y,z,w,h,o={}){L.hop(x-w/2-.05,y-.05,z-.06,x+w/2+.05,y+h+.05,z,o.k||'#6a4630',3);L.hop(x-w/2,y,z-.07,x+w/2,y+h,z-.05,o.sang?'#ffcf78':'#3a4a6a',o.sang?6:0);const n=o.n||3;for(let i=1;i<n;i++)L.hop(x-w/2+i*w/n-.012,y,z-.09,x-w/2+i*w/n+.012,y+h,z-.06,o.k||'#6a4630',3);L.hop(x-w/2,y+h/2-.012,z-.09,x+w/2,y+h/2+.012,z-.06,o.k||'#6a4630',3);}
// nhà 3 gian: mái 'ngoi' | 'tranh' | 'cung' (cong)
function nha3(L,o){const{x=0,z=4.5,w=5,d=2.4,h=1.95,kieu='ngoi'}=o,v=o.tuong||'#e2c48e',ho=o.hien??.75,r=o.cao||1.25,x0=x-w/2,x1=x+w/2,y=o.y||0;const m=kieu==='tranh'?11:10,c=o.mai||(kieu==='tranh'?'#c9a45a':kieu==='cung'?'#d99a35':'#b9573c'),e=kieu==='tranh'?.16:.07,cg=kieu==='cung'?.45:0;
 L.hop(x0,y,z,x1,y+h+.1,z+d,v,1,{b:1});L.mai([x0-.4,y+h-.10,z-ho],[x1+.4,y+h-.10,z-ho],[x1+.3,y+h+r,z+d/2],[x0-.3,y+h+r,z+d/2],c,m,{day_:e,cong:cg});L.mai([x0-.4,y+h-.1,z+d+.4],[x1+.4,y+h-.1,z+d+.4],[x1+.3,y+h+r,z+d/2],[x0-.3,y+h+r,z+d/2],c,m,{day_:e});
 for(const X of[x0,x1]){const C=mau(v);for(const p of[[X,y+h,z],[X,y+h,z+d],[X,y+h+r-.05,z+d/2]])L.d(p,[X<x?-1:1,0,0],C,[0,0],1);}
 if(kieu==='tranh')L.ong([x0-.35,y+h+r,z+d/2],[x1+.35,y+h+r,z+d/2],.11,.11,'#a8843e',11,9);else L.hop(x0-.32,y+h+r-.05,z+d/2-.07,x1+.32,y+h+r+.09,z+d/2+.07,kieu==='cung'?'#e8b84a':'#8f4030');if(kieu==='cung')for(const g of[-1,1])L.ong([x+g*(w/2+.2),y+h+r+.05,z+d/2],[x+g*(w/2+.42),y+h+r+.5,z+d/2],.08,.02,'#e8b84a');
 const nc=o.cot||4;if(ho>.3)for(let i=0;i<nc;i++){const X=x0+.05+(w-.1)*i/(nc-1);L.ong([X,y,z-ho+.15],[X,y+h-.02,z-ho+.15],.06*(o.toc||1),.055*(o.toc||1),o.mauCot||'#6d4530',3,10);L.ong([X,y,z-ho+.15],[X,y+.08,z-ho+.15],.09*(o.toc||1),.09*(o.toc||1),'#a8a29a',12,10);}
 L.b.push([[x0-.3,y+h+.0,z-ho+.05],[x1+.3,y+h+.10,z+d]]);}
function hangRao(L,x0,x1,z,h=.75,c='#a8864c',o={}){for(let x=x0;x<=x1;x+=o.b||.13){const y=h*(.9+.2*(((x*77)%1+1)%1));L.ong([x,0,z],[x,y,z],.022,.018,c,0,6);}for(const y of[.3,.75])L.ong([x0-.05,h*y,z-.02],[x1+.05,h*y,z-.02],.016,.016,'#8a6a38',0,6);}
function tuongRao(L,x0,x1,z,h=.95,c='#d9c39a'){L.hop(x0,0,z,x1,h,z+.14,c,1,{b:1});L.hop(x0-.03,h,z-.05,x1+.03,h+.07,z+.19,'#b9573c',10);}
function chum(L,x,z,s=1,c='#7a4a34',nuoc=1){L.tien(x,0,z,[[.17*s,0],[.29*s,.16*s],[.33*s,.34*s],[.27*s,.54*s],[.20*s,.62*s],[.23*s,.66*s],[.20*s,.665*s]],c,0,{n:26});if(nuoc)L.tien(x,.60*s,z,[[.19*s,0],[0,0]],'#6fa9c4',0,{n:20});L.s.push([x,.33*s,z,.30*s]);}
function gieng(L,x,z,s=1){L.tien(x,0,z,[[.62*s,0],[.62*s,.55*s],[.66*s,.56*s],[.66*s,.64*s],[.48*s,.64*s],[.48*s,.40*s]],'#b0aca4',12,{n:26});L.tien(x,.42*s,z,[[.48*s,0],[0,0]],'#2c5a7c',0,{n:20});L.s.push([x,.32*s,z,.52*s]);for(const g of[-1,1])L.ong([x+g*.55*s,.5*s,z],[x+g*.55*s,1.75*s,z],.04,.035,'#7a5238',3,8);L.ong([x-.65*s,1.7*s,z],[x+.65*s,1.7*s,z],.045,.045,'#7a5238',3,8);L.ong([x,1.7*s,z],[x,1.02*s,z],.008,.008,'#d9c08a',0,5);L.tien(x,.80*s,z,[[.09,0],[.12,.2],[.10,.2]],'#a8713f',3,{n:16});}
// ---- đồ trong nhà ----
function ban(L,x,z,w=.9,d=.6,h=.64,c='#c98c50'){L.hop(x-w/2,h-.05,z-d/2,x+w/2,h,z+d/2,c,3,{b:1});for(const a of[-1,1])for(const b of[-1,1]){const X=x+a*(w/2-.05),Z=z+b*(d/2-.05);L.hop(X-.025,0,Z-.025,X+.025,h-.05,Z+.025,mix(c,'#2a1a20',.35),3);}}
function ghe(L,x,z,o={}){const h=o.h||.40,c=o.c||'#c98c50',w=(o.w||.40)/2;L.hop(x-w,h-.04,z-w,x+w,h,z+w,c,o.m??3,{b:1});for(const a of[-1,1])for(const b of[-1,1])L.hop(x+a*(w-.03)-.02,0,z+b*(w-.03)-.02,x+a*(w-.03)+.02,h-.04,z+b*(w-.03)+.02,o.chan||'#6a4630');if(o.tua){const Z=o.tua>0?z+w-.04:z-w;L.hop(x-w,h+.12,Z,x+w,h+.50,Z+.04,c,o.m??3);for(const a of[-1,1])L.hop(x+a*(w-.03)-.02,h,Z,x+a*(w-.03)+.02,h+.12,Z+.04,o.chan||'#6a4630');}}
function denLong(L,x,y,z,s=1,tran=3.1,c='#f2452f'){L.mem(x,y,z,.17*s,.145*s,.17*s,c,6,1);for(const k of[-1,1])L.tien(x,y+k*.14*s-(k<0?.02:0),z,[[.07*s,0],[.07*s,.03]],'#f0c25a',0,{n:14});if(tran)L.hop(x-.004,y+.16*s,z-.004,x+.004,tran,z+.004,'#3a2420');L.hop(x-.012,y-.32*s,z-.012,x+.012,y-.15*s,z+.012,'#f0c25a');}
function bat(L,x,y,z,s=1,trong='#f3b64a',c='#fbf6ec'){L.tien(x,y,z,[[.045*s,0],[.10*s,.065*s],[.105*s,.068*s],[.095*s,.068*s]],[c,'#5f8fb8',c],0,{n:22});L.tien(x,y,z,[[.095*s,.055*s],[0,.062*s]],trong,0,{n:18});}
function chauCay(L,x,z,s=1,la='la'){L.tien(x,0,z,[[.13*s,0],[.18*s,.28*s],[.20*s,.28*s],[.20*s,.33*s],[.16*s,.33*s]],'#e8e2d6',0,{n:20});L.tien(x,.30*s,z,[[.16*s,0],[0,0]],'#5a3f34',0,{n:14});const R=sr(((x*31+z*7)|0)+4),A=RL[la];for(let i=0;i<16;i++){const a=R()*6.283,d=chuan([Math.cos(a)*.6,1.1,Math.sin(a)*.5]),l=(.4+.35*R())*s;L.la([x+d[0]*l*.6,.32*s+d[1]*l*.6,z+d[2]*l*.6],chuan([Math.cos(a)*.3,.4,-.9]),l*1.2,A[(R()*3)|0],.004,R,.34,d);}}
function kho(L,x,z,w,h,d,c,o={}){L.hop(x,o.y||0,z,x+w,(o.y||0)+h,z+d,c,o.m||0,{b:o.b});} // hộp nhanh theo góc
function xeMay(L,x,z,c='#d8453a',s=1,h=1){const X=a=>x+a*s*h,Y=a=>a*s,Z=a=>z+a*s;for(const a of[-.46,.46]){L.ong([X(a),Y(.20),Z(-.05)],[X(a),Y(.20),Z(.05)],.20*s,.20*s,'#2a2830',0,20);L.ong([X(a),Y(.20),Z(-.056)],[X(a),Y(.20),Z(.056)],.10*s,.10*s,'#b8bcc8',0,14);}
 L.mem(X(-.34),Y(.46),Z(0),.30*s,.16*s,.11*s,c,0,.7);L.hop(Math.min(X(-.2),X(.22)),Y(.20),Z(-.10),Math.max(X(-.2),X(.22)),Y(.27),Z(.10),c);L.mem(X(-.28),Y(.63),Z(0),.30*s,.045*s,.10*s,'#2a2632',0,.6);L.ong([X(.40),Y(.22),Z(0)],[X(.26),Y(.88),Z(0)],.075*s,.06*s,c,0,12);L.mem(X(.30),Y(.55),Z(0),.055*s,.27*s,.13*s,c,0,.7);L.ong([X(.24),Y(.90),Z(-.22)],[X(.24),Y(.90),Z(.22)],.018*s,.018*s,'#2a2830',0,8);L.mem(X(.32),Y(.82),Z(0),.06*s,.06*s,.07*s,'#fff2c0',6,1);L.mem(X(-.64),Y(.50),Z(0),.03*s,.04*s,.06*s,'#ff5a4a',6,1);for(const g of[-1,1])L.ong([X(.27),Y(.88),Z(g*.12)],[X(.27),Y(1.06),Z(g*.24)],.008*s,.008*s,'#4a4858',0,5);L.b.push([[Math.min(X(-.6),X(.5)),.1,Z(-.12)],[Math.max(X(-.6),X(.5)),Y(.7),Z(.12)]]);}
function voi(L,x,y,z,r,c='#c9ccd6',o={}){L.tien(x,y,z,[[r,0],[r,o.h||.3]],c,o.m||0,{n:o.n||20});L.tien(x,y+(o.h||.3),z,[[r,0],[0,0]],c,o.m||0,{n:o.n||20});}
function da(L,x,y,z,r,c='#8f94a4',s=1){const R=sr(s*17+3),f=[1+R()*.4,.6+.4*R(),.9];L.mem(x,y+r*f[1]*.5,z,r*f[0],r*f[1],r*f[2],c,13,.75,p=>[p[0]+Math.sin(p[1]*9/r*.3+s)*r*.12,p[1]+Math.sin(p[0]*8/r*.3+s)*r*.10,p[2]]);}
function vali(L,x,z,c='#e08a2c',s=1){L.mem(x,.40*s,z,.27*s,.36*s,.15*s,c,0,.25);L.b.push([[x-.25*s,.05,z-.13*s],[x+.25*s,.76*s,z+.13*s]]);for(const k of[-.16,-.05,.06,.17])L.hop(x+(k-.008)*s,.1*s,z-.158*s,x+(k+.008)*s,.70*s,z-.145*s,mix(c,'#3a1a20',.35));for(const a of[-.1,.08])L.hop(x+a*s,.74*s,z,x+(a+.02)*s,1.02*s,z+.02*s,'#4a4458');L.hop(x-.10*s,1.0*s,z-.005,x+.10*s,1.03*s,z+.025,'#2a2636');}

// KHO CẢNH: mỗi cảnh = {ten, kenh, buoi:[...], dung(L) xếp đồ vật, anh(g) vẽ chữ/biển lên tấm 2048, den, cam, ...}
const KHO={};
const BUOI={ // nắng, nền sáng, màu trời, sương; người: MS chỗ sáng, MB chỗ tối, RIM viền
 sang:{nang:[.62,.55,.40],amb:[.50,.56,.72],mauTroi:[.62,.80,.96],mauSuong:[.80,.90,.98],suong:.5,huong:[-.55,.72,-.42],loc:'sang',MS:[1,1,.97],MB:[.92,.92,1.05],RIM:[1,.95,.80]},
 chieu:{nang:[.60,.42,.27],amb:[.52,.49,.62],mauTroi:[1,.72,.62],mauSuong:[1,.78,.70],suong:.6,huong:[-.74,.46,-.49],loc:'chieu',MS:[1,.95,.88],MB:[.92,.85,1],RIM:[1,.72,.52]},
 dem:{nang:[.10,.16,.34],amb:[.20,.23,.46],mauTroi:[.20,.30,.62],mauSuong:[.14,.18,.42],suong:.6,huong:[.5,.75,-.43],loc:'dem',MS:[.86,.84,.95],MB:[.55,.55,.95],RIM:[.55,.75,1]},
 nha:{nang:[0,0,0],amb:[1,1,1],MS:[1,.93,.84],MB:[.74,.68,.95],RIM:[1,.72,.5]},
 nhaSang:{trung:.92,huong:[-.38,.74,-.55],nang:[.26,.20,.10],amb:[1.0,.96,.93],MS:[1,.98,.95],MB:[.86,.86,1.02],RIM:[.9,.95,1]}};
// Thế giới khối only: cinematic light per time of day (neutral bright morning, golden afternoon, blue night with warm lamps)
const BUOI_K={sang:{nang:[.70,.66,.54],amb:[.52,.58,.74],MS:[1.03,1.02,1],MB:[.88,.90,1.04],RIM:[1,.96,.86]},
 chieu:{nang:[.80,.52,.27],amb:[.52,.45,.62],MS:[1.06,.95,.82],MB:[.80,.75,.98],RIM:[1,.70,.42]},
 dem:{nang:[.12,.19,.42],amb:[.22,.27,.52],MS:[.84,.86,1],MB:[.50,.53,.90],RIM:[.55,.78,1]},
 nha:{MS:[1.05,.93,.80],MB:[.64,.62,.94],RIM:[1,.72,.46]},
 nhaSang:{nang:[.38,.31,.18],amb:[.86,.84,.85],MS:[1.02,1,.97],MB:[.84,.86,1.02],RIM:[.96,.97,1]}};
// Whole-frame grade for Thế giới khối (called from veKB after the vignette, before captions): gentle S-curve,
// per-time-of-day tint, light corner vignette and a per-emotion nudge taken from the faces on screen.
const MAU_K={sang:['#fff2dc',.06,.16,.16,.14],chieu:['#ff9a50',.13,.18,.10,.10],dem:['#2a48c0',.11,.12,.12,0],nha:['#ff9a50',.08,.16,.08,.06],nhaSang:['#ffe0c0',.08,.24,.14,.12]};   /* [tint, tint alpha, contrast, lift (screen), saturation boost]: sunny and crisp by day, night lifted so it reads */
const CAM_K={ngac:['#2a3a90',.14,-.06],uam:['#28306a',.18,-.12],buon:['#4a64b0',.13,-.10],khoc:['#4a64b0',.13,-.10],gian:['#d83a20',.10,0],dien:['#e02a10',.14,0],cuoi:[0,0,.10],het:[0,0,.15],tim:['#ff7aa8',.06,.12]};
let VG_;function chinhMau(g,o={}){const c=g.canvas,B=MAU_K[o.b]||MAU_K[(BUOI[o.b]||{}).loc]||MAU_K.sang;g.save();g.setTransform(1,0,0,1,0,0);g.filter='none';
 g.globalCompositeOperation='soft-light';g.globalAlpha=B[2];g.drawImage(c,0,0);g.globalAlpha=B[1];g.fillStyle=B[0];g.fillRect(0,0,c.width,c.height);
 if(B[3]){g.globalCompositeOperation='screen';g.globalAlpha=B[3];g.drawImage(c,0,0);}if(B[4]){g.globalCompositeOperation='saturation';g.globalAlpha=B[4];g.fillStyle='#ff0000';g.fillRect(0,0,c.width,c.height);}
 let e=null;const P=o.P||[],ai=(o.s&&o.s.ai)||[];for(const p of[...P.filter(p=>ai.includes(p.ten)),...P]){let x='n';for(const[a,v]of p.mat||[]){if(a>o.t)break;x=v;}if(CAM_K[x]){e=x;break;}}
 if(e){const[m,a,k]=CAM_K[e];if(m){g.globalCompositeOperation='soft-light';g.globalAlpha=a;g.fillStyle=m;g.fillRect(0,0,c.width,c.height);}
  if(k>0){g.globalCompositeOperation='saturation';g.globalAlpha=k;g.fillStyle='#ff0000';g.fillRect(0,0,c.width,c.height);}
  else if(k<0){g.globalCompositeOperation='multiply';g.globalAlpha=-k;g.fillStyle='#606a90';g.fillRect(0,0,c.width,c.height);}}
 if(!VG_||VG_.width!==c.width){VG_=cvs(c.width,c.height);const q=VG_.getContext('2d'),G=q.createRadialGradient(c.width/2,c.height*.46,c.height*.30,c.width/2,c.height*.5,c.height*.72);G.addColorStop(0,'rgba(0,0,0,0)');G.addColorStop(1,'rgba(0,0,0,.16)');q.fillStyle=G;q.fillRect(0,0,c.width,c.height);const T=q.createLinearGradient(0,0,0,c.height*.32);T.addColorStop(0,'rgba(10,8,30,.08)');T.addColorStop(1,'rgba(10,8,30,0)');q.fillStyle=T;q.fillRect(0,0,c.width,c.height*.32);}
 g.globalCompositeOperation='source-over';g.globalAlpha=1;g.drawImage(VG_,0,0);g.restore();}
let TROI_={};function troiBuoi(k){if(TROI_[k])return TROI_[k];const go=TROI_._go||(TROI_._go={t:troi(),m:lopMay(),n:lopNui(),l:lopLang()}),lo=(c,f)=>{const r=cvs(c.width,c.height),g=r.getContext('2d');g.filter=f;g.drawImage(c,0,0);return r;};let t=go.t,F='blur(1.4px)';
 if(k!=='chieu'){t=cvs(W,H);const g=t.getContext('2d'),G=g.createLinearGradient(0,0,0,1420),R=sr(5);(k==='sang'?[[0,'#2f7fd6'],[.45,'#6fb4ee'],[.8,'#bfe2fa'],[1,'#fff2d8']]:[[0,'#060a2c'],[.5,'#142057'],[.85,'#2f3f8a'],[1,'#5a5aa8']]).forEach(q=>G.addColorStop(...q));g.fillStyle=G;g.fillRect(0,0,W,H);if(k==='dem'){for(let i=0;i<260;i++){g.globalAlpha=.3+.7*R();g.fillStyle='#fff';g.beginPath();g.arc(R()*W,R()*1100,.8+R()*2.2,0,7);g.fill();}g.globalAlpha=1;const M=g.createRadialGradient(800,300,60,800,300,420);M.addColorStop(0,'rgba(220,232,255,.55)');M.addColorStop(1,'rgba(180,200,255,0)');g.fillStyle=M;g.fillRect(0,0,W,1000);g.fillStyle='#fdf8e4';g.beginPath();g.arc(800,300,92,0,7);g.fill();g.fillStyle='rgba(214,206,190,.6)';for(const[a,b,r]of[[770,280,20],[826,330,26],[815,262,12]]){g.beginPath();g.arc(a,b,r,0,7);g.fill();}}
  F=k==='sang'?'hue-rotate(38deg) saturate(.30) brightness(1.24) blur(1.4px)':'hue-rotate(-118deg) saturate(.75) brightness(.42) blur(1.6px)';}
 const N_=k==='chieu'?'blur(2px)':k==='sang'?'hue-rotate(-18deg) saturate(1.05) brightness(1.08) blur(2px)':'saturate(.9) brightness(.36) blur(2px)';return TROI_[k]={t,m:lo(go.m,F),n:lo(go.n,N_),l:lo(go.l,k==='dem'?'brightness(.34) blur(2.5px)':k==='sang'?'brightness(1.05) saturate(1.5) hue-rotate(-20deg) blur(2.5px)':'blur(2.5px)')};}
function nenTroi(g,cam,S,mo,t){const K=troiBuoi(BUOI[S.b].loc||S.loc||'chieu'),h=cam.hor+(cam.pitch||0)*cam.f,z=Math.pow(cam.f/1500,.55);g.save();if(mo)g.filter=`blur(${mo}px)`;g.drawImage(K.t,0,Math.min(0,(h-1350)*.6),W,H);const lop=(c,d,s,dy,dr=0)=>{const w=LW*s,x=((-cam.x*cam.f/d-(cam.yaw||0)*cam.f-w/2+W/2+((S.dx||0)+dr)*s)%w+w)%w;for(let q=x-w;q<W;q+=w)if(q+w>0)g.drawImage(c,q,h+dy-CT*s,w,1700*s);};if(S.may!==0)lop(K.m,260,.92*z,30,t*7);if(S.nui!==0)lop(K.n,120,.8*z,8);if(S.lang)lop(K.l,52,.72*z,12);const c=BUOI[BUOI[S.b].loc||S.loc||'chieu'].mauSuong,q=a=>`rgba(${c.map(v=>v*255|0)},${a})`,G=g.createLinearGradient(0,h-230*z,0,h+30);G.addColorStop(0,q(0));G.addColorStop(1,q(.6));g.fillStyle=G;g.fillRect(0,h-230*z,W,H);g.restore();}
let KN;function moCanh(id,buoi){const D=KHO[id];if(!KN){L_=L_||{};L_.hoa=L_.hoa||(R=>[...Array(34)].map(()=>[R(),R(),R(),R()]))(sr(77));KN={N:new Nguoi3D(W,H),ao:{nam:aoNguoi(0),nam_balo:aoNguoi(1),nam_lam:aoNguoi(0),me:aoVai('me'),chu_quan:aoVai('chu')}};}
 const b=buoi||D.buoi[0],L=D.luoi?D.luoi():new Luoi(),at=cvs(2048,2048),g=at.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,2048,2048);g.textAlign='center';g.textBaseline='middle';D.anh&&D.anh(g,b);D.dung&&D.dung(L,b);const S={...D,b,vat:L.b,khoi:KHOI_CANH,P:new Phong(KN.N,L,at,D.den||[0,2.4,2.6])};{const v=L.v,a=[1e9,1e9,1e9],c=[-1e9,-1e9,-1e9];for(let i=0;i<v.length;i+=12)for(let k=0;k<3;k++){if(v[i+k]<a[k])a[k]=v[i+k];if(v[i+k]>c[k])c[k]=v[i+k];}S.khung=[a,c];}if(D.cua&&D.cuaRa==='pho'){const p=phoDem();S.ngoai=p;S.ngoaiM=p;S.mua=D.mua;S.giot=[...Array(80)].map((_,i)=>{const R=sr(i+500);return[R(),R(),R(),R()];});}return S;}
const hs=(v,b)=>typeof v==='object'&&v&&!Array.isArray(v)?v[b]:v;
// vẽ một khung: nguoi như canhNha
function veCanh(S,g,cam,nguoi,t,o={}){if(S.khoi&&o.mo)o={...o,mo:o.mo*.35};const B={...BUOI[S.b],...(S.khoi&&BUOI_K[S.b]||{}),...(S.chinh||{}),...((S.theo||{})[S.b]||{})},q=(S.a||(S.a=cvs(W,H))).getContext('2d');q.setTransform(1,0,0,1,0,0);q.filter='none';q.globalAlpha=1;
 const giu=o.giu&&S.giu===o.giu;if(!giu){S.giu=o.giu;
 if(S.nen)S.nen(q,cam,t,S);else if(S.troi&&S.khoi){troiKhoi(q,cam,S,t);}else if(S.troi){nenTroi(q,cam,S.troi===1?S:{...S,...S.troi},0,t);}else{q.fillStyle='#171233';q.fillRect(0,0,W,H);}
 if(S.ngoai&&S.cua){const[a0,b1,a1,b0,z]=S.cua,c=pj(cam,[(a0+a1)/2,1.5,z+5]),sz=6.4*c[2],w0=pj(cam,[a0,b1,z]),w1=pj(cam,[a1,b0,z]);q.save();q.beginPath();q.rect(w0[0]-4,w0[1]-4,w1[0]-w0[0]+8,w1[1]-w0[1]+8);q.clip();q.drawImage(S.ngoai,c[0]-sz/2,c[1]-sz*.72,sz,sz);q.restore();}
 const bong=nguoi.flatMap(n=>cauNguoi(n.d)).slice(0,40);q.drawImage(S.P.ve(cam,bong,{neo:0,cw:S.cw||[0,1.8,4],cs:hs(S.cs,S.b)??0,den:(hs(S.sang,S.b)??(S.den&&S.b!=='sang'&&S.b!=='chieu'?1:0))*(B.trung?0:1),vien:o.vienNen||(S.khoi?3.4:2),khoi:S.khoi,am:S.khoi?(S.b==='dem'||S.b==='nha'||S.toi?1:.35):0,quang:S.khoi&&(S.b==='dem'||S.b==='nha'||S.toi)?1:0,t,ngoai:S.ngoaiTroi||B.trung||0,huong:B.huong,nang:B.nang,amb:B.amb,mauSuong:B.mauSuong,mauTroi:B.mauTroi,suong:S.ngoaiTroi?B.suong:(S.suong||0)}),0,0);
 if(o.mo){const m=S.am_||(S.am_=cvs(W/2,H/2)),y=m.getContext('2d');y.filter=`blur(${o.mo/2}px)`;y.drawImage(S.a,-7,-7,W/2+14,H/2+14);y.filter='none';}}
 g.drawImage(o.mo?S.am_:S.a,0,0,W,H);const N=KN.N;
 [...nguoi,...(o.xen||[])].sort((a,b)=>(b.xz??b.d.vt[2])-(a.xz??a.d.vt[2])).forEach(n=>{if(n.xz!==undefined){n.ve(g,cam);return;}N.anh(N.tS,n.ao||aoCua(n.vai));if(S.bongDat)bongDat(g,cam,n.d.vt[0],n.d.vt[2],.32*n.d.sc,.45,0);g.drawImage(N.ve(cam,n.d,n.mat(),{vien:o.vien||5,khongBaLo:n.balo?0:1,vai:S.ngoaiTroi||!(VAI[n.vai]||{}).non?VAI[n.vai]||VAI.nam:{...VAI[n.vai],non:0},phong:S.P.tN,L:B.huong?[B.huong[0],B.huong[1]*.8,-.62]:[-.35,.72,-.60],MS:B.MS,MB:B.MB,RIM:B.RIM,RD:[.75,.5,.45],tat:n.tat,non:n.non}),0,0);if((VAI[n.vai]||{}).mu)veMu(S,g,cam,n,B,o);if(n.do&&!n.d.hc)veCam(S,g,cam,n,B,o);});
 for(const h of S.hoi||[])hoi(g,cam,h,t,h[3]);
 g.save();g.globalCompositeOperation='screen';for(const[x,y,z,r,m,k=.5]of hs(S.quang,S.b)||[]){const l=pj(cam,[x,y,z]);if(z<cam.z+.2)continue;const R=r*l[2],G=g.createRadialGradient(l[0],l[1],2,l[0],l[1],R);G.addColorStop(0,`rgba(${m},${k})`);G.addColorStop(.2,`rgba(${m},${k*.4})`);G.addColorStop(1,`rgba(${m},0)`);g.fillStyle=G;g.fillRect(0,0,W,H);}g.restore();
 for(const h of hs(S.hat,S.b)||[])HAT[h](g,cam,t,nguoi);if(S.phu)S.phu(g,cam,t,S);}
const HAT={ // hạt bay trước cảnh
 canh:(g,c,t)=>canhHoa(g,t),
 dom:(g,c,t,L)=>{g.save();g.globalCompositeOperation='screen';const kh=typeof KB_!=='undefined'&&KB_&&KB_.khoi;
 // blocky: fewer and smaller, off the middle of the frame, and never over anyone's face (projected head + a margin)
 const F=kh&&L&&typeof raNgoai==='function'?L.filter(n=>n.d&&n.d.J).map(n=>{const q=pj(c,raNgoai(n.d,n.d.J[2]));return q&&isFinite(q[0])&&q[2]>0?[q[0],q[1],q[2]*.24*(n.d.sc||1)*2.2+40]:null;}).filter(Boolean):[];HAT.dom.o=[];
 for(let i=0;i<(kh?14:46);i++){const R=sr(i+9);let x=R()*W+Math.sin(t*.7+i)*50;if(kh&&x>W*.25&&x<W*.75)x+=x<W/2?-W*.25:W*.25;
 const y=500+R()*1200+Math.cos(t*.9+i*2)*40,a=.35+.65*Math.abs(Math.sin(t*1.4+i*1.7)),r=kh?3+R()*4:7+R()*13;if(kh&&F.some(f=>Math.hypot(x-f[0],y-f[1])<f[2]+r*2.4))continue;HAT.dom.o.push([x,y,r]);const G=g.createRadialGradient(x,y,1,x,y,r*2.4);G.addColorStop(0,`rgba(240,255,170,${a})`);G.addColorStop(.25,`rgba(190,255,130,${a*.5})`);G.addColorStop(1,'rgba(120,255,140,0)');g.fillStyle=G;g.fillRect(x-r*3,y-r*3,r*6,r*6);}g.restore();},
 bot:(g,c,t)=>{g.save();for(let i=0;i<44;i++){const R=sr(i+70),r=4+R()*R()*24,y=((R()*2000-t*(60+90*R()))%2000+2000)%2000-40,x=R()*W+Math.sin(t*1.6+i)*16;g.strokeStyle='rgba(215,248,255,.75)';g.lineWidth=2.5;g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.fillStyle='rgba(200,244,255,.14)';g.fill();g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.arc(x-r*.35,y-r*.35,r*.2,0,7);g.fill();}g.restore();},
 tia:(g,c,t)=>{g.save();g.globalCompositeOperation='screen';for(let i=0;i<7;i++){const R=sr(i+31),x=-100+i*190+Math.sin(t*.3+i)*30,w=50+R()*110,G=g.createLinearGradient(0,0,0,1500);G.addColorStop(0,'rgba(225,245,255,.24)');G.addColorStop(1,'rgba(225,245,255,0)');g.fillStyle=G;g.beginPath();g.moveTo(x+160,-20);g.lineTo(x+160+w*.6,-20);g.lineTo(x-260+w*2.2,1500);g.lineTo(x-260,1500);g.fill();}g.restore();},
 suong:(g,c,t)=>{g.save();g.filter='blur(26px)';for(let i=0;i<9;i++){const R=sr(i+12);g.fillStyle='rgba(205,220,255,.13)';g.beginPath();g.ellipse(((R()*1500+t*(14+16*R()))%1500)-200,c.hor+40+R()*420,260+R()*200,38+R()*40,0,0,7);g.fill();}g.restore();},
 bui:(g,c,t)=>{g.save();g.globalCompositeOperation='screen';for(let i=0;i<40;i++){const R=sr(i+40);g.globalAlpha=.35*R();g.fillStyle='#ffe2b0';g.beginPath();g.arc(R()*W+Math.sin(t*.5+i)*40,(R()*H-t*14*(1+R())+H)%H,1.5+3*R(),0,7);g.fill();}g.restore();}};
const NGUOI_THU=(vai,x,z,yaw=0,t=1)=>({d:dien(b=>({...dung(b,1),x,y:0,z,yaw:Math.PI+yaw,dau:[.02,0,.03],ikT:[-.24,.02,.12,-.9,-.4,-.1],ikP:[.24,.02,.12,.9,-.4,-.1],sc:VAI[vai]?.boongAsset?(VAI[vai].sc||1):vai==='me'?.95:1}),t),vai,mat:()=>matNguoi('n',{kieu:vai==='me'?'me':undefined,nx:.1,...(VAI[vai]?.boongAsset?VAI[vai].mat:{})})});
function xemCanh(id,buoi,t=1,nguoi=1){const S=moCanh(id,buoi),g=G0;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;const cam={x:0,y:1.35,z:-1,f:1330,hor:930,...(S.cam||{})};veCanh(S,g,cam,nguoi&&S.thu?[NGUOI_THU(...S.thu)].map(n=>({...n,balo:0})):[],t);if(BUOI[S.b].loc==='dem'||S.toi)phuDem(g);else phu(g);return C;}
// Trời của Thế giới khối: dải màu sạch, mây khối vuông trôi, đồi xa bậc thang; đêm có sao vuông và trăng khối
function troiKhoi(g,cam,S,t){const lo=BUOI[S.b].loc||S.loc||'chieu',h=cam.hor+(cam.pitch||0)*cam.f,P={sang:[['#3d8fe0',0],['#8cc8f4',.75],['#d8f0ff',1]],chieu:[['#4f6ac8',0],['#f2a49a',.64],['#ffd894',1]],dem:[['#0a1236',0],['#1c2a6a',.75],['#34408a',1]]}[lo]||[['#3d8fe0',0],['#d8f0ff',1]];
 const G=g.createLinearGradient(0,Math.min(0,h-1500),0,h+40);P.forEach(([c,k])=>G.addColorStop(k,c));g.fillStyle=G;g.fillRect(0,0,W,H);const dem=lo==='dem',px=d=>-cam.x*cam.f/d-(cam.yaw||0)*cam.f;
 if(dem){const R=sr(4);g.fillStyle='#fff';for(let i=0;i<120;i++){const s=2+R()*4;g.globalAlpha=.4+.6*R();g.fillRect(R()*W,R()*(h-80),s,s);}g.globalAlpha=1;const mx=W*.72+px(300),my=h-760;g.fillStyle='#fdf6d8';g.fillRect(mx-70,my-70,140,140);g.fillStyle='rgba(214,206,170,.7)';g.fillRect(mx-30,my-40,34,30);g.fillRect(mx+20,my+18,26,22);}
 const may=dem?['#3c4a8a','#2a3470']:lo==='chieu'?['#fff0ec','#e0a8b8']:['#ffffff','#c8def4'];
 for(let i=0;i<7;i++){const R=sr(i+21),s=.6+R()*.7,w=(160+R()*180)*s,x=((R()*1.6*W+t*(10+12*R())+px(220))%(W*1.6)+W*1.6)%(W*1.6)-W*.3,y=h-420-R()*700;
  for(const[dx,dy,ww,hh]of[[0,0,1,.34],[.18,-.26,.5,.3],[.55,-.16,.3,.22]]){const X=x+dx*w,Y=y+dy*w,Ww=ww*w,Hh=hh*w;g.fillStyle=may[1];g.fillRect(X,Y+Hh*.72,Ww,Hh*.28);g.fillStyle=may[0];g.fillRect(X,Y,Ww,Hh*.74);}}
 const doi=(d,c,cao,b,seed)=>{const R=sr(seed),x0=((px(d)%600)+600)%600-600;g.fillStyle=c;for(let x=x0;x<W+120;x+=b){const k=Math.floor(R()*4);g.fillRect(x,h-cao-k*b*.55,b+1,cao+k*b*.55+60);}};
 if(S.nui!==0){doi(140,dem?'#2a3468':lo==='chieu'?'#9a88b8':'#8fb8d8',150,70,7);doi(70,dem?'#1e2a50':lo==='chieu'?'#7a7a9e':'#6fa88a',70,52,9);}}

// KHO CẢNH DU HỌC
function bienP(L,p,r,sang=1,c='#ffffff'){L.mat(p,c,sang?7:5,[[r[0],r[3]],[r[2],r[3]],[r[2],r[1]],[r[0],r[1]]]);}
const bien=(L,x0,y0,z,x1,y1,r,sang=1,c)=>bienP(L,[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],r,sang,c);
function phongHop(L,o){const{x=3,z=5,h=3.1,t='#d8cbb4',s='#c98c5a',sm=2,tr_='#e6ded0',c,z0=-1.4,mt=1}=o;if(c){const[a0,b0,a1,b1]=c;L.hop(-x,0,z,a0,h,z+.14,t,mt);L.hop(a1,0,z,x,h,z+.14,t,mt);if(b0>0)L.hop(a0,0,z,a1,b0,z+.14,t,mt);if(b1<h)L.hop(a0,b1,z,a1,h,z+.14,t,mt);}else L.hop(-x,0,z,x,h,z+.14,t,mt);
 L.hop(-x-.1,0,z0,-x,h,z+.1,o.tt||t,mt);L.hop(x,0,z0,x+.1,h,z+.1,o.tp||t,mt);if(o.tran!==0)L.hop(-x,h,z0,x,h+.1,z,tr_,o.trm??1);L.hop(-x,-.1,z0,x,0,z+(o.them||0),s,sm);if(o.chan!==0)L.hop(-x,0,z-.025,x,.1,z,mix(t,'#5a3a30',.55),3);}
const o_=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);},cu=(g,s,x,y,co_,c='#fff',f='T',w=900)=>{g.font=`${w} ${co_}px ${f}`;g.fillStyle=c;g.fillText(s,x,y);};
const xh=(g,w,h,n)=>{};

KHO.san_nha_que={ten:'Sân nhà ở quê',kenh:'duhoc',buoi:['chieu','sang','dem'],ngoaiTroi:1,troi:1,lang:1,dx:500,cam:{z:-1.9,y:1.45,hor:985},thu:['me',-.55,2.4,-.3],hat:{chieu:['canh'],dem:['dom']},den:[0,1.75,3.5],sang:{dem:1.6},quang:{dem:[[-1.2,1.1,4.2,1.1,'255,180,90'],[1.3,1.1,4.2,1.1,'255,180,90']]},
 dung(L,b){const T=b!=='sang';datNen(L,'#6f9a55',9,-1.6,13);L.hop(-2.7,0,-1.6,2.9,.03,3.62,'#c77a58',.3);nha3(L,{x:.1,z:4.3,w:3.5,d:2.2,h:1.85,cao:1.0,tuong:'#ecca86',y:.0,cot:4});L.hop(-2.4,0,3.5,2.6,.09,4.3,'#c9b8a0',12);cuaGo(L,.1,4.3,.95,1.62,'#8a4f2c',{mo:T,n:3});for(const x of[-1.05,1.25])cuaSo(L,x,.75,4.3,.62,.75,{sang:T,k:'#7a4528'});L.hop(-.30,1.70,4.22,.5,1.88,4.24,'#c23a30');
  cayCau(L,-2.05,3.9,3.6,1,1.15);cayCau(L,-2.5,4.7,3.0,2,1.1);cayTan(L,2.9,6.6,{h:3.0,r:1.5,s:4});cayChuoi(L,3.05,3.4,1.25,2);khomTre(L,-4.2,6.5,4.2,14);
  chum(L,2.25,3.25,1);chum(L,2.72,3.05,.82,'#8a5a3c');L.hop(-2.15,.36,2.72,-1.0,.41,3.25,'#c9a45a',3,{b:1});for(let i=0;i<9;i++)L.hop(-2.15,.41,2.74+i*.057,-1.0,.418,2.78+i*.057,'#dcb96e',3);for(const x of[-2.1,-1.1])for(const z of[2.76,3.18])L.ong([x,0,z],[x,.36,z],.03,.03,'#8a6a38',0,7);voi(L,-1.75,.42,2.95,.05,'#fbf6ec',{h:.08});L.tien(-1.5,.42,2.98,[[.05,0],[.075,.05],[.05,.10],[.02,.12]],'#8a4a34',0,{n:16});
  xeMay(L,1.55,2.9,'#3f6fb0',.95,-1);tuongRao(L,2.95,6,2.6,.8);bui(L,-2.9,2.6,.36);bui(L,3.3,2.35,.34,'dao');for(const x of[-2.35,2.0])chauCay(L,x,3.75,.75,'la');
  L.ong([-2.55,1.72,3.4],[2.3,1.66,3.4],.006,.006,'#e8e2d6',0,4);[['#f5f2e6',-.95],['#7fb4d8',-.62],['#e88a9a',.85]].forEach(([c,x])=>L.vai(x-.13,x+.13,1.32,1.68,3.4,.012,1.4,c));thamCo(L,-8,8,3.6,12,5200,{tranh:(x,z)=>x>-2.5&&x<2.8&&z<7,hoa:.03});thamCo(L,-6,-2.75,-.5,3.6,1500);thamCo(L,2.95,6,-.5,2.6,1200);}};

KHO.nha_que_trong={ten:'Trong nhà, mâm cơm',kenh:'duhoc',buoi:['nha'],den:[0,2.55,2.9],sang:2.6,troi:1,loc:'chieu',cam:{y:1.4},cs:.5,cw:[-2,1.6,4.8],thu:['me',.95,3.35,.35],quang:[[0,2.5,2.9,1.2,'255,205,130',.4]],hoi:[[.0,.22,2.55,1.5]],hat:['bui'],
 anh(g){o_(g,0,0,600,800,'#fff');o_(g,20,20,560,250,'#d8362c');cu(g,'TẾT',300,110,120,'#ffe08a');cu(g,'2027',300,215,80,'#fff');cu(g,'1',300,520,300,'#d8362c');cu(g,'THÁNG 1',300,720,60,'#3a3048');for(let i=0;i<4;i++){const x=640+i*340;o_(g,x,0,320,420,'#8a5a30');o_(g,x+24,24,272,372,['#bcd8e8','#f0dcc0','#d8e4c0','#e8ccd0'][i]);g.fillStyle='#f3c7a2';g.beginPath();g.ellipse(x+160,180,58,68,0,0,7);g.fill();g.fillStyle='#2a1c22';g.beginPath();g.ellipse(x+160,138,64,44,0,0,7);g.fill();o_(g,x+80,262,160,134,['#3f6fb0','#8a4a8a','#4a7a4a','#c25040'][i]);}cu(g,'福',300,1000,260,'#ffd35a',FTQ);o_(g,640,460,900,240,'#a02a28');cu(g,'PHÚC LỘC THỌ',1090,585,110,'#ffd76a');},
 dung(L){phongHop(L,{x:2.7,z:5,t:'#cfe0c4',s:'#d08a66',sm:.3,c:[-2.35,.8,-1.35,2.1],tr_:'#a9845c',trm:3});for(const z of[1,2.2,3.4,4.6])L.hop(-2.7,2.95,z,2.7,3.1,z+.12,'#6b4630',3);for(const x of[-2.4,-1.36,-1.88])L.hop(x,.8,4.98,x+.05,2.1,5.06,'#8a5a36',3);L.hop(-2.4,.75,4.9,-1.3,.8,5.1,'#8a5a36',3);
  // ban thờ
  L.hop(-.85,1.18,4.45,.95,1.26,5,'#8a3a24',3);L.hop(-.8,.0,4.5,.9,1.18,4.98,'#7a3220',3);for(let i=0;i<3;i++)L.hop(-.72+i*.55,.2,4.47,-.24+i*.55,1.05,4.5,'#94482c',3);bien(L,-.72,2.32,4.97,.82,2.72,uv(640,460,900,240),0);L.tien(.05,1.26,4.7,[[.07,0],[.11,.08],[.10,.16],[.09,.16]],'#e0b04a',0,{n:18});for(const x of[-.02,.0,.05,.08,.11])L.ong([x,1.4,4.7],[x*1.6,1.72,4.7],.005,.004,'#b5322c',0,4);for(const x of[-.55,.68]){L.tien(x,1.26,4.68,[[.05,0],[.03,.16],[.05,.3],[.04,.3]],'#fbf6ec',0,{n:14});const R=sr((x*9|0)+8);for(let i=0;i<9;i++)L.la([x+(R()-.5)*.24,1.66+R()*.2,4.66],[0,.2,-1],.13,['#ffd35a','#f58fb0','#ff8f5a'][i%3],0,R,.9);}for(const x of[-.28,.36])L.tien(x,1.26,4.62,[[.035,0],[.035,.12],[.012,.13],[.012,.16]],'#d8362c',0,{n:12});for(const x of[-.28,.36])L.mem(x,1.45,4.62,.016,.03,.016,'#ffd36a',6,1);L.tien(-.12,1.26,4.60,[[.1,0],[.14,.04],[.1,.05]],'#e8c25a',0,{n:16});for(const[a,b]of[[-.16,0],[-.08,.02],[-.12,-.05]])L.mem(a,1.35,4.58+b,.045,.045,.045,'#f0a23e',0,1);
  bien(L,1.35,1.5,4.98,1.8,2.1,uv(0,0,600,800),0);for(let i=0;i<4;i++)bien(L,1.95+(i%2)*.36-.0,2.05-((i/2|0)*.46),4.975,2.25+(i%2)*.36,2.45-((i/2|0)*.46),uv(640+i*340,0,320,420),0);
  // tủ chè, tivi
  L.hop(1.25,0,4.45,2.65,.62,4.98,'#7a3f26',3,{b:1});L.hop(1.5,.66,4.7,2.4,1.24,4.76,'#20222e');L.hop(1.54,.70,4.69,2.36,1.2,4.7,'#5f9ad0',6);
  // chiếu + mâm
  L.hop(-1.15,0,1.75,1.15,.018,3.35,'#d8c074',4);L.tien(0,.02,2.55,[[.16,0],[.18,.10],[.50,.12],[.53,.16],[.50,.15]],'#c9ccd6',0,{n:44});L.tien(0,.15,2.55,[[.50,0],[0,0]],'#dfe2ea',0,{n:40});[[0,0,1.25,'#a8562a'],[-.26,.10,.85,'#6fb04a'],[.27,.08,.85,'#e8a24a'],[-.18,-.22,.8,'#fbf6ec'],[.17,-.23,.8,'#fbf6ec'],[.0,.30,.75,'#d8453a']].forEach(([a,b,s,c])=>bat(L,a,.16,2.55+b,s,c));for(const a of[-.02,.02])L.hop(.36+a,.17,2.36,.37+a,.18,2.66,'#8a5a30');L.tien(.92,.02,2.75,[[.17,0],[.19,.2],[.17,.25],[.05,.30],[.0,.30]],['#f2eee4','#f2eee4','#d8362c','#d8362c'],0,{n:26});
  for(const[a,z]of[[-.75,3.05],[-.95,2.2],[.85,2.05]])L.mem(a,.05,z,.20,.045,.17,'#b5463a',4,.5);
  // quạt cây
  L.tien(-2.1,0,3.7,[[.2,0],[.2,.04],[.03,.05],[.02,1.1]],'#4a6a9a',0,{n:20});L.ong([-2.1,1.15,3.66],[-2.1,1.15,3.60],.30,.30,'#b9d4e4',0,26);L.ong([-2.1,1.15,3.60],[-2.1,1.15,3.57],.07,.07,'#4a6a9a',0,16);chauCay(L,-2.35,4.6,1);L.tien(0,2.5,2.9,[[.24,0],[.10,.13],[.02,.15]],['#f7dc9a','#e8b04c'],6);L.hop(-.006,2.62,2.894,.006,3.1,2.906,'#3a2420');}};

KHO.van_phong={ten:'Văn phòng tư vấn du học',kenh:'duhoc',buoi:['nhaSang'],den:[-.2,2.9,2.2],sang:1.5,troi:1,loc:'sang',nui:0,thu:['nam',-.95,3.3,-.35],cs:.7,cw:[2.2,1.7,5],
 anh(g){o_(g,0,0,1500,300,'#1f56a8');cu(g,'DU HỌC HẢI DƯƠNG',750,125,132);cu(g,'Đài Loan · Hàn Quốc · Nhật Bản',750,235,66,'#ffd76a','T',700);
  o_(g,0,320,900,620,'#bfe0f2');g.fillStyle='#8fbf7a';for(const[x,y,a,b,r]of[[250,470,220,120,.2],[330,700,60,130,.3],[640,560,36,70,.5],[700,430,60,90,-.4],[760,380,50,60,0],[520,800,130,46,.1]]){g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill();}g.fillStyle='#d8453a';g.beginPath();g.ellipse(560,650,17,34,.4,0,7);g.fill();cu(g,'ĐÀI LOAN',680,660,42,'#b02a28');cu(g,'VIỆT NAM',200,770,42,'#2a5a3a');g.strokeStyle='#d8453a';g.lineWidth=7;g.setLineDash([18,14]);g.beginPath();g.moveTo(330,650);g.quadraticCurveTo(440,540,545,640);g.stroke();g.setLineDash([]);
  for(let i=0;i<8;i++){const x=(i%4)*225,y=960+(i/4|0)*320;o_(g,x,y,215,300,['#e88a3a','#3f8fc0','#c24a54','#4c9a6a','#7a5ab0','#e0b03c','#2f6f8a','#d8607a'][i]);o_(g,x+18,y+150,179,120,'#fff');cu(g,['TAIWAN','KOREA','JAPAN','HỌC BỔNG'][i%4],x+107,y+80,42);for(let k=0;k<4;k++)o_(g,x+34,y+172+k*22,140-k*18,9,'#b8b4c8');}
  o_(g,920,320,700,440,'#f8fbff');cu(g,'LỘ TRÌNH',1270,390,64,'#1f56a8');['1. Tư vấn chọn trường','2. Học tiếng','3. Làm hồ sơ','4. Phỏng vấn visa','5. Bay!'].forEach((s,i)=>cu(g,s,1270,470+i*60,40,'#3a3048','T',700));},
 dung(L){phongHop(L,{x:2.8,z:5,t:'#e9eef2',s:'#d9cfc0',sm:.3,c:[1.15,.75,2.55,2.35]});for(const x of[1.13,1.82,2.52])L.hop(x,.75,5,x+.05,2.35,5.06,'#9aa6b4');L.hop(1.05,.70,4.9,2.65,.75,5.1,'#c8ccd4');for(let i=0;i<9;i++)L.hop(1.15,2.28-i*.05,4.93,2.55,2.29-i*.05,4.97,'#f2f4f6');
  L.hop(-2.45,2.28,4.93,.75,2.92,5,'#1f56a8');bien(L,-2.43,2.30,4.92,.73,2.90,uv(0,0,1500,300),1,'#f0f4ff');L.hop(-1.0,1.2,4.95,.62,2.14,5,'#7a5238',3);bien(L,-.95,1.25,4.94,.57,2.09,uv(0,320,900,620),0);L.hop(-2.5,1.35,4.95,-1.3,2.12,5,'#9aa6b4');bien(L,-2.47,1.38,4.94,-1.33,2.09,uv(920,320,700,440),0);
  // kệ tờ rơi
  L.hop(1.75,0,4.15,2.7,1.7,4.5,'#f4f1ea',0,{b:1});for(let r=0;r<2;r++)for(let i=0;i<4;i++)bien(L,1.79+i*.225,.95-r*.55+.1,4.14,1.99+i*.225,1.4-r*.55+.1,uv(i*225,960+r*320,215,300),0);
  // bàn tư vấn
  L.hop(-.55,0,2.62,1.35,.66,2.70,'#d9e2ea',0);L.hop(-.65,.66,2.5,1.45,.71,3.3,'#e6b478',3,{b:1});L.hop(-.55,0,2.7,-.5,.66,3.25,'#d9e2ea');L.hop(1.3,0,2.7,1.35,.66,3.25,'#d9e2ea');
  L.hop(.62,.71,3.02,1.18,.72,3.2,'#4a5060');L.hop(.55,.80,3.10,1.25,1.22,3.13,'#2a3040');L.hop(.87,.72,3.11,.93,.82,3.14,'#4a5060');
  L.hop(-.35,.712,2.7,-.02,.722,2.95,'#ffffff');L.hop(-.30,.722,2.73,-.06,.724,2.75,'#1f56a8');L.hop(.12,.71,2.68,.36,.735,2.86,'#1c7a4a');voi(L,.45,.71,2.62,.04,'#d8453a',{h:.09});L.tien(.0,.71,3.12,[[.0,0],[.10,0],[.02,.03],[.02,.09]],'#8a5a30',0,{n:18});L.mem(.0,.90,3.12,.12,.12,.12,'#4f9ad0',0,1);L.mem(.03,.91,3.04,.05,.05,.045,'#6fb05a',0,.9);
  ghe(L,-.05,2.0,{tua:-1,c:'#2f6fb8',m:0,h:.38});ghe(L,.85,2.0,{tua:-1,c:'#2f6fb8',m:0,h:.38});ghe(L,.45,3.75,{tua:1,c:'#3a4256',m:0,h:.40,w:.46});chauCay(L,-2.3,4.4,1.5);chauCay(L,-2.35,2.6,1.1);
  for(const x of[-1.4,1.2])L.hop(x-.55,3.07,1.9,x+.55,3.10,2.2,'#fffdf2',6);L.hop(-2.2,0,3.45,-1.35,.40,3.95,'#6f9ac0',4,{b:1});L.hop(-2.2,.4,3.85,-1.35,.78,3.98,'#6f9ac0',4);}};

KHO.san_bay={ten:'Sân bay',kenh:'duhoc',buoi:['nhaSang'],den:[0,3.9,1.8],sang:2.2,troi:1,loc:'chieu',nui:0,thu:['nam_balo',-.35,2.9,.25],cam:{y:1.4,z:-1.2,hor:960},cs:1.1,cw:[0,1.9,6.6],
 anh(g){o_(g,0,0,1400,620,'#10182c');cu(g,'DEPARTURES  出境',700,60,64,'#ffd35a',`T,${FTQ}`);[['VN 572','ĐÀI BẮC','09:35','BOARDING'],['CI 792','TAIPEI','10:20','GATE 5'],['KE 456','SEOUL','11:05','ON TIME'],['JL 752','TOKYO','11:50','ON TIME'],['BR 398','KAOHSIUNG','12:30','DELAYED']].forEach((r,i)=>r.forEach((s,j)=>{g.textAlign='left';cu(g,s,[50,330,800,1040][j],160+i*96,54,j===3?(s==='DELAYED'?'#ff6a5a':'#7dff9a'):'#f2f6ff','T',700);}));g.textAlign='center';
  o_(g,0,640,900,200,'#ffd035');cu(g,'✈  5 – 12',450,745,130,'#20222e');o_(g,0,860,600,200,'#1f56a8');cu(g,'CHECK-IN',300,960,96);},
 dung(L){const Z=6;L.hop(-4.5,-.1,-1.6,4.5,0,Z,'#cfd6e2',.3);L.hop(-4.5,4.1,-1.6,4.5,4.2,Z,'#e8edf4');for(const z of[.6,2.2,3.8,5.4])L.hop(-4.5,3.95,z,4.5,4.1,z+.2,'#b8c2d0');for(const x of[-2.6,0,2.6])for(const z of[1.4,3.0,4.6])L.hop(x-.55,4.06,z,x+.55,4.1,z+.25,'#fffdf0',6);
  L.hop(-4.5,0,Z,4.5,.35,Z+.1,'#aeb8c8');L.hop(-4.5,3.6,Z,4.5,4.1,Z+.1,'#aeb8c8');for(let x=-4.5;x<=4.5;x+=1.0)L.hop(x-.035,.35,Z,x+.035,3.6,Z+.08,'#8894a8');for(const y of[1.5,2.6])L.hop(-4.5,y-.025,Z+.01,4.5,y+.025,Z+.07,'#8894a8');
  // máy bay ngoài kính
  const pz=13;L.hop(-14,-.6,Z+.3,14,-.5,24,'#a8a6b4',13);L.ong([-4.6,1.9,pz],[4.2,1.9,pz],.85,.85,'#f7f8fb',0,26);L.ong([4.2,1.9,pz],[6.1,1.6,pz],.85,.12,'#f7f8fb',0,26);L.ong([-4.6,1.9,pz],[-7.4,2.5,pz],.85,.15,'#f7f8fb',0,26);L.hop(-4.6,1.62,pz-.87,4.6,1.74,pz-.80,'#1f56a8');for(let x=-4;x<4;x+=.42)L.hop(x,2.05,pz-.86,x+.2,2.3,pz-.80,'#3a4a6a');L.mat([[-7.2,2.7,pz],[-6.0,2.7,pz],[-6.9,5.2,pz],[-7.9,5.2,pz]],'#1f56a8');L.mat([[-1.4,1.3,pz-1],[1.4,1.3,pz-1],[-.6,1.05,pz-5.4],[-1.7,1.05,pz-5.4]],'#dfe4ec');L.ong([-.2,.75,pz-2.6],[1.1,.75,pz-2.6],.38,.34,'#c8ced8',0,18);for(const x of[3.4,-.6])L.ong([x,.2,pz-.3],[x,1.2,pz-.3],.06,.06,'#6a7284',0,8);for(const x of[3.4,-.6])L.ong([x,-.2,pz-.45],[x,-.2,pz-.15],.28,.28,'#2a2c38',0,16);
  // bảng giờ bay
  L.hop(-2.15,2.55,3.95,1.15,3.95,4.08,'#1a2236');bien(L,-2.08,2.6,3.94,1.08,3.9,uv(0,0,1400,620));for(const x of[-1.7,.7])L.hop(x-.03,3.9,4.0,x+.03,4.1,4.04,'#5a6478');L.hop(1.65,3.0,3.4,3.35,3.4,3.46,'#c9a020');bien(L,1.66,3.02,3.39,3.34,3.38,uv(0,640,900,200));
  // ghế chờ
  for(const[x,z]of[[-2.6,4.7],[1.1,4.7],[1.7,2.6]]){L.hop(x-.1,.30,z+.1,x+2.0,.35,z+.16,'#7a8496');for(let i=0;i<4;i++){const X=x+i*.49;L.hop(X,.36,z-.18,X+.42,.42,z+.26,'#3f7fc0',0);L.hop(X,.42,z+.22,X+.42,.86,z+.28,'#3f7fc0',0);}for(const a of[.1,1.75]){L.hop(x+a,0,z+.08,x+a+.05,.3,z+.18,'#7a8496');}L.b.push([[x,.3,z-.18],[x+1.95,.42,z+.28]]);}
  // quầy, cột dây
  L.hop(-4.4,0,2.9,-2.5,1.0,3.5,'#2f63ac',0,{b:1});L.hop(-4.45,1.0,2.82,-2.42,1.06,3.55,'#e8edf4');bien(L,-4.3,.3,2.89,-2.7,.8,uv(0,860,600,200),0);for(const x of[-2.2,-1.35])L.tien(x,0,2.35,[[.15,0],[.15,.03],[.025,.05],[.025,.88],[.04,.9],[.0,.93]],'#c8a24a',0,{n:16});L.vai(-2.2,-1.35,.70,.80,2.35,.01,1,'#b5322c');vali(L,.28,2.72,'#e08a2c',.95);vali(L,3.0,3.3,'#3f8f8a',.8);chauCay(L,3.9,4.9,1.7);chauCay(L,-3.6,5.2,1.6);}};

KHO.may_bay={ten:'Trong máy bay',kenh:'duhoc',buoi:['nhaSang'],den:[0,2.2,1.6],sang:1.4,troi:1,loc:'chieu',nui:0,thu:['nam',0,3.6,0],cam:{y:1.42,z:-.6,f:1180,hor:930},cs:0,quang:[[-1.72,1.35,2.2,1.0,'255,180,150',.35],[1.72,1.35,2.2,1.0,'255,180,150',.35]],
 anh(g){o_(g,0,0,400,300,'#17305c');cu(g,'✈',110,150,150,'#ffd76a');cu(g,'TPE',280,120,70);cu(g,'2h 35',280,210,52,'#9fe0ff');o_(g,420,0,400,300,'#0f1c30');cu(g,'EXIT',620,150,130,'#7dff9a');},
 dung(L){const z0=-1.2,z1=8;L.hop(-1.8,-.05,z0,1.8,0,z1,'#5a6a94',4);L.hop(-.30,.0,z0,.30,.012,z1,'#7a8ab8');
  for(const g of[-1,1]){const P=[[1.72,0],[1.86,.7],[1.88,1.2]],Q=[[1.86,1.66],[1.66,2.1],[1.2,2.38],[0,2.48]];const day=(A)=>{for(let i=0;i<A.length-1;i++)L.mat([[g*A[i][0],A[i][1],z0],[g*A[i][0],A[i][1],z1],[g*A[i+1][0],A[i+1][1],z1],[g*A[i+1][0],A[i+1][1],z0]],'#e9edf4',0);};day(P);day(Q);for(let z=z0;z<z1;z+=.92){L.mat([[g*1.88,1.2,z],[g*1.88,1.2,z+.58],[g*1.86,1.66,z+.58],[g*1.86,1.66,z]],'#e9edf4');L.hop(Math.min(g*1.80,g*1.88),1.18,z+.56,Math.max(g*1.80,g*1.88),1.68,z+.60,'#cfd6e2');L.hop(Math.min(g*1.80,g*1.88),1.18,z+.90,Math.max(g*1.80,g*1.88),1.68,z+.94,'#cfd6e2');L.mat([[g*2.6,.6,z+.4],[g*2.6,.6,z+1.2],[g*2.6,2.2,z+1.2],[g*2.6,2.2,z+.4]],'#ffb9a0',6);}
   // hộc hành lý
   for(let z=z0;z<z1;z+=1.3){L.mat([[g*1.70,1.80,z+.02],[g*1.70,1.80,z+1.28],[g*.92,1.86,z+1.28],[g*.92,1.86,z+.02]],'#c9d2e0');L.mat([[g*.92,1.86,z+.02],[g*.92,1.86,z+1.28],[g*1.05,2.26,z+1.28],[g*1.05,2.26,z+.02]],'#f4f6fa');L.hop(Math.min(g*.9,g*.94),1.90,z+.55,Math.max(g*.9,g*.94),1.93,z+.75,'#9aa4b8');}L.hop(Math.min(g*.86,g*.92),1.835,z0,Math.max(g*.86,g*.92),1.86,z1,'#fff2c8',6);
   // ghế: thấy lưng ghế
   for(let r=0;r<6;r++){const z=.55+r*1.12;if(r===0&&0)continue;for(let i=0;i<3;i++){const x=g*(.55+i*.43),c=r%2?'#3f5fa8':'#38549a';L.mem(x,.42,z+.28,.19,.09,.24,c,0,.45);L.mem(x,.86,z+.02,.19,.42,.07,c,0,.4);L.mem(x,1.20,z-.0,.13,.10,.05,'#f2f0ea',0,.5);L.hop(x-.13,.82,z-.065,x+.13,1.04,z-.06,'#20283c');if(r<4)bien(L,x-.12,.83,z-.067,x+.12,1.03,uv(0,0,400,300));L.hop(x-.13,.56,z-.075,x+.13,.60,z-.055,'#cfd6e2');L.hop(x+.195,.30,z+.05,x+.225,.62,z+.5,'#6a7284');}L.b.push([[Math.min(g*.36,g*1.62),.3,z-.05],[Math.max(g*.36,g*1.62),1.25,z+.08]]);}}
  L.hop(-1.9,0,7.6,1.9,2.5,7.7,'#dfe4ee');L.hop(-.42,0,7.55,.42,1.95,7.6,'#4a68a8',4);L.hop(-.35,2.06,7.5,.35,2.30,7.56,'#20283c');bien(L,-.33,2.08,7.49,.33,2.28,uv(420,0,400,300));for(let z=.4;z<7;z+=1.6)L.hop(-.16,2.455,z,.16,2.475,z+1.0,'#fffaf0',6);}};

KHO.pho_dem={ten:'Phố đêm Đài Loan',kenh:'duhoc',buoi:['dem'],ngoaiTroi:1,troi:1,nui:0,may:0,den:[-.9,2.0,3.3],sang:2.6,thu:['nam_balo',.1,3.0,-.15],cam:{y:1.4,z:-1.1,hor:1010},hat:['bui'],hoi:[[-1.62,1.05,3.55,1.6]],theo:{dem:{suong:.35,amb:[.30,.26,.52],mauSuong:[.34,.22,.50],MS:[1,.90,.80],MB:[.68,.58,.95],RIM:[1,.45,.75]}},
 quang:[[-1.75,2.0,3.4,1.3,'255,180,90'],[1.9,2.6,3.6,1.3,'255,80,150'],[-1.9,3.6,5.6,1.4,'90,220,255'],[1.8,1.6,5.4,1.2,'255,190,100'],[0,2.2,9,2.4,'255,130,170',.35]],
 anh(g){[['珍珠奶茶','#ff5a8a'],['臭豆腐','#ffb13d'],['手機維修','#5ff0ff'],['藥局','#7dff9a'],['火鍋','#ff5a4a'],['卡拉OK','#c98aff'],['牛排','#ffd35a'],['旅館','#5fb8ff']].forEach(([s,c],i)=>{const x=i*250;o_(g,x,0,240,1000,'#1a1238');g.lineWidth=16;g.strokeStyle=c;g.strokeRect(x+14,14,212,972);[...s].forEach((k,j,a)=>cu(g,k,x+120,500+(j-(a.length-1)/2)*200,170,c,FTQ));});
  [['夜市 NIGHT MARKET','#d8362c','#ffe08a'],['鹽酥雞  50元','#f0a020','#4a1a10'],['便利商店 24H','#1f9a6a','#ffffff'],['麵線  肉圓','#b5322c','#fff2d0'],['水果 FRESH','#4c9a3a','#fff6a0'],['文具書店','#2f6fb8','#ffffff']].forEach(([s,a,b],i)=>{const x=(i%2)*1000,y=1020+(i/2|0)*220;o_(g,x,y,990,210,a);cu(g,s,x+495,y+108,110,b,`${FTQ}`);});},
 dung(L){datNen(L,'#5a5470',9,-1.6,26,13);const R=sr(7);for(const g of[-1,1]){let z=2.6,i=0;const X=2.35;L.hop(Math.min(g*1.75,g*9),0,-1.6,Math.max(g*1.75,g*9),.08,26,'#8a7f94',.3);while(z<22){const d=1.9+R()*.9,h=5.5+R()*3.5,c=['#8a7a8e','#a08a80','#6f7a94','#947a6a'][(R()*4)|0],x0=Math.min(g*X,g*7),x1=Math.max(g*X,g*7);L.hop(x0,0,z,x1,h,z+d,c,.5);const F=g*X-g*.01;const f=(z0,y0,z1,y1,col,m)=>L.mat(g<0?[[F,y0,z1],[F,y0,z0],[F,y1,z0],[F,y1,z1]].map(p=>[p[0]+.02,p[1],p[2]]):[[F,y0,z0],[F,y0,z1],[F,y1,z1],[F,y1,z0]].map(p=>[p[0]-.02,p[1],p[2]]),col,m);
    // cửa hàng tầng 1 sáng đèn
    f(z+.12,.1,z+d-.12,1.95,['#ffdf9a','#ffe9c0','#d8f4ff','#ffd0b0'][i%4],6);for(let k=0;k<4;k++)f(z+.2+k*.42,.15,z+.5+k*.42,.7+.5*R(),['#c25040','#e0a63c','#4c8a9a','#8a5a30'][k],0);const s=(i+(g>0?3:0))%6,U=uv((s%2)*1000,1020+(s/2|0)*220,990,210),Y=2.05;const S=(z0,y0,z1,y1,dx,r)=>{const x=g*(X-dx);bienP(L,g<0?[[x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0]]:[[x,y0,z1],[x,y0,z0],[x,y1,z0],[x,y1,z1]].reverse().reverse(),r);};L.hop(Math.min(g*X,g*(X-.55)),Y-.06,z+.05,Math.max(g*X,g*(X-.55)),Y,z+d-.05,'#4a3a4e');S(z+.1,Y,z+d-.1,Y+.5,.56,U);L.hop(Math.min(g*(X-.02),g*(X-.55)),Y,z+.08,Math.max(g*(X-.02),g*(X-.55)),Y+.5,z+d-.08,'#2a2038');
    for(let q=0;q<3;q++)for(let k=0;k<3;k++){const zz=z+.25+k*(d-.3)/3,l=R()<.6;f(zz,2.95+q*1.0,zz+.42,3.55+q*1.0,l?['#ffcf78','#ffe6b0','#9fdcff'][(R()*3)|0]:'#2f3352',l?6:0);if(R()<.4)L.hop(Math.min(g*X,g*(X-.22)),2.72+q,zz+.05,Math.max(g*X,g*(X-.22)),2.92+q,zz+.4,'#d9d6dc');}
    // biển dọc chìa ra đường, quay mặt về máy
    const v=(i*3+(g>0?4:0))%8,a=g*(X-.08),b=g*(X-.62),yy=2.75+R()*.7;L.hop(Math.min(a,b),yy,z+.42,Math.max(a,b),yy+2.0,z+.52,'#1a1238');bien(L,Math.min(a,b),yy,z+.41,Math.max(a,b),yy+2.0,uv(v*250,0,240,1000));z+=d+.05;i++;}}
  for(let z=3.2;z<16;z+=2.4){L.ong([-2.3,3.0,z],[2.3,3.05,z],.008,.008,'#3a3048',0,4);for(let k=-3;k<=3;k++)denLong(L,k*.6,2.78-.05*(3-Math.abs(k)),z,.55,0,k%2?'#ff5a3a':'#ffb13d');}
  // xe đẩy đồ ăn
  const cart=(x,z,c,k)=>{L.hop(x-.55,.28,z-.3,x+.55,.82,z+.3,c,3,{b:1});L.hop(x-.6,.82,z-.36,x+.6,.87,z+.36,'#d9dde4');for(const a of[-.4,.4])L.ong([x+a,.16,z-.33],[x+a,.16,z-.27],.16,.16,'#2a2830',0,16);for(const a of[-.55,.55])L.ong([x+a,.85,z],[x+a,1.75,z],.018,.018,'#c8a24a',0,6);for(let i=0;i<8;i++)L.mat([[x-.72+i*.18,1.66,z-.52],[x-.54+i*.18,1.66,z-.52],[x-.54+i*.18,1.95,z],[x-.72+i*.18,1.95,z]],i%2?'#fff6e0':'#d8362c');bien(L,x-.5,.36,z-.31,x+.5,.74,uv((k%2)*1000,1020+(k/2|0)*220,990,210),0);voi(L,x-.25,.87,z,.16,'#c9ccd6',{h:.18});for(let i=0;i<6;i++)L.mem(x+.1+(i%3)*.13,.90,z-.12+(i/3|0)*.16,.05,.04,.05,['#e0a040','#c8702c'][i%2],0,1);L.mem(x,1.62,z-.1,.06,.06,.06,'#fff3c0',6,1);};cart(-1.55,3.6,'#a84a34',1);cart(1.65,5.6,'#3f7a5a',3);
  xeMay(L,1.45,2.85,'#e8c23a',.95,-1);xeMay(L,1.55,3.55,'#5fa8c0',.95,-1);xeMay(L,-1.5,5.9,'#d8607a',.95,1);for(let z=0;z<20;z+=1.6)L.hop(-.05,.002,z,.05,.006,z+.8,'#e8e2d0');}};

KHO.cua_hang={ten:'Cửa hàng tiện lợi',kenh:'duhoc',buoi:['nhaSang'],den:[.2,2.95,2.0],sang:1.7,thu:['nam_lam',-.75,3.5,-.4],cam:{y:1.38},hoi:[[1.75,1.08,3.1,1.4]],
 anh(g){o_(g,0,0,1500,200,'#1f9a6a');o_(g,0,150,1500,30,'#ff8a2c');cu(g,'便利商店  24 HOURS',750,82,110,'#fff',`${FTQ}`);const R=sr(9),C=['#e2453a','#f0a030','#3f8fd0','#4caf6a','#8a5ac0','#f2d23a','#e87aa0','#2f6f8a'];for(let r=0;r<4;r++)for(let i=0;i<14;i++){const x=i*106,y=220+r*170,c=C[(R()*8)|0];o_(g,x+4,y+14,98,152,c);o_(g,x+14,y+58,78,54,'#fff');cu(g,['茶','麵','糖','奶','飯','米','蝦','魚'][(R()*8)|0],x+53,y+86,46,c,FTQ);o_(g,x+4,y+14,98,22,'rgba(255,255,255,.25)');}
  for(let i=0;i<14;i++){const x=i*106;o_(g,x,920,104,300,'#dff4ff');const c=C[(i*5)%8];g.fillStyle=c;g.beginPath();g.roundRect(x+22,980,60,230,18);g.fill();o_(g,x+36,945,32,40,'#fff');o_(g,x+22,1060,60,70,'#fff');}
  o_(g,0,1240,700,300,'#d8362c');cu(g,'第2件 6折',350,1390,130,'#ffe08a',FTQ);o_(g,720,1240,700,300,'#fff');cu(g,'關東煮 10元',1070,1390,110,'#b5322c',FTQ);},
 dung(L){phongHop(L,{x:2.9,z:5,h:3.0,t:'#f2f5f4',s:'#e4e8ea',sm:.3,tr_:'#f6f8f8'});L.hop(-2.9,2.45,4.55,2.9,2.95,4.62,'#1f9a6a');bien(L,-2.0,2.47,4.54,1.9,2.93,uv(0,0,1500,200));
  // tủ mát sáng
  L.hop(-2.7,.0,4.3,1.05,2.35,5,'#dfe6ea');L.hop(-2.65,.12,4.29,1.0,2.28,4.3,'#eafaff',6);for(let r=0;r<4;r++){bien(L,-2.62,.18+r*.52,4.275,.97,.66+r*.52,uv(0,920,1480,300));L.hop(-2.65,.13+r*.52,4.25,1.0,.17+r*.52,4.29,'#c8d2d8');}for(let i=0;i<=4;i++){const x=-2.7+i*.93;L.hop(x,.05,4.2,x+.05,2.32,4.28,'#9aa8b0');}
  // kệ giữa: hai dãy
  const ke=(x0,x1,z)=>{L.hop(x0,0,z,x1,.1,z+.5,'#8a98a4');L.hop(x0,.1,z+.22,x1,1.32,z+.28,'#dfe5e8',0,{b:1});for(let r=0;r<3;r++){L.hop(x0,.1+r*.42,z-.02,x1,.13+r*.42,z+.5,'#f4f6f6');const n=Math.round((x1-x0)/.17);for(let i=0;i<n;i++){const k=(i+r*5)%14,q=(r+1)%4,a=x0+i*(x1-x0)/n;L.hop(a+.01,.13+r*.42,z+.03,a+(x1-x0)/n-.01,.45+r*.42,z+.2,'#c8b8a0',0,{u:uv(k*106+4,234+q*170,98,152)});}}};ke(-2.6,-1.15,2.55);ke(-.35,.95,3.35);
  // quầy
  L.hop(1.25,0,2.75,2.85,.85,3.35,'#1f9a6a',0,{b:1});L.hop(1.2,.85,2.68,2.9,.90,3.4,'#f4f6f6');L.hop(1.25,.55,2.74,2.85,.65,2.75,'#ff8a2c');L.hop(1.55,.90,2.95,1.98,1.02,3.25,'#aeb6c0');for(let i=0;i<6;i++)L.mem(1.62+(i%3)*.14,1.03,3.02+(i/3|0)*.14,.05,.035,.05,['#e8c890','#c8803c','#f4ead8'][i%3],0,.9);bien(L,1.4,.12,2.735,2.4,.5,uv(720,1240,700,300),0);L.hop(2.25,.9,3.0,2.62,1.22,3.05,'#2a3040');L.hop(2.28,.93,2.995,2.59,1.19,3.0,'#7fd0ff',6);
  L.hop(1.25,1.0,4.6,2.85,2.3,5,'#dfe6ea');for(let r=0;r<3;r++){L.hop(1.25,1.02+r*.42,4.4,2.85,1.05+r*.42,4.6,'#f4f6f6');for(let i=0;i<9;i++)L.hop(1.28+i*.172,1.05+r*.42,4.42,1.42+i*.172,1.34+r*.42,4.58,'#c8b8a0',0,{u:uv(((i*3+r)%14)*106+4,234+r*170,98,152)});}
  for(const x of[-1.5,.9])for(const z of[1.2,3.0])L.hop(x-.6,2.96,z,x+.6,3.0,z+.22,'#ffffff',6);L.hop(2.0,0,2.2,2.4,.42,2.5,'#3f7fc0');}};

KHO.ga_tau={ten:'Ga tàu điện',kenh:'duhoc',buoi:['nhaSang'],den:[0,3.2,1.6],sang:1.8,thu:['nam_balo',-.45,3.0,.35],cam:{y:1.4},
 anh(g){o_(g,0,0,1500,300,'#1c2a48');o_(g,0,250,1500,50,'#d8362c');cu(g,'台北車站',400,125,160,'#fff',FTQ);cu(g,'Taipei Main Station',1110,130,64,'#cfe0ff','T',700);o_(g,0,320,700,240,'#0c1424');cu(g,'往 淡水  2 分',350,440,96,'#ffb13d',FTQ);
  o_(g,720,320,500,700,'#fff');o_(g,720,320,500,130,'#d8362c');cu(g,'MRT',970,388,90);g.lineWidth=16;[['#d8362c',560,900],['#2f6fb8',640,860],['#1f9a6a',760,940],['#e8a02c',850,780]].forEach(([c,y,x],i)=>{g.strokeStyle=c;g.beginPath();g.moveTo(760,y);g.lineTo(x,y);g.lineTo(x+120,y+(i%2?120:-60));g.lineTo(1180,y+(i%2?120:-60));g.stroke();for(let k=0;k<4;k++){g.fillStyle='#fff';g.beginPath();g.arc(780+k*34*(1+i*.2),y,13,0,7);g.fill();g.lineWidth=5;g.stroke();g.lineWidth=16;}});
  o_(g,0,580,600,440,'#ffd0dc');cu(g,'遊學台灣',300,720,120,'#b02a5a',FTQ);cu(g,'STUDY IN TAIWAN',300,860,54,'#7a2a4a');},
 dung(L){const x=4,h=3.4;L.hop(-x,-.1,-1.6,x,0,4.1,'#c8ccd6',.3);L.hop(-x,h,-1.6,x,h+.1,7,'#7a8498');for(let i=-3;i<=3;i++)L.hop(i*1.15-.03,h-.12,-1.6,i*1.15+.03,h,7,'#5a6478');for(const z of[.8,2.6])L.hop(-3.6,h-.16,z,3.6,h-.12,z+.14,'#ffffff',6);
  L.hop(-x,.002,3.55,x,.012,3.85,'#ffd035');for(let i=-40;i<40;i++)L.mem(i*.1,.014,3.7,.03,.012,.03,'#e0a820',0,1);
  // tàu
  const z=4.35;L.hop(-x,.0,z,x,.35,z+.1,'#8a93a4');L.hop(-x,.35,z,x,2.65,z+.08,'#eef1f5');L.hop(-x,1.02,z-.01,x,1.14,z,'#2f6fb8');L.hop(-x,2.35,z-.01,x,2.45,z,'#2f6fb8');L.mat([[-x,2.65,z],[x,2.65,z],[x,2.95,z+.5],[-x,2.95,z+.5]],'#cfd6e0');for(let i=-3;i<=3;i++){const a=i*1.3;if(i%2){L.hop(a-.45,1.22,z-.02,a+.45,2.2,z-.01,'#fff2cc',6);L.hop(a-.48,1.18,z-.015,a+.48,1.22,z,'#5a6478');for(const q of[-.22,.12]){L.tien(a+q,1.22,z-.03,[[.10,0],[.11,.2],[.04,.27]],['#3f6fb0','#8a5a6a'][q>0?1:0],0,{n:10});L.mem(a+q,1.60,z-.03,.085,.10,.02,'#4a3a40',0,1);}}else{L.hop(a-.44,.10,z-.03,a+.44,2.3,z-.01,'#d8dee8');for(const g of[-.21,.21])L.hop(a+g-.17,1.05,z-.045,a+g+.17,2.05,z-.03,'#fff2cc',6);L.hop(a-.006,.1,z-.045,a+.006,2.3,z-.03,'#4a5468');}}
  for(const X of[-3.3,1.9]){L.hop(X-.24,0,2.35,X+.24,h,2.83,'#b8bfcc',0,{b:1});}L.hop(-1.65,2.55,2.5,1.6,3.05,2.6,'#1c2a48');bien(L,-1.63,2.57,2.49,1.58,3.03,uv(0,0,1500,300));for(const a of[-1.3,1.25])L.hop(a-.02,3.05,2.53,a+.02,h,2.57,'#5a6478');L.hop(1.95,2.2,1.9,3.2,2.6,2.0,'#0c1424');bien(L,1.96,2.21,1.89,3.19,2.59,uv(0,320,700,240));
  bien(L,1.70,1.0,2.34,2.10,1.7,uv(720,320,500,700),0);L.hop(1.0,.36,2.75,2.6-.95,.42,3.1,'#a8713f',3,{b:1});L.hop(-2.6,.36,2.9,-1.35,.42,3.25,'#a8713f',3,{b:1});for(const a of[-2.5,-1.5])L.hop(a,0,2.95,a+.05,.36,3.2,'#5a6478');for(const a of[1.05,1.55])L.hop(a,0,2.8,a+.05,.36,3.05,'#5a6478');L.hop(2.55,.0,3.0,3.15,1.8,3.4,'#e86a4a',0,{b:1});L.hop(2.6,.65,2.99,3.1,1.7,3.0,'#fff6dc',6);for(let r=0;r<3;r++)for(let i=0;i<5;i++)voi(L,2.66+i*.095,.72+r*.32,2.97,.032,['#4caf6a','#e2453a','#3f8fd0','#f0a030'][(i+r)%4],{h:.18,n:10});}};

KHO.lop_hoc={ten:'Lớp học',kenh:'duhoc',buoi:['nhaSang'],ghe:[[-1.75,2.68],[-.45,2.68],[1.85,2.68],[-1.65,1.33],[1.55,1.33]],   /* chairs at the desks (x, z), facing the board: a class crowd sits here */
 den:[.6,2.95,2.4],sang:1.0,troi:1,loc:'sang',nui:0,thu:['nam',.75,4.05,.25],cs:1.4,cw:[-2.9,1.7,3],hat:['bui'],
 anh(g){o_(g,0,0,1500,560,'#1e4d3b');if(typeof KB_!=='undefined'&&KB_&&KB_.khoi){/* a Vietnamese village class (blocky world): crisp Vietnamese chalk matching the story */const tb=(KB_.ten||'KIỂM TRA BÀI CŨ').toUpperCase().slice(0,22);g.strokeStyle='#c99352';g.lineWidth=18;g.strokeRect(9,9,1482,542);cu(g,tb,750,150,104,'#ffffff','T',900);cu(g,'KIỂM TRA BÀI CŨ · TOÁN',750,288,64,'#ffe680','T',800);cu(g,'2 + 3 = 5',230,458,82,'#ffb8a8','T',800);g.strokeStyle='#ffffff';g.lineWidth=7;g.strokeRect(980,388,440,126);cu(g,'CHĂM NGOAN',1200,454,62,'#ffffff','T',800);}else{cu(g,'你好！我是越南學生',750,170,130,'#f6f3e4',FTQ);cu(g,'Xin chào! Tôi là sinh viên Việt Nam',750,320,62,'#ffe08a','T',700);cu(g,'第一課',180,480,80,'#ffb0a0',FTQ);g.strokeStyle='#f6f3e4';g.lineWidth=6;g.strokeRect(1000,400,420,120);cu(g,'加油！',1210,465,86,'#f6f3e4',FTQ);}
  g.fillStyle='#fff';g.beginPath();g.arc(200,800,190,0,7);g.fill();g.lineWidth=22;g.strokeStyle='#3a4256';g.stroke();for(let i=0;i<12;i++){const a=i*.5236;o_(g,200+Math.cos(a)*150-6,800+Math.sin(a)*150-6,12,12,'#3a4256');}g.lineWidth=14;g.beginPath();g.moveTo(200,800);g.lineTo(200,690);g.moveTo(200,800);g.lineTo(290,840);g.stroke();o_(g,420,600,600,420,'#e8dcc0');for(let i=0;i<8;i++){o_(g,440+(i%4)*142,620+(i/4|0)*200,124,180,['#fff','#ffe4e0','#e4f0ff','#f0ffe0'][i%4]);for(let k=0;k<4;k++)o_(g,455+(i%4)*142,650+(i/4|0)*200+k*30,90,8,'#9a94b0');}},
 dung(L){const Z=5;phongHop(L,{x:2.9,z:Z,t:'#f0e8d4',s:'#c99a64',sm:2});L.hop(-2.9,0,Z-.02,2.9,.95,Z,'#9fc4b4',1);
  L.hop(-1.75,1.05,Z-.05,1.75,2.45,Z,'#9a6a3c',3);bien(L,-1.70,1.10,Z-.055,1.70,2.40,uv(0,0,1500,560),0);L.hop(-1.75,1.0,Z-.12,1.75,1.04,Z,'#9a6a3c',3);for(const[x,c]of[[-.6,'#fff'],[-.4,'#ffb0a0'],[.5,'#ffe08a']])L.hop(x,1.04,Z-.10,x+.1,1.06,Z-.08,c);bien(L,1.95,1.95,Z-.03,2.55,2.6,uv(0,600,400,400),0);bien(L,1.88,1.05,Z-.03,2.8,1.75,uv(420,600,600,420),0);L.hop(-2.65,1.1,Z-.03,-1.95,2.2,Z,'#d9b88a');bien(L,-2.62,1.13,Z-.035,-1.98,2.17,uv(420,600,300,420),0);
  // cửa sổ bên trái hắt nắng
  for(let i=0;i<3;i++){const z=.8+i*1.35;L.hop(-2.92,.95,z,-2.88,2.4,z+1.05,'#dff2ff',6);for(const a of[0,.52,1.02])L.hop(-2.9,.95,z+a,-2.84,2.4,z+a+.04,'#ffffff');L.hop(-2.9,1.65,z,-2.84,1.69,z+1.05,'#ffffff');L.mat([[-2.0+i*.12,.006,z-.2],[-1.0+i*.12,.006,z-.75],[-.95+i*.12,.006,z+.05],[-1.95+i*.12,.006,z+.6]],'#f7cf8c',6);}
  L.hop(-2.9,0,4.15,2.9,.12,Z,'#b0824e',3);L.hop(-1.35,.12,4.3,-.35,.86,4.75,'#a8713f',3,{b:1});L.hop(-1.42,.86,4.25,-.28,.90,4.8,'#c98c50',3);L.hop(-1.2,.90,4.4,-.9,.98,4.62,'#3f6fb0');chauCay(L,2.45,4.45,1.2);
  const bg=(x,z,c)=>{ban(L,x,z,.78,.46,.58,'#e0b070');ghe(L,x,z-.42,{tua:-1,c:'#4f9a8a',m:0,h:.35,w:.38});L.hop(x-.22,.58,z-.12,x+.02,.60,z+.1,c);L.hop(x+.1,.585,z-.08,x+.12,.595,z+.1,'#f0c23a');};bg(-1.75,3.1,'#e2453a');bg(-.45,3.1,'#ffffff');bg(1.85,3.1,'#3f8fd0');bg(-1.65,1.75,'#4caf6a');bg(1.55,1.75,'#f0a030');
  for(const x of[-1.4,1.3])for(const z of[1.4,3.2]){L.hop(x-.6,2.98,z,x+.6,3.02,z+.12,'#ffffff',6);}L.tien(0,2.62,2.5,[[.03,0],[.09,.03],[.09,.12],[.02,.14],[.02,.48]],'#e8ecf0',0,{n:14});for(let i=0;i<4;i++){const a=i*1.571+.4;L.mat([[Math.cos(a-.12)*.1,2.68,2.5+Math.sin(a-.12)*.1],[Math.cos(a-.10)*.85,2.67,2.5+Math.sin(a-.10)*.85],[Math.cos(a+.10)*.85,2.70,2.5+Math.sin(a+.10)*.85],[Math.cos(a+.12)*.1,2.70,2.5+Math.sin(a+.12)*.1]],'#e8ecf0');}}};

KHO.cong_truong={ten:'Cổng trường đại học',kenh:'duhoc',buoi:['sang','chieu','dem'],ngoaiTroi:1,troi:1,thu:['nam_balo',-.3,2.8,-.2],cam:{y:1.38,hor:990},hat:{chieu:['canh'],sang:['canh']},den:[0,2.6,3.4],sang:{dem:2.2},quang:{dem:[[-1.75,2.35,3.55,1,'255,210,130'],[1.75,2.35,3.55,1,'255,210,130']]},
 anh(g){o_(g,0,0,1500,260,'#7a2f2a');cu(g,'國立台灣海洋大學'.replace('台灣海洋','寶島'),750,135,180,'#ffd76a',FTQ);o_(g,0,280,300,900,'#f4efe2');[...'自強不息'].forEach((k,i)=>cu(g,k,150,400+i*210,170,'#7a2f2a',FTQ));},
 dung(L,b){const T=b==='dem';datNen(L,'#7aa85a',10,-1.6,24);L.hop(-1.35,0,-1.6,1.35,.02,14,'#d8c8b4',.3);for(const g of[-1,1])L.hop(g*1.4-.06,0,-1.6,g*1.4+.06,.08,14,'#b0aca4',12);
  // cổng
  for(const g of[-1,1]){L.hop(g*1.75-.28,0,3.6,g*1.75+.28,2.35,4.1,'#b5563f',.5,{b:1});L.hop(g*1.75-.34,2.35,3.54,g*1.75+.34,2.45,4.16,'#efe6d4');L.hop(g*1.75-.34,0,3.54,g*1.75+.34,.16,4.16,'#cfc6b6',12);bien(L,g*1.75-.15,.55,3.59,g*1.75+.15,1.75,uv(0,280,300,900),0);L.mem(g*1.75,2.6,3.85,.15,.15,.15,T?'#fff0c0':'#fdf6e4',T?6:0,1);tuongRao(L,g<0?-7:2.05,g<0?-2.05:7,3.75,.9,'#d9b89a');bui(L,g*2.6,3.35,.38);bui(L,g*3.5,3.4,.42,g>0?'dao':'la');}
  L.hop(-1.55,2.62,3.72,1.55,3.10,3.95,'#7a2f2a');bien(L,-1.52,2.64,3.71,1.52,3.08,uv(0,0,1500,260),T);for(const g of[-1,1])L.hop(g*1.5-.05,2.4,3.78,g*1.5+.05,2.65,3.9,'#efe6d4');
  // toà nhà chính
  const z=12.5;const khoi=(x0,x1,h,n,m)=>{L.hop(x0,0,z,x1,h,z+3,'#c0654a',.5);for(let r=0;r<m;r++)for(let i=0;i<n;i++){const w=(x1-x0)/n,X=x0+w*(i+.5),l=T&&((i*7+r*3)%3>0);L.hop(X-w*.30,.65+r*1.05,z-.05,X+w*.30,1.35+r*1.05,z,l?'#ffcf78':'#8fc0dc',l?6:0);L.hop(X-w*.36,.55+r*1.05,z-.09,X+w*.36,.62+r*1.05,z,'#efe6d4');}L.hop(x0-.1,h,z-.15,x1+.1,h+.15,z+3,'#efe6d4');};khoi(-6.5,-1.3,3.9,7,3);khoi(1.3,6.5,3.9,7,3);L.hop(-1.3,0,z-.6,1.3,5.2,z+3,'#cc7354',.5);L.hop(-1.4,5.2,z-.7,1.4,5.35,z+3,'#efe6d4');L.mai([-1.5,5.35,z-.8],[1.5,5.35,z-.8],[.3,6.5,z+1],[-.3,6.5,z+1],'#8a4a3a',10);for(const x of[-.95,-.35,.35,.95])L.ong([x,.3,z-.95],[x,3.0,z-.95],.11,.10,'#f7f1e4',0,14);L.hop(-1.35,3.0,z-1.15,1.35,3.25,z-.5,'#efe6d4');for(let i=0;i<3;i++)L.hop(-1.5-i*.1,0,z-1.3-i*.22,1.5+i*.1,.3-i*.1,z-.6,'#cfc6b6',12);L.hop(-.5,.3,z-.62,.5,2.3,z-.6,T?'#ffcf78':'#6a4a3a',T?6:3);L.mem(0,4.2,z-.62,.45,.45,.03,'#fffdf4',0,1);L.hop(-.02,4.2,z-.68,.02,4.52,z-.65,'#2a2636');L.hop(0,4.18,z-.68,.24,4.22,z-.65,'#2a2636');
  for(let i=0;i<4;i++)for(const g of[-1,1])cayCau(L,g*(2.0+i*.12),5.4+i*1.9,3.2,i*2+(g>0?1:0),1.35);cayTan(L,-4.6,6.5,{h:2.6,r:1.4});cayTan(L,4.7,7,{h:2.8,r:1.5,la:'dao'});cayTan(L,-6.5,9.5,{h:3,r:1.5});cayTan(L,6.9,10,{h:3,r:1.5});
  thamCo(L,-9,-1.5,-.8,12,5200,{hoa:.03});thamCo(L,1.5,9,-.8,12,5200,{hoa:.03});}};

KHO.xuong={ten:'Xưởng làm việc',kenh:'duhoc',buoi:['nhaSang'],den:[-.3,3.4,2.0],sang:2.2,troi:1,loc:'sang',nui:0,thu:['nam_lam',.95,3.75,.3],cam:{y:1.42,hor:950},cs:.8,cw:[0,3,5.6],hat:['bui'],quang:[[-1.9,3.5,2.6,1.2,'255,240,200',.35],[1.6,3.5,2.6,1.2,'255,240,200',.35]],
 anh(g){o_(g,0,0,1200,220,'#1f8a5a');cu(g,'安全第一  SAFETY FIRST',600,112,92,'#fff',FTQ);o_(g,0,240,500,500,'#ffd035');g.fillStyle='#20222e';g.beginPath();g.moveTo(250,290);g.lineTo(450,640);g.lineTo(50,640);g.fill();cu(g,'!',250,530,220,'#ffd035');cu(g,'小心',250,695,70,'#20222e',FTQ);o_(g,520,240,500,500,'#c79a62');o_(g,730,240,80,500,'#e4cf9a');cu(g,'↑↑',620,640,110,'#5a3a24');cu(g,'易碎',900,640,80,'#5a3a24',FTQ);o_(g,0,760,1200,120,'#ffd035');g.fillStyle='#20222e';for(let i=-1;i<20;i++){g.beginPath();g.moveTo(i*80,880);g.lineTo(i*80+40,880);g.lineTo(i*80+100,760);g.lineTo(i*80+60,760);g.fill();}},
 dung(L){const x=4,Z=6,h=4.1;L.hop(-x,-.1,-1.6,x,0,Z,'#a8b0b8',13);L.hop(-x,0,Z,x,2.6,Z+.1,'#c4ccd4',1);L.hop(-x,3.5,Z,x,h,Z+.1,'#c4ccd4',1);for(let i=0;i<=8;i++)L.hop(-x+i-.04,2.6,Z,-x+i+.04,3.5,Z+.08,'#7a8696');L.hop(-x-.1,0,-1.6,-x,h,Z,'#b4bec8',1);L.hop(x,0,-1.6,x+.1,h,Z,'#b4bec8',1);L.hop(-x,0,Z-.02,x,1.0,Z,'#5f8fb0',1);for(let z=.4;z<Z;z+=1.5){L.hop(-x,h-.28,z,x,h-.1,z+.12,'#4f6a8a');for(let k=-4;k<4;k++){L.ong([k+.0,h-.12,z+.06],[k+.5,h+.35,z+.06],.02,.02,'#4f6a8a',0,5);L.ong([k+.5,h+.35,z+.06],[k+1,h-.12,z+.06],.02,.02,'#4f6a8a',0,5);}}L.hop(-x,h+.4,-1.6,x,h+.5,Z,'#8a98a8');
  for(const a of[-1.9,1.6]){L.tien(a,3.45,2.6,[[.34,0],[.12,.22],[.05,.3]],'#3a7a6a',0,{n:20});L.tien(a,3.46,2.6,[[0,0],[.30,0]],'#fff8dc',6,{n:20});L.hop(a-.01,3.7,2.59,a+.01,h,2.61,'#3a4256');}
  bien(L,-1.6,1.95,Z-.03,1.5,2.5,uv(0,0,1200,220),0);bien(L,2.2,1.2,Z-.03,3.0,2.0,uv(0,240,500,500),0);
  // băng chuyền
  L.hop(-3.4,.62,3.0,.6,.70,3.55,'#3a4256',0,{b:1});L.hop(-3.4,.55,2.97,.6,.62,3.0,'#ffd035');for(let i=0;i<6;i++)L.hop(-3.3+i*.75,0,3.05,-3.24+i*.75,.6,3.5,'#5a6a80');for(const a of[-3.4,.6])L.ong([a,.63,2.98],[a,.63,3.57],.075,.075,'#7a8898',0,14);for(let i=0;i<5;i++)L.hop(-3.1+i*.78,.70,3.1,-2.68+i*.78,1.02,3.45,'#c79a62',0,{u:uv(520,240,500,500)});
  // máy
  L.hop(1.55,0,4.1,3.4,1.75,5.3,'#4f8f7a',0,{b:1});L.hop(1.6,1.75,4.2,2.5,2.2,5.1,'#3f7a68');L.hop(1.75,.75,4.08,2.55,1.4,4.1,'#22303c');L.hop(2.75,.95,4.08,3.2,1.45,4.1,'#22343c');L.hop(2.79,1.2,4.07,3.16,1.42,4.08,'#7fe0b0',6);for(let i=0;i<3;i++)L.mem(2.83+i*.14,1.06,4.07,.035,.035,.02,['#ff5a4a','#ffd035','#5fe07a'][i],6,1);L.tien(3.1,1.75,4.6,[[.04,0],[.04,.3]],'#8a94a0',0,{n:8});L.mem(3.1,2.1,4.6,.06,.08,.06,'#ff8a3a',6,1);L.ong([2.05,2.2,4.6],[2.05,h,4.6],.14,.14,'#aeb8c4',0,16);bienP(L,[[1.55,.05,4.09],[3.4,.05,4.09],[3.4,.2,4.09],[1.55,.2,4.09]],uv(0,760,1200,120),0);
  // pallet thùng
  const pl=(X,z)=>{for(let i=0;i<4;i++)L.hop(X-.5,.06,z+i*.24,X+.5,.10,z+.18+i*.24,'#b08a54',3);for(const a of[-.45,-.03,.38])L.hop(X+a,0,z,X+a+.07,.06,z+.9,'#8a6a40',3);[[-.48,0],[.02,0],[-.48,1],[.02,1],[-.2,2]].forEach(([a,r])=>L.hop(X+a,.10+r*.40,z+.05,X+a+.46,.48+r*.40,z+.8,'#c79a62',0,{u:uv(520,240,500,500),b:1}));};pl(-2.9,4.6);pl(-1.6,4.75);pl(2.7,2.2);L.mat([[-.3,.004,-1.5],[-.2,.004,-1.5],[-.2,.004,5.9],[-.3,.004,5.9]],'#ffd035');L.mat([[1.25,.004,-1.5],[1.35,.004,-1.5],[1.35,.004,5.9],[1.25,.004,5.9]],'#ffd035');}};

// KHO CẢNH CỔ TÍCH
KHO.lang_da={ten:'Làng cổ, cây đa giếng nước',kenh:'cotich',buoi:['sang','chieu','dem'],ngoaiTroi:1,troi:1,lang:1,dx:200,thu:['me',.35,2.6,.25],cam:{y:1.45,z:-1.7,hor:1000},hat:{sang:['canh'],chieu:['canh'],dem:['dom']},den:[1.6,1.3,5.6],sang:{dem:1.6},quang:{dem:[[1.7,1.0,5.9,1.2,'255,180,90']]},
 dung(L,b){const T=b!=='sang';datNen(L,'#6f9e50',10,-2,16);L.mat([[-.7,.004,-2],[.9,.004,-2],[.55,.004,6],[.05,.004,6]],'#c9a877',13);
  // cây đa: nhiều thân, rễ phụ, tán lớn
  const x=-1.75,z=4.6;for(const[a,b_,r]of[[0,0,.38],[-.32,.15,.26],[.34,.1,.27],[.12,-.2,.22]]){L.ong([x+a*1.5,0,z+b_],[x+a*.8,1.3,z+b_*.6],r*1.25,r*.85,'#7a6252',3,12);L.ong([x+a*.8,1.28,z+b_*.6],[x+a*1.7,2.9,z+b_],r*.85,r*.55,'#7a6252',3,12);}const R=sr(6);for(let i=0;i<11;i++){const a=i*.571,r=.55+R()*.5;L.ong([x+Math.cos(a)*r*1.25,0,z+Math.sin(a)*r],[x+Math.cos(a)*r*.75,2.6,z+Math.sin(a)*r*.6],.045,.025,'#8a705c',3,6);}
  for(const[a,h,r]of[[-1.2,3.4,1.25],[0,3.9,1.5],[1.25,3.45,1.2],[.5,3.1,1.0]])cayTan(L,x+a,z+.1,{h,r,la:'laDa',w:.02,k:7,n:80,s:(a*10|0)+20});for(let i=0;i<14;i++)L.ong([x-1.6+i*.24,3.0+R()*.3,z-.6-R()*.4],[x-1.6+i*.24,1.9+R()*.7,z-.6-R()*.4],.012,.005,'#8a705c',0,4);
  // miếu nhỏ dưới gốc
  L.hop(x+.62,0,3.72,x+1.22,.42,4.1,'#c9b8a0',12);L.hop(x+.68,.42,3.8,x+1.16,.86,4.1,'#d8603a',1);L.hop(x+.80,.44,3.78,x+1.04,.76,3.8,T?'#ffcf78':'#5a2a20',T?6:0);L.mai([x+.56,.84,3.66],[x+1.28,.84,3.66],[x+1.2,1.14,3.95],[x+.64,1.14,3.95],'#b9573c',10,{cong:.14});for(const a of[.86,.92,.98])L.ong([x+a,.42,3.74],[x+a,.66,3.74],.005,.004,'#d8453a',0,4);
  gieng(L,1.45,3.7,.92);chum(L,2.25,3.3,.8);L.hop(.75,.0,3.05,2.2,.05,4.5,'#b0aca4',12);
  nha3(L,{x:1.9,z:6.3,w:3.0,d:2,h:1.7,kieu:'tranh',tuong:'#d9b27c',cot:3,cao:1.15});cuaGo(L,1.6,6.3,.7,1.35,'#7a4a2c',{mo:T});cuaSo(L,2.55,.6,6.3,.5,.55,{sang:T});khomTre(L,4.2,8,4.4,14,5);khomTre(L,-4.9,8.5,4.4,14,8);cayCau(L,.15,7.8,4.0,4,1.3);cayCau(L,3.65,7.0,3.6,6,1.2);hangRao(L,2.6,5.4,4.9,.7);bui(L,-.3,5.6,.4);bui(L,2.7,2.9,.32);
  L.mat([[-9,.012,9],[-.6,.012,9],[-.6,.012,15],[-9,.012,15]],'#3f8a8a',9);thamCo(L,-8,8,-1,12,8000,{hoa:.035,tranh:(x,z)=>(Math.abs(x-.2)<.62&&z<6)||(x>.7&&x<2.3&&z>3&&z<4.6)||(x<-.6&&z>9)});}};

KHO.nha_tranh={ten:'Nhà tranh vách đất',kenh:'cotich',buoi:['chieu','sang','dem'],ngoaiTroi:1,troi:1,lang:1,dx:900,thu:['me',-.75,2.7,-.3],cam:{y:1.42,z:-1.5,hor:985},hat:{chieu:['canh'],dem:['dom']},den:[.1,1.2,3.7],sang:{dem:1.8},quang:{dem:[[.15,.9,4.2,1.3,'255,170,80']]},
 dung(L,b){const T=b!=='sang';datNen(L,'#6f9e50',10,-2,16);L.hop(-2.1,0,-2,2.1,.014,4.2,'#b8905f',13);nha3(L,{x:.1,z:4.4,w:3.5,d:2.2,h:1.62,kieu:'tranh',tuong:'#cfa36a',cot:4,cao:1.25,mauCot:'#a8864c'});L.hop(-1.8,0,3.65,2.0,.10,4.4,'#a8805a',13);cuaGo(L,.1,4.4,.75,1.35,'#a8864c',{mo:T,n:1});cuaSo(L,-1.0,.62,4.4,.55,.52,{sang:T,k:'#a8864c',n:5});cuaSo(L,1.25,.62,4.4,.55,.52,{sang:T,k:'#a8864c',n:5});
  chum(L,1.75,3.35,.95);chum(L,2.2,3.15,.7,'#8a5a3c');
  // cây rơm
  L.tien(-2.35,0,5.6,[[.75,0],[.95,.5],[.85,1.1],[.5,1.8],[.08,2.3]],'#d9b050',11,{n:30});L.ong([-2.35,2.2,5.6],[-2.35,2.75,5.6],.04,.03,'#7a5238',0,6);L.s.push([-2.35,.9,5.6,.85]);
  hangRao(L,-4.4,-1.25,2.55,.72);hangRao(L,1.35,4.4,2.55,.72);for(const x of[-1.2,1.3])L.ong([x,0,2.55],[x,1.0,2.55],.045,.04,'#8a6a38',0,8);
  L.tien(-1.35,.10,3.85,[[.30,0],[.34,.05],[.32,.05]],'#c9a45a',4,{n:26});for(let i=0;i<5;i++)L.mem(-1.45+i*.05,.17,3.8+(i%2)*.08,.05,.045,.05,'#e8902c',0,1);L.ong([1.2,.1,4.2],[1.36,1.35,4.36],.016,.014,'#a8864c',0,6);L.ong([1.2,.0,4.2],[1.16,.34,4.14],.07,.12,'#d9b050',11,10);
  khomTre(L,2.75,6.6,4.4,15,3);khomTre(L,-3.9,8.4,4.6,14,9);cayChuoi(L,2.75,4.6,1.35,3);cayCau(L,-1.75,7.3,4.0,5,1.25);cayTan(L,4.6,8.5,{h:3,r:1.5});bui(L,-2.45,3.4,.34,'dao');
  // giàn bầu
  thamCo(L,-8,8,-1,12,7000,{hoa:.03,tranh:(x,z)=>Math.abs(x)<2.0&&z<4.6});thamCo(L,-2.1,2.1,-1,3.4,420,{h:.09});}};

KHO.trong_nha_tranh={ten:'Trong nhà tranh, bếp lửa',kenh:'cotich',buoi:['nha'],den:[.95,.55,2.95],sang:2.4,troi:1,loc:'dem',nui:0,thu:['me',-.55,3.15,-.35],cam:{y:1.35},cs:.7,cw:[-1.4,1.4,4.7],toi:1,hoi:[[.95,.80,3.05,1.6]],hat:['bui'],quang:[[.95,.28,2.9,1.7,'255,140,50',.7],[-1.5,1.18,4.3,.7,'255,190,100',.6]],
 dung(L){phongHop(L,{x:2.3,z:4.8,h:2.5,t:'#b98a58',s:'#9a7048',sm:13,c:[-1.85,.95,-1.05,1.75],tran:0,chan:0});L.mai([-2.4,2.3,-1.4],[2.4,2.3,-1.4],[2.4,3.6,2.0],[-2.4,3.6,2.0],'#a8843e',11);L.mai([-2.4,2.3,5],[2.4,2.3,5],[2.4,3.6,2.0],[-2.4,3.6,2.0],'#a8843e',11);for(const x of[-2.2,-.75,.75,2.2])L.ong([x,2.32,4.75],[x,3.5,2.05],.04,.04,'#7a5a34',0,8);for(const x of[-2.2,-.75,.75,2.2])L.ong([x,0,4.7],[x,2.4,4.7],.055,.05,'#8a6a3c',0,10);L.ong([-2.3,2.3,4.65],[2.3,2.3,4.65],.05,.05,'#8a6a3c',0,8);for(let i=0;i<6;i++)L.ong([-1.8+i*.14,.95,4.82],[-1.8+i*.14,1.75,4.82],.016,.016,'#8a6a3c',0,6);
  // bếp: ba ông đầu rau, lửa, nồi đất
  for(const[a,b]of[[-.20,.05],[.20,.05],[0,.28]])L.mem(.95+a,.13,3.0+b,.075,.15,.08,'#7a5a4a',13,.7);L.tien(.95,.27,3.1,[[.12,0],[.23,.10],[.24,.22],[.17,.34],[.20,.37],[.18,.37]],'#5a3a34',0,{n:26});L.tien(.95,.60,3.1,[[.19,0],[.05,.06],[.03,.10],[0,.10]],'#6a4638',0,{n:22});for(let i=0;i<5;i++){const a=i*.9-1.8;L.ong([.95+Math.sin(a)*.42,.035,2.98-Math.cos(a)*.34],[.95+Math.sin(a)*.05,.07,3.02],.03,.026,'#6a4632',3,7);}
  for(const[a,h,w,c,dz]of[[-.10,.34,.09,'#ff7a1f',0],[.09,.38,.09,'#ff7a1f',.01],[0,.46,.11,'#ff9a2a',.02],[-.04,.30,.07,'#ffd34a',-.03],[.05,.28,.06,'#ffd34a',-.03],[0,.20,.05,'#fff3b0',-.05]])L.tien(.95+a,.05,2.86+dz,[[w*.6,0],[w,.28*h],[w*.55,.62*h],[0,h]],c,6,{n:12});L.ong([1.5,.02,2.6],[1.85,.05,2.8],.035,.03,'#6a4632',3,7);L.ong([1.45,.05,2.75],[1.9,.02,2.62],.035,.03,'#7a5238',3,7);L.ong([1.5,.10,2.68],[1.82,.10,2.72],.03,.03,'#6a4632',3,7);
  // chõng tre, đèn dầu, đồ treo
  L.hop(-2.1,.36,3.75,-.75,.41,4.6,'#c9a45a',3,{b:1});for(let i=0;i<14;i++)L.hop(-2.1,.41,3.77+i*.059,-.75,.42,3.81+i*.059,'#dcb96e',3);for(const x of[-2.05,-.82])for(const z of[3.8,4.52])L.ong([x,0,z],[x,.36,z],.035,.035,'#8a6a38',0,8);L.mem(-1.9,.47,4.2,.14,.06,.22,'#a8503a',4,.5);L.hop(-1.75,.92,4.62,-1.2,.96,4.8,'#8a6a3c',3);L.tien(-1.48,.96,4.70,[[.055,0],[.06,.05],[.02,.08],[.02,.11]],'#8a5a3c',0,{n:14});L.mem(-1.48,1.12,4.70,.018,.045,.018,'#ffd36a',6,1);
  chum(L,1.75,4.2,1.0);L.tien(1.75,.66,4.2,[[.24,0],[.0,.05]],'#c9a45a',11,{n:20});L.tien(.25,1.72,4.72,[[0,0],[0,.0]],'#c9a45a');for(const[x,y,r]of[[.25,1.55,.26],[.85,1.65,.20]]){L.ong([x,y,4.74],[x,y,4.70],r,r*.86,'#c9a45a',4,28);L.ong([x,y,4.70],[x,y,4.69],r*.86,r*.84,'#dcb96e',4,28);}for(let i=0;i<7;i++){L.ong([1.35+i*.09,2.3,4.6],[1.35+i*.09,2.02,4.58],.008,.008,'#a8864c',0,4);L.mem(1.35+i*.09,1.93,4.57,.035,.11,.035,'#f0c040',0,.9);}L.tien(-.15,0,4.35,[[.26,0],[.33,.24],[.35,.25],[.32,.25]],'#c9a45a',4,{n:26});L.tien(-.15,.2,4.35,[[.31,0],[.0,.13]],'#fbf6ea',13,{n:20});L.mem(.1,.05,2.55,.24,.05,.18,'#c9a45a',4,.7);}};

KHO.rung_than={ten:'Rừng thần đêm trăng',kenh:'cotich',buoi:['dem'],ngoaiTroi:1,troi:1,nui:0,thu:['nam',.05,3.1,.2],cam:{y:1.4,z:-1.5,hor:1020},hat:['tia','suong','dom'],den:[-1.2,.7,3.4],sang:1.3,theo:{dem:{suong:1.1,amb:[.20,.36,.50],mauSuong:[.22,.46,.62],nang:[.16,.30,.42]}},quang:[[-1.45,.35,3.0,.9,'90,255,220',.55],[1.5,.35,3.7,.9,'255,130,230',.5],[1.05,.2,2.2,.6,'120,220,255',.5],[0,2.2,11,3.4,'150,230,255',.5]],
 dung(L){datNen(L,'#2f5a52',10,-2,18);L.mat([[-.45,.006,-2],[.55,.006,-2],[.35,.006,6],[-.25,.006,6]],'#7a7a6a',13);L.mat([[-.25,.006,6],[.35,.006,6],[.9,.006,14],[.5,.006,14]],'#7a7a6a',13);const R=sr(4);
  const cay=(x,z,r,s)=>{const Q=sr(s),k=(Q()-.5)*.5;for(let i=0;i<5;i++)L.ong([x+k*i*i/9,i*1.25,z],[x+k*(i+1)*(i+1)/9,(i+1)*1.25,z],r*(1.1-i*.09),r*(1.02-i*.09),'#5a4a56',3,14);for(let i=0;i<7;i++){const a=i*.9+Q();L.ong([x+Math.cos(a)*r*.7,.55,z+Math.sin(a)*r*.6],[x+Math.cos(a)*r*2.3,-.02,z+Math.sin(a)*r*1.9],r*.42,r*.12,'#5a4a56',3,8);}for(let i=0;i<5;i++){const a=Q()*6.28,y=2.3+Q()*2.4;L.ong([x+k*.6,y,z],[x+Math.cos(a)*1.5,y+.9,z+Math.sin(a)*.7],r*.28,r*.08,'#5a4a56',3,7);}L.s.push([x,1.2,z,r*1.1]);L.s.push([x,2.6,z,r]);for(let i=0;i<26;i++){const a=Q()*6.28,y=.2+Q()*1.7;L.la([x+Math.cos(a)*r*1.04,y,z+Math.sin(a)*r*1.04],[Math.cos(a),.3,Math.sin(a)],.16,RL.laDem[1+(Q()*2|0)],.0,Q,.8);}};
  cay(-1.95,3.5,.42,1);cay(2.05,4.4,.46,2);cay(-2.7,6.4,.42,3);cay(1.55,8.0,.36,4);cay(-1.2,9.5,.34,5);cay(3.4,7.2,.45,6);cay(-4.2,8.8,.5,7);cay(3.0,11,.4,8);cay(-2.6,12.5,.4,9);
  for(const[x,z,h,r]of[[-1.9,3.6,4.9,1.6],[2.0,4.5,5.1,1.7],[-3.4,6.5,5.0,1.8],[1.6,8,5.6,1.7],[-1.3,9.6,5.9,1.6],[3.9,8,5.2,1.9]])cayTan(L,x,z,{h,r,la:'laDem',w:.02,k:8,n:70});for(let i=0;i<16;i++){const x=-2.6+i*.35,z=3.4+R()*2,y=4.4-R()*.6;let p=[x,y,z];for(let k=0;k<4;k++){const q=[x+Math.sin(k+i)*.05,y-(k+1)*(.22+.18*(i%3)*.5),z];L.ong(p,q,.012,.010,'#3f6a5a',0,4);if(k%2)L.la(q,[0,.3,-1],.14,RL.laDem[2],.01,R,.8);p=q;}}
  const nam=(x,z,s,c,c2)=>{L.tien(x,0,z,[[.05*s,0],[.035*s,.2*s],[.045*s,.34*s]],'#e8f6f4',0,{n:14});L.tien(x,.30*s,z,[[.21*s,0],[.20*s,.06*s],[.12*s,.17*s],[0,.21*s]],c,6,{n:22});for(let i=0;i<5;i++){const a=i*1.3+3.6;L.mem(x+Math.cos(a)*.13*s,.42*s,z+Math.sin(a)*.13*s,.025*s,.02*s,.025*s,c2,6,1);}};nam(-1.45,2.95,1.15,'#3fd8c0','#eafff8');nam(-1.12,3.2,.7,'#5fe8d0','#eafff8');nam(-1.7,2.6,.6,'#3fd8c0','#fff');nam(1.5,3.65,1.2,'#e070d0','#ffeaff');nam(1.2,3.4,.65,'#f08ae0','#fff');nam(1.05,2.15,.55,'#5fb8ff','#fff');nam(-.9,6.2,1.1,'#5fb8ff','#fff');nam(1.0,7.2,1.1,'#3fd8c0','#fff');
  da(L,-.95,0,2.3,.22,'#6a7a8e',2);da(L,1.75,0,2.7,.28,'#6a7a8e',3);da(L,.95,0,5.2,.3,'#6a7a8e',5);bui(L,-2.2,2.5,.36,'laDem');bui(L,2.3,3.1,.4,'laDem');bui(L,-1.4,5.2,.4,'laDem');thamCo(L,-6,6,-1,12,8000,{h:.17,mau:['#1f5a5a','#2f7a72','#4aa08e','#7fd0b0'],hoa:.04,tranh:(x,z)=>Math.abs(x-.05)<.48&&z<6});}};

KHO.ao_sen={ten:'Ao sen buổi sớm',kenh:'cotich',buoi:['sang','chieu','dem'],ngoaiTroi:1,troi:1,lang:1,dx:1300,thu:['me',.0,3.25,.15],cam:{y:1.6,z:-1.2,hor:960},hat:{sang:['canh'],chieu:['canh'],dem:['dom','suong']},
 dung(L,b){L.mat([[-12,0,-2],[12,0,-2],[12,0,12],[-12,0,12]],'#2f7f86',9);L.hop(-12,-.2,11.5,12,.12,20,'#7a9a58',13);const R=sr(11);
  // cầu gỗ
  for(let i=0;i<16;i++)L.hop(-.55,.28,-1.4+i*.36,.55,.33,-1.08+i*.36,i%3?'#b5834e':'#c4935c',3);for(const x of[-.5,.5])for(let i=0;i<5;i++){L.ong([x,-.3,-.9+i*1.25],[x,.92,-.9+i*1.25],.045,.04,'#8a5f3a',3,8);if(i<4)L.ong([x,.86,-.9+i*1.25],[x,.86,.35+i*1.25],.028,.028,'#9a6d44',3,7);}L.b.push([[-.55,.28,-1.4],[.55,.33,4.4]]);
  // chòi nước
  L.hop(-1.5,.26,4.35,1.5,.36,6.2,'#b5834e',3,{b:1});for(const x of[-1.35,1.35])for(const z of[4.5,6.05]){L.ong([x,-.3,z],[x,1.95,z],.06,.055,'#8a3f2c',3,10);}L.mai([-1.85,1.9,4.0],[1.85,1.9,4.0],[.35,2.95,5.2],[-.35,2.95,5.2],'#b9573c',10,{cong:.38});L.mai([-1.85,1.9,6.5],[1.85,1.9,6.5],[.35,2.95,5.3],[-.35,2.95,5.3],'#b9573c',10,{cong:.38});L.mem(0,3.05,5.25,.10,.14,.10,'#e8b84a',0,1);for(const x of[-1,1])for(const g of[.45,.9])L.ong([x*1.35,.36+g*.5,4.5],[x*1.35,.36+g*.5,6.05],.025,.025,'#8a3f2c',3,6);denLong(L,-.95,1.55,4.45,.6,0);denLong(L,.95,1.55,4.45,.6,0);
  const laSen=(x,z,r,y)=>{const a0=R()*6.28,n=16,C=mau(['#3f8a5a','#4fa066','#69b56a'][(R()*3)|0]),D=C.map(v=>v*.82);if(y>.05)L.ong([x,-.1,z],[x,y,z],.012,.010,'#5a8a4a',0,5);for(let i=0;i<n;i++){const p=k=>{const a=a0+k/n*6.0;return[x+Math.cos(a)*r,y+(y>.05?.05+.02*Math.sin(a*3):.012),z+Math.sin(a)*r*.95];},A=p(i),B=p(i+1);for(const v of[[x,y,z],A,B])L.d(v,[0,1,-.12],i%2?C:D,[0,0],0);}};
  for(let i=0;i<150;i++){const g=R()<.5?-1:1,z=.6+Math.pow(R(),1.2)*10,x=g*(.85+R()*(1.2+z*.62)),hi=R()<.35;if(z>4&&z<6.6&&Math.abs(x)<1.8)continue;laSen(x,z,.17+R()*.2,hi?.18+R()*.28:.012);}
  const hoa=(x,z,y,s)=>{L.ong([x,-.1,z],[x,y,z],.012,.011,'#6a9a4a',0,5);for(let r=0;r<3;r++)for(let i=0;i<8;i++){const a=i*.785+r*.4,t=[.95,.6,.25][r],d=chuan([Math.cos(a)*t,1,Math.sin(a)*t]);L.la([x+d[0]*.11*s,y+d[1]*.10*s,z+d[2]*.11*s],chuan([Math.cos(a)*.6,.5,Math.sin(a)*.6-.7]),.24*s,['#ff9fc0','#ffbcd2','#ffe0ea'][r],.004,R,.46,d);}L.mem(x,y+.07*s,z,.045*s,.04*s,.045*s,'#ffd35a',0,1);};for(const[x,z,y,s]of[[-.95,1.55,.42,1.2],[1.05,1.9,.5,1.25],[-1.4,2.7,.55,1.1],[1.65,3.2,.42,1.1],[-1.95,4.0,.5,1],[2.3,4.8,.55,1.1],[-2.7,5.6,.5,1],[-1.0,2.9,.30,.8],[1.35,1.1,.25,.8],[2.7,6.8,.5,1.1],[-3.3,7.6,.5,1.1],[.95,7.4,.45,1]])hoa(x,z,y,s);
  cayTan(L,-3.6,11.8,{h:3,r:1.6});cayTan(L,3.9,12.2,{h:3,r:1.6});khomTre(L,-6.5,13,4.6,14,4);cayTan(L,1.2,14,{h:3,r:1.5,la:'dao'});khomTre(L,6.8,13,4.6,14,5);cayCau(L,-1.6,13,4.4,3,1.5);
  // liễu rủ góc trên
  for(let i=0;i<13;i++){const x=1.25+i*.11,z=1.4+R()*.6,n=9+R()*7;for(let k=0;k<n;k++)L.la([x+Math.sin(i)*.05,3.0-k*.105,z],[0,.4,-1],.17,RL.la[1+(R()*2|0)],.02+k*.004,R,.26,chuan([.15*(R()-.5),-1,0]));}}};

KHO.ben_song={ten:'Bến sông',kenh:'cotich',buoi:['chieu','sang','dem'],ngoaiTroi:1,troi:1,dx:300,thu:['nam',-.15,2.5,.2],cam:{y:1.5,z:-1.5,hor:960},hat:{chieu:['canh'],dem:['suong','dom']},den:[.9,1.05,4.6],sang:{dem:1.7},quang:{dem:[[.9,.95,4.6,1,'255,180,90']]},
 dung(L,b){const T=b==='dem';L.mat([[-16,-.35,3.2],[16,-.35,3.2],[16,-.35,28],[-16,-.35,28]],'#2f7a94',9);datNen(L,'#6f9e50',12,-2,2.75);for(let i=0;i<4;i++)L.hop(-1.2-i*.05,-.1-i*.13-.13,2.75+i*.32,1.2+i*.05,-.0-i*.12,3.1+i*.32,'#b0a898',12);for(const g of[-1,1]){L.mat([[g*1.2,0,2.75],[g*12,0,2.75],[g*12,-.4,3.7],[g*1.2,-.4,3.7]],'#8a7a50',13);}
  L.mat([[-.6,.004,-2],[.6,.004,-2],[.7,.004,2.7],[-.7,.004,2.7]],'#c9a877',13);
  // thuyền có mui
  const t=(x,z,s,k)=>{const n=14,P=i=>{const u=i/n*2-1,w=.34*Math.pow(Math.max(0,1-Math.pow(Math.abs(u),3)),.7),y=.20*Math.pow(Math.abs(u),3)*1.6;return[x+u*1.5*s,w*s,y*s];};for(let i=0;i<n;i++){const A=P(i),B=P(i+1),y=-.10;for(const g of[-1,1]){const V=[[A[0],y+A[2]-.24*s,z+g*A[1]*.6],[B[0],y+B[2]-.24*s,z+g*B[1]*.6],[B[0],y+B[2]+.02,z+g*B[1]],[A[0],y+A[2]+.02,z+g*A[1]]];L.mat(V,'#8a5a38',3);}L.mat([[A[0],y+A[2]-.10*s,z-A[1]*.8],[B[0],y+B[2]-.10*s,z-B[1]*.8],[B[0],y+B[2]-.10*s,z+B[1]*.8],[A[0],y+A[2]-.10*s,z+A[1]*.8]],'#b5834e',3);}
   if(k){const m=10;for(let i=0;i<m;i++){const q=a=>{const w=a/m*Math.PI;return[-Math.cos(w)*.34*s,Math.sin(w)*.52*s];},A=q(i),B=q(i+1);L.mat([[x-.62*s,-.08+A[1],z+A[0]],[x+.62*s,-.08+A[1],z+A[0]],[x+.62*s,-.08+B[1],z+B[0]],[x-.62*s,-.08+B[1],z+B[0]]],'#c9a45a',11);}L.ong([x+1.2*s,-.1,z],[x+1.2*s,.75,z],.02,.02,'#7a5238',0,6);L.mem(x+1.2*s,.72,z-.02,.07,.09,.07,T?'#ffcf78':'#f2e0b0',T?6:0,1);}L.ong([x-1.0*s,.15,z-.25],[x-1.9*s,-.4,z-.75],.018,.03,'#a8713f',3,6);};t(.75,4.7,.95,1);t(-3.0,8.2,1.0,1);t(3.6,12,1.1,0);
  L.ong([-1.35,-.6,3.7],[-1.35,.55,3.7],.05,.045,'#7a5238',3,8);L.ong([1.4,-.6,3.6],[1.4,.5,3.6],.05,.045,'#7a5238',3,8);
  cayTan(L,-3.5,2.5,{h:2.5,r:1.2,s:9,la:'laDa',w:.17});cayTan(L,2.95,2.2,{h:2.6,r:1.2,s:3});bui(L,-1.6,2.2,.32);bui(L,1.8,2.0,.34,'dao');da(L,1.6,-.1,2.9,.22);da(L,-1.75,-.15,2.95,.26,'#8f94a4',4);
  L.hop(-16,-.4,22,16,.3,28,'#6a8f5a',13);for(let i=0;i<15;i++){const x=-14+i*2;cayTan(L,x,22.5,{h:2.4,r:1.6,n:40,k:5,s:i+40});}nha3(L,{x:-3.4,z:21.5,w:3,d:2,h:1.6,kieu:'tranh',cot:3});nha3(L,{x:4.2,z:21.6,w:3,d:2,h:1.6,kieu:'ngoi',cot:3});
  const R=sr(31);for(const g of[-1,1])for(let i=0;i<60;i++){const x=g*(1.5+R()*6),z=2.9+R()*.8,h=.5+R()*.6,d=chuan([(R()-.5)*.5,1,-.1]);L.la([x,-.3+h*.5,z],[0,.4,-1],h,RL.la[(R()*3)|0],.03,R,.07,d);}thamCo(L,-9,9,-1,2.75,5200,{hoa:.05,tranh:(x)=>Math.abs(x)<.72});}};

KHO.cho_que={ten:'Chợ quê xưa',kenh:'cotich',buoi:['sang','chieu'],ngoaiTroi:1,troi:1,lang:1,dx:1600,thu:['me',.0,2.9,.25],cam:{y:1.45,z:-1.5,hor:985},hat:['bui'],
 dung(L){datNen(L,'#a08a5a',11,-2,18);L.mat([[-1.0,.005,-2],[1.0,.005,-2],[.8,.005,14],[-.8,.005,14]],'#cdae80',13);
  const quan=(x,z,g,k)=>{const R=sr(k*13+3);for(const a of[-.75,.75])for(const b of[-.5,.55])L.ong([x+a,0,z+b],[x+a,1.55+(b<0?0:.25),z+b],.035,.03,'#a8864c',0,7);L.mai([x-1.0,1.42,z-.85],[x+1.0,1.42,z-.85],[x+1.0,1.98,z+.05],[x-1.0,1.98,z+.05],'#c9a45a',11,{day_:.10});L.mai([x-1.0,1.55,z+.85],[x+1.0,1.55,z+.85],[x+1.0,1.98,z+.05],[x-1.0,1.98,z+.05],'#c9a45a',11,{day_:.10});L.hop(x-.8,.34,z-.45,x+.8,.40,z+.35,'#b5834e',3,{b:1});for(const a of[-.7,.7])L.hop(x+a-.04,0,z-.4,x+a+.04,.34,z+.3,'#8a5f3a',3);
   const H=[['#e8902c','#d9702a'],['#d8362c','#e8604a'],['#6fae4a','#4d8a3c'],['#f2d23a','#e0b030'],['#8a4a8a','#a86aa8'],['#f4ead8','#e0d0b0']];for(let i=0;i<3;i++){const X=x-.52+i*.52,c=H[(k+i*2)%6];L.tien(X,.40,z-.08,[[.15,0],[.22,.10],[.23,.11],[.21,.11]],'#c9a45a',4,{n:20});for(let q=0;q<13;q++){const a=q*2.4,r=.045*Math.sqrt(q);L.mem(X+Math.cos(a)*r,.53+.07*(1-r/.17)+.01*(q%2),z-.08+Math.sin(a)*r,.052,.05,.052,c[q%2],0,1);}}
   if(k%2)for(let i=0;i<4;i++){L.ong([x-.6+i*.38,1.5,z-.55],[x-.6+i*.38,1.22,z-.55],.005,.005,'#7a5238',0,4);L.mem(x-.6+i*.38,1.12,z-.55,.06,.11,.06,['#d8b06a','#c25040','#7fae5a','#e0c05a'][i],0,.9);}else for(let i=0;i<3;i++)L.vai(x-.66+i*.46,x-.30+i*.46,.92,1.46,z+.5,.015,2,['#b5463a','#3f6f9a','#e0b04a'][i]);};
  quan(-1.75,3.7,1,1);quan(1.8,4.1,1,2);quan(-1.95,6.3,1,3);quan(2.05,6.7,1,4);quan(-2.15,9,1,5);quan(2.3,9.4,1,6);
  // gánh hàng
  L.ong([.55,.88,2.35],[1.75,.88,2.35],.022,.022,'#a8864c',0,7);for(const x of[.62,1.68]){for(const a of[-.16,.16])L.ong([x,.88,2.35],[x+a,.24,2.35],.006,.006,'#c9a45a',0,4);L.tien(x,.0,2.35,[[.15,0],[.22,.22],[.24,.24],[.21,.24]],'#c9a45a',4,{n:22});}const R=sr(3);for(let i=0;i<14;i++){const a=R()*6.28,d=chuan([Math.cos(a)*.5,1,Math.sin(a)*.4]);L.la([.62+d[0]*.15,.26+d[1]*.12,2.35+d[2]*.15],[0,.4,-1],.3,RL.la[1+(R()*2|0)],.004,R,.5,d);}for(let i=0;i<9;i++)L.mem(1.68+(i%3-1)*.10,.27+(i>5?.05:0),2.35+((i/3|0)-1)*.09,.055,.05,.055,'#e8902c',0,1);L.ong([1.15,0,2.38],[1.15,.88,2.35],.018,.016,'#8a6a38',0,6);
  chum(L,-.95,2.75,.62);chum(L,-1.3,2.55,.5,'#5a4a44');chum(L,-1.1,2.3,.4,'#8a5a3c');
  // cổng làng
  for(const g of[-1,1]){L.hop(g*1.35-.35,0,13.2,g*1.35+.35,3.0,14,'#c9a27a',1);}L.hop(-1.7,2.4,13.2,1.7,3.2,14,'#c9a27a',1);L.mai([-2.1,3.15,12.9],[2.1,3.15,12.9],[1.5,4.0,13.6],[-1.5,4.0,13.6],'#b9573c',10,{cong:.4});L.hop(-.8,2.6,13.17,.8,3.0,13.2,'#8a2f28');cayTan(L,-3.6,12.5,{h:3.6,r:1.9,la:'laDa'});cayTan(L,3.9,13,{h:3.2,r:1.7});khomTre(L,-5.4,9,4.4,13);khomTre(L,5.6,10,4.4,13,6);cayCau(L,-2.6,14.5,4.6,2,1.4);cayCau(L,2.7,15,4.8,4,1.4);thamCo(L,-9,9,1,14,4200,{tranh:x=>Math.abs(x)<1.1,hoa:.02});}};

const cotRong=(L,x,z,h,r=.17)=>{L.ong([x,0,z],[x,h,z],r,r,'#b02a24',0,20);L.tien(x,0,z,[[r*1.7,0],[r*1.7,.10],[r*1.25,.18]],'#c9b8a0',12,{n:22});for(let i=0;i<46;i++){const a=i*.42,y=.45+i*(h-1.0)/46,q=(k)=>[x+Math.cos(a+k*.42)*(r+.012),y+k*(h-1.0)/46,z+Math.sin(a+k*.42)*(r+.012)];L.ong(q(0),q(1.05),.042,.042,'#e8b84a',0,6);if(i%3===0)L.mem(...q(.5).map((v,j)=>j===1?v+.05:v),.022,.03,.022,'#fbe08a',0,1);}L.tien(x,h-.32,z,[[r*1.05,0],[r*1.3,.10],[r*1.3,.22],[r*1.6,.32]],'#e8b84a',0,{n:20});};
KHO.cung_vua={ten:'Cung vua, ngai vàng',kenh:'cotich',buoi:['nha'],den:[0,2.6,2.6],sang:2.7,thu:['nam',-.55,2.9,-.4],cam:{y:1.4,z:-1.3,hor:985},hat:['bui'],quang:[[0,1.7,5.6,1.7,'255,200,90',.55],[-1.35,2.65,3.4,.8,'255,100,60'],[1.35,2.65,3.4,.8,'255,100,60']],
 anh(g){o_(g,0,0,1200,1200,'#8a1f1c');const G=g.createRadialGradient(600,600,80,600,600,560);G.addColorStop(0,'#ffe08a');G.addColorStop(1,'#c98a2a');g.strokeStyle=G;g.fillStyle=G;g.lineWidth=20;for(const r of[560,520,250])  {g.beginPath();g.arc(600,600,r,0,7);g.stroke();}
  // rồng cuộn cách điệu
  g.lineCap='round';for(let i=0;i<220;i++){const t=i/220,a=t*9.2+.5,r=160+300*t;g.beginPath();g.arc(600+Math.cos(a)*r,600+Math.sin(a)*r,34*(1-t*.75),0,7);g.fill();if(i%7===0&&t<.93){const d=[Math.cos(a),Math.sin(a)];g.beginPath();g.moveTo(600+d[0]*(r+20)-d[1]*14,600+d[1]*(r+20)+d[0]*14);g.lineTo(600+d[0]*(r+66*(1-t*.6)),600+d[1]*(r+66*(1-t*.6)));g.lineTo(600+d[0]*(r+20)+d[1]*14,600+d[1]*(r+20)-d[0]*14);g.fill();}}g.beginPath();g.ellipse(735,672,72,54,.5,0,7);g.fill();g.lineWidth=12;for(const s of[-1,1]){g.beginPath();g.moveTo(760,650);g.quadraticCurveTo(800,600+s*30,850,560+s*60);g.stroke();}g.fillStyle='#d8362c';g.beginPath();g.arc(600,600,58,0,7);g.fill();g.fillStyle='#8a1f1c';g.beginPath();g.arc(752,664,11,0,7);g.fill();
  o_(g,1220,0,800,300,'#7a1a18');g.lineWidth=16;g.strokeStyle='#f0c25a';g.strokeRect(1236,16,768,268);g.fillStyle='#ffe08a';g.font=`900 170px ${FTQ}`;g.fillText('正大光明',1620,158);},
 dung(L){const Z=7;L.hop(-4,-.1,-1.6,4,0,Z,'#b5805a',.3);L.hop(-4,0,Z,4,4.6,Z+.1,'#8a2420',1);L.hop(-4.1,0,-1.6,-4,4.6,Z,'#8a2420',1);L.hop(4,0,-1.6,4.1,4.6,Z,'#8a2420',1);L.hop(-4,4.4,-1.6,4,4.5,Z,'#5a2a24',3);for(let i=0;i<5;i++){const z=.4+i*1.45;L.hop(-4,4.05,z,4,4.35,z+.22,'#1f6a5a');L.hop(-4,4.0,z-.02,4,4.07,z+.24,'#e8b84a');for(let k=-6;k<=6;k++)L.mem(k*.55,4.2,z-.01,.10,.07,.03,'#e8b84a',0,.8);}
  for(const z of[2.9,4.7,6.4])for(const g of[-1,1]){cotRong(L,g*1.95,z,4.0);cotRong(L,g*3.4,z,4.0);}
  L.hop(-.75,0,-1.6,.75,.012,4.6,'#c02a28',0);for(const g of[-1,1])L.hop(g*.72-.05,.012,-1.6,g*.72+.05,.016,4.6,'#f0c25a');
  for(let i=0;i<4;i++){L.hop(-1.7+i*.16,i*.13,4.6+i*.26,1.7-i*.16,.13+i*.13,Z,'#c9b8a0',12);L.hop(-.6,.13+i*.13,4.59+i*.26,.6,.142+i*.13,4.87+i*.26,'#c02a28',0);}
  // bình phong tròn + ngai
  L.hop(-1.25,.52,6.7,1.25,3.0,6.8,'#e8b84a');bien(L,-1.18,.60,6.69,1.18,2.94,uv(0,0,1200,1200),0);bien(L,-.95,3.25,6.9,.95,3.95,uv(1220,0,800,300),0);
  L.hop(-.52,.52,5.95,.52,.92,6.5,'#d8a03a',0,{b:1});L.hop(-.46,.92,5.98,.46,.98,6.45,'#c02a28',0);L.hop(-.55,.92,6.42,.55,1.75,6.52,'#e8b84a',0);L.hop(-.40,1.0,6.40,.40,1.62,6.42,'#c02a28',0);for(const g of[-1,1]){L.hop(g*.54-.05,.92,5.95,g*.54+.05,1.22,6.45,'#e8b84a');L.mem(g*.54,1.28,5.98,.08,.08,.08,'#fbe08a',0,1);L.ong([g*.5,1.72,6.47],[g*.72,2.05,6.47],.06,.015,'#fbe08a',0,10);}L.mem(0,1.88,6.47,.17,.17,.05,'#ff6a3a',6,1);for(let i=0;i<9;i++){const a=Math.PI*(i/8);L.ong([Math.cos(a)*.16,1.88+Math.sin(a)*.16,6.48],[Math.cos(a)*.34,1.88+Math.sin(a)*.30,6.48],.035,.004,'#fbe08a',0,6);}
  for(const g of[-1,1]){denLong(L,g*1.35,2.65,3.4,1.15,4.1);denLong(L,g*1.2,2.9,5.2,.85,4.1);L.tien(g*1.25,0,4.2,[[.20,0],[.24,.05],[.10,.12],[.08,.45],[.26,.62],[.28,.80],[.24,.80]],'#c8963a',0,{n:24});L.tien(g*1.25,.78,4.2,[[.10,0],[.13,.10],[.06,.24],[0,.36]],'#ff9a3a',6,{n:12});L.tien(g*1.25,.80,4.17,[[.05,0],[.07,.07],[0,.22]],'#fff0a0',6,{n:10});for(let i=0;i<3;i++)L.vai(g*2.9-.35,g*2.9+.35,.4,3.8,5.6+i*.01,.06,2,'#e0a83a');}}};

KHO.san_rong={ten:'Sân rồng trước cung điện',kenh:'cotich',buoi:['sang','chieu','dem'],ngoaiTroi:1,troi:1,dx:800,thu:['nam',.0,2.6,.2],cam:{y:1.5,z:-1.6,hor:1040},hat:{sang:['canh'],chieu:['canh'],dem:['bui']},den:[0,2.2,8.4],sang:{dem:5},quang:{dem:[[0,2.4,9.4,2.6,'255,180,90'],[-1.2,.9,3.7,.9,'255,170,80'],[1.2,.9,3.7,.9,'255,170,80']]},
 dung(L,b){const T=b!=='sang';L.hop(-14,-.1,-2,14,0,24,'#cdbfa8',.3);L.mat([[-.8,.005,-2],[.8,.005,-2],[.8,.005,6],[-.8,.005,6]],'#d8c4b0',12);
  const z=6;for(let i=0;i<7;i++){L.hop(-2.4,i*.17,z+i*.27,2.4,.17+i*.17,z+2.4,'#dcd4c4',12);}L.hop(-7,0,z+1.9,-2.4,1.19,z+9,'#cfc6b4',12);L.hop(2.4,0,z+1.9,7,1.19,z+9,'#cfc6b4',12);L.hop(-2.4,0,z+1.9,2.4,1.19,z+9,'#cfc6b4',12);
  // rồng đá thành bậc
  for(const g of[-1,0,1]){const x=g*2.4||0;if(!g)continue;for(let i=0;i<12;i++){const q=k=>[x,.28+k*.108+.10*Math.sin(k*1.1),z-.35+k*.19];L.ong(q(i),q(i+1),.17-.004*i,.17-.004*(i+1),'#aeb0a4',13,10);if(i%2===0)L.ong(q(i+.5),q(i+.5).map((v,j)=>j===1?v+.30:v),.06,.005,'#c4c6b8',0,6);}L.mem(x,.36,z-.52,.22,.20,.30,'#b8baae',13,.8);for(const a of[-1,1])L.ong([x+a*.10,.5,z-.42],[x+a*.18,.80,z-.15],.035,.01,'#c4c6b8',0,6);L.mem(x,.33,z-.80,.13,.09,.12,'#b8baae',13,.8);}
  for(const g of[-1,1])for(let i=0;i<7;i++){const x=g*(2.75+i*.68);L.hop(x-.06,1.19,z+1.95,x+.06,1.72,z+2.07,'#ece4d4');L.mem(x,1.78,z+2.01,.07,.08,.07,'#ece4d4',0,1);if(i<6)L.hop(x+.0,1.5,z+1.98,x+g*.68,1.56,z+2.04,'#ece4d4');}
  // điện hai tầng mái
  const y=1.19;nha3(L,{x:0,z:z+4.2,y,w:7.4,d:3.4,h:2.0,kieu:'cung',tuong:'#a83028',cot:8,mauCot:'#b02a24',toc:1.8,hien:1.0,cao:1.1});L.hop(-2.6,y+2.7,z+4.9,2.6,y+3.8,z+6.7,'#a83028',1);L.mai([-3.3,y+3.65,z+4.2],[3.3,y+3.65,z+4.2],[2.4,y+4.9,z+5.8],[-2.4,y+4.9,z+5.8],'#d99a35',10,{cong:.5});L.hop(-2.45,y+4.85,z+5.72,2.45,y+5.0,z+5.88,'#e8b84a');for(const g of[-1,1])L.ong([g*2.4,y+4.95,z+5.8],[g*2.75,y+5.55,z+5.8],.10,.02,'#e8b84a',0,8);L.mem(0,y+5.2,z+5.8,.2,.2,.08,'#ff8a4a',6,1);
  for(let i=0;i<5;i++){const x=-2.9+i*1.45;L.hop(x-.48,y,z+4.14,x+.48,y+1.75,z+4.2,'#6a2420',3);for(const a of[-.23,.23]){L.hop(x+a-.20,y+.65,z+4.10,x+a+.20,y+1.65,z+4.14,T?'#ffcf78':'#d8b888',T?6:0);for(let k=0;k<4;k++)L.hop(x+a-.20+k*.12,y+.65,z+4.08,x+a-.185+k*.12,y+1.65,z+4.10,'#6a2420');}}L.hop(-.95,y+2.05,z+3.05,.95,y+2.5,z+3.12,'#1f4a8a');bien(L,-.88,y+2.09,z+3.04,.88,y+2.46,uv(0,0,900,220),0);
  for(let i=0;i<4;i++)denLong(L,-2.4+i*1.6,y+1.72,z+3.35,.9,y+2.0);
  for(const g of[-1,1]){L.tien(g*1.2,0,3.7,[[.26,0],[.28,.06],[.14,.14],[.12,.38],[.32,.55],[.34,.78],[.30,.78]],'#8a7a5a',0,{n:24});if(T){L.tien(g*1.2,.76,3.7,[[.14,0],[.17,.12],[.08,.30],[0,.45]],'#ff9a3a',6,{n:12});L.tien(g*1.2,.78,3.66,[[.07,0],[.09,.09],[0,.28]],'#fff0a0',6,{n:10});}for(let i=0;i<4;i++){const zz=2.6+i*1.5,X=g*(2.9+.15*i);L.ong([X,0,zz],[X,2.5,zz],.03,.025,'#b02a24',0,8);L.vai(X-.02,X+.44,1.25,2.42,zz,.03,1.5,['#f0c25a','#d8362c'][i%2]);}cayTan(L,g*6.2,13,{h:3.8,r:1.9});cayTan(L,g*8.5,10,{h:3.2,r:1.8,la:'dao'});}},
 anh(g){o_(g,0,0,900,220,'#1f4a8a');g.fillStyle='#ffe08a';g.font=`900 150px ${FTQ}`;g.fillText('太和殿',450,115);}};

KHO.hang_kho_bau={ten:'Hang kho báu',kenh:'cotich',buoi:['nha'],den:[.1,1.5,3.7],sang:2.6,toi:1,thu:['nam',-.55,2.9,-.35],cam:{y:1.4,z:-1.3,hor:985},hat:['tia','bui'],quang:[[.4,.7,4.2,2.0,'255,205,90',.7],[-1.8,.7,3.6,.9,'110,220,255',.6],[2.0,.9,4.4,.9,'210,130,255',.6]],theo:{nha:{amb:[1.05,1.05,1.3]}},
 dung(L){const R=sr(15);L.hop(-6,-.1,-2,6,0,10,'#6a6478',13);L.hop(-6,0,7.2,6,6,7.4,'#4a4664',13);for(let i=0;i<34;i++){const g=i%2?-1:1,z=.6+R()*6.4,y=R()*4.2;da(L,g*(2.15+R()*.9+(y>2.4?-.55*(y-2.4):0)),y,z,.55+R()*.5,['#6a6480','#5f5a78','#7a7290'][i%3],i);}for(let i=0;i<22;i++)da(L,-3+i*.29,.0+R()*3.6,6.9,.5+R()*.4,['#5f5a78','#6a6480'][i%2],i+50);for(let i=0;i<16;i++)da(L,-2+R()*4,3.7+R()*.5,1.5+R()*5,.7,'#57526e',i+90);
  for(let i=0;i<19;i++){const x=-2.0+R()*4.0,z=1.8+R()*4.8,h=.4+R()*.95;L.ong([x,4.1,z],[x+(R()-.5)*.1,3.9-h,z],.15+R()*.08,.008,'#7a7290',13,9);}for(const[x,z,h]of[[-1.9,2.5,.8],[1.95,2.9,.95],[-1.6,5.6,1.0],[2.2,5.6,.7]])L.ong([x,0,z],[x,h,z],.2,.015,'#7a7290',13,9);
  const vang=['#ffd24a','#f0b030','#ffe58a'],dong=(x,z,r,h,n)=>{L.mem(x,0,z,r*.95,h*.93,r*.75,'#e0a02c',0,1);for(let i=0;i<n;i++){const u=Math.pow(R(),.8),a=R()*6.283,rr=r*Math.sqrt(1-u*u),p=[x+Math.cos(a)*rr,h*u,z+Math.sin(a)*rr*.78];if(Math.sin(a)>.55)continue;const nn=chuan([Math.cos(a)*(1-u)+(R()-.5)*.8,u+.4,Math.sin(a)*(1-u)+(R()-.5)*.8]);L.ong(p.map((v,j)=>v-nn[j]*.006),p.map((v,j)=>v+nn[j]*.008),.042,.042,vang[(R()*3)|0],0,8);}};dong(.75,4.3,1.15,.95,420);dong(-.75,5.0,.95,.70,280);dong(1.75,3.2,.50,.32,120);dong(-1.35,3.5,.45,.28,100);
  // rương
  const x=.35,z=3.45;L.hop(x-.42,0,z-.26,x+.42,.42,z+.26,'#8a5230',3,{b:1});for(const a of[-.36,0,.36])L.hop(x+a-.035,0,z-.275,x+a+.035,.43,z+.27,'#e8b84a');for(let i=0;i<7;i++){const q=k=>{const w=k/7*Math.PI*.9+.25;return[.52-Math.cos(w)*.0+Math.sin(w)*.30,Math.cos(w)*.27];},A=q(i),B=q(i+1);L.mat([[x-.42,A[0],z+.24+A[1]*.5],[x+.42,A[0],z+.24+A[1]*.5],[x+.42,B[0],z+.24+B[1]*.5],[x-.42,B[0],z+.24+B[1]*.5]],'#8a5230',3);}for(let i=0;i<70;i++){const p=[x-.36+R()*.72,.41+R()*.12,z-.2+R()*.36];L.ong(p,[p[0]+.004,p[1]+.012,p[2]-.004],.042,.042,vang[(R()*3)|0],0,8);}
  const ngoc=(x,y,z,s,c)=>{L.tien(x,y,z,[[0,0],[s,s*.8],[s*.7,s*1.15],[0,s*1.15]],c,0,{n:7});};for(const[a,b,c,s,m]of[[.3,.58,3.35,.06,'#ff4a6a'],[.52,.56,3.3,.05,'#4ae08a'],[.95,.78,3.6,.07,'#5ab8ff'],[-.6,.55,4.4,.07,'#ff4a6a'],[1.4,.4,3.6,.06,'#c86aff'],[.1,.02,2.95,.06,'#5ab8ff'],[-1.2,.3,3.2,.05,'#4ae08a']])ngoc(a,b,c,s,m);L.tien(1.15,.80,4.0,[[.05,0],[.07,.02],[.02,.08],[.02,.16],[.11,.26],[.12,.40],[.10,.40]],'#ffd24a',0,{n:20});L.tien(-.75,.66,4.7,[[.16,0],[.17,.08],[.16,.10]],'#ffd24a',0,{n:20});for(let i=0;i<7;i++){const a=i*.8976;L.ong([-.75+Math.cos(a)*.16,.74,4.7+Math.sin(a)*.16],[-.75+Math.cos(a)*.20,.94,4.7+Math.sin(a)*.20],.03,.005,'#ffe58a',0,6);}
  const tt=(x,z,c,d,s)=>{for(let i=0;i<7;i++){const a=i*.9,h=s*(.45+.6*((i*37%10)/10)),e=[x+Math.cos(a)*.22*s,h,z+Math.sin(a)*.14*s],b_=[x+Math.cos(a)*.10*s,0,z+Math.sin(a)*.07*s],m=b_.map((v,j)=>v+(e[j]-v)*.78);L.ong(b_,m,.075*s,.07*s,i%2?c:d,6,6);L.ong(m,e,.07*s,.004,i%2?d:c,6,6);}};tt(-1.8,3.6,'#5fd0ff','#a8ecff',1.1);tt(2.0,4.4,'#b87aff','#dcb8ff',1.25);tt(-1.95,1.7,'#5fd0ff','#a8ecff',.6);tt(1.85,1.9,'#ff7ac0','#ffc0e0',.6);}};

KHO.thuy_cung={ten:'Thủy cung',kenh:'cotich',buoi:['sang'],ngoaiTroi:1,thu:['nam',-.6,2.9,-.35],cam:{y:1.45,z:-1.5,hor:1000},hat:['tia','bot'],theo:{sang:{loc:'sang',suong:1.7,nang:[.42,.62,.62],amb:[.36,.58,.78],mauSuong:[.16,.52,.74],mauTroi:[.3,.8,.95],MS:[.86,.98,1],MB:[.52,.68,1],RIM:[.6,1,1]}},quang:[[0,1.9,8.6,3,'170,240,255',.55],[0,1.2,8.3,1.3,'255,230,150',.6],[-1.7,.5,3.2,.8,'255,140,200',.4]],
 nen(q,cam,t){const G=q.createLinearGradient(0,0,0,H);[[0,'#8feaf4'],[.18,'#4cc0e0'],[.5,'#1f7fb8'],[1,'#0f3f7a']].forEach(a=>G.addColorStop(...a));q.fillStyle=G;q.fillRect(0,0,W,H);q.save();q.globalCompositeOperation='screen';for(let i=0;i<60;i++){const R=sr(i+4);q.strokeStyle=`rgba(230,255,255,${.10+.2*R()})`;q.lineWidth=3+R()*5;q.beginPath();const x=R()*W,y=R()*170;q.moveTo(x-60,y);q.quadraticCurveTo(x+Math.sin(t+i)*20,y+16,x+70+R()*50,y-6);q.stroke();}q.restore();const R=sr(8);q.fillStyle='rgba(30,110,160,.55)';for(let i=0;i<9;i++){const x=i*140-20,h=200+R()*330;q.beginPath();q.moveTo(x-120,H);q.quadraticCurveTo(x-60,cam.hor-h*.4,x,cam.hor-h);q.quadraticCurveTo(x+70,cam.hor-h*.5,x+130,H);q.fill();}},
 dung(L){const R=sr(22);L.hop(-12,-.1,-2,12,0,20,'#e8d2a0',13);for(let i=0;i<60;i++)L.mem(-4+R()*8,.0,R()*9,.12+R()*.25,.02,.05+R()*.06,'#f4e4ba',0,1);L.mat([[-.7,.006,-2],[.7,.006,-2],[.6,.006,7],[-.6,.006,7]],'#bfe0dc',12);
  // điện san hô
  const z=8.4;L.hop(-2.6,0,z-.6,2.6,.2,z+3,'#d8f0ea',12);L.hop(-2.2,.2,z-.3,2.2,.4,z+3,'#eafaf4',12);L.hop(-1.9,.4,z+.8,1.9,2.6,z+3,'#6fc8c8',1);for(const x of[-1.7,-.85,.85,1.7]){L.ong([x,.4,z],[x,2.5,z],.13,.12,'#ff9fb8',0,16);for(let i=0;i<14;i++)L.ong([x+Math.cos(i*.9)*.14,.5+i*.14,z+Math.sin(i*.9)*.14],[x+Math.cos(i*.9+.9)*.14,.64+i*.14,z+Math.sin(i*.9+.9)*.14],.03,.03,'#ffe0a0',0,5);L.mem(x,2.52,z,.2,.09,.2,'#fff0d0',0,.8);}L.mai([-2.7,2.55,z-.6],[2.7,2.55,z-.6],[1.5,3.6,z+1],[-1.5,3.6,z+1],'#3f9ac0',10,{cong:.6});L.hop(-1.1,3.35,z+.9,1.1,4.0,z+2.2,'#6fc8c8',1);L.mai([-1.7,3.95,z+.2],[1.7,3.95,z+.2],[.5,4.9,z+1.4],[-.5,4.9,z+1.4],'#3f9ac0',10,{cong:.55});L.mem(0,5.05,z+1.4,.2,.2,.2,'#fff6d0',6,1);
  // ngai vỏ sò và ngọc
  for(let i=0;i<11;i++){const a=Math.PI*(.06+.88*i/10),p=[Math.cos(a)*.95,.55+Math.sin(a)*1.25,z+.35];L.ong([0,.45,z+.2],p,.05,.16,i%2?'#ffd0dc':'#ffb0c4',0,8);L.mem(...p,.16,.16,.06,i%2?'#ffe4ea':'#ffc4d2',0,1);}L.mem(0,.55,z-.02,.55,.16,.35,'#ffe4ea',0,.8);L.mem(0,.95,z-.1,.24,.24,.24,'#fffbe8',6,1);
  const sanho=(x,z,s,c,k)=>{const nh_=(p,d,l,r,n)=>{const e=p.map((v,i)=>v+d[i]*l);L.ong(p,e,r,r*.75,c,0,8);if(n)for(let i=0;i<2+(R()<.4?1:0);i++)nh_(e,chuan([d[0]+(R()-.5)*1.5,d[1]+.25,d[2]+(R()-.5)*.8]),l*.78,r*.72,n-1);else L.mem(...e,r*1.1,r*1.1,r*1.1,mix(c,'#ffffff',.3),0,1);};for(let i=0;i<k;i++)nh_([x+(R()-.5)*.25*s,0,z],chuan([(R()-.5)*.9,1,(R()-.5)*.4]),.27*s,.06*s,3);};sanho(-1.75,3.1,1.25,'#ff6f91',3);sanho(1.85,3.5,1.35,'#ff9a4a',3);sanho(-2.4,5.2,1.6,'#c86ad8',3);sanho(2.5,5.8,1.6,'#ff5f7a',3);sanho(1.35,2.0,.6,'#ffd35a',2);sanho(-1.2,6.6,1.1,'#ffb04a',2);sanho(3.6,8,2,'#c86ad8',3);sanho(-3.9,8,2,'#ff7a5a',3);
  for(const[x,z,n,h]of[[-2.2,4.0,9,1.9],[2.35,4.6,10,2.2],[-1.35,2.2,6,.8],[1.75,2.5,6,.9],[-3.4,6.8,10,2.8],[3.4,7,10,2.8]])for(let i=0;i<n;i++){const X=x+(R()-.5)*.6,Z=z+(R()-.5)*.4,hh=h*(.6+.5*R()),c=['#2fa07a','#4fc08a','#8ad87a'][(R()*3)|0];for(let k=0;k<7;k++){const y0=hh*k/7,y1=hh*(k+1)/7,s=u=>Math.sin(u*3+i)*.10,w=.055*(1-k/9);for(const q of[[[X-w+s(y0),y0,Z],[X+w+s(y0),y0,Z],[X+w*.9+s(y1),y1,Z]],[[X-w+s(y0),y0,Z],[X+w*.9+s(y1),y1,Z],[X-w*.9+s(y1),y1,Z]]])for(const v of q)L.d(v,[0,.5,-.8],mau(c),[.05*v[1]/hh,0],8);}}
  da(L,-1.35,0,3.6,.3,'#7a9ab4',3);da(L,2.1,0,2.9,.3,'#7a9ab4',6);da(L,-2.3,0,2.5,.36,'#7a9ab4',9);for(const[x,z,c]of[[.95,2.3,'#ff8a5a'],[-.9,2.05,'#ffd35a'],[.85,4.4,'#ff6f91']])for(let i=0;i<5;i++){const a=i*1.257+.3;L.ong([x,.03,z],[x+Math.cos(a)*.16,.02,z+Math.sin(a)*.13],.045,.012,c,0,6);}
  // cá
  const ca=(x,y,z,s,c,d,g)=>{L.mem(x,y,z,.20*s,.13*s,.06*s,c,0,1);L.mat([[x-g*.16*s,y,z],[x-g*.34*s,y-.13*s,z],[x-g*.29*s,y,z],[x-g*.34*s,y+.13*s,z]],d);L.mat([[x-.07*s,y+.11*s,z],[x+.07*s,y+.11*s,z],[x-g*.03*s,y+.22*s,z],[x-g*.09*s,y+.2*s,z]],d);L.hop(x-.02*s,y-.115*s,z-.062*s,x+.025*s,y+.115*s,z-.045*s,'#ffffff');L.mem(x+g*.12*s,y+.03*s,z-.05*s,.026*s,.026*s,.02*s,'#ffffff',0,1);L.mem(x+g*.125*s,y+.03*s,z-.068*s,.013*s,.013*s,.01*s,'#1a1a2a',0,1);};ca(.75,2.15,3.4,1.0,'#ff9a3a','#ff7a2a',-1);ca(1.15,1.85,3.7,.8,'#ff9a3a','#ff7a2a',-1);ca(-1.25,2.45,4.2,1.1,'#ffd84a','#ffb02a',1);ca(-1.7,2.1,4.6,.9,'#ffd84a','#ffb02a',1);ca(.3,2.8,5.5,1.1,'#6ad0ff','#4a9aff',1);ca(1.4,2.9,6,1.1,'#ff7ab0','#e85a9a',-1);}};

KHO.nui_tien={ten:'Núi tiên trên mây',kenh:'cotich',buoi:['chieu','sang','dem'],ngoaiTroi:1,troi:1,nui:0,thu:['nam',-.25,2.7,.2],cam:{y:1.55,z:-1.6,hor:900},hat:{chieu:['canh'],sang:['canh'],dem:['dom']},den:[1.2,1.6,5],sang:{dem:1.5},theo:{chieu:{suong:1.0},sang:{suong:1.0},dem:{suong:.8}},quang:[[0,2.6,13,3.6,'255,235,210',.4]],
 dung(L,b){const R=sr(19),may_=(x,y,z,s)=>{for(let i=0;i<8;i++)L.mem(x+(R()-.5)*2.6*s,y+(R()-.3)*.35*s,z+(R()-.5)*.8*s,(.5+R()*.5)*s,(.28+R()*.2)*s,.4*s,b==='dem'?'#8a94d0':'#fff4f0',8,1);};
  // mỏm đá đang đứng
  L.mem(0,-1.05,1.6,2.1,1.05,2.6,'#6f9a55',13,.45,p=>[p[0]+Math.sin(p[2]*3)*.12,Math.min(p[1],0),p[2]+Math.sin(p[0]*3)*.12]);
  const nui=(x,y,z,r,h,k)=>{for(let i=0;i<5;i++){const a=i*1.3+k,rr=r*(.55+.3*R());L.mem(x+Math.cos(a)*r*.35,y-h*.5,z+Math.sin(a)*r*.3,rr,h*(.42+.16*R()),rr*.85,['#7a86a0','#8a94aa','#6f7c98'][i%3],13,.62,p=>{const q=(p[1]-(y-h))/h;const s=.55+.5*q;return[x+(p[0]-x)*s+Math.sin(p[1]*4+i)*r*.05,p[1],z+(p[2]-z)*s];});}bui(L,x,z,0.01);for(let i=0;i<260;i++){const a=R()*6.28,q=Math.sqrt(R())*r*.95,c=[x+Math.cos(a)*q,y-.06+R()*.12-(q/r)*.12,z+Math.sin(a)*q*.8];L.la(c,[Math.cos(a)*.4,.9,-.4],.24,RL.la[(R()*3)|0],.006,R,.7);}};
  nui(1.45,.55,5.4,1.05,4.2,1);nui(-2.0,1.45,7.6,1.15,5.5,2);nui(3.4,2.1,10.5,1.5,7,3);nui(-4.2,2.7,13,1.8,8,4);nui(.4,3.0,16,1.6,8,5);nui(6.5,3.3,17,2,9,6);
  // đình
  const X=1.45,Y=.55,Z=5.35;for(let i=0;i<6;i++){const a=i*1.047+.5;L.ong([X+Math.cos(a)*.55,Y,Z+Math.sin(a)*.45],[X+Math.cos(a)*.55,Y+1.15,Z+Math.sin(a)*.45],.04,.035,'#b02a24',0,8);}L.tien(X,Y,Z,[[.75,0],[.75,.08],[.70,.10],[.0,.10]],'#dcd4c4',12,{n:6});L.tien(X,Y+1.10,Z,[[1.05,.06],[.72,.12],[.42,.32],[.12,.62],[.05,.80],[.09,.88],[0,1.0]],['#3f8a8a','#3f8a8a','#4a9a96','#4a9a96','#e8b84a','#e8b84a','#e8b84a'],0,{n:6});denLong(L,X,Y+.92,Z-.1,.6,0);
  // cầu nối
  for(let i=0;i<13;i++){const u=i/12,x=.35+u*.75,y=.02+u*.55-Math.sin(Math.PI*u)*.02+.30*Math.sin(Math.PI*u),z=3.55+u*1.25;L.hop(x-.42,y,z-.05,x+.42,y+.045,z+.06,'#c24a34',3);for(const g of[-1,1])if(i%2===0)L.ong([x+g*.42,y,z],[x+g*.42,y+.42,z],.022,.02,'#b02a24',0,6);}
  // thác
  for(let i=0;i<9;i++)L.mat([[-2.35+i*.075,-3.5,6.55],[-2.29+i*.075,-3.5,6.55],[-2.29+i*.07,1.38,6.75],[-2.35+i*.07,1.38,6.75]],i%2?'#e8f8ff':'#b4e2f6',i%2?6:0);
  cayTan(L,-1.75,2.75,{h:1.7,r:1.05,la:'dao',w:.10,s:3});cayTan(L,-2.5,7.5,{y:1.35,h:1.2,r:.75,la:'dao',w:.07});cayTan(L,3.1,10,{y:2.0,h:1.2,r:.9,la:'dao',w:.07});cayTan(L,2.1,5.8,{y:.5,h:.9,r:.6,la:'la',w:.06});cayTan(L,.3,15.5,{y:2.9,h:1.4,r:1.1,la:'dao',w:.08});da(L,1.45,0,2.35,.28,'#8a94aa',4);da(L,1.75,0,2.7,.4,'#8a94aa',7);da(L,-.95,0,3.4,.22,'#8a94aa',2);
  for(let i=0;i<13;i++)may_(-6+i*1.0,-.75-R()*.4,4.4+R()*2,1.0);for(let i=0;i<13;i++)may_(-9+i*1.5,-.6-R()*.4,8.6+R()*3,1.6);for(let i=0;i<10;i++)may_(-12+i*2.6,-.5,14+R()*4,2.6);may_(-2.9,.9,6.2,.6);may_(2.6,1.4,8.2,.8);
  for(let i=0;i<5;i++){const x=-1.4+i*.75,y=3.7+(i%2)*.35+i*.06,z=9;for(const g of[-1,1])L.mat([[x,y,z],[x+g*.12,y+.10,z],[x+g*.32,y+.05,z],[x+g*.14,y+.05,z]],'#ffffff');}
  thamCo(L,-1.9,1.9,-.8,3.7,1500,{hoa:.09,h:.10,tranh:(x,z)=>x*x/3.4+(z-1.6)*(z-1.6)/5.2>1});}};

// Cảnh thêm: phòng giặt chung, nhà bà chủ nhà
KHO.phong_giat={ten:'Phòng giặt đồ',kenh:'duhoc',buoi:['nhaSang'],den:[0,2.75,2.2],sang:1.7,troi:1,loc:'dem',nui:0,thu:['nam',-.45,2.75,-.2],cam:{y:1.38},cs:.7,cw:[-2.1,1.7,5],hat:['bui'],
 anh(g){o_(g,0,0,1400,220,'#1f8fa8');o_(g,0,186,1400,20,'#ffd35a');cu(g,'自助洗衣  GIẶT TỰ ĐỘNG',700,98,100,'#fff',`T,${FTQ}`);
  o_(g,0,240,460,620,'#fff');o_(g,0,240,460,110,'#e2483a');cu(g,'CÁCH DÙNG',230,297,60);['1. Bỏ đồ vào','2. Đóng cửa','3. Bỏ xu','4. Bấm nút'].forEach((s,i)=>cu(g,s,230,430+i*105,50,'#2a2c40','T',700));
  for(let i=0;i<4;i++){const x=480+i*150;o_(g,x,240,140,200,['#3f8fd0','#e87aa0','#4caf6a','#f0a030'][i]);o_(g,x+14,300,112,86,'#fff');cu(g,['洗衣','柔軟','潔白','清香'][i],x+70,345,44,['#1f56a8','#b03a6a','#2a6a3a','#a85a10'][i],FTQ);}
  o_(g,480,470,420,170,'#1a2230');cu(g,'0:35',690,560,130,'#7dff9a');o_(g,480,660,420,170,'#1a2230');cu(g,'E - 3',690,750,120,'#ff6a5a');},
 dung(L){phongHop(L,{x:2.7,z:5,h:3.0,t:'#e6f1f2',s:'#cfdde0',sm:.3,tr_:'#f4f8f8',c:[-2.45,1.15,-1.35,2.15]});for(const x of[-2.47,-1.92,-1.38])L.hop(x,1.15,4.98,x+.05,2.15,5.06,'#8fa4b0');L.hop(-2.55,1.09,4.9,-1.25,1.15,5.1,'#c8d4d8');
  L.hop(-2.7,.95,4.975,2.7,1.05,5,'#1f8fa8');for(const[a,b]of[[-2.7,-2.675],[2.675,2.7]])L.hop(a,.95,-1,b,1.05,5,'#1f8fa8');L.hop(-1.05,2.36,4.93,2.45,2.86,5,'#1f8fa8');bien(L,-1.03,2.38,4.92,2.43,2.84,uv(0,0,1400,220),1,'#f4ffff');
  // dãy máy giặt cửa tròn, máy sấy đặt trên
  const may=(x,y,c,bao)=>{L.hop(x,y,4.12,x+.80,y+.92,4.92,c,0,{b:1});L.hop(x,y+.74,4.105,x+.80,y+.92,4.12,mix(c,'#6a8aa0',.35));const X=x+.40,Y=y+.38;L.ong([X,Y,4.12],[X,Y,4.055],.30,.285,'#aeb9c4',0,30);L.ong([X,Y,4.056],[X,Y,4.045],.235,.235,'#24344e',0,28);L.mem(X-.07,Y-.09,4.05,.10,.055,.02,'#e87aa0',0,1);L.mem(X+.08,Y-.05,4.05,.09,.06,.02,'#f5f2e6',0,1);L.mem(X-.06,Y+.10,4.04,.055,.025,.012,'#9fd0ee',0,1);L.hop(X+.245,Y-.05,4.03,X+.285,Y+.05,4.07,'#5a6678');
   bien(L,x+.10,y+.775,4.10,x+.38,y+.89,bao?uv(480,660,420,170):uv(480,470,420,170));for(const k of[.50,.60,.70])L.ong([x+k,y+.83,4.105],[x+k,y+.83,4.085],.030,.030,k===.7?'#e2483a':'#f4f6f8',0,14);};
  L.hop(-1.0,0,4.1,2.55,.10,4.95,'#8b98a4');for(let i=0;i<4;i++)may(-.98+i*.88,.10,i%2?'#f4f7f9':'#e9eef2',i===1);for(let i=2;i<4;i++)may(-.98+i*.88,1.05,'#dfe8ee');
  // kệ bột giặt trên hai máy trái
  L.hop(-.95,1.42,4.62,.72,1.46,4.98,'#c98c50',3);for(let i=0;i<8;i++){const k=i%4;L.hop(-.90+i*.20,1.46,4.70,-.75+i*.20,1.70+.04*(i%3),4.86,'#ffffff',0,{u:uv(480+k*150,240,140,200)});}L.hop(-.98,1.02,4.2,.76,1.06,4.9,'#c98c50',3);
  bien(L,-.80,1.78,4.96,-.36,2.32,uv(0,240,460,620),0);
  // giỏ đồ, ghế dài, cây lau, móc áo
  const R=sr(6),gio=(x,z,c)=>{L.tien(x,0,z,[[.19,0],[.26,.36],[.28,.36],[.28,.40],[.25,.40]],c,4,{n:26});['#f5f2e6','#7fb4d8','#e88a9a','#ffd35a','#8fc07a'].forEach((k,i)=>L.mem(x+(R()-.5)*.24,.42+R()*.07,z+(R()-.5)*.2,.13,.07,.11,k,0,.8));L.b.push([[x-.24,0,z-.24],[x+.24,.45,z+.24]]);};gio(1.35,2.95,'#e8b45a');gio(-1.95,2.45,'#5fa8b8');
  L.hop(-2.65,.38,3.1,-2.2,.44,4.5,'#c98c50',3,{b:1});for(const z of[3.2,4.35])L.hop(-2.58,0,z,-2.27,.38,z+.06,'#6a7484');L.ong([2.45,.0,2.7],[2.62,1.45,2.8],.016,.016,'#c98c50',0,7);L.mem(2.44,.05,2.68,.13,.05,.08,'#7fb4d8',0,.8);L.tien(2.25,0,2.95,[[.14,0],[.18,.28],[.19,.28]],'#e2483a',0,{n:20});
  L.ong([-2.6,2.52,3.6],[-1.15,2.52,3.6],.012,.012,'#8b98a4',0,6);[['#f5f2e6',-2.35],['#ffb3c6',-1.98],['#7fb4d8',-1.62]].forEach(([c,x])=>{L.vai(x-.14,x+.14,2.05,2.48,3.6,.012,1.4,c);L.hop(x-.24,2.32,3.59,x+.24,2.47,3.61,c);});
  for(const x of[-1.3,1.2])L.hop(x-.6,2.96,2.0,x+.6,3.0,2.26,'#ffffff',6);chauCay(L,-2.35,4.72,.7);}};
KHO.nha_ba_chu={ten:'Nhà bà chủ, phòng khách',kenh:'duhoc',buoi:['nha'],den:[.75,2.7,1.5],sang:2.5,troi:1,loc:'dem',nui:0,cam:{y:1.38},cs:.5,cw:[2.0,1.6,4.9],thu:['ba_chu',.1,2.75,-.1],hat:['bui'],hoi:[[-.62,.62,2.95,.8]],quang:[[.15,2.4,2.7,1.2,'255,205,130',.4],[-2.05,1.32,3.9,.7,'255,190,100',.5]],
 anh(g){o_(g,0,0,420,900,'#e9d8b0');o_(g,30,60,360,780,'#fdf8ea');cu(g,'平',210,230,210,'#2a1c22',FTQ);cu(g,'安',210,450,210,'#2a1c22',FTQ);cu(g,'喜樂',210,680,130,'#b5322c',FTQ);
  o_(g,440,0,520,680,'#fff');o_(g,440,0,520,170,'#c8362c');cu(g,'12',700,88,120);g.strokeStyle='#d8d0c4';g.lineWidth=4;for(let i=0;i<31;i++)cu(g,String(i+1),480+(i%7)*73,240+(i/7|0)*85,40,i%7===6?'#c8362c':'#4a3b4a','T',700);
  o_(g,980,0,520,360,'#8a5a30');o_(g,1010,30,460,300,'#bcd8e8');[['#c24a54',1120],['#3f6fb0',1240],['#e8b45a',1360]].forEach(([c,x])=>{o_(g,x-55,215,110,115,c);g.fillStyle='#f3c7a2';g.beginPath();g.ellipse(x,165,44,52,0,0,7);g.fill();g.fillStyle='#2a1c22';g.beginPath();g.ellipse(x,132,48,32,0,0,7);g.fill();});
  g.fillStyle='#fffdf5';g.beginPath();g.arc(1180,620,200,0,7);g.fill();g.lineWidth=26;g.strokeStyle='#7a4630';g.stroke();for(let i=0;i<12;i++){const a=i*.5236;g.fillStyle='#3a2430';g.beginPath();g.arc(1180+Math.sin(a)*150,620-Math.cos(a)*150,i%3?9:17,0,7);g.fill();}g.lineCap='round';g.lineWidth=18;g.strokeStyle='#3a2430';g.beginPath();g.moveTo(1180,620);g.lineTo(1115,560);g.moveTo(1180,620);g.lineTo(1255,500);g.stroke();},
 dung(L){phongHop(L,{x:2.6,z:5,h:3.0,t:'#ead2a8',s:'#b9784c',sm:2,c:[1.35,1.0,2.35,2.2]});for(const x of[1.33,1.82,2.32])L.hop(x,1.0,4.98,x+.05,2.2,5.06,'#7a4a2c',3);L.hop(1.25,.94,4.9,2.45,1.0,5.1,'#7a4a2c',3);L.hop(1.05,2.32,4.86,2.58,2.36,4.90,'#5a3424',3);L.vai(1.08,1.46,.75,2.32,4.86,.035,4,'#c25a4a');L.vai(2.22,2.56,.75,2.32,4.86,.035,4,'#c25a4a');
  // ghế sô pha
  const sf='#4f8a7a';L.mem(-.35,.30,4.35,1.12,.22,.42,sf,0,.25);L.mem(-.35,.72,4.70,1.14,.40,.16,sf,0,.28);for(const x of[-1.45,.75])L.mem(x,.46,4.38,.15,.30,.44,mix(sf,'#1f3a44',.2),0,.35);for(const x of[-.88,-.35,.18])L.mem(x,.50,4.28,.26,.09,.34,mix(sf,'#ffffff',.14),0,.35);L.mem(-1.05,.78,4.42,.20,.19,.08,'#e8b45a',4,.5);L.mem(.40,.78,4.42,.20,.19,.08,'#d8604a',0,.5);L.b.push([[-1.6,0,3.95],[.9,.9,4.9]]);L.vai(-.75,.05,.86,1.13,4.52,.006,2,'#fbf6ec');
  // mèo nằm trên ghế
  L.mem(.02,.665,4.22,.19,.085,.11,'#f0a04a',0,.9);L.mem(-.16,.72,4.16,.085,.075,.075,'#f0a04a',0,1);for(const k of[-.05,.045])L.ong([-.16+k,.77,4.16],[-.16+k*1.25,.835,4.16],.028,.004,'#f0a04a',0,7);L.ong([.18,.64,4.16],[.05,.62,4.08],.028,.02,'#e08a34',0,8);for(const k of[-.03,.03])L.hop(-.16+k-.012,.725,4.082,-.16+k+.012,.732,4.088,'#3a2420');
  // bàn trà
  L.mem(-.55,.40,3.05,.62,.035,.32,'#8a4a2c',3,.3);for(const[a,b]of[[-1.0,2.85],[-.1,2.85],[-1.0,3.25],[-.1,3.25]])L.ong([a,0,b],[a,.38,b],.03,.035,'#6a3a24',3,8);L.b.push([[-1.15,0,2.75],[.05,.45,3.35]]);L.tien(-.62,.435,2.98,[[.05,0],[.09,.05],[.085,.10],[.03,.13],[.015,.15],[0,.15]],'#a0432c',0,{n:20});L.ong([-.54,.50,2.98],[-.46,.55,2.98],.018,.012,'#a0432c',0,7);for(const[a,b]of[[-.35,2.92],[-.28,3.12],[-.85,2.9]])L.tien(a,.435,b,[[.028,0],[.045,.05],[.040,.05],[.0,.035]],'#fbf6ec',0,{n:14});L.tien(-.92,.435,3.14,[[.06,0],[.13,.05],[.12,.05]],'#6fa0b8',0,{n:18});for(const[a,b]of[[0,0],[.06,.03],[-.05,.04]])L.mem(-.92+a,.50,3.14+b,.045,.042,.045,'#f0902e',0,1);
  // tủ điện thoại bàn + đèn
  L.hop(-2.5,0,3.55,-1.72,.72,4.25,'#8a5230',3,{b:1});for(const y of[.12,.42])L.hop(-2.42,y,3.535,-1.80,y+.24,3.55,'#a4683c',3);for(const y of[.24,.54])L.mem(-2.11,y,3.52,.03,.015,.015,'#e8c25a',0,1);L.mem(-1.98,.76,3.75,.14,.045,.11,'#c8362c',0,.4);L.mem(-1.98,.835,3.75,.16,.028,.035,'#c8362c',0,.6);L.tien(-2.2,.72,3.98,[[.08,0],[.08,.02],[.018,.04],[.018,.36]],'#e8c25a',0,{n:16});L.tien(-2.2,1.05,3.98,[[.19,.0],[.12,.22]],'#ffdc94',6,{n:24});
  // tivi, tranh, lịch, đồng hồ
  L.hop(1.25,0,4.35,2.5,.55,4.9,'#8a5230',3,{b:1});L.hop(1.45,.57,4.52,2.3,1.02,4.58,'#20222e');L.hop(1.49,.61,4.51,2.26,.98,4.52,'#7fb8d8',6);
  bien(L,-1.28,1.40,4.97,-.80,2.42,uv(0,0,420,900),0);L.ong([-1.32,2.43,4.96],[-.76,2.43,4.96],.02,.02,'#7a4630',3,7);bien(L,-.45,1.55,4.97,.38,2.12,uv(980,0,520,360),0);bien(L,.62,1.42,4.97,1.0,1.92,uv(440,0,520,680),0);bien(L,.56,2.10,4.965,1.02,2.56,uv(960,400,440,440),0,'#ffffff');
  L.tien(.15,.0,2.4,[[.95,.0],[.95,.014],[.80,.015],[.0,.015]],['#c25a4a','#c25a4a','#e8cf9a','#e8cf9a'],4,{n:50});chauCay(L,-1.65,4.65,1.25);chauCay(L,2.3,3.55,1.0,'dao');for(const a of[1.35,1.52])L.mem(a,.035,3.35,.055,.03,.12,'#d8604a',0,.7);
  L.tien(.15,2.42,2.7,[[.28,0],[.24,.10],[.08,.17],[.02,.18]],['#ffe6b0','#f7d088','#e8b04c'],6);L.hop(.144,2.58,2.694,.156,3.0,2.706,'#3a2420');}};

// ĐỒ VẬT CẦM TAY VÀ ĐỒ TỰ VẼ.
// Mỗi đồ: {ten, goi[], cam, ve(L,A)}. Đơn vị mét, người cao 1,9. x: phải người xem, y: lên, z dương: ra xa người xem. Gốc (0,0,0) là chỗ tay nắm; đồ đặt đất thì gốc ở giữa đáy.
// cam: 'mot' một tay · 'hai' hai tay · 'dai' vật dài dựng đứng · 'xach' xách bên hông · 'keo' kéo dưới đất · 'dat' đặt dưới đất
class VeVat{constructor(N){const g=this.g=N.g;this.N=N;this.at=cvs(1024,1024);this.o=0;this.P=new Phong(N,{v:new Array(36).fill(0),b:[],s:[]},this.at,[-1.2,3.2,-1]);this.b=g.createBuffer();this.vao=g.createVertexArray();g.bindVertexArray(this.vao);g.bindBuffer(g.ARRAY_BUFFER,this.b);[[0,3,0],[1,3,12],[2,3,24],[3,2,36],[4,1,44]].forEach(q=>{g.enableVertexAttribArray(q[0]);g.vertexAttribPointer(q[0],q[1],g.FLOAT,false,48,q[2]);});g.bindVertexArray(null);this.kho={};}
 // ô chữ trên tấm chữ chung: trả về toạ độ để dán lên mặt phẳng
 o_(ve,w=1,h=1){const i=this.o++%16,x=(i%4)*256,y=(i/4|0)*256,g=this.at.getContext('2d');g.save();g.translate(x,y);g.beginPath();g.rect(0,0,256,256);g.clip();g.clearRect(0,0,256,256);g.fillStyle='#fff';g.fillRect(0,0,256,256);g.textAlign='center';g.textBaseline='middle';ve(g);g.restore();this.moi=1;const e=2;return[(x+e)/1024,(y+e)/1024,(x+256-e)/1024,(y+256-e)/1024];}
 luoi(id){if(this.kho[id])return this.kho[id];const D=VAT[id],L=new Luoi();D.ve(L,f=>this.o_(f));return this.kho[id]=Float32Array.from(L.v);}
 // v: lưới; f: điểm (x,y,z) -> thế giới; che: [vải sâu người, vải sâu phòng]
 ve(cam,v,f,fn,o={}){const g=this.g,w=this.N.c.width,h=this.N.c.height,P=this.P,n=v.length/12,q=new Float32Array(v.length);let b=[1e9,1e9,-1e9,-1e9];q.set(v);for(let i=0;i<n;i++){const k=i*12,p=f([v[k],v[k+1],v[k+2]]),m=fn([v[k+3],v[k+4],v[k+5]]);for(let j=0;j<3;j++){q[k+j]=p[j];q[k+3+j]=m[j];}const Q_=camQ(cam,p),s=cam.f/Math.max(.15,Q_[2]),X=w/2+Q_[0]*s,Y=cam.hor-Q_[1]*s;b=[Math.min(b[0],X),Math.min(b[1],Y),Math.max(b[2],X),Math.max(b[3],Y)];}
  const x0=Math.max(0,Math.floor(b[0]-8)),y0=Math.max(0,Math.floor(b[1]-8)),x1=Math.min(w,Math.ceil(b[2]+8)),y1=Math.min(h,Math.ceil(b[3]+8));if(x1<=x0||y1<=y0)return null;if(this.moi){this.N.anh(P.tA,this.at);this.moi=0;}
  const U=n=>g.getUniformLocation(P.p,n);g.useProgram(P.p);g.bindFramebuffer(g.FRAMEBUFFER,P.fb);g.viewport(0,0,w,h);g.disable(g.SCISSOR_TEST);g.enable(g.DEPTH_TEST);g.clearBufferfv(g.COLOR,0,[0,0,0,0]);g.clearBufferfv(g.COLOR,1,[.5,.5,.5,60]);g.clearBufferfv(g.DEPTH,0,[1]);g.enable(g.SCISSOR_TEST);g.scissor(x0,h-y1,x1-x0,y1-y0);const B=o.B||{};
  g.uniform3f(U('CAM'),cam.x,cam.y,cam.z);g.uniformMatrix3fv(U('CR'),false,camM(cam));g.uniform1f(U('F'),cam.f);g.uniform1f(U('HOR'),cam.hor);g.uniform2f(U('R'),w,h);g.uniform3fv(U('LP'),[0,9,0]);for(const[k,x]of[['LS',0],['NEO',0],['CS',0],['T',0],['NG',.92],['FK',0]])g.uniform1f(U(k),x);g.uniform3fv(U('CW'),[0,9,0]);const M=B.MS||[1,1,1],m=B.MB||[.8,.8,1];for(const[k,x]of[['SD',chuan(B.huong||[-.4,.6,-.65])],['SUN',M.map((a,i)=>Math.max(.04,(a-m[i]*.86)*.9))],['AMB',m.map(a=>a*.97)],['FOG',[1,1,1]],['TROI',[1,1,1]]])g.uniform3fv(U(k),x);g.uniform1i(U('NB'),0);g.uniform1i(U('NS'),0);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,P.tA);g.uniform1i(U('AT'),0);
  g.bindVertexArray(this.vao);g.bindBuffer(g.ARRAY_BUFFER,this.b);g.bufferData(g.ARRAY_BUFFER,q,g.DYNAMIC_DRAW);g.drawArrays(g.TRIANGLES,0,n);g.bindVertexArray(null);g.disable(g.DEPTH_TEST);
  g.useProgram(P.e);g.bindFramebuffer(g.FRAMEBUFFER,null);const V=n=>g.getUniformLocation(P.e,n);g.disable(g.SCISSOR_TEST);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.enable(g.SCISSOR_TEST);[['C',P.tC],['N',P.tN],['ND',o.nguoi||this.N.tN0],['NP',o.phong||o.nguoi||this.N.tN0]].forEach(([k,t],i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(V(k),i);});g.uniform2f(V('R'),w,h);g.uniform1f(V('W'),o.vien||4);g.uniform1f(V('OC'),o.nguoi?1:0);g.drawArrays(g.TRIANGLES,0,3);g.disable(g.SCISSOR_TEST);g.finish();return this.N.c;}}
const VAT={},vat=(id,ten,goi,cam,ve,o={})=>VAT[id]={id,ten,goi:[ten,...goi].map(s=>s.normalize('NFC').toLowerCase()),cam,ve,...o};
const mpA=(L,x0,y0,z,x1,y1,u,c='#ffffff')=>L.mat([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],c,5,[[u[0],u[3]],[u[2],u[3]],[u[2],u[1]],[u[0],u[1]]]);
const dongKe=(g,n,c='#8a86a0')=>{g.fillStyle=c;for(let i=0;i<n;i++)g.fillRect(28,84+i*28,200-(i%3)*34,7);};
vat('giay','tờ giấy',['giấy','tờ đơn','đơn','hồ sơ','hợp đồng','giấy tờ','tờ hướng dẫn','bài thi','bài kiểm tra','danh sách','kịch bản','tờ lịch'],'hai',(L,A)=>{L.hop(-.16,-.10,-.004,.16,.34,.004,'#fffdf4');mpA(L,-.158,-.098,-.006,.158,.338,A(g=>{g.fillStyle='#c8362c';g.fillRect(56,30,144,20);dongKe(g,6);}));});
vat('sach','quyển sách',['sách','quyển vở','vở','giáo trình','từ điển','truyện','cuốn sách','sổ','quyển sổ','nhật ký'],'hai',(L,A)=>{const u=A(g=>{g.fillStyle='#2f6fb8';g.fillRect(0,0,256,256);g.fillStyle='#ffd35a';g.fillRect(40,56,176,14);g.fillRect(40,176,176,14);g.fillStyle='#fff';g.font='900 58px T';g.fillText('SÁCH',128,126);});for(const s of[-1,1]){L.mat([[0,-.08,-.03],[s*.21,-.08,.03],[s*.21,.22,.03],[0,.22,-.03]],'#ffffff',5,(m=>[[m,u[3]],[s>0?u[2]:u[0],u[3]],[s>0?u[2]:u[0],u[1]],[m,u[1]]])((u[0]+u[2])/2));L.mat([[0,-.07,-.012],[s*.20,-.07,.012],[s*.20,.23,.012],[0,.23,-.012]],'#fffdf4');}});
vat('tien','tiền',['tờ tiền','xấp tiền','tiền mặt','tiền lương','phong bao','lì xì','ví tiền','học phí'],'mot',(L,A)=>{const u=A(g=>{g.fillStyle='#8fd0a0';g.fillRect(0,0,256,256);g.lineWidth=14;g.strokeStyle='#3a8a5a';g.strokeRect(14,14,228,228);g.fillStyle='#fff';g.beginPath();g.ellipse(128,128,58,74,0,0,7);g.fill();g.fillStyle='#2a6a42';g.font='900 74px T';g.fillText('$',128,134);});[[-.34,-.02],[0,-.03],[.34,-.04]].forEach(([a,z],i)=>{const c=Math.cos(a),s=Math.sin(a),q=(x,y)=>[x*c+y*s,-x*s+y*c+.0,z];L.mat([q(-.085,-.02),q(.085,-.02),q(.085,.32),q(-.085,.32)],'#ffffff',5,[[u[0],u[1]],[u[0],u[3]],[u[2],u[3]],[u[2],u[1]]]);});});
vat('phong_bi','phong bì',['lá thư','bức thư','thư','thiệp','giấy mời','thư báo'],'mot',(L,A)=>{L.hop(-.17,-.05,-.008,.17,.17,.008,'#fbf0d8');mpA(L,-.168,-.048,-.010,.168,.168,A(g=>{g.fillStyle='#fbf0d8';g.fillRect(0,0,256,256);g.lineWidth=9;g.strokeStyle='#b08a5a';g.beginPath();g.moveTo(0,0);g.lineTo(128,140);g.lineTo(256,0);g.stroke();g.fillStyle='#d8362c';g.beginPath();g.arc(128,140,30,0,7);g.fill();}));});
vat('giay_khen','bằng khen',['bằng tốt nghiệp','tấm bằng','giấy khen','bằng','giấy báo','giấy báo nhập học','học bổng'],'hai',(L,A)=>{L.hop(-.27,-.08,-.01,.27,.30,.01,'#8a5a30');mpA(L,-.25,-.06,-.013,.25,.28,A(g=>{g.fillStyle='#fffbe8';g.fillRect(0,0,256,256);g.lineWidth=12;g.strokeStyle='#d8a83a';g.strokeRect(12,12,232,232);g.fillStyle='#c8362c';g.font='900 42px T';g.fillText('CHÚC MỪNG',128,74,216);dongKe(g,0);g.fillStyle='#6a6478';for(let i=0;i<3;i++)g.fillRect(48,112+i*26,160,8);g.fillStyle='#d8362c';g.beginPath();g.arc(190,206,22,0,7);g.fill();}));});
vat('buc_anh','bức ảnh',['tấm ảnh','ảnh','tranh','bức tranh','khung ảnh','tờ rơi','bản đồ'],'hai',(L,A)=>{L.hop(-.19,-.08,-.01,.19,.24,.01,'#7a4a2c');mpA(L,-.165,-.055,-.013,.165,.215,A(g=>{g.fillStyle='#9fd4ee';g.fillRect(0,0,256,256);g.fillStyle='#7dba5e';g.fillRect(0,176,256,80);[['#8f3f8a',86],['#3f6fb0',170]].forEach(([c,x])=>{g.fillStyle=c;g.fillRect(x-36,140,72,90);g.fillStyle='#f3c7a2';g.beginPath();g.arc(x,104,38,0,7);g.fill();g.fillStyle='#2a1c22';g.beginPath();g.arc(x,90,38,3.14,0);g.fill();});}));});
vat('tui','túi xách',['túi','cái túi','cặp','cặp sách','túi vải','túi quần áo','túi du lịch'],'xach',L=>{L.mem(0,-.36,0,.21,.19,.09,'#a8623a',0,.35);L.hop(-.20,-.26,-.095,.20,-.20,-.085,'#7a4226');L.mem(0,-.23,-.10,.03,.025,.012,'#f0c25a',0,.6);for(const z of[-.05,.05]){L.ong([-.11,-.19,z],[-.07,-.01,z*.3],.014,.014,'#7a4226',0,7);L.ong([.11,-.19,z],[.07,-.01,z*.3],.014,.014,'#7a4226',0,7);L.ong([-.07,-.01,z*.3],[.07,-.01,z*.3],.014,.014,'#7a4226',0,7);}});
vat('tui_do','túi đồ',['túi ni lông','túi ni-lông','bịch','túi thức ăn','túi rau','túi hoa quả','đồ ăn','đồ siêu thị','túi rác','cơm hộp'],'xach',L=>{L.mem(0,-.34,0,.18,.20,.13,'#f4f6fa',0,.6);for(const s of[-1,1])L.ong([s*.09,-.18,0],[s*.03,0,0],.022,.014,'#f4f6fa',0,8);L.mem(-.06,-.17,0,.05,.10,.05,'#5fae4a',0,.8);L.mem(.05,-.16,.02,.055,.055,.055,'#e8453a',0,1);L.mem(.09,-.20,-.03,.045,.045,.045,'#f0a23e',0,1);});
vat('vali','vali',['cái vali','hành lý','va li'],'keo',L=>vali(L,0,0,'#e08a2c',.66));
vat('riu','rìu',['cái rìu','chiếc rìu','lưỡi rìu'],'dai',L=>{const n0=L.v.length;rin(L,'#c9ccd6');for(let i=n0;i<L.v.length;i+=12)L.v[i+1]-=.24;});
vat('riu_vang','rìu vàng',['chiếc rìu vàng','rìu bằng vàng','lưỡi rìu vàng'],'dai',L=>{const n0=L.v.length;rin(L,'#ffc72e','#ffe08a');for(let i=n0;i<L.v.length;i+=12)L.v[i+1]-=.24;});
vat('riu_bac','rìu bạc',['chiếc rìu bạc','rìu bằng bạc'],'dai',L=>{const n0=L.v.length;rin(L,'#e8eefa','#ffffff');for(let i=n0;i<L.v.length;i+=12)L.v[i+1]-=.24;});
function rin(L,c,c2){L.ong([0,-.42,0],[0,.52,0],.024,.028,'#9a6638',3,9);const q=(x,y,z)=>[x,y,z];for(const z of[-.028,.028])L.mat([q(-.03,.30,z),q(.24,.20,z*.15),q(.27,.52,z*.15),q(-.03,.46,z)],c);L.mat([q(-.03,.46,-.028),q(.27,.52,-.004),q(.27,.52,.004),q(-.03,.46,.028)],c2||c);L.mat([q(-.03,.30,-.028),q(.24,.20,-.004),q(.24,.20,.004),q(-.03,.30,.028)],c);L.hop(-.10,.33,-.035,.02,.44,.035,mix(c,'#2a2a44',.25));}
vat('gay','cây gậy',['gậy','gậy chống','khúc gỗ','cây sào','đòn gánh'],'dai',L=>{L.ong([0,-.62,0],[0,.50,0],.026,.032,'#8a5a30',3,9);L.mem(0,.54,0,.055,.055,.055,'#a8713f',3,.9);});
vat('gay_phep','gậy phép',['đũa thần','gậy thần','phất trần','quyền trượng'],'dai',L=>{L.ong([0,-.62,0],[0,.52,0],.022,.028,'#c98c50',3,9);L.mem(0,.62,0,.085,.085,.085,'#ffe27a',6,1);for(let i=0;i<4;i++){const a=i*1.571;L.ong([0,.50,0],[Math.cos(a)*.10,.60,Math.sin(a)*.10],.016,.008,'#e8b43a',0,7);}});
vat('choi','cây chổi',['chổi','cây lau nhà','cây lau'],'dai',L=>{L.ong([0,-.30,0],[0,.62,0],.018,.018,'#c98c50',3,8);L.tien(0,-.62,0,[[.15,0],[.11,.18],[.045,.32]],'#e8b84a',11,{n:18});L.hop(-.06,-.36,-.05,.06,-.32,.05,'#c8362c');});
vat('kiem','thanh kiếm',['kiếm','thanh gươm','gươm','đao'],'dai',L=>{L.hop(-.028,.08,-.008,.028,.72,.008,'#dfe6f2');L.mat([[-.028,.72,0],[.028,.72,0],[0,.80,0],[0,.80,0]],'#dfe6f2');L.hop(-.11,.05,-.03,.11,.09,.03,'#e8b43a');L.ong([0,-.14,0],[0,.06,0],.022,.022,'#7a2f2a',0,8);L.mem(0,-.16,0,.035,.035,.035,'#e8b43a',0,1);});
vat('o','cái ô',['ô','cây dù','dù','chiếc ô'],'dai',L=>{L.ong([0,-.10,0],[0,1.18,0],.014,.014,'#5a4038',0,8);const n=16,C=['#e2483a','#fff3dc'];for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=(t,r,y)=>[Math.cos(t)*r,y,Math.sin(t)*r*.9],R=[[.0,1.16],[.36,1.06],[.62,.86]];for(let j=0;j<2;j++)L.mat([p(a,R[j+1][0],R[j+1][1]),p(b,R[j+1][0],R[j+1][1]),p(b,R[j][0]+.001,R[j][1]),p(a,R[j][0]+.001,R[j][1])],C[(i>>1)%2]);}L.ong([0,1.15,0],[0,1.25,0],.016,.004,'#5a4038',0,7);});
vat('can_cau','cần câu',['cần câu cá'],'dai',L=>{L.ong([0,-.30,0],[.30,1.05,-.1],.020,.006,'#b8864a',3,8);L.ong([.30,1.05,-.1],[.34,.10,-.2],.003,.003,'#e8ecf4',0,4);L.mem(.34,.08,-.2,.025,.035,.025,'#e2483a',0,1);});
vat('hoa','bó hoa',['hoa','bông hoa','bông hồng','hoa hồng'],'mot',L=>{const n0=L.v.length;L.tien(0,-.12,0,[[.03,0],[.14,.30]],'#ffd0dc',0,{n:16});const R=sr(4);for(let i=0;i<11;i++){const a=R()*6.28,q=R()*.13,x=Math.cos(a)*q,z=Math.sin(a)*q*.7,y=.24+R()*.08;L.mem(x,y,z,.055,.050,.055,['#e8365a','#ff8fb0','#ffd35a','#ffffff'][i%4],0,.8);L.mem(x,y+.035,z-.02,.022,.018,.022,'#fff0b0',0,1);}for(let i=0;i<7;i++){const a=i*.9;L.la([Math.cos(a)*.15,.18+R()*.05,Math.sin(a)*.1],[0,.3,-1],.13,'#4d9a4c',0,R,.5);}for(let i=n0;i<L.v.length;i+=12)for(let j=0;j<2;j++)L.v[i+j]=L.v[i+j]*.85-(j?.07:0);});
vat('hop_qua','hộp quà',['món quà','quà','gói quà','hộp','cái hộp','thùng','thùng hàng','hộp hàng','gói hàng','đơn hàng','bưu kiện','thùng giấy'],'hai',L=>{L.hop(-.19,-.08,-.14,.19,.20,.14,'#e2483a');L.hop(-.20,.18,-.15,.20,.24,.15,'#f0685a');L.hop(-.03,-.085,-.153,.03,.245,.153,'#ffd35a');for(const s of[-1,1])L.mem(s*.065,.285,0,.065,.04,.03,'#ffd35a',0,.9);});
vat('banh','bánh sinh nhật',['bánh kem','cái bánh','bánh','bánh chưng','bánh ga tô'],'hai',L=>{L.tien(0,-.03,0,[[.22,0],[.24,.02],[0,.021]],'#e8ecf4',0,{n:30});L.tien(0,.0,0,[[.19,0],[.19,.14],[0,.14]],'#ffe6ee',0,{n:30});for(let i=0;i<10;i++){const a=i*.6283;L.mem(Math.cos(a)*.16,.15,Math.sin(a)*.16,.03,.025,.03,'#ff8fb0',0,1);}for(const x of[-.07,0,.07]){L.ong([x,.14,0],[x,.26,0],.011,.011,'#7fc4f0',0,7);L.mem(x,.29,0,.014,.028,.014,'#ffcf4a',6,1);}});
vat('coc','cốc nước',['cốc','ly nước','ly','chén trà','cốc trà','trà sữa','cà phê','cốc cà phê','lon nước','chai nước','bình nước'],'mot',L=>{L.tien(0,-.06,0,[[.050,0],[.068,.20],[.060,.20],[0,.17]],['#ffffff','#ffffff','#b8794a','#b8794a'],0,{n:22});L.hop(-.004,.12,-.004,.012,.32,.008,'#e2483a');L.tien(0,.02,0,[[.058,0],[.064,.07]],'#e8a24a',0,{n:22});});
vat('chia_khoa','chìa khóa',['chùm chìa khóa','chiếc chìa khóa'],'mot',L=>{L.tien(0,.10,0,[[.055,-.015],[.055,.015]],'#f0b83a',0,{n:18});L.ong([0,.02,0],[0,.08,0],.004,.004,'#c9ccd6',0,5);L.ong([-.06,.12,-.02],[.06,.12,-.02],.05,.05,'#f0b83a',0,16);L.hop(.05,.105,-.03,.24,.135,-.01,'#f0b83a');for(const x of[.16,.21])L.hop(x,.06,-.03,x+.025,.11,-.01,'#f0b83a');});
vat('may_anh','máy ảnh',['camera','máy quay'],'hai',L=>{L.hop(-.14,-.05,-.05,.14,.13,.05,'#2a2c3a');L.hop(-.14,.06,-.052,.14,.13,.052,'#c9ccd6');L.hop(-.05,.13,-.04,.05,.17,.04,'#2a2c3a');L.ong([0,.03,-.05],[0,.03,-.13],.07,.065,'#3a3e50',0,20);L.ong([0,.03,-.128],[0,.03,-.134],.048,.048,'#6fb0e0',0,18);L.hop(.08,.13,-.02,.11,.15,.01,'#e2483a');});
vat('laptop','máy tính',['laptop','máy tính xách tay','máy tính bảng'],'hai',L=>{L.hop(-.22,-.02,-.02,.22,.005,.24,'#aeb6c4');L.mat([[-.22,0,-.02],[.22,0,-.02],[.22,.28,-.10],[-.22,.28,-.10]],'#c9d0dc');L.mem(0,.14,-.066,.03,.03,.006,'#ffffff',0,1);});
vat('gio','cái giỏ',['giỏ','cái rổ','rổ','giỏ hoa quả','cái rá','gánh','giỏ rau'],'xach',L=>{L.tien(0,-.40,0,[[.13,0],[.20,.20],[.21,.20],[.19,.20]],'#c98c4a',4,{n:24});const R=sr(9);for(let i=0;i<8;i++)L.mem((R()-.5)*.24,-.19+R()*.04,(R()-.5)*.2,.055,.055,.055,['#e8453a','#f0a23e','#6fb04a'][i%3],0,1);for(let i=0;i<8;i++){const a=i/8*Math.PI,b=(i+1)/8*Math.PI;L.ong([Math.cos(a)*.18,-.21+Math.sin(a)*.21,0],[Math.cos(b)*.18,-.21+Math.sin(b)*.21,0],.014,.014,'#a8703a',0,7);}});
vat('xo','xô nước',['xô','cái xô','thùng nước','gàu nước'],'xach',L=>{L.tien(0,-.42,0,[[.13,0],[.18,.26],[.17,.26],[0,.23]],['#4f8fd0','#4f8fd0','#8fd0f0','#8fd0f0'],0,{n:24});for(const s of[-1,1])L.ong([s*.175,-.17,0],[0,.0,0],.008,.008,'#c9ccd6',0,6);});
vat('den_long','đèn lồng',['đèn','lồng đèn','đèn ông sao','cái đèn','ngọn đèn','đèn dầu','đuốc'],'xach',L=>{L.ong([0,0,0],[0,-.12,0],.008,.008,'#7a4a2c',0,6);denLong(L,0,-.27,0,.95,0);});
vat('ca','con cá',['cá','cá chép','con tôm'],'hai',L=>{L.mem(0,.03,0,.22,.085,.06,'#f0843a',0,1);L.mem(-.13,.04,-.035,.022,.022,.02,'#ffffff',0,1);L.mem(-.135,.04,-.05,.011,.011,.01,'#1a1420',0,1);for(const s of[-1,1])L.mat([[.19,.03,0],[.34,.03+s*.13,0],[.30,.03+s*.02,0],[.20,.035,0]],'#e8602a');L.mat([[-.04,.10,0],[.10,.10,0],[.07,.19,0],[-.01,.17,0]],'#e8602a');});
vat('qua','quả táo',['quả','trái cây','quả cam','quả khế','quả thị','quả bưởi','củ khoai','quả xoài'],'mot',L=>{L.mem(0,.05,0,.095,.088,.095,'#e8382c',0,1);L.ong([0,.13,0],[.015,.18,0],.008,.006,'#6a4630',0,6);L.la([.05,.165,-.01],[0,.3,-1],.09,'#5fae4a',0,sr(2),.5);});
vat('but','cây bút',['bút','cái bút','bút chì','cọ vẽ','phấn'],'mot',L=>{L.ong([0,-.05,0],[-.05,.26,-.02],.016,.016,'#2f6fd8',0,8);L.ong([0,-.05,0],[.012,-.11,.004],.016,.002,'#1a2030',0,8);});
vat('mic','micro',['mic','cái mic'],'mot',L=>{L.ong([0,-.12,0],[0,.14,0],.024,.032,'#2a2c3a',0,12);L.mem(0,.19,0,.058,.062,.058,'#b8bfcc',4,1);});
vat('noi_','nồi cơm',['nồi','cái nồi','chảo','mâm cơm'],'hai',L=>{L.tien(0,-.06,0,[[.17,0],[.21,.06],[.21,.18],[.19,.18],[0,.15]],['#8a94a4','#aeb8c8','#aeb8c8','#fbf6ec','#fbf6ec'],0,{n:28});for(const s of[-1,1])L.hop(s*.24-.04,.06,-.03,s*.24+.04,.09,.03,'#3a3e50');});
vat('gau_bong','gấu bông',['con gấu bông','búp bê','đồ chơi'],'hai',L=>{const c='#c98c50';L.mem(0,.02,0,.12,.13,.10,c,0,1);L.mem(0,.22,-.01,.115,.105,.10,c,0,1);for(const s of[-1,1]){L.mem(s*.09,.31,0,.042,.042,.03,c,0,1);L.mem(s*.13,.05,-.03,.05,.08,.05,c,0,1);L.mem(s*.07,-.10,-.05,.055,.06,.075,c,0,1);L.mem(s*.042,.235,-.10,.014,.016,.01,'#1a1420',0,1);}L.mem(0,.19,-.10,.045,.036,.03,'#f0d8b0',0,1);L.mem(0,.205,-.128,.014,.011,.008,'#1a1420',0,1);});
// đồ đặt dưới đất
vat('ban','cái bàn',['bàn','bàn ăn','bàn học'],'dat',L=>ban(L,0,0,.95,.6,.64));vat('ghe','cái ghế',['ghế','chiếc ghế'],'dat',L=>ghe(L,0,0,{tua:1}));vat('cay','chậu cây',['chậu hoa','cây cảnh'],'dat',L=>chauCay(L,0,0,1.1));vat('xe_may','xe máy',['chiếc xe máy'],'dat',L=>xeMay(L,0,0,'#d8453a',1));
vat('thung','đống thùng',['thùng các tông','đống hàng'],'dat',L=>{L.hop(-.35,0,-.25,.15,.40,.25,'#c79a62',1);L.hop(.17,0,-.2,.55,.30,.2,'#d0a46a',1);L.hop(-.25,.40,-.2,.15,.70,.18,'#c08e55',1);L.hop(-.13,.0,-.253,-.07,.402,.253,'#e8d9b0');});
vat('may_giat','máy giặt',['cái máy giặt'],'dat',L=>{L.hop(-.38,0,-.36,.38,.88,.36,'#f1f4f7');L.hop(-.38,.72,-.37,.38,.88,-.35,'#c3ced8');L.ong([0,.38,-.36],[0,.38,-.42],.28,.265,'#aeb9c4',0,28);L.ong([0,.38,-.42],[0,.38,-.43],.215,.215,'#24344e',0,26);L.mem(-.05,.31,-.43,.10,.05,.015,'#e87aa0',0,1);L.mem(.07,.34,-.43,.08,.05,.015,'#f5f2e6',0,1);for(const x of[.12,.21,.30])L.ong([x,.80,-.37],[x,.80,-.39],.028,.028,x>.29?'#e2483a':'#fff',0,12);});
vat('tu_lanh','tủ lạnh',['cái tủ lạnh'],'dat',L=>{L.hop(-.38,0,-.34,.38,1.62,.34,'#dfe8ee');L.hop(-.38,1.10,-.345,.38,1.12,.34,'#9aa8b4');for(const[a,b]of[[.70,1.05],[1.17,1.45]])L.hop(-.32,a,-.39,-.28,b,-.36,'#8a98a4');});
vat('xe_dap','xe đạp',['chiếc xe đạp'],'dat',L=>{const O=(x)=>{for(let i=0;i<24;i++){const a=i/24*6.2832,b=(i+1)/24*6.2832;L.ong([x+Math.cos(a)*.27,.28+Math.sin(a)*.27,0],[x+Math.cos(b)*.27,.28+Math.sin(b)*.27,0],.022,.022,'#2a2830',0,6);}for(let i=0;i<8;i++){const a=i*.785;L.ong([x,.28,0],[x+Math.cos(a)*.26,.28+Math.sin(a)*.26,0],.004,.004,'#b8bcc8',0,4);}L.mem(x,.28,0,.035,.035,.04,'#8a8e9c',0,1);};O(-.45);O(.45);const c='#2f8f8a',t=(a,b,r=.02)=>L.ong([...a,0],[...b,0],r,r,c,0,8);t([-.45,.28],[-.05,.28]);t([-.05,.28],[-.20,.72]);t([-.20,.66],[.32,.70]);t([-.05,.28],[.33,.62]);t([-.45,.28],[-.19,.66]);t([.45,.28],[.30,.80]);L.mem(-.22,.77,0,.13,.035,.07,'#2a2632',0,.6);L.ong([.30,.80,-.20],[.30,.84,.20],.014,.014,'#8a8e9c',0,7);L.hop(.36,.58,-.12,.60,.78,.12,'#c98c4a',4);L.mem(-.05,.28,0,.06,.06,.03,'#8a8e9c',0,1);});
vat('giuong','cái giường',['giường','giường bệnh'],'dat',L=>{L.hop(-1.0,.22,-.42,1.0,.32,.42,'#9aa8b4');L.mem(0,.40,0,.98,.10,.42,'#fbfdff',0,.3);L.mem(-.70,.52,0,.20,.07,.30,'#e8f2fa',0,.5);L.mem(.32,.47,0,.62,.07,.44,'#8fc8d8',0,.35);for(const x of[-.95,.95]){L.hop(x-.03,0,-.42,x+.03,.75,-.36,'#7a8896');L.hop(x-.03,0,.36,x+.03,.75,.42,'#7a8896');L.hop(x-.02,.55,-.42,x+.02,.72,.42,'#dfe8ee');}});
// ---- tìm đồ theo tên ----
const VAT_GOC=Object.keys(VAT);
// chữ chung chung: "hộp" là hộp quà, nhưng "hộp sữa" thì không phải
const CHUNG=/^(hộp|cái hộp|túi|cái túi|quả|bánh|cái bánh|đĩa|chai|lọ|hũ|thùng|bao tải|đèn|cái đèn|ngọn đèn|đồ chơi|dụng cụ|thẻ|tấm thẻ|cây đàn|đàn|bình nước|mâm|món quà|khung ảnh|bảng|cái bảng)$/,TINH=/^(nhỏ|to|lớn|bé|cũ|mới|đẹp|đỏ|xanh|vàng|trắng|đen|tím|hồng|nâu|bạc|tròn|vuông|dài|nặng|nhẹ|này|ấy|kia|đó|của|cho|về|ra|lên|xuống|vào|đi|đến|sang|và|rồi|còn|đang|trên|trong|cùng|với|bí|quà|tặng)$/;
function timDo(s,mo=1,tay=0){s=' '+s.normalize('NFC').toLowerCase().trim()+' ';let b=null,d=0;for(const D of Object.values(VAT))for(const g of D.goi){if(tay&&D.cam==='dat')continue;if(CHUNG.test(g)){const sau=(s.split(' '+g+' ')[1]||'').trim().split(' ')[0];if(sau&&!TINH.test(sau))continue;}const k=g.length+(D.tu?.5:0);if(k>d&&(mo?coTu(s,g):s.trim()===g)){d=k;b=D.id;}}return b;}
const DONG_TU='cầm|xách|kéo|bê|bưng|ôm|đưa|trao|đọc|giơ|mang|vác|uống|viết|mở|nhận|tặng|chìa|chống|quét|che|dán|nhặt|vớt|khoe|chụp|ngắm|ăn|mua|gói|đếm',KHONG_DO=/^(nạnh|cằm|tay|đầu|mặt|miệng|mắt|mẹ|bố|con|em|anh|chị|bạn|nhau|lấy|lên|xuống|ra|vào|mồ hôi|nước mắt|bụng|lòng|gối|chân|một mình|chầm|cơm|mì|video|lời|bài|kính(?! lúp)|nón|mũ|cửa|máy(?! )|điện thoại|hộ chiếu|bát|vé|visa|hàng|đi|hát|tạm biệt)(\s|$)/;
// "cầm rìu", "đọc sách", "kéo vali", "đeo kính" -> {do, cu, kinh, thieu}
function docCam(p){let m;const bq=p.match(/(biển|bảng)[^"“”]*["“”]([^"“”]{1,26})["“”]/);if(bq&&typeof bienChu==='function')return{do:bienChu('bang_go',bq[2])};if(/(đeo|mang) (cặp )?kính/.test(p))return{kinh:1};if(/(bỏ|tháo|cất) kính/.test(p))return{kinh:-1};if(/đội (chiếc |cái )?nón/.test(p))return{non:1};if(/(bỏ|cởi) nón/.test(p))return{non:-1};if(/^(bỏ|cất|đặt|buông)( đồ| xuống)?$/.test(p))return{do:null};
 if(!(m=p.match(new RegExp('^('+DONG_TU+')\\s+(?:lấy |theo |chiếc |cái |con |một |cây |tấm )*(.+)$'))))return null;const[,v,n]=m;if(KHONG_DO.test(n)&&!timDo(n,0))return null;const id=timDo(n,1,1);const cu=/đưa|trao|tặng|chìa/.test(v)?['đưa tay']:/giơ|khoe/.test(v)?['giơ cao']:v==='kéo'?['đi']:v==='quét'?['làm việc']:[];return id?{do:id,cu,doc:/đọc|ngắm|viết|mở|đếm/.test(v)?1:0}:{thieu:(/ con /.test(p.slice(0,p.length-n.length)+' ')||p.slice(0,-n.length).endsWith(' con ')?'con ':'')+n.trim(),cu};}
const CAU_CAM=new RegExp('(?:^|[^\\p{L}])('+DONG_TU+')\\s+([^,.;:!?]{2,34})','giu');
// đoán đồ từ lời kể: chỉ nhận đồ đã có trong kho
function doanDo(s){s=s.normalize('NFC').toLowerCase().replace(/khó khăn/g,'việc khó');for(const m of s.matchAll(CAU_CAM)){const n=m[2].split(/\s+/).slice(0,6).join(' ');if(KHONG_DO.test(n))continue;let b=null,vt=99;for(const D of Object.values(VAT)){if(D.cam==='dat')continue;for(const g of D.goi){if(g.length<3&&g!=='ô')continue;const i=(' '+n+' ').indexOf(' '+g+' ');if(i>=0&&(i<vt||i===vt&&g.length>b[1])){vt=i;b=[D.id,g.length];}}}if(b&&vt<14)return b[0];}return null;}
// dáng tay khi cầm: T tay trái hình, P tay phải hình (so với hông)
const CAM_TAY={mot:{P:[.20,.37,.35,.9,-.5,-.1]},hai:{T:[-.125,.30,.34,-.9,-.5,-.1],P:[.125,.30,.34,.9,-.5,-.1]},dai:{P:[.33,.27,.20,1,-.5,-.2]},xach:{P:[.285,-.03,.06,1,-.2,-.5]},keo:{P:[.31,.0,-.12,1,-.2,-.6]}};
// vẽ đồ trên tay người. n.d: dáng; id: đồ
function veCam(S,g,cam,n,B,o){const D=VAT[n.do];if(!D||D.cam==='dat')return;const V=KN.V||(KN.V=new VeVat(KN.N)),d=n.d,J=d.J,k=D.co||1,ra=(a,b)=>{const v=a.map((x,i)=>x-b[i]),l=Math.hypot(...v)||1;return a.map((x,i)=>x+v[i]/l*.055);},hp=ra(J[8],J[7]),ht=ra(J[5],J[4]);let goc=D.cam==='hai'?hp.map((x,i)=>(x+ht[i])/2+(i===2?.055:i===1?.0:0)):hp.map((x,i)=>x+(i===2?(D.cam==='mot'?.045:0):0));const w=raNgoai(d,goc),yaw=d.yaw-Math.PI,c=Math.cos(yaw),s=Math.sin(yaw),q=d.sc*k,ng=D.cam==='dai'?(n.ng??-.10):D.cam==='mot'?-.12:0,cn=Math.cos(ng),sn=Math.sin(ng),ly=D.cam==='hai'?-.22:0,cl=Math.cos(ly),sl=Math.sin(ly);
 const R=p=>{let[x,y,z]=[p[0]*cn-p[1]*sn,p[0]*sn+p[1]*cn,p[2]];[y,z]=[y*cl-z*sl,y*sl+z*cl];return[x*c+z*s,y,-x*s+z*c];},san=D.cam==='keo';const v=V.luoi(n.do);const f=p=>{const r=R(p);return[w[0]+r[0]*q,(san?d.vt[1]:w[1])+r[1]*q,w[2]+r[2]*q+(san?.10:0)];};
 const c_=V.ve(cam,v,f,R,{nguoi:KN.N.tN,phong:S&&S.P?S.P.tN:null,B,vien:(o.vien||5)*.8});if(c_)g.drawImage(c_,0,0);}
// hình nhỏ để xem trước một đồ
function anhVat(id,co_=256){if(!KN)KN={N:new Nguoi3D(W,H),ao:{}};const V=KN.V||(KN.V=new VeVat(KN.N)),v=V.luoi(id);let a=[1e9,1e9],b=[-1e9,-1e9];for(let i=0;i<v.length;i+=12)for(let j=0;j<2;j++){a[j]=Math.min(a[j],v[i+j]);b[j]=Math.max(b[j],v[i+j]);}const s=Math.max(b[0]-a[0],b[1]-a[1],.1)*1.35,cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2,t=-.45,c=Math.cos(t),S_=Math.sin(t),R=p=>[p[0]*c+p[2]*S_,p[1],-p[0]*S_+p[2]*c],f=3000,z=f*s/900,cam={x:cx,y:cy+z*.12,z:-z,f,hor:H/2-z*.12*(f/z)};const q=V.ve(cam,v,R,R,{vien:5,B:{MS:[1,1,.97],MB:[.86,.86,1]}}),o=cvs(co_,co_);if(q)o.getContext('2d').drawImage(q,(W-1080)/2+90,H/2-450,900,900,0,0,co_,co_);return o;}

// KHUÔN MẪU: món nội thất dựng sẵn, máy tự xếp vào phòng. AI (hoặc người viết) chỉ chọn TÊN món và màu, không phải tính toạ độ.
// MON[id]={ten,goi,cho:'san'|'tuong'|'tran',w rộng,h cao,ngoai:1 nếu chỉ hợp ngoài trời, ve(L,x,z,A,o)}. z = mặt tường (đồ sàn: lưng đồ), đồ quay mặt về phía z nhỏ. o={c:màu,chu:chữ,dem}
const MON={},mon=(id,ten,goi,cho,w,h,ve,o={})=>MON[id]={id,ten,goi:[ten,...goi].map(s=>s.normalize('NFC').toLowerCase()),cho,w,h,ve,...o};
const kh_=(L,x,w,y0,y1,z0,z1,c,m=0)=>L.hop(x-w/2,y0,z0,x+w/2,y1,z1,c,m),dam=(c,k=.25)=>mix(c,'#2a1a30',k),nhat=(c,k=.35)=>mix(c,'#ffffff',k),VUI=['#e2564a','#f0a23e','#ffd35a','#6fb86a','#4fa3c8','#8f7ad0','#e87aa0'];
const vuong=L=>{const x=L.reduce((a,b)=>a+b,0);return x;};
// chữ tự co cho vừa ô w x h
const chuO=(s,mau_='#2a1c38',nen='#fffdf4',ti=1,dong=1)=>g=>{g.fillStyle=nen;g.fillRect(0,0,256,256);const D=[].concat(s),n=D.length;D.forEach((t,i)=>{t=String(t);g.save();g.translate(128,256*(i+.5)/n);g.scale(1/Math.max(1,ti),1/Math.max(1,1/ti));const Hh=256/n*Math.max(1,1/ti)*.74,Wm=230*Math.max(1,ti);let q=Hh;g.font=`900 ${q}px T,"Noto Sans CJK TC"`;const w=g.measureText(t).width;if(w>Wm)q*=Wm/w;g.font=`900 ${q}px T,"Noto Sans CJK TC"`;g.fillStyle=mau_;g.fillText(t,0,q*.04);g.restore();});};
const khung=(L,x,y0,y1,w,z,c='#8a5a30',d=.04)=>{kh_(L,x,w+.10,y0-.05,y1+.05,z-d,z,c,3);};
const dan=(L,x,y0,y1,w,z,u,c)=>mpA(L,x-w/2,y0,z,x+w/2,y1,u,c);
// ---------- ĐỒ SÀN ----------
mon('quay','quầy',['quầy thu ngân','quầy lễ tân','quầy bar','quầy hàng trong nhà','quầy pha chế','quầy tiếp tân','quầy bán','bàn lễ tân'],'san',1.9,1.0,(L,x,z,A,o)=>{const c=o.c||'#b9784c';kh_(L,x,1.86,0,.92,z-.62,z-.08,c,3);kh_(L,x,1.98,.92,.99,z-.70,z-.02,nhat(c,.55));for(let i=0;i<5;i++)kh_(L,x-.74+i*.37,.30,.10,.80,z-.64,z-.62,nhat(c,.18),3);kh_(L,x-.55,.34,.99,1.24,z-.48,z-.44,'#2a2c3a');kh_(L,x-.55,.30,1.02,1.21,z-.485,z-.48,'#8fd0f0',6);kh_(L,x-.55,.10,.99,1.04,z-.5,z-.4,'#4a5060');L.tien(x+.55,.99,z-.42,[[.07,0],[.09,.16],[.08,.16]],'#e2564a',0,{n:18});for(let i=0;i<4;i++)L.mem(x+.55+Math.cos(i*1.6)*.05,1.22,z-.42+Math.sin(i*1.6)*.05,.05,.07,.05,VUI[(i+3)%7],0,1);});
mon('ke','kệ hàng',['kệ','giá hàng','kệ trưng bày','kệ đồ','kệ thuốc','tủ thuốc','kệ bánh kẹo','giá để đồ','kệ nước'],'san',1.3,1.9,(L,x,z,A,o)=>{const c=o.c||'#c98c50';for(const s of[-1,1])kh_(L,x+s*.61,.05,0,1.86,z-.42,z,c,3);kh_(L,x,1.24,0,1.86,z-.04,z,nhat(c,.4),3);const R=sr(((x*31)|0)+7);for(let j=0;j<4;j++){const y=.10+j*.46;kh_(L,x,1.24,y-.04,y,z-.42,z,c,3);let X=x-.54;while(X<x+.5){const w=.11+R()*.08,h=.16+R()*.15,k=VUI[(R()*7)|0];if(R()<.4)L.tien(X+w/2,y,z-.25,[[w*.42,0],[w*.42,h*.7],[w*.2,h*.85],[w*.2,h]],[k,k,'#ffffff','#ffffff'],0,{n:14});else{L.hop(X,y,z-.36,X+w,y+h,z-.14,k);L.hop(X+.012,y+h*.3,z-.365,X+w-.012,y+h*.7,z-.36,'#fffdf4');}X+=w+.025;}}kh_(L,x,1.30,1.86,1.92,z-.45,z,dam(c,.15),3);});
mon('ke_sach','kệ sách',['giá sách','tủ sách','thư viện'],'san',1.3,1.9,(L,x,z,A,o)=>{const c=o.c||'#9a6238';for(const s of[-1,1])kh_(L,x+s*.61,.05,0,1.88,z-.36,z,c,3);kh_(L,x,1.24,0,1.88,z-.04,z,dam(c,.2),3);const R=sr(((x*17)|0)+3);for(let j=0;j<5;j++){const y=.08+j*.36;kh_(L,x,1.24,y-.04,y,z-.36,z,c,3);let X=x-.57;while(X<x+.50){if(R()<.09){X+=.10;continue;}const w=.035+R()*.035,h=.20+R()*.09;L.hop(X,y,z-.30,X+w,y+h,z-.08,VUI[(R()*7)|0]);L.hop(X+.006,y+h*.7,z-.303,X+w-.006,y+h*.78,z-.30,'#fff6dc');X+=w+.004;}}kh_(L,x,1.30,1.88,1.94,z-.39,z,c,3);});
mon('tu_kinh','tủ kính',['tủ bánh','tủ trưng bày','quầy kính','tủ trang sức','tủ kem'],'san',1.5,1.1,(L,x,z,A,o)=>{const c=o.c||'#f0e6d8';kh_(L,x,1.46,0,.50,z-.62,z-.06,c);kh_(L,x,1.48,.50,.54,z-.64,z-.04,dam(c,.3));kh_(L,x,1.40,.54,1.02,z-.10,z-.07,'#fff6dc',7);for(const y of[.55,.79]){kh_(L,x,1.40,y-.01,y,z-.56,z-.1,'#e8f2f6');for(let i=0;i<6;i++){const X=x-.56+i*.225,k=['#e0a24a','#f7d0dc','#8a5230','#ffe08a','#d8604a','#f4e8d0'][(i+(y>.6?2:0))%6];if(i%2)L.mem(X,y+.06,z-.36,.085,.055,.07,k,0,1);else L.tien(X,y,z-.36,[[.075,0],[.075,.10],[0,.10]],k,0,{n:18});L.mem(X,y+.125,z-.36,.022,.022,.022,'#e2362c',0,1);}}for(const s of[-1,1])for(const Z of[z-.60,z-.08])kh_(L,x+s*.70,.03,.54,1.04,Z-.015,Z+.015,'#b8c4d0');kh_(L,x,1.48,1.02,1.07,z-.64,z-.04,dam(c,.12));});
mon('tu_ao','tủ quần áo',['tủ áo','tủ','cái tủ','tủ gỗ'],'san',1.15,1.9,(L,x,z,A,o)=>{const c=o.c||'#b9784c';kh_(L,x,1.12,.06,1.86,z-.50,z,c,3);kh_(L,x,1.18,1.86,1.93,z-.54,z,dam(c,.2),3);kh_(L,x,1.06,0,.06,z-.46,z,dam(c,.4));for(const s of[-1,1]){kh_(L,x+s*.275,.50,.14,1.80,z-.515,z-.50,nhat(c,.16),3);kh_(L,x+s*.275,.38,.26,.86,z-.52,z-.515,c,3);kh_(L,x+s*.275,.38,.98,1.68,z-.52,z-.515,c,3);L.mem(x+s*.06,.96,z-.53,.02,.05,.02,'#f0c25a',0,1);}});
mon('gia_ao','giá treo quần áo',['giá áo','sào quần áo','quần áo','giá treo đồ','móc quần áo'],'san',1.4,1.6,(L,x,z,A,o)=>{for(const s of[-1,1]){L.ong([x+s*.66,0,z-.35],[x+s*.66,1.55,z-.35],.02,.02,'#6a7080',0,8);L.ong([x+s*.66,.03,z-.58],[x+s*.66,.03,z-.12],.02,.02,'#6a7080',0,8);}L.ong([x-.66,1.55,z-.35],[x+.66,1.55,z-.35],.02,.02,'#6a7080',0,8);for(let i=0;i<8;i++){const X=x-.56+i*.16,k=[...VUI,'#fffdf4'][(i*3+1)%8],h=i%3?.62:.92;L.ong([X,1.55,z-.35],[X,1.48,z-.35],.006,.006,'#3a3e50',0,5);L.mem(X,1.44-h/2,z-.35,.055,h/2,.21,k,4,.3);}});
mon('ban_an','bàn ăn',['mâm cơm','bàn cơm','bàn tiệc','bàn ghế ăn','bàn nhậu','bàn ghế'],'san',1.7,.95,(L,x,z,A,o)=>{const c=o.c||'#b9784c',Z=z-.75;ban(L,x,Z,1.25,.72,.70,c);for(const s of[-1,1])ghe(L,x+s*.86,Z,{c,h:.42});for(const[a,b,k]of[[-.36,-.10,'#f3b64a'],[0,.10,'#e2564a'],[.36,-.10,'#7ab86a']]){L.tien(x+a,.70,Z+b,[[.07,0],[.13,.045],[.12,.045],[0,.03]],['#ffffff','#ffffff','#ffffff',k],0,{n:20});for(let i=0;i<4;i++)L.mem(x+a+Math.cos(i*1.57)*.04,.745,Z+b+Math.sin(i*1.57)*.04,.035,.028,.035,i%2?k:nhat(k),0,1);}for(const a of[-.48,.48])bat(L,x+a,.70,Z-.24,.8,'#ffffff');L.tien(x,.70,Z-.2,[[.09,0],[.11,.11],[.10,.11],[0,.09]],['#c8d0da','#c8d0da','#c8d0da','#ffffff'],0,{n:20});});
mon('ban_tra','bàn cà phê',['bàn nước','bàn trà','bàn tròn','bàn uống nước','bàn quán'],'san',1.4,.8,(L,x,z,A,o)=>{const c=o.c||'#c98c50',Z=z-.6;L.tien(x,.66,Z,[[.40,0],[.40,.04],[0,.04]],c,3,{n:30});L.ong([x,0,Z],[x,.66,Z],.03,.03,'#3a3e50',0,10);L.tien(x,0,Z,[[.24,0],[.24,.03],[0,.03]],'#3a3e50',0,{n:22});for(const s of[-1,1])ghe(L,x+s*.62,Z,{c:'#e2564a',m:0,h:.42});for(const[a,k]of[[-.15,'#ffffff'],[.14,'#ffd35a']]){L.tien(x+a,.70,Z-.1,[[.045,0],[.055,.12],[.05,.12],[0,.10]],[k,k,k,'#7a4a2c'],0,{n:18});}});
mon('ban_lam','bàn làm việc',['bàn học','bàn máy tính','bàn văn phòng','bàn bác sĩ','bàn giáo viên','bàn giám đốc','máy tính bàn'],'san',1.4,1.2,(L,x,z,A,o)=>{const c=o.c||'#c98c50';kh_(L,x,1.36,.70,.75,z-.70,z-.04,c,3);kh_(L,x+.48,.36,0,.70,z-.66,z-.08,nhat(c,.2),3);for(const y of[.10,.30,.50]){kh_(L,x+.48,.32,y,y+.17,z-.675,z-.66,c,3);kh_(L,x+.48,.10,y+.08,y+.10,z-.69,z-.675,'#f0c25a');}for(const Z of[z-.66,z-.10])kh_(L,x-.62,.05,0,.70,Z-.02,Z+.02,dam(c));kh_(L,x-.10,.56,.86,1.21,z-.22,z-.18,'#2a2c3a');kh_(L,x-.10,.51,.89,1.18,z-.225,z-.22,'#8fd0f0',6);kh_(L,x-.10,.07,.75,.88,z-.21,z-.17,'#4a5060');kh_(L,x-.10,.40,.75,.77,z-.52,z-.38,'#4a5060');for(let i=0;i<4;i++)L.hop(x+.34+i*.05,.75,z-.28,x+.38+i*.05,.95+.02*(i%2),z-.10,VUI[i]);kh_(L,x-.50,.18,.75,.80,z-.42,z-.18,'#fffdf4');});
mon('ban_dai','bàn dài',['bàn họp','bàn gỗ','bàn'],'san',1.9,.8,(L,x,z,A,o)=>{const c=o.c||'#c98c50';ban(L,x,z-.65,1.8,.6,.72,c);for(const a of[-.55,0,.55])kh_(L,x+a,.22,.72,.735,z-.78,z-.50,'#fffdf4');});
mon('sofa','sô pha',['ghế sô pha','sofa','ghế sofa','ghế dài','trường kỷ'],'san',1.9,.95,(L,x,z,A,o)=>{const c=o.c||'#4f8a7a',Z=z-.45;L.mem(x,.28,Z,.92,.20,.36,c,0,.25);L.mem(x,.66,z-.16,.94,.34,.14,c,0,.28);for(const s of[-1,1])L.mem(x+s*.90,.42,Z,.12,.26,.38,dam(c,.15),0,.35);for(const s of[-.45,.45])L.mem(x+s,.48,Z-.04,.42,.08,.30,nhat(c,.15),0,.35);L.mem(x-.55,.68,Z+.03,.17,.16,.07,'#ffd35a',4,.5);L.mem(x+.55,.68,Z+.03,.17,.16,.07,'#e2705a',4,.5);});
mon('giuong_','giường',['cái giường','giường ngủ','giường tầng'],'san',2.0,.95,(L,x,z,A,o)=>{const c=o.c||'#7ab0d8';kh_(L,x,1.96,.16,.34,z-1.0,z-.04,'#9a6238',3);kh_(L,x-.96,.06,0,.95,z-1.0,z-.04,'#8a5230',3);kh_(L,x+.96,.06,0,.55,z-1.0,z-.04,'#8a5230',3);L.mem(x,.42,z-.52,.92,.12,.46,'#fffdf6',0,.25);L.mem(x-.66,.58,z-.52,.20,.09,.34,'#ffffff',0,.5);L.mem(x+.22,.50,z-.54,.70,.11,.49,c,4,.28);kh_(L,x-.34,.16,.54,.63,z-1.04,z-.05,nhat(c,.5),4);});
mon('giuong_benh','giường bệnh',['giường bệnh nhân'],'san',2.1,1.2,(L,x,z,A,o)=>{VAT.giuong.ve({hop:(a,b,c,d,e,f,...r)=>L.hop(a+x,b,c+z-.55,d+x,e,f+z-.55,...r),mem:(a,b,c,...r)=>L.mem(a+x,b,c+z-.55,...r),ong:(a,b,...r)=>L.ong([a[0]+x,a[1],a[2]+z-.55],[b[0]+x,b[1],b[2]+z-.55],...r),tien:(a,b,c,...r)=>L.tien(a+x,b,c+z-.55,...r)});L.ong([x-1.12,0,z-.2],[x-1.12,1.75,z-.2],.018,.018,'#b8c4d0',0,8);L.ong([x-1.24,1.75,z-.2],[x-1.0,1.75,z-.2],.012,.012,'#b8c4d0',0,6);L.mem(x-1.02,1.56,z-.2,.07,.13,.04,'#d8f0fa',0,.6);});
mon('bep','bếp',['bếp ga','bếp nấu','kệ bếp','tủ bếp','bếp từ','bàn bếp'],'san',2.0,1.05,(L,x,z,A,o)=>{const c=o.c||'#6fa08c';kh_(L,x,1.96,0,.80,z-.60,z-.02,c);kh_(L,x,2.02,.80,.87,z-.65,z,'#f4ecdc');for(let i=0;i<4;i++){const X=x-.735+i*.49;kh_(L,X,.44,.08,.74,z-.615,z-.60,nhat(c,.16));kh_(L,X+(i%2?-.15:.15),.03,.42,.58,z-.64,z-.615,'#f0d8a0');}kh_(L,x-.50,.72,.87,.90,z-.55,z-.12,'#2a2c3a');for(const a of[-.68,-.32]){L.tien(x+a,.90,z-.33,[[.10,0],[.10,.02],[0,.02]],'#e2564a',0,{n:18});}L.tien(x-.68,.92,z-.33,[[.13,0],[.14,.16],[.145,.17],[.02,.20],[.02,.23],[0,.23]],'#e2705a',0,{n:24});L.tien(x-.32,.92,z-.33,[[.10,0],[.14,.06],[.13,.06],[0,.05]],['#3a3e50','#3a3e50','#3a3e50','#f0b84a'],0,{n:22});L.ong([x-.20,.96,z-.40],[x-.02,1.0,z-.52],.014,.014,'#2a2c3a',0,7);kh_(L,x+.45,.50,.868,.875,z-.50,z-.14,'#a8b4c0');L.ong([x+.45,.87,z-.10],[x+.45,1.12,z-.10],.016,.016,'#c9d2dc',0,8);L.ong([x+.45,1.12,z-.10],[x+.45,1.08,z-.26],.016,.014,'#c9d2dc',0,8);L.tien(x+.84,.87,z-.25,[[.05,0],[.06,.14],[.055,.14]],'#ffd35a',0,{n:14});for(const s of[-.03,.03])L.ong([x+.84+s,.95,z-.25],[x+.84+s*2,1.16,z-.25],.010,.014,'#a8703a',3,6);});
mon('bon_rua','bồn rửa',['chậu rửa','lavabo','bồn rửa mặt','bồn rửa tay'],'san',.8,1.0,(L,x,z)=>{kh_(L,x,.74,0,.76,z-.50,z,'#9fc4d0');kh_(L,x,.80,.76,.84,z-.55,z,'#fbfdff');L.mem(x,.845,z-.30,.24,.012,.15,'#a8c8d8',0,.8);L.ong([x,.84,z-.08],[x,1.02,z-.08],.016,.016,'#c9d2dc',0,8);L.ong([x,1.02,z-.08],[x,.98,z-.24],.016,.014,'#c9d2dc',0,8);});
mon('bon_tam','bồn tắm',['bồn tắm đứng'],'san',1.7,.7,(L,x,z)=>{L.mem(x,.32,z-.42,.82,.30,.38,'#fbfdff',0,.35);L.mem(x,.60,z-.42,.72,.03,.30,'#9fdcf0',0,.4);for(let i=0;i<8;i++)L.mem(x-.5+i*.14,.64+.02*(i%3),z-.45+(i%2)*.12,.07,.06,.07,'#ffffff',0,1);});
mon('bon_cau','bồn cầu',['toilet','xí bệt'],'san',.6,.9,(L,x,z)=>{kh_(L,x,.42,.38,.82,z-.20,z-.02,'#fbfdff');kh_(L,x,.46,.82,.87,z-.22,z,'#f0f4f8');L.mem(x,.40,z-.42,.21,.05,.26,'#ffffff',0,.8);L.tien(x,0,z-.40,[[.13,0],[.11,.16],[.19,.38]],'#fbfdff',0,{n:22});});
mon('tu_lanh_','tủ lạnh',['cái tủ lạnh'],'san',.8,1.75,(L,x,z,A,o)=>{const c=o.c||'#dfe8ee';kh_(L,x,.74,.03,1.70,z-.66,z-.02,c);kh_(L,x,.75,1.14,1.16,z-.665,z,dam(c,.3));for(const[a,b]of[[.72,1.08],[1.22,1.52]])kh_(L,x-.28,.03,a,b,z-.71,z-.68,'#8a98a4');[['#e2564a',.10,1.45],['#ffd35a',.20,1.36],['#6fb86a',.05,.95]].forEach(([k,a,y])=>kh_(L,x+a,.08,y,y+.08,z-.675,z-.66,k));});
mon('may_giat_','máy giặt',['máy sấy'],'san',.85,.95,(L,x,z)=>{kh_(L,x,.78,0,.90,z-.72,z-.02,'#f1f4f7');kh_(L,x,.78,.74,.90,z-.73,z-.72,'#c3ced8');L.ong([x,.40,z-.72],[x,.40,z-.78],.28,.265,'#aeb9c4',0,28);L.ong([x,.40,z-.78],[x,.40,z-.79],.215,.215,'#24344e',0,26);L.mem(x-.05,.33,z-.79,.10,.05,.015,'#e87aa0',0,1);kh_(L,x-.2,.22,.78,.86,z-.74,z-.73,'#1a2230');});
mon('tivi_','tivi',['ti vi','tủ tivi','kệ tivi','màn hình'],'san',1.6,1.35,(L,x,z,A,o)=>{const c=o.c||'#9a6238';kh_(L,x,1.56,.05,.45,z-.44,z-.02,c,3);for(const a of[-.5,0,.5])kh_(L,x+a,.46,.10,.40,z-.455,z-.44,nhat(c,.18),3);kh_(L,x,1.16,.54,1.24,z-.24,z-.20,'#1c1e2a');kh_(L,x,1.08,.58,1.20,z-.245,z-.24,'#6fb8d8',6);kh_(L,x,.30,.45,.54,z-.26,z-.16,'#1c1e2a');});
mon('ghe_cat','ghế cắt tóc',['ghế làm tóc','ghế salon','ghế nha khoa','ghế massage','ghế gội đầu'],'san',.85,1.2,(L,x,z,A,o)=>{const c=o.c||'#c8373f',Z=z-.62;L.tien(x,0,Z,[[.27,0],[.27,.05],[.06,.07],[.06,.40]],'#b8c0cc',0,{n:24});L.mem(x,.48,Z,.28,.09,.27,c,0,.35);L.mem(x,.82,Z+.24,.26,.32,.07,c,0,.35);L.mem(x,1.20,Z+.25,.13,.08,.06,dam(c,.15),0,.5);for(const s of[-1,1]){L.mem(x+s*.32,.66,Z,.045,.035,.22,'#2a2c3a',0,.5);kh_(L,x+s*.32,.03,.45,.64,Z-.02,Z+.02,'#b8c0cc');}kh_(L,x,.34,.16,.19,Z-.42,Z-.25,'#b8c0cc');});
mon('ban_guong','bàn gương',['bàn trang điểm','bàn làm tóc','bàn cắt tóc','gương lớn','tủ gương'],'san',1.15,1.95,(L,x,z,A,o)=>{const c=o.c||'#b9784c';kh_(L,x,1.08,.70,.77,z-.40,z-.02,c,3);kh_(L,x,1.02,.50,.70,z-.36,z-.04,nhat(c,.25),3);for(const s of[-1,1])kh_(L,x+s*.48,.05,0,.52,z-.34,z-.06,dam(c),3);kh_(L,x,.92,.86,1.94,z-.07,z-.02,c,3);kh_(L,x,.80,.92,1.88,z-.08,z-.07,'#bfe4f2');L.mat([[x-.30,.95,z-.083],[x-.12,.95,z-.083],[x+.22,1.85,z-.083],[x+.04,1.85,z-.083]],'#e6f8fd');[['#e2564a',-.40,.20],['#4fa3c8',-.29,.15],['#ffd35a',.28,.18],['#6fb86a',.40,.13]].forEach(([k,a,h])=>L.tien(x+a,.77,z-.22,[[.045,0],[.045,h*.7],[.02,h*.8],[.02,h]],[k,k,'#ffffff','#ffffff'],0,{n:14}));});
mon('dan_piano','đàn piano',['piano','đàn'],'san',1.5,1.2,(L,x,z,A,o)=>{const c=o.c||'#2a2430';kh_(L,x,1.46,0,1.16,z-.36,z-.02,c);kh_(L,x,1.46,.60,.70,z-.62,z-.36,c);kh_(L,x,1.36,.70,.715,z-.60,z-.40,'#ffffff');for(let i=0;i<16;i++)if(![2,6,9,13].includes(i))kh_(L,x-.63+i*.084,.035,.715,.735,z-.52,z-.40,'#1a1420');for(const s of[-1,1])kh_(L,x+s*.66,.08,0,.60,z-.60,z-.52,c);kh_(L,x,.46,.86,1.08,z-.38,z-.36,'#fffdf4');});
mon('may_tap','máy tập',['máy chạy bộ','dụng cụ tập','tạ','máy tập gym'],'san',1.3,1.3,(L,x,z,A,o)=>{kh_(L,x,1.15,.08,.20,z-1.0,z-.3,'#2a2c3a');kh_(L,x,1.05,.20,.215,z-.96,z-.32,'#4a5060');for(const s of[-1,1])L.ong([x+s*.5,.15,z-.3],[x+s*.42,1.2,z-.18],.03,.03,'#b8c0cc',0,8);kh_(L,x,.70,1.05,1.32,z-.22,z-.16,'#2a2c3a');kh_(L,x,.40,1.12,1.27,z-.225,z-.22,'#7dff9a',6);for(const s of[-1,1])L.ong([x+s*.42,1.05,z-.18],[x+s*.42,.98,z-.5],.022,.022,'#e2564a',0,8);});
mon('gia_ta','giá tạ',['giá để tạ','quả tạ'],'san',1.4,.9,(L,x,z)=>{for(const s of[-1,1])L.ong([x+s*.64,0,z-.5],[x+s*.64,.9,z-.1],.03,.03,'#4a5060',0,8);for(const[y,Z]of[[.35,z-.36],[.72,z-.2]]){kh_(L,x,1.3,y,y+.04,Z-.12,Z+.08,'#4a5060');for(let i=0;i<4;i++){const X=x-.48+i*.32,k=VUI[(i+(y>.5?3:0))%7];for(const s of[-1,1])L.ong([X+s*.05,y+.13,Z-.02],[X+s*.11,y+.13,Z-.02],.085,.085,k,0,14);L.ong([X-.05,y+.13,Z-.02],[X+.05,y+.13,Z-.02],.02,.02,'#c9d2dc',0,8);}}});
mon('be_ca','bể cá',['hồ cá','bể nước'],'san',1.2,1.25,(L,x,z)=>{kh_(L,x,1.16,0,.62,z-.50,z-.04,'#5a4038',3);kh_(L,x,1.10,.64,1.16,z-.46,z-.06,'#5fc0e0',6);kh_(L,x,1.16,1.16,1.22,z-.5,z-.02,'#2a2c3a');kh_(L,x,1.08,.65,.72,z-.465,z-.46,'#e8cf9a');[['#ff8a3a',-.3,.95],['#ffd35a',.05,.85],['#ff5a7a',.32,1.02]].forEach(([k,a,y])=>{L.mem(x+a,y,z-.47,.07,.04,.01,k,6,1);L.mat([[x+a+.05,y,z-.472],[x+a+.12,y-.04,z-.472],[x+a+.12,y+.04,z-.472],[x+a+.05,y,z-.472]],k,6);});for(const a of[-.45,.18])L.ong([x+a,.7,z-.465],[x+a+.04,.98,z-.465],.015,.006,'#3aa06a',0,6);});
mon('thung_hang','thùng hàng',['đống thùng','thùng các tông','kiện hàng','hàng hóa','thùng'],'san',1.3,1.2,(L,x,z)=>{for(const[a,y,w,h,c]of[[-.32,0,.62,.46,'#c79a62'],[.32,0,.58,.40,'#d0a46a'],[-.28,.46,.52,.38,'#d6ac74'],[.30,.40,.46,.34,'#c08e55'],[-.24,.84,.38,.28,'#cfa066']]){kh_(L,x+a,w,y,y+h,z-.56,z-.06,c,1);kh_(L,x+a,.07,y,y+h+.003,z-.563,z-.057,'#ecdcb4');kh_(L,x+a+w*.28,.10,y+h*.5,y+h*.75,z-.565,z-.56,'#fffdf4');}});
mon('may_nuoc','máy bán nước',['máy bán hàng','máy bán hàng tự động','cây nước','tủ nước ngọt'],'san',.95,1.85,(L,x,z,A,o)=>{const c=o.c||'#d8433c';kh_(L,x,.90,.04,1.82,z-.66,z-.02,c);kh_(L,x-.10,.58,.62,1.72,z-.67,z-.66,'#dff4fa',6);for(let j=0;j<4;j++){kh_(L,x-.10,.56,.64+j*.27,.655+j*.27,z-.69,z-.67,'#8a98a4');for(let i=0;i<5;i++)L.tien(x-.32+i*.11,.655+j*.27,z-.70,[[.038,0],[.038,.13],[.018,.16],[.018,.18]],VUI[(i+j*2)%7],0,{n:12});}kh_(L,x+.32,.14,1.0,1.4,z-.67,z-.66,'#2a2c3a');kh_(L,x-.10,.50,.20,.40,z-.67,z-.66,'#2a2c3a');});
mon('buc','bục giảng',['bục','bục phát biểu','bàn thờ nhỏ'],'san',.9,1.15,(L,x,z,A,o)=>{const c=o.c||'#b9784c';kh_(L,x,.72,0,1.02,z-.60,z-.14,c,3);kh_(L,x,.84,1.02,1.08,z-.68,z-.08,dam(c,.15),3);kh_(L,x,.50,.25,.80,z-.61,z-.60,nhat(c,.2),3);L.mem(x,.55,z-.62,.12,.12,.012,'#ffd35a',0,1);L.ong([x+.2,1.08,z-.4],[x+.16,1.34,z-.5],.010,.010,'#2a2c3a',0,6);L.mem(x+.155,1.36,z-.51,.03,.035,.03,'#2a2c3a',0,1);});
mon('ghe_cho','ghế chờ',['hàng ghế','ghế ngồi chờ','dãy ghế','ghế'],'san',1.8,.9,(L,x,z,A,o)=>{const c=o.c||'#4f8fc8';for(let i=0;i<3;i++){const X=x-.58+i*.58;L.mem(X,.44,z-.44,.25,.045,.24,c,0,.35);L.mem(X,.72,z-.19,.25,.22,.04,c,0,.35);}kh_(L,x,1.70,.34,.39,z-.46,z-.40,'#8a94a4');for(const a of[-.7,.7]){kh_(L,x+a,.05,0,.36,z-.45,z-.41,'#8a94a4');kh_(L,x+a,.05,0,.04,z-.66,z-.2,'#8a94a4');}});
mon('ban_tho','bàn thờ',['ban thờ','bàn cúng'],'san',1.5,1.5,(L,x,z)=>{kh_(L,x,1.46,.78,.86,z-.50,z-.02,'#8a3a22',3);for(const s of[-1,1])kh_(L,x+s*.64,.09,0,.78,z-.46,z-.06,'#8a3a22',3);kh_(L,x,1.24,.60,.78,z-.48,z-.44,'#a84a2a',3);kh_(L,x,.46,.92,1.48,z-.08,z-.03,'#c8862c',3);kh_(L,x,.36,.98,1.42,z-.085,z-.08,'#f4e4c4');L.tien(x,.86,z-.28,[[.06,0],[.10,.10],[.09,.12]],'#d8a83a',0,{n:20});for(const a of[-.03,0,.03])L.ong([x+a,.95,z-.28],[x+a*1.6,1.22,z-.28],.005,.005,'#c8433a',0,5);for(const s of[-1,1]){L.tien(x+s*.52,.86,z-.26,[[.05,0],[.03,.14],[.05,.26]],'#e8b43a',0,{n:16});L.mem(x+s*.52,1.18,z-.26,.035,.06,.035,'#ffcf5a',6,1);for(let i=0;i<3;i++)L.mem(x+s*.28+(i-1)*.065,.91+(i===1?.06:0),z-.3,.05,.05,.05,['#f0a23e','#e2453a','#ffd35a'][i],0,1);}});
mon('chau_cay','chậu cây',['cây cảnh','cây xanh trong nhà','chậu hoa','bình cây'],'san',.7,1.3,(L,x,z,A,o)=>chauCay(L,x,z-.4,1.45));
mon('den_cay','đèn cây',['đèn đứng','đèn sàn'],'san',.6,1.7,(L,x,z)=>{L.tien(x,0,z-.35,[[.16,0],[.16,.03],[.02,.04],[.02,1.35]],'#4a4050',0,{n:20});L.tien(x,1.32,z-.35,[[.24,0],[.15,.32]],'#ffe6a8',6,{n:24});});
mon('quat','quạt cây',['quạt điện','cái quạt','quạt máy'],'san',.6,1.4,(L,x,z,A,o)=>{const Z=z-.4;L.tien(x,0,Z,[[.20,0],[.20,.04],[.025,.06],[.025,.95]],'#e8ecf2',0,{n:20});for(let i=0;i<24;i++){const a=i*.2618,b=a+.2618;L.ong([x+Math.cos(a)*.24,1.15+Math.sin(a)*.24,Z-.08],[x+Math.cos(b)*.24,1.15+Math.sin(b)*.24,Z-.08],.012,.012,'#8a98a8',0,5);}for(let i=0;i<4;i++){const a=i*1.571+.4;L.mem(x+Math.cos(a)*.11,1.15+Math.sin(a)*.11,Z-.07,.085,.085,.008,o.c||'#4fa3c8',0,1);}L.mem(x,1.15,Z-.09,.045,.045,.03,'#ffffff',0,1);});
mon('loa','loa',['dàn loa','loa kéo','dàn karaoke'],'san',.6,1.3,(L,x,z)=>{kh_(L,x,.52,0,1.26,z-.48,z-.04,'#2a2834');for(const[y,r]of[[.38,.19],[.86,.14]]){L.ong([x,y,z-.48],[x,y,z-.50],r,r,'#5a6070',0,24);L.ong([x,y,z-.50],[x,y,z-.505],r*.8,r*.8,'#1a1822',0,24);L.mem(x,y,z-.51,r*.32,r*.32,.02,'#c9d2dc',0,1);}});
mon('lo_nuong','lò nướng',['lò bánh','lò nung','lò'],'san',1.1,1.5,(L,x,z,A,o)=>{const c=o.c||'#aeb8c4';kh_(L,x,1.06,0,1.46,z-.66,z-.02,c);for(const y of[.16,.80]){kh_(L,x,.86,y,y+.50,z-.67,z-.66,'#3a2a2a');kh_(L,x,.76,y+.06,y+.42,z-.675,z-.67,'#ff9a3a',6);for(let i=0;i<3;i++)L.mem(x-.24+i*.24,y+.16,z-.68,.09,.05,.01,'#c87a3a',0,1);L.ong([x-.34,y+.54,z-.70],[x+.34,y+.54,z-.70],.016,.016,'#6a7484',0,7);}});
mon('may_in','máy in',['máy photocopy','máy phô tô'],'san',.85,1.05,(L,x,z)=>{kh_(L,x,.78,0,.80,z-.60,z-.04,'#e4e8ee');kh_(L,x,.80,.80,.98,z-.62,z-.02,'#4a5464');kh_(L,x,.30,.82,.94,z-.63,z-.62,'#8fd0f0',6);for(const y of[.12,.36])kh_(L,x,.66,y,y+.19,z-.61,z-.60,'#c4ccd6');kh_(L,x+.1,.34,.66,.68,z-.74,z-.6,'#ffffff');});
mon('xe_may_','xe máy',['xe ga'],'san',1.5,1.1,(L,x,z,A,o)=>xeMay(L,x,z-.6,o.c||'#d8453a',1.15));
mon('xe_dap_','xe đạp',[],'san',1.4,1.1,(L,x,z,A)=>chepVat(L,'xe_dap',x,z-.45,1.15,A));
function chepVat(L,id,x,z,k,A){const P=new Luoi();VAT[id].ve(P,A);for(let i=0;i<P.v.length;i+=12){P.v[i]=P.v[i]*k+x;P.v[i+1]*=k;P.v[i+2]=P.v[i+2]*k+z;}for(let i=0;i<P.v.length;i++)L.v.push(P.v[i]);}
// ---------- TREO TƯỜNG: y giữa khoảng 1.65 ----------
mon('guong','gương',['cái gương','gương soi','gương treo'],'tuong',.75,1,(L,x,z)=>{khung(L,x,1.25,2.10,.66,z);kh_(L,x,.66,1.25,2.10,z-.05,z-.04,'#bfe4f2');L.mat([[x-.22,1.28,z-.052],[x-.06,1.28,z-.052],[x+.20,2.07,z-.052],[x+.04,2.07,z-.052]],'#e6f8fd');});
mon('cua_so','cửa sổ',['cửa kính','cửa sổ lớn'],'tuong',1.2,1,(L,x,z,A,o)=>{khung(L,x,1.15,2.20,1.08,z,'#ffffff',.05);kh_(L,x,1.08,1.15,2.20,z-.056,z-.05,o.dem?'#1c2a5c':'#9fd8f4',o.dem?0:6);if(o.dem){for(const[a,b]of[[-.35,1.9],[-.1,2.05],[.2,1.8],[.4,2.0]])kh_(L,x+a,.025,b,b+.025,z-.06,z-.056,'#ffffff',6);L.mem(x+.25,1.98,z-.058,.09,.09,.005,'#fff0c0',6,1);}else{for(const[a,b,r]of[[-.25,1.85,.16],[-.10,1.90,.13],[.28,1.62,.14]])L.mem(x+a,b,z-.058,r,r*.5,.005,'#ffffff',6,1);kh_(L,x,1.08,1.15,1.32,z-.06,z-.056,'#8fd08a',6);}for(const a of[-.27,.27])0;kh_(L,x,.05,1.15,2.20,z-.075,z-.05,'#ffffff');kh_(L,x,1.08,1.65,1.70,z-.075,z-.05,'#ffffff');kh_(L,x,1.30,1.06,1.11,z-.14,z,'#f4ece0');});
mon('rem','rèm cửa',['cửa sổ có rèm','rèm'],'tuong',1.6,1,(L,x,z,A,o)=>{MON.cua_so.ve(L,x,z,A,o);const c=o.c||'#e2705a';L.ong([x-.82,2.34,z-.12],[x+.82,2.34,z-.12],.018,.018,'#8a5a30',3,8);L.vai(x-.80,x-.46,.95,2.33,z-.11,.03,3,c);L.vai(x+.46,x+.80,.95,2.33,z-.11,.03,3,c);});
mon('tranh','tranh',['bức tranh','khung tranh','tranh treo tường','ảnh treo tường','ảnh gia đình'],'tuong',.85,1,(L,x,z,A)=>{khung(L,x,1.42,2.00,.76,z);dan(L,x,1.42,2.00,.76,z-.046,A(g=>{g.fillStyle='#9fd8f0';g.fillRect(0,0,256,256);g.fillStyle='#ffe28a';g.beginPath();g.arc(190,66,30,0,7);g.fill();g.fillStyle='#7a9ad0';g.beginPath();g.moveTo(0,190);g.lineTo(80,80);g.lineTo(160,190);g.fill();g.fillStyle='#8fb0e0';g.beginPath();g.moveTo(90,190);g.lineTo(170,110);g.lineTo(256,190);g.fill();g.fillStyle='#7dba5e';g.fillRect(0,180,256,76);}));});
mon('dong_ho','đồng hồ',['đồng hồ treo tường','cái đồng hồ'],'tuong',.55,1,(L,x,z)=>{L.ong([x,1.90,z],[x,1.90,z-.05],.23,.23,'#e2564a',0,30);L.ong([x,1.90,z-.05],[x,1.90,z-.055],.19,.19,'#fffdf6',0,30);for(let i=0;i<12;i++){const a=i*.5236;kh_(L,x+Math.sin(a)*.155,.018,1.90+Math.cos(a)*.155-.009,1.90+Math.cos(a)*.155+.009,z-.06,z-.055,'#3a2430');}L.ong([x,1.90,z-.062],[x+.07,1.98,z-.062],.009,.007,'#2a1c28',0,6);L.ong([x,1.90,z-.062],[x-.02,2.04,z-.062],.007,.005,'#2a1c28',0,6);});
mon('lich','lịch',['tờ lịch','cuốn lịch'],'tuong',.5,1,(L,x,z,A)=>{kh_(L,x,.42,1.45,2.02,z-.02,z,'#ffffff');dan(L,x,1.45,2.02,.42,z-.024,A(g=>{g.fillStyle='#fff';g.fillRect(0,0,256,256);g.fillStyle='#c8362c';g.fillRect(0,0,256,70);g.fillStyle='#fff';g.font='900 54px T';g.fillText('12',128,38);for(let i=0;i<30;i++){g.fillStyle=i%7===6?'#c8362c':'#6a6478';g.fillRect(20+(i%7)*32,90+(i/7|0)*32,20,16);}}));});
mon('bang_den','bảng đen',['bảng','bảng viết','bảng phấn','bảng trắng'],'tuong',1.9,1,(L,x,z,A,o)=>{khung(L,x,1.15,2.10,1.78,z,'#a8703a');dan(L,x,1.15,2.10,1.78,z-.046,A(chuO(o.chu||['Bài học','hôm nay'],'#f4fff4','#2f6a54',1.9)));kh_(L,x,1.6,1.06,1.10,z-.12,z,'#a8703a',3);});
mon('bang_tin','bảng thông báo',['bảng tin','thông báo','giấy dán tường','bảng ghim'],'tuong',1.2,1,(L,x,z)=>{khung(L,x,1.30,2.08,1.10,z);kh_(L,x,1.10,1.30,2.08,z-.045,z-.04,'#d8b078',1);[[-.36,1.74,.26,.26,'#fffdf4'],[-.02,1.80,.24,.20,'#ffd35a'],[.33,1.70,.26,.30,'#fffdf4'],[-.30,1.38,.30,.24,'#8fd0e8'],[.06,1.40,.24,.30,'#fffdf4'],[.38,1.38,.22,.22,'#f4a0b4']].forEach(([a,y,w,h,c])=>{kh_(L,x+a,w,y,y+h,z-.052,z-.045,c);for(let i=0;i<3;i++)kh_(L,x+a,w*.7,y+h*(.25+i*.2),y+h*(.29+i*.2),z-.054,z-.052,'#8a86a0');L.mem(x+a,y+h-.03,z-.06,.018,.018,.012,'#e2362c',0,1);});});
mon('bang_gia','bảng giá',['thực đơn','menu','bảng menu','bảng thực đơn'],'tuong',1.2,1,(L,x,z,A,o)=>{khung(L,x,1.25,2.12,1.08,z,'#7a4a2c');dan(L,x,1.25,2.12,1.08,z-.046,A(g=>{g.fillStyle='#33302e';g.fillRect(0,0,256,256);g.fillStyle='#ffd35a';let q=44,s=(o.chu&&[].concat(o.chu)[0])||'BẢNG GIÁ';g.font=`900 ${q}px T`;while(g.measureText(s).width>220&&q>18)g.font=`900 ${--q}px T`;g.fillText(s,128,40);for(let i=0;i<5;i++){g.fillStyle='#f4ecdc';g.fillRect(22,82+i*34,96+(i*37)%40,12);g.fillStyle='#8fe0a0';g.fillRect(186,82+i*34,48,12);}}));});
mon('ap_phich','áp phích',['poster','quảng cáo','tờ quảng cáo','áp phích phim','hình dán tường'],'tuong',.75,1,(L,x,z,A,o)=>{const c=o.c||'#e2705a';kh_(L,x,.64,1.18,2.08,z-.015,z,'#ffffff');dan(L,x,1.21,2.05,.58,z-.02,A(g=>{const G=g.createLinearGradient(0,0,0,256);G.addColorStop(0,c);G.addColorStop(1,nhat(c,.55));g.fillStyle=G;g.fillRect(0,0,256,256);g.fillStyle='#fffdf0';g.beginPath();g.arc(128,120,58,0,7);g.fill();g.fillStyle=c;g.beginPath();for(let i=0;i<10;i++){const a=i*.6283-1.571,r=i%2?18:44;g.lineTo(128+Math.cos(a)*r,120+Math.sin(a)*r);}g.fill();const s=(o.chu&&[].concat(o.chu)[0])||'';if(s){let q=46;g.font=`900 ${q}px T`;while(g.measureText(s).width>230&&q>16)g.font=`900 ${--q}px T`;g.fillStyle='#fff';g.fillText(s,128,220);}else for(const y of[204,226]){g.fillStyle='#fffdf0';g.fillRect(56,y,144,10);}}));});
mon('ke_treo','kệ treo tường',['giá treo tường','kệ gia vị','kệ rượu','kệ ly'],'tuong',1.3,1,(L,x,z,A,o)=>{const c=o.c||'#b9784c';for(const y of[1.38,1.82]){kh_(L,x,1.24,y-.045,y,z-.26,z,c,3);for(let i=0;i<7;i++){const X=x-.51+i*.17,k=VUI[(i*2+(y>1.5?3:0))%7],h=.16+.06*((i*3)%4)/3;if((i+(y>1.5?1:0))%3)L.tien(X,y,z-.13,[[.05,0],[.05,h*.65],[.022,h*.8],[.022,h]],[k,k,nhat(k),nhat(k)],0,{n:14});else kh_(L,X,.12,y,y+h*.8,z-.2,z-.06,k);}}});
mon('tu_treo','tủ treo',['tủ bếp treo','tủ treo tường'],'tuong',1.5,1,(L,x,z,A,o)=>{const c=o.c||'#6fa08c';kh_(L,x,1.46,1.62,2.24,z-.34,z,c);for(let i=0;i<3;i++){kh_(L,x-.485+i*.485,.44,1.66,2.20,z-.355,z-.34,nhat(c,.16));kh_(L,x-.485+i*.485+.15,.03,1.72,1.86,z-.38,z-.355,'#f0d8a0');}});
mon('tivi_treo','tivi treo tường',['tivi treo','màn hình treo','màn chiếu','máy chiếu'],'tuong',1.3,1,(L,x,z)=>{kh_(L,x,1.24,1.38,2.12,z-.08,z-.02,'#1c1e2a');kh_(L,x,1.16,1.42,2.08,z-.085,z-.08,'#6fb8d8',6);});
mon('dieu_hoa','điều hòa',['máy lạnh','máy điều hòa'],'tuong',1.0,1,(L,x,z)=>{kh_(L,x,.90,2.20,2.50,z-.24,z,'#f6f9fb');kh_(L,x,.82,2.22,2.27,z-.25,z-.24,'#a8b8c4');kh_(L,x+.32,.06,2.40,2.42,z-.25,z-.24,'#5fe08a',6);});
mon('moc_khan','khăn treo',['khăn tắm','giá treo khăn','khăn','móc khăn','mũ áo treo'],'tuong',1.0,1,(L,x,z)=>{L.ong([x-.46,1.92,z-.10],[x+.46,1.92,z-.10],.016,.016,'#c9d2dc',0,8);[['#8fd0e8',-.28],['#fffdf4',0],['#f4a0b4',.28]].forEach(([c,a],i)=>{kh_(L,x+a,.22,1.42-.08*(i%2),1.94,z-.13,z-.10,c,4);kh_(L,x+a,.222,1.52,1.55,z-.133,z-.13,dam(c,.15));});});
mon('den_tuong','đèn tường',['đèn treo tường'],'tuong',.5,1,(L,x,z)=>{kh_(L,x,.10,1.72,1.96,z-.04,z,'#c98c3a');L.tien(x,1.86,z-.16,[[.13,0],[.08,.20]],'#ffe6a8',6,{n:20});L.ong([x,1.80,z-.03],[x,1.86,z-.16],.014,.014,'#c98c3a',0,7);});
mon('ban_do','bản đồ',['bản đồ thế giới','tấm bản đồ'],'tuong',1.4,1,(L,x,z,A)=>{khung(L,x,1.28,2.10,1.28,z);dan(L,x,1.28,2.10,1.28,z-.046,A(g=>{g.fillStyle='#8fc8e8';g.fillRect(0,0,256,256);g.fillStyle='#8fc07a';for(const[a,b,c,d]of[[56,90,36,46],[80,176,20,40],[136,82,24,30],[142,150,24,42],[196,92,46,40],[222,190,20,16]]){g.beginPath();g.ellipse(a,b,c,d,.3,0,7);g.fill();}}));});
mon('cua','cửa ra vào',['cánh cửa','cửa','cửa gỗ'],'san',1.0,2.1,(L,x,z,A,o)=>{const c=o.c||'#a8683a';kh_(L,x,1.0,0,2.12,z-.05,z,dam(c,.3),3);kh_(L,x,.86,0,2.04,z-.08,z-.05,c,3);for(const[a,b]of[[.18,.92],[1.08,1.88]])kh_(L,x,.60,a,b,z-.095,z-.08,nhat(c,.12),3);L.mem(x+.34,1.0,z-.12,.035,.035,.03,'#f0c25a',0,1);});
// ---------- TREO TRẦN: y từ trần 3.0 xuống ----------
mon('den_tron','đèn tròn',['đèn trần','đèn','đèn thả','bóng đèn','đèn treo'],'tran',1,.7,(L,x,z,A,o)=>{const c=o.c||'#f0a23e';L.ong([x,2.62,z],[x,3,z],.008,.008,'#3a2a2a',0,6);L.tien(x,2.36,z,[[.27,0],[.20,.14],[.05,.24],[.03,.28]],c,0,{n:28});L.mem(x,2.37,z,.10,.09,.10,'#fff2c0',6,1);});
mon('den_chum','đèn chùm',['đèn pha lê'],'tran',1,.7,(L,x,z)=>{L.ong([x,2.5,z],[x,3,z],.012,.012,'#d8a83a',0,6);L.tien(x,2.40,z,[[.03,0],[.09,.06],[.03,.12]],'#e8b84a',0,{n:18});for(let i=0;i<7;i++){const a=i*.8976,X=x+Math.cos(a)*.34,Z=z+Math.sin(a)*.34;L.ong([x,2.46,z],[X,2.44,Z],.012,.010,'#e8b84a',0,6);L.mem(X,2.54,Z,.045,.075,.045,'#fff0c0',6,1);}});
mon('den_long_','đèn lồng',['lồng đèn','đèn lồng đỏ'],'tran',2,.7,(L,x,z,A,o)=>{for(const a of[-.75,0,.75])denLong(L,x+a,2.45+(a?0:.05),z,1.1,3.0,o.c||'#f2452f');});
mon('quat_tran','quạt trần',['quạt treo trần'],'tran',1.6,.5,(L,x,z)=>{L.ong([x,2.70,z],[x,3,z],.02,.02,'#8a94a4',0,8);L.mem(x,2.66,z,.10,.06,.10,'#e8ecf2',0,.8);for(let i=0;i<4;i++){const a=i*1.571+.5;L.mat([[x+Math.cos(a)*.1-Math.sin(a)*.05,2.66,z+Math.sin(a)*.1+Math.cos(a)*.05],[x+Math.cos(a)*.75-Math.sin(a)*.08,2.66,z+Math.sin(a)*.75+Math.cos(a)*.08],[x+Math.cos(a)*.75+Math.sin(a)*.08,2.65,z+Math.sin(a)*.75-Math.cos(a)*.08],[x+Math.cos(a)*.1+Math.sin(a)*.05,2.65,z+Math.sin(a)*.1-Math.cos(a)*.05]],'#b9784c',3);}});
mon('den_dai','đèn dài',['đèn tuýp','đèn huỳnh quang'],'tran',2,.1,(L,x,z)=>{for(const a of[-1.2,1.2])L.hop(x+a-.5,2.95,z-.7,x+a+.5,3.0,z-.45,'#ffffff',6);});
mon('day_den','dây đèn',['dây đèn màu','đèn nháy','đèn màu','dây cờ','cờ trang trí'],'tran',3,.5,(L,x,z)=>{for(let i=0;i<14;i++){const f=k=>[x-2+k*4/14,2.72-.30*Math.sin(((k%7)/7)*3.1416),z+.9],a=f(i),b=f(i+1-1e-6);L.ong(a,b,.006,.006,'#3a2a2a',0,5);L.mem(a[0],a[1]-.05,a[2],.045,.055,.045,VUI[i%7],6,1);}});
mon('bong_bay','bóng bay',['bóng','trang trí sinh nhật'],'tran',2,.8,(L,x,z)=>{for(let i=0;i<8;i++){const X=x-1.3+i*.37,y=2.62+.14*Math.sin(i*2.1);L.mem(X,y,z+.7,.13,.16,.13,VUI[i%7],0,1);L.ong([X,y-.16,z+.7],[X+.02,y-.55,z+.7],.004,.004,'#8a86a0',0,4);}});
// ---------- NGOÀI TRỜI ----------
const NG={ngoai:1};
mon('cay_','cây',['cây xanh','cây to','cây cổ thụ','rặng cây','hàng cây'],'san',1.7,3,(L,x,z,A,o)=>cayTan(L,x,z,{h:1.9,r:.95,n:70,la:/đào|anh đào/.test(o.goi||'')?'dao':'la'}),NG);
mon('cay_dao','cây hoa',['cây anh đào','cây đào','cây hoa anh đào'],'san',1.7,3,(L,x,z)=>cayTan(L,x,z,{h:1.9,r:.95,n:70,la:'dao'}),NG);
mon('cay_dua','cây dừa',['cây cau','cây cọ'],'san',1.2,3.4,(L,x,z)=>cayCau(L,x,z,3.2,2,1.15),NG);
mon('bui_','bụi cây',['bụi hoa','khóm hoa','bồn hoa','luống hoa','vườn rau','luống rau'],'san',1.5,.7,(L,x,z)=>{for(const a of[-.45,.05,.5])bui(L,x+a,z-.3,.42,'la',3+a);const R=sr(((x*19)|0)+5);for(let i=0;i<14;i++)L.mem(x-.7+R()*1.4,.45+R()*.35,z-.62-R()*.1,.05,.05,.03,VUI[(i*3)%7],0,1);},NG);
mon('nha_','nhà',['ngôi nhà','nhà dân','nhà ngói','dãy nhà'],'san',3,3,(L,x,z,A,o)=>{nha3(L,{x,z,w:2.9,d:2,h:1.85,cao:1,tuong:o.c||'#f0d49a',mai:'#c8603c',hien:.35,cot:2});cuaGo(L,x,z,.85,1.5,'#8a4f2c');for(const s of[-1,1])cuaSo(L,x+s*.95,.75,z,.6,.7,{sang:o.dem});},NG);
mon('toa_nha','tòa nhà',['nhà cao tầng','chung cư','tòa nhà cao tầng','cao ốc'],'san',2.4,4.5,(L,x,z,A,o)=>{const c=o.c||'#c8d4e4';kh_(L,x,2.3,0,4.6,z,z+1.6,c);kh_(L,x,2.4,4.6,4.72,z-.06,z+1.6,dam(c));for(let j=0;j<6;j++)for(let i=0;i<4;i++)kh_(L,x-.81+i*.54,.36,.75+j*.64,1.17+j*.64,z-.02,z,(i*7+j*5)%4===0||!o.dem?(o.dem?'#ffe08a':'#7fb8dc'):'#ffe08a',o.dem&&(i*7+j*5)%3===0?0:6);kh_(L,x,.7,0,.6,z-.03,z,'#5a6a80');},NG);
mon('hang_rao','hàng rào',['rào','rào gỗ','lan can'],'san',2.2,.9,(L,x,z,A,o)=>{const c=o.c||'#fffaf0';for(let i=0;i<9;i++){const X=x-1.0+i*.25;kh_(L,X,.13,0,.78,z-.06,z-.02,c,3);L.mat([[X-.065,.78,z-.06],[X+.065,.78,z-.06],[X,.88,z-.06],[X,.88,z-.06]],c,3);}for(const y of[.22,.58])kh_(L,x,2.2,y,y+.07,z-.02,z+.01,dam(c,.12),3);},NG);
mon('cong','cổng',['cổng chào','cổng làng','cổng công viên','cổng vào'],'san',2.8,2.7,(L,x,z,A,o)=>{const c=o.c||'#d8604a';for(const s of[-1,1]){kh_(L,x+s*1.2,.34,0,2.2,z-.2,z+.14,c);kh_(L,x+s*1.2,.44,0,.22,z-.25,z+.19,dam(c));kh_(L,x+s*1.2,.42,2.2,2.28,z-.24,z+.18,'#ffd35a');}kh_(L,x,2.9,2.28,2.76,z-.16,z+.10,c);dan(L,x,2.33,2.71,2.3,z-.166,A(chuO(o.chu||o.bien||'XIN CHÀO','#ffffff',c,5)));},{...NG,coBien:1});
mon('leu','lều',['lều bạt','rạp','rạp xiếc','lều trại'],'san',3,3.6,(L,x,z,A,o)=>{const c=o.c||'#e2453a',n=20,Z=z+1;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,k=i%2?'#fff3dc':c,p=(t,r,y)=>[x+Math.cos(t)*r,y,Z+Math.sin(t)*r];L.mat([p(a,1.35,0),p(b,1.35,0),p(b,1.35,1.8),p(a,1.35,1.8)],k);L.mat([p(a,1.55,1.75),p(b,1.55,1.75),p(b,.05,3.1),p(a,.05,3.1)],k);}kh_(L,x,.7,0,1.35,Z-1.40,Z-1.33,'#5a2030');L.ong([x,3.05,Z],[x,3.55,Z],.02,.02,'#8a5a30',3,7);L.mat([[x,3.3,Z],[x+.4,3.42,Z],[x+.4,3.42,Z],[x,3.55,Z]],'#ffd35a');},NG);
mon('quay_hang','quầy hàng',['sạp hàng','gian hàng','quán vỉa hè','quầy có mái','sạp','xe bán hàng','quầy bán đồ ăn'],'san',1.9,2.3,(L,x,z,A,o)=>{const c=o.c||'#e2564a',Z=z-.4;kh_(L,x,1.7,0,.82,Z-.35,Z+.25,'#b9784c',3);kh_(L,x,1.8,.82,.88,Z-.42,Z+.3,'#f0dcb4',3);for(const a of[-.84,.84])for(const b of[-.32,.25])L.ong([x+a,.8,Z+b],[x+a,2.0,Z+b],.022,.022,'#8a5a30',3,7);for(let i=0;i<8;i++){const a=x-1.0+i*.25;L.mat([[a,1.92,Z-.62],[a+.25,1.92,Z-.62],[a+.25,2.28,Z+.35],[a,2.28,Z+.35]],i%2?'#fff6e4':c);kh_(L,a+.125,.25,1.80,1.92,Z-.63,Z-.615,i%2?'#fff6e4':c);}for(let i=0;i<9;i++)L.mem(x-.68+(i%9)*.17,.95,Z-.22+(i%2)*.18,.085,.075,.085,VUI[i%5],0,1);},NG);
mon('ghe_da','ghế đá',['ghế công viên','ghế băng','ghế ngoài trời'],'san',1.5,.9,(L,x,z)=>{for(let i=0;i<3;i++)kh_(L,x,1.4,.42,.46,z-.62+i*.13,z-.52+i*.13,'#b9784c',3);for(let i=0;i<3;i++)kh_(L,x,1.4,.56+i*.12,.65+i*.12,z-.24,z-.20,'#b9784c',3);for(const s of[-1,1]){kh_(L,x+s*.56,.06,0,.42,z-.60,z-.26,'#3a3e50');kh_(L,x+s*.56,.06,.42,.92,z-.21,z-.16,'#3a3e50');}},NG);
mon('cot_den','cột đèn',['đèn đường','trụ đèn'],'san',.6,3,(L,x,z,A,o)=>{L.tien(x,0,z-.3,[[.12,0],[.10,.16],[.04,.20],[.035,2.5]],'#3a4454',0,{n:16});L.mem(x,2.68,z-.3,.15,.18,.15,o.dem?'#ffe6a0':'#fff6dc',6,1);L.tien(x,2.84,z-.3,[[.18,0],[.04,.10]],'#3a4454',0,{n:16});},NG);
mon('ho_nuoc','hồ nước',['hồ','ao','đài phun nước','bể bơi','hồ bơi'],'san',2.6,1.2,(L,x,z)=>{L.tien(x,0,z-.7,[[1.15,0],[1.15,.24],[1.0,.24],[1.0,.15]],'#c4beb4',12,{n:36});L.tien(x,.16,z-.7,[[1.0,0],[0,.001]],'#5fb8e0',0,{n:30});L.tien(x,.16,z-.7,[[.12,0],[.10,.5],[.38,.56],[.40,.62],[0,.60]],['#c4beb4','#c4beb4','#c4beb4','#7fd0f0','#7fd0f0'],0,{n:24});for(let i=0;i<6;i++){const a=i*1.047;L.mem(x+Math.cos(a)*.10,1.0,z-.7+Math.sin(a)*.1,.05,.24,.05,'#c8f0ff',0,1);}},NG);
mon('san_khau','sân khấu',['bục sân khấu','sàn diễn'],'san',3.4,2.7,(L,x,z,A,o)=>{const c=o.c||'#c8343c';kh_(L,x,3.4,0,.36,z-.8,z+.6,'#a8683a',3);kh_(L,x,3.4,.36,2.6,z+.5,z+.55,'#3a2450');L.vai(x-1.7,x-1.0,.36,2.62,z+.35,.05,4,c);L.vai(x+1.0,x+1.7,.36,2.62,z+.35,.05,4,c);L.vai(x-1.7,x+1.7,2.2,2.66,z+.28,.05,9,c);for(const a of[-.8,0,.8])L.mem(x+a,2.58,z+.1,.09,.09,.09,'#fff0b0',6,1);},{coTrongNha:1});
mon('o_to','ô tô',['xe hơi','xe con','taxi','xe ô tô'],'san',2.6,1.3,(L,x,z,A,o)=>{const c=o.c||'#e2564a',Z=z-.6;L.mem(x,.50,Z,1.22,.28,.48,c,0,.3);L.mem(x+.05,.88,Z,.72,.30,.42,nhat(c,.1),0,.35);for(const[a,w]of[[-.30,.52],[.36,.56]])kh_(L,x+a,w,.80,1.06,Z-.435,Z-.41,'#bfe8f8');for(const a of[-.74,.76]){L.ong([x+a,.25,Z-.50],[x+a,.25,Z-.36],.24,.24,'#24222c',0,22);L.ong([x+a,.25,Z-.51],[x+a,.25,Z-.50],.13,.13,'#c9d2dc',0,18);}L.mem(x-1.18,.56,Z-.3,.05,.07,.09,'#fff0b0',6,1);L.mem(x+1.18,.56,Z-.3,.05,.06,.09,'#ff5a4a',6,1);},NG);
mon('xe_buyt','xe buýt',['xe khách','xe bus','xe đò'],'san',3.6,2.3,(L,x,z,A,o)=>{const c=o.c||'#4f9ad0',Z=z-.4;L.mem(x,1.18,Z,1.75,.88,.55,c,0,.18);kh_(L,x,3.42,.62,.78,Z-.565,Z-.54,'#fffaf0');for(let i=0;i<5;i++)kh_(L,x-1.30+i*.60,.50,1.16,1.72,Z-.57,Z-.53,'#bfe8f8');kh_(L,x+1.46,.36,.42,1.72,Z-.575,Z-.53,'#dff4fa');for(const a of[-1.05,.95]){L.ong([x+a,.30,Z-.58],[x+a,.30,Z-.4],.29,.29,'#24222c',0,22);L.ong([x+a,.30,Z-.59],[x+a,.30,Z-.58],.15,.15,'#c9d2dc',0,18);}},NG);
mon('thung_rac','thùng rác',['sọt rác'],'san',.6,.9,(L,x,z,A,o)=>{const c=o.c||'#3f9a62';L.tien(x,0,z-.3,[[.19,0],[.24,.68]],c,0,{n:20});L.tien(x,.68,z-.3,[[.26,0],[.26,.05],[.10,.14],[0,.15]],dam(c),0,{n:20});},{coTrongNha:1});
mon('cau_truot','cầu trượt',['xích đu','đồ chơi trẻ em','khu vui chơi','bập bênh'],'san',2.2,1.7,(L,x,z)=>{for(const a of[-.9,-.4])for(const b of[-.5,-.1])L.ong([x+a,0,z+b],[x+a,1.6,z+b],.03,.03,'#4fa3c8',0,8);kh_(L,x-.65,.6,1.0,1.06,z-.56,z-.04,'#ffd35a');for(let i=0;i<4;i++)kh_(L,x-.65,.5,.22+i*.22,.25+i*.22,z-.54,z-.50,'#4fa3c8');L.mat([[x-.36,1.04,z-.52],[x+.95,.12,z-.52],[x+.95,.12,z-.08],[x-.36,1.04,z-.08]],'#e2564a');for(const b of[-.52,-.08])L.mat([[x-.36,1.0,z+b],[x+.95,.08,z+b],[x+.95,.24,z+b],[x-.36,1.18,z+b]],'#ff8a6a');L.mai([x-1.05,1.55,z-.65],[x-.25,1.55,z-.65],[x-.45,2.0,z-.3],[x-.85,2.0,z-.3],'#6fb86a',0);},NG);
mon('du_quay','đu quay',['vòng quay','vòng đu quay'],'san',3.2,3.6,(L,x,z)=>{const Z=z+.8,y=1.95,r=1.45;for(let i=0;i<20;i++){const f=k=>[x+Math.cos(k*.31416)*r,y+Math.sin(k*.31416)*r,Z];L.ong(f(i),f(i+1),.04,.04,'#fffaf0',0,7);}for(let i=0;i<10;i++){const a=i*.62832,p=[x+Math.cos(a)*r,y+Math.sin(a)*r,Z];L.ong([x,y,Z],p,.02,.02,'#c8d4e4',0,6);L.mem(p[0],p[1]-.18,Z-.1,.18,.16,.15,VUI[i%7],0,.5);}for(const s of[-1,1])L.ong([x+s*.8,0,Z-.1],[x,y,Z-.1],.05,.05,'#4a6a9a',0,8);L.mem(x,y,Z-.1,.14,.14,.08,'#ffd35a',0,1);},NG);
mon('thuyen','thuyền',['con thuyền','tàu thuyền','chiếc thuyền','ghe'],'san',2.6,1.3,(L,x,z,A,o)=>{const c=o.c||'#a8683a';L.mem(x,.24,z-.4,1.2,.22,.36,c,3,.6);L.mem(x,.40,z-.4,1.05,.05,.27,'#5a3424',3,.6);for(let i=0;i<8;i++){const a=i/8*3.1416;L.ong([x-.45,.4+Math.sin(a)*.42,z-.4+Math.cos(a)*.3],[x+.45,.4+Math.sin(a)*.42,z-.4+Math.cos(a)*.3],.07,.07,'#d8b46a',11,6);}},NG);
mon('dong_rom','đống rơm',['rơm','cây rơm','ụ rơm'],'san',1.5,1.5,(L,x,z)=>{L.tien(x,0,z-.2,[[.66,0],[.70,.45],[.46,1.0],[.06,1.45],[0,1.46]],'#e8c25a',11,{n:26});L.ong([x,1.4,z-.2],[x,1.75,z-.2],.03,.02,'#8a5a30',3,7);},NG);
mon('gian_giao','giàn giáo',['cần cẩu','công trình','giàn thép'],'san',2.4,3,(L,x,z)=>{for(const a of[-1.1,0,1.1])for(const b of[-.5,.1])L.ong([x+a,0,z+b],[x+a,2.9,z+b],.03,.03,'#e8a23a',0,7);for(const y of[.9,1.8,2.7]){kh_(L,x,2.3,y,y+.05,z-.55,z+.15,'#b98a56',3);L.ong([x-1.1,y+.45,z-.5],[x+1.1,y+.45,z-.5],.02,.02,'#e8a23a',0,6);}for(const s of[0,1])L.ong([x-1.1+s*1.1,.05,z-.5],[x+s*1.1,.9,z-.5],.018,.018,'#e8a23a',0,6);kh_(L,x-.5,.6,.95,1.15,z-.4,z,'#c8603c',.5);},NG);
mon('song','biển cả',['biển','mặt biển','sóng biển','sông','bãi cát'],'san',0,0,(L,x,z)=>{L.hop(-9,.005,z+.4,9,.02,14,'#3f9fd0',0);for(let i=0;i<5;i++)L.vai(-9,9,.02,.05,z+.4+i*1.1,.12,6,i%2?'#bfeaf8':'#ffffff');},{...NG,nen:1});
mon('du_bai','ô che nắng',['dù che nắng','dù bãi biển','ghế bãi biển','ô bãi biển'],'san',1.9,2.2,(L,x,z,A,o)=>{const Z=z-.5,n=16,C=[o.c||'#e2564a','#fff6e4'];L.ong([x,0,Z],[x,2.0,Z],.025,.025,'#fffaf0',0,8);for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=(t,r,y)=>[x+Math.cos(t)*r,y,Z+Math.sin(t)*r];L.mat([p(a,.95,1.72),p(b,.95,1.72),p(b,.03,2.12),p(a,.03,2.12)],C[(i/2|0)%2]);}L.mat([[x+.15,.22,Z-.35],[x+1.0,.22,Z-.35],[x+1.0,.22,Z+.15],[x+.15,.22,Z+.15]],'#4fa3c8');L.mat([[x+1.0,.22,Z-.35],[x+1.3,.65,Z-.35],[x+1.3,.65,Z+.15],[x+1.0,.22,Z+.15]],'#4fa3c8');},NG);
// ---------- tìm món, xếp phòng ----------
function timMon(s,cho,ngoai){s=' '+s.normalize('NFC').toLowerCase().replace(/"[^"]*"/g,' ').replace(/#[0-9a-f]{3,6}/g,' ').replace(/[^\p{L}\d]+/gu,' ').trim()+' ';let b=null,d=0;for(const M of Object.values(MON))for(const g of M.goi){const k=g.length+(cho&&M.cho===cho?.6:0)+(!!M.ngoai===!!ngoai?.3:0);if(k>d&&coTu(s,g)){d=k;b=M;}}return b;}
const LENH_KHUON=/^(biển|sau|sàn|tường|bên|hai bên|trần|treo|nền)\s*[:：]/i;
// mỗi món trong câu: "bảng giá "CẮT TÓC" #e2564a"
const tachMon=(l,cho,ng)=>{const s=l.replace(/^[^:：]*[:：]/,'');return(s.match(/(?:"[^"]*"|[^,;])+/g)||[]).map(p=>{const M=timMon(p,cho,ng);return M&&{M,o:{c:((p.match(/#[0-9a-f]{6}\b/i)||[])[0]||'').toLowerCase()||undefined,chu:(p.match(/"([^"]{1,40})"/)||[])[1],goi:p.toLowerCase()}};}).filter(Boolean);};
// D: {ngoai,dem,L:[câu]}; trả danh sách món đã có chỗ
function xepPhong(D){const san=[],tuong=[],tran=[],ben=[],nen=[];let bien=null;for(const l0 of D.L){const l=l0.normalize('NFC'),k=(l.match(LENH_KHUON)||[,''])[1].toLowerCase();if(!k)continue;if(k==='biển'){const m=l.match(/"([^"]{1,30})"/),c=l.match(/#[0-9a-f]{6}\b/gi)||[];bien={chu:(m?m[1]:l.replace(/^[^:：]*[:：]/,'').replace(/#[0-9a-f]{6}/gi,'')).trim().toUpperCase().slice(0,26),c:c.length>1?c[1]:c[0]};continue;}
  const cho=k==='tường'?'tuong':k==='trần'||k==='treo'?'tran':'san';for(const x of tachMon(l,cho,D.ngoai)){if(x.M.nen){nen.push(x);continue;}const c=x.M.cho;if(D.ngoai&&(c==='tuong'))continue;if(!D.ngoai&&x.M.ngoai)continue;(c==='tran'?tran:c==='tuong'?tuong:k==='bên'||k==='hai bên'?ben:san).push(x);}}
 // sàn: món rộng xếp dần từ giữa ra, tổng không quá bề ngang phòng
 const RO=D.rong||2.7,RG=D.ngoai?6.4+(RO-2.7)*2:RO*2-.5,ra=[];let S=[],w=0;for(const x of san){if(S.length<5&&w+x.M.w<=RG){S.push(x);w+=x.M.w+.12;}else if(ben.length<2)ben.push(x);}const he=S.length>1?Math.min(.55,(RG-(w-.12*S.length))/(S.length)):0;let X=-(w-.12*S.length+he*(S.length-1))/2;for(const x of S){ra.push({...x,x:X+x.M.w/2,z:0});X+=x.M.w+he;}
 ben.slice(0,2).forEach((x,i)=>{const s=i?1:-1;ra.push({...x,x:s*(D.ngoai?1.95+(RO-2.7)*1.1:RO-.08-x.M.w/2-.06),z:-1.35,ben:1});});
 // tường: chỉ treo ở khoảng không bị đồ cao che
 const chan=ra.filter(r=>r.M.h>1.12&&!r.ben).map(r=>[r.x-r.M.w/2-.06,r.x+r.M.w/2+.06]),dat=[];for(const x of tuong.slice(0,4)){let b=null,bd=9;for(let q=-RO+.4;q<=RO-.39;q+=.05){const a=q-x.M.w/2-.08,e=q+x.M.w/2+.08;if(a<-RO+.1||e>RO-.1)continue;if(x.M.id!=='dieu_hoa'&&chan.some(c=>e>c[0]&&a<c[1]))continue;if(dat.some(c=>e>c[0]&&a<c[1]))continue;const d=Math.abs(q)+(dat.length?0:Math.abs(q)*.1);if(d<bd){bd=d;b=q;}}if(b!==null){dat.push([b-x.M.w/2-.08,b+x.M.w/2+.08]);ra.push({...x,x:b,z:0});}}
 tran.slice(0,2).forEach((x,i)=>ra.push({...x,x:0,z:0,tran:1,i}));nen.slice(0,1).forEach(x=>ra.push({...x,x:0,z:0}));return{mon:ra,bien};}
function vePhong(L,D,A){const P=D.xep||(D.xep=xepPhong(D)),Z=D.ngoai?5.6:4.97;for(const r of P.mon){const o={...r.o,dem:D.dem,bien:P.bien&&P.bien.chu};r.M.ve(L,r.x,r.tran?(P.bien?1.75:2.7):Z+r.z-(r.M.id==='san_khau'&&!D.ngoai?.62:0),A,o);if(r.M.cho==='san'&&!r.M.nen&&!r.tran)L.b.push([[r.x-r.M.w/2,0,Z+r.z-.75],[r.x+r.M.w/2,Math.min(1.4,r.M.h),Z+r.z]]);}
 if(!P.mon.some(r=>r.tran)&&!D.ngoai&&!D.dem)MON.den_dai.ve(L,0,2.6,A,{});if(!P.mon.some(r=>r.tran)&&!D.ngoai&&D.dem)MON.den_tron.ve(L,0,2.7,A,{});
 if(P.bien&&P.bien.chu&&!P.mon.some(r=>r.M.coBien)){const s=P.bien.chu,w=Math.min(D.ngoai?2.8:3.0,Math.max(1.2,s.length*.20)),c=P.bien.c||'#2f7f86',s_=sangMau(c)>.62?'#2a1c38':'#ffffff',y0=D.ngoai?2.45:2.40,z=D.ngoai?4.72:Z-.02;if(D.ngoai)for(const k of[-1,1])L.ong([k*(w/2-.1),0,z+.05],[k*(w/2-.1),y0,z+.05],.04,.04,'#8a5a30',3,8);kh_(L,0,w+.10,y0-.04,y0+.44,z-.05,z,dam(c,.3));dan(L,0,y0,y0+.40,w,z-.056,A(chuO(s,s_,c,w/.40)));}}
const sangMau=c=>{const[r,g,b]=mau(c);return r*.3+g*.59+b*.11;};
// màu tường không quá tối, không quá chói; sàn đủ đậm hơn tường
const mauTuong=c=>{let k=0;while(sangMau(c)<.68&&k++<12)c=mix(c,'#ffffff',.16);return mix(c,'#fff4e0',.12);},mauSan=c=>{let k=0;while(sangMau(c)<.34&&k++<10)c=mix(c,'#ffe8c8',.15);while(sangMau(c)>.86&&k++<20)c=mix(c,'#8a7a6a',.12);return c;};

// THÊM ĐỒ CẦM TAY + KHUÔN CHO ĐỒ CHƯA CÓ. Gốc 0,0,0 là chỗ tay nắm, người cao 1,9.
const vong=(L,x,y,z,r,d,c,n=20,ky=1)=>{for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;L.ong([x+Math.cos(a)*r,y+Math.sin(a)*r*ky,z],[x+Math.cos(b)*r,y+Math.sin(b)*r*ky,z],d,d,c,0,7);}};
vat('keo','cái kéo',['kéo cắt tóc','cây kéo','kéo','kéo cắt giấy'],'mot',L=>{for(const s of[-1,1]){vong(L,s*.052,-.085,s*.006,.046,.014,'#e2453a',16,1.25);L.ong([s*.034,-.03,s*.006],[-s*.012,.06,s*.006],.013,.013,'#e2453a',0,8);L.mat([[-s*.030,.05,s*.008],[-s*.002,.05,s*.008],[-s*.052+s*.010,.30,s*.008],[-s*.058,.30,s*.008]].map(p=>p),'#dfe6f0');L.mat([[-s*.034,.05,s*.004],[s*.004,.05,s*.004],[-s*.040,.31,s*.004],[-s*.060,.31,s*.004]],'#aab6c6');}L.mem(0,.055,-.014,.014,.014,.010,'#5a6474',0,1);});
vat('luoc','cái lược',['lược','lược chải đầu','cây lược'],'mot',L=>{L.hop(-.035,-.09,-.010,0,.30,.010,'#3f7fd8');L.mem(-.018,-.10,0,.022,.03,.012,'#3f7fd8',0,.8);for(let i=0;i<13;i++)L.hop(0,.055+i*.019,-.006,.075,.063+i*.019,.006,'#6fa4ea');});
vat('may_say','máy sấy tóc',['máy sấy'],'mot',L=>{L.ong([0,-.09,0],[0,.10,0],.028,.032,'#e87aa0',0,14);L.ong([-.17,.15,0],[.09,.15,0],.050,.070,'#f4a0b8',0,20);L.ong([-.20,.15,0],[-.17,.15,0],.058,.052,'#3a3440',0,20);L.mem(.09,.15,0,.045,.07,.07,'#e87aa0',0,1);L.hop(-.012,.03,-.036,.012,.07,-.028,'#ffffff');});
vat('guong_tay','cái gương',['gương tay','gương','gương soi'],'mot',L=>{L.ong([0,-.10,0],[0,.08,0],.016,.020,'#c98c50',3,9);L.mem(0,.20,0,.115,.135,.018,'#c98c50',3,1);L.mem(0,.20,-.012,.092,.112,.012,'#cfeef8',0,1);L.mat([[-.05,.13,-.026],[-.02,.13,-.026],[.05,.27,-.026],[.02,.27,-.026]],'#ffffff');});
vat('noi_canh','nồi canh',['bát canh','nồi lẩu','nồi súp','nồi cháo','tô canh','nồi phở'],'hai',L=>{L.tien(0,-.08,0,[[.15,0],[.19,.05],[.19,.17],[.17,.17],[0,.14]],['#d8433a','#d8433a','#d8433a','#f4b04a','#f4b04a'],0,{n:30});L.tien(0,.09,0,[[.195,0],[.195,.018],[.17,.018]],'#fff0d8',0,{n:30});for(let i=0;i<9;i++){const a=i*2.4,r=.03+.012*i;L.mem(Math.cos(a)*r,.075,Math.sin(a)*r,.034,.022,.034,['#6fb04a','#ff8a4a','#fff4dc'][i%3],0,1);}for(const s of[-1,1])L.ong([s*.19,.05,0],[s*.25,.06,0],.018,.022,'#5a2430',0,9);});
vat('den_pin','đèn pin',['cái đèn pin'],'mot',L=>{L.ong([0,-.10,0],[0,.10,0],.026,.026,'#3a4660',0,14);L.ong([0,.10,0],[0,.17,0],.028,.052,'#ffb02e',0,18);L.mem(0,.175,0,.046,.016,.046,'#fff6c8',6,1);L.hop(-.010,.0,-.034,.010,.05,-.024,'#e2453a');});
const thu4=(L,c,o={})=>{const b=o.bung||nhat(c,.6);L.mem(0,.02,0,.13,.115,.10,c,0,1);L.mem(0,-.01,-.055,.075,.08,.055,b,0,1);L.mem(-.015,.19,-.03,.115,.10,.095,c,0,1);for(const s of[-1,1]){if(o.tai==='cup'){L.mem(-.015+s*.105,.18,-.02,.035,.075,.03,dam(c,.3),0,1);}else if(o.tai==='dai'){L.mem(-.015+s*.05,.34,-.01,.030,.095,.022,c,0,1);L.mem(-.015+s*.05,.34,-.026,.016,.07,.012,'#ffb8c4',0,1);}else L.tien(-.015+s*.068,.255,-.02,[[.042,0],[.004,.085]],c,0,{n:12});L.mem(-.015+s*.042,.205,-.118,.017,.022,.010,'#1a1420',0,1);L.mem(-.015+s*.042-.005,.213,-.127,.006,.007,.004,'#ffffff',0,1);L.mem(s*.06,-.085,-.06,.036,.035,.045,b,0,1);}L.mem(-.015,.165,-.122,.030,.022,.016,b,0,1);L.mem(-.015,.176,-.138,.012,.009,.008,'#d8606a',0,1);if(o.duoi)L.ong([.11,-.02,.03],[.20,.12,.04],.026,.022,c,0,9);};
vat('meo','con mèo',['mèo','mèo con','chú mèo'],'hai',L=>thu4(L,'#f0a04a',{duoi:1}));
vat('cho','con chó',['chó','cún','cún con','chú chó','chó con'],'hai',L=>thu4(L,'#d89a5a',{tai:'cup',duoi:1}));
vat('tho','con thỏ',['thỏ','chú thỏ'],'hai',L=>thu4(L,'#f6f2ee',{tai:'dai'}));
vat('heo','con lợn',['lợn','heo','con heo','lợn đất','heo đất','ống heo'],'hai',L=>thu4(L,'#ff9ab0'));
vat('ga','con gà',['gà','gà trống','gà mái','con vịt','vịt','con chim','chim'],'hai',L=>{L.mem(.02,.03,0,.15,.12,.10,'#f6e8d0',0,1);L.mem(-.10,.18,0,.065,.075,.06,'#f6e8d0',0,1);L.ong([-.05,.06,0],[-.09,.16,0],.07,.05,'#f6e8d0',0,12);L.tien(-.19,.17,0,[[.0,0],[.022,.012],[0,.03]],'#f0a02e',0,{n:8});for(let i=0;i<3;i++)L.mem(-.12+i*.028,.262-.006*i,0,.020,.030,.012,'#e2362c',0,1);L.mem(-.145,.12,0,.016,.030,.012,'#e2362c',0,1);L.mem(-.13,.195,-.055,.012,.014,.008,'#1a1420',0,1);L.mem(.05,.04,-.09,.09,.065,.02,'#d8a86a',0,1);for(let i=0;i<4;i++)L.mem(.17+.012*i,.10+.035*i,0,.045,.075,.014,['#3a8a6a','#2f6f9a','#e2562a','#c8862c'][i],0,1);});
vat('trung','làn trứng',['trứng','quả trứng','giỏ trứng','rổ trứng','vỉ trứng'],'xach',L=>{L.tien(0,-.38,0,[[.13,0],[.18,.16],[.19,.16],[.17,.16],[0,.12]],['#c98c4a','#c98c4a','#c98c4a','#a8703a','#a8703a'],4,{n:26});for(const[a,b]of[[-.08,-.05],[.0,-.08],[.08,-.05],[-.05,.05],[.05,.05]])L.mem(a,-.19,b,.045,.056,.045,(a+b)%.1>0?'#fff2dc':'#f0cfa4',0,1);for(let i=0;i<10;i++){const f=k=>{const t=k/10*3.1416;return[-Math.cos(t)*.17,-.22+Math.sin(t)*.22,0];};L.ong(f(i),f(i+1),.012,.012,'#a8703a',3,7);}});
vat('dao','con dao',['dao','dao phay','dao thái'],'mot',L=>{L.ong([0,-.08,0],[0,.06,0],.020,.022,'#6a3a24',3,9);L.hop(-.012,.06,-.005,.075,.28,.005,'#dfe6f0');L.mat([[-.012,.28,0],[.075,.28,0],[-.012,.32,0],[-.012,.32,0]],'#dfe6f0');});
vat('dua','đôi đũa',['đũa','thìa','cái thìa','cái muỗng','muỗng','cái muôi'],'mot',L=>{for(const s of[-1,1])L.ong([s*.010,-.10,0],[s*.028,.30,-.01],.008,.006,'#b8703a',3,7);});
vat('banh_mi','bánh mì',['ổ bánh mì','cái bánh mì','bánh bao','bánh mì kẹp'],'mot',L=>{L.mem(0,.06,0,.17,.062,.06,'#e0a050',0,.8);for(const a of[-.08,-.01,.06])L.ong([a,.115,-.02],[a+.045,.10,-.045],.010,.010,'#f8d8a0',0,7);L.mem(0,.055,-.048,.15,.018,.022,'#6fb04a',0,.8);L.mem(0,.045,-.052,.13,.014,.018,'#d8604a',0,.8);});
vat('kem','cây kem',['kem','que kem','kem ốc quế'],'mot',L=>{L.tien(0,-.12,0,[[.004,0],[.055,.19]],'#d8a050',4,{n:18});L.mem(0,.12,0,.070,.066,.070,'#ffb8cc',0,1);L.mem(0,.21,0,.055,.052,.055,'#fff6e0',0,1);L.mem(.01,.275,0,.022,.022,.022,'#e2362c',0,1);});
vat('pizza','bánh pizza',['pizza','bánh xèo','đĩa bánh'],'hai',L=>{L.tien(0,-.03,0,[[.21,0],[.24,.02],[.235,.045],[.20,.05],[0,.045]],['#d8984a','#d8984a','#d8984a','#ffd060','#ffd060'],0,{n:32});for(let i=0;i<9;i++){const a=i*2.4,r=.04+.016*i;L.mem(Math.cos(a)*r,.022,Math.sin(a)*r,.034,.010,.034,i%3?'#d8433a':'#5fa04a',0,1);}});
vat('dia_do_an','đĩa đồ ăn',['đĩa thức ăn','khay thức ăn','khay cơm','đĩa cơm','đĩa rau','đĩa thịt','khay','cơm rang','cơm tấm','món ăn','mâm','đĩa'],'hai',L=>{L.tien(0,-.03,0,[[.12,0],[.23,.03],[.22,.035],[.13,.015],[0,.015]],'#ffffff',0,{n:32});L.mem(-.05,.025,0,.085,.055,.08,'#fff8e8',0,1);L.mem(.08,.015,-.04,.05,.026,.045,'#c8703a',0,.8);L.mem(.07,.020,.05,.045,.030,.04,'#6fb04a',0,1);L.mem(.02,.022,-.10,.028,.018,.028,'#ff8a4a',0,1);L.mem(.13,.018,.0,.026,.018,.026,'#e2453a',0,1);});
vat('dua_hau','quả dưa hấu',['dưa hấu','miếng dưa','quả dưa'],'hai',L=>{L.mem(0,.05,0,.19,.155,.15,'#3f9a4a',0,1);for(let i=-2;i<3;i++)L.mem(i*.065,.05,-.004,.014,.150-.012*i*i,.152-.010*i*i,'#2a6a34',0,1);L.ong([0,.20,0],[.02,.25,0],.010,.007,'#6a7a3a',0,6);});
vat('chuoi','nải chuối',['chuối','quả chuối','buồng chuối'],'mot',L=>{for(let j=0;j<4;j++)for(let i=0;i<5;i++){const f=k=>[-.09+j*.030+Math.sin(k*.42)*.10,.20-k*.062,-.02*j+Math.cos(k*.5)*.03];L.ong(f(i),f(i+1),.026-Math.abs(i-2)*.004,.026-Math.abs(i-1)*.004,'#ffd23a',0,8);}L.mem(-.05,.215,0,.05,.025,.035,'#8a7a3a',0,1);});
vat('ngo','bắp ngô',['ngô','ngô luộc','củ cà rốt','cà rốt'],'mot',L=>{L.mem(0,.12,0,.055,.17,.055,'#ffd23a',4,.9);for(const s of[-1,1])L.mat([[s*.02,-.08,-.03],[s*.09,.02,-.03],[s*.07,.17,-.05],[s*.01,.04,-.055]],'#6fb04a');L.ong([0,-.13,0],[0,-.03,0],.018,.030,'#6fb04a',0,9);});
vat('chai','chai rượu',['chai','chai bia','chai dầu gội','chai nước mắm','lọ','chai sữa','rượu','bia','chai nước hoa','nước hoa'],'mot',L=>{L.tien(0,-.12,0,[[.052,0],[.056,.02],[.056,.22],[.020,.30],[.020,.37],[0,.37]],'#3a8a5a',0,{n:20});L.tien(0,-.05,0,[[.058,0],[.058,.10]],'#fff4dc',0,{n:20});L.tien(0,.24,0,[[.024,0],[.024,.03],[0,.03]],'#d8a83a',0,{n:14});});
vat('lo_thuoc','lọ thuốc',['thuốc','hộp thuốc','viên thuốc','lọ kem','hũ','hũ mắm','lọ mắm','hũ muối'],'mot',L=>{L.tien(0,-.07,0,[[.062,0],[.068,.02],[.068,.17],[.052,.19]],'#ffffff',0,{n:22});L.tien(0,-.03,0,[[.070,0],[.070,.09]],'#4fb8a0',0,{n:22});L.tien(0,.12,0,[[.060,0],[.060,.05],[0,.05]],'#e2564a',0,{n:22});L.hop(-.030,.005,-.076,.030,.021,-.068,'#ffffff');L.hop(-.008,-.017,-.076,.008,.043,-.068,'#ffffff');});
vat('dan_ghi_ta','đàn ghi ta',['ghi ta','guitar','đàn guitar','cây đàn','đàn','đàn bầu','đàn nguyệt'],'hai',L=>{L.mem(-.12,-.05,0,.15,.14,.045,'#d8893a',3,.9);L.mem(.05,.02,0,.115,.11,.045,'#d8893a',3,.9);L.mem(-.02,-.01,-.046,.045,.045,.006,'#3a2018',0,1);L.ong([.12,.05,-.015],[.44,.20,-.015],.020,.018,'#7a4424',3,8);L.mem(.48,.22,-.015,.055,.034,.018,'#5a3020',3,.5);for(const k of[-.010,0,.010])L.ong([-.14,-.06+k,-.052],[.46,.21+k,-.036],.0022,.0022,'#fff6dc',0,4);L.hop(-.17,-.085,-.056,-.14,-.02,-.044,'#5a3020');});
vat('sao','cây sáo',['sáo','kèn','cây kèn'],'mot',L=>{L.ong([-.20,.02,0],[.24,.10,0],.017,.017,'#c8a04a',3,10);for(let i=0;i<5;i++)L.mem(-.02+i*.045,.062+i*.0082,-.018,.006,.006,.003,'#3a2418',0,1);});
vat('trong_','cái trống',['trống','trống cơm','chiêng'],'hai',L=>{L.ong([0,.05,-.10],[0,.05,.10],.17,.17,'#c8362c',0,28);L.ong([0,.05,-.112],[0,.05,-.10],.165,.175,'#fff0d0',0,28);for(let i=0;i<10;i++){const a=i*.628;L.mem(Math.cos(a)*.155,.05+Math.sin(a)*.155,-.114,.010,.010,.005,'#d8a83a',0,1);}});
vat('bong_da','quả bóng',['bóng','bóng đá','bóng rổ','trái bóng'],'hai',L=>{L.mem(0,.05,0,.15,.15,.15,'#ffffff',0,1);for(const[a,b]of[[0,.05],[-.10,.12],[.10,.12],[-.075,-.05],[.075,-.05]]){const z=-Math.sqrt(Math.max(0,.0226-a*a-(b-.05)**2));L.mem(a,b,z,.034,.034,.010,'#2a2834',0,.9);}});
vat('dien_thoai_','cái điện thoại cũ',['điện thoại bàn','bộ đàm','điện thoại cục gạch'],'mot',L=>{L.hop(-.04,-.08,-.018,.04,.14,.018,'#3a4a6a');L.hop(-.030,.05,-.021,.030,.12,-.018,'#a8e0b0',6);for(let j=0;j<4;j++)for(let i=0;i<3;i++)L.hop(-.028+i*.021,-.065+j*.026,-.022,-.014+i*.021,-.048+j*.026,-.018,'#e8ecf4');L.ong([.028,.14,0],[.028,.20,0],.007,.006,'#2a2c3a',0,6);});
vat('dong_ho_','cái đồng hồ',['đồng hồ','đồng hồ báo thức','đồng hồ đeo tay'],'mot',L=>{L.ong([0,.09,-.03],[0,.09,.03],.105,.105,'#e2564a',0,26);L.ong([0,.09,-.034],[0,.09,-.030],.088,.088,'#fffdf4',0,26);L.hop(-.005,.09,-.038,.005,.155,-.034,'#2a1c28');L.hop(0,.085,-.038,.050,.095,-.034,'#2a1c28');for(const s of[-1,1]){L.mem(s*.065,.20,0,.036,.028,.03,'#ffd35a',0,1);L.ong([s*.06,0,0],[s*.085,-.035,0],.010,.008,'#5a4a50',0,6);}});
vat('nhan','chiếc nhẫn',['nhẫn','nhẫn cưới','hộp nhẫn','vòng tay','dây chuyền','trang sức'],'mot',L=>{L.hop(-.075,-.05,-.055,.075,.02,.055,'#a82a44');L.mat([[-.075,.02,.055],[.075,.02,.055],[.075,.13,.09],[-.075,.13,.09]],'#c83a58');vong(L,0,.055,0,.038,.008,'#ffcf3a',18);L.mem(0,.105,0,.022,.020,.02,'#bff0ff',6,.6);});
vat('khan','cái khăn',['khăn','khăn quàng','khăn len','khăn tay','khăn tắm','tấm vải','vải','chăn','cái chăn'],'hai',L=>{L.mem(0,.04,0,.21,.045,.11,'#e2705a',4,.4);L.mem(0,.105,0,.20,.038,.10,'#ffd9a8',4,.4);L.mem(0,.16,0,.19,.034,.095,'#e2705a',4,.4);});
vat('ao','cái áo',['áo','áo khoác','áo len','quần áo','bộ quần áo','áo dài','váy','cái váy','áo mới','đồng phục','bộ đồ'],'hai',L=>{const c='#4f8fd8';L.mem(0,.08,0,.145,.185,.035,c,4,.35);for(const s of[-1,1])L.ong([s*.11,.22,0],[s*.24,.08,0],.052,.045,c,4,10);L.mem(0,.265,-.012,.055,.022,.028,'#ffffff',0,.8);L.hop(-.004,-.08,-.042,.004,.24,-.034,'#ffffff');for(let i=0;i<4;i++)L.mem(.018,.18-i*.07,-.040,.010,.010,.005,'#ffd35a',0,1);});
vat('giay_','đôi giày',['giày','dép','đôi dép','giày cao gót','giày thể thao','chiếc giày','hài','chiếc hài'],'hai',L=>{for(const s of[-1,1]){L.mem(s*.075,.0,-.03,.055,.045,.13,'#e2564a',0,.7);L.mem(s*.075,.055,.045,.048,.055,.055,'#e2564a',0,.7);L.hop(s*.075-.055,-.055,-.155,s*.075+.055,-.030,.10,'#ffffff');for(let i=0;i<3;i++)L.hop(s*.075-.028,.035,-.09+i*.035,s*.075+.028,.050,-.080+i*.035,'#ffffff');}});
vat('mu','cái mũ',['mũ','mũ bảo hiểm','nón bảo hiểm','mũ len','mũ lưỡi trai'],'hai',L=>{L.tien(0,-.02,0,[[.17,0],[.165,.07],[.12,.14],[.05,.175],[0,.18]],'#3f8fd0',0,{n:28});L.mem(0,-.005,-.15,.13,.016,.09,'#2f6fa8',0,.8);L.tien(0,-.02,0,[[.174,0],[.172,.035]],'#ffffff',0,{n:28});L.mem(0,.165,0,.018,.014,.018,'#ffffff',0,1);});
vat('kinh_lup','kính lúp',['cái kính lúp','ống nhòm'],'mot',L=>{L.ong([0,-.12,0],[0,.06,0],.016,.020,'#7a4424',3,9);vong(L,0,.16,0,.095,.013,'#d8a83a',24);L.mem(0,.16,0,.086,.086,.006,'#d4f0fa',0,1);L.mem(-.03,.19,-.007,.022,.030,.003,'#ffffff',0,1);});
vat('bua','cái búa',['búa','cờ lê','mỏ lết','kìm','tua vít','dụng cụ','cái khoan','khoan','bộ đồ nghề'],'mot',L=>{L.ong([0,-.13,0],[0,.22,0],.016,.018,'#c98c50',3,9);L.ong([-.075,.24,0],[.045,.24,0],.036,.036,'#6a7484',0,14);L.mat([[.045,.27,-.03],[.045,.27,.03],[.115,.225,.012],[.115,.225,-.012]],'#8a94a4');L.mat([[.045,.21,-.03],[.045,.21,.03],[.115,.225,.012],[.115,.225,-.012]],'#5a6474');});
vat('cuoc','cái cuốc',['cuốc','cái xẻng','xẻng','cái liềm','liềm','cào','cái cào'],'dai',L=>{L.ong([0,-.62,0],[0,.56,0],.020,.022,'#a8703a',3,9);L.mat([[-.03,.56,-.012],[.03,.56,-.012],[.24,.42,-.012],[.20,.34,-.012]],'#8a94a4');L.mat([[-.03,.52,.012],[.03,.56,.012],[.24,.42,.012],[.20,.34,.012]],'#6a7484');L.mem(0,.55,0,.032,.032,.032,'#6a7484',0,.8);});
vat('bao','bao gạo',['bao tải','bao thóc','bao xi măng','bao lúa'],'hai',(L,A)=>{L.mem(0,.03,0,.20,.17,.11,'#e8d4a8',4,.5);L.mem(0,.215,0,.075,.045,.05,'#e8d4a8',4,.8);L.ong([-.055,.185,0],[.055,.185,0],.052,.052,'#c8433a',0,14);});
vat('quat_giay','quạt giấy',['cái quạt','quạt','quạt mo','quạt nan'],'mot',L=>{const n=14,p=(t,r)=>[Math.sin(t)*r,-.06+Math.cos(t)*r,0];for(let i=0;i<n;i++){const a=-1.1+i/n*2.2,b=-1.1+(i+1)/n*2.2;L.mat([[...p(a,.12).slice(0,2),i%2*.012],[...p(b,.12).slice(0,2),(i+1)%2*.012],[...p(b,.33).slice(0,2),(i+1)%2*.012],[...p(a,.33).slice(0,2),i%2*.012]],i%2?'#e2564a':'#f0705e');L.mat([[...p(a,.30).slice(0,2),-.004],[...p(b,.30).slice(0,2),-.004],[...p(b,.33).slice(0,2),-.004],[...p(a,.33).slice(0,2),-.004]],'#ffd35a');}for(let i=0;i<8;i++)L.ong([0,-.07,0],p(-1.05+i*.3,.14),.007,.005,'#8a5a30',3,5);L.ong([0,-.12,0],[0,-.04,0],.012,.014,'#8a5a30',3,8);});
vat('co','lá cờ',['cờ','cây cờ','cờ đỏ sao vàng','cờ việt nam'],'dai',L=>{L.ong([0,-.50,0],[0,.80,0],.013,.013,'#c98c50',3,8);for(let i=0;i<8;i++){const f=k=>[.012+k*.052,Math.sin(k*.9)*.02];const[a,z]=f(i),[b,y]=f(i+1);L.mat([[a,.50,z],[b,.50,y],[b,.78,y],[a,.78,z]],'#d8262c');}const S=[];for(let i=0;i<5;i++){const a=i*1.2566+1.571,g=k=>[.22+Math.cos(k)*.085,.64+Math.sin(k)*.085,-.028],h=k=>[.22+Math.cos(k)*.034,.64+Math.sin(k)*.034,-.028];L.mat([h(a-.628),g(a),h(a+.628),[.22,.64,-.028]],'#ffdf2e',6);}});
vat('cup','chiếc cúp',['cúp','cúp vàng','huy chương','giải thưởng'],'hai',L=>{L.hop(-.075,-.12,-.06,.075,-.07,.06,'#5a3424',3);L.tien(0,-.07,0,[[.045,0],[.018,.05],[.022,.10],[.105,.20],[.115,.30],[.10,.30],[0,.24]],'#ffc72e',0,{n:26});for(const s of[-1,1])vong(L,s*.125,.155,0,.045,.012,'#ffc72e',14,1.2);});
vat('the','tấm thẻ',['thẻ','thẻ sinh viên','thẻ ngân hàng','thẻ tín dụng','chứng minh thư','bằng lái','danh thiếp','thẻ cư trú','vé số','vé tàu','vé máy bay','vé xem phim','thẻ tên'],'mot',L=>{L.hop(-.125,-.01,-.005,.125,.15,.005,'#4fa3d8');L.hop(-.125,.115,-.008,.125,.15,-.005,'#2f6fb0');L.hop(-.105,.012,-.008,-.035,.10,-.005,'#fff2dc');L.mem(-.07,.070,-.009,.018,.020,.003,'#8a5a40',0,1);L.mem(-.07,.030,-.009,.026,.016,.003,'#e2564a',0,1);for(let i=0;i<3;i++)L.hop(-.015,.080-i*.026,-.008,.105-(i%2)*.03,.090-i*.026,-.005,'#ffffff');});
vat('bang_go','tấm biển',['cái biển','cái bảng','tấm bảng','biển hiệu','biểu ngữ','bảng con'],'hai',(L,A,o)=>{const s=(o&&o.chu)||'XIN CHÀO';L.hop(-.26,-.09,-.012,.26,.22,.012,'#8a5a30',3);mpA(L,-.24,-.07,-.015,.24,.20,A(chuO(s,'#2a1c38','#fff6dc',1.78)));});
vat('em_be','em bé',['bé sơ sinh','đứa bé','đứa trẻ','em bé sơ sinh','con thơ'],'hai',L=>{L.mem(.04,.02,0,.19,.105,.09,'#a8d8f0',4,.9);L.mem(-.13,.075,-.02,.085,.085,.08,'#ffd8bc',0,1);L.mem(-.135,.125,.005,.082,.055,.075,'#4a3028',0,1);for(const s of[-1,1])L.mem(-.13+s*.030,.070,-.098,.012,.004,.004,'#3a2430',0,1);L.mem(-.13,.045,-.098,.010,.006,.004,'#d8606a',0,1);L.hop(-.055,-.055,-.094,-.045,.10,-.080,'#ffffff');});
vat('binh_hoa','bình hoa',['lọ hoa','chậu hoa nhỏ','chậu cây nhỏ','cây con','mầm cây'],'hai',L=>{L.tien(0,-.10,0,[[.05,0],[.085,.07],[.05,.17],[.065,.20]],'#6fb0e0',0,{n:22});for(let i=0;i<7;i++){const a=i*.9,x=Math.cos(a)*.10*(i?1:0),z=Math.sin(a)*.06,y=.27+.04*(i%3);L.ong([0,.08,0],[x,y,z],.005,.005,'#4f9a4a',0,5);L.mem(x,y,z,.040,.036,.040,VUI[(i*2)%7],0,1);L.mem(x,y,z-.034,.014,.014,.010,'#fff0b0',0,1);}});
vat('gio_hoa','giỏ hoa',['lẵng hoa'],'xach',L=>{L.tien(0,-.38,0,[[.12,0],[.17,.16],[0,.14]],'#c98c4a',4,{n:24});const R=sr(8);for(let i=0;i<14;i++)L.mem((R()-.5)*.28,-.20+R()*.08,(R()-.5)*.24,.045,.040,.045,VUI[i%7],0,1);for(let i=0;i<10;i++){const f=k=>{const t=k/10*3.1416;return[-Math.cos(t)*.16,-.22+Math.sin(t)*.22,0];};L.ong(f(i),f(i+1),.011,.011,'#a8703a',3,7);}});
vat('may_hut_bui','máy hút bụi',['cây hút bụi'],'dai',L=>{L.ong([0,-.60,0],[0,.45,0],.020,.024,'#c9d2dc',0,10);L.mem(0,.10,.02,.07,.16,.07,'#e2564a',0,.6);L.mem(0,-.63,-.04,.15,.030,.07,'#3a3e50',0,.5);L.ong([0,.45,0],[0,.52,-.09],.022,.020,'#3a3e50',0,9);});
vat('ban_la','bàn là',['bàn ủi'],'mot',L=>{L.mem(0,-.03,0,.16,.030,.085,'#dfe6f0',0,.5);L.mem(.01,.025,0,.14,.045,.070,'#4fa3d8',0,.6);L.ong([-.07,.05,0],[-.04,.125,0],.016,.016,'#2f6fa8',0,8);L.ong([-.04,.125,0],[.09,.125,0],.018,.018,'#2f6fa8',0,9);L.ong([.09,.125,0],[.10,.05,0],.016,.016,'#2f6fa8',0,8);});
vat('ro_bot','rô bốt',['robot','người máy','đồ chơi robot','ô tô đồ chơi'],'hai',L=>{L.hop(-.095,-.06,-.06,.095,.10,.06,'#8fb8d8');L.hop(-.080,.125,-.055,.080,.255,.055,'#aecde4');L.ong([0,.10,0],[0,.125,0],.025,.025,'#5a6a80',0,10);for(const s of[-1,1]){L.mem(s*.036,.195,-.058,.022,.022,.010,'#ffe27a',6,1);L.ong([s*.10,.07,0],[s*.15,-.03,-.02],.020,.020,'#5a6a80',0,8);L.hop(s*.05-.028,-.13,-.04,s*.05+.028,-.06,.04,'#5a6a80');}L.hop(-.035,.145,-.058,.035,.155,-.054,'#3a4460');L.mem(0,.03,-.062,.030,.030,.008,'#e2564a',6,1);L.ong([0,.255,0],[0,.31,0],.005,.005,'#5a6a80',0,5);L.mem(0,.32,0,.016,.016,.016,'#e2564a',6,1);});
// ---------- KHUÔN cho đồ chưa có tên trong kho: AI chọn khuôn, màu, chữ ----------
const hai_=(c,m)=>[c[0]||m[0],c[1]||nhat(c[0]||m[0],.55)],nhanDo=(L,A,s,x0,y0,x1,y1,z,c)=>{if(s)mpA(L,x0,y0,z,x1,y1,A(chuO(s,sangMau(c)>.6?'#2a1c38':'#ffffff',c,(x1-x0)/(y1-y0))));};
const KHUON={
 'hộp':{cam:'hai',ve(L,A,c,s){const[a,b]=hai_(c,['#e2a04a']);L.hop(-.18,-.09,-.12,.18,.16,.12,a);L.hop(-.19,.14,-.13,.19,.20,.13,b);nhanDo(L,A,s,-.15,-.06,.15,.11,-.123,'#fffdf4');}},
 'túi':{cam:'xach',ve(L,A,c,s){const[a,b]=hai_(c,['#4fa3c8']);L.hop(-.17,-.48,-.07,.17,-.14,.07,a);L.hop(-.172,-.20,-.072,.172,-.17,.072,b);for(const z of[-.05,.05])for(const k of[-1,1])L.ong([k*.09,-.15,z],[k*.03,0,0],.008,.008,b,0,6);nhanDo(L,A,s,-.13,-.43,.13,-.24,-.073,'#fffdf4');}},
 'chai':{cam:'mot',ve(L,A,c,s){const[a,b]=hai_(c,['#3a9a7a']);L.tien(0,-.12,0,[[.060,0],[.064,.02],[.064,.21],[.026,.28],[.026,.33],[0,.33]],a,0,{n:22});L.tien(0,.19,0,[[.030,0],[.030,.045],[0,.045]],b,0,{n:16});L.tien(0,-.06,0,[[.066,0],[.066,.12]],'#fffdf4',0,{n:22});nhanDo(L,A,s,-.045,-.05,.045,.05,-.068,'#fffdf4');}},
 'lọ':{cam:'mot',ve(L,A,c,s){const[a,b]=hai_(c,['#e8a04a']);L.tien(0,-.08,0,[[.070,0],[.080,.02],[.080,.16],[.060,.19]],a,0,{n:24});L.tien(0,.10,0,[[.068,0],[.068,.05],[0,.05]],b,0,{n:22});nhanDo(L,A,s,-.055,-.045,.055,.055,-.082,'#fffdf4');}},
 'cốc':{cam:'mot',ve(L,A,c){const[a,b]=hai_(c,['#ffffff','#a8683a']);L.tien(0,-.07,0,[[.052,0],[.070,.19],[.062,.19],[0,.165]],[a,a,b,b],0,{n:24});vong(L,.090,.03,0,.034,.010,a,14,1.2);}},
 'bát':{cam:'hai',ve(L,A,c){const[a,b]=hai_(c,['#ffffff','#f0a848']);L.tien(0,-.07,0,[[.07,0],[.08,.015],[.18,.13],[.165,.13],[0,.10]],[a,a,a,b,b],0,{n:30});for(let i=0;i<8;i++){const t=i*2.4,r=.03+.012*i;L.mem(Math.cos(t)*r,.05,Math.sin(t)*r,.030,.022,.030,i%2?b:nhat(b,.5),0,1);}}},
 'đĩa':{cam:'hai',ve(L,A,c){const[a,b]=hai_(c,['#e08a4a','#6fb04a']);L.tien(0,-.03,0,[[.12,0],[.23,.03],[.22,.035],[.13,.015],[0,.015]],'#ffffff',0,{n:32});for(let i=0;i<7;i++){const t=i*.9;L.mem(Math.cos(t)*.075*(i?1:0),.025+(i?0:.02),Math.sin(t)*.06,.050,.036,.045,i%2?b:a,0,1);}}},
 'thẻ':{cam:'mot',ve(L,A,c,s){const[a,b]=hai_(c,['#4fa3d8']);L.hop(-.14,-.02,-.005,.14,.16,.005,a);L.hop(-.14,.12,-.008,.14,.16,-.005,b);if(s)nhanDo(L,A,s,-.125,-.005,.125,.11,-.009,a);else for(let i=0;i<3;i++)L.hop(-.11,.085-i*.03,-.008,.09-(i%2)*.05,.097-i*.03,-.005,'#ffffff');}},
 'tờ':{cam:'hai',ve(L,A,c,s){const a=c[0]||'#fffdf4';L.hop(-.17,-.10,-.004,.17,.32,.004,a);nhanDo(L,A,s,-.15,.18,.15,.29,-.006,a);for(let i=0;i<5;i++)L.hop(-.13,.12-i*.042,-.007,.13-(i%3)*.05,.132-i*.042,-.004,c[1]||'#8a86a0');}},
 'sách':{cam:'hai',ve(L,A,c,s){const[a,b]=hai_(c,['#2f8f7a','#ffd35a']);L.hop(-.14,-.08,-.025,.14,.28,.025,a);L.hop(-.13,-.07,-.018,.146,.27,.018,'#fffdf4');L.hop(-.145,-.08,-.028,-.115,.28,.028,b);nhanDo(L,A,s||'',-.09,.06,.12,.20,-.027,a);}},
 'gậy':{cam:'dai',ve(L,A,c){const[a,b]=hai_(c,['#a8703a','#e8b43a']);L.ong([0,-.62,0],[0,.52,0],.022,.026,a,3,9);L.mem(0,.58,0,.055,.055,.055,b,0,1);L.ong([0,.40,0],[0,.45,0],.032,.032,b,0,10);}},
 'dụng cụ':{cam:'mot',ve(L,A,c){const[a,b]=hai_(c,['#e2564a','#c9d2dc']);L.ong([0,-.12,0],[0,.07,0],.022,.026,a,0,12);L.ong([0,.07,0],[0,.10,0],.030,.030,dam(a),0,12);L.mem(0,.20,0,.045,.11,.020,b,0,.5);}},
 'máy':{cam:'hai',ve(L,A,c,s){const[a,b]=hai_(c,['#5a6a88','#8fd0f0']);L.hop(-.17,-.08,-.07,.17,.16,.07,a);L.hop(-.13,.02,-.074,.05,.13,-.07,b,6);for(let j=0;j<3;j++)L.mem(.11,.11-j*.045,-.074,.018,.018,.008,VUI[j*2],0,1);nhanDo(L,A,s,-.13,-.065,.13,.0,-.073,'#fffdf4');}},
 'quả tròn':{cam:'mot',ve(L,A,c){const[a]=hai_(c,['#f0a03a']);L.mem(0,.05,0,.095,.090,.095,a,0,1);L.ong([0,.135,0],[.012,.175,0],.007,.006,'#6a4630',0,6);L.la([.05,.16,-.01],[0,.3,-1],.08,c[1]||'#5fae4a',0,sr(2),.5);}},
 'quả dài':{cam:'mot',ve(L,A,c){const[a,b]=hai_(c,['#8a4fa0','#6fb04a']);L.mem(0,.06,0,.055,.15,.055,a,0,.9);L.tien(0,.19,0,[[.045,0],[.03,.02],[.008,.03],[.008,.07]],b,0,{n:12});}},
 'thú':{cam:'hai',ve(L,A,c){thu4(L,c[0]||'#c98c50',{duoi:1,bung:c[1]});}},
 'bó':{cam:'mot',ve(L,A,c){const[a,b]=hai_(c,['#6fb04a','#e8c25a']);for(let i=0;i<12;i++){const t=i*2.4,r=.012*Math.sqrt(i)*2.2;L.ong([Math.cos(t)*r*.6,-.12,Math.sin(t)*r*.6],[Math.cos(t)*r*2.2,.26,Math.sin(t)*r*1.6],.010,.007,i%2?a:nhat(a,.25),0,6);}L.ong([0,-.03,0],[0,.03,0],.052,.052,b,0,14);}},
 'vải':{cam:'hai',ve(L,A,c){const[a,b]=hai_(c,['#e2705a','#ffd9a8']);[a,b,a].forEach((k,i)=>L.mem(0,.03+i*.06,0,.21-.01*i,.040,.11,k,4,.4));}},
 'cầu':{cam:'hai',ve(L,A,c){const[a,b]=hai_(c,['#4fa3d8','#ffd35a']);L.mem(0,.05,0,.15,.15,.15,a,0,1);L.tien(0,.02,0,[[.150,0],[.150,.06]],b,0,{n:28});}},
 // blocky shapes for things that fly, fall and get carried in the blocky world
 'quả gai':{cam:'hai',ve(L,A,c){const[a,b]=hai_(c,['#9ab04a','#6a8a2a']);L.mem(0,.12,0,.17,.19,.17,a,0,.75);for(let i=0;i<30;i++){const u=(i+.5)/30,th=Math.acos(1-2*u),ph=i*2.39996,x=Math.sin(th)*Math.cos(ph),y=Math.cos(th),z=Math.sin(th)*Math.sin(ph);L.ong([x*.15,.12+y*.17,z*.15],[x*.225,.12+y*.255,z*.225],.03,.004,b,0,5);}L.ong([0,.29,0],[.015,.36,0],.013,.01,'#6a4630',0,6);}},
 'quả sọc':{cam:'hai',ve(L,A,c){const[a,b]=hai_(c,['#5fae4a','#2f6a2e']);L.hop(-.22,-.02,-.15,.22,.27,.15,a,1);for(let k=-3;k<=3;k++){const x=k*.062;L.hop(x-.016,-.026,-.154,x+.016,.274,.154,b,1);}L.ong([.22,.13,0],[.27,.15,0],.012,.01,'#6a4630',0,6);}},
 'chim':{cam:'hai',ve(L,A,c){const[a,b]=hai_(c,['#f4f0e6','#c9d2dc']);L.hop(-.09,-.02,-.13,.09,.13,.12,a,1);L.hop(-.07,.1,-.2,.07,.24,-.07,a,1);L.hop(-.025,.15,-.27,.025,.19,-.2,'#f0a030',1);for(const k of[-1,1]){L.hop(k*.072-.012,.18,-.208,k*.072+.012,.205,-.2,'#1d1a24',1);L.hop(k*.09,.07,-.08,k*.27,.09,.08,b,1);L.hop(k*.02-.015,-.12,-.02,k*.02+.015,-.02,.01,'#f0a030',1);}L.hop(-.06,.05,.12,.06,.08,.24,b,1);}},
 'cá':{cam:'hai',ve(L,A,c){caKhoi(L,{l:.42,c:c[0]||'#6f95b8',b:c[1]});}},
 'ghế':{cam:'hai',ve(L,A,c){const[a,b]=hai_(c,['#c98c50','#a0683a']);L.hop(-.2,.02,-.2,.2,.07,.2,a,1);for(const x of[-.17,.14])for(const z of[-.17,.14])L.hop(x,-.4,z,x+.035,.02,z+.035,b,1);L.hop(-.2,.07,.16,.2,.46,.2,a,1);L.hop(-.2,.22,.15,.2,.27,.16,b,1);}},
 'bánh tầng':{cam:'hai',ve(L,A,c){const a=c[0]||'#fff2e0',b=c[1]||'#f07aa0';L.tien(0,-.1,0,[[.2,0],[.2,.12],[0,.12]],a,0,{n:28});L.tien(0,.02,0,[[.205,0],[.205,.025],[0,.025]],b,0,{n:28});L.tien(0,.045,0,[[.13,0],[.13,.1],[0,.1]],a,0,{n:24});L.tien(0,.14,0,[[.135,0],[.135,.022],[0,.022]],b,0,{n:24});for(let i=0;i<8;i++){const t=i*.785;L.mem(Math.cos(t)*.17,.0,Math.sin(t)*.17,.025,.025,.025,'#e2364a',0,1);}L.ong([0,.16,0],[0,.24,0],.01,.01,'#8fd0f0',0,6);L.mem(0,.26,0,.012,.02,.012,'#ffd34a',0,1);}},
 'giày':{cam:'mot',ve(L,A,c){const[a,b]=hai_(c,['#e2564a','#ffffff']);L.hop(-.06,-.06,-.15,.06,-.03,.14,b,1);L.hop(-.055,-.03,-.13,.055,.05,.13,a,1);L.hop(-.055,.05,.03,.055,.12,.13,a,1);for(let i=0;i<3;i++)L.hop(-.045,.05,-.09+i*.04,.045,.058,-.075+i*.04,b,1);}},
 'xe':{cam:'hai',ve(L,A,c){const[a,b]=hai_(c,['#e2564a','#8fd0f0']);L.hop(-.24,-.02,-.11,.24,.1,.11,a,1);L.hop(-.13,.1,-.1,.1,.2,.1,a,1);L.hop(-.12,.11,-.104,.09,.18,.104,b,1);for(const x of[-.15,.15])for(const z of[-.115,.115])L.ong([x,-.03,z-.025],[x,-.03,z+.025],.055,.055,'#2a2630',0,12);L.hop(.24,.03,-.08,.25,.07,-.03,'#ffe27a',1);L.hop(.24,.03,.03,.25,.07,.08,'#ffe27a',1);}},
 'ô':{cam:'dai',ve(L,A,c){const[a,b]=hai_(c,['#e2564a','#ffd35a']);L.ong([0,-.55,0],[0,.42,0],.012,.012,'#6a5a4a',0,8);L.ong([0,-.55,0],[.05,-.6,0],.014,.014,'#6a5a4a',0,8);L.tien(0,.3,0,[[.46,0],[.40,.07],[.24,.14],[0,.17]],[a,b,a,b],0,{n:16});}},
 'rắn':{cam:'dai',ve(L,A,c){const[a,b]=hai_(c,['#6fb04a','#ffd35a']);for(let i=0;i<14;i++){const x=-.5+i*.072,z=Math.sin(i*.9)*.08,r=.06+.02*Math.sin(Math.PI*i/13);L.mem(x,0,z*1.6,r*1.2,r,r,i%3?a:b,0,1);}L.mem(.52,.02,Math.sin(12.6)*.13,.1,.075,.085,a,0,1);for(const k of[-1,1])L.mem(.57,.07,Math.sin(12.6)*.13+k*.045,.014,.014,.014,'#1d1a24',0,1);L.ong([.6,.0,Math.sin(12.6)*.13],[.7,0,Math.sin(12.6)*.13],.008,.005,'#e2364a',0,4);}},
 'đá':{cam:'hai',ve(L,A,c){const[a,b]=hai_(c,['#8f9099','#a9aab2']);L.mem(0,.08,0,.2,.15,.17,a,0,.6);L.mem(.08,.17,-.05,.11,.08,.1,b,0,.6);L.mem(-.1,.04,.06,.1,.08,.09,b,0,.6);}},
 'cây cảnh':{cam:'hai',ve(L,A,c){const a=c[0]||'#5fae4a',b=c[1]||'#c96a3a';L.tien(0,-.2,0,[[.09,0],[.12,.16],[0,.16]],b,0,{n:18});for(let i=0;i<7;i++){const t=i*2.4,r=i?.08:0;L.mem(Math.cos(t)*r,.06+(i?0:.08)+i*.015,Math.sin(t)*r,.09,.08,.09,i%2?a:nhat(a,.15),0,.8);}}},
 'thùng':{cam:'xach',ve(L,A,c,s){const[a,b]=hai_(c,['#4f8fd0']);L.tien(0,-.42,0,[[.13,0],[.17,.26],[.16,.26],[0,.22]],[a,a,b,b],0,{n:26});for(const k of[-1,1])L.ong([k*.165,-.17,0],[0,0,0],.007,.007,'#8a94a4',0,6);nhanDo(L,A,s,-.08,-.34,.08,-.24,-.158,a);}}};
const CAM_=y=>/đặt|đất|sàn/.test(y)?'dat':/hai tay/.test(y)?'hai':/dài|chống/.test(y)?'dai':/xách/.test(y)?'xach':/một tay/.test(y)?'mot':null;
const timKhuon=y=>{const m=y.match(/khuôn\s*[:：]?\s*([^|#"]+)/);const s=(m?m[1]:y).trim();return Object.keys(KHUON).sort((a,b)=>b.length-a.length).find(k=>coTu(s,k))||null;};
// ---- Đồ vật to cho Thế giới khối: tảng đá, tủ lạnh bị xích, chồng thùng vác trên tay, tường thủng, biển chữ tự ghi ----
vat('tang_da','tảng đá',['tảng đá to','hòn đá to','đá tảng','tảng đá khổng lồ','hòn đá'],'dat',L=>{L.mem(0,.62,0,.82,.62,.72,'#8f9099',0,.75);L.mem(.28,1.02,-.08,.46,.34,.42,'#9c9da6',0,.7);L.mem(-.34,.38,-.34,.36,.28,.3,'#84858e',0,.7);for(const[x,y,z,r]of[[-.25,.95,-.55,.09],[.35,.6,-.68,.07],[.05,.35,-.7,.06]])L.mem(x,y,z,r,r*.8,r*.5,'#6f7079',0,.8);});
vat('tu_xich','tủ lạnh bị xích',['tủ lạnh xích','tủ xích','tủ lạnh bị khóa','tủ lạnh khóa xích'],'dat',(L,A)=>{VAT.tu_lanh.ve(L,A);const ch=(a,b)=>{const n=9;for(let i=0;i<n;i++){const p=a.map((v,k)=>v+(b[k]-v)*i/n),q=a.map((v,k)=>v+(b[k]-v)*(i+.8)/n);L.ong(p,q,.03,.03,i%2?'#9aa2ab':'#7d858f',0,8);}};ch([-.4,1.45,-.4],[.4,.35,-.4]);ch([.4,1.45,-.4],[-.4,.35,-.4]);ch([-.42,.9,-.41],[.42,.9,-.41]);L.hop(-.1,.72,-.47,.1,.92,-.4,'#e3b43a',1);L.ong([-.06,.92,-.44],[-.06,1.02,-.44],.02,.02,'#c4ccd4',0,8);L.ong([.06,.92,-.44],[.06,1.02,-.44],.02,.02,'#c4ccd4',0,8);L.ong([-.06,1.02,-.44],[.06,1.02,-.44],.02,.02,'#c4ccd4',0,8);});
vat('chong_thung','chồng thùng',['chồng hộp','chồng thùng hàng','đống hộp','thùng hàng'],'hai',L=>{const C=['#c99c64','#d4a86f','#bf9058','#d9b27a'];[[-.2,-.46,.22,-.24],[-.24,-.24,.2,-.04],[-.18,-.04,.24,.16]].forEach(([a,y0,b,y1],i)=>{L.hop(a,y0,-.02,b,y1,.38,C[i],1);L.hop(a,(y0+y1)/2-.02,-.025,b,(y0+y1)/2+.02,.385,'#a8794a');});});
vat('tuong_thung','tường thủng',['bức tường thủng','tường bị thủng','tường vỡ','lỗ thủng trên tường'],'dat',L=>{const g='#b9573f',m='#d8c2a2';for(const[a,y0,b,y1]of[[-1.3,0,-.55,2.3],[.55,0,1.3,2.3],[-.55,1.55,.55,2.3],[-.55,0,.55,.12]])L.hop(a,y0,-.1,b,y1,.1,g);for(let y=.25;y<2.3;y+=.25)for(const[a,b]of[[-1.3,-.55],[.55,1.3]])L.hop(a,y-.015,-.105,b,y+.015,.105,m);for(const[x,y,w,h]of[[-.55,1.2,.22,.3],[.38,1.3,.2,.24],[-.5,.3,.18,.28],[.4,.25,.16,.3],[-.1,1.45,.3,.12]])L.hop(x,y,-.1,x+w,y+h,.1,g);for(let i=0;i<9;i++){const x=-.9+i*.22+((i*37)%7)*.02,z=-.25-((i*53)%5)*.09;L.hop(x,0,z,x+.16,.08+((i*13)%3)*.03,z+.09,i%3?g:'#a14a35');}});
vat('bien_dung','biển đứng',['biển báo','cột biển','biển cắm'],'dat',(L,A,o)=>{const s=(o&&o.chu)||'CẤM VÀO';L.ong([0,0,0],[0,1.15,0],.035,.035,'#6e5a44',0,10);L.hop(-.48,1.02,-.03,.48,1.6,.03,'#f6f1e4',1);L.hop(-.5,1.0,-.025,.5,1.62,.025,'#b3261e');mpA(L,-.45,1.05,-.035,.45,1.57,A(chuO(s,'#c0261e','#fff8e6',1.55)));});
// biển có chữ riêng: mỗi câu chữ là một đồ riêng (lưới được nhớ theo id)
function bienChu(goc,chu){chu=String(chu).trim().toUpperCase().slice(0,26);const id=goc+'#'+chu;if(!VAT[id]&&VAT[goc])VAT[id]={...VAT[goc],id,ten:VAT[goc].ten+' "'+chu+'"',goi:[],tu:1,ve:(L,A)=>VAT[goc].ve(L,A,{chu})};return id;}

// ---- Đồ vật đập vỡ được (Thế giới khối): mỗi món có bản nguyên và bản vỡ (_vo); mặt trước quay về -z ----
const tuongG=(L,lo)=>{const g='#b9573f',m='#d8c2a2',d='#a14a35',H=[-.36,.36,.38,1.5];
 for(const[a,y0,b,y1]of lo?[[-.7,0,H[0],2],[H[1],0,.7,2],[H[0],H[3],H[1],2],[H[0],0,H[1],H[2]]]:[[-.7,0,.7,2]])L.hop(a,y0,-.1,b,y1,.1,g);
 for(let r=0;r<8;r++){const y=r*.25;if(r)L.hop(-.7,y-.014,-.104,.7,y+.014,.104,m);for(let x=-.7+(r%2?.18:.36);x<.69;x+=.36){if(lo&&x>H[0]-.02&&x<H[1]+.02&&y+.25>H[2]&&y<H[3])continue;L.hop(x-.012,y,-.104,x+.012,y+.25,.104,m);}}
 if(lo)L.hop(H[0],H[2],-.105,H[1],H[3],.105,'#2a2026');
 L.hop(-.74,2,-.13,.74,2.08,.13,'#8a8f98');
 if(lo){for(const[x,y,w,h]of[[-.36,1.2,.14,.3],[.24,1.28,.12,.22],[-.36,.38,.12,.26],[.26,.38,.1,.3],[-.1,1.38,.22,.12]])L.hop(x,y,-.11,x+w,y+h,.11,d);
  for(let i=0;i<10;i++){const x=-.55+i*.12+((i*37)%7)*.015,z=-.24-((i*53)%5)*.08;L.hop(x,0,z,x+.12,.07+((i*13)%3)*.03,z+.08,i%3?g:d);}}};
const cuaG=(L,vo)=>{const f='#6b4a2e',w='#a8713f',k='#e3b43a',tw='#e9e1d2';
 L.hop(-.56,0,-.08,-.48,2.1,.08,f);L.hop(.48,0,-.08,.56,2.1,.08,f);L.hop(-.56,2.02,-.08,.56,2.12,.08,f);
 L.hop(-1,0,-.06,-.56,2.3,.06,tw);L.hop(.56,0,-.06,1,2.3,.06,tw);L.hop(-.56,2.12,-.06,.56,2.3,.06,tw);
 if(!vo){L.hop(-.47,.02,-.04,.47,2.01,.04,w,1);for(const[y0,y1]of[[.25,.95],[1.15,1.85]])L.hop(-.36,y0,-.05,.36,y1,-.04,'#97633a');L.hop(.32,.98,-.09,.4,1.06,-.04,k);}
 else{L.hop(-.47,0,.05,.47,2.02,.07,'#2a2026');L.hop(-.52,0,-1.2,.48,.07,-.18,w,1);L.hop(-.4,.07,-1.05,.32,.08,-.62,'#97633a');L.hop(-.4,.07,-.55,.32,.08,-.3,'#97633a');L.hop(.22,.07,-.9,.3,.11,-.82,k);
  for(const[x,y,w_,h]of[[-.47,1.45,.09,.55],[-.47,.25,.07,.5],[.4,1.65,.07,.35],[-.38,1.92,.2,.09],[.42,.1,.05,.4]])L.hop(x,y,-.04,x+w_,y+h,.04,w);}};
const kinhG=(L,vo)=>{const tw='#e9e1d2',fr='#f4f4f6',gl='#a9dcf5';
 L.hop(-.8,0,-.08,.8,.85,.08,tw);L.hop(-.8,1.75,-.08,.8,2.2,.08,tw);L.hop(-.8,.85,-.08,-.5,1.75,.08,tw);L.hop(.5,.85,-.08,.8,1.75,.08,tw);
 L.hop(-.52,.82,-.1,.52,.88,.1,fr);L.hop(-.52,1.72,-.1,.52,1.78,.1,fr);L.hop(-.53,.82,-.1,-.47,1.78,.1,fr);L.hop(.47,.82,-.1,.53,1.78,.1,fr);
 if(!vo){L.hop(-.47,.88,-.015,.47,1.72,.015,gl);L.hop(-.32,1.28,-.025,-.26,1.6,-.015,'#ffffff');L.hop(-.22,1.44,-.025,-.18,1.62,-.015,'#ffffff');L.hop(.18,.98,-.025,.22,1.12,-.015,'#ffffff');}
 else{L.hop(-.47,.88,.03,.47,1.72,.05,'#3a3440');for(const[x,y,w,h]of[[-.47,.88,.16,.2],[-.47,1.08,.07,.3],[.3,.88,.17,.13],[.39,1.01,.08,.3],[-.47,1.52,.11,.2],[.33,1.52,.14,.2],[-.08,1.63,.2,.09],[-.47,1.38,.04,.14]])L.hop(x,y,-.015,x+w,y+h,.015,gl);
  for(let i=0;i<14;i++){const x=-.65+i*.1+((i*29)%5)*.02,z=-.2-((i*41)%6)*.09;L.hop(x,0,z,x+.07,.016,z+.05,gl);}}};
const banG=(L,vo)=>{const w='#b07a48',d='#8a5a32';
 if(!vo){L.hop(-.62,.7,-.4,.62,.78,.4,w,1);L.hop(-.62,.66,-.4,.62,.7,-.36,d);for(const x of[-.56,.5])for(const z of[-.34,.28])L.hop(x,0,z,x+.06,.7,z+.06,d);}
 else{for(let i=0;i<4;i++){const a=-.62+i*.14,y=.6-i*.13;L.hop(a,y,-.4,a+.15,y+.08,.4,w);L.hop(-a-.15,y,-.4,-a,y+.08,.4,w);}
  for(const x of[-.56,.5])for(const z of[-.34,.28])L.hop(x,0,z,x+.06,.64,z+.06,d);
  for(let i=0;i<7;i++){const x=-.14+i*.045,y=.1+((i*7)%3)*.05;L.hop(x,y,-.12,x+.03,y+.16,.12,'#d9a46a');}}};
vat('tuong_gach','tường gạch đập',[],'dat',L=>tuongG(L,0));vat('tuong_gach_vo','tường gạch vỡ',[],'dat',L=>tuongG(L,1));
vat('cua_pha','cửa gỗ đập',[],'dat',L=>cuaG(L,0));vat('cua_pha_vo','cửa gỗ vỡ',[],'dat',L=>cuaG(L,1));
vat('kinh_pha','cửa kính đập',[],'dat',L=>kinhG(L,0));vat('kinh_pha_vo','cửa kính vỡ',[],'dat',L=>kinhG(L,1));
vat('ban_pha','bàn gỗ đập',[],'dat',L=>banG(L,0));vat('ban_pha_vo','bàn gỗ gãy',[],'dat',L=>banG(L,1));

// cây khối đặt sát máy quay làm tiền cảnh mờ
vat('tien_cay','cây tiền cảnh',[],'dat',L=>{L.hop(-.24,0,-.24,.24,.42,.24,'#c9734a',1);L.hop(-.27,.38,-.27,.27,.46,.27,'#b5603c');L.hop(-.2,.42,-.2,.2,.45,.2,'#5a3a2a');L.hop(-.04,.45,-.04,.04,.95,.04,'#6b4a2e');
 const G=['#3f9a4a','#4fb058','#357f3e','#5cc066'];[[0,1.2,0,.26],[-.22,1.0,.05,.2],[.2,1.05,-.04,.2],[.05,1.42,.02,.18],[-.12,1.3,-.14,.16],[.15,1.28,.14,.16],[-.2,.82,-.1,.14],[.22,.85,.1,.14]].forEach(([x,y,z,r],i)=>L.hop(x-r,y-r,z-r,x+r,y+r,z+r,G[i%4],1));});

// ---- Flying / falling things (Thế giới khối): our own chunky toy fish and household missiles.
// Head of every fish points to -x. Built at real size in metres (the flight code rescales by the script's word anyway).
const caKhoi=(L,o)=>{const l=o.l,c=o.c,b=o.b||'#f4f0e6',f=o.f||mix(c,'#1a1430',.25),w=o.w||.16,h=o.h||.24,B=(x0,y0,z0,x1,y1,z1,k)=>L.hop(x0*l,y0*l,z0*l,x1*l,y1*l,z1*l,k);
 B(-.36,-h/2,-w/2,.20,h/2,w/2,c);B(-.35,-h/2-.004,-w/2-.004,.18,-h/2+.06,w/2+.004,b);   /* body and lighter belly */
 B(-.50,-h*.40,-w*.44,-.35,h*.42,w*.44,o.k||c);B(-.49,-h*.40-.004,-w*.44-.004,-.36,-h*.40+.05,w*.44+.004,b);   /* head */
 B(.19,-h*.22,-w*.28,.30,h*.22,w*.28,c);B(.29,-h*.78,-.018,.42,h*.78,.018,f);B(.32,-.05,-.02,.38,.05,.02,mix(f,'#000',.15));   /* tail stalk and fan */
 B(-.14,h/2,-.018,.10,h/2+(o.dv||.09),.018,f);for(const s of[-1,1])B(-.30,-h*.2,s*(w/2+.004),-.18,-h*.2+.045,s*(w/2+.03),f);   /* fins */
 B(-.47,h*.02,-w*.44-.012,-.39,h*.02+.085,w*.44+.012,'#ffffff');B(-.466,h*.03,-w*.44-.018,-.425,h*.03+.05,w*.44+.018,'#1a1420');   /* big cartoon eyes */
 B(-.505,-h*.18,-w*.34,-.49,-h*.18+.03,w*.34,'#5a1424');
 if(o.rau)for(const s of[-1,1]){L.ong([-.50*l,-h*.12*l,s*w*.3*l],[-.70*l,-h*.36*l,s*w*.9*l],.012*l,.006*l,'#2a2230',0,5);L.ong([-.49*l,-h*.2*l,s*w*.2*l],[-.62*l,-h*.52*l,s*w*.5*l],.010*l,.005*l,'#2a2230',0,5);}
 if(o.cham)for(let i=0;i<7;i++){const x=-.3+i*.07,y=(i%2?.03:-.02);B(x,y,-w/2-.006,x+.035,y+.035,w/2+.006,mix(c,'#000',.35));}};
vat('ca_com','cá cơm',[],'mot',L=>caKhoi(L,{l:.16,c:'#9fc4e8',b:'#f4f8ff',f:'#6f98c8',w:.14,h:.2}));
vat('ca_tre','cá trê',[],'hai',L=>caKhoi(L,{l:.55,c:'#5a5266',k:'#665e74',b:'#d8cfc0',f:'#3e3848',w:.18,h:.2,dv:.05,rau:1}));
vat('ca_loc','cá lóc',[],'hai',L=>caKhoi(L,{l:.6,c:'#5d6e48',b:'#e4dcb8',f:'#3e4a30',w:.17,h:.21,dv:.06,cham:1}));
vat('ca_uon','cá ươn',[],'hai',L=>caKhoi(L,{l:.38,c:'#b8b89a',b:'#ecead8',f:'#8a8a6a',w:.15,h:.24}));
vat('ca_to','cá to',[],'hai',L=>caKhoi(L,{l:.42,c:'#f0843a',b:'#fff0d8',f:'#e8602a',w:.16,h:.26}));
vat('ca_map','cá mập',[],'hai',L=>{const l=1.6;caKhoi(L,{l,c:'#7c8aa0',k:'#7c8aa0',b:'#f2f4f8',f:'#5e6b80',w:.16,h:.22,dv:.02});
 L.mat([[-.10*l,.11*l,0],[.10*l,.11*l,0],[.02*l,.30*l,0],[-.02*l,.30*l,0]],'#5e6b80');L.mat([[.10*l,.11*l,0],[-.10*l,.11*l,0],[-.02*l,.30*l,0],[.02*l,.30*l,0]],'#5e6b80');   /* the fin everyone knows */
 L.hop(-.50*l,-.075*l,-.06*l,-.42*l,-.03*l,.06*l,'#5a1424');for(let i=0;i<5;i++)L.hop((-.495+i*.016)*l,-.05*l,-.062*l,(-.488+i*.016)*l,-.035*l,.062*l,'#ffffff');});
vat('ca_voi','cá voi',[],'hai',L=>{const l=5;caKhoi(L,{l,c:'#3f6fb8',k:'#3f6fb8',b:'#e8f0fa',f:'#2f5498',w:.22,h:.3,dv:.03});
 for(let i=0;i<6;i++)L.hop(-.46*l,(-.15+.012+i*.011)*l,-.101*l,.1*l,(-.15+.016+i*.011)*l,.101*l,'#b8c8e0');   /* throat grooves */
 L.hop(.36*l,-.03*l,-.2*l,.44*l,.03*l,.2*l,'#2f5498');   /* flukes lie flat */
 for(const[x,z,h]of[[-.2,0,.1],[-.23,.02,.07],[-.17,-.02,.08]])L.hop((x-.012)*l,.15*l,(z-.012)*l,(x+.012)*l,(.15+h)*l,(z+.012)*l,'#bfe6ff');});   /* little spout */
vat('dep_bay','chiếc dép',[],'mot',L=>{L.hop(-.05,0,-.13,.05,.025,.13,'#3f8fd8');L.hop(-.052,.025,-.131,.052,.032,.131,'#ffd23a');L.ong([-.04,.03,-.05],[0,.06,-.02],.008,.008,'#e8453a',0,5);L.ong([.04,.03,-.05],[0,.06,-.02],.008,.008,'#e8453a',0,5);});
vat('goi_bay','cái gối',[],'hai',L=>{L.hop(-.28,-.08,-.18,.28,.08,.18,'#f4f0ff');L.hop(-.29,-.02,-.185,.29,.02,.185,'#ff9ab0');});
vat('chao_bay','cái chảo',[],'mot',L=>{L.tien(0,0,0,[[.14,0],[.17,.05],[.16,.05],[0,.02]],'#3a3e50',0,{n:22});L.hop(.16,.03,-.018,.38,.055,.018,'#6b4a2e');});
vat('me_ca','mẹt cá',['mẹt','cái mẹt','mẹt cá','cá trên mẹt','cái nia','nia'],'hai',L=>{L.tien(0,-.02,0,[[.26,0],[.28,.05],[.265,.05],[0,.03]],'#d8a85a',4,{n:30});L.tien(0,.03,0,[[.27,0],[.27,.012]],'#a8783a',0,{n:30});
 const f=(x,z,c)=>{const n0=L.v.length;caKhoi(L,{l:.24,c,b:'#f4f0e6',w:.15,h:.24});for(let i=n0;i<L.v.length;i+=12){const Y=L.v[i+1],Z=L.v[i+2],nY=L.v[i+4],nZ=L.v[i+5];L.v[i]+=x;L.v[i+1]=.05-Z;L.v[i+2]=z+Y;L.v[i+4]=-nZ;L.v[i+5]=nY;}};   /* fish lie on their side on the tray */
 f(-.06,-.08,'#b8c4d0');f(.05,.06,'#c8b89a');f(-.02,.14,'#a8b8c8');});
// the sailboat that comes in from the horizon, drawn as two sprites so a person can stand between the sail (behind them)
// and the hull (in front of their legs). Both parts carry the same invisible bounding anchors, so their sprites line up. Bow toward -x.
const TAU_NEO=L=>{L.hop(-1.6,-.3,0,-1.6,-.3,0,'#000');L.hop(1.6,2.75,0,1.6,2.75,0,'#000');};
vat('tau_than','thuyền buồm khối (thân)',[],'dat',L=>{TAU_NEO(L);
 L.hop(-.95,-.3,-.3,1.15,-.1,.3,'#5a3a28',3);L.hop(-1.2,-.1,-.42,1.35,.15,.42,'#2f6fb0',3);L.hop(-1.2,.02,-.425,1.3,.06,.425,'#ffffff');L.hop(-1.35,.15,-.5,1.45,.3,.5,'#2f6fb0',3);
 L.hop(-1.35,.3,-.5,1.45,.5,-.41,'#d8402e',3);L.hop(-1.35,.3,.41,1.45,.5,.5,'#d8402e',3);L.hop(1.36,.3,-.5,1.45,.5,.5,'#d8402e',3);L.hop(-1.35,.3,-.5,-1.2,.5,.5,'#d8402e',3);
 L.hop(-1.2,.29,-.41,1.36,.31,.41,'#c9a070',3);L.hop(-1.58,.35,-.16,-1.3,.6,.16,'#2f6fb0',3);L.hop(-1.6,.58,-.1,-1.42,.74,.1,'#d8402e',3);
 for(const g of[-1,1]){const z=g*.505;L.hop(-1.15,.18,z-.01,-.93,.29,z+.01,'#ffffff');L.hop(-1.1,.2,z-.015,-.98,.27,z+.015,'#1a1420');}
 for(let i=0;i<3;i++)L.hop(.8+i*.18,.31,-.3,.93+i*.18,.42,.3,i%2?'#8a6a44':'#a07a52',3);});
vat('tau_buom','thuyền buồm khối (buồm)',[],'dat',L=>{TAU_NEO(L);L.hop(.42,.3,-.05,.52,2.62,.05,'#7a5a3a',3);L.hop(.52,.72,-.03,1.55,.78,.03,'#7a5a3a',3);
 for(let i=0;i<8;i++){const y=.8+i*.22,w=1.0*(1-i/8.4)+.05;L.hop(.52,y,-.025,.52+w,y+.21,.025,i===3||i===4?'#e2553a':i%2?'#fff6e2':'#f2e4c4');}
 L.hop(.52,2.42,-.02,.86,2.6,.02,'#e2453a');});

// ---- Blocky fruits & fruit trees (Thế giới khối) ----
// Chunky toy-block fruits with distinct silhouettes and clear visibility when falling or hanging.
const traiSauRieng=(L,x,y,z,s=1)=>{const c1='#9ab842',c2='#6d8c28',st='#6a4630';
 L.hop(x-.14*s,y-.16*s,z-.14*s,x+.14*s,y+.16*s,z+.14*s,c1,1);
 L.hop(x-.17*s,y-.11*s,z-.11*s,x+.17*s,y+.11*s,z+.11*s,c1,1);
 L.hop(x-.11*s,y-.11*s,z-.17*s,x+.11*s,y+.11*s,z+.17*s,c1,1);
 // chunky pyramidal spikes around the shell
 for(let i=0;i<24;i++){const u=(i+.5)/24,th=Math.acos(1-2*u),ph=i*2.39996,dx=Math.sin(th)*Math.cos(ph),dy=Math.cos(th),dz=Math.sin(th)*Math.sin(ph);
  L.ong([x+dx*.14*s,y+dy*.16*s,z+dz*.14*s],[x+dx*.235*s,y+dy*.255*s,z+dz*.235*s],.034*s,.005*s,i%3?c2:'#b4cc54',0,4);}
 L.hop(x-.02*s,y+.16*s,z-.02*s,x+.02*s,y+.25*s,z+.02*s,st,3);};
const traiXoai=(L,x,y,z,s=1)=>{L.hop(x-.09*s,y-.13*s,z-.08*s,x+.09*s,y+.11*s,z+.08*s,'#f5b82e',1);L.hop(x-.07*s,y-.17*s,z-.06*s,x+.05*s,y-.11*s,z+.06*s,'#f09024',1);L.hop(x-.015*s,y+.11*s,z-.015*s,x+.015*s,y+.17*s,z+.015*s,'#6a4630');L.hop(x+.01*s,y+.14*s,z-.02*s,x+.09*s,y+.17*s,z+.02*s,'#4d9a4c');};
const traiDua=(L,x,y,z,s=1)=>{L.hop(x-.13*s,y-.14*s,z-.13*s,x+.13*s,y+.14*s,z+.13*s,'#3f8f3c',1);L.hop(x-.15*s,y-.09*s,z-.10*s,x+.15*s,y+.09*s,z+.10*s,'#4da648',1);L.hop(x-.06*s,y+.13*s,z-.06*s,x+.06*s,y+.18*s,z+.06*s,'#9a7a42',1);};
const traiMit=(L,x,y,z,s=1)=>{L.hop(x-.15*s,y-.21*s,z-.15*s,x+.15*s,y+.21*s,z+.15*s,'#84a63a',1);
 for(let i=0;i<22;i++){const u=(i+.5)/22,th=Math.acos(1-2*u),ph=i*2.39996,dx=Math.sin(th)*Math.cos(ph),dy=Math.cos(th),dz=Math.sin(th)*Math.sin(ph);
  L.hop(x+dx*.15*s-.02*s,y+dy*.21*s-.02*s,z+dz*.15*s-.02*s,x+dx*.15*s+.02*s,y+dy*.21*s+.02*s,z+dz*.15*s+.02*s,i%2?'#65842a':'#9ec04c');}
 L.hop(x-.025*s,y+.21*s,z-.025*s,x+.025*s,y+.30*s,z+.025*s,'#6a4630',3);};
const traiCam=(L,x,y,z,s=1)=>{L.hop(x-.10*s,y-.10*s,z-.10*s,x+.10*s,y+.10*s,z+.10*s,'#f58a24',1);L.hop(x-.015*s,y+.10*s,z-.015*s,x+.015*s,y+.14*s,z+.015*s,'#5a3f28');L.hop(x+.01*s,y+.11*s,z-.02*s,x+.08*s,y+.14*s,z+.02*s,'#4d9a4c');};
const traiTao=(L,x,y,z,s=1)=>{L.hop(x-.10*s,y-.10*s,z-.10*s,x+.10*s,y+.10*s,z+.10*s,'#e23e36',1);L.hop(x-.015*s,y+.10*s,z-.015*s,x+.015*s,y+.15*s,z+.015*s,'#6a4630');L.hop(x+.01*s,y+.12*s,z-.02*s,x+.08*s,y+.15*s,z+.02*s,'#4d9a4c');};

vat('sau_rieng','quả sầu riêng',['sầu riêng','trái sầu riêng'],'hai',L=>traiSauRieng(L,0,.10,0,1.05));
vat('xoai','quả xoài',['xoài','trái xoài'],'mot',L=>traiXoai(L,0,.08,0,1));
vat('qua_dua','quả dừa',['dừa','trái dừa','dừa tươi','dừa khô'],'hai',L=>traiDua(L,0,.08,0,1.05));
vat('qua_mit','quả mít',['mít','trái mít'],'hai',L=>traiMit(L,0,.12,0,1));
vat('qua_cam','quả cam',['cam','trái cam','quả quýt','quả bưởi','trái bưởi'],'mot',L=>traiCam(L,0,.06,0,1));
vat('qua_tao','quả táo',['táo','trái táo','quả ổi','trái ổi'],'mot',L=>traiTao(L,0,.06,0,1));

// Blocky fruit trees: chunky layered brick canopy with hanging fruits clearly visible on the front (-z) side.
const cayTraiKhoi=(L,o)=>{const h=o.h||2.35,w=o.w||.24,tr=o.tr||'#6f4a32',tr2=mix(tr,'#2a1810',.25),G=o.la||['#2f7a44','#3f964e','#58b25a','#236038'];
 // roots & stepped trunk
 L.hop(-w*1.5,0,-w*1.3,w*1.5,.24,w*1.3,tr2,3);
 L.hop(-w,0,-w,w,h,w,tr,3);
 L.hop(-w*1.12,.35,-w*.85,w*1.12,.52,w*.85,tr2,3);
 // main branches
 for(const[sx,by,bx,bz]of[[-1,h*.78,-.95,-.2],[1,h*.82,.95,-.15],[-1,h*.9,-.65,.55],[1,h*.88,.65,.45]]){
  L.ong([0,by,0],[bx,h+.25,bz],.10,.07,tr,3,6);}
 // layered blocky foliage clusters
 const clusters=[[0,h+.72,0,1.25,.62,1.05,1],[-.88,h+.42,-.18,.78,.52,.72,0],[.92,h+.48,-.12,.76,.50,.70,2],[0,h+1.22,.05,.88,.48,.78,2],[-.55,h+.95,.42,.66,.44,.62,3],[.58,h+.92,.38,.66,.44,.62,0],[0,h+.35,-.52,.74,.38,.48,1]];
 clusters.forEach(([cx,cy,cz,rx,ry,rz,gi])=>L.hop(cx-rx,cy-ry,cz-rz,cx+rx,cy+ry,cz+rz,G[gi%G.length],1));
 // hanging fruits clearly visible beneath and along the front of the canopy
 for(const[fx,fy,fz,sc]of o.qua){
  L.hop(fx-.015,fy+.12*sc,fz-.015,fx+.015,fy+.42*sc,fz+.015,'#5a3f28');
  o.veQua(L,fx,fy,fz,sc);}};

vat('cay_sau_rieng','cây sầu riêng',['cây sầu riêng'],'dat',L=>cayTraiKhoi(L,{h:2.35,w:.26,veQua:traiSauRieng,qua:[[-.82,2.18,-.58,1.05],[-.28,2.12,-.74,1.15],[.38,2.20,-.70,1.1],[.92,2.28,-.52,1.05],[-1.12,2.55,-.35,1.0],[.12,2.58,-.86,1.1],[.78,2.62,-.42,1.0],[-.52,2.66,-.68,1.05],[.55,2.08,-.28,1.0]]}));
vat('cay_xoai','cây xoài',['cây xoài'],'dat',L=>cayTraiKhoi(L,{h:2.25,w:.24,la:['#2c7a42','#469e50','#62bd5e','#1e5e34'],veQua:traiXoai,qua:[[-.85,2.12,-.55,1.2],[-.40,2.05,-.75,1.25],[.15,2.15,-.80,1.2],[.68,2.10,-.64,1.25],[1.02,2.30,-.42,1.15],[-.62,2.52,-.68,1.2],[.42,2.56,-.72,1.2],[-.12,2.48,-.86,1.15],[.88,2.58,-.35,1.15]]}));
vat('cay_mit','cây mít',['cây mít'],'dat',L=>cayTraiKhoi(L,{h:2.25,w:.28,veQua:traiMit,qua:[[-.24,1.35,-.32,.95],[.26,1.62,-.30,1.0],[-.18,1.88,-.34,.92],[-.72,2.16,-.56,1.05],[.45,2.18,-.64,1.08],[.88,2.32,-.44,1.0],[-.38,2.46,-.74,1.02]]}));
vat('cay_cam','cây cam',['cây cam','cây quýt','cây bưởi'],'dat',L=>cayTraiKhoi(L,{h:2.05,w:.20,la:['#246e3c','#368c48','#52ab56','#1a542e'],veQua:traiCam,qua:[[-.88,2.02,-.55,1.2],[-.45,1.95,-.72,1.25],[.05,2.00,-.82,1.2],[.52,1.96,-.70,1.25],[.90,2.12,-.48,1.2],[-.68,2.42,-.66,1.2],[-.15,2.48,-.86,1.2],[.38,2.44,-.76,1.2],[.76,2.48,-.46,1.15],[0,2.85,-.65,1.15]]}));
vat('cay_tao','cây táo',['cây táo','cây ổi'],'dat',L=>cayTraiKhoi(L,{h:2.10,w:.22,la:['#2e8044','#4aa352','#6ac466','#216336'],veQua:traiTao,qua:[[-.82,2.05,-.58,1.2],[-.35,1.98,-.76,1.25],[.18,2.06,-.80,1.2],[.66,2.02,-.62,1.25],[.96,2.20,-.44,1.15],[-.58,2.46,-.68,1.2],[.02,2.52,-.84,1.2],[.52,2.48,-.70,1.2],[-.20,2.86,-.62,1.15]]}));
vat('cay_dua','cây dừa',['cây dừa'],'dat',L=>{const tr='#8c6a4a',tr2='#725438',G=['#2f8240','#439c4c','#5bb858'];
 // curved segmented blocky palm trunk
 for(let i=0;i<9;i++){const x=Math.sin(i*.22)*.26,y=i*.36,w=.20-i*.008;L.hop(x-w,y,-w,x+w,y+.35,w,i%2?tr:tr2,3);}
 const tx=Math.sin(8*.22)*.26,ty=3.24;
 // palm fronds radiating out in blocky segments
 for(let i=0;i<7;i++){const a=i/7*6.2832+.25,ca=Math.cos(a),sa=Math.sin(a);
  for(let j=0;j<5;j++){const r=.22+j*.30,fx=tx+ca*r,fz=sa*r,fy=ty+.18+Math.sin((j+1)*.45)*.38-j*j*.07;
   L.hop(fx-.16,fy-.05,fz-.16,fx+.16,fy+.06,fz+.16,G[j%3],1);}}
 // cluster of coconuts right under the crown
 for(const[dx,dy,dz]of[[-.22,-.18,-.22],[.20,-.20,-.20],[0,-.28,-.26],[-.14,-.30,.12],[.18,-.26,.14]])traiDua(L,tx+dx,ty+dy,dz,1.05);});

// Boong Studio • asset foundation v1. New procedural assets; no external images/audio.
// Loaded before may.js so the engine automatically discovers scenes and cast.
// Also safe in generated hinh_chung.js, where the character/gesture engines are absent.
(() => {
  const meta = (kind, tags) => ({ pack: 'boong_foundation', version: 1, kind, tags, source: 'Boong Studio procedural original' });
  const put = (registry, id, value) => {
    if (Object.hasOwn(registry, id)) throw new Error('Duplicate Boong asset: ' + id);
    registry[id] = value;
  };
  const pal = (a, b) => [a, b];
  if (typeof VAI !== 'undefined' && VAI.nam) {
    const base = {
      toc: 7, da: pal('#f7c995','#ba8063'), toc_: pal('#292a35','#171820'),
      ao: pal('#31a8a4','#16716f'), quan: pal('#263f61','#192438'),
      giay: pal('#f6f3ea','#9498a0'), co: pal('#e9f8ed','#8ab2a7'),
      aoK: 'tron', sc: .94, giong: 'Hải Đăng', mat: {boong:1}
    };
    const actor = (id, ten, goi, overrides, tags) => put(VAI,id,{
      ...base,...overrides,id,ten,goi,boongAsset:meta('actor',tags)
    });
    actor('boong','Boong',['boong','boong đội mũ đỏ','boong mascot','nhân vật boong'],
      {toc:8,aoK:'boong_hoodie',taydai:1,mu:{id:'luoi_trai',mau:'#e63d35'},khan:pal('#e63d35','#a3262e'),mat:{boong:1,mauA:1},da:pal('#ffc995','#d8a680'),toc_:pal('#292b38','#171923')},['mascot','host','red-cap']);
    actor('boong_npc_nam','NPC nam Boong',['npc nam boong','bạn nam boong'],
      {ao:pal('#e5a63b','#ad6f28'),giong:'Quốc Tuấn',sc:.98},['npc','everyday']);
    actor('boong_npc_nu','NPC nữ Boong',['npc nữ boong','bạn nữ boong'],
      {ao:pal('#9579cb','#625095'),giong:'Ngọc Linh',sc:.91,nu:1,mat:{boong:1,nu:1}},['npc','everyday']);
    actor('boong_nha_khoa_hoc','Nhà khoa học Boong',['nhà khoa học boong','nhà nghiên cứu boong'],
      {toc:5,mat:{kinh:1},ao:pal('#f1f5f6','#a4bbc8'),quan:pal('#3d566b','#213445'),aoK:'so_mi',taydai:1,giong:'Minh Đức'},['science','lab']);
    actor('boong_tre_em','Trẻ em Boong',['trẻ em boong','bé boong'],
      {ao:pal('#f6bd42','#bd802c'),sc:.70,giong:'Quỳnh Anh'},['npc','child']);
  }
  const scene = (id, ten, goi, options, build, tags) => put(KHO,id,{
    ten,goi,kenh:'boong',buoi:['sang','chieu','dem'],ngoaiTroi:1,troi:1,
    cam:{x:0,y:1.3,z:-1.8,f:1450,hor:1000},thu:['boong',0,3,0],
    ...options,dung:build,boongAsset:meta('scene',tags)
  });
  scene('boong_pho','Phố Boong',['phố boong','thành phố boong','đường phố boong'],{},L=>{
    datNen(L,'#7896a0',10,-2,20);
    L.hop(-2.0,.012,-2,2.0,.04,18,'#3a4655');
    for(let z=-1;z<18;z+=1.5)L.hop(-.035,.044,z,.035,.05,z+.66,'#f4de9c');
    for(const s of [-1,1]){
      const x0=s<0?-3:2,x1=s<0?-2:3;
      L.hop(x0,.015,-2,x1,.15,18,'#c7c9c4');
      for(let i=0;i<4;i++){
        const z=6.5+i*3,x=s*(3.9+(i%2)*.35),h=3.8+(i%3)*.8;
        L.hop(x-1.0,0,z,x+1.0,h,z+2.1,['#8daebd','#b6c4cd','#e4c6a5'][i%3]);
        for(let y=.7;y<h-.3;y+=.8)for(let j=0;j<3;j++){
          const xx=x-.72+j*.54;
          L.hop(xx,y,z-.025,xx+.38,y+.48,z+.02,'#4b6b83');
        }
      }
      for(const z of [4.7,8.4,13.1]){
        const x=s*2.53;
        L.ong([x,.15,z],[x,2.6,z],.045,.035,'#334652',0,10);
        L.hop(x-.24,2.56,z-.10,x+.24,2.69,z+.10,'#f7df9a',6);
      }
    }
  },['city','street','what-if']);
  scene('boong_lab','Phòng thí nghiệm Boong',['phòng thí nghiệm boong','lab boong','trạm nghiên cứu boong'],
    {ngoaiTroi:0,troi:0,buoi:['nhaSang','nha'],den:[0,2.8,2.2],sang:1.2},
    L=>{
      L.hop(-4,-.10,-2,4,0,7,'#8ba8b7');
      L.hop(-4,0,6,4,3.8,6.18,'#31485c');
      L.hop(-4.12,0,-2,-4,3.8,6,'#4c6477');L.hop(4,0,-2,4.12,3.8,6,'#4c6477');
      L.hop(-1.65,1.35,5.88,1.65,2.95,5.98,'#142e40');
      for(let x=-1.4;x<1.5;x+=.35)L.hop(x,1.58,5.85,x+.032,2.72,5.87,'#366d7e');
      for(let y=1.65;y<2.8;y+=.29)L.hop(-1.4,y,5.84,1.42,y+.025,5.86,'#366d7e');
      for(let i=0;i<6;i++)L.hop(-1.28+i*.46,1.62,5.81,-1.03+i*.46,1.92+(i%3)*.27,5.84,'#57dcbe',6);
      for(const s of [-1,1]){const x=s*2.65;L.hop(x-.65,0,4.65,x+.65,1.04,5.7,'#b5ccd2');L.hop(x-.72,1.04,4.55,x+.72,1.16,5.78,'#e2eff0');
      for(let j=0;j<3;j++)L.tien(x-.38+j*.38,1.16,5.08,[[.09,0],[.11,.08],[.09,.33],[.055,.38],[0,.38]],['#52b6b2','#72d0bd','#3c9f9a','#e1f2ec','#e1f2ec'],0,{n:14});}
    },['lab','science','interior']);
  scene('boong_dao','Đảo hoang Boong',['đảo hoang boong','bãi biển boong','hoang đảo boong'],
    {cam:{x:0,y:1.35,z:-1.8,f:1450,hor:1000}}, L=>{
      datNen(L,'#298fa7',12,-2,21);
      // Wide, walkable sand foreground; blue layers and rock/palm silhouettes beyond.
      L.hop(-6,-.05,-2,6,.045,6.0,'#e7c58a');L.hop(-5.8,-.04,6.0,5.8,.018,7.1,'#f1d9a2');
      for(let i=0;i<7;i++)L.hop(-9,-.02,7.4+i*.85,9,.005,7.45+i*.85,i%2?'#b8ece5':'#66c6cd');
      for(const [x,z,h] of [[-3.4,4.8,3.6],[3.6,5.4,3.1],[-4.8,5.5,3.0]])cayCau(L,x,z,h,7+Math.round(x*4),1);
      for(const[x,z]of[[-2.6,4.8],[2.65,4.4],[-4.2,5.5],[4.7,5.8]])L.mem(x,.24,z,.48,.31,.42,'#8b8b82',0,.35);
      L.ong([-2.9,.15,5.1],[-1.8,.15,5.6],.095,.075,'#805c39',0,12);
    },['island','ocean','survival']);
  scene('boong_mat_trang','Bề mặt Mặt Trăng Boong',['mặt trăng boong','bề mặt mặt trăng boong','địa hình mặt trăng boong'],
    {buoi:['dem'],troi:0,cam:{x:0,y:1.28,z:-1.8,f:1450,hor:970},
     chinh:{amb:[.64,.67,.80],nang:[.49,.54,.66],MS:[.98,.99,1],MB:[.69,.75,.91],RIM:[.63,.86,1]},
     nen(g,cam){const w=g.canvas.width,h=g.canvas.height,G=g.createLinearGradient(0,0,0,h);
       G.addColorStop(0,'#070f28');G.addColorStop(1,'#2b3657');g.fillStyle=G;g.fillRect(0,0,w,h);
       const R=sr(217);for(let i=0;i<110;i++){const x=R()*w,y=R()*h*.58,r=.6+R()*2;g.fillStyle=i%4?'#dbe9ff':'#f9dcab';g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();}
       const x=w*.73,y=h*.22,r=w*.11;g.fillStyle='#568eca';g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();g.save();g.clip();g.fillStyle='#8aca9b';
       g.beginPath();g.ellipse(x-r*.30,y-r*.20,r*.44,r*.24,.6,0,Math.PI*2);g.ellipse(x+r*.35,y+r*.30,r*.34,r*.25,-.3,0,Math.PI*2);g.fill();g.restore();
     }},L=>{
       datNen(L,'#8e94a5',14,-2,23);
       for(const[x,z,r]of[[-2.8,5.3,.66],[2.9,6.1,.76],[-4.5,8,1.2],[4.7,9,1.5]])L.tien(x,0,z,[[r*1.16,0],[r,.13],[r*.82,.12],[r*.7,.015],[0,.017]],'#6f788d',0,{n:26});
       for(const[x,z,s]of[[-3.5,6.2,.61],[3.7,7.3,.85],[-4.2,11,1.1],[5.1,12,1.25]])L.mem(x,s*.3,z,s,s*.55,s*.71,'#a7adbc',0,.28);
     },['space','moon','science']);

  const prop=(id,ten,goi,cam,ve,tags)=>{
    if(Object.hasOwn(VAT,id))throw Error('Duplicate Boong prop: '+id);
    vat(id,ten,goi,cam,ve,{boongAsset:meta('prop',tags)});
  };
  prop('boong_la_ban','la bàn Boong',['la bàn boong'],'mot',L=>{
    L.ong([0,.13,-.035],[0,.13,.035],.11,.11,'#d4a54b',0,28);
    L.ong([0,.13,-.045],[0,.13,-.037],.083,.083,'#edf4e4',0,28);
    for(const p of [[0,.205,-.047],[-.027,.113,-.047],[.027,.113,-.047]])L.d(p,[0,0,-1],mau('#e74740'),[0,0],0);
    for(const p of [[0,.055,-.047],[.027,.145,-.047],[-.027,.145,-.047]])L.d(p,[0,0,-1],mau('#304969'),[0,0],0);
  },['survival','navigation']);
  prop('boong_beacon','đèn tín hiệu Boong',['đèn tín hiệu boong','đèn cứu hộ boong'],'mot',L=>{
    L.hop(-.06,-.13,-.047,.06,.11,.047,'#ed8841');
    L.tien(0,.11,0,[[.075,0],[.075,.08],[.05,.13],[0,.14]],'#f4d561',6,{n:20});
    L.hop(-.027,-.03,-.053,.027,.035,-.047,'#364857');
  },['survival','signal']);
  prop('boong_mau_da','hộp mẫu đá Boong',['hộp mẫu đá boong','mẫu đá boong'],'hai',L=>{
    L.hop(-.16,-.07,-.10,.16,.14,.10,'#587887');L.hop(-.17,.14,-.11,.17,.17,.11,'#c8d8da');
    L.hop(-.10,-.025,-.105,.10,.09,-.10,'#def5f3');L.mem(0,.035,-.11,.055,.052,.017,'#7e8790',0,.35);
  },['science','exploration']);
  prop('boong_bang_do','máy đo Boong',['máy đo boong','máy đo cầm tay boong'],'mot',L=>{
    // Grip at the hand anchor. The instrument body sits to the side.
    L.ong([0,-.045,0],[0,.055,0],.018,.018,'#d2dce0',0,10);
    L.hop(.012,-.015,-.025,.105,.105,.025,'#52677a');
    L.hop(.070,-.08,-.04,.205,.22,.04,'#304762');
    L.hop(.086,.075,-.046,.188,.185,-.040,'#72d3c6',6);
    for(let i=0;i<3;i++)L.hop(.096+i*.027,.087,-.050,.113+i*.027,.110+i*.018,-.046,'#204a5c');
    L.mem(.138,-.018,-.045,.020,.020,.009,'#f5c04c');
  },['science','instrument']);
  if(typeof CUCHI!=='undefined'){
    // Gestures are integrated with the existing pose engine and eased at transitions.
    // Scene beats: explicit visual action cues for short original explainers.
    put(CUCHI,'thả bóng boong',u=>({P:[.34,.48,.18,1,-.5,-.1],T:[-.24,.02,.12,-.9,-.4,-.1],dau:[.04,0,0]}));
    put(CUCHI,'nhảy chậm boong',u=>{const x=Math.max(0,Math.min(1,(u-.35)/2.35)),air=Math.sin(Math.PI*x),crouch=u<.35?Math.sin(Math.PI*Math.max(0,u)/.7):u>2.7&&u<3.1?Math.sin(Math.PI*(u-2.7)/.4):0;return{y:.30*air,hong:.668-.07*crouch-.035*air,P:[.32,.38+.12*air,.20,1,-.5,-.1],T:[-.32,.38+.12*air,.20,-1,-.5,-.1],than:[.10*crouch,0,0],dau:[-.03,0,0]};});
    put(CUCHI,'chào boong',u=>({P:[.25,.57+.035*Math.sin(u*5),.31,.85,-.5,-.12],dau:[0,0,.025*Math.sin(u*2)],than:[.015,0,0]}));
    put(CUCHI,'suy nghĩ boong',u=>({P:[.10,.20,.27,.8,-.45,-.1],dau:[.035,.045*Math.sin(u*1.1),-.05],than:[.015,0,0]}));
    put(CUCHI,'quan sát boong',u=>({P:[.30,.49,.23,1,-.5,-.1],dau:[-.02,.14*Math.sin(u*1.3),0],than:[.025,0,0]}));
    put(CUCHI,'giật mình boong',u=>({T:[-.33,.59,.25,-1,-.4,0],P:[.33,.59,.25,1,-.4,0],than:[-.09*Math.exp(-u*1.6),0,0],dau:[-.1,0,0]}));
    put(CUCHI,'giải thích boong',u=>({T:[-.26,.30+.04*Math.sin(u*2.5),.36,-.9,-.5,-.1],P:[.28,.42+.06*Math.sin(u*2.6),.38,.9,-.5,-.1],dau:[.025*Math.sin(u*2.2),0,0]}));
  }
})();

// One visual prop is animated independently of dialogue and subtitles.
// World coordinates are projected with the same camera as the actor.
function veBongBoong(g,cam,n,t){
 if(!n?.p?.ev||!n.d?.J)return;
 const e=[...n.p.ev].reverse().find(x=>x.t<=t&&x.cu?.length);
 if(!e||!e.cu.includes('thả bóng boong'))return;
 const u=t-e.t;if(u<0||u>4)return;
 const p=raNgoai(n.d,n.d.J[8]),fall=Math.max(0,Math.min(1,(u-.5)/2.2));
 const y0=p[1]+.035,impact=Math.max(0,u-2.7),bounce=impact<.75?.12*Math.sin(Math.PI*impact/.75):0,y=Math.max(.11,y0-(y0-.11)*fall*fall)+bounce;
 const world=[p[0],y,p[2]-.04],v=pj(cam,world),r=Math.max(10,Math.min(68,v[2]*.072*n.d.sc));
 g.save();g.fillStyle='#e86337';g.strokeStyle='#38283b';g.lineWidth=Math.max(2,r*.09);
 g.beginPath();g.arc(v[0],v[1],r,0,Math.PI*2);g.fill();g.stroke();
 g.strokeStyle='#b43f30';g.lineWidth=Math.max(1,r*.06);
 g.beginPath();g.ellipse(v[0],v[1],r*.35,r,0,0,Math.PI*2);g.stroke();
 g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(v[0]-r*.30,v[1]-r*.34,r*.12,0,Math.PI*2);g.fill();g.restore();
}

// CẢNH GHÉP TỪ KHUÔN: mỗi cảnh chỉ là vài dòng chữ. Muốn thêm cảnh mới thì thêm một khối ở CANH_KHUON.
// D: {ten, ngoai, buoi:[...], tuong, san, kieu, L:[dòng biển/sau/tường/bên/trần]}
function taoCanh(id,D,o={}){const ng=!!D.ngoai,B=D.buoi||(ng?['sang','chieu','dem']:['nhaSang','nha']),kieu=D.kieu||'';
 return KHO[id]={...o,ten:D.ten,kenh:o.kenh||'duhoc',buoi:B,khuon:1,ngoaiTroi:ng?1:0,troi:1,lang:ng&&/cỏ/.test(kieu)?1:0,nui:ng?undefined:0,loc:'dem',dx:(maSo(id)*37)%1500,den:[.5,2.7,1.6],sang:ng?{dem:1.4}:{nha:2.5,nhaSang:1.6},cs:.4,thu:['nam',0,2.75,-.1],cam:ng?{y:1.45,z:-1.6,hor:985}:{y:1.4},hat:ng?{sang:['canh'],chieu:['canh'],dem:['dom']}:['bui'],
  anh(g){this.ve_=g;},dung(L,b){const g=this.ve_,dem=b==='dem'||b==='nha';let i=0;const A=f=>{const x=(i%8)*256,y=((i/8|0)%8)*256;i++;if(g){g.save();g.translate(x,y);g.beginPath();g.rect(0,0,256,256);g.clip();g.textAlign='center';g.textBaseline='middle';f(g);g.restore();}return[(x+2)/2048,(y+2)/2048,(x+254)/2048,(y+254)/2048];};
   const san=mauSan(D.san||(ng?'#a8b878':'#c9a27a'));if(ng){const co=/cỏ/.test(kieu),X={ngoai:1,L:D.L,rong:this.rong};datNen(L,co?'#7fae5a':san,9,-1.6,14,/gạch/.test(kieu)?.3:/trơn/.test(kieu)?0:13);const P=xepPhong(X);if(co&&!P.mon.some(r=>r.M.nen))thamCo(L,-8,8,3.6,12,3000,{hoa:.03,tranh:(x,z)=>P.mon.some(r=>Math.abs(x-r.x)<r.M.w/2+.1&&z>5.6+r.z-1&&z<5.8+r.z)});}
   else{const t=mauTuong(D.tuong||'#eadfc8');phongHop(L,{x:this.rong||2.7,z:5,h:3,t,s:san,sm:/gạch/.test(kieu)?.3:/trơn/.test(kieu)?0:2,tr_:mix(t,'#ffffff',.5)});L.hop(-(this.rong||2.7),.95,4.985,this.rong||2.7,1.0,5,mix(t,'#8a5a3a',.25));}
   vePhong(L,{ngoai:ng,dem,L:D.L,rong:this.rong},A);}};}
const maSo=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%9973;return h;};
const CANH_KHUON=`
tiem_cat_toc | Tiệm cắt tóc | tiệm làm tóc, tiệm tóc, salon tóc, salon, hiệu cắt tóc, quán cắt tóc, tiệm gội đầu | trong nhà | tường #cfeae4 | sàn #dfe3e6 gạch
biển: "CẮT TÓC" #2f7f86
sau: bàn gương, ghế cắt tóc, bàn gương
bên: ghế chờ, chậu cây
phong_an | Phòng ăn | bàn ăn, phòng ăn nhà bác, bữa cơm, nhà ăn gia đình | trong nhà | tường #f4e0b8 | sàn #b9784c gỗ
sau: kệ hàng, bàn ăn
tường: tranh, đồng hồ
bên: tủ lạnh, chậu cây
trần: đèn tròn #e2705a
nha_bep | Nhà bếp | bếp, căn bếp, gian bếp, phòng bếp, bếp chung | trong nhà | tường #f6ecd4 | sàn #e2d8c8 gạch
sau: bếp, tủ lạnh
tường: tủ treo
bên: thùng hàng, chậu cây
trần: đèn tròn #f0a23e
phong_ngu | Phòng ngủ | buồng ngủ, trong buồng | trong nhà | tường #dce6f4 | sàn #c98c50 gỗ
sau: giường, đèn cây
tường: rèm cửa #8f9ad8, tranh
bên: tủ quần áo, chậu cây
ky_tuc_xa | Ký túc xá | ktx, phòng ký túc, phòng ktx, xóm trọ | trong nhà | tường #e4ecd8 | sàn #d8c4a8 gạch
sau: giường #7ab86a, bàn học
tường: cửa sổ, lịch
bên: tủ quần áo, quạt cây
benh_vien | Phòng bệnh | bệnh viện, phòng cấp cứu, trạm xá, viện | trong nhà | tường #dcf0f0 | sàn #dfe8ea gạch
sau: giường bệnh, ghế chờ
tường: cửa sổ, đồng hồ
bên: tủ thuốc, chậu cây
phong_kham | Phòng khám | phòng bác sĩ, nha khoa, phòng khám răng, phòng y tế | trong nhà | tường #e2f2ee | sàn #e2e6e8 gạch
biển: "PHÒNG KHÁM" #2f9a86
sau: bàn bác sĩ, ghế nha khoa #4fa3c8
bên: tủ thuốc, chậu cây
hieu_thuoc | Hiệu thuốc | tiệm thuốc, nhà thuốc, quầy thuốc | trong nhà | tường #e6f6ea | sàn #e2e6e8 gạch
biển: "HIỆU THUỐC" #2f9a5a
sau: kệ thuốc, quầy, kệ thuốc
ngan_hang | Ngân hàng | quầy giao dịch, phòng giao dịch | trong nhà | tường #e4eaf4 | sàn #d8dce4 gạch
biển: "NGÂN HÀNG" #2f5fa8
sau: quầy lễ tân, quầy lễ tân #6f8fb8
bên: chậu cây, ghế chờ
buu_dien | Bưu điện | chỗ gửi hàng, điểm gửi hàng | trong nhà | tường #fbeccf | sàn #dcd4c8 gạch
biển: "BƯU ĐIỆN" #e2a22e
sau: quầy, thùng hàng
bên: thùng hàng, chậu cây
quan_ca_phe | Quán cà phê | cà phê, tiệm cà phê, quán cafe, quán nước, tiệm trà sữa, quán trà sữa, trà sữa | trong nhà | tường #f0dcc0 | sàn #a8683a gỗ
biển: "CÀ PHÊ" #7a4a2c
sau: quầy pha chế, bàn cà phê
tường: bảng giá "THỰC ĐƠN"
bên: chậu cây, bàn cà phê
trần: đèn tròn #e2564a
tiem_banh | Tiệm bánh | tiệm bánh ngọt, lò bánh, hàng bánh, bánh mì | trong nhà | tường #ffe6d8 | sàn #d8b48a gỗ
biển: "TIỆM BÁNH" #e2705a
sau: tủ bánh, lò nướng
tường: bảng giá "BÁNH MỚI"
bên: chậu cây, kệ hàng
quan_an | Quán ăn | nhà hàng, quán cơm, quán nhậu, tiệm ăn, quán phở, quán lẩu | trong nhà | tường #fbe2c0 | sàn #b9784c gạch
biển: "QUÁN CƠM NHÀ" #c8433a
sau: bàn ăn, bàn ăn
bên: tủ lạnh, chậu cây
trần: đèn lồng
bep_quan | Bếp nhà hàng | bếp quán, sau bếp, chỗ rửa bát, khu rửa bát | trong nhà | tường #e8eef0 | sàn #c8d0d4 gạch
sau: bếp #9aa8b4, bồn rửa, bồn rửa
tường: kệ treo
bên: tủ lạnh, thùng hàng
thu_vien | Thư viện | phòng đọc sách, hiệu sách, nhà sách, tiệm sách | trong nhà | tường #f0e6d0 | sàn #b9784c gỗ
sau: kệ sách, bàn dài, kệ sách
tường: đồng hồ
bên: kệ sách, chậu cây
phong_hop | Phòng họp | phòng phỏng vấn, văn phòng giám đốc, phòng giám đốc | trong nhà | tường #dfe6ee | sàn #8f9ab0 trơn
sau: bàn họp, chậu cây
tường: màn chiếu, đồng hồ
bên: tủ, chậu cây
khach_san | Khách sạn | sảnh khách sạn, sảnh, quầy lễ tân | trong nhà | tường #f4e6c8 | sàn #e0d0b0 gạch
biển: "KHÁCH SẠN" #a8763a
sau: chậu cây, quầy lễ tân, sô pha #a83a4a
trần: đèn chùm
phong_gym | Phòng tập | phòng gym, phòng tập gym, phòng tập thể hình | trong nhà | tường #dfe4ec | sàn #5a6070 trơn
biển: "PHÒNG TẬP" #e2564a
sau: máy tập, giá tạ, máy tập
bên: loa, máy bán nước
nha_ve_sinh | Nhà vệ sinh | nhà tắm, phòng tắm, toilet, wc | trong nhà | tường #d4ecf4 | sàn #c8dce4 gạch
sau: bồn cầu, bồn rửa, bồn tắm
tường: gương, khăn treo
tiem_quan_ao | Tiệm quần áo | cửa hàng quần áo, shop quần áo, tiệm đồ cũ, trung tâm thương mại | trong nhà | tường #fbe4ea | sàn #e2d0b8 gỗ
biển: "THỜI TRANG" #d85a86
sau: giá treo quần áo, bàn gương, giá treo quần áo
bên: chậu cây, đèn cây
tiem_sua_xe | Tiệm sửa xe | gara, chỗ sửa xe, hiệu sửa xe | trong nhà | tường #dfe0d8 | sàn #9a9a98 trơn
biển: "SỬA XE" #e2862e
sau: xe máy, kệ hàng, xe đạp
bên: thùng hàng, quạt cây
karaoke | Phòng karaoke | quán karaoke, phòng hát | trong nhà | tường #c8a8e8 | sàn #5a4a80 trơn
sau: loa, tivi, loa
bên: sô pha #a83a7a, bàn cà phê
trần: dây đèn
phong_khach | Phòng khách | nhà chủ, trong nhà bạn, căn hộ | trong nhà | tường #e6ead8 | sàn #c98c50 gỗ
sau: sô pha, tivi
tường: tranh, đồng hồ
bên: đèn cây, chậu cây
tiec | Tiệc sinh nhật | bữa tiệc, tiệc, liên hoan, sinh nhật | trong nhà | tường #ffe9c8 | sàn #c98c50 gỗ
biển: "CHÚC MỪNG" #e2564a
sau: bàn tiệc, bàn tiệc
bên: chậu cây, loa
trần: bóng bay
don_canh_sat | Đồn cảnh sát | đồn công an, sở di dân, phòng xuất nhập cảnh, ủy ban, cơ quan | trong nhà | tường #dfe8f4 | sàn #d0d6de gạch
biển: "PHÒNG TIẾP DÂN" #2f5fa8
sau: quầy, ghế chờ
bên: tủ, chậu cây
san_khau_nha | Sân khấu | hội trường, buổi biểu diễn, phòng hội trường, lễ tốt nghiệp | trong nhà | tường #e8d4dc | sàn #a8683a gỗ
sau: sân khấu
bên: loa, loa
cong_vien | Công viên | vườn hoa, vườn, khu vui chơi | ngoài trời | sàn #7fae5a cỏ
sau: cây, ghế đá, cột đèn, cây
bên: bụi hoa, bụi hoa
bai_bien | Bãi biển | biển, bờ biển, ra biển | ngoài trời | sàn #f0dcae cát
nền: biển
sau: cây dừa, ô che nắng, cây dừa
ben_xe | Bến xe | trạm xe buýt, bến xe buýt, trạm xe, xe buýt | ngoài trời | sàn #c8ccd4 gạch
sau: xe buýt
bên: cột đèn, ghế đá
cong_truong_xd | Công trường | công trình, chỗ xây nhà, công trường xây dựng | ngoài trời | sàn #c8a878 đất
sau: giàn giáo, tòa nhà
bên: thùng hàng, thùng rác
hoi_cho | Hội chợ | lễ hội, phiên chợ, chợ tết, chợ hoa | ngoài trời | sàn #d8b48a đất
biển: "HỘI CHỢ" #e2564a
sau: quầy hàng, quầy hàng #4fa3c8
bên: cột đèn, bụi hoa
khu_vui_choi | Khu vui chơi | công viên giải trí, sân chơi | ngoài trời | sàn #d8c8a8 gạch
sau: đu quay, cầu trượt
bên: bụi hoa, cột đèn
khu_pho | Khu phố | phố, ngoài phố, con phố, ngõ, đầu ngõ, trước cửa nhà, vỉa hè | ngoài trời | sàn #c8c4bc gạch
sau: nhà #f0d49a, nhà #cfe0e8
bên: cột đèn, bụi hoa
bai_do_xe | Bãi đỗ xe | bãi xe, chỗ đỗ xe, trong xe, taxi, ô tô | ngoài trời | sàn #aab0b8 trơn
sau: ô tô, ô tô #4f8fc8
bên: cột đèn, cây
rap_xiec | Rạp xiếc | gánh xiếc, đoàn xiếc | ngoài trời | sàn #c89a68 đất
sau: cột đèn, rạp xiếc, cột đèn
bên: quầy hàng, thùng hàng
nong_trai | Nông trại | trang trại, ruộng rau, vườn rau | ngoài trời | sàn #7fae5a cỏ
sau: đống rơm, nhà, đống rơm
bên: hàng rào, luống rau
be_boi | Bể bơi | hồ bơi, bên hồ, đài phun nước | ngoài trời | sàn #d8e4e8 gạch
sau: ô che nắng, hồ nước
bên: bụi hoa, chậu cây
`.trim().split('\n');
{let c=null;const xong=()=>{if(c)taoCanh(c.id,c,{goi:c.goi});};for(const l of CANH_KHUON){const p=l.split('|').map(s=>s.trim());if(p.length>3){xong();c={id:p[0],ten:p[1],goi:p[2].split(',').map(s=>s.trim()).filter(Boolean),ngoai:/ngoài/.test(p[3]),L:[]};for(const q of p.slice(4)){const m=(q.match(/#[0-9a-f]{6}/i)||[])[0];if(/^tường/.test(q))c.tuong=m;if(/^sàn/.test(q)){c.san=m;c.kieu=q;}}}else c.L.push(l);}xong();}

// CẢNH THẾ GIỚI KHỐI 2: siêu thị, sân trường, hành lang bệnh viện, sân thượng, quán vỉa hè.
// Built almost only from boxes so blocky mode (KHOI_CANH) reads as clean toy bricks.
// Rooms keep the open front at z0=-1.4, side walls near x=±3, back wall at z≈5; the middle floor stays free for characters.
{
const U=(x,y,w,h)=>[x/2048,y/2048,(x+w)/2048,(y+h)/2048];
// label: filled box with centered text
const nhan=(g,x,y,w,h,nen,s,mau,co,f)=>{o_(g,x,y,w,h,nen);cu(g,s,x+w/2,y+h/2+co*.04,co,mau,f);};
// sign on a side wall: left wall (x<0) faces +x, right wall faces -x
const bienX=(L,x,y0,z0,y1,z1,r,sang=0)=>bienP(L,x<0?[[x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0]]:[[x,y0,z1],[x,y0,z0],[x,y1,z0],[x,y1,z1]],r,sang);
const SP=['#e2453a','#f0a030','#3f8fd0','#4caf6a','#8a5ac0','#f2c23a','#e87aa0','#2f8f8a','#ff7a3a','#5a6fd0'];
// potted plant made of stacked cubes (chauCay turns into one floating blob in blocky mode)
const chauK=(L,x,z,s=1,la='la')=>{const A=RL[la];L.hop(x-.18*s,0,z-.18*s,x+.18*s,.34*s,z+.18*s,'#d8cfc0');L.hop(x-.21*s,.3*s,z-.21*s,x+.21*s,.37*s,z+.21*s,'#c4b8a4');L.hop(x-.16*s,.37*s,z-.16*s,x+.16*s,.39*s,z+.16*s,'#5a3f34');L.hop(x-.025*s,.39*s,z-.025*s,x+.025*s,.5*s,z+.025*s,'#6a4a3c');
 L.hop(x-.24*s,.46*s,z-.2*s,x+.21*s,.8*s,z+.22*s,A[1]);L.hop(x-.13*s,.78*s,z-.14*s,x+.15*s,1.04*s,z+.12*s,A[2]);L.hop(x-.31*s,.56*s,z-.06*s,x-.12*s,.76*s,z+.14*s,A[0]);L.hop(x+.1*s,.62*s,z-.24*s,x+.28*s,.8*s,z-.06*s,A[2]);L.b.push([[x-.24*s,0,z-.24*s],[x+.24*s,1.04*s,z+.24*s]]);};
RL.phuong=['#c8281e','#e8452a','#ff7a3a','#9a1f1a'];

// ---------------- SIÊU THỊ ----------------
KHO.sieu_thi={ten:'Siêu thị',goi:['siêu thị','trong siêu thị','quầy thu ngân','quầy tính tiền','đi siêu thị','xe đẩy hàng','kệ hàng siêu thị'],kenh:'khoi',buoi:['nhaSang','nha'],
 den:[0,2.95,2.4],sang:{nha:2.4,nhaSang:1.5},troi:1,loc:'dem',nui:0,cs:.3,cw:[0,2,4],thu:['nam',-.25,2.7,-.1],cam:{y:1.4},hat:['bui'],
 quang:{nha:[[1.7,1.2,4.3,1.7,'200,235,255',.32],[2.72,2.1,3.1,.6,'255,90,80',.4]]},
 anh(g){nhan(g,0,0,1600,220,'#1f9a5a','SIÊU THỊ VUI VẺ','#fff',120);o_(g,0,190,1600,30,'#ff8a2c');
  const W_=['MÌ','SỮA','BÁNH','KẸO','GẠO','TRÀ','NƯỚC','CÀ PHÊ','SNACK','DẦU ĂN'];
  for(let r=0;r<4;r++)for(let i=0;i<10;i++){const x=i*150,y=240+r*190,c=SP[(i+r*3)%10];o_(g,x,y,150,190,'#fff');o_(g,x+6,y+6,138,178,c);o_(g,x+16,y+62,118,62,'#fff');cu(g,W_[(i+r*7)%10],x+75,y+95,26,c);o_(g,x+6,y+6,138,24,'rgba(255,255,255,.3)');o_(g,x+6,y+160,138,24,'rgba(0,0,0,.12)');}
  for(let i=0;i<10;i++){const x=i*150,c=SP[(i*3)%10];o_(g,x,1020,150,250,'#e4f6ff');o_(g,x+42,1086,66,170,c);o_(g,x+58,1040,34,50,c);o_(g,x+56,1030,38,14,'#fff');o_(g,x+42,1140,66,56,'#fff');o_(g,x+48,1092,10,150,'rgba(255,255,255,.35)');}
  nhan(g,0,1290,700,280,'#ffd84a','GIẢM 50%','#d8282a',120);nhan(g,720,1290,600,150,'#4caf6a','BÁNH KẸO','#fff',84);nhan(g,720,1450,600,150,'#3f8fd0','ĐỒ UỐNG','#fff',84);nhan(g,1340,1290,600,150,'#ff8a2c','THANH TOÁN','#fff',80);
  nhan(g,1340,1450,320,170,'#18202c','58.000đ','#7dff9a',62);nhan(g,1680,1450,300,170,'#e2453a','QUẦY 1','#fff',66);
  o_(g,0,1600,500,700,'#fff');nhan(g,0,1600,500,160,'#e2453a','KHUYẾN MÃI','#fff',62);cu(g,'MUA 1',250,1890,110,'#e2453a');cu(g,'TẶNG 1',250,2030,110,'#1f9a5a');o_(g,60,2140,380,90,'#ffd84a');cu(g,'HÔM NAY',250,2190,54,'#3a3048');},
 dung(L,b){phongHop(L,{x:3,z:5.2,h:3.2,t:'#eef2ea',s:'#e9ece4',sm:3,tr_:'#f6f7f4'});L.hop(-3,0,5.17,3,.9,5.2,'#9fd0b0',1);for(const s of[-1,1])L.hop(s*3-.02,0,-1.4,s*3+.02,.9,5.2,'#9fd0b0',1);
  L.hop(-3,2.45,5.08,3,3.05,5.2,'#1f9a5a');bien(L,-2.3,2.5,5.07,2.3,3.0,U(0,0,1600,220),1,'#ffffff');
  // back shelf facing the camera, packages printed from the atlas
  const ke=(x0,x1,z0,z1,n0)=>{L.hop(x0,0,z1-.06,x1,2.15,z1,'#d8dee2');for(const x of[x0,x1-.05])L.hop(x,0,z0,x+.05,2.15,z1,'#c4ccd2');
   for(let r=0;r<4;r++){const y=.12+r*.5;L.hop(x0,y-.04,z0,x1,y,z1,'#f4f6f6');L.hop(x0,y-.07,z0-.02,x1,y+.01,z0,'#ff8a2c');const n=n0,w=(x1-x0-.1)/n;
    for(let i=0;i<n;i++){const a=x0+.05+i*w,k=(i*3+r*2)%10,h=.28+.05*((i*7+r)%3);L.hop(a+.015,y,z0+.04,a+w-.015,y+h,z1-.1,SP[(k+r*3)%10],0,{u:U(k*150+6,240+r*190+6,138,178)});}}
   L.b.push([[x0,0,z0],[x1,2.15,z1]]);};
  ke(-2.95,.35,4.55,5.15,13);
  // drinks fridges, lit inside
  L.hop(.5,0,4.5,2.95,2.3,5.15,'#dfe6ea',0,{b:1});L.hop(.58,.12,4.49,2.87,2.14,4.5,'#eafaff',6);for(let r=0;r<4;r++){bien(L,.6,.18+r*.48,4.485,2.85,.6+r*.48,U(0,1020,1500,250),1);L.hop(.58,.13+r*.48,4.46,2.87,.17+r*.48,4.49,'#c8d2d8');}
  for(let i=0;i<=3;i++){const x=.53+i*.77;L.hop(x,.08,4.43,x+.07,2.18,4.49,'#9aa8b0');}L.hop(.5,2.3,4.45,2.95,2.48,5.15,'#3f8fd0');bien(L,1.1,2.31,4.44,2.35,2.47,U(720,1450,600,150),1);
  // promo stack
  const P=-2.1,Z=3.55;L.hop(P,0,Z,P+1.0,.12,Z+.6,'#c98c50',3,{b:1});for(let r=0;r<3;r++)for(let i=0;i<3-r;i++){const x=P+.05+r*.155+i*.31;L.hop(x,.12+r*.3,Z+.06,x+.28,.41+r*.3,Z+.52,(i+r)%2?'#f2c23a':'#e2453a',0,{u:U(((i+r)%2?5:0)*150+6,240+6,138,178)});}
  L.hop(P+.48,.12,Z+.5,P+.52,1.6,Z+.54,'#8a98a4');L.hop(P+.1,1.2,Z+.47,P+.9,1.62,Z+.5,'#ffd84a');bien(L,P+.12,1.22,Z+.465,P+.88,1.6,U(0,1290,700,280),1);
  // checkout counter, register, lane lamp
  L.hop(1.4,0,2.6,2.8,.82,3.3,'#1f9a5a',0,{b:1});L.hop(1.35,.82,2.55,2.85,.88,3.35,'#f4f6f6');L.hop(1.42,.88,2.65,2.3,.9,3.05,'#2a2c34');L.hop(1.4,.55,2.59,2.8,.63,2.6,'#ff8a2c');
  [[1.55,'#e2453a'],[1.8,'#f2c23a'],[2.02,'#3f8fd0']].forEach(([x,c],i)=>L.hop(x,.9,2.75+i*.05,x+.16,1.0+i*.04,2.92+i*.04,c));
  L.hop(2.4,.88,2.7,2.76,1.0,3.15,'#3a4050');L.hop(2.44,1.0,2.95,2.72,1.3,3.0,'#2a3040');bien(L,2.46,1.03,2.945,2.70,1.27,U(1340,1450,320,170),1);
  L.hop(2.78,.88,3.2,2.82,2.0,3.24,'#8a98a4');L.hop(2.5,1.96,3.16,2.98,2.26,3.26,'#e2453a');bien(L,2.52,1.98,3.155,2.96,2.24,U(1680,1450,300,170),1);
  for(let i=0;i<4;i++)L.hop(1.0+i*.015,i*.1,2.62+i*.01,1.3+i*.015,.1+i*.1-.01,2.98+i*.01,'#e2453a');L.b.push([[1.0,0,2.6],[1.33,.4,3.0]]);
  // shopping cart
  const gio=(x,z)=>{const c='#c8d0d8',y0=.32,y1=.8,x0=x-.27,x1=x+.27,z0=z-.4,z1=z+.4;L.hop(x0,y0,z0,x1,y0+.03,z1,c);
   for(const[a,bb]of[[x0,z0],[x1-.03,z0],[x0,z1-.03],[x1-.03,z1-.03],[x0,z-.015],[x1-.03,z-.015]])L.hop(a,y0,bb,a+.03,y1,bb+.03,c);
   for(const y of[(y0+y1)/2,y1-.03]){L.hop(x0,y,z0,x1,y+.03,z0+.03,c);L.hop(x0,y,z1-.03,x1,y+.03,z1,c);L.hop(x0,y,z0,x0+.03,y+.03,z1,c);L.hop(x1-.03,y,z0,x1,y+.03,z1,c);}
   for(const a of[x0+.02,x1-.06])for(const bb of[z0+.02,z1-.06])L.hop(a,0,bb,a+.04,.08,bb+.04,'#2a2c34');for(const a of[x0+.03,x1-.06])L.hop(a,.08,z0+.05,a+.03,y0,z0+.08,c);
   L.hop(x0-.02,.98,z0-.12,x1+.02,1.03,z0-.08,'#e2453a');for(const a of[x0,x1-.03])L.hop(a,y1-.03,z0-.1,a+.03,1.0,z0,c);
   [['#f2c23a',-.12,.1],['#4caf6a',.08,-.15],['#3f8fd0',.06,.18],['#e87aa0',-.1,-.2]].forEach(([k,dx,dz],i)=>L.hop(x+dx-.09,y0+.03,z+dz-.09,x+dx+.09,y0+.25+i*.05,z+dz+.09,k));L.b.push([[x0,0,z0-.12],[x1,1.03,z1]]);};
  gio(-1.5,2.05);
  // hanging aisle signs, ceiling panels
  L.hop(-2.3,2.15,4.6,-.7,2.42,4.66,'#ffffff');bien(L,-2.27,2.17,4.595,-.73,2.4,U(720,1290,600,150),1);for(const[x,z,r]of[[1.9,2.6,U(1340,1290,600,150)]]){L.hop(x-.6,2.4,z,x+.6,2.72,z+.04,'#ffffff');bien(L,x-.58,2.41,z-.005,x+.58,2.71,r,1);for(const a of[-.5,.5])L.hop(x+a-.01,2.72,z,x+a+.01,3.2,z+.02,'#8a98a4');}
  for(const x of[-1.5,1.5])for(const z of[.9,3.1])L.hop(x-.6,3.16,z,x+.6,3.2,z+.28,'#ffffff',6);
  // side shelf along the left wall (seen in 16:9 and turned shots)
  L.hop(-3,0,.2,-2.9,2.0,4.4,'#d8dee2');for(let r=0;r<4;r++){const y=.12+r*.48;L.hop(-2.95,y-.04,.2,-2.4,y,4.4,'#f4f6f6');L.hop(-2.41,y-.07,.2,-2.38,y+.01,4.4,'#ff8a2c');for(let i=0;i<18;i++){const z=.25+i*.23,h=.2+.08*((i+r)%3);L.hop(-2.88,y,z,-2.46,y+h,z+.19,SP[(i*7+r*3)%10]);}}L.b.push([[-3,0,.2],[-2.38,2.0,4.4]]);
  bienX(L,2.98,1.1,.9,2.08,1.6,U(0,1600,500,700),0);chauK(L,2.6,1.8,1.1);}};

// ---------------- SÂN TRƯỜNG ----------------
KHO.san_truong={matPha:[[[-7.6,0,9.2],[7.6,5.6,10.6]]],ten:'Sân trường',goi:['sân trường','sân trường học','giờ ra chơi','lễ chào cờ','trường cấp hai','trường cấp ba','trường cấp 2','trường cấp 3','trường tiểu học','trường trung học','giờ thể dục','cột cờ'],kenh:'khoi',buoi:['sang','chieu','dem'],
 ngoaiTroi:1,troi:1,dx:300,cam:{y:1.45,z:-1.6,hor:985},thu:['nam',.2,2.75,-.1],den:[0,3.2,4.2],sang:{dem:1.7},hat:{sang:['canh'],chieu:['canh']},
 quang:{dem:[[-3.1,3.1,4.6,1.0,'255,215,140',.5],[3.1,3.1,4.6,1.0,'255,215,140',.5]]},
 anh(g){nhan(g,0,0,1600,220,'#2f5fa8','TRƯỜNG THCS KHỐI XANH','#fff',96);o_(g,0,196,1600,24,'#ffd84a');nhan(g,0,240,1600,200,'#c8282a','HỌC TẬP TỐT · RÈN LUYỆN TỐT','#ffe08a',84);
  o_(g,0,460,300,200,'#d8282a');g.fillStyle='#ffd83a';g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?26:66;g.lineTo(150+Math.cos(a)*r,560+Math.sin(a)*r);}g.fill();
  o_(g,320,460,240,180,'#ffffff');g.strokeStyle='#e2453a';g.lineWidth=12;g.strokeRect(390,520,100,80);g.lineWidth=8;g.strokeRect(326,466,228,168);
  ['6A','6B','7A','7B','8A','8B','9A','9B'].forEach((s,i)=>nhan(g,580+(i%4)*200,460+(i/4|0)*100,190,90,'#2f6fb0',s,'#fff',60));},
 dung(L,b){const T=b==='dem';datNen(L,'#d9cfba',12,-1.6,16,3);
  // school building: two floors with open corridors, columns, red roof
  const z0=8,zb=9.2,X=7.6;L.hop(-X,0,zb,X,5.6,10.6,'#f4d27a',1);L.hop(-X-.1,0,z0,X+.1,.2,zb,'#cfc6b6',12);L.hop(-X-.1,2.7,z0,X+.1,2.95,zb,'#efe6d4');L.hop(-X-.2,5.6,z0-.1,X+.2,5.85,10.7,'#efe6d4');
  L.mai([-X-.3,5.85,z0-.3],[X+.3,5.85,z0-.3],[X,7.0,9.3],[-X,7.0,9.3],'#c8553a',10);L.mai([-X-.3,5.85,10.9],[X+.3,5.85,10.9],[X,7.0,9.3],[-X,7.0,9.3],'#c8553a',10);
  for(let k=0;k<=8;k++){const x=-7.4+k*1.85;L.hop(x-.16,.2,z0,x+.16,5.6,z0+.32,'#fbe8b8',1);}
  L.hop(-X,2.95,z0,X,3.12,z0+.1,'#ffffff');L.hop(-X,3.82,z0,X,3.94,z0+.1,'#ffffff');for(let x=-X;x<X;x+=.3)L.hop(x,3.12,z0+.03,x+.06,3.82,z0+.07,'#ffffff');
  L.hop(-3.05,3.0,z0-.04,3.05,3.86,z0-.01,'#c8282a');bien(L,-3.0,3.04,z0-.045,3.0,3.82,U(0,240,1600,200),1);
  let q=0;for(let s=0;s<2;s++)for(let k=0;k<8;k++){const xc=-6.475+k*1.85,y=s?2.95:.2,lit=T&&((k*5+s*3)%4>0);
   L.hop(xc-.72,y,zb-.04,xc-.14,y+2.0,zb,'#4f8a5a',3);L.hop(xc-.68,y+2.08,zb-.05,xc-.18,y+2.3,zb-.02,'#2f6fb0',0,{u:U(580+(q%4)*200,460+((q/4|0)%2)*100,190,90)});q++;
   L.hop(xc+.02,y+.85,zb-.04,xc+.74,y+1.95,zb,lit?'#ffd88a':'#8fc0dc',lit?6:0);L.hop(xc+.36,y+.85,zb-.06,xc+.40,y+1.95,zb-.03,'#ffffff');L.hop(xc+.02,y+1.38,zb-.06,xc+.74,y+1.42,zb-.03,'#ffffff');}
  L.hop(-2.3,5.85,z0-.25,2.3,6.75,z0-.1,'#2f5fa8');bien(L,-2.25,5.9,z0-.255,2.25,6.7,U(0,0,1600,220),1);
  for(let x=-X;x<X;x+=1.5)if(Math.abs(x+.75)>1.2)L.hop(x+.08,0,7.3,x+1.42,.55,7.8,'#4d9a4c');
  // flag pole on a stepped base
  const F=-2.0,FZ=5.1;L.hop(F-.7,0,FZ-.7,F+.7,.15,FZ+.7,'#cfc6b6',12,{b:1});L.hop(F-.45,.15,FZ-.45,F+.45,.3,FZ+.45,'#e8e0cc',12);L.hop(F-.035,.3,FZ-.035,F+.035,6.0,FZ+.035,'#e8ecf0');L.hop(F-.07,6.0,FZ-.07,F+.07,6.12,FZ+.07,'#f2c23a');
  L.hop(F+.035,5.05,FZ-.01,F+1.05,5.7,FZ+.01,'#d8282a',0,{u:U(0,460,300,200)});
  // flame trees in square stone planters
  const cay=(x,z,la,h)=>{L.hop(x-.75,0,z-.75,x+.75,.45,z+.75,'#c9b8a0',12,{b:1});L.hop(x-.62,.45,z-.62,x+.62,.48,z+.62,'#6a4a3c');cayTan(L,x,z,{h,r:1.5,la,y:.45,n:40});};cay(-4.1,6.0,'phuong',2.7);cay(4.3,6.2,'la',2.9);
  // bench, drum, hoop, bins, lamps
  L.hop(1.3,.38,4.55,2.6,.46,4.95,'#c98c50',3,{b:1});for(const x of[1.4,2.4])L.hop(x,0,4.6,x+.1,.38,4.9,'#8a98a4');L.hop(1.3,.46,4.9,2.6,.8,4.96,'#c98c50',3);
  L.hop(2.45,0,7.0,3.35,.08,7.5,'#7a4a2c',3);for(const x of[2.5,3.24])L.hop(x,.08,7.15,x+.06,.95,7.35,'#7a4a2c',3);L.tien(2.9,.95,7.25,[[.0,-.42],[.34,-.42],[.4,-.2],[.4,.2],[.34,.42],[0,.42]].map(([r,y])=>[r,y+.42]),'#c8282a',0,{n:16});for(const y of[1.08,1.66])L.hop(2.5,y,6.84,3.3,y+.06,7.66,'#f2c23a');
  L.hop(3.3,0,3.6,3.42,3.0,3.72,'#3f6fb0',0,{b:1});L.hop(3.05,2.75,3.55,3.3,2.85,3.75,'#3f6fb0');L.hop(2.98,2.55,3.1,3.02,3.35,4.2,'#ffffff',0);bienX(L,2.975,2.56,3.12,3.34,4.18,U(320,460,240,180),0);
  for(const[a,bb,c,d]of[[2.6,3.53,2.98,3.57],[2.6,3.87,2.98,3.91],[2.6,3.53,2.64,3.91]])L.hop(a,2.68,bb,c,2.71,d,'#ff7a1a');
  [['#3f8fd0',1.55],['#f2c23a',1.95]].forEach(([c,x])=>{L.hop(x,0,5.6,x+.34,.62,5.9,c,0,{b:1});L.hop(x-.02,.62,5.58,x+.36,.68,5.92,mix(c,'#20222e',.3));});
  for(const g_ of[-1,1]){const x=g_*3.1;L.hop(x-.06,0,4.55,x+.06,3.0,4.67,'#4a5466');L.hop(x-.2,3.0,4.45,x+.2,3.18,4.77,T?'#fff2c0':'#e8e2d0',T?6:0);}
  tuongRao(L,-12,-7.8,7.6,1.6,'#f0e2b8');tuongRao(L,7.8,12,7.6,1.6,'#f0e2b8');}};

// ---------------- HÀNH LANG BỆNH VIỆN ----------------
KHO.hanh_lang_bv={ten:'Hành lang bệnh viện',goi:['hành lang bệnh viện','sảnh bệnh viện','khoa cấp cứu','phòng mổ','trước phòng mổ','ngoài phòng mổ','phòng chờ khám','chờ khám bệnh','hành lang viện'],kenh:'khoi',buoi:['nhaSang','nha'],
 den:[0,2.85,2.4],sang:{nha:2.2,nhaSang:1.5},troi:1,loc:'dem',nui:0,cs:.25,cw:[0,2,4],thu:['nam',-.35,2.7,-.1],cam:{y:1.4},hat:['bui'],
 quang:[[0,2.48,4.75,.95,'255,60,50',.5],[1.95,2.2,4.85,.6,'90,255,150',.35]],
 anh(g){nhan(g,0,0,900,200,'#a01818','ĐANG PHẪU THUẬT','#fff',76);nhan(g,0,220,700,180,'#2f6fb0','PHÒNG MỔ','#fff',96);nhan(g,720,220,1100,200,'#2f6fb0','KHOA CẤP CỨU','#fff',110);
  nhan(g,0,420,500,180,'#ffffff','PHÒNG 101','#2f6fb0',72);nhan(g,520,420,500,180,'#ffffff','PHÒNG 102','#2f6fb0',72);
  o_(g,0,640,800,600,'#f4ecd8');nhan(g,0,640,800,130,'#e2453a','GIỮ TRẬT TỰ','#fff',76);[[40,800,330,200,'#fff'],[420,800,340,160,'#ffe8a0'],[40,1030,260,180,'#dff0ff'],[330,990,430,220,'#fff']].forEach(([x,y,w,h,c])=>{o_(g,x,y,w,h,c);for(let k=0;k<4;k++)o_(g,x+20,y+30+k*(h-50)/4,w-40-k*20,12,'#9aa4b4');});
  o_(g,820,640,400,400,'#ffffff');o_(g,970,680,100,320,'#2fae5a');o_(g,860,790,320,100,'#2fae5a');
  nhan(g,1240,640,300,200,'#ffd035','CẨN THẬN','#20222e',56);nhan(g,1240,840,300,200,'#ffd035','SÀN ƯỚT','#20222e',60);},
 dung(L,b){phongHop(L,{x:3,z:5,h:3.1,t:'#e6f3f1',s:'#dde5e6',sm:3,tr_:'#f4f8f8'});L.hop(-3,0,4.97,3,1.0,5,'#7cc3b6',1);for(const s of[-1,1])L.hop(s*3-.02,0,-1.4,s*3+.02,1.0,5,'#7cc3b6',1);
  L.hop(-1.75,2.65,4.93,1.75,3.0,5,'#2f6fb0');bien(L,-1.72,2.67,4.925,1.72,2.98,U(720,220,1100,200),1);
  // operating room double doors with the red lamp above
  L.hop(-.98,0,4.9,.98,2.38,4.97,'#c8d4d8');for(const s of[-1,1]){const a=s<0?-.92:.01,c=s<0?-.01:.92;L.hop(a,.02,4.85,c,2.3,4.9,'#9fd8e8',0,{b:1});L.hop(a+.22,1.3,4.84,c-.22,1.78,4.85,'#e8f8ff',6);L.hop(a+.04,.03,4.84,c-.04,.32,4.845,'#aab4bc');L.hop(s<0?c-.14:a+.08,1.0,4.83,s<0?c-.08:a+.14,1.25,4.84,'#5a6478');}
  L.hop(-.62,2.4,4.86,.62,2.6,4.95,'#6a1010');bien(L,-.6,2.41,4.855,.6,2.59,U(0,0,900,200),1);
  // waiting seats against the back wall, notice board above
  L.hop(-2.8,.18,4.45,-1.15,.24,4.6,'#5a6478');for(const x of[-2.7,-1.3])L.hop(x,0,4.5,x+.06,.2,4.6,'#5a6478');for(let i=0;i<3;i++){const x=-2.76+i*.55;L.hop(x,.38,4.38,x+.5,.45,4.86,'#3f7fc0');L.hop(x,.45,4.8,x+.5,.98,4.87,'#3f7fc0');L.hop(x+.22,.24,4.55,x+.28,.38,4.65,'#5a6478');}L.b.push([[-2.8,0,4.38],[-1.15,.98,4.95]]);
  L.hop(-2.7,1.3,4.96,-1.3,2.4,4.99,'#8a5a30',3);bien(L,-2.65,1.35,4.955,-1.35,2.35,U(0,640,800,600),0);
  // green cross light, gurney with IV pole
  L.hop(1.7,1.95,4.9,2.2,2.45,4.98,'#ffffff');bien(L,1.72,1.97,4.895,2.18,2.43,U(820,640,400,400),1);
  const gx=1.0,gz=4.0;L.hop(gx,.72,gz,gx+1.7,.82,gz+.62,'#aab4bc',0,{b:1});L.hop(gx+.02,.82,gz+.02,gx+1.68,.92,gz+.6,'#f4f6f8');L.hop(gx+1.3,.92,gz+.08,gx+1.62,1.02,gz+.54,'#ffffff');L.hop(gx+.1,.92,gz+.04,gx+.9,.95,gz+.58,'#7fb4d8');
  for(const a of[gx+.08,gx+1.56])for(const c of[gz+.06,gz+.5]){L.hop(a,.1,c,a+.05,.72,c+.05,'#8a98a4');L.hop(a-.02,0,c-.02,a+.08,.1,c+.08,'#2a2c34');}L.hop(gx,.9,gz-.02,gx+1.7,.94,gz+.02,'#8a98a4');
  L.hop(2.85,0,3.7,2.9,1.95,3.75,'#c8d0d8');L.hop(2.7,0,3.62,3.0,.04,3.83,'#8a98a4');L.hop(2.75,1.9,3.715,3.0,1.93,3.735,'#c8d0d8');L.hop(2.78,1.55,3.68,2.92,1.85,3.76,'#cfefff');
  // wet floor sign, floor guide stripe, ceiling lights, side doors
  L.hop(.95,0,2.1,1.25,.62,2.14,'#ffd035',0,{u:U(1240,640,300,400),b:1});L.hop(.95,0,2.3,1.25,.58,2.33,'#ffd035');L.hop(.95,.56,2.12,1.25,.62,2.32,'#ffd035');
  L.hop(-.07,0,-1.4,.07,.006,4.85,'#3fae6a');L.hop(-.4,0,4.5,.4,.006,4.85,'#3fae6a');
  for(const z of[.6,2.2,3.8])L.hop(-.55,3.06,z,.55,3.1,z+.4,'#ffffff',6);
  for(const[x,z0,k]of[[-2.97,1.0,0],[2.97,1.2,1]]){const s=x<0?1:-1,a=x+s*.02,c=x+s*.05;L.hop(x-.02,0,z0,x+.02,2.2,z0+1.0,'#c8d4d8');L.hop(Math.min(a,c),.02,z0+.06,Math.max(a,c),2.12,z0+.94,'#9fd8e8');bienX(L,x+s*.06,2.25,z0+.15,2.5,z0+.85,U(k*520,420,500,180),0);}
  chauK(L,-2.55,3.5,1.1);}};

// ---------------- SÂN THƯỢNG ----------------
KHO.san_thuong={ten:'Sân thượng',goi:['sân thượng','trên sân thượng','nóc nhà','trên nóc nhà','mái nhà','sân thượng chung cư','tầng thượng'],kenh:'khoi',buoi:['chieu','sang','dem'],
 ngoaiTroi:1,troi:1,nui:0,dx:900,cam:{y:1.45,z:-1.6,hor:985},thu:['nam',-.2,2.6,0],den:[0,2.6,3.6],sang:{dem:1.3},
 quang:{dem:[[-1.6,1.95,4.75,.55,'255,200,110',.55],[-.4,1.95,4.75,.55,'255,140,180',.5],[.8,1.95,4.75,.55,'150,220,255',.5],[2.0,1.95,4.75,.55,'255,220,120',.55]]},
 anh(g){nhan(g,0,0,1200,400,'#ff7a3a','SỐNG VUI MỖI NGÀY','#fff',104);o_(g,0,330,1200,70,'#ffd84a');
  o_(g,0,420,300,300,'#dfe4ea');g.strokeStyle='#8a98a4';g.lineWidth=10;for(const r of[40,80,120])g.strokeRect(150-r,570-r,r*2,r*2);g.beginPath();g.moveTo(40,570);g.lineTo(260,570);g.moveTo(150,460);g.lineTo(150,680);g.stroke();},
 dung(L,b){const T=b==='dem';L.hop(-4.2,-.1,-1.6,4.2,0,5.85,'#c9c2b4',3);
  // parapet with a steel rail on three sides
  L.hop(-4.2,0,5.6,4.2,.95,5.85,'#e8dcc8',1,{b:1});L.hop(-4.25,.95,5.55,4.25,1.02,5.9,'#b8ae9c');for(const s of[-1,1]){L.hop(s*4.2-.12,0,-1.6,s*4.2+.12,.95,5.85,'#e8dcc8',1);L.hop(s*4.2-.15,.95,-1.6,s*4.2+.15,1.02,5.9,'#b8ae9c');}
  for(let x=-4;x<=4.01;x+=1)L.hop(x-.025,1.02,5.7,x+.025,1.4,5.75,'#5a6478');L.hop(-4.2,1.38,5.69,4.2,1.43,5.76,'#5a6478');
  // city skyline across the street, plus a far haze plane
  L.hop(-60,-3.2,8,60,-3,80,'#8f9cb0');const R=sr(31),M=['#b8c4d0','#d8c8b0','#a8b8c8','#e4d4c0','#9fb0c4','#c8b8d0','#d0d8c0'];
  for(let i=-9;i<=9;i++){const x=i*2.4+(R()-.5)*.6,z=11+R()*9,w=1.7+R()*.9,h=1.2+R()*8.5,c=M[(R()*M.length)|0];L.hop(x-w/2,-3,z,x+w/2,h,z+2.2,c,1);L.hop(x-w/2-.08,h,z-.08,x+w/2+.08,h+.18,z+2.28,mix(c,'#ffffff',.3));
   for(let y=h-.9;y>-.4;y-=.9)for(let j=0;j<3;j++){const xx=x-w/2+w*(j+.5)/3,on=T&&R()<.45;L.hop(xx-.18,y,z-.03,xx+.18,y+.5,z,on?'#ffd88a':'#5a7090',on?6:0);}
   if(R()<.35){L.hop(x-.3,h+.18,z+.6,x+.3,h+.8,z+1.2,'#cfd6de');}else if(R()<.4)L.hop(x-.02,h+.18,z+1,x+.02,h+1.6,z+1.04,'#5a6478');}
  for(let i=-6;i<=6;i++){const x=i*5.5+(R()-.5)*2,z=36+R()*8,w=3+R()*2,h=6+R()*12;L.hop(x-w/2,-3,z,x+w/2,h,z+3,mix(M[(R()*M.length)|0],'#9aa8c0',.4),1);}
  L.hop(-6.5,4.6,10.4,-1.5,6.3,10.5,'#3a4256');bien(L,-6.4,4.7,10.38,-1.6,6.2,U(0,0,1200,400),T?1:0);for(const x of[-5.8,-2.2])L.hop(x-.05,-3,10.5,x+.05,4.6,10.6,'#3a4256');
  // stair hut with its door
  L.hop(-4.05,0,2.6,-2.4,2.5,5.55,'#e8dcc8',1,{b:1});L.hop(-4.15,2.5,2.5,-2.3,2.65,5.65,'#b8ae9c');L.hop(-2.42,0,3.4,-2.37,2.05,4.3,'#5a7a9a');L.hop(-2.43,2.08,3.3,-2.37,2.14,4.4,'#b8ae9c');L.hop(-2.36,1.0,3.55,-2.33,1.12,3.62,'#e8c25a');
  // water tank on a stand
  const wx=2.7,wz=4.55;for(const a of[-.42,.36])for(const c of[-.42,.36])L.hop(wx+a,0,wz+c,wx+a+.06,.8,wz+c+.06,'#5a6478');L.hop(wx-.5,.8,wz-.5,wx+.5,.86,wz+.5,'#5a6478',0,{b:1});
  L.tien(wx,.86,wz,[[.46,0],[.48,.05],[.48,1.05],[.32,1.18],[.12,1.22],[0,1.22]],'#dfe5ea',0,{n:16});L.ong([wx-.3,.6,wz-.3],[wx-.3,.05,wz-.6],.03,.03,'#8a98a4',0,8);
  // clothesline between two posts
  for(const x of[-2.05,.55])L.hop(x-.03,0,4.75,x+.03,1.9,4.81,'#8a98a4');L.ong([-2.05,1.82,4.78],[.55,1.82,4.78],.008,.008,'#e8e2d6',0,4);
  [['#f5f2e6',-1.6],['#e2453a',-1.05],['#7fb4d8',-.5],['#f2c23a',.1]].forEach(([c,x],i)=>{L.vai(x-.18,x+.18,1.22+(i%2)*.12,1.78,4.78,.01,1.2,c);L.hop(x-.26,1.62,4.77,x+.26,1.8,4.79,c);});
  // styrofoam vegetable boxes, pots, plastic chairs, AC unit
  for(let i=0;i<3;i++){const x=.85+i*.45;L.hop(x,0,5.05,x+.4,.32,5.5,'#f6f8f8',0,{b:i===0?1:0});for(let k=0;k<3;k++)L.hop(x+.05+k*.11,.32,5.15+(k%2)*.12,x+.15+k*.11,.42+.06*((i+k)%2),5.27+(k%2)*.12,['#4caf6a','#6fc04a','#2f8a4a'][k]);}L.b.push([[.85,0,5.05],[2.15,.45,5.5]]);
  chauK(L,3.6,5.1,1.4);chauK(L,-1.95,5.2,1.0,'dao');
  for(const[x,z]of[[2.2,2.6],[3.0,2.9]]){L.hop(x-.22,.42,z-.22,x+.22,.47,z+.22,'#e2453a');L.hop(x-.22,.47,z+.18,x+.22,.9,z+.23,'#e2453a');for(const a of[-.2,.17])for(const c of[-.2,.17])L.hop(x+a,0,z+c,x+a+.03,.42,z+c+.03,'#c8383a');}L.b.push([[1.98,0,2.38],[3.22,.9,3.13]]);
  L.hop(3.55,0,.6,4.05,.75,1.6,'#e8ecf0',0,{b:1});bienX(L,3.545,.08,.7,.7,1.5,U(0,420,300,300),0);
  // string lights along the rail (glow at night)
  for(let i=0;i<14;i++){const x=-2.6+i*.4,y=1.95+.06*Math.cos(i*1.6);L.hop(x-.04,y-.05,4.72,x+.04,y+.05,4.8,['#ffd06a','#ff8ab0','#8ad8ff','#ffe07a'][i%4],T?6:0);}L.ong([-2.8,2.02,4.76],[2.8,2.02,4.76],.006,.006,'#3a3040',0,4);}};

// ---------------- QUÁN VỈA HÈ ----------------
KHO.quan_via_he={ten:'Quán vỉa hè',goi:['quán vỉa hè','quán cóc','quán trà đá','trà đá vỉa hè','quán ven đường','quán bún','quán bún chả','hàng bún','ăn vỉa hè','quán ốc','ghế nhựa'],kenh:'khoi',buoi:['chieu','sang','dem'],
 ngoaiTroi:1,troi:1,dx:1200,cam:{y:1.45,z:-1.6,hor:985},thu:['nam',-.1,2.6,0],den:[0,2.3,3.6],sang:{dem:1.8},hat:['bui'],
 quang:{dem:[[-1.2,2.0,4.3,.6,'255,200,110',.55],[0,2.0,4.3,.6,'255,200,110',.55],[1.2,2.0,4.3,.6,'255,200,110',.55],[-4.0,3.35,4.65,1.0,'255,225,150',.5]]},
 anh(g){nhan(g,0,0,1600,300,'#c8282a','BÚN CHẢ · PHỞ · TRÀ ĐÁ','#ffe08a',100);o_(g,0,262,1600,38,'#ffd84a');nhan(g,0,320,1000,200,'#2f6fb0','TẠP HÓA CÔ BA','#fff',96);nhan(g,0,540,1000,200,'#2f8a4a','SỬA XE · VÁ XE','#fff',92);
  o_(g,1040,320,600,520,'#fffdf4');nhan(g,1040,320,600,110,'#3a3048','THỰC ĐƠN','#ffe08a',68);[['Bún chả','35k'],['Phở bò','40k'],['Nem rán','10k'],['Trà đá','3k']].forEach(([a,c],i)=>{g.textAlign='left';cu(g,a,1080,490+i*90,52,'#3a3048');g.textAlign='right';cu(g,c,1600,490+i*90,52,'#c8282a');g.textAlign='center';});},
 dung(L,b){const T=b==='dem';L.hop(-12,-.1,-1.6,12,0,6.2,'#cfc6b8',.3);L.hop(-12,0,-1.6,12,.04,-1.3,'#9a948a');
  // row of narrow tube houses
  const nha_=(x0,x1,h,c,ch)=>{L.hop(x0,0,6,x1,h,8.5,c,1);L.hop(x0+.15,0,5.97,x1-.15,2.55,6,T?'#ffcf78':'#3a3040',T?6:0);L.hop(x0+.1,2.45,5.9,x1-.1,2.6,6,'#9aa4b0');for(let i=0;i<6;i++)L.hop(x0+.1,2.6+i*.04,5.93,x1-.1,2.62+i*.04,5.98,'#c8ced6');
   if(ch)bien(L,x0+.1,2.72,5.95,x1-.1,3.35,ch,1);L.hop(x0,2.68,5.97,x1,2.72,6,'#5a5060');
   L.hop(x0,3.45,5.3,x1,3.6,6,'#e8e0d0');L.hop(x0,3.6,5.3,x1,3.66,5.36,'#5a6478');L.hop(x0,4.55,5.3,x1,4.6,5.36,'#5a6478');for(let x=x0+.1;x<x1;x+=.22)L.hop(x,3.66,5.31,x+.04,4.55,5.35,'#5a6478');
   const m=(x0+x1)/2,lit=T&&x0<1;L.hop(m-.75,3.6,5.95,m+.75,5.6,6,lit?'#ffd88a':'#5a7a9a',lit?6:3);L.hop(m-.03,3.6,5.93,m+.03,5.6,5.95,c);
   for(const a of[x0+.25,x1-.55])L.hop(a,3.6,5.4,a+.3,3.88,5.7,'#a8643a');for(const a of[x0+.3,x1-.5])L.hop(a-.05,3.88,5.45,a+.25,4.15,5.65,'#4caf6a');
   for(let y=6.4;y<h-.5;y+=1.6){L.hop(m-.6,y,5.95,m+.6,y+1.0,6,T&&(y*7|0)%3?'#ffd88a':'#8fc0dc',T?6:0);L.hop(m-.68,y-.08,5.9,m+.68,y,6,'#e8e0d0');}L.hop(x0-.05,h,5.95,x1+.05,h+.15,8.6,mix(c,'#ffffff',.35));};
  nha_(-7.6,-4.6,8.2,'#cfe0e8');nha_(-4.6,-1.6,7.4,'#f0d49a',U(0,320,1000,200));nha_(-1.6,1.6,8.8,'#f4c8b0',U(0,0,1600,300));nha_(1.6,4.6,7.0,'#cfe8c8',U(0,540,1000,200));nha_(4.6,7.6,9.4,'#e8d0e8');
  // striped awning over the eatery, bulbs under its edge
  for(let i=0;i<8;i++){const x=-1.6+i*.4;L.mat([[x,2.25,4.4],[x+.4,2.25,4.4],[x+.4,2.66,5.95],[x,2.66,5.95]],i%2?'#ffffff':'#e2453a');}L.hop(-1.62,2.08,4.36,1.62,2.25,4.42,'#e2453a');for(const x of[-1.56,1.5])L.hop(x,0,4.42,x+.06,2.1,4.48,'#8a98a4');
  for(let i=0;i<7;i++){const x=-1.35+i*.45;L.hop(x-.035,1.92,4.38,x+.035,2.0,4.44,'#ffe7a0',T?6:0);}
  L.hop(-.36,1.26,5.9,.46,2.04,5.95,'#8a5a30',3);bien(L,-.32,1.3,5.895,.42,2.0,U(1040,320,600,520),0);
  // cooking station: steel table, broth pot, bowls; glass cart
  L.hop(-1.45,0,4.95,-.35,.78,5.6,'#aab4bc',0,{b:1});L.tien(-1.05,.78,5.25,[[.27,0],[.3,.06],[.3,.42],[.32,.44],[.0,.44]],'#c8ced6',0,{n:16});L.tien(-1.05,1.22,5.25,[[.08,0],[.06,.06],[0,.08]],'#3a3040',0,{n:8});for(let i=0;i<4;i++)L.hop(-.65,.78+i*.06,5.15,-.42,.83+i*.06,5.38,'#fbf6ec');
  L.hop(.6,0,4.75,1.55,.8,5.35,'#3f8fd0',0,{b:1});L.hop(.62,.8,4.78,1.53,1.32,5.32,'#dff4ff');for(let i=0;i<4;i++)L.hop(.7+i*.2,.82,4.9,.85+i*.2,.92,5.2,'#e8b46a');L.hop(.6,1.32,4.75,1.55,1.36,5.35,'#2f6fb0');for(const x of[.62,1.45])L.hop(x,0,4.7,x+.08,.08,4.78,'#2a2c34');
  // low plastic tables with tiny stools
  const ban_=(x,z,c)=>{L.hop(x-.32,.42,z-.32,x+.32,.46,z+.32,c,0,{b:1});for(const a of[-.28,.24])for(const d of[-.28,.24])L.hop(x+a,0,z+d,x+a+.04,.42,z+d+.04,mix(c,'#20222e',.25));
   for(const[a,d]of[[-.55,0],[.55,0],[0,-.55],[0,.55]]){L.hop(x+a-.14,.22,z+d-.14,x+a+.14,.27,z+d+.14,'#e2453a');for(const e of[-.13,.1])for(const f of[-.13,.1])L.hop(x+a+e,0,z+d+f,x+a+e+.03,.22,z+d+f+.03,'#c8383a');}
   bat(L,x-.12,.46,z-.08,1.1,'#e8c890');bat(L,x+.14,.46,z+.1,1.1,'#d8604a');for(const[a,d]of[[.16,-.16],[-.16,.16]])L.hop(x+a-.035,.46,z+d-.035,x+a+.035,.56,z+d+.035,'#d89a3a');L.hop(x-.02,.46,z+.18,x+.04,.62,z+.24,'#8a5a30');};
  ban_(-2.05,3.5,'#3f7fc0');ban_(2.15,3.3,'#3f7fc0');
  // drink crates, utility pole with tangled wires and a street lamp, tree, parked motorbike
  for(let i=0;i<3;i++)L.hop(2.75,i*.3,4.95,3.35,.28+i*.3,5.4,i%2?'#e2453a':'#2f6fb0',0,{b:i?0:1});for(let k=0;k<4;k++)L.hop(2.8+k*.14,.9,5.05,2.88+k*.14,1.05,5.13,'#4a8a4a');
  const px=-4.65,pz=4.7;L.hop(px-.08,0,pz-.08,px+.08,5.6,pz+.08,'#9a948a',0,{b:1});L.hop(px,3.35,pz-.04,px+.65,3.42,pz+.04,'#5a6478');L.hop(px+.45,3.25,pz-.12,px+.8,3.38,pz+.12,T?'#fff2c0':'#e8e2d0',T?6:0);
  for(const[a,c]of[[[px,5.3,pz],[-7.6,5.5,6.0]],[[px,5.1,pz],[7.6,5.8,6.0]],[[px,5.4,pz],[1.0,4.9,6.0]],[[px,4.9,pz],[-4.0,4.7,6.0]],[[px,5.0,pz],[9,5.2,3]]])L.ong(a,c,.012,.012,'#2a2632',0,4);
  cayTan(L,4.0,4.8,{h:2.6,r:1.2,n:40});L.hop(3.6,0,4.4,4.4,.12,5.2,'#b8ae9c',12);xeMay(L,-3.5,3.4,'#3f6fb0',.95,1);}};

// ---------------- BÃI BIỂN LÀNG CHÀI ----------------
// A bright seaside fishing village. The camera looks out to sea (+z): sand up to z≈6.8, the surf line, open sea to a painted
// horizon; a wooden pier runs out on the right, boats on the sand and in the water, palms, drying nets, a stilt hut on the left.
// sang = bright morning with a low sunrise glow, chieu = sunset (sun on the horizon, golden path), dem = moonlit.
const BIEN_NUOC={sang:'#2fb2cc',chieu:'#3c86a6',dem:'#173e62'};
// blocky palm: a leaning trunk of stacked boxes, fronds as stepped tiles drooping outward, three coconuts
const duaK=(L,x,z,h,lx,lz,s)=>{const R=sr(s);let cx=x,cz=z;const n=8;for(let i=0;i<n;i++){const y0=h*i/n,y1=h*(i+1)/n,w=.16-.01*i;cx+=lx*(i/n)*.5;cz+=lz*(i/n)*.5;L.hop(cx-w,y0,cz-w,cx+w,y1+.02,cz+w,i%2?'#a27c54':'#8c6844',3,{b:i?0:1});if(i%2)L.hop(cx-w-.02,y1-.05,cz-w-.02,cx+w+.02,y1,cz+w+.02,'#7a5a3a',3);}
 for(const[a,b]of[[-.1,-.06],[.09,-.08],[0,.1]])L.hop(cx+a-.08,h-.22,cz+b-.08,cx+a+.08,h-.06,cz+b+.08,'#6a4a28');
 const G=['#2f8a44','#4aa84c','#6cc058','#24703c'];for(let k=0;k<9;k++){const a=k/9*6.283+R()*.5,ca=Math.cos(a),sa=Math.sin(a),m=4+(R()<.5?1:0);
  for(let j=0;j<m;j++){const d=(j+.7)*.27,y=h+.12+.2*j-.085*j*j,px=cx+ca*d,pz=cz+sa*d,e=.15-.012*j;L.hop(px-e,y-.03,pz-e,px+e,y+.03,pz+e,G[(k+j)%4]);}}
 L.hop(cx-.2,h-.02,cz-.2,cx+.2,h+.16,cz+.2,'#3f9a48');};
// wooden fishing boat built along x (bow at x0 when d=-1, at x1 when d=1): stepped hull, painted stripe and bow eyes, small deck cabin
const tauGo=(L,x0,x1,z,y,w,d,o={})=>{const c=o.c||'#2f6fb0',s=o.s||'#d8402e',H=[[.18,'#6a4a32'],[.34,c],[.5,c],[.6,s]];let yb=y;
 H.forEach(([yt,k],i)=>{const sh=(3-i)*.14,a=x0+(d<0?sh*1.6:sh*.6),b=x1-(d<0?sh*.6:sh*1.6),ww=w*(.72+.09*i);L.hop(a,yb,z-ww/2,b,y+yt,z+ww/2,k,3,{b:i?0:1});yb=y+yt;});
 const bx=d<0?x0:x1;for(let i=0;i<3;i++)L.hop(bx-d*(.1+i*.12)-.07,y+.6+i*.08,z-w*.3,bx-d*(.1+i*.12)+.07,y+.68+i*.08,z+w*.3,i===2?s:c,3);
 for(const g of[-1,1]){const fz=z+g*(w*.4+.005);L.hop(bx-d*.55-.07,y+.38,fz-.01,bx-d*.55+.07,y+.5,fz+.01,'#ffffff');L.hop(bx-d*.55-.03,y+.41,fz-.015,bx-d*.55+.03,y+.47,fz+.015,'#1a1420');}
 L.hop(Math.min(x0,x1)+.3,y+.55,z-w*.33,Math.max(x0,x1)-.3,y+.58,z+w*.33,'#c9a070',3);
 if(o.cabin){const m=(x0+x1)/2+d*.2;L.hop(m-.4,y+.58,z-w*.3,m+.4,y+1.08,z+w*.3,'#e8e0cc',3);L.hop(m-.48,y+1.08,z-w*.38,m+.48,y+1.16,z+w*.38,s,3);L.hop(m-.2,y+.75,z-w*.305,m+.05,y+.95,z-w*.3,'#8fd0f0');}
 if(o.cot){const m=(x0+x1)/2-d*.55;L.hop(m-.04,y+.58,z-.04,m+.04,y+2.4,z+.04,'#7a5a3a',3);L.mat([[m,y+.9,z],[m+d*1.2,y+.9,z],[m,y+2.3,z],[m,y+2.3,z]],o.buom||'#f4ead0');}};
// round basket boat (thúng chai) lying on the sand, and a pile of fishing net with orange floats
const thung=(L,x,z,r=.6)=>{L.tien(x,0,z,[[r*.8,0],[r,.24],[r*1.02,.3],[r*.96,.3],[r*.15,.06]],'#6f5a3c',4,{n:10});L.hop(x-.04,.3,z-r,x+.04,.36,z+r,'#8a6a44',3);};
const luoiDong=(L,x,z)=>{const R=sr(((x*31+z*7)|0)+5);for(let i=0;i<7;i++){const a=R()*6.283,q=R()*.35,w=.2+R()*.18;L.hop(x+Math.cos(a)*q-w,0,z+Math.sin(a)*q*.7-w*.8,x+Math.cos(a)*q+w,.12+R()*.22,z+Math.sin(a)*q*.7+w*.8,['#3e6a52','#4f7e5e','#36584a'][i%3],0,{b:i?0:1});}for(let i=0;i<6;i++){const a=R()*6.283,q=R()*.45;L.hop(x+Math.cos(a)*q-.05,.18+R()*.15,z+Math.sin(a)*q*.7-.05,x+Math.cos(a)*q+.05,.28+R()*.15,z+Math.sin(a)*q*.7+.05,'#ff8a2c');}};
RL.dua=['#2f8a44','#4aa84c','#6cc058','#24703c'];
KHO.bai_bien={ten:'Bãi biển làng chài',goi:['bãi biển','bờ biển','biển','làng chài','xóm chài','cầu tàu','bến cá','bến tàu','bến thuyền','cảng cá','ngoài khơi','bãi cát','ven biển','làng biển','bờ cát','ngoài biển','trên biển','bãi biển làng chài'],kenh:'khoi',buoi:['sang','chieu','dem'],
 ngoaiTroi:1,troi:1,nui:0,dx:300,cam:{y:1.45,z:-1.6,hor:985},thu:['nam',0,2.6,0],den:[0,3.2,3.6],sang:{dem:1.6},hat:{sang:['tia'],chieu:['tia']},
 quang:{dem:[[3.1,1.05,9.9,.9,'255,200,120',.55],[-3.6,1.0,4.6,.8,'255,190,110',.45],[-5.4,2.0,7.0,1.1,'255,200,120',.4]]},
 anh(g){nhan(g,0,0,1000,260,'#8a5a34','BẾN CÁ LÀNG CHÀI','#fff3d0',92);o_(g,0,250,1000,14,'#f2c23a');},
 // sky, sun or moon, blocky clouds and the far sea up to the horizon; the 3D sea covers the near part
 nen(g,cam,t,S){const b=S.b,h=cam.hor+(cam.pitch||0)*cam.f,k=cam.f/1330,az=a=>W/2+Math.tan(Math.max(-1.3,Math.min(1.3,a-(cam.yaw||0))))*cam.f,Bk=(typeof BUOI_K==='object'&&BUOI_K[b])||{},fg=((Bk.mauSuong||BUOI[b].mauSuong)||[.82,.88,.94]).map(v=>v*255|0);
  const P={sang:[['#3a8ce2',0],['#86c6f2',.6],['#ffe6c0',.92],['#ffd3a4',1]],chieu:[['#34449e',0],['#b86a9e',.42],['#ff945a',.8],['#ffc870',1]],dem:[['#070d30',0],['#16245e',.7],['#2c3c84',1]]}[b]||[['#3a8ce2',0],['#d8f0ff',1]];
  const G=g.createLinearGradient(0,Math.min(0,h-1500*k),0,h);P.forEach(([c,s])=>G.addColorStop(s,c));g.fillStyle=G;g.fillRect(0,0,W,H);
  if(b==='dem'){const R=sr(4);g.fillStyle='#fff';for(let i=0;i<120;i++){const s=2+R()*4;g.globalAlpha=.4+.6*R();g.fillRect(R()*W,R()*(h-80),s,s);}g.globalAlpha=1;}
  const sx=az(b==='sang'?-.2:b==='chieu'?.12:.3),sy=b==='sang'?h-520*k:b==='chieu'?h-60*k:h-800*k,r=(b==='chieu'?125:b==='sang'?78:64)*k;
  for(let i=5;i>0;i--){const q=r*(1+i*.6);g.fillStyle=b==='dem'?'rgba(200,215,255,.05)':b==='chieu'?'rgba(255,160,70,.12)':'rgba(255,226,140,.11)';g.fillRect(sx-q,sy-q,2*q,2*q);}
  g.fillStyle=b==='dem'?'#fdf6d8':b==='chieu'?'#ffc23a':'#ffe27a';g.fillRect(sx-r,sy-r,2*r,2*r);if(b!=='dem'){g.fillStyle=b==='chieu'?'#ffe08a':'#fff6c8';g.fillRect(sx-r*.62,sy-r*.62,r*1.24,r*1.24);}if(b==='dem'){g.fillStyle='rgba(214,206,170,.7)';g.fillRect(sx-r*.4,sy-r*.55,r*.5,r*.4);g.fillRect(sx+r*.3,sy+r*.25,r*.4,r*.32);}
  const may=b==='dem'?['#3c4a8a','#2a3470']:b==='chieu'?['#ffe0d0','#d88aa0']:['#ffffff','#cfe2f6'],px=d=>-cam.x*cam.f/d-(cam.yaw||0)*cam.f;
  for(let i=0;i<6;i++){const R=sr(i+41),s=(.6+R()*.7)*k,w=(170+R()*200)*s,x=((R()*1.6*W+t*(8+10*R())+px(240))%(W*1.6)+W*1.6)%(W*1.6)-W*.3,y=h-260*k-R()*760*k;
   for(const[dx,dy,ww,hh]of[[0,0,1,.3],[.2,-.22,.46,.26],[.56,-.13,.28,.2]]){const X=x+dx*w,Y=y+dy*w,Ww=ww*w,Hh=hh*w;g.fillStyle=may[1];g.fillRect(X,Y+Hh*.72,Ww,Hh*.28);g.fillStyle=may[0];g.fillRect(X,Y,Ww,Hh*.74);}}
  // far sea: the horizon colour fades into the haze where the 3D sea ends
  const sea={sang:'#8cc4dc',chieu:'#d09a8a',dem:'#24346a'}[b]||'#8cc4dc',Gs=g.createLinearGradient(0,h,0,h+70*k);Gs.addColorStop(0,sea);Gs.addColorStop(1,`rgb(${fg})`);g.fillStyle=Gs;g.fillRect(0,h,W,H-h);
  g.fillStyle='rgba(255,255,255,.28)';g.fillRect(0,h-1,W,2);
  if(sx>-300&&sx<W+300){g.fillStyle=b==='dem'?'rgba(235,240,255,.75)':b==='chieu'?'rgba(255,214,120,.95)':'rgba(255,250,228,.85)';const R=sr(3);for(let i=0;i<30;i++){const u=R(),yy=h+3+u*50*k,sp=1+u*2.2,w=(12+R()*34)*k*sp,x=sx+(R()-.5)*r*2.2*sp+Math.sin(t*2.2+i)*5*k;g.fillRect(x-w/2,yy,w,Math.max(2,3*k*sp*.6));}}},
 dung(L,b){const T=b==='dem';
  // sand in brick-sized tiles, a wet step, surf foam, the sea out to where the painted horizon takes over
  datNen(L,'#f0d9a2',16,-2,6.8,13);L.hop(-16,-.12,6.8,16,-.03,7.6,'#d8bd84',13);L.hop(-16,-.2,7.6,16,-.08,8.2,'#c8ac76',13);
  L.mat([[-300,-.06,7.2],[300,-.06,7.2],[300,-.06,400],[-300,-.06,400]],BIEN_NUOC[b]||BIEN_NUOC.sang,9);
  {const R=sr(12);for(let x=-14;x<14;){const w=.5+R()*1.4,z=7.15+R()*.35;L.hop(x,-.07,z,x+w,-.035,z+.14+R()*.1,'#ffffff');x+=w+.2+R()*.7;}for(let i=0;i<10;i++){const x=-9+R()*18,z=9+R()*10,w=.4+R()*.9;L.hop(x,-.065,z,x+w,-.05,z+.08,'#e8f8ff');}}
  // shells and small stones on the sand
  {const R=sr(7);for(let i=0;i<22;i++){const x=-6+R()*12,z=-.5+R()*6.6;if(Math.abs(x)<1.6&&z<4.6)continue;const s=.03+R()*.04;L.hop(x-s,0,z-s,x+s,s*1.2,z+s,['#fff4e4','#f4c8b0','#e0d4c0','#c8b8a0'][i%4]);}}
  // wooden pier on posts running out to sea (right), with a sign arch at its foot and a lamp at the end
  const p0=2.65,p1=3.65,zA=3.3,zB=15;for(let z=zA;z<zB;z+=.26)L.hop(p0,.38,z,p1,.45,z+.22,(Math.round(z*4)%3)?'#b98450':'#a8743f',3);
  for(const x of[p0-.04,p1-.06])L.hop(x,.28,zA,x+.1,.38,zB,'#7a5236',3);for(let z=zA+.2;z<zB;z+=1.45)for(const x of[p0-.02,p1-.12])L.hop(x,-.9,z,x+.14,.62,z+.14,'#6a4a30',3,{b:1});
  for(let z=zA+.2;z<zB;z+=1.45)L.hop(p1-.05,.62,z,p1+.02,.68,z+1.45,'#8a6240',3);L.hop(p0-.1,.0,zA-.5,p1+.1,.2,zA,'#a8743f',3);
  for(const x of[p0-.05,p1-.05])L.hop(x,0,zA-.15,x+.1,2.2,zA-.05,'#7a5236',3,{b:1});L.hop(p0-.15,1.78,zA-.17,p1+.15,2.22,zA-.11,'#8a5a34',3);bien(L,p0-.1,1.8,zA-.175,p1+.1,2.2,U(0,0,1000,260),0);
  L.hop(p1-.12,.62,zB-.3,p1,1.2,zB-.18,'#4a4050');L.hop(p1-.2,1.2,zB-.36,p1+.08,1.4,zB-.12,T?'#ffe2a0':'#e8e0c8',T?6:0);
  for(const z of[6.4,11.3])L.tien(p1+.12,.35,z,[[.13,0],[.13,.06],[.09,.06],[.09,0]],'#ff6a3a',0,{n:8});
  // boats: one pulled up on the sand, one moored at the pier, one with a cabin further out, a sailboat far away
  tauGo(L,-5.6,-2.7,4.2,0,1.0,-1,{c:'#2f6fb0',s:'#d8402e'});tauGo(L,4.2,7.2,9.6,-.35,1.1,1,{c:'#2f9a6a',s:'#f2c23a',cabin:1});tauGo(L,-6.5,-3.6,14.5,-.35,1.1,-1,{c:'#d8402e',s:'#2f6fb0',cot:1,buom:'#f6e7c8'});tauGo(L,8,10,34,-.3,.8,-1,{c:'#e8e0cc',s:'#d8402e',cot:1,buom:'#fff4dc'});
  thung(L,-2.35,5.75,.58);thung(L,1.7,6.1,.52);thung(L,-1.1,6.3,.5);
  // nets drying on a pole rack, a heap of net, a fish basket
  {const x0=-4.9,x1=-2.9,z=5.6,y0=.25,y1=1.55;for(const x of[x0,x1])L.hop(x-.05,0,z-.05,x+.05,1.75,z+.05,'#7a5a3a',3,{b:1});L.hop(x0,1.6,z-.03,x1,1.66,z+.03,'#7a5a3a',3);
   for(let y=y0;y<=y1;y+=.13)L.hop(x0+.05,y,z-.012,x1-.05,y+.018,z+.012,'#3a6452');for(let x=x0+.1;x<x1-.05;x+=.13)L.hop(x,y0,z-.012,x+.018,y1,z+.012,'#3a6452');for(let x=x0+.2;x<x1-.1;x+=.32)L.hop(x-.05,y1-.04,z-.04,x+.05,y1+.05,z+.04,'#ff8a2c');}
  luoiDong(L,2.2,5.2);L.tien(-1.9,0,4.9,[[.2,0],[.26,.22],[.24,.24],[.0,.04]],'#c9a45a',4,{n:8});for(let i=0;i<5;i++)L.hop(-1.98+i*.04,.2,4.84,-1.9+i*.04,.26,4.96,i%2?'#9fb8c8':'#c8d8e0');
  // palms lean over the beach from both sides
  duaK(L,-4.1,1.6,4.2,.9,.25,3);duaK(L,-5.9,4.4,4.8,.7,-.1,5);duaK(L,4.6,1.2,4.0,-.9,.3,7);duaK(L,6.4,4.6,4.9,-.6,.1,9);duaK(L,-7.4,7.6,3.9,.4,-.2,11);
  // a stilt hut of the village on the left, thatched roof, a lamp under the eaves
  {const x0=-7.6,x1=-4.9,z0=6.6,z1=8.6,y=.7;for(const x of[x0+.1,x1-.2])for(const z of[z0+.1,z1-.2])L.hop(x,-.2,z,x+.12,y,z+.12,'#6a4a30',3);L.hop(x0,y,z0,x1,y+.1,z1,'#a8743f',3);L.hop(x0+.1,y+.1,z0+.1,x1-.1,y+1.5,z1-.1,'#c9a070',3);
   L.hop(x0+.9,y+.1,z0+.08,x0+1.6,y+1.2,z0+.1,'#5a3a28');L.hop(x1-1.0,y+.6,z0+.08,x1-.4,y+1.1,z0+.1,T?'#ffd88a':'#8fc0dc',T?6:0);
   L.mai([x0-.3,y+1.5,z0-.4],[x1+.3,y+1.5,z0-.4],[x1+.3,y+2.4,(z0+z1)/2],[x0-.3,y+2.4,(z0+z1)/2],'#c9a45a',11);L.mai([x1+.3,y+1.5,z1+.4],[x0-.3,y+1.5,z1+.4],[x0-.3,y+2.4,(z0+z1)/2],[x1+.3,y+2.4,(z0+z1)/2],'#c9a45a',11);}}};

// ---------------- VƯỜN CÂY ĂN TRÁI ----------------
KHO.vuon_cay={ten:'Vườn cây ăn trái',goi:['vườn cây','vườn cây ăn trái','trong vườn','khu vườn','vườn nhà','vườn trái cây','vườn sầu riêng','vườn xoài','vườn quả'],kenh:'khoi',buoi:['sang','chieu','dem'],
 ngoaiTroi:1,troi:1,dx:240,cam:{y:1.42,z:-1.4,hor:970},thu:['nam',0,2.7,0],den:[0,3.2,3.8],sang:{dem:1.6},hat:{sang:['canh'],chieu:['canh'],dem:['dom']},
 quang:{dem:[[0,2.1,6.4,1.1,'255,215,130',.5]]},
 dung(L,b){const T=b==='dem';
  // lush blocky grass lawn with central stepping-stone garden path
  datNen(L,'#5aa84c',14,-2,16,13);
  for(let z=-.4;z<7.5;z+=.75)L.hop(-.78,.005,z,.78,.045,z+.52,'#d8ccb4',12);
  // wooden garden fences along left & right edges
  for(const sx of[-1,1]){const fx=sx*4.8;for(let z=.5;z<10.5;z+=1.2)L.hop(fx-.08,0,z-.08,fx+.08,1.15,z+.08,'#8a5a36',3);
   L.hop(fx-.04,.42,.5,fx+.04,.52,10.5,'#a87446',3);L.hop(fx-.04,.86,.5,fx+.04,.96,10.5,'#a87446',3);}
  // blocky fruit trees framing the orchard (middle stays open for characters & script trees)
  const cBlock=(x,z,h,fCol)=>{L.hop(x-.2,0,z-.2,x+.2,h,z+.2,'#6f4a32',3,{b:1});
   const G=['#2f7a44','#3f964e','#58b25a'];
   [[0,h+.55,0,1.05,.52,.95,1],[-.68,h+.32,-.1,.62,.42,.58,0],[.70,h+.36,-.08,.60,.40,.56,2],[0,h+.98,0,.72,.38,.66,2]].forEach(([dx,dy,dz,rx,ry,rz,gi])=>L.hop(x+dx-rx,dy-ry,z+dz-rz,x+dx+rx,dy+ry,z+dz+rz,G[gi],1));
   for(const[dx,dy,dz]of[[-.55,h+.12,-.55],[.12,h+.08,-.68],[.62,h+.18,-.48],[-.25,h+.45,-.72]])L.hop(x+dx-.11,dy-.11,z+dz-.11,x+dx+.11,dy+.11,z+dz+.11,fCol,1);};
  cBlock(-3.2,5.6,2.1,'#f5b82e');cBlock(3.3,5.8,2.2,'#9ab842');cBlock(-4.0,9.2,2.4,'#f58a24');cBlock(3.9,9.4,2.3,'#e23e36');
  // small wooden garden bench & woven harvest baskets
  L.hop(-2.6,.36,4.0,-1.4,.44,4.45,'#c98c50',3,{b:1});for(const x of[-2.5,-1.52])L.hop(x,0,4.05,x+.1,.36,4.4,'#7a4a2c',3);
  L.hop(1.85,0,4.55,2.45,.42,5.15,'#c99c58',4,{b:1});L.hop(1.92,.42,4.62,2.38,.54,5.08,'#f5b82e',1);
  // small thatched garden hut in the far background
  L.hop(-1.8,0,8.2,1.8,2.1,10.2,'#e8d4a8',1,{b:1});L.hop(-.45,0,8.16,.45,1.55,8.22,'#7a4a2c',3);
  L.mai([-2.1,2.1,7.8],[2.1,2.1,7.8],[2.0,3.1,9.2],[-2.0,3.1,9.2],'#c9a45a',11);
  L.hop(-.12,1.95,7.95,.12,2.18,8.15,T?'#ffe29a':'#e8e0c8',T?6:0);}};

// ---------------- NGÕ XÓM ----------------
KHO.ngo_xom={ten:'Ngõ xóm',goi:['ngõ xóm','con ngõ','đầu ngõ','trong ngõ','ngõ nhỏ','hẻm nhỏ','con hẻm','đường xóm'],kenh:'khoi',buoi:['sang','chieu','dem'],
 ngoaiTroi:1,troi:1,dx:180,cam:{y:1.42,z:-1.4,hor:975},thu:['nam',0,2.7,0],den:[0,3.2,4.2],sang:{dem:1.65},hat:{sang:['canh'],chieu:['canh']},
 quang:{dem:[[-2.35,3.3,4.8,1.2,'255,215,135',.6],[2.35,3.3,8.6,1.1,'255,215,135',.5]]},
 anh(g){nhan(g,0,0,900,260,'#2f6fb0','NGÕ 12 · KHU PHỐ VUI','#fff',74);o_(g,0,240,900,20,'#ffd84a');},
 dung(L,b){const T=b==='dem';
  // clean paved village alley with brick borders
  datNen(L,'#d8d2c6',10,-2,15,12);
  for(const sx of[-1,1])L.hop(sx*2.65,0,-1.5,sx*2.9,.08,14,'#b8ae9e',12);
  // warm cream/yellow compound walls on both sides with red tile coping and gates
  for(const sx of[-1,1]){const wx=sx*2.9;
   L.hop(wx-(sx<0?.3:0),0,-.5,wx+(sx>0?.3:0),2.05,12.5,sx<0?'#f2dfb4':'#ebd3a4',1,{b:1});
   L.hop(wx-(sx<0?.36:.06),2.05,-.55,wx+(sx>0?.36:.06),2.22,12.55,'#c8553a',10);
   // house behind the wall
   L.hop(wx+(sx>0?.3:-3.2),0,3.5,wx+(sx>0?3.2:-.3),4.2,11.5,sx<0?'#f7ebd0':'#e6efe8',1);
   L.hop(wx+(sx>0?.28:-.32),2.5,5.2,wx+(sx>0?.32:-.28),3.4,6.4,T?'#ffe090':'#8fc0dc',T?6:0);
   // gate cutout painted along wall
   L.hop(wx-(sx<0?.04:.02),0,6.2,wx+(sx>0?.04:.02),1.92,7.8,'#3f6f8a',3);}
  // bright blocky bougainvillea trellis arching over the left wall
  for(const[x,y,z,r,c]of[[-2.65,2.25,3.2,.42,'#e84a8a'],[-2.55,2.55,3.7,.48,'#ff6aa8'],[-2.7,2.15,4.3,.44,'#d83a7a'],[-2.5,2.45,4.8,.40,'#4da64c'],[-2.65,2.35,5.3,.44,'#ff6aa8']]){
   L.hop(x-r,y-r,z-r,x+r,y+r,z+r,c,1);}
  // alley sign, utility pole + street lamp, potted plants by wall
  L.hop(-2.58,0,4.6,-2.42,3.6,4.76,'#5a6270',0,{b:1});L.hop(-2.52,3.42,4.62,-1.95,3.52,4.74,'#5a6270');L.hop(-2.08,3.28,4.58,-1.84,3.42,4.78,T?'#fff0b0':'#e6e2d4',T?6:0);
  L.hop(-2.88,2.18,2.6,-2.82,2.58,3.8,'#2f6fb0');bienX(L,-2.815,2.2,2.62,2.56,3.78,U(0,0,900,260),0);
  chauK(L,2.45,3.6,.95);chauK(L,-2.45,6.0,.9);
  // far end-of-alley house wall so depth feels cozy
  L.hop(-3.2,0,12.5,3.2,4.5,14,'#f0d8a8',1);L.hop(-1.2,1.6,12.46,1.2,2.8,12.5,T?'#ffe090':'#8fc0dc',T?6:0);}};

// ---------------- SÂN BÓNG ----------------
KHO.san_bong={ten:'Sân bóng',goi:['sân bóng','sân bóng đá','sân cỏ','sân đá bóng','sân banh','sân vận động'],kenh:'khoi',buoi:['sang','chieu','dem'],
 ngoaiTroi:1,troi:1,dx:260,cam:{y:1.45,z:-1.6,hor:985},thu:['nam',0,2.7,0],den:[0,3.8,4.5],sang:{dem:1.75},hat:{sang:['tia'],chieu:['tia']},
 quang:{dem:[[-4.5,5.0,8.2,1.6,'235,245,255',.65],[4.5,5.0,8.2,1.6,'235,245,255',.65]]},
 anh(g){nhan(g,0,0,900,260,'#1a2232','ĐỘI A  2 - 1  ĐỘI B','#7dff9a',76);o_(g,0,242,900,18,'#ffd84a');},
 dung(L,b){const T=b==='dem';
  // mowed two-tone blocky turf stripes
  for(let i=0;i<10;i++){const z0=-2+i*1.8;L.hop(-14,-.1,z0,14,0,z0+1.8,i%2?'#4da64c':'#3f9442',13);}
  // crisp white pitch lines
  L.hop(-4.2,.005,7.4,4.2,.02,7.55,'#ffffff');L.hop(-2.8,.005,4.6,2.8,.02,4.72,'#ffffff');
  L.hop(-2.8,.005,4.6,-2.68,.02,7.55,'#ffffff');L.hop(2.68,.005,4.6,2.8,.02,7.55,'#ffffff');
  L.hop(-10,.005,1.2,10,.02,1.32,'#ffffff');
  // blocky soccer goal + net at z=7.5
  const gw=2.2,gh=2.05,gz=7.5;
  L.hop(-gw,0,gz-.08,-gw+.12,gh,gz+.08,'#ffffff',0,{b:1});L.hop(gw-.12,0,gz-.08,gw,gh,gz+.08,'#ffffff',0,{b:1});
  L.hop(-gw,gh-.12,gz-.08,gw,gh,gz+.08,'#ffffff');L.hop(-gw,0,gz+1.0,-gw+.08,gh-.2,gz+1.08,'#dfe6ec');L.hop(gw-.08,0,gz+1.0,gw,gh-.2,gz+1.08,'#dfe6ec');
  for(let x=-gw+.25;x<gw;x+=.35)L.hop(x,0,gz+1.02,x+.03,gh-.15,gz+1.06,'#e8f0f4');
  for(let y=.25;y<gh;y+=.35)L.hop(-gw,y,gz+1.02,gw,y+.03,gz+1.06,'#e8f0f4');
  // perimeter mesh fence & scoreboard
  for(let x=-10;x<=10;x+=2.0)L.hop(x-.05,0,10.2,x+.05,2.4,10.3,'#3a5a4a');
  L.hop(-10,2.3,10.2,10,2.4,10.3,'#3a5a4a');L.hop(-10,1.15,10.2,10,1.22,10.3,'#3a5a4a');
  L.hop(-1.5,2.6,10.1,1.5,3.55,10.35,'#1a2232');bien(L,-1.45,2.65,10.09,1.45,3.5,U(0,0,900,260),1);
  // stadium floodlight towers left & right
  for(const sx of[-1,1]){const fx=sx*4.6;L.hop(fx-.12,0,8.2,fx+.12,5.2,8.44,'#7a8694',0,{b:1});
   L.hop(fx-.55,4.85,8.05,fx+.55,5.35,8.35,'#3a4250');L.hop(fx-.48,4.92,8.02,fx+.48,5.28,8.06,T?'#ffffff':'#dce8f4',T?6:0);}}};
}

MU_['bao_hiem']={id:'bao_hiem',ten:'mũ bảo hiểm',goi:['mũ bảo hiểm','mũ xe máy','nón bảo hiểm'],mau:'#e2564a'};MU_['cong_nhan']={id:'cong_nhan',ten:'mũ công trường',goi:['mũ công trường','mũ bảo hộ','mũ thợ','mũ công nhân'],mau:'#ffc72e'};MU_['luoi_trai']={id:'luoi_trai',ten:'mũ lưỡi trai',goi:['mũ lưỡi trai','mũ kết','nón lưỡi trai','mũ thể thao'],mau:'#2f6fb8'};MU_['len']={id:'len',ten:'mũ len',goi:['mũ len','nón len','mũ mùa đông'],mau:'#c8433a'};MU_['kepi']={id:'kepi',ten:'mũ kê pi',goi:['mũ kê pi','mũ công an','mũ cảnh sát','mũ bộ đội','mũ phi công','mũ bảo vệ','mũ thuyền trưởng'],mau:'#2f4a7a'};MU_['dau_bep']={id:'dau_bep',ten:'mũ đầu bếp',goi:['mũ đầu bếp','mũ bếp'],mau:'#ffffff'};MU_['rom']={id:'rom',ten:'mũ rơm',goi:['mũ rơm','mũ rộng vành','nón rơm','mũ cói'],mau:'#e8c878'};MU_['phot']={id:'phot',ten:'mũ phớt',goi:['mũ phớt','mũ nồi','mũ quý ông','mũ dạ'],mau:'#4a3a34'};MU_['tot_nghiep']={id:'tot_nghiep',ten:'mũ tốt nghiệp',goi:['mũ tốt nghiệp','mũ cử nhân'],mau:'#22263a'};MU_['noel']={id:'noel',ten:'mũ ông già noel',goi:['mũ ông già noel','mũ noel','mũ giáng sinh'],mau:'#d8262c'};MU_['vuong_mien']={id:'vuong_mien',ten:'vương miện',goi:['vương miện','mũ vua','mũ miện'],mau:'#ffc72e'};MU_['no']={id:'no',ten:'nơ',goi:['nơ','cái nơ','nơ tóc','kẹp nơ'],mau:'#e2456a'};MU_['hoa_toc']={id:'hoa_toc',ten:'hoa cài tóc',goi:['hoa cài tóc','cài hoa','vòng hoa'],mau:'#ff7aa0'};MU_['bang_do']={id:'bang_do',ten:'băng đô',goi:['băng đô','băng trán','dải băng','khăn buộc trán'],mau:'#e2362c'};MU_['tai_nghe']={id:'tai_nghe',ten:'tai nghe',goi:['tai nghe','tai phone','headphone'],mau:'#2a2c3a'};MU_['khan_dau']={id:'khan_dau',ten:'khăn trùm đầu',goi:['khăn trùm đầu','khăn mỏ quạ','khăn trùm','khăn vấn'],mau:'#4a3a52'};MU_['y_ta']={id:'y_ta',ten:'mũ y tá',goi:['mũ y tá','mũ điều dưỡng'],mau:'#ffffff'};MU_['phu_thuy']={id:'phu_thuy',ten:'mũ phù thủy',goi:['mũ phù thủy','mũ nhọn','mũ ảo thuật'],mau:'#4a2f6a'};MU_['tai_meo']={id:'tai_meo',ten:'tai mèo',goi:['tai mèo','băng đô tai mèo','bờm tai thỏ'],mau:'#ff9ab8'};
const MAU_TEN=[['xanh lá cây','#4c9a5a'],['xanh lá','#4c9a5a'],['xanh lục','#3f8a5a'],['xanh nước biển','#2f6fb8'],['xanh dương','#3f7fd0'],['xanh biển','#2f6fb8'],['xanh da trời','#7fc0f0'],['xanh ngọc','#3fb8a8'],['xanh rêu','#6a7a4a'],['xanh đậm','#2a4a8a'],['xanh nhạt','#a8d4f0'],['xanh','#3f7fd0'],['đỏ đô','#8a2438'],['đỏ','#d8362c'],['cam','#f08a2e'],['vàng nhạt','#ffe8a0'],['vàng','#ffc83a'],['hồng đậm','#e2457a'],['hồng','#ffa0bc'],['tím','#8a5ac0'],['nâu','#8a5a3a'],['be','#e8d4b0'],['kem','#f4e8cc'],['trắng','#f8f8f6'],['đen','#2a2630'],['xám','#8a8e9a'],['ghi','#8a8e9a'],['bạc','#d4d4de'],['muối tiêu','#8a868e'],['vàng hoe','#e0a848'],['bạch kim','#f0e8d8'],['hung','#a8502a']];
const mauO=s=>{const h=s.match(/#[0-9a-f]{6}\b/i);if(h)return h[0].toLowerCase();let b=null,d=0;for(const[t,c]of MAU_TEN)if(t.length>d&&coTu(s,t)){d=t.length;b=c;}return b;},doi2=c=>[c,mix(c,'#2a1a5a',.42)];
const AO_LOAI=[['sơ mi kẻ','ke_o'],['kẻ caro','ke_o'],['ca rô','ke_o'],['caro','ke_o'],['kẻ ô','ke_o'],['sọc','soc'],['kẻ ngang','soc'],['phản quang','phan_quang'],['ghi lê','phan_quang'],['quần yếm','yem'],['yếm','yem'],['bóng đá','the_thao'],['thể thao','the_thao'],['hoodie','hoodie'],['nỉ','hoodie'],['áo khoác','hoodie'],['cà sa','ca_sa'],['nâu sồng','ca_sa'],['rằn ri','quan_doi'],['áo lính','quan_doi'],['áo dài','ao_dai'],['siêu nhân','sieu_nhan'],['cà vạt','ca_vat'],['com lê','vest'],['comple','vest'],['vest','vest'],['sơ mi','so_mi'],['hoa','hoa'],['bà ba','cai_giua'],['cổ trang','co_trang'],['long bào','long_bao'],['áo thun','tron'],['áo phông','tron'],['áo len','tron']];
// nghề và kiểu người hay gặp, mỗi kiểu là một câu tả
const NGHE={'shipper':'bạn nam, áo khoác cam, mũ bảo hiểm cam, quần xám','người giao hàng':'bạn nam, áo khoác xanh lá, mũ bảo hiểm xanh lá, quần đen','giao hàng':'bạn nam, áo khoác xanh lá, mũ bảo hiểm xanh lá, quần đen','xe ôm':'chú hàng xóm, áo khoác xanh lá, mũ bảo hiểm xanh lá, quần đen','tài xế':'chú hàng xóm, sơ mi xanh nhạt, mũ kê pi xanh đậm, quần đen','lái xe':'chú hàng xóm, sơ mi xanh nhạt, mũ kê pi xanh đậm, quần đen',
'công nhân':'bạn nam, áo phản quang cam, mũ công trường vàng, quần xanh đậm','nữ công nhân':'bạn nữ, sơ mi xanh dương, quần xanh đậm, băng đô trắng','thợ xây':'chú hàng xóm, áo phản quang cam, mũ công trường vàng, quần nâu','kỹ sư':'anh tư vấn, sơ mi trắng, mũ công trường trắng, quần xanh đậm, đeo kính','đốc công':'chú hàng xóm, sơ mi xanh đậm, mũ công trường đỏ, quần đen','quản đốc':'chú hàng xóm, sơ mi xanh đậm, mũ công trường đỏ, quần đen','thợ sửa xe':'bạn nam, áo sọc xanh, quần yếm, mũ lưỡi trai đỏ','thợ điện':'bạn nam, áo phản quang cam, mũ công trường vàng, quần xám','thợ':'chú hàng xóm, áo thun xám, quần yếm',
'đầu bếp':'chú hàng xóm, áo trắng dài tay, mũ đầu bếp trắng, tạp dề trắng, có ria','phụ bếp':'bạn nam, áo trắng, tạp dề đỏ, băng đô đỏ','bồi bàn':'bạn nam, sơ mi trắng, tạp dề đen, quần đen','phục vụ bàn':'bạn nữ, sơ mi trắng, tạp dề đỏ, váy đen','nhân viên cửa hàng':'bạn nữ, áo thun xanh lá, mũ lưỡi trai xanh lá, tạp dề trắng','nhân viên siêu thị':'bạn nữ, áo thun đỏ, tạp dề đỏ, quần đen','thu ngân':'bạn nữ, sơ mi đỏ, quần đen, nơ đỏ','nhân viên ngân hàng':'cô giáo, vest xanh đậm, tóc búi nâu, váy đen','kế toán':'cô giáo, sơ mi trắng, tóc búi đen, đeo kính, váy xám','thư ký':'cô giáo, sơ mi hồng, tóc dài nâu, váy đen','lễ tân':'cô giáo, vest đỏ đô, tóc búi đen, váy đỏ đô, không kính',
'luật sư':'anh tư vấn, vest đen, đeo kính, cà vạt','doanh nhân':'anh tư vấn, vest xanh đậm, tóc chải đen','ông chủ':'chú hàng xóm, vest xám, béo, có ria','nhà báo':'bạn nam, sơ mi kẻ caro xanh, mũ phớt nâu, đeo kính','phóng viên':'bạn nữ, sơ mi trắng, đeo kính, quần be','mc':'anh tư vấn, vest đỏ, tóc chải đen','người dẫn chương trình':'anh tư vấn, vest đỏ, tóc chải đen',
'phi công':'anh tư vấn, sơ mi trắng cà vạt, mũ kê pi xanh đậm, quần đen','tiếp viên':'cô giáo, vest đỏ, tóc búi đen, mũ y tá đỏ, váy đỏ, không kính','tiếp viên hàng không':'cô giáo, áo dài đỏ, tóc búi đen, không kính','thuyền trưởng':'chú hàng xóm, sơ mi trắng, mũ kê pi trắng, râu bạc ngắn, tóc bạc','ngư dân':'chú hàng xóm, áo sọc xanh đậm, mũ rơm, quần xám','thủy thủ':'bạn nam, áo sọc xanh đậm, mũ y tá trắng, quần trắng','cướp biển':'chú hàng xóm, áo sọc đỏ, khăn trùm đầu đỏ, râu đen ngắn, quần nâu',
'công an':'bảo vệ, sơ mi xanh lá, mũ kê pi xanh lá, quần xanh lá','cảnh sát':'bảo vệ, sơ mi xanh đậm, mũ kê pi xanh đậm, quần đen','cảnh sát giao thông':'bảo vệ, sơ mi vàng nhạt, mũ kê pi vàng nhạt, quần be','bảo vệ':'bảo vệ, sơ mi xanh dương, mũ kê pi xanh đậm, quần xanh đậm','bộ đội':'bạn nam, áo lính xanh rêu, mũ kê pi xanh rêu, quần xanh rêu','lính cứu hỏa':'bạn nam, áo phản quang đỏ đô, mũ bảo hiểm đỏ, quần đỏ đô','hải quan':'bảo vệ, sơ mi xanh đậm, mũ kê pi đen, quần đen',
'nông dân':'chú hàng xóm, áo bà ba nâu, mũ rơm, quần nâu','bác nông dân':'chú hàng xóm, áo bà ba nâu, mũ rơm, quần nâu','cô nông dân':'cô hàng xóm, áo bà ba nâu, mũ rơm, quần đen','cô bán hoa':'bạn nữ, áo thun hồng, vòng hoa hồng, tạp dề xanh lá, váy trắng','người bán hoa':'bạn nữ, áo thun hồng, vòng hoa hồng, tạp dề xanh lá, váy trắng','bà bán rau':'cô hàng xóm, áo hoa tím, mũ rơm, quần đen','cô bán hàng':'cô hàng xóm, áo hoa đỏ, tạp dề xanh lá, quần đen','người bán hàng':'cô hàng xóm, áo hoa đỏ, tạp dề xanh lá, quần đen','bán hàng rong':'cô hàng xóm, áo bà ba tím, mũ rơm, quần đen','bà bán bánh mì':'cô hàng xóm, áo hoa cam, tạp dề trắng, khăn trùm đầu trắng','chủ tiệm':'chú hàng xóm, sơ mi kẻ caro đỏ, tạp dề nâu, có ria','thợ cắt tóc':'bạn nam, sơ mi trắng, tạp dề đen, tóc chải nâu, có ria','thợ làm bánh':'cô hàng xóm, áo trắng, mũ đầu bếp trắng, tạp dề hồng',
'lao công':'cô hàng xóm, áo phản quang xanh lá, mũ rơm, quần xanh đậm','cô lao công':'cô hàng xóm, áo phản quang xanh lá, mũ rơm, quần xanh đậm','người giúp việc':'cô hàng xóm, áo thun xanh nhạt, tạp dề trắng, quần đen','ô sin':'cô hàng xóm, áo thun xanh nhạt, tạp dề trắng, quần đen','điều dưỡng':'y tá, áo xanh ngọc, mũ y tá trắng, quần xanh ngọc','dược sĩ':'bác sĩ, áo trắng dài tay, tóc chải đen, đeo kính',
'ca sĩ':'bạn nữ, áo thun tím, tóc dài hồng, tai nghe đen, váy tím','ca sĩ nam':'bạn nam, vest trắng, tóc xù vàng, quần trắng','nhạc sĩ':'bạn nam, áo len đen, tóc dài đen, mũ phớt đen','họa sĩ':'bạn nam, áo sọc đen, mũ phớt đỏ đô, tạp dề be, có ria','người mẫu':'bạn nữ, áo thun đỏ, tóc dài vàng, váy đỏ','diễn viên':'bạn nữ, áo thun vàng, tóc dài nâu, váy vàng','streamer':'bạn nam, áo khoác tím, tai nghe hồng, tóc xù bạch kim','game thủ':'bạn nam, áo khoác đen, tai nghe đỏ, tóc xù đen','tiktoker':'bạn nữ, áo khoác hồng, tai mèo hồng, tóc dài nâu, quần trắng','dj':'bạn nam, áo thun đen, tai nghe vàng, tóc xù xanh dương',
'vận động viên':'bạn nam, áo thể thao đỏ, băng đô trắng, quần trắng','cầu thủ':'bạn nam, áo thể thao đỏ, quần trắng, tóc chải đen','huấn luyện viên':'chú hàng xóm, áo thể thao xanh đậm, mũ lưỡi trai đỏ, quần đen','võ sĩ':'bạn nam, áo cổ trang trắng, băng đô đỏ, quần trắng','học sinh':'bạn nam, sơ mi trắng, tóc chải đen, quần xanh đậm','học sinh nữ':'nữ du học sinh, sơ mi trắng, tóc dài đen, nơ đỏ, váy xanh đậm','nữ sinh':'nữ du học sinh, áo dài trắng, tóc dài đen','lớp trưởng':'bạn nữ, sơ mi trắng, đeo kính, tóc búi đen, váy xanh đậm','cử nhân':'nam du học sinh, vest đen, mũ tốt nghiệp đen, quần đen','tân cử nhân':'nam du học sinh, vest đen, mũ tốt nghiệp đen, quần đen',
'nhà sư':'chú hàng xóm, áo cà sa vàng, tóc trọc, quần nâu, không ria','sư thầy':'chú hàng xóm, áo cà sa vàng, tóc trọc, quần nâu, không ria','chú tiểu':'bé trai, áo cà sa vàng, tóc trọc, quần nâu','ông già noel':'ông, áo khoác đỏ dài tay, mũ ông già noel đỏ, râu dài trắng, tóc trắng, béo, quần đỏ','thầy bói':'ông, áo bà ba tím, mũ phớt đen, đeo kính, râu bạc','phù thủy':'cô hàng xóm, áo cổ trang tím, mũ phù thủy tím, tóc dài đen, váy tím','ảo thuật gia':'anh tư vấn, vest đen, mũ phớt đen, có ria','siêu nhân':'bạn nam, áo siêu nhân xanh dương, tóc chải đen, quần xanh dương, giày đỏ',
'giang hồ':'chú hàng xóm, áo hoa đen, tóc trọc, quần đen, có ria','côn đồ':'bạn nam, áo khoác đen, tóc xù đỏ, quần đen','trùm':'chú hàng xóm, vest đen, tóc trọc, béo, có ria','kẻ trộm':'bạn nam, áo sọc đen, mũ len đen, quần đen','tên trộm':'bạn nam, áo sọc đen, mũ len đen, quần đen','kẻ lừa đảo':'anh tư vấn, vest tím, có ria, tóc chải đen','người ăn xin':'ông, áo bà ba xám, mũ rơm, râu bạc','người vô gia cư':'ông, áo khoác xanh rêu, mũ len xám, râu xám','cô dâu':'quý cô, áo trắng, váy dài trắng, vòng hoa trắng, tóc búi đen','chú rể':'tổng tài, vest trắng, quần trắng, tóc chải đen','khách du lịch':'bạn nam, áo hoa cam, mũ rơm, quần be','khách tây':'bạn nam, áo hoa xanh dương, tóc xù vàng, mũ rơm, quần be','người nước ngoài':'bạn nam, áo thun trắng, tóc chải vàng, quần xanh dương','bà bầu':'cô hàng xóm, áo thun hồng, béo, váy hồng, tóc dài nâu','bà chủ tiệm':'bà chủ nhà, áo hoa tím, tạp dề đỏ, đeo kính','trưởng thôn':'chú hàng xóm, sơ mi trắng, mũ phớt nâu, có ria','chủ nợ':'chú hàng xóm, áo hoa đỏ, béo, có ria, quần trắng'};
const TACH_VAI=/(?<!không)\s+(?=(?:tóc|râu|để râu|ria|có ria|đeo|kính|áo|mặc|quần|váy|đầm|giày|mũ|nón lá|đội (?:mũ|nón|khăn)|tạp dề|da ngăm|da đen|béo|mập|gầy|bụng to|cao lớn|cao to|thấp|lùn|nơ|băng đô|tai nghe|hói|đầu trọc|trọc đầu|không)(?=\s|,|$))/g;
// tả -> phần thay đổi. Trả {doi: thuộc tính, goc: chữ còn lại để đoán vai gốc}
function docTa(s){s=s.normalize('NFC').toLowerCase().replace(/giọng\s+[^,]+/,'').replace(TACH_VAI,', ');const o={},mt={},con=[];let ao=null,vayMau=null;
 for(const p0 of s.split(/[,;|]+/)){const p=p0.trim().replace(/^(mặc|đội(?= mũ| nón| khăn)|đeo|có|để|và|với|thêm|cài|màu|giống)\s*:?\s*/,'').replace(/^(một|chiếc|cái|bộ(?= quần| áo| vest| đồ))\s+/,'');if(!p)continue;const c=mauO(p),khong=/^không/.test(p);let mu=null,d=0;for(const M of Object.values(MU_))for(const g of M.goi)if(g.length>d&&coTu(p,g)){d=g.length;mu=M;}
  if(khong){if(/kính/.test(p))mt.kinh=0;if(/ria/.test(p))mt.mep=undefined;if(/râu/.test(p))o.rau=0;if(/mũ|nón/.test(p)){o.mu=null;o.non=0;}continue;}
  if(/nón lá/.test(p)){o.non=1;continue;}
  if(mu){o.mu={id:mu.id,mau:c||mu.mau};continue;}
  if(/^mũ|^nón/.test(p)){o.mu={id:'luoi_trai',mau:c||'#2f6fb8'};continue;}
  if(/tạp dề/.test(p)){o.tapde=1;o.tap=doi2(c||'#c8433a');continue;}
  if(/kính/.test(p)&&!/kính trọng/.test(p)){mt.kinh=1;continue;}
  if(/^(ria|râu mép)/.test(p)){mt.mep=c||'#3a3038';continue;}
  if(/râu/.test(p)){o.rau=/dài|rậm|xồm/.test(p)?.30:/ngắn|lún phún/.test(p)?.07:.14;mt.mep=c||undefined;o._mauRau=c;continue;}
  if(/tóc|hói|trọc|đầu đinh/.test(p)){const t=/trọc/.test(p)?7:/hói/.test(p)?6:/đầu đinh|húi cua/.test(p)?7:/đuôi ngựa|búi cao|búi tó|củ tỏi/.test(p)?4:/búi|buộc|ngắn ngang vai/.test(p)?1:/dài|xõa|thắt bím|bím/.test(p)?3:/xù|xoăn|dựng|rối/.test(p)?0:/chải|ngắn|gọn|rẽ ngôi|bóng/.test(p)?5:null;if(t!==null)o.toc=t;if(/trọc/.test(p))o._troc=1;if(c)o.toc_=doi2(c);continue;}
  if(/^(giày|dép|ủng)/.test(p)){if(c)o.giay=doi2(c);continue;}
  if(/^quần/.test(p)&&!/yếm/.test(p)){if(c)o.quan=doi2(c);if(/đùi|soóc|short/.test(p))o._dui=1;o.vay=0;continue;}
  if(/^(váy|đầm|chân váy)/.test(p)){o.vay=/dài/.test(p)?.12:/ngắn/.test(p)?.44:.34;if(c)vayMau=c;continue;}
  const L=AO_LOAI.find(x=>coTu(p,x[0]));if(/^(áo|vest|sơ mi|hoodie|com lê|comple|cà sa|cà vạt|đồng phục|bà ba|kẻ (caro|ô|sọc|ngang)|sọc|hoodie|quần yếm|yếm)/.test(p)){ao=ao||{};if(L&&!(ao.k&&L[1]==='ca_vat'))ao.k=L[1];if(c)ao.c=c;if(/dài tay|khoác|len|nỉ|hoodie|vest|cà sa|bà ba|áo dài|cổ trang/.test(p))ao.dai=1;if(/cộc tay|ngắn tay|ba lỗ/.test(p))ao.dai=0;if(/áo dài(?! tay)/.test(p)&&o.vay===undefined)o.vay=.12;continue;}
  if(/^(béo|mập|bụng to|to béo|đẫy đà|tròn trịa)/.test(p)){o.bung=.17;continue;}if(/^(gầy|ốm)/.test(p)){o.bung=0;continue;}if(/^(cao lớn|cao to|cao|lực lưỡng|to con)/.test(p)){o._sc=1.07;continue;}if(/^(thấp|lùn|nhỏ con)/.test(p)){o._sc=.90;continue;}if(/^da (ngăm|đen|nâu|rám)/.test(p)){o.da=['#d89a6a','#8a4f50'];continue;}
  con.push(p);}
 if(ao){if(ao.k)o.aoK=ao.k;if(ao.c)o.ao=doi2(ao.c);if(ao.dai!==undefined)o.taydai=ao.dai;}if(vayMau){o.quan=doi2(vayMau);if(!ao||!ao.c)o.ao=doi2(vayMau);else if(ao.c!==vayMau)o.vay=0;}if(Object.keys(mt).length)o.mat=mt;return{doi:o,goc:con.join(' ').trim(),n:Object.keys(o).length};}
const NGHE_TU={};   // kiểu do AI hoặc người viết thêm: VẼ NGƯỜI: tên = tả
const timNghe=s=>{let b=null,d=0;s=bo(s);for(const K of[NGHE_TU,NGHE])for(const k in K)if(k.length+(K===NGHE_TU?.5:0)>d&&coTu(s,k)){d=k.length+(K===NGHE_TU?.5:0);b=k;}return b?{k:b,ta:NGHE_TU[b]||NGHE[b],d}:null;};

const NOI_={ // tên gọi trong kịch bản
 san_nha_que:['sân nhà quê','sân nhà','nhà quê','ngoài sân','sân nhà ở quê','quê nhà','ở quê','về quê'],nha_que_trong:['trong nhà','nhà quê, trong nhà','bếp nhà quê','bếp nhà','mâm cơm','bữa cơm','trong nhà quê','nhà mẹ'],van_phong:['văn phòng','phòng tư vấn','trung tâm tư vấn','trung tâm du học','công ty','phòng họp','phòng phỏng vấn','phòng làm việc'],san_bay:['sân bay','nhà ga sân bay'],may_bay:['máy bay','trên máy bay'],pho_dem:['phố đêm','phố đài loan','chợ đêm','đường phố','phố','ngoài đường','đài bắc'],cua_hang:['cửa hàng tiện lợi','cửa hàng','siêu thị','quán trà sữa'],ga_tau:['ga tàu','sân ga','ga tàu điện','tàu điện','chuyến tàu','bến xe'],lop_hoc:['lớp học','phòng học','thư viện','giảng đường'],cong_truong:['cổng trường','trường đại học','sân trường','trường học','khuôn viên trường'],xuong:['xưởng','nhà máy','kho hàng','xưởng làm việc','xưởng đài loan'],
 phong_giat:['phòng giặt','máy giặt','tiệm giặt','chỗ giặt đồ','nhà giặt'],nha_ba_chu:['nhà bà chủ','nhà bà chủ nhà','nhà chủ nhà','phòng khách','nhà cô chủ'],
 canh_dong:['cánh đồng','ruộng lúa','đồng lúa','ngoài đồng','đường làng'],phong_tro:['phòng trọ','ký túc xá','phòng ngủ','căn phòng','nhà trọ'],quan_mi:['quán mì','quán ăn','bếp quán','nhà hàng','quán mì bò','quán cơm','quán cà phê','quán'],
 lang_da:['làng cổ','cây đa','giếng nước','đầu làng','cổng làng','làng quê','trong làng','ngôi làng','giếng'],nha_tranh:['nhà tranh','túp lều','căn nhà tranh','sân nhà tranh','lều tranh'],trong_nha_tranh:['trong nhà tranh','bếp lửa','trong lều','trong túp lều','bếp xưa'],rung_than:['rừng thần','rừng','khu rừng','rừng sâu','trong rừng'],ao_sen:['ao sen','đầm sen','bờ ao','ao'],ben_song:['bến sông','bờ sông','dòng sông','sông'],cho_que:['chợ quê','phiên chợ','chợ'],cung_vua:['cung vua','ngai vàng','trong cung','đại điện','hoàng cung'],san_rong:['sân rồng','trước cung điện','cung điện','sân đình','kinh thành','lễ hội'],hang_kho_bau:['hang kho báu','hang đá','hang động','hang','kho báu'],thuy_cung:['thủy cung','long cung','dưới biển','dưới nước','đáy biển'],nui_tien:['núi tiên','trên núi','cõi tiên','thiên đình','trên mây','đỉnh núi','tiên giới']};
for(const[id,D]of Object.entries(KHO))if(D.goi&&!NOI_[id]){const x=new Set([bo(D.ten),'ký túc xá','quán trà sữa','phòng phỏng vấn']);for(const k in NOI_)NOI_[k]=NOI_[k].filter(n=>!x.has(n)||!D.goi.includes(n)&&n!==bo(D.ten));NOI_[id]=D.goi;}
const NOI_GAN={'bệnh viện':'van_phong','phòng bệnh':'van_phong','ngân hàng':'van_phong','khách sạn':'van_phong','biệt thự':'nha_ba_chu','công trường':'xuong','xóm trọ':'phong_tro','sân thượng':'pho_dem','công viên':'cong_truong','hầm xe':'xuong','xe khách':'may_bay','taxi':'pho_dem','ô tô':'pho_dem','nhà vệ sinh':'phong_tro','vườn':'san_nha_que','suối':'ben_song','đền':'lang_da','chùa':'lang_da','miếu':'lang_da'};
const AMB={san_nha_que:'que',canh_dong:'que',lang_da:'que',nha_tranh:'que',ao_sen:'que',ben_song:'que',rung_than:'dem',nui_tien:'que',san_bay:'san_bay',may_bay:'may_bay',pho_dem:'pho',cho_que:'pho',ga_tau:'pho',cong_truong:'que',xuong:'xuong',quan_mi:'bep',phong_tro:'mua',phong_giat:'xuong',trong_nha_tranh:'dem',bai_bien:'bien',vuon_cay:'que',ngo_xom:'que',san_bong:'san_bong'};
function timNoi(s){s=bo(s);if(KHO[s])return{id:s};let b=null,d=0;for(const[id,L]of Object.entries(NOI_))for(const n of[bo(KHO[id].ten),...L]){const k=n.length+(KHO[id].tu?.5:0);if(k>d&&coTu(s,n)){d=k;b=id;}}if(b)return{id:b};for(const[n,id]of Object.entries(NOI_GAN))if(coTu(s,n))return{id,gan:n};return null;}

for(const k in NOI_)if(!KHO[k])delete NOI_[k];
// MÁY TỰ VẼ THÊM: đọc khối "VẼ ĐỒ" và "VẼ CẢNH" trong kịch bản, dựng thành hình khối. Không chạy mã lạ, chỉ nhận vài lệnh vẽ.
const SO_=/[-+]?\d+(?:[.,]\d+)?/g,MAU_=/#[0-9a-f]{6}\b/gi,kep2=(v,a,b)=>Math.max(a,Math.min(b,v));
const tenMon=(cho,ng)=>Object.values(MON).filter(m=>m.cho===cho&&(ng===undefined||!!m.ngoai===ng)).map(m=>m.ten).join(', ');
const HUONG_NGUOI=()=>`Bạn KHÔNG phải vẽ. Phần mềm có sẵn các bộ phận dựng đẹp, bạn chỉ TẢ người đó bằng đúng một dòng, phần mềm tự ghép:
VẼ NGƯỜI: tên kiểu người = người gốc, áo loại màu, quần hoặc váy màu, tóc kiểu màu, mũ màu, chi tiết khác

Người gốc, chọn MỘT, hợp giới tính và tuổi: bạn nam, bạn nữ, nam du học sinh, nữ du học sinh, anh tư vấn, cô giáo, chú hàng xóm (trung niên), cô hàng xóm (trung niên), bố quê, bà chủ nhà, ông (già), bà (già), bé trai, bé gái.
Áo: áo thun, sơ mi, sơ mi kẻ caro, áo sọc, áo khoác, vest, sơ mi cà vạt, áo hoa, áo bà ba, áo dài, áo phản quang, áo thể thao, áo lính, áo cà sa, áo cổ trang, áo siêu nhân.
Tóc: tóc xù, tóc chải, tóc búi, tóc dài, tóc búi cao, hói, đầu trọc.
Trên đầu, tối đa một thứ: ${Object.values(MU_).map(m=>m.ten).join(', ')}.
Chi tiết khác, chỉ khi cần: tạp dề, đeo kính, có ria, râu ngắn, râu dài, béo, gầy, cao lớn, da ngăm.
Màu viết ngay sau món đó bằng tên màu hoặc mã #rrggbb. Chọn trang phục để người xem nhìn vào biết ngay người đó làm nghề gì.`,MAU_NGUOI=`VẼ NGƯỜI: người nuôi ong = chú hàng xóm, áo khoác #f4f0e0, quần trắng, mũ rơm vàng nhạt, có ria
VẼ NGƯỜI: cô bán trà sữa = bạn nữ, áo thun hồng, tạp dề #7a4a2c, tóc búi nâu, mũ lưỡi trai hồng, quần đen`;
const HUONG_VE=()=>`Bạn KHÔNG phải vẽ. Phần mềm có sẵn các món dựng đẹp, bạn chỉ CHỌN TÊN MÓN và MÀU, phần mềm tự xếp chỗ.

BỐI CẢNH viết như sau, mỗi mục một dòng, thiếu mục nào cũng được:
VẼ CẢNH: tên cảnh | trong nhà hoặc ngoài trời | sáng, chiều hoặc đêm | tường #màu | sàn #màu gạch, gỗ, trơn, cỏ hoặc đất
biển: "TÊN BIỂN HIỆU" #màu           (chỉ khi nơi đó có biển, tối đa 20 chữ cái)
sau: hai hoặc ba món đứng sát tường sau, món quan trọng nhất ở giữa
tường: một hoặc hai món treo tường    (chỉ trong nhà)
bên: một hoặc hai món ở hai bên
trần: một món treo trần               (chỉ trong nhà)

Món đứng TRONG NHÀ: ${tenMon('san',false)}.
Món TREO TƯỜNG: ${tenMon('tuong')}. Bảng giá, bảng đen, áp phích ghi được chữ: bảng giá "THỰC ĐƠN".
Món TREO TRẦN: ${tenMon('tran')}.
Món NGOÀI TRỜI: ${tenMon('san',true)}, thùng rác, sân khấu, thùng hàng, ghế chờ.
Đổi màu một món thì ghi màu ngay sau tên: sô pha #a83a4a.
Màu tường phải SÁNG và nhạt. Chọn món đúng với nơi đó, người xem nhìn vào là biết ngay đang ở đâu.

ĐỒ CẦM TAY viết đúng một dòng:
VẼ ĐỒ: tên đồ | khuôn: tên khuôn | màu: #màu_chính #màu_phụ | chữ: "CHỮ IN TRÊN ĐỒ"
Khuôn là một trong: ${Object.keys(KHUON).join(', ')}. Chọn khuôn có dáng giống món đó nhất. Chữ chỉ ghi khi món thật có chữ, tối đa 10 chữ cái.`;
const MAU_VE=`VẼ CẢNH: tiệm trà | trong nhà | sáng | tường #f0e2c4 | sàn #a8683a gỗ
biển: "TIỆM TRÀ" #3f7a4a
sau: quầy pha chế, bàn cà phê
tường: bảng giá "TRÀ NGON"
bên: chậu cây, kệ hàng
trần: đèn lồng

VẼ CẢNH: bờ hồ | ngoài trời | chiều | sàn #7fae5a cỏ
sau: cây hoa, ghế đá, cột đèn
bên: bụi cây, hàng rào

VẼ ĐỒ: hộp sữa | khuôn: hộp | màu: #ffffff #4fa3d8 | chữ: "SỮA"
VẼ ĐỒ: củ gừng | khuôn: quả dài | màu: #d8a860 #c8904a`;
function khoiVe(L,cmd,l,A,o={}){l=l.replace(/#([0-9a-f])([0-9a-f])([0-9a-f])(?![0-9a-f])/gi,'#$1$1$2$2$3$3');const t=l.replace(/"[^"]*"/g,' '),c=(t.match(MAU_)||[]).map(x=>x.toLowerCase()),n=(t.replace(MAU_,' ').match(SO_)||[]).map(x=>parseFloat(x.replace(',','.'))),m=v=>v/100,mau_=c[0]||'#c9b8a0',du=k=>n.length>=k&&n.every(Number.isFinite);if(n.some(v=>Math.abs(v)>3000))return 0;
 if(o.canh&&/^(hộp|cầu|trụ|nón|chữ|đồ)$/.test(cmd)){const D=cmd==='đồ',x=n[0],y=D?0:n[1],z=D?n[1]:n[2],w=D?40:cmd==='hộp'||cmd==='chữ'?Math.abs(n[3])/2:Math.abs(n[3]),y0=D?0:cmd==='trụ'||cmd==='nón'?y:y-(cmd==='hộp'?Math.abs(n[4])/2:Math.abs(n[4]??n[3])),y1=D?90:cmd==='trụ'||cmd==='nón'?y+n[4]:2*y-y0;if(z<345&&y1>18&&y0<215&&x-w<(z<200?130:85)&&x+w>-(z<200?130:85))return 1;} // chừa chỗ cho nhân vật và ống kính
 const b=(x0,y0,z0,x1,y1,z1)=>{if(o.canh&&y0<1.5&&y1>.15&&Math.max(x1-x0,z1-z0)>.15&&L.b.length<40)L.b.push([[x0,y0,z0],[x1,y1,z1]]);};
 if(cmd==='hộp'&&du(6)){const[x,y,z,w,h,d]=n.map(m),[a,e,f]=[w,h,d].map(v=>Math.max(.004,Math.abs(v))/2);L.hop(x-a,y-e,z-f,x+a,y+e,z+f,mau_,/gỗ/.test(l)?3:/gạch/.test(l)?.5:/vải/.test(l)?4:0);b(x-a,y-e,z-f,x+a,y+e,z+f);return 1;}
 if(cmd==='cầu'&&du(4)){const[x,y,z,r1,r2=r1,r3=r1]=n.map(m);L.mem(x,y,z,...[r1,r2,r3].map(v=>Math.max(.004,Math.abs(v))),mau_,/sáng/.test(l)?6:0,1);b(x-r1,y-r2,z-r3,x+r1,y+r2,z+r3);return 1;}
 if((cmd==='trụ'||cmd==='nón')&&du(5)){const[x,y,z,r,h]=n.map(m),R=Math.max(.004,Math.abs(r));L.tien(x,y,z,cmd==='nón'?[[0,0],[R,.0001],[.002,h]]:[[0,0],[R,.0001],[R,h],[0,h+.0001]],mau_,/sáng/.test(l)?6:0,{n:24});b(x-R,y,z-R,x+R,y+h,z+R);return 1;}
 if(cmd==='ống'&&du(7)){const[x,y,z,a,e,f,r,r2=r]=n.map(m);L.ong([x,y,z],[a,e,f],Math.max(.003,Math.abs(r)),Math.max(.002,Math.abs(r2)),mau_,/gỗ/.test(l)?3:0,12);return 1;}
 if(cmd==='chữ'&&du(5)){const[x,y,z,w,h]=n.map(m),s=(l.match(/"([^"]*)"/)||[,''])[1].slice(0,28),ti=Math.abs(w/h)||1,u=A(g=>{g.fillStyle=c[1]||'#fffdf4';g.fillRect(0,0,256,256);g.save();g.translate(128,128);g.scale(1/Math.max(1,ti),1/Math.max(1,1/ti));let q=170;g.font=`900 ${q}px T,"Noto Sans CJK TC"`;const W_=g.measureText(s).width,mx=236*Math.max(1,ti);if(W_>mx)q*=mx/W_;q=Math.min(q,190*Math.max(1,1/ti));g.font=`900 ${q}px T,"Noto Sans CJK TC"`;g.fillStyle=c[0]||'#2a1c38';g.fillText(s,0,6);g.restore();});const a=Math.abs(w)/2,e=Math.abs(h)/2;L.hop(x-a,y-e,z,x+a,y+e,z+.012,c[1]||'#fffdf4');mpA(L,x-a,y-e,z-.004,x+a,y+e,u);return 1;}
 if(o.canh){if(cmd==='cửa sổ'&&du(4)){const[x,y,w,h]=n.map(m);cuaSo(L,x,y-Math.abs(h)/2,o.sau??4.995,Math.abs(w),Math.abs(h),{sang:o.dem?0:0,k:'#8a5a3a'});return 1;}
  if(cmd==='đồ'){const id=timDo((l.match(/"([^"]*)"/)||l.match(/^đồ\s+([^\d-]+)/i)||[,''])[1]);if(id&&du(2)){const[x,z]=n.map(m),q=(n[2]||0)*Math.PI/180,cs=Math.cos(q),sn=Math.sin(q),P=new Luoi();VAT[id].ve(P,A);const D=VAT[id],up=D.cam==='dat'||D.cam==='keo'?0:.62,k=D.cam==='dat'?1:1;for(let i=0;i<P.v.length;i+=12){const[a,e,f]=P.v.slice(i,i+3),[p,r,s]=P.v.slice(i+3,i+6);P.v[i]=x+(a*cs+f*sn)*k;P.v[i+1]=e*k+up;P.v[i+2]=z+(-a*sn+f*cs)*k;P.v[i+3]=p*cs+s*sn;P.v[i+5]=-p*sn+s*cs;}for(let i=0;i<P.v.length;i++)L.v.push(P.v[i]);b(x-.4,0,z-.3,x+.4,.8,z+.3);return 1;}return id?0:'chưa có';}
  if(cmd==='cây'&&du(2)){const[x,z,h=2.6]=n.map(m);cayTan(L,x,z,{h:kep2(h*.62,.6,4),r:kep2(h*.34,.3,2),n:60});return 1;}
  if(cmd==='nhà'&&du(4)){const[x,z,w,h]=n.map(m);nha3(L,{x,z,w:kep2(Math.abs(w),1,7),d:2.2,h:kep2(Math.abs(h)*.62,1,3),cao:kep2(Math.abs(h)*.38,.4,1.6),tuong:c[0]||'#ecca86',mai:c[1]||'#b9573c',hien:.35,cot:2});cuaGo(L,x,z,.85,1.55,'#8a4f2c');for(const s of[-1,1])if(w>2.4)cuaSo(L,x+s*w*.3,.75,z,.6,.7,{sang:o.dem});return 1;}}
 return 0;}
const LENH_VE=/^(hộp|cầu|trụ|nón|ống|chữ|cửa sổ|đồ|cây|nhà)(?=\s|"|$)|^(biển|sau|sàn|tường|bên|hai bên|trần|treo|nền)(?=\s*[:：])/i,maBam=s=>{let h=5381;for(const c of s)h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36);};
// tách các khối VẼ ra khỏi kịch bản, đăng ký vào kho. Trả {con: kịch bản còn lại, ten: [...], loi: [...]}
function docVe(s){for(const k in NGHE_TU)delete NGHE_TU[k];for(const k of Object.keys(VAI))if(VAI[k].tu)delete VAI[k];const nguoi=[];s=s.normalize('NFC').replace(/^[ \t]*VẼ\s+NGƯỜI\s*[:：]\s*([^=|\n]{1,40})[=|]([^\n]{3,300})$/gimu,(_,t,m)=>{t=bo(t).replace(/["'<>]/g,'');NGHE_TU[t]=m.replace(/\|/g,',').trim();nguoi.push(t);return'';});for(const k of Object.keys(VAT))if(VAT[k].tu)delete VAT[k];for(const k of Object.keys(KHO))if(KHO[k].tu){delete KHO[k];delete NOI_[k];}const loi=[],ten=[],D=s.split(/\r?\n/);let b=null;const B=[];
 for(let i=0;i<D.length;i++){const l=D[i].trim().replace(/^(?:[-•*]\s+)/,''),m=l.match(/^VẼ\s+(ĐỒ|CẢNH)\s*:\s*(.+)$/i);if(m){b={loai:/cảnh/i.test(m[1])?'canh':'do',dau:m[2].split('|').map(x=>x.trim()),L:[],n:i};B.push(b);D[i]='';continue;}if(!b)continue;if(!l||l.startsWith('#')&&!/^#[0-9a-f]{6}/i.test(l)){D[i]='';continue;}const c=l.normalize('NFC').match(LENH_VE);if(c){if(b.L.length<140)b.L.push([(c[1]||c[2]).toLowerCase(),l.normalize('NFC'),i]);D[i]='';}else b=null;}
 for(const b of B){const t=(b.dau[0]||'').normalize('NFC').toLowerCase().replace(/["'<>]/g,'').slice(0,40),y=b.dau.slice(1).join(' | ').toLowerCase();const mau2=(y.match(/#[0-9a-f]{6}\b/g)||[]),chu=(b.dau.slice(1).join(' | ').match(/["“]([^"”]{1,24})["”]/)||[])[1],kn0=b.loai==='do'&&!b.L.length&&t&&timKhuon(y),cu_=b.L.some(x=>!LENH_KHUON.test(x[1]));
  /* a fish is always drawn with the fish mould ("cá trê" is a catfish, never a cat), and a name the catalog already has keeps the catalog thing */
  const kn=kn0&&/^(con )?cá( |$)/.test(t)&&KHUON['cá']?'cá':kn0;if(kn&&(q=>q&&VAT[q]&&!VAT[q].tu)(timDo(t,0)))continue;
  if(kn){const K=KHUON[kn],ma='tu_'+maBam(t+y);ten.push({loai:'do',ten:t,id:ma});vat(ma,t,[t.replace(/^(cái|chiếc|con|cây|quả|tờ|bộ|đôi|tấm|bức) /,'')].filter(x=>x.length>2),CAM_(y)||K.cam,(L,A)=>K.ve(L,A,mau2,chu),{tu:1,khuon:kn});continue;}
  if(b.loai==='canh'&&t&&!cu_&&b.L.length){const ng=/ngoài/.test(y),ma='tu_'+maBam(t+b.dau.join()+b.L.map(x=>x[1]).join()),m=k=>(y.match(new RegExp(k+'\\s*:?\\s*(#[0-9a-f]{6})'))||[])[1];if(xepPhong({ngoai:ng,L:b.L.map(x=>x[1])}).mon.length){ten.push({loai:'canh',ten:t,id:ma});const B=ng?['sang','chieu','dem']:['nhaSang','nha'],w=/đêm|tối/.test(y)?(ng?'dem':'nha'):/chiều|hoàng hôn/.test(y)&&ng?'chieu':B[0];taoCanh(ma,{ten:t[0].toUpperCase()+t.slice(1),ngoai:ng,buoi:[w,...B.filter(x=>x!==w)],tuong:m('tường'),san:m('sàn'),kieu:(y.match(/sàn[^|]*/)||[''])[0],L:b.L.map(x=>x[1])},{tu:1,kenh:'tu'});NOI_[ma]=[t];continue;}}
  // bản vẽ kiểu cũ (tự tính toạ độ): kho đã có món đó thì dùng kho
  if(t&&cu_&&(b.loai==='do'?timDo(t):(q=>q&&!q.gan)(timNoi(t))))continue;
  if(!t||b.L.length<2){loi.push(`Dòng ${b.n+1}: bản vẽ "${b.dau[0]||''}" trống`);continue;}
  const thu=new Luoi(),gia=()=>[0,0,1,1],opt={canh:b.loai==='canh'};let hong=0;for(const[c,l,i]of b.L){let k=0;try{k=khoiVe(thu,c,l,gia,opt);}catch(e){k=0;}if(k!==1)hong++;}if(hong>b.L.length*.5){loi.push(`Dòng ${b.n+1}: bản vẽ "${t}" sai dạng, chưa dùng được`);continue;}
  const ma='tu_'+maBam(t+b.dau.join()+b.L.map(x=>x[1]).join());ten.push({loai:b.loai,ten:t,id:ma});
  if(b.loai==='do'){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<thu.v.length;i+=12){x0=Math.min(x0,thu.v[i]);x1=Math.max(x1,thu.v[i]);y0=Math.min(y0,thu.v[i+1]);y1=Math.max(y1,thu.v[i+1]);}const cam=/đặt|đất|sàn/.test(y)?'dat':/hai/.test(y)?'hai':/dài/.test(y)?'dai':/xách/.test(y)?'xach':'mot',to=Math.max(x1-x0,y1-y0),mx={mot:.42,hai:.62,dai:1.5,xach:.62,dat:2.2}[cam],mn={mot:.14,hai:.22,dai:.6,xach:.28,dat:.3}[cam];
   vat(ma,t,[t.replace(/^(cái|chiếc|con|cây|quả|tờ|bộ|đôi|tấm|bức) /,'')].filter(x=>x.length>2),cam,(L,A)=>{for(const[c,l]of b.L)try{khoiVe(L,c,l,A);}catch(e){}},{tu:1,co:to>mx?mx/to:to<mn?mn/to:1});}
  else{const ngoai=/ngoài/.test(y),buoi=/đêm|tối/.test(y)?'dem':/chiều|hoàng hôn/.test(y)?'chieu':'sang',tg=(y.match(/tường\s*(#[0-9a-f]{6})/)||[,'#eadfc8'])[1],sn=(y.match(/sàn\s*(#[0-9a-f]{6})/)||[,ngoai?'#7a9a5a':'#c9a27a'])[1],kieu=/gạch/.test(y)?.3:/gỗ/.test(y)?2:/cỏ|đất/.test(y)?13:0,co_=/cỏ/.test(y);
   KHO[ma]={tu:1,ten:t[0].toUpperCase()+t.slice(1),kenh:'tu',buoi:ngoai?[buoi]:[buoi==='dem'?'nha':'nhaSang'],ngoaiTroi:ngoai?1:0,troi:1,lang:ngoai&&co_?1:0,nui:ngoai?undefined:0,loc:buoi,dx:(ma.charCodeAt(4)*37)%1500,den:[.5,2.7,1.6],sang:ngoai?(buoi==='dem'?{dem:1.4}:undefined):buoi==='dem'?2.4:1.6,cs:.4,thu:['nam',0,2.75,-.1],cam:ngoai?{y:1.45,z:-1.6,hor:985}:{y:1.4},hat:ngoai?(buoi==='dem'?['dom']:['canh']):['bui'],
    anh(g){this.ve_=g;},dung(L){const S_=this,g=S_.ve_,A=f=>{const i=(S_.o_=(S_.o_||0)+1)-1,x=(i%8)*256,y=((i/8|0)%8)*256;if(g){g.save();g.translate(x,y);g.beginPath();g.rect(0,0,256,256);g.clip();g.textAlign='center';g.textBaseline='middle';f(g);g.restore();}return[(x+2)/2048,(y+2)/2048,(x+254)/2048,(y+254)/2048];};S_.o_=0;
     if(ngoai){datNen(L,sn,9,-1.6,14,kieu||13);if(co_)thamCo(L,-8,8,3.4,12,3600,{hoa:.03});}else phongHop(L,{x:2.7,z:5,h:3,t:tg,s:sn,sm:kieu,tr_:mix(tg,'#ffffff',.5)});
     for(const[c,l]of b.L)try{khoiVe(L,c,l,A,{canh:1,dem:buoi==='dem',sau:ngoai?6:4.995});}catch(e){}if(!ngoai)for(const x of[-1.2,1.2])if(buoi!=='dem')L.hop(x-.5,2.96,1.9,x+.5,3.0,2.15,'#ffffff',6);}};NOI_[ma]=[t];}}
 for(const t of nguoi)ten.push({loai:'nguoi',ten:t,id:ghepVai(t,t).id});return{con:D.join('\n'),ten,loi};}
// câu lệnh nhờ AI vẽ những thứ còn thiếu
const lenhVe=(T,truyen='')=>`Bạn là người dựng cảnh cho phim hoạt hình. Hãy dựng những thứ sau:
${T.map(x=>`- ${{canh:'CẢNH',do:'ĐỒ',nguoi:'NGƯỜI'}[x.loai]}: ${x.ten}${x.bu?` (buổi ${x.bu})`:''}`).join('\n')}
${truyen?`\nDùng trong câu chuyện: ${truyen.slice(0,600)}\n`:''}
${T.every(x=>x.loai==='nguoi')?HUONG_NGUOI():HUONG_VE()+(T.some(x=>x.loai==='nguoi')?'\n\nNGƯỜI:\n'+HUONG_NGUOI():'')}

VÍ DỤ ĐÚNG DẠNG:
${T.every(x=>x.loai==='nguoi')?MAU_NGUOI:MAU_VE+(T.some(x=>x.loai==='nguoi')?'\n'+MAU_NGUOI:'')}

Giữ đúng tên như danh sách cần dựng. Chỉ dùng tên món có trong danh sách của phần mềm. CHỈ trả về các khối VẼ trong MỘT khối mã, không giải thích.`;
// lấy một bản vẽ từ câu trả lời của AI, ép đúng tên đã hỏi. Sai dạng thì trả null
function nhanVe(tl,x){if(x.loai==='nguoi'){const M=[...String(tl||'').normalize('NFC').matchAll(/VẼ\s+NGƯỜI\s*[:：]\s*([^=|\n]{1,60})[=|]([^\n]{3,300})/giu)].map(m=>[bo(m[1]),m[2].replace(/[|;]/g,',').replace(/[*`]/g,'').trim()]),k=M.find(m=>m[0]===x.ten)||M[0];return k&&docTa(k[1]).n>=2?`VẼ NGƯỜI: ${x.ten} = ${k[1].slice(0,220)}`:null;}const D=String(tl||'').normalize('NFC').split(/\r?\n/).map(l=>l.trim().replace(/^(?:[-•*>]\s+|\d+[.)]\s+|\*\*)/,'').replace(/\*\*$/,'').trim());let dau=null;const ra=[];
 for(const l of D){const m=l.match(/^VẼ\s+(ĐỒ|CẢNH)\s*:\s*(.+)$/i);if(m)ra.push(dau=[/cảnh/i.test(m[1])?'canh':'do',m[2].split('|').map(s=>s.trim()),[]]);else if(dau&&LENH_KHUON.test(l))dau[2].push(l.slice(0,160));}
 const q=ra.find(r=>r[0]===x.loai&&r[1][0].toLowerCase()===x.ten)||ra.find(r=>r[0]===x.loai);if(!q)return null;const y=q[1].slice(1).join(' | ');
 // AI hay chép cả buổi vào biển hiệu: "TIỆM TRÀ ĐÊM" -> "TIỆM TRÀ"
 if(!/(đêm|tối|sáng|chiều)$/.test(x.ten))q[2]=q[2].map(l=>/^biển/i.test(l)?l.replace(/\s+(BUỔI\s+)?(ĐÊM|TỐI|SÁNG|CHIỀU)(?=\s*["”])/iu,''):l);
 if(x.loai==='do')return timKhuon(y.toLowerCase())?`VẼ ĐỒ: ${x.ten} | ${y}`:null;
 return xepPhong({ngoai:/ngoài/i.test(y),L:q[2]}).mon.length>=2?`VẼ CẢNH: ${x.ten} | ${y}\n${q[2].slice(0,8).join('\n')}`:null;}
// AI bận thì máy tự ghép mẫu chung, lúc nào cũng có hình dùng được
const DOAN_KHUON=[[/sầu riêng|mít|dứa|thơm|chôm chôm|quả gai/,'quả gai'],[/dưa hấu|dưa gang|bí đỏ|bí ngô/,'quả sọc'],[/chim|vịt|gà|ngỗng|cò|vẹt|quạ|bồ câu|đại bàng/,'chim'],[/(^|\s)cá(\s|$)/,'cá'],[/rắn|lươn|giun|trăn/,'rắn'],[/ghế|đôn/,'ghế'],[/bánh kem|bánh sinh nhật|bánh tầng|bánh ga tô|bánh gato/,'bánh tầng'],[/giày|dép|guốc|ủng/,'giày'],[/(^|\s)(xe|ô tô|tàu hỏa)(\s|$)/,'xe'],[/(^|\s)(ô|dù)(\s|$)/,'ô'],[/hòn đá|tảng|cục đá|viên gạch|cục gạch/,'đá'],[/chậu|cây cảnh|bonsai|xương rồng/,'cây cảnh'],[/^(con|chú) /,'thú'],[/chai|bình|lọ nước/,'chai'],[/lọ|hũ|hộp thuốc/,'lọ'],[/cốc|ly|tách/,'cốc'],[/bát|tô|nồi|chè|cháo|phở|bún|mì/,'bát'],[/đĩa|bánh|cơm|món|thịt|xôi/,'đĩa'],[/thẻ|vé|phiếu|bưu thiếp/,'thẻ'],[/tờ|giấy|đơn|bản|thực đơn/,'tờ'],[/sách|vở|sổ|cuốn|quyển/,'sách'],[/gậy|cán|sào|cột|giáo/,'gậy'],[/máy|đài|điều khiển|điện/,'máy'],[/củ|dưa|cà/,'quả dài'],[/quả|trái|viên/,'quả tròn'],[/bó|nắm|rau|lúa|hành/,'bó'],[/vải|chăn|khăn|gối|chiếu/,'vải'],[/quả cầu|bóng/,'cầu'],[/thùng|xô|chậu/,'thùng'],[/túi|bịch|bao|giỏ/,'túi'],[/cái |chiếc /,'dụng cụ']];
// things people know the colour of keep it when the AI is busy (a red durian reads wrong)
const MAU_THAT=[[/sầu riêng/,'#a8b04a #6a7a2a'],[/mít/,'#8aa83a #5a7a2a'],[/dứa|thơm/,'#e8b43a #5a8a2a'],[/chôm chôm/,'#e2364a #6fb04a'],[/dưa hấu/,'#5fae4a #2f6a2e'],[/bí đỏ|bí ngô/,'#e8893a #c96a2a'],[/cà chua|táo/,'#e2364a #5fae4a'],[/chuối/,'#f4d03a #6fb04a'],[/cam(\s|$)/,'#f0923a #5fae4a'],[/vịt|ngỗng|cò|bồ câu/,'#f4f0e6 #c9d2dc'],[/sẻ|đại bàng/,'#a8703a #e8d4b0'],[/quạ/,'#2a2630 #4a4650'],[/cá vàng/,'#f0a030 #ffe0a0'],[/cá chép/,'#e8893a #ffe0a0'],[/trứng/,'#fff6e6 #f0e0c0'],[/gạch/,'#b9573f #d8c2a2']],TU_MAU=new Set(['quả gai','quả sọc','đá','cây cảnh','ghế','bánh tầng','rắn','cá','chim','xe']);
function veMau(x){if(x.loai==='nguoi'){const h=parseInt(maBam(x.ten),36)>>>0,M=['đỏ','cam','xanh lá','xanh dương','tím','hồng','xanh ngọc'],nu=/(^|\s)(nữ|cô|chị|bà|mẹ|thím|dì)(\s|$)/.test(x.ten);return`VẼ NGƯỜI: ${x.ten} = ${/già|cụ|lão|ông/.test(x.ten)?nu?'bà':'ông':/bác|chú|cô|thím/.test(x.ten)?nu?'cô hàng xóm':'chú hàng xóm':nu?'bạn nữ':'bạn nam'}, ${['sơ mi','áo khoác','áo thun','sơ mi kẻ caro'][h%4]} ${M[(h>>3)%7]}, quần ${['đen','xanh đậm','nâu'][(h>>6)%3]}`;}const s=maBam(x.ten).charCodeAt(1)%7;if(x.loai==='do'){const k=(DOAN_KHUON.find(d=>d[0].test(x.ten))||[0,'hộp'])[1],mau=(MAU_THAT.find(d=>d[0].test(x.ten))||[])[1]||(TU_MAU.has(k)?'':`${VUI[s]} ${nhat(VUI[s],.6)}`);return`VẼ ĐỒ: ${x.ten} | khuôn: ${k}${mau?` | màu: ${mau}`:''}${/hộp|túi|thùng|tờ|sách/.test(k)?` | chữ: "${x.ten.replace(/^(cái|chiếc|quyển|tờ|cuốn) /,'').toUpperCase().slice(0,12)}"`:''}`;}
 const ng=/bãi|đường|sân|đồi|núi|rừng|vườn|cánh đồng|bờ|cầu|đảo|làng|phố|ngõ|hồ|suối|thác/.test(x.ten),tiem=/tiệm|quán|cửa hàng|hiệu|sạp|trung tâm|công ty|trạm|nhà hàng|siêu thị|shop/.test(x.ten);
 return ng?`VẼ CẢNH: ${x.ten} | ngoài trời | ${x.bu||'sáng'} | sàn #7fae5a ${/phố|đường|sân|cầu|ngõ/.test(x.ten)?'gạch':'cỏ'}\nsau: cây, ghế đá, cây\nbên: bụi cây, cột đèn`:`VẼ CẢNH: ${x.ten} | trong nhà | ${x.bu||'sáng'} | tường ${nhat(VUI[s],.72)} | sàn #c98c50 gỗ\n${tiem?`biển: "${x.ten.toUpperCase().slice(0,22)}" ${VUI[s]}\nsau: kệ hàng, quầy, kệ hàng\nbên: chậu cây, ghế chờ`:'sau: tủ, bàn dài\ntường: cửa sổ, tranh\nbên: chậu cây, ghế chờ'}`;}
// bỏ một bản vẽ khỏi kịch bản
function xoaVe(s,loai,ten){let bo_=0;return s.split(/\r?\n/).filter(l=>{const t=l.trim().normalize('NFC'),m=t.match(/^VẼ\s+(ĐỒ|CẢNH)\s*:\s*([^|]+)/i),ng=t.match(/^VẼ\s+NGƯỜI\s*[:：]\s*([^=|]+)/iu);if(ng){bo_=0;return!(loai==='nguoi'&&bo(ng[1])===ten);}if(m){bo_=(/cảnh/i.test(m[1])?'canh':'do')===loai&&m[2].trim().toLowerCase()===ten;return!bo_;}if(bo_&&(LENH_VE.test(t)||LENH_KHUON.test(t)))return false;if(t)bo_=0;return true;}).join('\n').trimEnd();}

// VẼ PHẲNG: dựng đồ vật và bối cảnh thành ảnh bằng CPU, không cần card hình. Dùng cho Kể chuyện, Vẽ tay, Kịch tính.
const nhieu_=(()=>{const N=256,B=new Float32Array(N*N),R=sr(77);for(let i=0;i<B.length;i++)B[i]=R();return(x,y)=>{const a=Math.floor(x),b=Math.floor(y);let f=x-a,g=y-b;f=f*f*(3-2*f);g=g*g*(3-2*g);const i=(a&255),j=(b&255)*N,k=((a+1)&255),l=((b+1)&255)*N;return(B[i+j]*(1-f)+B[k+j]*f)*(1-g)+(B[i+l]*(1-f)+B[k+l]*f)*g;};})(),bamS=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s);},gd=(a,b,x)=>{x=(x-a)/(b-a);return x<0?0:x>1?1:x*x*(3-2*x);};
// v: lưới 12 số một đỉnh; cam {x,y,z,f,hor,cx}; o {at: tấm chữ, dem, phong:1 bối cảnh, hop:[...] khối để đổ bóng chân}
function toLuoi(v,cam,w,h,o={}){const Z=new Float32Array(w*h).fill(1e9),C=new Uint8ClampedArray(w*h*4),NN=new Float32Array(w*h*3),n=v.length/36,f=cam.f,cx=cam.cx??w/2,hor=cam.hor;let at=null,aw=0,ah=0;if(o.at){at=o.at.getContext('2d').getImageData(0,0,o.at.width,o.at.height).data;aw=o.at.width;ah=o.at.height;}
 const LX=-.42,LY=.62,LZ=-.66,hop=o.hop||[],den=o.den||[.5,2.7,1.6],gan=.08;
 const to=(i,px,py,z,P,u,vv,nx,ny,nz,r,g,b,m)=>{const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;const vx=cam.x-P[0],vy=cam.y-P[1],vz=cam.z-P[2];if(nx*vx+ny*vy+nz*vz<0){nx=-nx;ny=-ny;nz=-nz;}
  let k=1,al=null;const q0=Math.abs(ny)>.6?P[0]:Math.abs(nx)>.6?P[2]:P[0],q1=Math.abs(ny)>.6?P[2]:P[1];
  if(m>.2&&m<.4){const a=q0/.36,c=q1/.36,x=Math.floor(a),y=Math.floor(c);k=((x+y)&1)?.88:1;const e=Math.max(Math.abs(a-x-.5),Math.abs(c-y-.5));if(e>.48)k*=.62;}
  else if(m>.4&&m<.6){let a=q0/.2,c=q1/.1;a+=(Math.floor(c)&1)*.5;const x=Math.floor(a),y=Math.floor(c);k=.94+.1*bamS(x,y);if(Math.abs(a-x-.5)>.478||Math.abs(c-y-.5)>.455)k*=.72;}
  else if(m>.9&&m<1.5)k=.96+.05*nhieu_(q0*3,q1*3);
  else if(m>1.5&&m<2.5){const i_=Math.floor(P[0]/.23),t=(P[2]+bamS(i_,3)*2)/1.3;k=.80+.30*bamS(i_,Math.floor(t));if(Math.abs(P[0]/.23-i_-.5)>.478)k*=.55;if(Math.abs(t-Math.floor(t)-.5)>.493)k*=.6;}
  else if(m>2.5&&m<3.5)k=.92+(nhieu_(q0*4,q1*46)>.52?.12:0);
  else if(m>3.5&&m<4.5){const s=(u*7-Math.floor(u*7)>.5)+(vv*7-Math.floor(vv*7)>.5);r+=(.94-r)*s*.18;g+=(.9-g)*s*.18;b+=(.84-b)*s*.18;}
  else if(((m>4.5&&m<5.5)||(m>6.5&&m<7.5))&&at){const x=Math.min(aw-1,Math.max(0,u*aw|0)),y=Math.min(ah-1,Math.max(0,vv*ah|0)),j=(y*aw+x)*4;const mu=m>6?1:0;r=at[j]/255*(mu?r:1);g=at[j+1]/255*(mu?g:1);b=at[j+2]/255*(mu?b:1);if(mu)al=1;}
  else if(m>5.5&&m<6.5)al=1;
  else if(m>8.5&&m<9.5){k=.95+(nhieu_(P[0]*1.3,P[2]*5)>.56?.16:0);al=1;}
  else if(m>9.5&&m<10.5){let a=u*5.5,c=vv*4;a+=(Math.floor(c)&1)*.5;const x=Math.floor(a),y=Math.floor(c);k=.86+.26*bamS(x,y);const e=a-x-.5,d=c-y;if(d+.35*(e*2)*(e*2)-.12>.88)k*=.62;}
  else if(m>10.5&&m<11.5)k=.76+.42*nhieu_(u*26,vv*3);
  else if(m>11.5&&m<12.5){let a=q0/.46,c=q1/.27;const y=Math.floor(c);a+=bamS(y,2)*.8;const x=Math.floor(a);k=.82+.3*bamS(x,y);if(Math.abs(a-x-.5)>.47||Math.abs(c-y-.5)>.46)k*=.65;}
  else if(m>12.5&&m<13.5)k=.82+.32*Math.floor((nhieu_(q0*2.1,q1*2.1)*.6+nhieu_(q0*7,q1*7)*.4)*5)/4;
  let sr_,sg,sb;if(al){sr_=sg=sb=k*(o.dem&&m>8?.6:1);}
  else if(o.dem&&o.phong&&!o.ngoai){const lx=den[0]-P[0],ly=den[1]-P[1],lz=den[2]-P[2],d2=lx*lx+ly*ly+lz*lz,d=Math.sqrt(d2),nl=Math.max(0,(nx*lx+ny*ly+nz*lz)/d),e=nl*3.9/(.45+d2*.55),b1=gd(.03,.16,e),b2=gd(.16,.46,e),b3=gd(.60,1.0,e);sr_=k*(.42+.28*b1+.32*b2+.14*b3);sg=k*(.40+.17*b1+.24*b2+.12*b3);sb=k*(.60+.05*b1+.08*b2+.06*b3);}
  else{const d=nx*LX+ny*LY+nz*LZ,t=gd(.10,.17,d),t2=gd(.70,.78,d);if(o.dem){sr_=k*(.40+.10*t);sg=k*(.44+.12*t);sb=k*(.68+.16*t);}else if(o.chieu){sr_=k*(.80+.24*t+.05*t2);sg=k*(.70+.24*t+.04*t2);sb=k*(.78+.10*t);}else{sr_=k*(.76+.24*t+.05*t2);sg=k*(.75+.25*t+.05*t2);sb=k*(.88+.12*t+.03*t2);}}
  if(o.phong&&ny>.8&&P[1]<.03){for(const[a,c]of hop){if(a[1]>.4)continue;const dx=Math.max(a[0]-P[0],P[0]-c[0],0),dz=Math.max(a[2]-P[2],P[2]-c[2],0),d=dx*dx+dz*dz;if(d<.05){const t=.72+.28*gd(0,.05,d);sr_*=t;sg*=t;sb*=t;break;}}}
  const j=i*4;C[j]=r*sr_*255;C[j+1]=g*sg*255;C[j+2]=b*sb*255;C[j+3]=255;const q=i*3;NN[q]=nx;NN[q+1]=ny;NN[q+2]=nz;};
 const D=[],T=[];
 for(let t=0;t<n;t++){const b=t*36;D.length=0;let tr_=0;for(let e=0;e<3;e++){const i=b+e*12,p=[v[i]-cam.x,v[i+1]-cam.y,v[i+2]-cam.z,v[i+3],v[i+4],v[i+5],v[i+9],v[i+10]];if(p[2]<gan)tr_++;D.push(p);}if(tr_===3)continue;let G=D;if(tr_){G=[];for(let e=0;e<3;e++){const a=D[e],c=D[(e+1)%3];if(a[2]>=gan)G.push(a);if((a[2]<gan)!==(c[2]<gan)){const k=(gan-a[2])/(c[2]-a[2]);G.push(a.map((x,i)=>x+(c[i]-x)*k));}}}
  const r=v[b+6],g=v[b+7],bl=v[b+8],m=v[b+11];for(let e=1;e+1<G.length;e++){const A=G[0],B=G[e],E=G[e+1],ax=cx+A[0]/A[2]*f,ay=hor-A[1]/A[2]*f,bx=cx+B[0]/B[2]*f,by=hor-B[1]/B[2]*f,ex=cx+E[0]/E[2]*f,ey=hor-E[1]/E[2]*f,S=(bx-ax)*(ey-ay)-(by-ay)*(ex-ax);if(Math.abs(S)<1e-7)continue;const x0=Math.max(0,Math.ceil(Math.min(ax,bx,ex)-.5)),x1=Math.min(w-1,Math.floor(Math.max(ax,bx,ex)-.5)),y0=Math.max(0,Math.ceil(Math.min(ay,by,ey)-.5)),y1=Math.min(h-1,Math.floor(Math.max(ay,by,ey)-.5)),ia=1/A[2],ib=1/B[2],ie=1/E[2];
   for(let y=y0;y<=y1;y++){const py=y+.5;for(let x=x0;x<=x1;x++){const px=x+.5;let wb=((px-ax)*(ey-ay)-(py-ay)*(ex-ax))/S,we=((bx-ax)*(py-ay)-(by-ay)*(px-ax))/S;const wa=1-wb-we;if(wa<-1e-6||wb<-1e-6||we<-1e-6)continue;const iz=wa*ia+wb*ib+we*ie,z=1/iz,i=y*w+x;if(z>=Z[i])continue;Z[i]=z;const a=wa*ia*z,c=wb*ib*z,d=we*ie*z,q=k=>a*A[k]+c*B[k]+d*E[k];T[0]=q(0)+cam.x;T[1]=q(1)+cam.y;T[2]=q(2)+cam.z;to(i,px,py,z,T,q(6),q(7),q(3),q(4),q(5),r,g,bl,m);}}}}
 // nét mực quanh khối và ở nếp gấp
 const V=o.vien||2,O=new Uint8ClampedArray(C);const K=[[V,0],[-V,0],[0,V],[0,-V],[V*.7|0,V*.7|0],[-(V*.7|0),V*.7|0],[V*.7|0,-(V*.7|0)],[-(V*.7|0),-(V*.7|0)]];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,z=Z[i];let e=0;const coi=z<1e8;for(const[a,b]of K){const X=x+a,Y=y+b;if(X<0||Y<0||X>=w||Y>=h)continue;const j=Y*w+X,q=Z[j];if(!coi){if(q<1e8&&o.ria)e+=1;continue;}if(q>1e8){e+=.9;continue;}const X2=x-a,Y2=y-b,q2=X2>=0&&Y2>=0&&X2<w&&Y2<h?Z[Y2*w+X2]:1e9;if((q2<1e8?Math.min(q-z,q+q2-2*z):q-z)>(o.phong?.05+z*.012:.02))e+=.9;else{const u=i*3,s=j*3;if(NN[u]*NN[s]+NN[u+1]*NN[s+1]+NN[u+2]*NN[s+2]<.6)e+=.55;}}
  if(e>.8){const t=Math.min(1,(e-.8)/2.2)*(o.dam||.8),j=i*4;if(coi){O[j]=C[j]*(1-t)+20*t;O[j+1]=C[j+1]*(1-t)+13*t;O[j+2]=C[j+2]*(1-t)+34*t;}else{O[j]=24;O[j+1]=16;O[j+2]=34;O[j+3]=255*Math.min(1,e/3);}}}
 const c=cvs(w,h);c.getContext('2d').putImageData(new ImageData(O,w,h),0,0);return c;}
const _HP={},tamChu=()=>{const c=cvs(1024,1024),g=c.getContext('2d');let i=0;g.fillStyle='#fff';g.fillRect(0,0,1024,1024);return{c,A:f=>{const k=i++%16,x=(k%4)*256,y=(k/4|0)*256;g.save();g.translate(x,y);g.beginPath();g.rect(0,0,256,256);g.clip();g.fillStyle='#fff';g.fillRect(0,0,256,256);g.textAlign='center';g.textBaseline='middle';f(g);g.restore();return[(x+2)/1024,(y+2)/1024,(x+254)/1024,(y+254)/1024];}};};
// một món đồ, nền trong suốt
function hinhVat(id,co_=512){const k=id+':'+co_;if(_HP[k])return _HP[k];const L=new Luoi(),T=tamChu();VAT[id].ve(L,T.A);const v=L.v;let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];const t=-.42,c=Math.cos(t),s=Math.sin(t),n=.20,cn=Math.cos(n),sn=Math.sin(n),R=(x,y,z)=>{const X=x*c+z*s,Z=-x*s+z*c;return[X,y*cn+Z*sn,-y*sn+Z*cn];};const w=new Array(v.length);for(let i=0;i<v.length;i+=12){const p=R(v[i],v[i+1],v[i+2]),m=R(v[i+3],v[i+4],v[i+5]);for(let j=0;j<3;j++){w[i+j]=p[j];w[i+3+j]=m[j];a[j]=Math.min(a[j],p[j]);b[j]=Math.max(b[j],p[j]);}for(let j=6;j<12;j++)w[i+j]=v[i+j];}
 const S=co_*2,cao=Math.max(b[0]-a[0],b[1]-a[1])*1.12,z=cao*4,x=toLuoi(w,{x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,z:(a[2]+b[2])/2-z,f:S*z/cao,hor:S/2,cx:S/2},S,S,{at:T.c,vien:Math.max(3,S/190|0),ria:1,dam:.95}),o=cvs(co_,co_),g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(x,0,0,co_,co_);return _HP[k]=o;}
// bối cảnh ghép từ khuôn, khung ngang hoặc dọc. o {gio:'dem'|'chieu'|''}
function hinhCanh(id,w=2420,h=1351,o={}){const G=KHO[id],ng=G.ngoaiTroi,dem=o.gio==='dem',chieu=o.gio==='chieu',k='c'+id+w+h+(o.gio||'');if(_HP[k])return _HP[k];const rong=w>h?3.9:2.7,b=ng?dem?'dem':chieu?'chieu':'sang':dem?'nha':'nhaSang',at=cvs(2048,2048),ag=at.getContext('2d');ag.fillStyle='#fff';ag.fillRect(0,0,2048,2048);ag.textAlign='center';ag.textBaseline='middle';const L=new Luoi(),D=Object.create(G);D.rong=rong;D.anh(ag,b);D.dung(L,b);
 const san=o.san||.742,m=w>h?w/7.35:w/4.4,cz=-2.5,zt=ng?5.6:5,f=m*(zt-cz),cy=1.35,cam={x:0,y:cy,z:cz,f,cx:w/2,hor:san*h-cy*m},c=cvs(w,h),g=c.getContext('2d');
 if(ng){const K=troiBuoi(dem?'dem':chieu?'chieu':'sang'),H0=cam.hor+cy*f/(14-cz)+3;g.drawImage(K.t,0,0,1080,1420,0,0,w,H0+4);const lop=(q,s,dy)=>{const W_=2600*s;for(let x=-((W_-w)/2);x<w;x+=W_)g.drawImage(q,x,H0+dy-1500*s,W_,1700*s);};const s=w/2300;lop(K.m,s*.9,20);lop(K.n,s*.8,6);if(G.lang)lop(K.l,s*.75,10);const M=g.createLinearGradient(0,H0-h*.2,0,H0);M.addColorStop(0,'rgba(255,255,255,0)');M.addColorStop(1,dem?'rgba(40,50,110,.5)':chieu?'rgba(255,200,180,.6)':'rgba(214,232,250,.7)');g.fillStyle=M;g.fillRect(0,H0-h*.2,w,h*.2+4);}
 g.drawImage(toLuoi(L.v,cam,w,h,{at,dem,chieu,den:[0,2.75,1.2],ngoai:ng,phong:1,hop:L.b,vien:Math.max(2,Math.round(w/900)),dam:.72}),0,0);
 if(dem&&!ng){const[x,y,z]=[0,2.35,1.75],q=f/(z-cz),X=w/2+x*q,Y=cam.hor-(y-cy)*q,R=g.createRadialGradient(X,Y,10,X,Y,h*.9);R.addColorStop(0,'rgba(255,214,140,.34)');R.addColorStop(1,'rgba(255,200,120,0)');g.globalCompositeOperation='screen';g.fillStyle=R;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';}return _HP[k]=c;}

return{VAT,KHO,KHUON,MON,NOI_,timDo,timNoi,docVe,nhanVe,veMau,lenhVe,xoaVe,hinhVat,hinhCanh,LENH_KHUON,docTa,timNghe};})();
if(typeof window!=="undefined")window.HP=HP;
