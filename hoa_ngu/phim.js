// PHIM: dựng một tập từ lời đọc đã đo giờ. batDau({loi}) rồi ve(t).
const H='Noto Sans CJK TC,Noto Sans TC,Noto Sans CJK SC',R=(x,y,w,h,f,r=0,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${o}/>`,t=(x,y,s,z,f,w=800,font='T',a='middle')=>`<text x="${x}" y="${y}" font-size="${z}" font-weight="${w}" fill="${f}" text-anchor="${a}" font-family="${font}">${s}</text>`;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),em=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,nay=x=>{x=cl(x);return 1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2)},S=Math.sin;
function nen(){let s=R(-400,-400,1880,2720,'#f6d9b8');
// tường gạch men nhỏ
for(let y=-46;y<1330;y+=46)for(let x=-132;x<1180;x+=92){const k=(x*7+y*13)%5;s+=R(x+(y/46%2)*46,y,86,40,['#f3cfa9','#f0c89f','#f6d6b4','#edc298','#f3cfa9'][Math.abs(k)],4)}
s+=R(0,0,1080,1330,'#ffb86a18');
// cửa sắt đỏ hai cánh
s+=R(360,420,400,910,'#8f2430',10)+R(378,438,178,892,'#b8323f',6)+R(564,438,178,892,'#b8323f',6);for(const x of[394,580])for(const[y,h]of[[456,250],[724,250],[992,300]])s+=R(x,y,146,h,'#a12835',8)+R(x+10,y+10,126,h-20,'#c43c49',6);s+=E(542,960,11,11,'#ffd15c')+E(578,960,11,11,'#ffd15c');
// câu đối, chữ xuân
s+=R(290,470,58,560,'#d8262f',6)+R(772,470,58,560,'#d8262f',6);'平安喜樂'.split('').forEach((c,i)=>s+=t(319,560+i*130,c,50,'#ffdf80',900,H));'萬事如意'.split('').forEach((c,i)=>s+=t(801,560+i*130,c,50,'#ffdf80',900,H));
s+=`<rect x="-62" y="-62" width="124" height="124" rx="8" fill="#e22f38" stroke="#ffd15c" stroke-width="6" transform="translate(560 690) rotate(45)"/>`+t(560,720,'春',84,'#ffd15c',900,H);
// mái che và đèn lồng
s+=P('M250 330h620l40 90h-700z','#3a7d74');for(let i=0;i<11;i++)s+=P(`M${212+i*63.6} 420h63.6q-4 34 -32 34t-31.6 -34z`,i%2?'#f4efe2':'#3a7d74');
for(const x of[120,960])s+=N(`M${x} 0v${330}`,'#7a4a2c',5)+R(x-28,322,56,18,'#ffc64d',5)+E(x,400,74,62,'#e0343c')+E(x,400,42,62,'#ef4d4d')+E(x,400,12,62,'#e0343c')+R(x-28,458,56,18,'#ffc64d',5)+N(`M${x} 476v70`,'#ffc64d',8);
// cửa sổ song sắt
s+=R(-30,640,240,330,'#5a6f7a',6)+R(-14,656,208,298,'#8fc2cf',4);for(let i=0;i<6;i++)s+=R(-4+i*36,640,8,330,'#eef1ee');s+=R(-30,740,240,8,'#eef1ee')+R(-30,860,240,8,'#eef1ee')+R(880,640,230,330,'#5a6f7a',6)+R(896,656,208,298,'#8fc2cf',4);for(let i=0;i<6;i++)s+=R(906+i*36,640,8,330,'#eef1ee');s+=R(880,740,230,8,'#eef1ee')+R(880,860,230,8,'#eef1ee');
// nền đường
s+=R(-400,1330,1880,1000,'#b9a99c')+R(-400,1330,1880,22,'#8f8077');for(let i=-3;i<11;i++)s+=N(`M${-200+i*230} 1920L${140+i*130} 1352`,'#a99a8e',5);for(const y of[1430,1560,1740])s+=N(`M-400 ${y}h1880`,'#a99a8e',5);
// chậu cây
const cay=(x,y,k)=>G(N('M0 -60q-50 -60 -90 -70M0 -60q-20 -90 -40 -150M0 -60q20 -90 44 -144M0 -60q50 -50 96 -60','#3c8a55',18)+E(-92,-132,34,18,'#4da567','transform="rotate(20 -92 -132)"')+E(-42,-212,20,38,'#4da567')+E(46,-206,20,38,'#5db877')+E(98,-122,34,18,'#5db877','transform="rotate(-16 98 -122)"')+[[-60,-150],[10,-190],[66,-150],[-14,-120]].map(p=>E(...p,15,15,'#ffb02e')).join('')+P('M-56 -64h112l-14 74h-84z','#c9653f')+R(-64,-80,128,24,'#db7a50',6),`translate(${x} ${y}) scale(${k})`);s+=cay(60,1420,1.15)+cay(1030,1420,1.1);
return s}
// trộn hai dáng: số thì trộn, chữ thì đổi ở giữa chừng
function tron(a,b,k){if(typeof a==='number'&&typeof b==='number')return mix(a,b,k);if(Array.isArray(a)&&Array.isArray(b))return a.map((v,i)=>tron(v,b[i],k));if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)){const o={};for(const q of new Set([...Object.keys(a),...Object.keys(b)]))o[q]=tron(a[q],b[q],k);return o}return k<.4?a:b}
const dang=(ks,T)=>{let p=ks[0][1];for(let i=1;i<ks.length&&ks[i][0]<=T;i++)p=tron(p,ks[i][1],nay((T-ks[i][0])/(ks[i][2]||.35)));return p};
const ha=s=>({e:[s*175,-470],h:[s*150,-330],g:180-s*10,k:'nam',dx:0,dy:0});
const gN=o=>({mat:'thuong',nhin:[-.8,.1],mi:'mim',may:[0,0],trai:ha(-1),phai:ha(1),tui:0,nghieng:0,mohoi:0,...o}),xua={e:[-240,-540],h:[-190,-640],g:-14,k:'xoe',dx:0,dy:-26},keo=(s,m=0)=>({e:[s*(222+m*8),-470],h:[s*(74+m*9),-446],g:s*16,k:'kep',dx:0,dy:8});
const hB=s=>({e:[s*215,-380],h:[s*150,-270],g:180-s*10,k:'nam',dx:0,dy:0}),dua=(x,y)=>({e:[x+5,y+60],h:[x,y],g:60,k:'nam',dx:12,dy:0,lx:[53,-26,12]}),gB=o=>({mat:'thuong',nhin:[.8,-.1],mi:'cuoi',may:[.6,0],trai:hB(-1),phai:hB(1),nghieng:0,...o});
let D_,L_,K_,TT=0;
function batDau(d){D_=d;L_={};K_={};let x=.15;const nghi={mo:.3,b1:.15,n1:.4,b2:.12,n2:.4,b3:.12,n3:.35,b4:.15,n4:1.5,on:.3,o1:1.9,o2:1.9,o3:1.7,ket:1.9};
 for(const l of d.loi){if(l.id==='b1')x+=.45;if(l.id==='b4'){K_.soi=x;x+=1.25}if(l.id==='n4'){K_.do=x;x+=1.25}if(l.id==='on'){K_.hoc=x;x+=.35}if(l.id==='o1')x+=.15;if(l.id==='ket'){K_.cuoi=x;x+=.25}l.a=x;l.b=x+l.dai;L_[l.id]=l;x=l.b+nghi[l.id]}
 TT=x;const q=L_,th=['b1','n1','b2','n2','b3','n3','b4','n4'];th.forEach((i,k)=>q[i].tat=Math.min(q[i].b+.42,i==='n3'?K_.soi:i==='b4'?K_.do:th[k+1]?q[th[k+1]].a-.09:1e9));
 K_.N=[[0,gN({mi:'cuoi',nhin:[0,0],may:[.5,0],trai:xua})],[q.mo.b-.2,gN({mi:'mim'})],[q.b1.a+.3,gN({mi:'cuoi',may:[.5,0]})],[q.b1.b-.5,gN({mat:'to',mi:'mim',may:[.7,0],nhin:[-.6,.6]})],
  [q.n1.a-.1,gN({mi:'ngai',trai:xua,may:[.3,-1],nghieng:3})],[q.n1.a+.35,gN({mi:'ngai',trai:xua,may:[.3,-1],nghieng:3,phai:keo(1),tui:.45})],
  [q.n2.a-.1,gN({mi:'ngai',trai:xua,may:[.4,-1],nghieng:5,phai:keo(1,1),tui:1.0,mohoi:1,nhin:[-.9,.3]})],
  [q.n3.a-.1,gN({mi:'ngai',mat:'thuong',nhin:[.7,-.7],trai:keo(-1,2),phai:keo(1,2),tui:2.0,may:[.5,-1],nghieng:7,mohoi:1})],
  [K_.do,gN({mat:'to',mi:'o',nhin:[-.3,0],trai:keo(-1,2),phai:keo(1,2),tui:2.0,may:[.9,0],nghieng:0,mohoi:1}),.15],
  [q.n4.a-.05,gN({mat:'sao',mi:'cuoi',nhin:[-.2,0],trai:keo(-1,2),phai:keo(1,2),tui:2.0,may:[.5,0],nghieng:-4})],[q.n4.b+.45,gN({mat:'cuoi',mi:'cuoi',trai:keo(-1),phai:keo(1),tui:.25,may:[.6,0],nghieng:-5})]];
 K_.B=[[0,gB({phai:dua(210,-360)})],[q.b1.a+(q.b1.giua||q.b1.dai*.5),gB({mat:'cuoi',phai:dua(265,-420),nghieng:-3})],[q.n1.a+.1,gB({phai:dua(250,-400)})],[q.b2.a-.05,gB({phai:dua(300,-440),nghieng:4,may:[.4,.6]})],[q.n2.a+.1,gB({phai:dua(260,-400)})],[q.b3.a-.05,gB({mat:'cuoi',phai:dua(312,-430),nghieng:-4})],
  [q.n3.a+.3,gB({phai:dua(290,-420),nhin:[.9,.2]})],[K_.soi+.05,gB({mi:'nghi',nhin:[.95,.75],may:[.2,1],nghieng:7,phai:dua(262,-400)})],[q.b4.a-.05,gB({mi:'nghi',nhin:[.95,.5],may:[.2,1],nghieng:6,phai:dua(262,-400)})],
  [q.n4.a+.15,gB({mat:'thuong',mi:'cuoi',may:[.8,0],nhin:[.9,0],phai:{...dua(262,-400),lx:null,k:'xoe',g:40}})],[q.n4.b+.3,gB({mat:'cuoi',mi:'cuoi',may:[1,0],nghieng:-5})]];
 // máy quay [giờ, tâm x, tâm y, phóng, thời gian chuyển (0 = cắt)]
 K_.M=[[0,640,985,1.12,0],[q.b1.a-.35,540,960,1,.6],[q.n2.a-.08,735,905,1.3,0],[q.b3.a-.06,540,960,1,0],[q.n3.a-.08,745,930,1.3,0],[K_.soi,800,1130,3.5,.35],[q.b4.a-.06,325,965,1.34,0],[K_.do,765,905,1.42,0],[q.n4.a-.02,560,980,1.06,.3],[K_.cuoi,540,960,1,0]];
 return{T:TT,L:L_,K:{soi:K_.soi,do:K_.do,hoc:K_.hoc,cuoi:K_.cuoi}}}
const env=(l,T)=>{if(!l||T<l.a||T>l.b)return 0;const i=(T-l.a)*50;return cl(l.env[Math.min(l.env.length-1,i|0)]||0)};
const DO_={};const doChu=(s,z,w,f)=>{const k=s+z+w+f;if(DO_[k])return DO_[k];const c=doChu.c||(doChu.c=document.createElement('canvas').getContext('2d'));c.font=`${w} ${z}px ${f}`;return DO_[k]=c.measureText(s).width};
function bong(l,T,x){ // bong bóng lời: chữ Hán sáng dần theo tiếng đọc
 let ph=[{zh:l.zh,py:l.py,vi:l.vi,a:l.a,b:l.b}];if(l.giua){const c=s=>s.match(/[^!！]+[!！]+/g).map(v=>v.trim());const[z,p,v]=[c(l.zh),c(l.py),c(l.vi)],g=l.a+l.giua;ph=[{zh:z[0],py:p[0],vi:v[0],a:l.a,b:g},{zh:z[1],py:p[1],vi:v[1],a:g,b:l.b}]}
 const p=ph[1]&&T>=ph[1].a-.05?ph[1]:ph[0],mau=l.ai==='ba'?'#c9202c':'#1f7f66',k=nay((T-p.a+.08)/.28)*(1-em(l.tat-.1,l.tat,T)),zh=[...p.zh],w=Math.max(zh.length*100,doChu(p.py,46,600,'T'),doChu(p.vi,46,800,'T'))+90,h=300,cx=cl(x,w/2+30,1050-w/2),y=262;if(k<=.01)return'';
 const tl=cl((T-p.a)/(p.b-p.a-.12))*zh.length;let s=R(cx-w/2+0,y+8,w,h,'#00000022',48)+R(cx-w/2,y,w,h,'#fff',48)+P(`M${x-34} ${y+h-4}L${x+(l.ai==='ba'?8:-8)} ${y+h+66}L${x+34} ${y+h-4}Z`,'#fff');
 zh.forEach((c,i)=>s+=t(cx-(zh.length-1)*50+i*100,y+122,c,98,i<tl+.3?mau:'#c9c5cc',900,H));s+=t(cx,y+190,p.py,46,'#6b6475',600)+t(cx,y+256,p.vi,46,TOI,800);return G(s,`translate(${x} ${y+h}) scale(${k}) translate(${-x} ${-y-h})`)}
const phude=(s,T,a,b,y=1600)=>{const k=em(a-.1,a+.15,T)*(1-em(b,b+.2,T));if(k<=0)return'';const W=s.split(' ');let d=[],q='';const tong=doChu(s,54,800,'T'),rong=tong>880?tong/Math.ceil(tong/880)+150:900;for(const w of W){if(q&&doChu(q+' '+w,54,800,'T')>rong){d.push(q);q=w}else q=q?q+' '+w:w}d.push(q);const w=Math.max(...d.map(v=>doChu(v,54,800,'T')))+90,h=d.length*70+52;return`<g opacity="${k}">`+R(540-w/2,y-h/2,w,h,'#2b2233ee',34)+d.map((v,i)=>t(540,y-h/2+80+i*70-7,v,54,'#fff',800)).join('')+'</g>'};
function veCanh(T){const q=L_,K=K_,noiN=Math.max(...['n1','n2','n3','n4'].map(i=>env(q[i],T))),noiB=Math.max(...['b1','b2','b3','b4'].map(i=>env(q[i],T)));
 const pn=structuredClone(dang(K.N,T)),pb=structuredClone(dang(K.B,T));pn.noi=noiN;pb.noi=noiB;const dung=T>K.do&&T<q.n4.a-.05;
 if(pn.trai.k==='xoe'&&!dung){const v=S(T*15);pn.trai.g+=v*13;pn.trai.h[0]+=v*12}if(!dung){pn.nghieng+=noiN*2.2*S(T*9)+S(T*1.7)*.8;pb.nghieng+=noiB*2.4*S(T*8)+S(T*1.5+1)*.8}
 if(T>K.soi&&T<K.do){pn.tui+=.16*S(T*16);}
 const bx=mix(-420,285,em(q.b1.a-.5,q.b1.a+.25,T)),di=bx<284?Math.abs(S(T*14))*18:0,tho=dung?1:1+.006*S(T*3.1);let rung=dung&&T<K.do+.35?S(T*90)*6:0;
 const nhay=T>q.n4.a&&T<q.n4.b+.5?Math.abs(S((T-q.n4.a)*9))*22:0;
 CHOP=(T%2.9)>2.78&&pn.mat!=='to'&&!dung?1:0;let s=`<use href="#nen"/>`;const B=()=>{CHOP=((T+1.3)%3.3)>3.18?1:0;return G(ba(pb),`translate(${bx} ${1500-di}) scale(.86 ${.86*(dung?1:1+.006*S(T*2.7+1))})`)};
 const N1=G(nam(pn),`translate(${800+rung} ${1510-nhay}) scale(.84 ${.84*tho})`);s+=B()+N1;
 // lì xì bay vào túi
 const f=cl((T-q.n4.a-.15)/.75);if(T>q.n4.a+.15&&f<1){const x=mix(285+.86*315,800,f),y=mix(1500-.86*426,1215,f)-300*4*f*(1-f);s+=`<clipPath id="kt"><rect x="0" y="0" width="1080" height="${f>.6?1172-nhay:1900}"/></clipPath><g clip-path="url(#kt)">${G(liXi(`rotate(${12+348*f})`),`translate(${x} ${y}) scale(${mix(.86,.62,f)})`)}</g>`}
 if(T>K.cuoi-9&&T>q.n4.a+.9){s+=`<clipPath id="kt2"><rect x="0" y="0" width="1080" height="${1168-nhay}"/></clipPath><g clip-path="url(#kt2)">${G(liXi('rotate(8)'),`translate(800 ${1146-nhay}) scale(.6)`)}</g>`+G(ban(0,0,-16,'kep',1.05),`translate(${800-74*.84} ${1510-nhay-438*.84}) scale(.84)`)+G(ban(0,0,16,'kep',1.05),`translate(${800+74*.84} ${1510-nhay-438*.84}) scale(.84)`)}
 let m=K.M[0];let C=[m[1],m[2],m[3]];for(let i=1;i<K.M.length&&K.M[i][0]<=T;i++){const z=K.M[i];C=tron(C,[z[1],z[2],z[3]],z[4]?em(0,z[4],T-z[0]):1)}const z=C[2]*(1+.012*S(T*.7));
 let o=G(s,`translate(540 960) scale(${z}) translate(${-C[0]} ${-C[1]})`);const man=(x,y)=>[540+(x-C[0])*z,960+(y-C[1])*z];
 // dấu chấm than, vạch giật mình
 if(dung){const k=nay((T-K.do)/.2);o+=G(t(0,0,'!',230,'#ffd23e',900).replace('<text','<text stroke="#2b2233" stroke-width="16" paint-order="stroke"'),`translate(${man(800,620)[0]+230} 560) scale(${k}) rotate(12)`);for(let i=0;i<14;i++){const a=i/14*6.283+.2;o+=P(`M${540+Math.cos(a)*1300} ${900+S(a)*1300}L${540+Math.cos(a+.05)*1300} ${900+S(a+.05)*1300}L${540+Math.cos(a+.025)*(560+30*S(T*40+i))} ${900+S(a+.025)*(760+30*S(T*37+i*2))}Z`,'#2b2233aa')}}
 if(T>K.soi+.3&&T<q.b4.a-.06){const k=nay((T-K.soi-.35)/.25);o+=k>0?G(t(0,0,'Ơ… cái gì đây?',76,'#fff',900).replace('<text','<text stroke="#2b2233" stroke-width="20" stroke-linejoin="round" paint-order="stroke"'),`translate(540 1600) rotate(-3) scale(${k})`)+G(N('M0 120q50 -50 10 -110M-22 36L8 6L30 44','#ffd23e',18),`translate(540 ${1390+14*S(T*9)})`):''}
 for(const i of['b1','n1','b2','n2','b3','n3','b4','n4']){const l=q[i];if(T>l.a-.1&&T<l.tat){const nx=man(l.ai==='ba'?285:800,0)[0];o+=bong(l,T,cl(nx,150,930))}}
 // tên tập và thước đo túi áo
 const mo=T<q.b1.a-.3;if(mo){const k=nay(T/.4+.55)*(1-em(q.b1.a-.5,q.b1.a-.3,T));o+=G(R(-470,-150,940,300,'#c9202c',50)+R(-454,-134,908,268,'#d9303a',40)+t(0,-22,'MIỆNG TỪ CHỐI',88,'#fff',900)+t(0,84,'TAY MỞ TÚI',88,'#ffe08a',900),`translate(540 380) scale(${k}) rotate(-2)`)}
 else if(T<K.soi||T>q.b4.a-.06){const k=em(q.b1.a-.2,q.b1.a+.1,T);o+=`<g opacity="${k}">`+R(215,118,650,86,'#2b2233',43)+t(540,176,'Miệng từ chối, tay mở túi',40,'#ffe08a',900)+'</g>'}
 if(T>q.n1.a-.1&&T<K.soi){const lan=T<q.n2.a-.1?1:T<q.n3.a-.1?2:3,mv=mix(0,.3,em(q.n1.a+.35,q.n1.a+.8,T))+.35*em(q.n2.a,q.n2.a+.5,T)+.35*em(q.n3.a,q.n3.a+.5,T);o+=G(R(0,0,860,150,'#2b2233ee',34)+t(36,60,`Từ chối lần ${lan}`,42,'#fff',800,'T','start')+t(824,60,`Túi mở ${Math.round(mv*100)}%`,42,'#ffe08a',900,'T','end')+R(36,88,788,34,'#ffffff2e',17)+R(36,88,Math.max(34,788*mv),34,mv>.9?'#ff5b4d':'#3fae91',17),`translate(110 ${mix(2000,1590,nay((T-q.n1.a+.1)/.35))})`)}
 o+=phude(q.mo.vi,T,q.mo.a,q.mo.b);if(T>K.cuoi)o+=phude(q.ket.vi,T,q.ket.a,TT);
 return o}
function veHoc(T){const q=L_,c=['o1','o2','o3'],i=T<q.o2.a-.25?0:T<q.o3.a-.25?1:2,l=q[c[i]],lb=T>l.b+.1,het=(c[i+1]?q[c[i+1]].a-.25:K_.cuoi),vao=em(K_.hoc,K_.hoc+.3,T);let s=R(0,0,1080,1920,'#dcefe6');for(let k=0;k<12;k++){const a=k/12*6.283+T*.05;s+=P(`M540 1250L${540+Math.cos(a)*1700} ${1250+S(a)*1700}L${540+Math.cos(a+.26)*1700} ${1250+S(a+.26)*1700}Z`,'#cfe8dc')}
 s+=t(540,190,'ĐỌC THEO NAM',66,'#247562',900);for(let k=0;k<3;k++)s+=R(435+k*75,226,60,14,k<=i&&T>q.o1.a-.2?'#247562':'#9cc9b6',7);
 const nghe=lb;CHOP=(T%2.9)>2.78?1:0;const p=gN({nhin:[0,-.3],mi:nghe?'cuoi':'mim',may:[.5,0],trai:nghe?ha(-1):{...xua,g:-8},phai:nghe?{e:[265,-560],h:[196,-700],g:-24,k:'xoe',dx:0,dy:-20}:ha(1),nghieng:nghe?7:2*S(T*3)});p.noi=env(l,T);s+=G(nam(p),`translate(540 1905) scale(.9 ${.9*(1+.006*S(T*3))})`);
 if(T>q.o1.a-.25){const a=i?l.a-.25:q.o1.a-.25,k=nay((T-a)/.3),zh=[...l.zh],tl=cl((T-l.a)/(l.dai-.1))*zh.length,z=zh.length>2?178:195;s+=G(R(-490,-250,980,520,'#00000018',60)+R(-490,-262,980,520,'#fff',60)+zh.map((h,j)=>t((j-(zh.length-1)/2)*(z+22),-30,h,z,j<tl+.3?'#c9202c':'#d5d0d6',900,H)).join('')+t(0,80,l.py,76,'#6b6475',600)+t(0,190,l.vi,62,TOI,800),`translate(540 540) scale(${k})`);
  if(lb){const f=cl((T-l.b-.1)/(het-l.b-.25));s+=R(190,850,700,110,'#247562',55)+R(198,858,Math.max(94,684*f),94,'#3fae91',47)+t(540,925,'Đến lượt bạn!',56,'#fff',900)}}
 else s+=phude(q.on.vi,T,q.on.a,q.on.b+.3,540);
 return vao<1?`<g opacity="${vao}">${s}</g>`:s}
let SVG;function ve(T){if(!SVG){document.body.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${DEFS}<defs><g id="nen">${nen()}</g></defs><g id="v"></g></svg>`;SVG=document.getElementById('v')}
 const hoc=T>=K_.hoc&&T<K_.cuoi;SVG.innerHTML=(hoc&&T>K_.hoc+.3?'':veCanh(hoc?K_.hoc:T))+(hoc?veHoc(T):'')}
