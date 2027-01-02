// THẾ GIỚI KHỐI: nhân vật đồ chơi khối vuông (đầu, thân, tay chân là hộp bo góc), mặt vẽ phẳng.
// Vai khối dùng chung máy vẽ nguoi3d.js: khoi:1 bật thân khối, tocK chọn kiểu tóc khối.
// tocK: 0 trọc, 1 tóc ngắn, 2 tóc gai, 3 tóc dài, 4 tóc buộc hai bên, 5 búi, 6 mũ lưỡi trai, 7 tóc vuốt cao, 8 hói hai bên, 9 rẽ ngôi lệch, 10 tóc ngắn mái bằng, 11 đuôi ngựa, 12 tóc xoăn
// tóc mềm (tạc lọn): 13 mái hất lệch, 14 tóc chĩa, 15 tóc dài suôn, 16 đuôi ngựa cao, 17 xoăn bồng, 18 búi có mái, 19 tóc rối, 20 buộc hai bên, 21 vuốt ngược, 22 rẽ ngôi giữa, 23 xoăn ngắn (uốn), 24 mào gà
// pk (cộng dồn): 1 kính cận, 2 kính râm, 4 mũ lưỡi trai, 8 mũ len, 16 mũ phớt, 32 tai nghe, 64 ba lô, 128 khăn quàng, 256 túi đeo chéo, 512 nón lá, 1024 mũ bảo hiểm, 2048 băng đô; màu pkA (mũ, ba lô, khăn, túi), pkB (gọng kính, quai, dải mũ)
// mat: {khoi:1, nu, kinh (kính trắng), kinhDen (kính đen), ria (1 ria vểnh, 2 ria dày), rau (1 lún phún, 2 quai nón, 3 râu dê), mauRau, mauMat, seo (vết sẹo), gia}
// vanK (hoạ tiết áo, màu thứ hai là màu cổ áo co): 1 kẻ ngang, 2 caro, 3 chấm bi, 4 sọc nhỏ dọc, 5 sọc chéo; cộng 16 = cổ áo bẻ

// Mặt khối: mắt to có tròng màu và hai đốm sáng, mí mắt theo cảm xúc, lông mày dày vuốt nhọn, miệng to nhiều hình.
// Toạ độ 1024x1024 phủ trọn mặt trước của đầu. mat: rau 1 râu lún phún, 2 râu quai nón, 3 râu dê; ria 1 ria vểnh, 2 ria dày; mauRau, mauMat.
function matKhoi(g,e,o){
 const E0=e;e=({dau:'ngac',dau2:'ngac',chong:'ngac',tim:'cuoi',ngai:'buon',ngu:'lanh',dien:'gian',uam:'buon'})[e]||e;
 const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),bl=cl(1-(o.nham||0),.06,1),INK='#1d1a24',MIENG='#5a1424',RANG='#fffaf2',LUOI='#e8606a';
 const cheer=e==='het',shock=e==='ngac',sad=e==='buon'||e==='khoc',angry=e==='gian',happy=e==='cuoi'||cheer,   /* cheering is joy (^^ eyes, big grin), never surprise */
 smug=e==='vua',cold=e==='lanh';
 const nx=cl(o.nx||0,-1,1)*20,ny=cl(o.ny||0,-1,1)*16,Y=556,DX=182,RX=60,RY=90,m=cl(o.m||0,0,1),nh=o.nhan&&m>.15?o.nhan:0;
 const rau=o.mauRau||(o.gia?'#a8a6b4':'#3a2a2a');
 g.lineCap='round';g.lineJoin='round';
 // painted beard sits under everything else (toy-figure style)
 if(o.rau){g.fillStyle=rau;const p=new Path2D();
  if(o.rau===1){g.globalAlpha=.26;p.moveTo(110,640);p.lineTo(120,830);p.quadraticCurveTo(170,1010,512,1020);p.quadraticCurveTo(854,1010,904,830);p.lineTo(914,640);p.quadraticCurveTo(880,740,760,760);p.quadraticCurveTo(512,700,264,760);p.quadraticCurveTo(144,740,110,640);g.fill(p);g.globalAlpha=.5;
   for(let i=0;i<70;i++){const a=i*2.39996,r=.35+.6*((i*37)%70)/70,x=512+Math.cos(a)*330*r,y=900+Math.sin(a)*100*r;if(Math.abs(x-512)<150&&y<860)continue;g.beginPath();g.arc(x,y,5,0,7);g.fill();}g.globalAlpha=1;}
  else if(o.rau===2){p.moveTo(96,560);p.lineTo(104,830);p.quadraticCurveTo(150,1018,512,1024);p.quadraticCurveTo(874,1018,920,830);p.lineTo(928,560);p.lineTo(860,560);p.quadraticCurveTo(856,748,700,760);p.quadraticCurveTo(512,716,324,760);p.quadraticCurveTo(168,748,164,560);p.closePath();p.ellipse(512,822,118,66,0,0,7);g.fill(p,'evenodd');g.strokeStyle='rgba(29,26,36,.45)';g.lineWidth=8;g.stroke(p);
   g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=8;for(let i=0;i<9;i++){const x=200+i*78;g.beginPath();g.moveTo(x,900+Math.abs(x-512)*-.2);g.lineTo(x+(x<512?-14:14),960+Math.abs(x-512)*-.25);g.stroke();}}
  else{p.moveTo(430,868);p.quadraticCurveTo(512,850,594,868);p.quadraticCurveTo(600,960,512,1004);p.quadraticCurveTo(424,960,430,868);g.fill(p);}
 }
 // Group 12: close-up facial emotion accents (gloom forehead gradient, anger temple vein, cheering cheek stars)
 if(E0==='uam'||e==='khoc'){const gr=g.createLinearGradient(0,160,0,560);gr.addColorStop(0,'rgba(32,18,64,.42)');gr.addColorStop(1,'rgba(32,18,64,0)');g.fillStyle=gr;g.fillRect(0,160,1024,400);}
 if(angry||E0==='dien'){g.save();g.translate(778,285);g.strokeStyle='#ff2e43';g.lineWidth=14;g.lineCap='round';for(let i=0;i<4;i++){g.save();g.rotate(i*1.5708+.32);g.beginPath();g.moveTo(14,14);g.quadraticCurveTo(32,32,50,14);g.stroke();g.restore();}g.restore();}
 // cheeks
 g.globalAlpha=o.nu?.40:.20;g.fillStyle='#ff7a6a';for(const s of[-1,1]){g.beginPath();g.ellipse(512+s*286,706,70,32,0,0,7);g.fill();}g.globalAlpha=1;
 if(cheer){g.fillStyle='#ffd43b';g.strokeStyle=INK;g.lineWidth=6;for(const s of[-1,1]){const sx=512+s*296,sy=690;g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?14:32;i?g.lineTo(sx+Math.cos(a)*r,sy+Math.sin(a)*r):g.moveTo(sx+Math.cos(a)*r,sy+Math.sin(a)*r);}g.closePath();g.fill();g.stroke();}}
 for(const s of[-1,1]){
  const x=512+s*DX;
  // brows: offsets of the inner and outer end, plus how much the middle arches up
  let bi=0,bo=0,ar=12;
  if(angry){bi=56;bo=-30;ar=-6;}else if(sad){bi=-48;bo=22;ar=4;}else if(shock){bi=bo=-56;ar=26;}else if(happy){bi=bo=-16;ar=18;}
  else if(smug){if(s>0){bi=bo=-40;ar=22;}else{bi=12;bo=8;ar=2;}}else if(cold){bi=14;bo=8;ar=0;}
  if(sad&&o.may)bi-=20*o.may;if(nh){bi-=32*nh;bo-=22*nh;ar+=8*nh;}
  const by=Y-RY-78+ny*.3,xi=512+s*(DX-84),xo=512+s*(DX+86),yi=by+bi,yo=by+bo,xm=(xi+xo)/2,ym=(yi+yo)/2-ar*1.6;
  g.fillStyle=o.mauRau&&!o.gia?rau:INK;g.beginPath();g.moveTo(xi,yi-24);g.quadraticCurveTo(xm,ym-20,xo,yo-10);g.quadraticCurveTo(xo+s*16,yo+2,xo-s*4,yo+9);g.quadraticCurveTo(xm,ym+22,xi,yi+24);g.quadraticCurveTo(xi-s*14,yi,xi,yi-24);g.fill();
  if(o.kinhDen||E0==='chong'||E0==='tim'||E0==='dau'||E0==='dau2')continue;
  g.fillStyle=INK;g.strokeStyle=INK;
  if(happy&&bl>.4&&(m<.5||cheer)){g.lineWidth=30;g.beginPath();g.moveTo(x-56,Y+24);g.quadraticCurveTo(x,Y-78,x+56,Y+24);g.stroke();if(o.nu){g.lineWidth=12;g.beginPath();g.moveTo(x+s*50,Y-4);g.lineTo(x+s*82,Y-26);g.stroke();}}
  else if(bl<.28){g.lineWidth=24;g.beginPath();g.moveTo(x-50,Y+8);g.quadraticCurveTo(x,Y+28,x+50,Y+8);g.stroke();}
  else if(shock){const ry=(RY+16)*bl;g.fillStyle='#fffaf2';g.beginPath();g.ellipse(x,Y,RX+18,ry,0,0,7);g.fill();g.lineWidth=13;g.stroke();
   g.fillStyle=INK;g.beginPath();g.arc(x+nx*.6,Y+ny*.6,26,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+nx*.6-9,Y+ny*.6-10,8,0,7);g.fill();}
  else{
   // lid line (inner / outer height) clips the top of the eye: angry slants in, sad slants out, smug and cold half closed
   const top=Y-RY-20;let li=top,lo=top;
   if(angry){li=Y-RY*.28;lo=Y-RY*.86;}else if(sad){li=Y-RY*.82;lo=Y-RY*.30;}else if(smug||cold){li=lo=Y-RY*.12;}
   if(nh&&angry){li-=RY*.2*nh;}
   const ry=RY*bl,cy=Y+(RY-ry)*.55,ex=x+nx*.25,ox=x+s*(RX+26);
   g.save();g.beginPath();g.moveTo(x-s*(RX+26),li);g.lineTo(ox,lo);g.lineTo(ox,Y+RY+40);g.lineTo(x-s*(RX+26),Y+RY+40);g.closePath();g.clip();
   const eye=new Path2D();eye.ellipse(ex,cy,RX,ry,0,0,7);g.fillStyle='#231b2b';g.fill(eye);
   g.save();g.clip(eye);
   g.fillStyle=o.mauMat||'#6a4430';g.beginPath();g.ellipse(ex+nx*.5,cy+ry*.34+ny*.5,RX*.86,ry*.62,0,0,7);g.fill();
   g.fillStyle='#160f1c';g.beginPath();g.ellipse(ex+nx*.6,cy+ry*.16+ny*.6,RX*.46,ry*.46,0,0,7);g.fill();
   g.fillStyle='#fffdf6';g.beginPath();g.ellipse(ex-20+nx*.4,cy-ry*.40+ny*.4,22,24*Math.min(1,bl*1.4),0,0,7);g.fill();g.beginPath();g.arc(ex+24+nx*.4,cy+ry*.46+ny*.4,10,0,7);g.fill();
   g.restore();
   if(li>top||lo>top){g.lineWidth=16;g.beginPath();g.moveTo(x-s*(RX+14),li+(lo-li)*.1);g.lineTo(x+s*(RX+14),lo-(lo-li)*.1);g.stroke();}
   g.restore();
   if(o.nu&&lo<=top+1){g.lineWidth=11;for(const k of[0,1]){g.beginPath();g.moveTo(x+s*(RX*.62+k*16),cy-ry*.78+k*18);g.lineTo(x+s*(RX+18+k*14),cy-ry*.98+k*20);g.stroke();}}
  }
 }
 if(E0==='chong'&&!o.kinhDen){g.strokeStyle=INK;g.lineWidth=14;for(const s of[-1,1]){const x=512+s*DX;g.beginPath();for(let a=0;a<15;a+=.2){const r=6+a*5.6;g.lineTo(x+Math.cos(a*s)*r,Y+Math.sin(a*s)*r);}g.stroke();}}
 // hit in the face: squeezed >< eyes and one swollen red cheek (dau: left of the picture, dau2: right)
 if(E0==='dau'||E0==='dau2'){const sd=E0==='dau2'?1:-1;g.save();g.globalAlpha=.78;g.fillStyle='#ff4a5a';g.beginPath();g.ellipse(512+sd*292,690,150,118,sd*.2,0,7);g.fill();g.globalAlpha=.9;g.strokeStyle='#d8283c';g.lineWidth=10;g.stroke();g.globalAlpha=.85;g.fillStyle='#fff';g.beginPath();g.ellipse(512+sd*250,650,30,18,-.5,0,7);g.fill();g.restore();
  if(!o.kinhDen){g.strokeStyle=INK;g.lineWidth=28;g.lineCap='round';g.lineJoin='round';for(const s of[-1,1]){const x=512+s*DX;g.beginPath();g.moveTo(x-s*52,Y-56);g.lineTo(x+s*42,Y);g.lineTo(x-s*52,Y+56);g.stroke();}}}
 if(E0==='tim'&&!o.kinhDen){for(const s of[-1,1]){const x=512+s*DX,y=Y-10,k=76;g.fillStyle='#ff3d6e';g.strokeStyle=INK;g.lineWidth=10;g.beginPath();g.moveTo(x,y+k*.95);g.bezierCurveTo(x-k*1.5,y-k*.1,x-k*.65,y-k*1.15,x,y-k*.38);g.bezierCurveTo(x+k*.65,y-k*1.15,x+k*1.5,y-k*.1,x,y+k*.95);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.ellipse(x-k*.45,y-k*.35,14,9,-.6,0,7);g.fill();}}
 if(E0==='ngu'){g.fillStyle=INK;g.font='900 120px sans-serif';g.textAlign='center';g.fillText('z',830,240);g.font='900 80px sans-serif';g.fillText('z',900,150);}
 if(E0==='ngai'){g.globalAlpha=.5;g.fillStyle='#ff5a6a';for(const s of[-1,1]){g.beginPath();g.ellipse(512+s*262,690,124,48,0,0,7);g.fill();}g.globalAlpha=1;}
 if(E0==='dien'){const q=g.createLinearGradient(0,0,0,560);q.addColorStop(0,'rgba(255,30,30,.42)');q.addColorStop(1,'rgba(255,30,30,0)');g.fillStyle=q;g.fillRect(0,0,1024,560);}
 if(E0==='uam'){g.strokeStyle='rgba(70,80,170,.75)';g.lineWidth=12;for(let i=0;i<9;i++){const x=150+i*90;g.beginPath();g.moveTo(x,0);g.lineTo(x,180+(i%3)*60);g.stroke();}}
 if(o.kinhDen){
  for(const s of[-1,1]){const x=512+s*DX;g.fillStyle='#15131c';g.beginPath();g.roundRect(x-116,Y-76,232,152,36);g.fill();g.save();g.globalAlpha=.42;g.fillStyle='#ffffff';g.beginPath();g.moveTo(x-70,Y-76);g.lineTo(x-30,Y-76);g.lineTo(x-88,Y+76);g.lineTo(x-116,Y+76);g.lineTo(x-116,Y+12);g.fill();g.restore();}
  g.strokeStyle='#15131c';g.lineWidth=20;g.beginPath();g.moveTo(512-55,Y-20);g.lineTo(512+55,Y-20);g.stroke();
 }else if(o.kinh){g.fillStyle='rgba(220,245,255,.16)';for(const s of[-1,1]){g.beginPath();g.arc(512+s*DX,Y,100,0,7);g.fill();}g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=8;g.lineCap='round';for(const s of[-1,1]){g.beginPath();g.arc(512+s*DX,Y,76,-2.5,-1.75);g.stroke();}g.strokeStyle=INK;g.lineWidth=17;for(const s of[-1,1]){g.beginPath();g.arc(512+s*DX,Y,100,0,7);g.stroke();}g.beginPath();g.moveTo(512-82,Y-12);g.lineTo(512+82,Y-12);g.stroke();}
 if(o.seo){g.strokeStyle='#8a3a3a';g.lineWidth=10;g.beginPath();g.moveTo(700,600);g.lineTo(800,730);g.stroke();for(const k of[0,1,2]){g.beginPath();g.moveTo(710+k*32,680-k*8);g.lineTo(755+k*32,648-k*8);g.stroke();}}
 // mouth: one filled shape (top edge, corners, bottom curve) with teeth and tongue clipped inside
 const my=818;g.strokeStyle=INK;
 const mo=(W,y0,top,H,tr,br,lu)=>{const p=new Path2D();p.moveTo(512-W,my+y0);p.quadraticCurveTo(512,my+y0+top,512+W,my+y0);p.bezierCurveTo(512+W*.82,my+y0+H,512-W*.82,my+y0+H,512-W,my+y0);
  g.fillStyle=MIENG;g.fill(p);g.save();g.clip(p);g.fillStyle=RANG;if(tr){const tm=my+y0+top/2;g.fillRect(512-W,tm-80,2*W,80+tr);}if(br){g.fillRect(512-W,my+y0+H*.75-br,2*W,200);}
  if(lu){g.fillStyle=LUOI;g.beginPath();g.ellipse(512,my+y0+H*.78,W*.56,Math.max(16,H*.32),0,0,7);g.fill();}g.restore();g.lineWidth=14;g.stroke(p);};
 if(shock){const H=o.mh,R=!H?[48+22*m,64+36*m]:m<.1?[32,26]:H==='E'?[76+32*m,26+36*m]:H==='O'?[34+14*m,40+54*m]:[54+24*m,56+58*m];const p=new Path2D();p.ellipse(512,my+14,R[0],R[1],0,0,7);g.fillStyle=MIENG;g.fill(p);g.save();g.clip(p);g.fillStyle=LUOI;g.beginPath();g.ellipse(512,my+14+R[1]*.85,R[0]*.7,R[1]*.45,0,0,7);g.fill();g.restore();g.lineWidth=14;g.stroke(p);}
 else if(m>.1&&o.mh==='O'){const rx=(angry?54:44)+18*m,ry=32+62*m,p=new Path2D();p.ellipse(512,my+10,rx,ry,0,0,7);g.fillStyle=MIENG;g.fill(p);g.save();g.clip(p);g.fillStyle=LUOI;g.beginPath();g.ellipse(512,my+10+ry*.8,rx*.8,ry*.45,0,0,7);g.fill();g.restore();g.lineWidth=14;g.stroke(p);}
 else if(m>.1&&angry){const W=74+40*m,H=44+92*m,y0=my-14,p=new Path2D();p.moveTo(512-W,y0+10);p.quadraticCurveTo(512,y0-22,512+W,y0+10);p.quadraticCurveTo(512+W*.98,y0+H*.7,512+W*.72,y0+H);p.lineTo(512-W*.72,y0+H);p.quadraticCurveTo(512-W*.98,y0+H*.7,512-W,y0+10);
  g.fillStyle=MIENG;g.fill(p);g.save();g.clip(p);g.fillStyle=LUOI;g.beginPath();g.ellipse(512,y0+H,W*.55,H*.32,0,0,7);g.fill();g.fillStyle=RANG;g.fillRect(400,y0-30,224,30+Math.min(24,H*.24));g.fillRect(400,y0+H-Math.min(18,H*.16),224,40);g.restore();g.lineWidth=14;g.stroke(p);} // shout
 else if(m>.1&&(sad||cold))mo(70+34*m,22,-44,22+70*m,14,0,1); // sad talk: corners down
 else if(m>.1||happy){const E_=o.mh==='E'&&m>.1,W=cheer?150:happy?136:E_?118+34*m:92+48*m,H=cheer?Math.max(104,130*(o.mh?Math.max(m,.6):1)):happy?Math.max(52,112*(o.mh?Math.max(m,.35):1)):E_?22+48*m:32+90*m;mo(W,-24,14,H,12,0,1);}
 else if(e==='khoc'){g.lineWidth=20;g.beginPath();g.moveTo(436,my+26);for(let i=1;i<=6;i++)g.lineTo(436+i*25.3,my+26-(i%2?24:6)-(i>1&&i<5?14:0));g.stroke();}
 else if(sad){g.lineWidth=20;g.beginPath();g.moveTo(438,my+24);g.quadraticCurveTo(512,my-46,586,my+24);g.stroke();}
 else if(angry){g.lineWidth=20;g.beginPath();g.moveTo(430,my+8);g.quadraticCurveTo(512,my-24,594,my+8);g.stroke();}
 else if(smug){g.lineWidth=20;g.beginPath();g.moveTo(440,my+4);g.quadraticCurveTo(548,my+30,612,my-32);g.stroke();}
 else if(cold){g.lineWidth=20;g.beginPath();g.moveTo(456,my);g.lineTo(572,my);g.stroke();}
 else{g.lineWidth=20;g.beginPath();g.moveTo(426,my-18);g.quadraticCurveTo(512,my+56,598,my-18);g.stroke();}
 if(o.ria){g.fillStyle=rau;if(o.ria===2){g.beginPath();g.roundRect(512-118,my-86,236,50,24);g.fill();g.fillStyle='rgba(0,0,0,.16)';for(let i=-3;i<=3;i++)g.fillRect(512+i*30-3,my-80,6,36);}
  else for(const s of[-1,1]){g.beginPath();g.moveTo(512,my-70);g.bezierCurveTo(512+s*56,my-108,512+s*146,my-90,512+s*168,my-34);g.bezierCurveTo(512+s*122,my-56,512+s*56,my-46,512,my-44);g.fill();}}
 // comic face marks: sweat drop (scared/sad), anger vein (angry), sparkles (thrilled), blush lines (laughing)
 if(shock||sad){const x=846,y=360;g.fillStyle='rgba(140,205,255,.95)';g.strokeStyle=INK;g.lineWidth=10;g.beginPath();g.moveTo(x,y-90);g.bezierCurveTo(x+60,y-10,x+56,y+60,x,y+62);g.bezierCurveTo(x-56,y+60,x-60,y-10,x,y-90);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.ellipse(x-14,y+18,10,18,-.3,0,7);g.fill();}
 if(angry){g.strokeStyle='#e0303a';g.lineWidth=18;const x=840,y=330;for(const[a,b]of[[[-1,-1],[-.3,-.3]],[[1,-1],[.3,-.3]],[[-1,1],[-.3,.3]],[[1,1],[.3,.3]]]){g.beginPath();g.moveTo(x+a[0]*56,y+a[1]*56);g.quadraticCurveTo(x,y,x+b[0]*56,y+b[1]*56);g.stroke();}}
 if(e==='het'){g.fillStyle='#fff7b0';g.strokeStyle=INK;g.lineWidth=6;for(const[x,y,r]of[[512-DX-110,Y-130,30],[512+DX+110,Y-120,26],[512+DX+70,Y+100,18]]){g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?r*.38:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}g.closePath();g.fill();g.stroke();}}
 if(happy||e==='het'){g.strokeStyle='rgba(230,90,100,.75)';g.lineWidth=9;for(const s of[-1,1])for(let k=0;k<3;k++){g.beginPath();g.moveTo(512+s*(250+k*30)-14,676);g.lineTo(512+s*(250+k*30)+6,736);g.stroke();}}
 if(e==='khoc'){g.fillStyle='rgba(110,190,240,.9)';for(const s of[-1,1]){g.beginPath();g.roundRect(512+s*DX-18,Y+60,36,400,18);g.fill();}}
 return FC;
}

// SÁU VAI KHỐI MẪU. Màu mỗi phần: [chỗ sáng, chỗ tối]
{
 const mk=(a,b)=>[a,b||mix(a,'#2a1a5a',.42)];
 const K=(id,ten,goi,o)=>VAI[id]={id,ten,goi,khoi:1,toc:9,da:['#ffd9a8','#c98a6a'],toc_:mk('#2a2230','#120e18'),co:mk('#f2f0ea'),giay:mk('#f4f2ec','#9a98b0'),quan:mk('#4a5470','#262a44'),aoK:'tron',...o,mat:{khoi:1,...(o.mat||{})}};
 K('khoi_toi','Tôi (khối)',['tôi khối','nhân vật chính khối','tôi (khối)'],
  {tocK:13,pk:64,pkA:mk('#e8453a','#8a2030'),pkB:mk('#2a2630'),toc_:mk('#34303c','#121016'),ao:mk('#3cc46a','#1c7448'),co:mk('#2a9a54'),quan:mk('#46506c','#232842'),giay:mk('#f4f2ec','#a29ab8'),giong:'Hải Đăng'});
 K('khoi_em_gai','Em gái (khối)',['em gái khối','em gái (khối)','bé khối'],
  {tocK:20,nu:1,pk:256,pkA:mk('#ffd23a','#c0841a'),pkB:mk('#b0386a'),toc_:mk('#7a4226','#3a1c14'),khan:mk('#ff6f9e','#b0386a'),ao:mk('#a77ae0','#5c3c9c'),co:mk('#fff4f8'),vanK:3,vay:.40,giay:mk('#ff8ab0','#b04a7a'),giong:'Quỳnh Anh',sc:.78,mat:{nu:1}});
 K('khoi_ban_than','Bạn thân (khối)',['bạn thân khối','bạn thân (khối)'],
  {tocK:17,pk:32,pkA:mk('#ffd23a','#c0841a'),pkB:mk('#e8b020','#9a6a14'),toc_:mk('#2a2026','#100a0e'),da:['#eab084','#a06248'],khan:mk('#ffd23a','#c0841a'),ao:mk('#3a8ae8','#1f4c9e'),co:mk('#ffffff','#a8b0d8'),vanK:1,quan:mk('#c9a86e','#806844'),giay:mk('#e8453a','#8a2030'),giong:'Quốc Tuấn',sc:1.02});
 K('khoi_me','Mẹ (khối)',['mẹ khối','mẹ (khối)'],
  {tocK:18,nu:1,toc_:mk('#3a2626','#1a1012'),ao:mk('#e8604a','#a23a3a'),aoK:'hoa',co:mk('#f8e8d8'),vanK:16,tapde:1,tap:mk('#f6ecd2','#b0a07c'),quan:mk('#3a3a5a','#1e1e34'),giay:mk('#6a4a3a'),giong:'Đoan Trang',sc:.96,mat:{nu:1}});
 K('khoi_ke_xau','Kẻ xấu (khối)',['kẻ xấu khối','kẻ xấu (khối)','trùm khối'],
  {tocK:21,toc_:mk('#1a1a22','#060608'),da:['#f0c8a0','#a87866'],ao:mk('#2c2c38','#101018'),aoK:'ca_vat',co:mk('#8a8aa0','#4a4a60'),vanK:4,taydai:1,quan:mk('#24242e','#0e0e16'),giay:mk('#1a1a22','#060608'),giong:'Adam bựa',sc:1.06,pk:18,pkA:mk('#3a3a48','#16161e'),pkB:mk('#15131c'),mat:{seo:1}});
 K('khoi_ong_chu','Ông chủ (khối)',['ông chủ khối','ông chủ (khối)','sếp khối'],
  {tocK:21,toc_:mk('#b4b2bf','#6a687e'),bung:.16,ao:mk('#4a5a8a','#24305a'),aoK:'vest',co:mk('#fbfbff'),taydai:1,quan:mk('#2e3550','#161a30'),giay:mk('#3a2a2a','#1a1010'),giong:'Phạm Tuyên',sc:1.06,pk:1,pkB:mk('#d8b04a','#8a6a2a'),mat:{ria:2,gia:1}});
 K('khoi_ba','Bà (khối)',['bà khối','bà (khối)'],
  {tocK:23,nu:1,toc_:mk('#e4e2ec','#9a98ae'),da:['#f6cfa0','#b8806a'],ao:mk('#5a8a6a','#2c5040'),aoK:'khoi_tui',co:mk('#f4e6c0','#b0a070'),vanK:2|16,taydai:1,quan:mk('#3a3448','#1c1826'),giay:mk('#8a4a3a','#4a2420'),giong:'Đoan Trang',sc:.88,pk:1,pkB:mk('#c89a3a','#7a5a1a'),mat:{nu:1,gia:1,mauMat:'#4a5a7a'}});
 K('khoi_ong','Ông (khối)',['ông khối','ông (khối)'],
  {tocK:8,toc_:mk('#dcdae6','#8e8ca4'),da:['#f0c096','#a8745e'],ao:mk('#c8904a','#7a5228'),aoK:'khoi_tui',co:mk('#f4ecd8'),vanK:16,quan:mk('#4a4a40','#24241c'),giay:mk('#3a2a22','#1a1010'),giong:'Phạm Tuyên',sc:.98,pk:0,mat:{gia:1,rau:2,ria:2,mauRau:'#d4d2de'}});
}

// THẾ GIỚI: khối — mọi vai trong kịch bản đổi thành nhân vật khối.
// Tên gọi quen (tôi, em gái, bạn thân, mẹ, kẻ xấu, ông chủ) lấy vai mẫu; vai khác giữ màu áo, đổi thân và mặt sang khối.
const KHOI_GOI=[[/^(tôi|mình|tớ)$|nhân vật chính/,'khoi_toi'],[/em gái|bé gái/,'khoi_em_gai'],[/bạn thân|^bạn( nam)?$/,'khoi_ban_than'],[/^(mẹ|má)\b/,'khoi_me'],[/kẻ xấu|trùm|phản diện|kẻ gian/,'khoi_ke_xau'],[/^bà( ngoại| nội| cụ| lão)?$/,'khoi_ba'],[/^ông( ngoại| nội| cụ| lão)?$/,'khoi_ong'],[/ông chủ|sếp|giám đốc/,'khoi_ong_chu']];
const MO_VAI={}; // tên vai -> lời tả trong dòng VAI, để đọc phụ kiện (đeo kính, đội mũ len, ba lô...)
const MU_KHOI=28|512|1024; // bits that are hats (one hat at a time, hair cut under it)
const PK_TU=[[/nón lá/,512],[/mũ bảo hiểm|nón bảo hiểm/,1024],[/băng đô|băng trán|băng đầu|khăn buộc đầu/,2048],[/kính râm|kính đen|kính mát/,2],[/kính/,1],[/mũ len|nón len/,8],[/mũ phớt|mũ cao bồi|nón phớt/,16],[/mũ lưỡi trai|mũ kết|nón kết|mũ|nón/,4],[/tai nghe/,32],[/ba lô|balo|cặp sách/,64],[/khăn quàng|khăn/,128],[/túi đeo|túi xách|túi/,256]];
function pkTu(s){s=(s||'').normalize('NFC').toLowerCase();let p=0,hat=0;for(const[r,b]of PK_TU)if(r.test(s)){if(b===1&&p&2)continue;if(b&MU_KHOI){if(hat)continue;hat=1;}p|=b;s=s.replace(r,' ');}return p;}
function khoiHoa(id,mo){
 const pt=pkTu(mo),k='khoi_'+id+(pt?'_'+pt:'');if(VAI[k])return k;const v=VAI[id]||VAI.nam,nu=!!v.nu,h=[...id].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
 const mo_=((mo||'')+' '+(v.ten||'')).normalize('NFC').toLowerCase(),gia=/ông|bà|cụ|già|lão|bạc/.test(mo_),T=nu?(gia?[23,18,5,23]:[15,16,18,20,22,17,3,11]):(gia?[8,21,9,23,0]:[13,14,17,19,21,22,24,9,10]),tk=T[h%T.length],khan=v.khan||(tk===6?['#e8453a','#8a2030']:['#ff6f9e','#b0386a']),m=v.mat||{};
 let pk=pt||((m.kinh?1:0)|(m.kinhDen?2:0)|(v.mu&&tk!==6?4:0));if(pk&MU_KHOI&&tk===6)pk&=~4;if(!pk){const P=[0,0,1,32,64,128,256,2048];pk=P[(h>>>3)%P.length];}
 const MAU=[['#e8453a','#8a2030'],['#3a8ae8','#1f4c9e'],['#ffd23a','#c0841a'],['#3cc46a','#1c7448'],['#a77ae0','#5c3c9c']];
 // no hat unless the description names one. Face hair for grown men: from the description, else older ones more often; colour follows the hair
 const RAU=gia?[{ria:1},{rau:2},{ria:2},{rau:3,ria:1},{}]:[{},{},{},{rau:1},{ria:2},{rau:3}],mt=nu||(v.sc||1)<.9?{}:/râu dê/.test(mo_)?{rau:3,ria:1}:/lún phún|lởm chởm/.test(mo_)?{rau:1}:/râu/.test(mo_)&&!/không râu/.test(mo_)?{rau:2,ria:2}:/ria/.test(mo_)?{ria:2}:m.ria?{}:RAU[(h>>>11)%RAU.length],tc=v.toc_||['#2a2230'];
 // plain tops get one of our prints and a pattern; special outfits (suit, apron, uniform) keep theirs
 const tron=!v.aoK||/^(tron|nam|nam_balo|nu)$/.test(v.aoK),IN=['khoi_sao','khoi_boong','khoi_nui','khoi_tui','khoi_meo','khoi_set','khoi_cavat','khoi_hoc_sinh','khoi_ao_khoac',''],vk=tron?[0,1,2,3,5,0,4][(h>>>14)%7]|((h>>>17)%3===0?16:0):0;
 const tenL=(v.ten||id).toLowerCase(),aoAuto=/học sinh|cậu bé|sinh viên|thầy|cô giáo|sơ mi|cà vạt|nhân viên/.test(tenL)?(/học sinh|cậu bé/.test(tenL)?'khoi_hoc_sinh':'khoi_cavat'):(tron&&IN[(h>>>20)%IN.length]||null);
 VAI[k]={...v,id:k,ten:(v.ten||id)+' (khối)',goi:[],tu:1,khoi:1,toc:9,tocK:tk,khan,pk,pkA:pk&512?['#eadba0','#a8925a']:MAU[(h>>>6)%MAU.length],pkB:['#2a2630','#0e0c12'],vanK:vk,...(aoAuto?{aoK:aoAuto}:{}),mat:{...m,...mt,mauRau:gia?'#d8d6e2':tc[0],kinh:0,kinhDen:0,khoi:1,nu:nu?1:0}};return k;}
function khoiVai(kb){
 kb.thieu=kb.thieu.filter(x=>x.loai!=='nguoi'); // vai nào cũng đổi sang khối được, không cần vẽ thêm người
 const da=new Set(Object.values(kb.vai).filter(id=>VAI[id]&&VAI[id].khoi));
 for(const[a,id]of Object.entries(kb.vai)){if(VAI[id]&&VAI[id].khoi)continue;
  const L=[a,(VAI[id]||{}).ten||''].map(x=>x.normalize('NFC').toLowerCase().trim()),m=KHOI_GOI.find(([r,k])=>!da.has(k)&&L.some(x=>r.test(x)));
  const k=m?khoiDeo(m[1],MO_VAI[a]):khoiHoa(id,MO_VAI[a]);da.add(m?m[1]:k);kb.vai[a]=k;}}
// a sample role still wears what its description names ("ông chủ đội mũ lưỡi trai"): the named hat replaces its own, named glasses replace its glasses
function khoiDeo(id,mo){const pt=pkTu(mo),v=VAI[id];if(!pt||!v)return id;const k=id+'_'+pt;if(VAI[k])return k;let pk=v.pk||0;if(pt&MU_KHOI)pk&=~MU_KHOI;if(pt&3)pk&=~3;pk|=pt;
 VAI[k]={...v,id:k,goi:[],tu:1,pk,tocK:pt&MU_KHOI&&v.tocK===6?13:v.tocK,pkA:pt&512?['#eadba0','#a8925a']:pt&MU_KHOI&&!(v.pk&MU_KHOI)||!v.pkA?['#e8453a','#8a2030']:v.pkA,pkB:v.pkB||['#2a2630','#0e0c12']};return k;}

// Áo in hoạ tiết cho vai khối. Tấm vải 2048x1024: mặt trước nằm trong x 293..731, y 113..920 (giữa ngực ~ y 380).
const AO_KHOI={
 khoi_set(g){g.fillStyle='#ffd23a';g.beginPath();g.arc(512,380,118,0,7);g.fill();g.lineWidth=14;g.strokeStyle='#1c5a3a';g.stroke();g.fillStyle='#1d1a24';g.beginPath();[[540,282],[452,398],[506,398],[478,480],[574,352],[516,352]].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();
  g.fillStyle='rgba(255,255,255,.85)';g.fillRect(300,860,430,22);},
 khoi_tim(g){const R=(x,y,s,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x,y+s*.9);g.bezierCurveTo(x-s*1.4,y-s*.1,x-s*.6,y-s*1.1,x,y-s*.35);g.bezierCurveTo(x+s*.6,y-s*1.1,x+s*1.4,y-s*.1,x,y+s*.9);g.fill();};
  R(512,400,92,'#ff5d8f');g.lineWidth=10;g.strokeStyle='#7a2a5a';g.stroke();R(512,392,40,'#fff4f8');
  g.fillStyle='#fff4f8';for(const x of[490,534])for(const y of[180,240]){g.beginPath();g.arc(x,y,10,0,7);g.fill();}},
 khoi_soc(g){g.fillStyle='#1f2a5e';g.beginPath();g.arc(512,360,150,0,7);g.fill();g.font='bold 250px sans-serif';g.textAlign='center';g.textBaseline='middle';g.save();g.translate(512,360);g.scale(-1,1);g.fillStyle='#ffd23a';g.fillText('7',0,0);g.lineWidth=12;g.strokeStyle='#1f2a5e';g.strokeText('7',0,0);g.restore();
  g.save();g.translate(1536,420);g.font='bold 320px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffd23a';g.fillText('7',0,0);g.restore();},
 // front prints are drawn mirrored (the front of the cloth is seen from outside); centre of chest ~ (512,380)
 khoi_sao(g){const S=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}g.closePath();g.fill();};g.fillStyle='rgba(255,255,255,.92)';g.beginPath();g.arc(512,390,135,0,7);g.fill();S(512,398,110,'#ffc21a');g.lineWidth=10;g.strokeStyle='#1d1a24';g.stroke();S(1536,420,150,'rgba(255,255,255,.85)');},
 khoi_boong(g){g.fillStyle='#fffaf0';g.beginPath();g.roundRect(392,270,240,240,60);g.fill();g.lineWidth=14;g.strokeStyle='#1d1a24';g.stroke();g.save();g.translate(512,392);g.scale(-1,1);g.font='900 200px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#e8453a';g.fillText('B',0,6);g.restore();
  g.fillStyle='rgba(255,255,255,.9)';g.fillRect(230,800,580,26);g.fillRect(230,844,580,12);g.save();g.translate(1536,300);g.font='900 110px sans-serif';g.textAlign='center';g.fillStyle='rgba(255,255,255,.9)';g.fillText('BOONG',0,0);g.restore();},
 khoi_nui(g){g.fillStyle='#ffd23a';g.beginPath();g.arc(560,300,70,0,7);g.fill();g.fillStyle='#fffaf0';g.beginPath();g.moveTo(300,500);g.lineTo(420,320);g.lineTo(490,420);g.lineTo(580,280);g.lineTo(724,500);g.closePath();g.fill();g.lineWidth=12;g.strokeStyle='#1d1a24';g.stroke();
  g.fillStyle='rgba(29,26,36,.85)';g.beginPath();g.moveTo(580,280);g.lineTo(620,340);g.lineTo(590,330);g.lineTo(560,350);g.lineTo(545,330);g.closePath();g.fill();g.fillStyle='rgba(255,255,255,.9)';g.fillRect(320,530,384,16);},
 khoi_tui(g){const D='rgba(29,26,36,.55)';g.fillStyle=D;for(let y=240;y<860;y+=120){g.beginPath();g.arc(512,y,13,0,7);g.fill();}g.fillRect(508,120,8,800);g.strokeStyle=D;g.lineWidth=9;g.strokeRect(300,300,130,140);g.beginPath();g.moveTo(300,340);g.lineTo(430,340);g.stroke();g.fillStyle='#3a8ae8';g.fillRect(330,262,14,70);g.fillStyle='#e8453a';g.fillRect(360,270,14,62);},
 khoi_meo(g){g.fillStyle='#fffaf0';g.strokeStyle='#1d1a24';g.lineWidth=12;g.beginPath();g.moveTo(400,300);g.lineTo(420,220);g.lineTo(470,280);g.lineTo(554,280);g.lineTo(604,220);g.lineTo(624,300);g.quadraticCurveTo(650,480,512,500);g.quadraticCurveTo(374,480,400,300);g.closePath();g.fill();g.stroke();
  g.fillStyle='#1d1a24';for(const x of[462,562]){g.beginPath();g.ellipse(x,370,16,24,0,0,7);g.fill();}g.beginPath();g.moveTo(498,410);g.lineTo(526,410);g.lineTo(512,426);g.fill();g.lineWidth=6;for(const s of[-1,1])for(const k of[-1,1]){g.beginPath();g.moveTo(512+s*40,430+k*6);g.lineTo(512+s*110,420+k*22);g.stroke();}},
 // crisp shirt collar + bold red tie + chest pocket + buttons (high readability on vertical video)
 khoi_cavat(g){const INK='#1d1a24';g.fillStyle='#ffffff';g.strokeStyle=INK;g.lineWidth=10;
  for(const s of[-1,1]){g.beginPath();g.moveTo(512,115);g.lineTo(512+s*135,145);g.lineTo(512+s*92,265);g.lineTo(512,195);g.closePath();g.fill();g.stroke();}
  g.fillStyle='#d92b3a';g.beginPath();g.moveTo(486,195);g.lineTo(538,195);g.lineTo(558,645);g.lineTo(512,730);g.lineTo(466,645);g.closePath();g.fill();g.stroke();
  g.fillStyle='#b01c2a';g.beginPath();g.roundRect(478,162,68,54,14);g.fill();g.stroke();
  g.strokeStyle='rgba(29,26,36,.45)';g.lineWidth=8;g.strokeRect(275,305,120,130);g.beginPath();g.moveTo(275,342);g.lineTo(395,342);g.stroke();},
 // student uniform: crisp collar + red neckerchief / tie + name badge
 khoi_hoc_sinh(g){const INK='#1d1a24';g.fillStyle='#ffffff';g.strokeStyle=INK;g.lineWidth=9;
  for(const s of[-1,1]){g.beginPath();g.moveTo(512,118);g.lineTo(512+s*148,150);g.lineTo(512+s*102,268);g.lineTo(512,202);g.closePath();g.fill();g.stroke();}
  g.fillStyle='#e53935';g.beginPath();g.moveTo(476,196);g.lineTo(548,196);g.lineTo(574,520);g.lineTo(512,595);g.lineTo(450,520);g.closePath();g.fill();g.stroke();
  g.fillStyle='#c62828';g.beginPath();g.roundRect(476,172,72,48,12);g.fill();g.stroke();
  g.fillStyle='#fffaf0';g.strokeStyle=INK;g.lineWidth=7;g.beginPath();g.roundRect(270,310,126,62,10);g.fill();g.stroke();g.fillStyle='#2b59c3';g.fillRect(288,334,90,14);},
 // open zip jacket with crisp lapels, inner tee stripe, and side pockets
 khoi_ao_khoac(g){const INK='#1d1a24';g.fillStyle='#f4f6fb';g.fillRect(422,120,180,790);g.fillStyle='#ffd23a';g.fillRect(422,360,180,58);
  g.strokeStyle=INK;g.lineWidth=11;for(const x of[422,602]){g.beginPath();g.moveTo(x,120);g.lineTo(x,910);g.stroke();}
  g.strokeStyle='rgba(29,26,36,.5)';g.lineWidth=9;for(const x of[248,662]){g.strokeRect(x,640,114,135);}}};
{const cu=aoCua;aoCua=id=>{const k=(VAI[id]||{}).aoK;if(!AO_KHOI[k])return cu(id);if(_AO[k])return _AO[k];const c=cvs(2048,1024),g=c.getContext('2d');AO_KHOI[k](g);return _AO[k]=c;};}
VAI.khoi_toi.aoK='khoi_set';VAI.khoi_em_gai.aoK='khoi_tim';VAI.khoi_ban_than.aoK='khoi_soc';
