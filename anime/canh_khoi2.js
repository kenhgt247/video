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
