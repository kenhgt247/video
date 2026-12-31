const kep01=x=>Math.max(0,Math.min(1,x));
// MẶT và ÁO: nét mực vẽ lên bề mặt khối
const FC=document.createElement('canvas');FC.width=FC.height=1024;
const MU='#1a0f16';
function net(g,P,w,mau=MU){ // nét cọ qua các điểm, nhọn hai đầu
 const n=26,A=[],B=[],[a,b,c,d]=P.length===4?P:[P[0],[(P[0][0]+2*P[1][0])/3,(P[0][1]+2*P[1][1])/3],[(P[2][0]+2*P[1][0])/3,(P[2][1]+2*P[1][1])/3],P[2]];
 for(let i=0;i<=n;i++){const t=i/n,u=1-t,q=k=>u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k],dq=k=>3*u*u*(b[k]-a[k])+6*u*t*(c[k]-b[k])+3*t*t*(d[k]-c[k]);const x=q(0),y=q(1),dx=dq(0),dy=dq(1),L=Math.hypot(dx,dy)||1,r=w/2*Math.pow(Math.sin(Math.PI*(.04+.92*t)),.75);A.push([x-dy/L*r,y+dx/L*r]);B.unshift([x+dy/L*r,y-dx/L*r]);}
 g.fillStyle=mau;g.beginPath();A.concat(B).forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill();}
// e: n, ngac (mắt to), cuoi, het ; nh: nhắm 0..1 ; nx,ny: hướng nhìn
// Compact graphic expression set for the original round-head Boong mascot.
function matBoong(g,e,o){
 const blink=Math.max(.08,1-(o.nham||0)),shock=e==='ngac'||e==='het',sad=e==='buon'||e==='khoc',angry=e==='gian';
 const nx=Math.max(-1,Math.min(1,o.nx||0))*26,ny=Math.max(-1,Math.min(1,o.ny||0))*20;
 g.fillStyle='#262c3a';g.strokeStyle='#262c3a';g.lineWidth=18;g.lineCap='round';
 for(const side of [-1,1]){
   const x=512+side*145;
   g.beginPath();g.ellipse(x+nx,490+ny,shock?55:42,(shock?74:61)*blink,0,0,Math.PI*2);g.fill();
   if(blink>.45){g.fillStyle='#fffaf0';g.beginPath();g.arc(x+nx-13,474+ny,12,0,Math.PI*2);g.fill();g.fillStyle='#262c3a';}
   g.beginPath();g.moveTo(x-45,405+side*(angry?15:0));g.quadraticCurveTo(x,angry?425:365,x+45,405-side*(angry?15:0));g.stroke();
   g.fillStyle='#ea9276';g.globalAlpha=.48;g.beginPath();g.ellipse(x+side*38,599,45,18,0,0,Math.PI*2);g.fill();g.globalAlpha=1;g.fillStyle='#262c3a';
 }
 const talk=o.m===undefined?0:Math.max(0,Math.min(1,o.m));
 if(shock||talk>.12){g.beginPath();g.ellipse(512,650,shock?48:60,24+48*Math.max(talk,shock?.55:0),0,0,Math.PI*2);g.fill();}
 else{g.beginPath();g.moveTo(452,sad?651:625);g.quadraticCurveTo(512,sad?590:686,572,sad?651:625);g.stroke();}
 if(e==='khoc'){g.fillStyle='#76c7ec';for(const side of [-1,1]){g.beginPath();g.ellipse(512+side*185,588,15,30,0,0,Math.PI*2);g.fill();}}
 return FC;
}
// Boong A: warm almond eyes, controlled expressions and mouth shapes.
function matBoongA(g,e,o){
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),b=clamp(1-(o.nham||0),.08,1);
 const s=e==='ngac',sad=e==='buon'||e==='khoc',angry=e==='gian',happy=e==='cuoi'||e==='vua',laugh=e==='cuoi';
 const lookX=clamp(o.nx||0,-1,1)*23,lookY=clamp(o.ny||0,-1,1)*15;
 const ink='#242331',brown='#47302c',y=490;
 for(const d of [-1,1]){
  const x=512+d*146,w=82,h=(s?73:61)*b;
  const by=395-(s?35:0)-Math.min(1,Math.max(0,o.may||0))*24;
  const p=new Path2D();
  p.moveTo(x-w,y+9);p.bezierCurveTo(x-w*.6,y-h*1.23,x+w*.55,y-h*1.23,x+w,y+4);
  p.bezierCurveTo(x+w*.64,y+h*.93,x-w*.5,y+h*.96,x-w,y+9);
  if(laugh&&b>.45){net(g,[[x-w,y+6],[x-w*.42,y-h*.70],[x+w*.36,y-h*.72],[x+w,y+4]],16,ink);}
  else if(b>.21){
   g.fillStyle='#fffaf1';g.fill(p);g.save();g.clip(p);
   const ix=x+lookX,iy=y+lookY+3;
   g.fillStyle='#684233';g.beginPath();g.ellipse(ix,iy,35,47,0,0,7);g.fill();
   g.fillStyle='#25202a';g.beginPath();g.ellipse(ix,iy-1,28,41,0,0,7);g.fill();
   g.fillStyle='#fffdf4';g.beginPath();g.ellipse(ix-8,iy-14,6,8,0,0,7);g.fill();g.restore();
   net(g,[[x-w,y+9],[x-w*.55,y-h*1.28],[x+w*.50,y-h*1.28],[x+w,y+4]],13,ink);
  }else net(g,[[x-w,y+9],[x,y+23],[x+w,y+4]],13,ink);
  const l=angry?-d*22:sad?d*17:0;
  net(g,[[x-65,by+12-l],[x-28,by-20],[x+27,by-19],[x+65,by+10+l]],27,ink);
  g.globalAlpha=.12;g.fillStyle='#de8067';g.beginPath();g.ellipse(x+d*39,592,37,17,0,0,7);g.fill();g.globalAlpha=1;
 }
 // Subtle nostril / lower nose line, not a dot.
 net(g,[[520,593],[533,611],[515,619]],6,'#9e6046');
 const m=clamp(o.m||0,0,1),my=700;
 if(s||e==='het'||m>.13||happy){
  const ww=s?34:happy?99:60+24*m,hh=s?43:happy?55:15+43*m,p=new Path2D();
  if(s){p.ellipse(512,my,ww,hh,0,0,7);}else{
   p.moveTo(512-ww,my-12);p.quadraticCurveTo(512,my+5,512+ww,my-12);
   p.bezierCurveTo(512+ww*.75,my+hh,512-ww*.75,my+hh,512-ww,my-12);
  }
  g.fillStyle='#522b32';g.fill(p);g.save();g.clip(p);
  if(!s){g.fillStyle='#fff9ec';g.fillRect(512-ww,my-17,2*ww,19);}
  g.fillStyle='#e9827c';g.beginPath();g.ellipse(512,my+hh*.8,ww*.56,hh*.45,0,0,7);g.fill();g.restore();
  g.strokeStyle=ink;g.lineWidth=8;g.lineJoin='round';g.stroke(p);
 }else net(g,[[443,my+(sad?13:-8)],[512,my+(sad?-18:26)],[581,my+(sad?13:-9)]],14,ink);
 if(e==='khoc'){for(const d of [-1,1]){g.fillStyle='#8ed7ec';g.beginPath();g.ellipse(512+d*165,583,11,32,.10*d,0,7);g.fill();}}
 if(e==='khoc'&&o.le>0){for(const d of [-1,1]){
  const xx=512+d*146, amount=clamp(o.le,0,1);
  g.fillStyle='rgba(173,225,246,.9)';g.beginPath();g.ellipse(xx+d*14,570+amount*48,9,12+amount*42,0,0,7);g.fill();
 }}
 if(o.kinh){g.strokeStyle=ink;g.lineWidth=10;for(const d of [-1,1]){g.beginPath();g.roundRect(512+d*145-87,y-70,174,140,32);g.stroke();}g.beginPath();g.moveTo(454,y);g.quadraticCurveTo(512,y-25,570,y);g.stroke();}
 return FC;
}
function matNguoi(e,o={}){const g=FC.getContext('2d');g.clearRect(0,0,1024,1024);if(o.khoi)return matKhoi(g,e,o);e=({chong:'ngac',tim:'cuoi',ngai:'buon',ngu:'buon',dien:'gian',uam:'buon'})[e]||e;if(o.mauA)return matBoongA(g,e,o);if(o.boong)return matBoong(g,e,o);const nx=o.nx||0,ny=o.ny||0;
 const to=(e==='ngac'?1.22:1)*(o.kieu?.84:1),Y=535,X=[-163,163];
 g.globalAlpha=o.nu?.5:.34;for(const s of X){g.fillStyle='#f0705e';g.beginPath();g.ellipse(512+s*1.18,652,54,26,0,0,7);g.fill();}g.globalAlpha=1;
 if(['cuoi','het','ngac'].includes(e))for(const s of[-1,1])for(let i=0;i<3;i++)net(g,[[512+s*(172+i*22),668],[512+s*(178+i*22)-4,655],[512+s*(186+i*22),640]],5,'#c4503f');
 for(const s of[-1,1]){const x=512+s*158,y=Y,w=70*Math.min(to,1.1),h=66*to*(e==='lanh'||e==='vua'?.80:1)*(1-.86*Math.min(1,(o.nham||0)*1.3));
  const nham=o.nham||0;
  if(e==='cuoi'||e==='het'){net(g,[[x-s*66,y+20],[x-s*30,y-62],[x+s*40,y-58],[x+s*78,y+26]],25);net(g,[[x+s*60,y-6],[x+s*82,y-8],[x+s*98,y-24]],11);net(g,[[x-s*34,y+38],[x,y+48],[x+s*34,y+36]],6,'#a4483f');}
  else if(nham>.72){net(g,[[x-s*68,y+20],[x-s*26,y+52],[x+s*36,y+50],[x+s*78,y+14]],19);}
  else{const p=new Path2D();p.moveTo(x-s*68,y+22);p.bezierCurveTo(x-s*52,y-h*1.02,x+s*36,y-h*1.12,x+s*72,y-8);p.bezierCurveTo(x+s*62,y+h*.72,x-s*30,y+h*.92,x-s*68,y+22);g.fillStyle='#fffdf8';g.fill(p);g.save();g.clip(p);
   const ix=x+nx*20-s*2,iy=y-2+ny*18,r=(e==='ngac'?39:49);const G=g.createLinearGradient(0,iy-r,0,iy+r*1.2);G.addColorStop(0,'#1d0d10');G.addColorStop(.5,'#4a2218');G.addColorStop(1,'#c0743a');g.fillStyle=G;g.beginPath();g.ellipse(ix,iy,r*.92,r*1.14,0,0,7);g.fill();g.lineWidth=6;g.strokeStyle=MU;g.stroke();g.fillStyle='#0d0608';g.beginPath();g.ellipse(ix,iy+2,r*.42,r*.56,0,0,7);g.fill();
   g.fillStyle='rgba(60,40,90,.28)';g.fillRect(x-90,y-h*1.2,180,h*.52);g.fillStyle='#fff';g.beginPath();g.ellipse(ix-17,iy-20,15,18,0,0,7);g.fill();g.beginPath();g.ellipse(ix+16,iy+24,7,8,0,0,7);g.fill();g.restore();
   net(g,[[x-s*76,y+30],[x-s*56,y-h*1.08],[x+s*36,y-h*1.2],[x+s*88,y-14]],24);net(g,[[x+s*70,y-26],[x+s*92,y-22],[x+s*104,y-38]],12);net(g,[[x-s*36,y+h*.74],[x+s*4,y+h*.9],[x+s*54,y+h*.42]],7);net(g,[[x-s*52,y-h*.98],[x-s*4,y-h*1.42],[x+s*66,y-h*.78]],6,'#7d3c38');}
  const by=y-(o.may||0)*26-(e==='ngac'?168:e==='n'?124:e==='buon'?128:134);if(e==='het')net(g,[[x-s*70,by+30],[x-s*20,by-6],[x+s*40,by-34],[x+s*88,by+2]],30);else if(e==='gian')net(g,[[x-s*84,by+54],[x-s*36,by+22],[x+s*36,by-12],[x+s*88,by-14]],32);else if(e==='lanh')net(g,[[x-s*76,by+34],[x-s*28,by+16],[x+s*36,by+6],[x+s*88,by+18]],27);else if(e==='vua')net(g,s<0?[[x-s*76,by+30],[x-s*28,by+14],[x+s*36,by+4],[x+s*88,by+18]]:[[x-s*76,by+2],[x-s*28,by-28],[x+s*36,by-38],[x+s*88,by-4]],27);else if(e==='buon')net(g,[[x-s*78,by-26],[x-s*40,by-24],[x+s*36,by+2],[x+s*84,by+34]],25);else net(g,[[x-s*70,by+(e==='n'?18:4)],[x-s*24,by-14],[x+s*36,by-26],[x+s*88,by+12]],27);}
 if(o.kieu==='me'){for(const s of[-1,1]){const x=512+s*158;net(g,[[x+s*88,Y-8],[x+s*104,Y-18],[x+s*122,Y-20]],5,'#9a5548');net(g,[[x+s*88,Y+6],[x+s*106,Y+8],[x+s*122,Y+16]],5,'#9a5548');net(g,[[512+s*98,640],[512+s*132,690],[512+s*124,742]],7,'#a35a4c');}}
 if(o.kieu==='chu'){for(const s of[-1,1]){const x=512+s*158;net(g,[[512+s*92,632],[512+s*138,684],[512+s*136,752]],9,'#96503f');net(g,[[x-s*40,Y+72],[x,Y+88],[x+s*44,Y+70]],6,'#9a5548');}g.fillStyle='#2c2228';g.beginPath();g.moveTo(400,700);g.quadraticCurveTo(440,644,512,660);g.quadraticCurveTo(584,644,624,700);g.quadraticCurveTo(570,690,512,694);g.quadraticCurveTo(454,690,400,700);g.fill();}
 if(o.gia)for(const s of[-1,1]){const x=512+s*158;net(g,[[512+s*92,632],[512+s*138,684],[512+s*136,752]],8,'#96503f');net(g,[[x-s*40,Y+72],[x,Y+88],[x+s*44,Y+70]],6,'#9a5548');net(g,[[x+s*88,Y-8],[x+s*104,Y-18],[x+s*122,Y-20]],5,'#9a5548');net(g,[[512+s*20,330],[512+s*80,322],[512+s*150,336]],6,'#b0705c');}
 if(o.mep){g.fillStyle=o.mep;g.beginPath();g.moveTo(392,712);g.quadraticCurveTo(440,640,512,662);g.quadraticCurveTo(584,640,632,712);g.quadraticCurveTo(572,684,512,690);g.quadraticCurveTo(452,684,392,712);g.fill();}
 if(o.kinh){g.lineWidth=13;g.strokeStyle='#241a2a';for(const s of[-1,1]){g.beginPath();g.roundRect(512+s*160-92,Y-78,184,158,46);g.stroke();g.fillStyle='rgba(210,235,255,.16)';g.fill();}g.beginPath();g.moveTo(444,Y-14);g.quadraticCurveTo(512,Y-38,580,Y-14);g.stroke();}
 net(g,[[530,606],[540,626],[520,634]],9,'#8f3f3a');
 const my=728;
 if(['n','buon','gian','lanh','vua'].includes(e)&&((o.m||0)>.12||e!=='n'||1)&&!(e==='n'&&(o.m||0)<=.12)){const k=o.m||0,L=e==='gian'||e==='buon'?1:-1;if(k>.12){const p=new Path2D(),W=62+20*k,h=16+58*k;p.moveTo(512-W,my-12);p.quadraticCurveTo(512,my-4,512+W,my-14);p.bezierCurveTo(512+W*.8,my+h,512-W*.8,my+h,512-W,my-12);g.fillStyle='#5a1320';g.fill(p);g.save();g.clip(p);g.fillStyle='#fffaf0';g.fillRect(400,my-30,230,24+8*k);g.fillStyle='#e0606a';g.beginPath();g.ellipse(512,my+h*.86,44,20,0,0,7);g.fill();g.restore();g.lineWidth=9;g.lineJoin='round';g.strokeStyle=MU;g.stroke(p);}else if(e==='gian')net(g,[[448,my+16],[490,my-14],[534,my-14],[578,my+18]],13);else if(e==='lanh')net(g,[[470,my+2],[498,my+2],[530,my+2],[556,my]],11);else if(e==='vua')net(g,[[470,my+4],[500,my+14],[546,my+8],[588,my-22]],12);else if(o.meu)net(g,[[462,my+10+Math.sin(o.meu*9)*3],[490,my-12],[540,my-10],[568,my+12]],11);else net(g,[[458,my-8],[490,my+12],[532,my+12],[572,my-10]],11);net(g,[[492,my+44],[512,my+50],[534,my+43]],6,'#b5584c');}
 else if(e==='n'){net(g,[[462,my-6],[490,my+10],[530,my+10],[570,my-12]],11);net(g,[[492,my+38],[512,my+44],[534,my+37]],6,'#b5584c');}
 else if(e==='ngac'){const p=new Path2D();p.ellipse(514,my+10,36,46,0,0,7);g.fillStyle='#5a1320';g.fill(p);g.save();g.clip(p);g.fillStyle='#e0606a';g.beginPath();g.ellipse(514,my+50,30,24,0,0,7);g.fill();g.restore();g.lineWidth=10;g.strokeStyle=MU;g.stroke(p);}
 else{const o1=e==='het'?1.35:o.m===undefined?.85:.62+.62*o.m,W=e==='het'?118:104,p=new Path2D();p.moveTo(512-W,my-34);p.bezierCurveTo(512-W*.4,my-14,512+W*.4,my-14,512+W,my-34);p.bezierCurveTo(512+W*.86,my+92*o1,512-W*.86,my+92*o1,512-W,my-34);g.fillStyle='#5a1320';g.fill(p);g.save();g.clip(p);g.fillStyle='#fffaf0';g.beginPath();g.ellipse(512,my-34,W*1.05,36,0,0,7);g.fill();g.fillStyle='#ec6a72';g.beginPath();g.ellipse(512,my+78*o1,W*.62,38*o1,0,0,7);g.fill();g.restore();g.lineWidth=11;g.lineJoin='round';g.strokeStyle=MU;g.stroke(p);net(g,[[512-W-12,my-50],[512-W-6,my-38],[512-W+4,my-28]],9);net(g,[[512+W+12,my-50],[512+W+6,my-38],[512+W-4,my-28]],9);}
 if(o.le)for(const s of[-1,1]){const x=512+s*158,k=o.le;g.save();g.globalAlpha=.95;g.fillStyle='#dff3ff';g.beginPath();g.ellipse(x+s*6,Y+58,46,12,0,0,7);g.fill();const x0=x+(s<0?-22:26),L=kep01(k*1.25-(s<0?.25:0))*250;if(L>4){const p=new Path2D();p.moveTo(x0-9,Y+58);p.bezierCurveTo(x0-12,Y+58+L*.5,x0-15+s*8,Y+50+L*.8,x0-17+s*12,Y+58+L);p.arc(x0+s*12,Y+58+L,17,Math.PI,0,true);p.bezierCurveTo(x0+15+s*8,Y+50+L*.8,x0+10,Y+58+L*.5,x0+9,Y+58);g.fillStyle='rgba(190,228,255,.92)';g.fill(p);g.lineWidth=5;g.strokeStyle='#5f86c4';g.stroke(p);g.fillStyle='#fff';g.beginPath();g.ellipse(x0-5+s*12,Y+52+L,5,9,.3,0,7);g.fill();}g.restore();}
 return FC;}
function aoVai(ten){const c=cvs(2048,1024),g=c.getContext('2d'),M=ten==='me'?'#4a2566':'#6a6c92';
 for(const k of[0,1024]){g.save();g.translate(k,0);if(!k){if(ten==='me'){net(g,[[512,150],[516,500],[512,960]],9,M);for(const y of[270,420,570,720,860]){g.fillStyle='#f3d9ef';g.beginPath();g.arc(530,y,13,0,7);g.fill();g.lineWidth=4;g.strokeStyle=M;g.stroke();}
    const R=sr(6);for(let i=0;i<46;i++){const x=200+R()*640,y=140+R()*800;g.fillStyle='rgba(247,200,232,.75)';for(let j=0;j<5;j++){g.beginPath();g.arc(x+Math.cos(j*1.257)*11,y+Math.sin(j*1.257)*11,7,0,7);g.fill();}g.fillStyle='#ffe28a';g.beginPath();g.arc(x,y,6,0,7);g.fill();}}
   net(g,[[330,900],[400,830],[430,720]],15,M);net(g,[[700,910],[640,840],[620,740]],15,M);net(g,[[250,700],[330,712],[390,672]],12,M);}g.restore();}return c;}
function aoNguoi(day=1){const c=document.createElement('canvas');c.width=2048;c.height=1024;const g=c.getContext('2d');
 for(const k of[0,1024]){g.save();g.translate(k,0);const M='#4a4668';
  if(!k){ // trước: dây ba lô, nếp áo, chữ
   if(day)for(const s of[-1,1]){g.save();g.beginPath();g.moveTo(512+s*150,120);g.bezierCurveTo(512+s*200,330,512+s*230,520,512+s*330,640);g.lineWidth=92;g.strokeStyle=MU;g.stroke();g.lineWidth=74;g.strokeStyle='#ff9d1c';g.stroke();g.lineWidth=5;g.setLineDash([20,14]);g.strokeStyle='#8a3a10';g.stroke();g.restore();}
   g.fillStyle='#2a6fd6';g.fillRect(180,560,664,84);g.fillStyle='#e8402f';g.fillRect(180,652,664,26);
   net(g,[[330,900],[400,830],[430,720]],16,M);net(g,[[700,910],[640,840],[620,740]],16,M);net(g,[[470,960],[500,900],[490,820]],12,M);net(g,[[250,760],[330,770],[390,730]],13,M);net(g,[[790,740],[720,770],[660,750]],13,M);}
  g.restore();}
 return c;}
