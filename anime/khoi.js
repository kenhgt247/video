// THẾ GIỚI KHỐI: nhân vật đồ chơi khối vuông (đầu, thân, tay chân là hộp bo góc), mặt vẽ phẳng.
// Vai khối dùng chung máy vẽ nguoi3d.js: khoi:1 bật thân khối, tocK chọn kiểu tóc khối.
// tocK: 0 trọc, 1 tóc ngắn, 2 tóc gai, 3 tóc dài, 4 tóc buộc hai bên, 5 búi, 6 mũ lưỡi trai, 7 tóc vuốt cao, 8 hói hai bên, 9 rẽ ngôi lệch, 10 tóc ngắn mái bằng, 11 đuôi ngựa, 12 tóc xoăn
// tóc mềm (tạc lọn): 13 mái hất lệch, 14 tóc chĩa, 15 tóc dài suôn, 16 đuôi ngựa cao, 17 xoăn bồng, 18 búi có mái, 19 tóc rối, 20 buộc hai bên, 21 vuốt ngược
// pk (cộng dồn): 1 kính cận, 2 kính râm, 4 mũ lưỡi trai, 8 mũ len, 16 mũ phớt, 32 tai nghe, 64 ba lô, 128 khăn quàng, 256 túi đeo chéo; màu pkA (mũ, ba lô, khăn, túi), pkB (gọng kính, quai, dải mũ)
// mat: {khoi:1, nu, kinh (kính trắng), kinhDen (kính đen), ria (ria mép), seo (vết sẹo), gia}

// Mặt khối: mắt đen to có đốm sáng, lông mày dày, miệng to. Toạ độ 1024x1024 phủ trọn mặt trước của đầu.
function matKhoi(g,e,o){
 const E0=e;e=({chong:'ngac',tim:'cuoi',ngai:'buon',ngu:'lanh',dien:'gian',uam:'buon'})[e]||e;
 const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),bl=cl(1-(o.nham||0),.06,1),INK='#1d1a24',MIENG='#5a1424';
 const shock=e==='ngac'||e==='het',sad=e==='buon'||e==='khoc',angry=e==='gian',happy=e==='cuoi',smug=e==='vua',cold=e==='lanh';
 const nx=cl(o.nx||0,-1,1)*18,ny=cl(o.ny||0,-1,1)*14,Y=530,DX=168,m=cl(o.m||0,0,1);
 g.lineCap='round';g.lineJoin='round';
 // má hồng
 g.globalAlpha=o.nu?.34:.16;g.fillStyle='#ff7a6a';for(const s of[-1,1]){g.beginPath();g.ellipse(512+s*270,668,64,28,0,0,7);g.fill();}g.globalAlpha=1;
 for(const s of[-1,1]){
  const x=512+s*DX;
  // lông mày: [đầu trong, đầu ngoài] lệch so với gốc
  let bi=0,bo=0;if(angry){bi=30;bo=-12;}else if(sad){bi=-28;bo=10;}else if(shock){bi=bo=-34;}else if(smug&&s>0){bi=bo=-24;}else if(cold){bi=6;bo=6;}
  if(o.nhan&&m>.15){bi-=26*o.nhan;bo-=18*o.nhan;}
  g.strokeStyle=INK;g.lineWidth=34;g.beginPath();g.moveTo(512+s*(DX+72),Y-150+bo);g.lineTo(512+s*(DX-66),Y-150+bi);g.stroke();
  if(o.kinhDen||E0==='chong'||E0==='tim')continue;
  g.fillStyle=INK;
  if(happy&&bl>.4&&m<.5){g.lineWidth=28;g.beginPath();g.moveTo(x-44,Y+18);g.quadraticCurveTo(x,Y-58,x+44,Y+18);g.stroke();}
  else if(bl<.28){g.lineWidth=22;g.beginPath();g.moveTo(x-42,Y+6);g.quadraticCurveTo(x,Y+20,x+42,Y+6);g.stroke();}
  else if(shock){g.fillStyle='#fffaf2';g.beginPath();g.ellipse(x,Y,72,98*bl,0,0,7);g.fill();g.lineWidth=12;g.strokeStyle=INK;g.stroke();g.fillStyle=INK;g.beginPath();g.arc(x+nx*.6,Y+ny*.6,22,0,7);g.fill();}
  else{
   const h=(smug||cold?84:140)*bl,y0=Y-h/2+(smug||cold?22:0);
   g.beginPath();g.roundRect(x-42+nx,y0+ny,84,h,42);g.fill();
   if(smug||cold){g.lineWidth=18;g.beginPath();g.moveTo(x-56,y0+ny);g.lineTo(x+56,y0+ny);g.stroke();}
   g.fillStyle='#fffdf6';g.beginPath();g.arc(x-13+nx,y0+ny+30,16,0,7);g.fill();g.beginPath();g.arc(x+15+nx,y0+ny+h-30,7,0,7);g.fill();
  }
 }
 if(E0==='chong'&&!o.kinhDen){g.strokeStyle=INK;g.lineWidth=14;for(const s of[-1,1]){const x=512+s*DX;g.beginPath();for(let a=0;a<15;a+=.2){const r=6+a*5.2;g.lineTo(x+Math.cos(a*s)*r,Y+Math.sin(a*s)*r);}g.stroke();}}
 if(E0==='tim'&&!o.kinhDen){for(const s of[-1,1]){const x=512+s*DX,y=Y-10,k=70;g.fillStyle='#ff3d6e';g.strokeStyle=INK;g.lineWidth=10;g.beginPath();g.moveTo(x,y+k*.95);g.bezierCurveTo(x-k*1.5,y-k*.1,x-k*.65,y-k*1.15,x,y-k*.38);g.bezierCurveTo(x+k*.65,y-k*1.15,x+k*1.5,y-k*.1,x,y+k*.95);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.ellipse(x-k*.45,y-k*.35,14,9,-.6,0,7);g.fill();}}
 if(E0==='ngu'){g.fillStyle=INK;g.font='900 120px sans-serif';g.textAlign='center';g.fillText('z',830,260);g.font='900 80px sans-serif';g.fillText('z',900,170);}
 if(E0==='ngai'){g.globalAlpha=.5;g.fillStyle='#ff5a6a';for(const s of[-1,1]){g.beginPath();g.ellipse(512+s*250,650,120,46,0,0,7);g.fill();}g.globalAlpha=1;}
 if(E0==='dien'){const q=g.createLinearGradient(0,0,0,560);q.addColorStop(0,'rgba(255,30,30,.42)');q.addColorStop(1,'rgba(255,30,30,0)');g.fillStyle=q;g.fillRect(0,0,1024,560);}
 if(E0==='uam'){g.strokeStyle='rgba(70,80,170,.75)';g.lineWidth=12;for(let i=0;i<9;i++){const x=150+i*90;g.beginPath();g.moveTo(x,0);g.lineTo(x,180+(i%3)*60);g.stroke();}}
 if(o.kinhDen){
  for(const s of[-1,1]){const x=512+s*DX;g.fillStyle='#15131c';g.beginPath();g.roundRect(x-112,Y-72,224,144,34);g.fill();g.save();g.globalAlpha=.42;g.fillStyle='#ffffff';g.beginPath();g.moveTo(x-66,Y-72);g.lineTo(x-28,Y-72);g.lineTo(x-84,Y+72);g.lineTo(x-112,Y+72);g.lineTo(x-112,Y+12);g.fill();g.restore();}
  g.strokeStyle='#15131c';g.lineWidth=20;g.beginPath();g.moveTo(512-55,Y-20);g.lineTo(512+55,Y-20);g.stroke();
 }else if(o.kinh){g.strokeStyle=INK;g.lineWidth=13;for(const s of[-1,1]){g.beginPath();g.arc(512+s*DX,Y,88,0,7);g.stroke();}g.beginPath();g.moveTo(512-62,Y-12);g.lineTo(512+62,Y-12);g.stroke();}
 if(o.seo){g.strokeStyle='#8a3a3a';g.lineWidth=10;g.beginPath();g.moveTo(690,560);g.lineTo(790,690);g.stroke();for(const k of[0,1,2]){g.beginPath();g.moveTo(700+k*32,640-k*8);g.lineTo(745+k*32,608-k*8);g.stroke();}}
 // miệng
 const my=772;g.strokeStyle=INK;
 if(shock){const H=o.mh,R=!H?[40+18*m,52+30*m]:m<.1?[26,20]:H==='E'?[62+28*m,20+30*m]:H==='O'?[28+12*m,32+44*m]:[44+20*m,46+48*m];g.fillStyle=MIENG;g.beginPath();g.ellipse(512,my+12,R[0],R[1],0,0,7);g.fill();g.lineWidth=12;g.stroke();}
 else if(m>.1&&o.mh==='O'){const rx=(angry?44:36)+16*m,ry=26+52*m,p=new Path2D();p.ellipse(512,my+8,rx,ry,0,0,7);g.fillStyle=MIENG;g.fill(p);g.save();g.clip(p);g.fillStyle='#e8606a';g.beginPath();g.ellipse(512,my+8+ry*.8,rx*.8,ry*.45,0,0,7);g.fill();g.restore();g.lineWidth=13;g.stroke(p);}
 else if(m>.1&&(angry||sad||cold)){
  const W=58+30*m,h=18+62*m,p=new Path2D();p.moveTo(512-W,my+12);p.quadraticCurveTo(512,my-30,512+W,my+12);p.bezierCurveTo(512+W*.7,my+12+h,512-W*.7,my+12+h,512-W,my+12);
  g.fillStyle=MIENG;g.fill(p);g.save();g.clip(p);g.fillStyle='#fffaf2';g.fillRect(400,my-34,224,30);g.restore();g.lineWidth=13;g.stroke(p);
 }
 else if(m>.1||happy){
  const E_=o.mh==='E'&&m>.1,W=happy?118:E_?96+30*m:70+40*m,h=happy?Math.max(40,92*(o.mh?Math.max(m,.35):1)):E_?16+40*m:26+74*m,p=new Path2D();
  p.moveTo(512-W,my-20);p.quadraticCurveTo(512,my-8,512+W,my-20);p.bezierCurveTo(512+W*.8,my+h,512-W*.8,my+h,512-W,my-20);
  g.fillStyle=MIENG;g.fill(p);g.save();g.clip(p);g.fillStyle='#fffaf2';g.fillRect(380,my-40,264,34);g.fillStyle='#e8606a';g.beginPath();g.ellipse(512,my+h*.9,W*.55,30,0,0,7);g.fill();g.restore();
  g.lineWidth=13;g.stroke(p);
 }
 else if(sad){g.lineWidth=18;g.beginPath();g.moveTo(452,my+18);g.quadraticCurveTo(512,my-40,572,my+18);g.stroke();}
 else if(angry){g.lineWidth=18;g.beginPath();g.moveTo(444,my+6);g.quadraticCurveTo(512,my-20,580,my+6);g.stroke();}
 else if(smug){g.lineWidth=18;g.beginPath();g.moveTo(450,my+4);g.quadraticCurveTo(540,my+26,598,my-26);g.stroke();}
 else if(cold){g.lineWidth=18;g.beginPath();g.moveTo(464,my);g.lineTo(560,my);g.stroke();}
 else{g.lineWidth=18;g.beginPath();g.moveTo(444,my-14);g.quadraticCurveTo(512,my+46,580,my-14);g.stroke();}
 if(o.ria){const c=o.gia?'#9a98a6':'#3a2a2a';g.fillStyle=c;for(const s of[-1,1]){g.beginPath();g.moveTo(512,my-62);g.bezierCurveTo(512+s*50,my-96,512+s*130,my-80,512+s*150,my-30);g.bezierCurveTo(512+s*110,my-50,512+s*50,my-40,512,my-38);g.fill();}}
 // comic face marks: sweat drop (scared/sad), anger vein (angry), sparkles (thrilled), blush lines (laughing)
 if(shock||sad){const x=820,y=250;g.fillStyle='rgba(140,205,255,.95)';g.strokeStyle=INK;g.lineWidth=10;g.beginPath();g.moveTo(x,y-90);g.bezierCurveTo(x+60,y-10,x+56,y+60,x,y+62);g.bezierCurveTo(x-56,y+60,x-60,y-10,x,y-90);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.ellipse(x-14,y+18,10,18,-.3,0,7);g.fill();}
 if(angry){g.strokeStyle='#e0303a';g.lineWidth=20;const x=810,y=210;for(const[a,b]of[[[-1,-1],[-.3,-.3]],[[1,-1],[.3,-.3]],[[-1,1],[-.3,.3]],[[1,1],[.3,.3]]]){g.beginPath();g.moveTo(x+a[0]*56,y+a[1]*56);g.quadraticCurveTo(x,y,x+b[0]*56,y+b[1]*56);g.stroke();}}
 if(e==='het'){g.fillStyle='#fff7b0';g.strokeStyle=INK;g.lineWidth=6;for(const[x,y,r]of[[512-DX-100,Y-120,30],[512+DX+100,Y-110,26],[512+DX+60,Y+90,18]]){g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?r*.38:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}g.closePath();g.fill();g.stroke();}}
 if(happy||e==='het'){g.strokeStyle='rgba(230,90,100,.75)';g.lineWidth=9;for(const s of[-1,1])for(let k=0;k<3;k++){g.beginPath();g.moveTo(512+s*(235+k*30)-14,640);g.lineTo(512+s*(235+k*30)+6,700);g.stroke();}}
 if(e==='khoc'){g.fillStyle='rgba(110,190,240,.9)';for(const s of[-1,1]){g.beginPath();g.roundRect(512+s*DX-17,Y+50,34,420,17);g.fill();}}
 return FC;
}

// SÁU VAI KHỐI MẪU. Màu mỗi phần: [chỗ sáng, chỗ tối]
{
 const mk=(a,b)=>[a,b||mix(a,'#2a1a5a',.42)];
 const K=(id,ten,goi,o)=>VAI[id]={id,ten,goi,khoi:1,toc:9,da:['#ffd9a8','#c98a6a'],toc_:mk('#2a2230','#120e18'),co:mk('#f2f0ea'),giay:mk('#f4f2ec','#9a98b0'),quan:mk('#4a5470','#262a44'),aoK:'tron',...o,mat:{khoi:1,...(o.mat||{})}};
 K('khoi_toi','Tôi (khối)',['tôi khối','nhân vật chính khối','tôi (khối)'],
  {tocK:13,pk:64,pkA:mk('#e8453a','#8a2030'),pkB:mk('#2a2630'),toc_:mk('#34303c','#121016'),ao:mk('#3cc46a','#1c7448'),co:mk('#2a9a54'),quan:mk('#46506c','#232842'),giay:mk('#f4f2ec','#a29ab8'),giong:'Hải Đăng'});
 K('khoi_em_gai','Em gái (khối)',['em gái khối','em gái (khối)','bé khối'],
  {tocK:20,nu:1,pk:256,pkA:mk('#ffd23a','#c0841a'),pkB:mk('#b0386a'),toc_:mk('#7a4226','#3a1c14'),khan:mk('#ff6f9e','#b0386a'),ao:mk('#a77ae0','#5c3c9c'),co:mk('#fff4f8'),vay:.40,giay:mk('#ff8ab0','#b04a7a'),giong:'Quỳnh Anh',sc:.78,mat:{nu:1}});
 K('khoi_ban_than','Bạn thân (khối)',['bạn thân khối','bạn thân (khối)'],
  {tocK:17,pk:32,pkA:mk('#ffd23a','#c0841a'),pkB:mk('#e8b020','#9a6a14'),toc_:mk('#2a2026','#100a0e'),da:['#eab084','#a06248'],khan:mk('#ffd23a','#c0841a'),ao:mk('#3a8ae8','#1f4c9e'),co:mk('#ffffff','#a8b0d8'),quan:mk('#c9a86e','#806844'),giay:mk('#e8453a','#8a2030'),giong:'Quốc Tuấn',sc:1.02});
 K('khoi_me','Mẹ (khối)',['mẹ khối','mẹ (khối)'],
  {tocK:18,nu:1,toc_:mk('#3a2626','#1a1012'),ao:mk('#e8604a','#a23a3a'),aoK:'hoa',co:mk('#f8e8d8'),tapde:1,tap:mk('#f6ecd2','#b0a07c'),quan:mk('#3a3a5a','#1e1e34'),giay:mk('#6a4a3a'),giong:'Đoan Trang',sc:.96,mat:{nu:1}});
 K('khoi_ke_xau','Kẻ xấu (khối)',['kẻ xấu khối','kẻ xấu (khối)','trùm khối'],
  {tocK:21,toc_:mk('#1a1a22','#060608'),da:['#f0c8a0','#a87866'],ao:mk('#2c2c38','#101018'),aoK:'ca_vat',co:mk('#e8e8f0'),taydai:1,quan:mk('#24242e','#0e0e16'),giay:mk('#1a1a22','#060608'),giong:'Adam bựa',sc:1.06,pk:18,pkA:mk('#3a3a48','#16161e'),pkB:mk('#15131c'),mat:{seo:1}});
 K('khoi_ong_chu','Ông chủ (khối)',['ông chủ khối','ông chủ (khối)','sếp khối'],
  {tocK:21,toc_:mk('#b4b2bf','#6a687e'),bung:.16,ao:mk('#4a5a8a','#24305a'),aoK:'vest',co:mk('#fbfbff'),taydai:1,quan:mk('#2e3550','#161a30'),giay:mk('#3a2a2a','#1a1010'),giong:'Phạm Tuyên',sc:1.06,pk:1,pkB:mk('#d8b04a','#8a6a2a'),mat:{ria:1,gia:1}});
}

// THẾ GIỚI: khối — mọi vai trong kịch bản đổi thành nhân vật khối.
// Tên gọi quen (tôi, em gái, bạn thân, mẹ, kẻ xấu, ông chủ) lấy vai mẫu; vai khác giữ màu áo, đổi thân và mặt sang khối.
const KHOI_GOI=[[/^(tôi|mình|tớ)$|nhân vật chính/,'khoi_toi'],[/em gái|bé gái/,'khoi_em_gai'],[/bạn thân|^bạn( nam)?$/,'khoi_ban_than'],[/^(mẹ|má)\b/,'khoi_me'],[/kẻ xấu|trùm|phản diện|kẻ gian/,'khoi_ke_xau'],[/ông chủ|sếp|giám đốc/,'khoi_ong_chu']];
const MO_VAI={}; // tên vai -> lời tả trong dòng VAI, để đọc phụ kiện (đeo kính, đội mũ len, ba lô...)
const PK_TU=[[/kính râm|kính đen|kính mát/,2],[/kính/,1],[/mũ len|nón len/,8],[/mũ phớt|mũ cao bồi|nón phớt/,16],[/mũ lưỡi trai|mũ kết|nón kết|mũ|nón/,4],[/tai nghe/,32],[/ba lô|balo|cặp sách/,64],[/khăn quàng|khăn/,128],[/túi đeo|túi xách|túi/,256]];
function pkTu(s){s=(s||'').normalize('NFC').toLowerCase();let p=0,hat=0;for(const[r,b]of PK_TU)if(r.test(s)){if(b===1&&p&2)continue;if(b&28){if(hat)continue;hat=1;}p|=b;s=s.replace(r,' ');}return p;}
function khoiHoa(id,mo){
 const pt=pkTu(mo),k='khoi_'+id+(pt?'_'+pt:'');if(VAI[k])return k;const v=VAI[id]||VAI.nam,nu=!!v.nu,h=[...id].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
 const T=nu?[15,16,18,20,15,16]:[13,14,17,19,21,6],tk=T[h%T.length],khan=v.khan||(tk===6?['#e8453a','#8a2030']:['#ff6f9e','#b0386a']),m=v.mat||{};
 let pk=pt||((m.kinh?1:0)|(m.kinhDen?2:0)|(v.mu&&tk!==6?4:0));if(pk&28&&tk===6)pk&=~4;if(!pk){const P=[0,0,1,tk===6?0:4,tk===6?0:8,32,64,128,256];pk=P[(h>>>3)%P.length];}
 const MAU=[['#e8453a','#8a2030'],['#3a8ae8','#1f4c9e'],['#ffd23a','#c0841a'],['#3cc46a','#1c7448'],['#a77ae0','#5c3c9c']];
 VAI[k]={...v,id:k,ten:(v.ten||id)+' (khối)',goi:[],tu:1,khoi:1,toc:9,tocK:tk,khan,pk,pkA:MAU[(h>>>6)%MAU.length],pkB:['#2a2630','#0e0c12'],mat:{...m,kinh:0,kinhDen:0,khoi:1,nu:nu?1:0}};return k;}
function khoiVai(kb){
 kb.thieu=kb.thieu.filter(x=>x.loai!=='nguoi'); // vai nào cũng đổi sang khối được, không cần vẽ thêm người
 const da=new Set(Object.values(kb.vai).filter(id=>VAI[id]&&VAI[id].khoi));
 for(const[a,id]of Object.entries(kb.vai)){if(VAI[id]&&VAI[id].khoi)continue;
  const L=[a,(VAI[id]||{}).ten||''].map(x=>x.normalize('NFC').toLowerCase().trim()),m=KHOI_GOI.find(([r,k])=>!da.has(k)&&L.some(x=>r.test(x)));
  const k=m?m[1]:khoiHoa(id,MO_VAI[a]);da.add(k);kb.vai[a]=k;}}

// Áo in hoạ tiết cho vai khối. Tấm vải 2048x1024: mặt trước nằm trong x 293..731, y 113..920 (giữa ngực ~ y 380).
const AO_KHOI={
 khoi_set(g){g.fillStyle='#ffd23a';g.beginPath();g.arc(512,380,118,0,7);g.fill();g.lineWidth=14;g.strokeStyle='#1c5a3a';g.stroke();g.fillStyle='#1d1a24';g.beginPath();[[540,282],[452,398],[506,398],[478,480],[574,352],[516,352]].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();
  g.fillStyle='rgba(255,255,255,.85)';g.fillRect(300,860,430,22);},
 khoi_tim(g){const R=(x,y,s,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x,y+s*.9);g.bezierCurveTo(x-s*1.4,y-s*.1,x-s*.6,y-s*1.1,x,y-s*.35);g.bezierCurveTo(x+s*.6,y-s*1.1,x+s*1.4,y-s*.1,x,y+s*.9);g.fill();};
  for(let i=0;i<26;i++){const x=320+(i*97)%400,y=160+((i*53)%9)*80;R(x,y,16,'rgba(255,240,250,.75)');}R(512,400,92,'#ff5d8f');g.lineWidth=10;g.strokeStyle='#7a2a5a';g.stroke();R(512,392,40,'#fff4f8');
  g.fillStyle='#fff4f8';for(const x of[490,534])for(const y of[180,240]){g.beginPath();g.arc(x,y,10,0,7);g.fill();}},
 khoi_soc(g){for(let y=520;y<900;y+=92){g.fillStyle='rgba(255,255,255,.88)';g.fillRect(280,y,470,40);}g.font='bold 250px sans-serif';g.textAlign='center';g.textBaseline='middle';g.save();g.translate(512,360);g.scale(-1,1);g.fillStyle='#ffd23a';g.fillText('7',0,0);g.lineWidth=12;g.strokeStyle='#1f2a5e';g.strokeText('7',0,0);g.restore();
  g.save();g.translate(1536,420);g.font='bold 320px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffd23a';g.fillText('7',0,0);g.restore();}};
{const cu=aoCua;aoCua=id=>{const k=(VAI[id]||{}).aoK;if(!AO_KHOI[k])return cu(id);if(_AO[k])return _AO[k];const c=cvs(2048,1024),g=c.getContext('2d');AO_KHOI[k](g);return _AO[k]=c;};}
VAI.khoi_toi.aoK='khoi_set';VAI.khoi_em_gai.aoK='khoi_tim';VAI.khoi_ban_than.aoK='khoi_soc';
