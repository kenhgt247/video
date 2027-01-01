// Nhân vật vẽ bằng SVG. Gốc tọa độ ở giữa hai bàn chân, y âm là lên trên.
const DA='#f2bd94',DA2='#dd9c74',TOI='#2b2233';
const P=(d,f,o='')=>`<path d="${d}" fill="${f}" ${o}/>`,E=(x,y,rx,ry,f,o='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${o}/>`,
 N=(d,c,w,o='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`,G=(s,t='')=>`<g transform="${t}">${s}</g>`;
const DEFS=`<defs>
<pattern id="hoa" width="120" height="120" patternUnits="userSpaceOnUse"><rect width="120" height="120" fill="#c42f45"/>
${[[30,32,1],[92,88,.85]].map(([x,y,k])=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-34 10q-10 -20 12 -18M34 12q12 -18 -10 -20" fill="none" stroke="#2f8f6b" stroke-width="9" stroke-linecap="round"/>${[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-15" rx="12" ry="14" fill="#ffc2cf" transform="rotate(${a})"/>`).join('')}<circle r="9" fill="#ff7f9a"/><circle r="4" fill="#ffe08a"/></g>`).join('')}
<circle cx="92" cy="26" r="6" fill="#ffe08a"/><circle cx="26" cy="92" r="6" fill="#ffe08a"/></pattern>
<linearGradient id="lx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ee3b3b"/><stop offset="1" stop-color="#c9202c"/></linearGradient></defs>`;
const liXi=(t)=>G(`<rect x="-46" y="-72" width="92" height="144" rx="9" fill="url(#lx)"/><path d="M-46 -63q0 -9 9 -9h74q9 0 9 9v16q-46 36 -92 0z" fill="#b51824"/><circle cy="-24" r="15" fill="#ffd15c"/><text y="46" font-family="Noto Sans CJK TC,Noto Sans TC,Noto Sans CJK SC" font-weight="900" font-size="50" fill="#ffd15c" text-anchor="middle">福</text>`,t);
// mắt: nhin=[dx,dy], kieu thuong|cuoi|sao|to
function mat(x,y,k,kieu,nhin=[0,0]){if(CHOP&&kieu!=='cuoi')return N(`M${x-22*k} ${y+4}q${22*k} ${12*k} ${44*k} 0`,TOI,8*k);if(kieu==='cuoi')return N(`M${x-24*k} ${y+6}q${24*k} ${-34*k} ${48*k} 0`,TOI,9*k);const to=kieu==='to'||kieu==='sao'?1.18:1,r=(kieu==='sao'?20:kieu==='to'?9:13)*k;
 const px=x+nhin[0]*9*k,py=y+nhin[1]*11*k;return E(x,y,23*k*to,28*k*to,'#fff')+E(px,py,r,r*1.12,TOI)+(kieu==='sao'?P(`M${px} ${py-15*k}l${4*k} ${10*k} ${11*k} ${4*k} ${-11*k} ${4*k} ${-4*k} ${11*k} ${-4*k} ${-11*k} ${-11*k} ${-4*k} ${11*k} ${-4*k}z`,'#ffe38a'):E(px+4*k,py-5*k,4*k,4*k,'#fff'))}
let CHOP=0; // 1 = đang chớp mắt
function mieng(x,y,kieu,k=1,noi=0){if(noi>.06){const w=27+6*noi,h=5+34*noi;return G(P(`M${-w} -4q${w} ${-6-4*noi} ${2*w} 0q${-w*.05} ${h*1.25} ${-w} ${h*1.25}t${-w} ${-h*1.25}z`,'#7c2234')+(noi>.3?E(0,h*.86,w*.5,h*.24,'#f0788a')+P(`M${-w*.8} -5q${w*.8} ${-4-3*noi} ${1.6*w} 0l-4 7h${-1.6*w+8}z`,'#fff'):''),`translate(${x} ${y}) scale(${k})`)}return G({cuoi:P('M-34 -6q34 10 68 0q-4 42 -34 42t-34 -42z','#7c2234')+P('M-20 24q20 -14 40 0q-8 12 -20 12t-20 -12z','#f0788a')+P('M-31 -5q31 9 62 0l-3 9q-28 7 -56 0z','#fff'),
 mim:N('M-24 0q24 20 48 0','#8a3b3b',8),ngai:N('M-30 4q8 -12 16 0t16 0t16 0t12 -2','#8a3b3b',8),o:E(0,6,15,20,'#7c2234')+E(0,16,9,8,'#f0788a'),nghi:N('M-22 6q22 -14 46 -2','#8a3b3b',8),noi:P('M-24 -4q24 -8 48 0q0 30 -24 30t-24 -30z','#7c2234')+E(0,20,13,7,'#f0788a')}[kieu],`translate(${x} ${y}) scale(${k})`)}
const tay=(a,b,c,mau,w)=>N(`M${a}Q${b} ${c}`,mau,w);
// bàn tay: xoe (xua tay), nam (cầm), kep (kéo túi)
function ban(x,y,goc,kieu,k=1){const f=(d,w=17)=>N(d,DA,w);const s={xoe:f('M-16 -14L-27 -50')+f('M-5 -18L-9 -60')+f('M7 -18L9 -59')+f('M18 -12L27 -48')+f('M-24 6L-46 -12')+E(0,0,28,27,DA),nam:E(0,0,29,27,DA)+N('M-16 -8q0 12 2 18M-2 -11q0 14 2 22M12 -9q0 12 0 18',DA2,4),kep:E(0,0,27,25,DA)+f('M-10 14L-14 34',15)+f('M6 15L6 36',15)+f('M19 8L24 27',15)}[kieu];return G(s,`translate(${x} ${y}) rotate(${goc}) scale(${k})`)}
/* ---------------- NAM ---------------- */
function nam(o={}){const{mat:m='thuong',nhin=[0,0],mi='mim',may=[0,0],trai={e:'-175,-470',h:[-150,-330],g:170,k:'nam'},phai={e:'175,-470',h:[150,-330],g:190,k:'nam'},tui=0,nghieng=0,mohoi=0,noi=0}=o;
 const AO='#2f9279',AO2='#247562',AO3='#3fae91',Q='#3d4a78',Q2='#323d66';
 const dep=x=>G(P('M-62 0q-6 -40 30 -44h40q46 6 52 44q0 12 -12 12h-98q-12 0 -12 -12z','#f4e6bd')+P('M-62 0h122q0 12 -12 12h-98q-12 0 -12 -12z','#d9c48e')+P('M-44 -12q4 -44 40 -46q40 0 46 46z','#fbf1d3')+[[-22,-22],[-2,-22],[18,-22],[-12,-38],[8,-38]].map(p=>E(...p,6,6,'#c9b27a')).join(''),`translate(${x} -12)`);
 return E(0,2,190,22,'#00000022')
 // ba lô
 +P('M-150 -560q-40 120 -14 230q8 26 40 26h240q34 0 42 -26q24 -110 -10 -230z','#d9773a')+P('M-160 -420q-6 60 2 96h20v-120z','#b85f2a')
 // chân
 +P('M-98 -330L-94 -40H-22L-4 -250L14 -40H88L98 -330Z',Q)+P('M-4 -250L14 -40H30L10 -300Z',Q2)+P('M-96 -66h76v26h-76z','#55649b')+P('M14 -66h76v26h-76z','#55649b')+dep(-58)+dep(54)
 // thân áo
 +P('M-60 -612q-78 8 -92 70q-12 90 -2 236q2 24 26 24h256q24 0 26 -24q10 -146 -2 -236q-14 -62 -92 -70z',AO)+P('M62 -610q78 6 90 68q12 90 2 236q-2 24 -26 24h-56q60 -150 -10 -328z',AO2)
 +P('M-128 -306h256q24 0 26 -22l-1 24q-2 22 -25 22h-256q-24 0 -25 -22l-1 -24q2 22 26 22z',AO2)
 +N('M-104 -598q-16 90 -8 200','#8a4a22',26)+N('M104 -598q16 90 8 200','#8a4a22',26)
 // túi trước
 +P('M-84 -306l20 -104h128l20 104z',AO3)+(tui>.02?P(`M${-62-9*tui} -410Q0 ${-410-44*tui} ${62+9*tui} -410Q0 ${-410+52*tui} ${-62-9*tui} -410z`,'#153f35'):N('M-62 -408h124',AO2,6))
 // mũ áo, dây rút
 +P('M-92 -596q20 -56 92 -58q72 2 92 58q-34 44 -92 44t-92 -44z',AO3)+P('M-62 -600q14 -30 62 -30t62 30q-26 26 -62 26t-62 -26z',AO2)+N('M-34 -562q-4 30 2 62M34 -562q4 30 -2 62','#f2efe4',7)
 +P('M-32 -660h64v56q-32 26 -64 0z',DA2)
 // đầu
 +G(E(-142,-772,25,33,DA)+E(142,-772,25,33,DA)+E(-142,-770,12,17,DA2)+E(142,-770,12,17,DA2)
  +P('M-140 -820q0 -110 140 -110t140 110v58q-4 124 -140 128q-136 -4 -140 -128z',DA)
  +P('M-150 -776q-28 -170 90 -196q-6 -22 -30 -36q52 -8 72 22q20 -40 62 -38q-22 14 -20 34q150 10 126 214q-16 -2 -20 -52q-8 -34 -24 -46q-20 26 -58 30q14 -14 14 -28q-46 36 -112 32q12 -10 16 -26q-44 12 -58 44q-12 22 -14 44q-6 2 -24 2z','#241f31')
  +P('M30 -986q118 14 116 132q-34 -76 -116 -132z','#3c3550')
  +mat(-58,-774,1,m,nhin)+mat(58,-774,1,m,nhin)
  +N(`M-88 ${-826-may[0]*10}q28 ${-14} 54 ${may[0]*4+may[1]*12}`,'#241f31',13)+N(`M88 ${-826-may[0]*10}q-28 ${-14} -54 ${may[0]*4+may[1]*12}`,'#241f31',13)
  +N('M-6 -752q16 12 2 22',DA2,7)+mieng(0,-696,mi,1,noi)+(m==='sao'||mi==='ngai'?E(-98,-722,24,13,'#f08d7c88')+E(98,-722,24,13,'#f08d7c88'):'')
  +(mohoi?P('M170 -880q26 38 0 52q-28 -12 0 -52z','#7fd0f5')+P('M198 -806q16 24 0 34q-18 -8 0 -34z','#7fd0f5'):''),`rotate(${nghieng} 0 -650)`)
 // tay
 +[['-128,-552',trai],['128,-552',phai]].map(([a,t])=>tay(a,t.e,t.h.join(),AO3,66)+N(`M${t.h[0]} ${t.h[1]}l.1 .1`,AO2,70)+ban(t.h[0]+(t.dx||0),t.h[1]+(t.dy||0),t.g,t.k,1.05)).join('')}
/* ---------------- BÀ CHỦ NHÀ ---------------- */
function ba(o={}){const{mat:m='thuong',nhin=[0,0],mi='cuoi',may=[0,0],trai={e:'-215,-380',h:[-150,-270],g:170,k:'nam'},phai={e:'215,-380',h:[150,-270],g:190,k:'nam'},nghieng=0,noi=0}=o;
 const TO='#8f7cc4',TO2='#7462a8',TOC='#c9ccd8',TOC2='#a7abbd';
 const dep=x=>G(P('M-60 0q0 -26 26 -30h54q34 4 38 30z',DA)+`<rect x="-66" y="-4" width="132" height="18" rx="9" fill="#2f6fd0"/>`+P('M-40 -2q2 -40 40 -42t44 42z','#fff')+N('M-34 -12q34 -40 70 0','#2f6fd0',9),`translate(${x} -14)`);
 return E(0,2,200,22,'#00000022')
 +P('M-112 -230L-96 -40H-26L-2 -180L22 -40H92L112 -230Z','#4b3a5e')+dep(-62)+dep(58)
 // thân
 +P('M-64 -500q-92 10 -116 92q-20 90 -6 190q4 26 30 26h312q26 0 30 -26q14 -100 -6 -190q-24 -82 -116 -92z',TO)
 +P('M-82 -500q-78 16 -92 92q-16 90 -4 200q4 24 28 24h138q-22 -170 -20 -316z','url(#hoa)')+P('M82 -500q78 16 92 92q16 90 4 200q-4 24 -28 24h-138q22 -170 20 -316z','url(#hoa)')
 +N('M-32 -498q-4 150 20 312M32 -498q4 150 -20 312','#ffd98a',8)+[-400,-320,-240].map(y=>N(`M-18 ${y}h36`,'#ffd98a',9)+E(0,y,9,9,'#ffd98a')).join('')
 +P('M-34 -540h68v46q-34 26 -68 0z',DA2)+P('M-58 -512q58 48 116 0l10 26q-68 44 -136 0z',TO2)
 // đầu
 +G(E(0,-846,70,56,TOC)+P('M-52 -866q52 -36 104 0q-52 -14 -104 0z',TOC2)+N('M-86 -872L84 -822','#8c5a33',11)+E(-90,-873,12,12,'#3fae78')
  +P('M-158 -620q-22 -216 158 -218t158 218q-4 54 -44 62h-228q-40 -8 -44 -62z',TOC)+P('M-158 -620q-4 54 44 62h20q-36 -60 -34 -150z',TOC2)+P('M158 -620q4 54 -44 62h-20q36 -60 34 -150z',TOC2)
  +P('M-126 -680q0 -82 126 -84t126 84v44q-2 116 -126 122q-124 -6 -126 -122z',DA)
  +P('M-132 -656q-10 -136 132 -140t132 140q-16 -72 -82 -94q-46 -14 -96 2q-66 22 -86 92z',TOC)+N('M-20 -782q-62 10 -88 62M30 -782q56 12 80 62',TOC2,6)
  +E(-130,-592,11,15,'#3fae78')+E(130,-592,11,15,'#3fae78')
  +mat(-52,-648,.92,m,nhin)+mat(52,-648,.92,m,nhin)
  +N(`M-80 ${-696-may[0]*8}q26 -12 50 ${may[1]*12}`,'#8f93a8',11)+N(`M80 ${-696-may[0]*8}q-26 -12 -50 ${may[1]*12}`,'#8f93a8',11)
  // kính trễ xuống mũi, dây đeo
  +`<g fill="#ffffff22" stroke="#7a3550" stroke-width="7"><rect x="-90" y="-672" width="76" height="58" rx="26"/><rect x="14" y="-672" width="76" height="58" rx="26"/></g>`+N('M-14 -650q14 -9 28 0','#7a3550',7)+N('M-90 -650q-50 40 -40 130M90 -650q50 40 40 130','#ffcf5a',5,'stroke-dasharray="1 11"')
  +N('M-7 -616q16 10 4 18',DA2,7)+mieng(0,-570,mi,.95,noi)+E(-94,-596,22,13,'#f0847c77')+E(94,-596,22,13,'#f0847c77')+N('M-112 -640l-10 -8M-112 -628l-12 0M112 -640l10 -8M112 -628l12 0',DA2,4),`rotate(${nghieng} 0 -520)`)
 +[['-146,-444',trai],['146,-444',phai]].map(([a,t],i)=>tay(a,t.e,t.h.join(),TO,68)+N(`M${t.h[0]} ${t.h[1]}l.1 .1`,TO2,72)+(t.lx?liXi(`translate(${t.h[0]+t.lx[0]} ${t.h[1]+t.lx[1]}) rotate(${t.lx[2]})`):'')+ban(t.h[0]+(t.dx||0),t.h[1]+(t.dy||0),t.g,t.k,1.0)+(i?'':'')).join('')}
