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
