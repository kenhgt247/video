// DIỄN VIÊN: nét mặt, cử chỉ và cách chuyển từ cử chỉ này sang cử chỉ khác.
const NET=[['chong',['chóng mặt','choáng','hoa mắt','choáng váng','quay cuồng']],['tim',['mê mẩn','phải lòng','say mê','si mê','mê tít']],['ngai',['xấu hổ','ngượng','thẹn','đỏ mặt','e thẹn']],['ngu',['buồn ngủ','ngáp','ngủ gật','lờ đờ']],['dien',['điên tiết','tức điên','sôi máu','giận điên','nổi điên']],['uam',['tuyệt vọng','chết lặng','u ám','suy sụp','sụp đổ']],['het',['mừng rỡ','sung sướng','phấn khích','hò reo']],['khoc',['khóc','nức nở','đau','mếu']],['ngac',['sốc','hoảng','giật mình','sợ','kinh ngạc','ngạc nhiên','bất ngờ','ngơ','khó hiểu','tái mặt']],['gian',['giận','tức','quát','gằn','độc ác','cáu','bực','hét']],['vua',['vênh','nhếch','khinh','kiêu','mỉa','đắc ý','tự hào','tinh nghịch','nham hiểm','gian xảo']],['n',['ấm áp','hiền','bình thường','dịu dàng','yêu','xao xuyến','nhẹ nhàng','tươi']],['cuoi',['cười','vui','hạnh phúc','hớn hở','mừng']],['lanh',['lạnh','nghiêm','tỉnh bơ','quyết tâm','bình thản']],['buon',['ái ngại','lo','buồn','thương','mệt','nhớ','tủi','thở dài','ngại','run','xấu hổ','hối hận','bối rối']]];
const NGHI_T=[-.24,.02,.12,-.9,-.4,-.1],NGHI_P=[.24,.02,.12,.9,-.4,-.1],doiX=a=>[-a[0],a[1],a[2],-a[3],a[4],a[5]];
// Mỗi cử chỉ: (u: giây từ lúc bắt đầu, s: số riêng của người) -> phần cơ thể cần đổi. T: tay trái hình, P: tay phải hình
const S1=Math.sin,CUCHI={
 'chỉ tay':u=>({P:[.27,.47+.02*S1(u*7),.42-.05*S1(u*7),.7,-.6,-.1],than:[.07,-.08,0]}),
 'che miệng':u=>({P:[.06,.655,.335,.9,-.5,.1],than:[-.03,.04,.02],dau:[.06,.05,.05]}),
 'nhìn tay':u=>({P:[.11,.37,.35,.9,-.5,-.1],T:[-.11,.36+.01*S1(u*3),.35,-.9,-.5,-.1],dau:[.24,0,0]}),
 'đưa tay':u=>({P:[.17,.35,.44,.8,-.6,-.1],than:[.11,-.12,0]}),
 'đút túi':u=>({P:[.215,-.02,.06,1,-.2,-.45],T:[-.215,-.02,.06,-1,-.2,-.45],than:[-.03,0,.02]}),
 'khoanh tay':u=>({T:[.09,.30,.255,-.9,-.5,.25],P:[-.09,.25,.285,.9,-.5,.25],than:[-.04,0,.02],dau:[-.03,0,.05]}),
 'chống nạnh':u=>({T:[-.215,.05,.05,-1,0,-.35],P:[.215,.05,.05,1,0,-.35],than:[-.02,0,0]}),
 'giơ tay':u=>({T:[-.39+.03*S1(u*9),.86,.11,-1,-.2,0],P:[.39+.03*S1(u*9+1),.86,.11,1,-.2,0],than:[-.05,0,0],dau:[-.08,0,0]}),
 'giơ cao':u=>({P:[.33,.74+.015*S1(u*5),.24,1,-.4,0],than:[-.03,0,0],dau:[-.06,-.05,0]}),
 'vẫy tay':u=>({P:[.40+.065*S1(u*10),.79,.14,1,-.5,0],than:[0,-.05,.03]}),
 'ôm đầu':u=>({T:[-.315,.78,.08,-1,.1,.1],P:[.315,.78,.08,1,.1,.1],than:[.10,0,0],dau:[.16,.05*S1(u*11),0]}),
 'cúi chào':u=>({than:[.62*mem(u/.45)*(1-.8*mem((u-1.5)/.6)),0,0],dau:[.22*mem(u/.45)*(1-mem((u-1.5)/.6)),0,0],T:[-.19,.0,.12,-.9,-.4,-.1],P:[.19,.0,.12,.9,-.4,-.1],hz:-.05}),
 'quỳ':u=>({hong:.355,bT:[-.11,.075,-.24,1.15],bP:[.11,.075,-.24,1.15],than:[.12,0,0],dau:[.12,0,0],T:[-.15,.03,.24,-.9,-.4,-.1],P:[.15,.03,.24,.9,-.4,-.1]}),
 'ngồi':u=>({hong:.425,gh:1,bT:[-.11,.09,.30,0],bP:[.11,.09,.30,0],T:[-.13,.07,.27,-.9,-.4,-.1],P:[.13,.07,.27,.9,-.4,-.1],than:[.05,0,0]}),
 'run':u=>({than:[.12+.03*S1(u*47),0,.03*S1(u*41)],hong:.63,bT:[-.05,0,.07,0],bP:[.05,0,.07,0],xo:[0,.025*S1(u*53),0,0,0],T:[-.12+.015*S1(u*43),.33,.27,-.9,-.5,-.1],P:[.12+.015*S1(u*39),.33,.27,.9,-.5,-.1],dau:[.08,.03*S1(u*45),0]}),
 'té ngửa':u=>{const a=mem(u/.32),w=u>.32?.07*Math.exp(-(u-.32)*8)*Math.sin((u-.32)*28):0;return{xo:[-1.42*a-w,0,0,.11*a,.72*a],T:[-.40,.62+.12*S1(u*13),.10,-1,-.2,0],P:[.40,.62+.12*S1(u*13+1),.10,1,-.2,0],bT:[-.12,.36+.08*S1(u*11),.28,0],bP:[.12,.30+.08*S1(u*11+2),.32,0],dau:[-.12,0,0]};},
 'lăn':u=>{const k=Math.min(u/1.6,1),g=k*k*(3-2*k);return{xo:[(12.566*g)%6.2832,0,.42,0,0],hong:.42,bT:[-.1,.04,.16,0],bP:[.1,.04,.16,0],than:[.45,0,0],dau:[.35,0,0],T:[-.13,.16,.30,-.9,-.4,-.1],P:[.13,.16,.30,.9,-.4,-.1]};},
 'bay vút':u=>{const d=CUCHI['bay'](u);d.y+=u>.5?3.6*Math.pow(u-.5,1.6):0;return d;},/* flies off, up and out of the frame */
 'bay':u=>{const a=mem(u/.7),b=.05*S1(u*5)*a;return{y:1.2*a+b,xo:[.12*a,.05*S1(u*3)*a,1,0,0],P:[.13,.98,.12,1,-.2,0],T:[-.26,.12,.14,-.9,-.4,-.1],bT:[-.05,-.02,-.05,0],bP:[.06,.05,-.12,0],dau:[-.12,0,0]};},
 'nhảy':u=>{const T=.75,p=(u%T)/T,n=Math.floor(u/T),on=n<2,air=on&&p>.25,h=air?.5*Math.sin(Math.PI*(p-.25)/.75):0,sq=on&&p<.25?Math.sin(Math.PI*p/.25):0,k=on?Math.sin(Math.PI*p):0,r={y:h,hong:.668-.14*sq,T:[-.34,.2+.62*k,.10,-1,-.2,0],P:[.34,.2+.62*k,.10,1,-.2,0],dau:[-.06*k,0,0]};if(air){r.bT=[-.1,.22,.12,0];r.bP=[.1,.22,.12,0];}return r;},
 'gọi điện':u=>({P:[...TAI_],hc:2,dau:[.02,0,.06]}),
 'xem điện thoại':u=>({P:[.10,.40,.335,.9,-.5,-.1],T:[-.03,.34,.33,-.9,-.5,-.1],hc:3,dau:[.22,.02,0],than:[.06,0,0]}),
 'cầm hộ chiếu':u=>({P:[.31,.47+.015*S1(u*4),.36,.9,-.5,-.1],hc:1,dau:[-.02,.08,0]}),
 'bê bát':u=>({T:[-.105,.33,.33,-.9,-.5,-.1],P:[.105,.33,.33,.9,-.5,-.1],hc:4,dau:[.10,0,0]}),
 'ăn':u=>{const k=.5-.5*Math.cos(Math.min(u,9)*2.1);return{T:[-.105,.33+.13*k,.33,-.9,-.5,-.1],P:[.105,.33+.13*k,.33,.9,-.5,-.1],hc:4,dau:[.20-.06*k,0,0],than:[.06+.05*k,0,0]};},
 'gật đầu':u=>({dau:[.10*S1(u*7)*Math.exp(-u*.6)+.03,0,0]}),
 'lắc đầu':u=>({dau:[.03,.22*S1(u*7.5)*Math.exp(-u*.55),0]}),
 'nhảy mừng':u=>{const p=(u*1.7)%1,h=u<3?.16*4*p*(1-p):0;return{y:h,hong:.668-(u<3?.045*(1-mem(Math.min(p,1-p)*6)):0),T:[-.34,.82,.10,-1,-.2,0],P:[.34,.82,.10,1,-.2,0],dau:[-.10,0,0]};},
 'suy nghĩ':u=>({P:[.12,.585,.325,.8,-.7,-.1],T:[.03,.24,.27,-.9,-.5,.1],dau:[-.02,.10,.10]}),
 'lau nước mắt':u=>({P:[.135+.028*S1(u*8),.755,.325,.9,-.2,.2],dau:[.18,0,.05],than:[.08,0,0]}),
 'lau mồ hôi':u=>({P:[.09+.05*S1(u*5),.875,.285,1,.1,.2],T:[-.215,.05,.05,-1,0,-.35],dau:[.05,0,.06]}),
 'vỗ tay':u=>{const k=Math.abs(S1(u*9));return{T:[-.045-.09*k,.42,.33,-.9,-.5,-.1],P:[.045+.09*k,.42,.33,.9,-.5,-.1]};},
 'làm việc':u=>({T:[-.13+.05*S1(u*4),.24+.03*S1(u*8),.36,-.9,-.4,-.1],P:[.13+.05*S1(u*4+1.4),.24+.03*S1(u*8+1.4),.36,.9,-.4,-.1],than:[.17,.05*S1(u*2),0],dau:[.16,0,0]}),
 'ôm':u=>({T:[-.17,.42,.40,-1,-.3,-.1],P:[.17,.42,.40,1,-.3,-.1],than:[.12,0,0]}),
 'chắp tay':u=>({T:[-.035,.44,.27,-.9,-.5,-.1],P:[.035,.44,.27,.9,-.5,-.1],dau:[.14,0,0],than:[.08+.03*S1(u*3),0,0]}),
 'ném':u=>{const w=mem(kep(u/.24)),f=mem(kep((u-.24)/.08)),b=u>.75?mem(kep((u-.75)/.4)):0,e=f*(1-b),r=w*(1-f)*(1-b);return{P:[.3-.12*e,.62+.24*r+.04*e,.2-.38*r+.36*e,1,-.2,0],than:[-.06*r+.16*e,-.32*r+.34*e,0],dau:[.04*e,-.1*r+.08*e,0]};},/* winds up behind the head, lets go at .3 s */
 'ném lên':u=>{const w=mem(kep(u/.26)),f=mem(kep((u-.26)/.1)),b=u>.8?mem(kep((u-.8)/.4)):0,e=f*(1-b),r=w*(1-f)*(1-b);return{P:[.26-.04*e,.48-.12*r+.54*e,.18-.24*r+.16*e,1,-.2,0],T:[-.24,.22+.12*e,.14,-1,-.3,0],than:[.06*r-.18*e,-.22*r+.20*e,0],dau:[-.10*r-.26*e,0,0]};},/* winds up low, releases high toward a tree */
 'trèo':u=>{const c=S1(u*4.2),s=S1(u*4.2+3.1416),a=mem(u/.35);return{y:(.42+.10*Math.abs(c))*a,hong:.62,T:[-.22,.82+.18*c,.28,-1,.1,0],P:[.22,.82+.18*s,.28,1,.1,0],bT:[-.11,.24+.14*s,.24,0],bP:[.11,.24+.14*c,.24,0],than:[.16,0,.05*c],dau:[-.18,0,.04*c]};},/* climbs up with alternating hands and feet */
 'đạp':u=>{const w=kep(u/.2),h=mem(kep((u-.2)/.1)),b=u>.6?mem(kep((u-.6)/.4)):0,e=h*(1-b);return{bP:[.08,.12*w*(1-h)+.52*e,-.16*w*(1-h)+.58*e,0],T:[-.40,.48,.12,-1,-.2,0],P:[.40,.48,.12,1,-.2,0],than:[-.16*e+.06*w,0,0],dau:[.06*e,0,0]};},/* strong forward kick (e.g. kicking a tree trunk) */
 'ngủ gật':u=>{const nod=Math.pow(.5+.5*S1(u*1.9),1.4);return{hong:.425,gh:1,bT:[-.11,.09,.30,0],bP:[.11,.09,.30,0],T:[-.14,.08,.24,-.9,-.4,-.1],P:[.14,.08,.24,.9,-.4,-.1],than:[.12+.08*nod,0,.04*S1(u*.9)],dau:[.22+.24*nod,.04*S1(u*.8),.14]};},/* seated doze with slow head bob */
 'bị tát':u=>{const a=xung(u,.05,3.2);return{dau:[-.3*a,-.78*a,.24*a],than:[-.1*a,-.26*a,.05*a]};},   /* hit from the right of the picture: the head snaps to the left and back */
 'bị tát trái':u=>{const a=xung(u,.05,3.2);return{dau:[-.3*a,.78*a,-.24*a],than:[-.1*a,.26*a,-.05*a]};},
 'tát':u=>({P:[.40-.52*mem((u-.12)/.16),.60,.28+.12*S1(Math.PI*kep((u-.1)/.25)),1,-.2,0],than:[.05,.5*mem((u-.12)/.16)-.25,0]}),
 'thở dài':u=>({than:[.06-.05*S1(Math.min(u,1.6)*2)+.05*mem((u-1.2)/.7),0,0],dau:[.10-.12*S1(Math.min(u,1.4)*2.2)+.10*mem((u-1.2)/.7),0,.04]}),
 'quay lưng':u=>({quay:Math.PI*.86}),
 'làm phép':u=>({P:[.32+.05*S1(u*4),.74+.05*Math.cos(u*4),.28,1,-.4,0],T:[-.215,.05,.05,-1,0,-.35],phep:1}),
 'đấm':u=>{const w=kep(u/.2),h=mem(kep((u-.2)/.08)),b=u>.55?mem(kep((u-.55)/.4)):0,e=h*(1-b);return{P:[.14,.64,.14+.52*e-.1*w*(1-h),1,-.2,0],T:[-.22,.62,.25,-.9,-.2,0],than:[.06+.18*e,-.3*w*(1-h)+.3*e,0],dau:[.04,0,0]};},
 'cú đá':u=>{const w=kep(u/.2),h=mem(kep((u-.2)/.1)),b=u>.6?mem(kep((u-.6)/.4)):0,e=h*(1-b);return{bP:[.08,.1*w*(1-h)+.5*e,-.15*w*(1-h)+.55*e,0],T:[-.42,.5,.12,-1,-.2,0],P:[.42,.5,.12,1,-.2,0],than:[-.14*e+.05*w,0,0],dau:[.06*e,0,0]};},
 'chặt':u=>{const w=kep(u/.22),h=mem(kep((u-.22)/.08)),b=u>.6?mem(kep((u-.6)/.4)):0,e=h*(1-b),r=w*(1-h)*(1-b);return{P:[.14,.62+.42*r-.2*e,.3+.18*e,1,-.2,0],T:[-.14,.62+.42*r-.2*e,.3+.18*e,-1,-.2,0],than:[-.08*r+.28*e,0,0],dau:[.1*e,0,0]};},
 'đẩy':u=>({T:[-.2,.56+.015*S1(u*13),.5,-.9,-.2,0],P:[.2,.56+.015*S1(u*13+1),.5,.9,-.2,0],than:[.24,0,.02*S1(u*6)],dau:[.02,0,0]}),
 'hắt hơi':u=>{const a=kep(u/.55),b=kep((u-.55)/.1),c=kep((u-.85)/.45),k=b*(1-c),n=a*(1-b);return{T:[-.06,.655-.06*k,.335,-.9,-.5,.1],P:[.06,.655-.06*k,.335,.9,-.5,.1],than:[-.16*n+.24*k,0,0],dau:[-.30*n+.36*k,0,0]};},
 'ngã':u=>{const a=mem(u/.3);return{hong:.668-.45*a,bT:[-.13,.06,.08+.34*a,0],bP:[.13,.06,.08+.34*a,0],than:[-.26*a,0,.05*S1(u*9)*a],dau:[-.12*a,0,0],T:[-.42,.5+.14*S1(u*12),-.04,-1,-.2,0],P:[.42,.5+.14*S1(u*12+1),-.04,1,-.2,0]};},
 'đi':u=>({di:1}),'chạy':u=>({di:2}),'đi vào':u=>({}),'nói':u=>({noi:1})};
const TAI_=[.335,.745,.05,.75,-.55,.35];
const CU_KHAC={'trèo':['trèo cây','trèo tường','leo cây','leo tường','leo trèo'],'đạp':['đạp vào','giơ chân đạp','đạp mạnh','đá vào'],'ngủ gật':['ngồi ngủ gật','gục ngủ','ngủ quên'],'ném lên':['ném đá lên','ném lên cây','chọi lên'],'đẩy':['xô','ủn','đẩy mạnh'],'hắt hơi':['hắt xì','nhảy mũi'],'ngã':['té','té ngã','ngã nhào','trượt chân'],'té ngửa':['ngã ngửa','ngã chổng vó','té chổng vó','ngã bật ngửa'],'lăn':['lăn lộn','lộn nhào','lăn tròn','nhào lộn','lăn ra','ngã lăn'],'bay':['bay lên','bay vút','cất cánh','lơ lửng','bay đi'],'nhảy':['nhảy lên','bật nhảy','nhảy cẫng','nhảy dựng','nhảy cao'],'chỉ tay':['chỉ'],'che miệng':['bịt miệng'],'đưa tay':['đưa','trao','mời','chìa','đỡ'],'đút túi':['tay đút túi'],'giơ tay':['ăn mừng','reo'],'vẫy tay':['vẫy','chào tay','tạm biệt'],'ôm đầu':['vò đầu','gãi đầu'],'cúi chào':['cúi đầu','cúi gập','chào','xin lỗi','cúi'],'quỳ':['quỳ xuống'],'ngồi':['ngồi xuống','ngồi thụp','bó gối','ngồi bệt','ngồi một mình'],'run':['run rẩy','rét','lạnh run'],'gọi điện':['nghe điện','nghe máy','gọi video','gọi'],'xem điện thoại':['nhắn tin','đọc tin','lướt','nhìn điện thoại','cầm điện thoại','chụp ảnh'],'cầm hộ chiếu':['hộ chiếu','giơ vé','cầm vé','visa','cầm giấy'],'bê bát':['bê','bưng','cầm bát'],'ăn':['ăn mì','ăn cơm','uống','húp'],'gật đầu':['gật'],'lắc đầu':['lắc'],'nhảy mừng':['nhảy','nhảy lên','tung tăng'],'suy nghĩ':['nghĩ','chống cằm','tính toán','viết','đọc sách','học'],'lau nước mắt':['quệt nước mắt','lau mắt','dụi mắt'],'lau mồ hôi':['lau trán','mồ hôi'],'vỗ tay':['vỗ'],'làm việc':['rửa bát','lau nhà','dọn','nấu','nấu ăn','cấy','quét','phơi đồ','xếp hàng','đóng gói','gõ máy','chẻ củi','giặt'],'ôm':['ôm mẹ','ôm con','ôm nhau'],'chắp tay':['van xin','cầu xin','lạy','cầu nguyện','khấn'],'tát':['đánh'],'ném':['quăng','phi','chọi','liệng','ném mạnh'],'quay lưng':['quay đi','quay mặt'],'làm phép':['vung gậy','hóa phép','niệm chú'],'đi':['bước đi','đi bộ','kéo vali','kéo vali đi','đạp xe','đi ra','bỏ đi','bước'],'chạy':['chạy vội','chạy theo'],'đi vào':['bước vào','đi vào','vào'],'nói':['kể','hỏi','thì thầm','la'],'thở dài':['thở']};
const timNet=p=>{const m=NET.find(([,L])=>L.some(x=>p===x))||NET.find(([,L])=>L.some(x=>new RegExp('(^|\\s)'+x+'($|\\s)').test(p)));return m&&m[0];};
const timCu=p=>{if(CUCHI[p])return p;let b=null,d=0;for(const[k,L]of Object.entries({...Object.fromEntries(Object.keys(CUCHI).map(k=>[k,[]])),...CU_KHAC}))for(const x of[k,...L])if(x.length>d&&(p===x||new RegExp('(^|\\s)'+x+'($|\\s)').test(p))){d=x.length;b=k;}return b;};
function docNgoac(s){const r={cu:[],la:[]};for(const p of(s||'').split(/[,;+]/).map(x=>x.normalize('NFC').toLowerCase().trim()).filter(Boolean)){const h=typeof docCam==='function'&&docCam(p);if(h){if(h.kinh)r.kinh=h.kinh;if(h.non)r.non=h.non;if(h.do!==undefined){r.do=h.do;if(h.doc)r.doc=1;}for(const k of h.cu||[])if(!r.cu.includes(k))r.cu.push(k);if(h.thieu){(r.thieu=r.thieu||[]).push(h.thieu);}continue;}const c=timCu(p),n=timNet(p);if(c&&!r.cu.includes(c))r.cu.push(c);if(n)r.e=n;if(!c&&!n)r.la.push(p);}return r;}
// tay khi nói chuyện
const TAY_NOI=[[NGHI_T,[.20,.33,.36,.9,-.6,-.1]],[[-.18,.30,.34,-.9,-.6,-.1],[.20,.36,.34,.9,-.6,-.1]],[[-.26,.38,.31,-.9,-.6,-.1],[.26,.38,.31,.9,-.6,-.1]],[NGHI_T,[.13,.45,.33,.9,-.6,-.1]],[[-.20,.35,.36,-.9,-.6,-.1],NGHI_P],[[-.12,.27,.32,-.9,-.5,-.1],[.12,.28,.32,.9,-.5,-.1]]];
function tayNoi(u,s){const K=[[0,[...NGHI_T,...NGHI_P]]];let t=.05;for(let i=0;t<u+.5&&i<40;i++){const R=sr(i*31+s*17+5),k=TAY_NOI[(R()*TAY_NOI.length)|0],n=.03;K.push([t,[...k[0],...k[1]].map((v,j)=>j%6<3?v+(R()-.5)*n:v)]);t+=.85+R()*1.1;}const r=lx(u,K,1.55,.66);return[r.slice(0,6),r.slice(6)];}
// tư thế ở giây t. P={x,z,vai,s,ev:[{t,cu,cat}],yaw(t),noi(t)}
const XEP=['T',6,'P',6,'than',3,'dau',3,'hong',0,'hz',0,'y',0,'bT',4,'bP',4,'quay',0,'xo',5];
function tuThe(P,t){const g=dung(t,P.s),CT=P.vat?P.vat(t):null,K_=CT&&CT.tay||{},V0={T:K_.T||NGHI_T,P:K_.P||NGHI_P,than:[0,0,0],dau:[0,0,0],hong:.668,hz:0,y:0,bT:g.botT,bP:g.botP,quay:0,xo:[0,0,0,0,0]};const phang=(c,u)=>{let v={...V0};for(const k of c.includes('nói')?['nói',...c.filter(k=>k!=='nói')]:c){const f=CUCHI[k];if(!f)continue;const q=f(u,P.s);if(q.noi){const[a,b]=tayNoi(u,P.s);if(!K_.T)v.T=a;if(!K_.P)v.P=b;}for(const x in q)if(x in v&&!((x==='T'||x==='P')&&K_.T&&!CUCHI[k](u,P.s).hc)&&!(x==='P'&&CT&&/^(dai|xach|keo)$/.test(CT.cam)&&k!=='giơ cao'&&k!=='đưa tay'))v[x]=x==='than'||x==='dau'?q[x].map((y,i)=>y+v[x][i]):q[x];}const r=[];for(let i=0;i<XEP.length;i+=2)XEP[i+1]?r.push(...v[XEP[i]]):r.push(v[XEP[i]]);return r;};
 let r=phang([],0),hc=0,gh=0,di_=0,phep=0,tu=0;for(const e of P.ev){if(e.t>t)break;const u=t-e.t,o=e.cu,f=e.cat&&o.some(k=>k==='ngồi'||k==='quỳ')?1:(()=>{const x=e.cat?u+.24:u,z=.74,w=6.2832*1.75,wd=w*Math.sqrt(1-z*z);return 1-Math.exp(-z*w*x)*(Math.cos(wd*x)+z*w/wd*Math.sin(wd*x));})();const v=phang(o,u);r=r.map((x,i)=>x+(v[i]-x)*f);if(u>.16||e.cat){hc=0;gh=0;di_=0;phep=0;for(const k of o){const q=CUCHI[k]?CUCHI[k](u,P.s):{};hc=q.hc||hc;gh=q.gh||gh;di_=q.di||di_;phep=q.phep||phep;}tu=e.t;}}
 const o={};let i=0;for(let k=0;k<XEP.length;k+=2){const n=XEP[k+1];o[XEP[k]]=n?r.slice(i,i+n):r[i];i+=n||1;}
 const n=P.noi?P.noi(t):{mo:0,gat:0},V=P.van?P.van(t):null,gc=.6+.4*nhe(t*.6,P.s+2);
 if(CT&&CT.doc)o.dau[0]+=.17;if(CT&&K_.T&&P.ev.some(e=>e.t<=t&&e.cu.includes('đưa tay')&&t-e.t<4)){for(const a of[o.T,o.P]){a[1]+=.10;a[2]+=.07;}}
 const d={...g,x:P.x,z:P.z,y:o.y+(P.nang||0),yaw:Math.PI+P.yaw+o.quay+.05*nhe(t*.35,P.s),sc:(VAI[P.vai]||{}).sc||1,hong:o.hong+(g.hong-.668),hz:g.hz+o.hz,than:[g.than[0]+o.than[0],o.than[1]+.03*nhe(t*.5,P.s+7),g.than[2]+o.than[2]],dau:[.02+o.dau[0]+n.gat+.02*nhe(t*.7,P.s+3),o.dau[1]+.05*nhe(t*.45,P.s+5),.03*gc+o.dau[2]+.025*nhe(t*.55,P.s+9)],ikT:o.T,ikP:o.P,botT:o.bT,botP:o.bP,xo:o.xo,hc,gh,phep};
 if(V){d.x=V.x;d.z=V.z;const w=V.w;if(w>.01){const c=di(V.phi,V.chay?.52:.40),m=(a,b)=>a.map((v,i)=>v+(b[i]-v)*w);d.yaw=Math.PI+P.yaw+(V.yaw-P.yaw)*w;d.hong=tr(d.hong,c.hong,w);d.hx=tr(d.hx,c.hx,w);d.khung=m(d.khung,c.khung);d.botT=m(d.botT,c.botT);d.botP=m(d.botP,c.botP);d.than=[d.than[0]+(V.chay?.16:.05)*w,d.than[1]-c.khung[0]*.9*w,d.than[2]];const v=S1(6.2832*(V.phi-.05))*(V.chay?.22:.15),hy=V.chay?.24:.04;if(hc<1){d.ikT=m(d.ikT,[-.24,hy+Math.abs(v)*.2,.10-v,-.8,-.3,-.7]);d.ikP=m(d.ikP,[.24,hy+Math.abs(v)*.2,.10+v,.8,-.3,-.7]);}}}
 if(P.khoi){dienKhoi(P,t,d,hc,V);
  // the toy head is big: a hand aimed at the face stays in front of it, a raised arm goes up beside it, not through it
  for(const k of['ikT','ikP']){const q=d[k];if(q&&!q[6]&&q[1]>.62&&Math.abs(q[2]-.02)<.30&&Math.abs(q[0])<.31){const c=[...q];if(c[2]>.2)c[2]=Math.max(c[2],.32);else c[0]=(c[0]<0?-1:1)*.31;d[k]=c;}}}
 if(d.gh)d.y=0;return d;}
// ===== Blocky acting layer (Thế giới khối): never frozen, a gesture beat on every spoken line, listeners react,
// feelings show in the whole body, and big actions get an anticipation crouch. Pure function of t (dien() samples it 3x).
const TAY_RANH=new Set(['nói','gật đầu','lắc đầu','thở dài']),CU_LON=new Set(['bay vút','nhảy','nhảy mừng','té ngửa','ngã','đấm','cú đá','đạp','trèo','ném lên','chặt','bay','đẩy','tát','giơ tay','lăn','hắt hơi','vỗ tay']);
const xung=(x,a=.1,b=4)=>x<0?0:x<a?Math.sin(1.5708*x/a):Math.exp(-(x-a)*b); // fast rise, smooth decay
function dienKhoi(P,t,d,hc,V){d.vx=.278;d.cx=.1;/* broad Boong toy-block shoulders so arms clear the torso */const s=P.s||0,R1=i=>{const z=Math.sin(i*127.1+s*311.7)*43758.5453;return z-Math.floor(z);},tay=(a,dy,dz,dx)=>{a[0]+=dx;a[1]+=dy;a[2]+=dz;};
 let cur=null;for(const e of P.ev){if(e.t>t)break;cur=e.cu;}
 const ranh=!hc&&!d.gh&&!(P.vat&&P.vat(t))&&(!cur||!cur.length||cur.every(k=>TAY_RANH.has(k)))&&!(V&&V.w>.05);
 // idle: weight shift, sway and glances, each person on their own seed so nobody moves in sync
 const sd=P.sd||s,R2=i=>{const z=Math.sin(i*91.3+sd*57.9)*43758.5453;return z-Math.floor(z);};
 d.xo=[...(d.xo||[0,0,0,0,0])];d.xo[1]+=.045*nhe(t*(.8+.3*R2(1)),sd+21);d.than[1]+=.11*nhe(t*(.55+.2*R2(2)),sd+23);d.dau[1]+=.12*nhe(t*(.4+.2*R2(3)),sd+25);d.dau[0]+=.04*nhe(t*(.7+.3*R2(4)),sd+27);d.hong-=.012*(.5+.5*Math.sin(t*(1.7+.6*R2(5))+sd));if(d.hx!==undefined)d.hx+=.03*nhe(t*.7,sd+29);
 // own little actions on a personal schedule (slot length and offset differ per person): look around, shift weight,
 // scratch head, hands on hips, cross arms, bounce, stretch, nod
 const talk=(P.noiL||[]).some(([a,b])=>t>=a-.3&&t<=b+.3);
 if(!talk){const Ls=1.3+1.1*R2(6),x=t+R2(7)*Ls,k=Math.floor(x/Ls),u=x-k*Ls,e=Math.pow(Math.sin(Math.PI*u/Ls),1.6),r=R2(k+.37),sg=R2(k+.71)<.5?-1:1,A=ranh?8:5,a=Math.floor(r*A);
  if(a===0){d.dau[1]+=.38*sg*e;d.than[1]+=.12*sg*e;}else if(a===1){d.xo[1]+=.07*sg*e;d.hong-=.025*e;}else if(a===2){d.dau[0]+=.13*Math.pow(Math.sin(u*7.5),2)*e;}else if(a===3){d.than[0]-=.08*e;d.dau[0]-=.1*e;}else if(a===4){d.hong-=.03*Math.abs(Math.sin(u*8))*e;d.dau[2]+=.06*sg*e;}
  else{const Tg=a===5?[[.2,.8,.15,1,.1,.1],null]:a===6?[[.215,.05,.05,1,0,-.35],[-.215,.05,.05,-1,0,-.35]]:[[-.09,.25,.285,.9,-.5,.25],[.09,.30,.255,-.9,-.5,.25]],mx=(q,T)=>{if(T)for(let j=0;j<6;j++)q[j]+=(T[j]-q[j])*e;};mx(d.ikP,Tg[0]);mx(d.ikT,Tg[1]);if(a===5)d.dau[0]+=.08*e;}}
 // bystanders flinch at a comic event in the scene, each with their own small delay
 for(const gt of P.giat||[]){const x=t-gt-.04-.16*R2(gt);if(x<0||x>.9)continue;if(P.ev.some(ev=>Math.abs(ev.t-gt)<.6&&ev.cu&&ev.cu.some(k=>CU_LON.has(k))))break;const f=xung(x,.06,4.5);d.xo[0]-=.11*f;d.y+=.035*xung(x,.07,7);d.dau[0]-=.08*f;if(ranh){tay(d.ikP,.16*f,.05*f,.05*f);tay(d.ikT,.16*f,.05*f,-.05*f);}break;}
 // talking: a stroke every ~0.6 s (arm up and out, knee dip, lean, head nod); "!" bigger, "?" tilts the head
 const n=(P.noiL||[]).find(([a,b])=>t>=a-.12&&t<=b+.2);
 if(n){const a=n[0],b=n[1],txt=String(n[2]||''),w=mem((t-a+.12)/.22)*(1-mem((t-b)/.25))*(n[3]||1),to=/!/.test(txt)?1.4:1,st=.52+.16*R1(a*7),j=Math.floor((t-a-.08)/st);let p=0,lr=0;
  for(const k of[j,j-1]){if(k<0)continue;const q=xung(t-(a+.08+k*st),.12,4.5)*(.65+.35*R1(k+a));if(q>p){p=q;const r=R1(k*3+a);lr=r<.4?-1:r<.8?1:0;}}
  p*=w*to;d.than[0]+=.07*p+.03*w;d.hong-=.03*p+.01*w*(.5+.5*Math.sin(t*12.6+s));d.dau[0]+=.11*p-.02*w;d.dau[1]+=.05*w*Math.sin(t*3.1+s);if(/\?/.test(txt))d.dau[2]+=.09*w;
  if(ranh){const e=w*.05;if(lr>=0)tay(d.ikP,.2*p+e,.1*p+e*.6,.06*p);if(lr<=0)tay(d.ikT,.2*p+e,.1*p+e*.6,-.06*p);}if(to>1)d.xo[0]+=.06*w;}
 // listening: lean in, nod now and then, flinch at a shouted line
 else{const h=(P.nghe||[]).find(([a,b])=>t>=a&&t<=b+.3);if(h){const a=h[0],b=h[1],w=mem((t-a)/.3)*(1-mem((t-b)/.3)),T=1.3+.5*R1(a+s),x=(t-a-.35)%T,nod=x>0&&x<.5?Math.pow(Math.sin(Math.PI*x/.25),2):0;
   d.than[0]+=.05*w;d.dau[0]+=.1*nod*w;d.dau[2]+=.05*w*Math.sin(s*2.3);if(h[2]){const f=xung(t-a,.06,5);d.xo[0]-=.1*f;d.y+=.025*f;if(ranh){tay(d.ikP,.12*f,0,.03*f);tay(d.ikT,.12*f,0,-.03*f);}}}}
 // own feeling flips: jump back in shock, bounce with laughter, stomp in anger; slump when sad, lean back when smug
 let e='n',tf=-9;for(const[a,x]of P.mat||[]){if(a>t)break;if(x!==e){e=x;tf=a;}}const u=t-tf;
 if(u>=0&&u<1.6){if(e==='ngac'||e==='chong'){const f=xung(u,.07,4);d.xo[0]-=.17*f;d.y+=.05*xung(u,.08,7);if(ranh){tay(d.ikP,.18*f,.04*f,.04*f);tay(d.ikT,.18*f,.04*f,-.04*f);}}
  else if(e==='cuoi'||e==='het'){const k=Math.abs(Math.sin(u*16))*Math.exp(-u*1.4);d.than[0]+=.07*k;d.hong-=.02*k;d.dau[0]-=.05*k;}
  else if(e==='gian'||e==='dien'){const f=xung(u,.1,3);d.than[0]+=.12*f;d.hong-=.045*f;}}
 if(e==='buon'||e==='khoc'||e==='uam'){const k=kep(u/.5);d.than[0]+=.08*k;d.dau[0]+=.1*k;}else if(e==='vua')d.xo[0]-=.05*kep(u/.4);
 // anticipation before a big action + elastic bounce follow-through right as it lands
 for(const ev of P.ev){const x=ev.t-t;if(x>0&&x<.24&&ev.cu&&ev.cu.some(k=>CU_LON.has(k))){const a=Math.sin(1.5708*(1-x/.24));d.hong-=.07*a;d.than[0]+=.1*a;break;}
  const post=t-ev.t;if(post>=0&&post<.38&&ev.cu&&ev.cu.some(k=>CU_LON.has(k)||k==='chỉ tay'||k==='đưa tay')){const pop=Math.sin(post*22)*Math.exp(-post*8);d.hong-=.026*pop;d.y+=.03*Math.max(0,pop);d.dau[0]-=.04*pop;break;}}
 return d;}

// Xoay cả người sau khi giải tư thế: xo=[ngả trước(+)/sau(-), nghiêng, độ cao tâm xoay, nhấc lên, dời tới]
{const dang0=dang;dang=p=>{const d=dang0(p),x=p.xo;if(!x||(Math.abs(x[0])<1e-3&&Math.abs(x[1])<1e-3&&!x[3]&&!x[4]))return d;
 const R=nh(qz(x[1]),qx(x[0])),pv=[0,x[2]||0,0],D=[0,x[3]||0,x[4]||0],q=j=>cong(cong(pv,nv(R,j.map((v,k)=>v-pv[k]))),D);
 d.J=d.J.map((j,i)=>i===15||i===16?nv(R,j):q(j));if(d.bat)d.bat=q(d.bat);d.TM=cv(nh(R,cv(d.TM)));d.HM=cv(nh(R,cv(d.HM)));return d;};}
