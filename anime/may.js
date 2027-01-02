// MÁY ĐỌC KỊCH BẢN + ĐẠO DIỄN: chữ -> cảnh, nhân vật, cử chỉ, góc máy, phụ đề.
// docKB(chữ, {kieu, giongKe}) -> kb;  dungKB(kb, độ dài từng câu) -> TL;  veKB(giây) vẽ khung hình lên canvas C.
const bo=s=>s.normalize('NFC').toLowerCase().trim(),coTu=(s,w)=>new RegExp('(^|[^\\p{L}])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'($|[^\\p{L}])','u').test(s);
const NOI_={ // tên gọi trong kịch bản
 san_nha_que:['sân nhà quê','sân nhà','nhà quê','ngoài sân','sân nhà ở quê','quê nhà','ở quê','về quê'],nha_que_trong:['trong nhà','nhà quê, trong nhà','bếp nhà quê','bếp nhà','mâm cơm','bữa cơm','trong nhà quê','nhà mẹ'],van_phong:['văn phòng','phòng tư vấn','trung tâm tư vấn','trung tâm du học','công ty','phòng họp','phòng phỏng vấn','phòng làm việc'],san_bay:['sân bay','nhà ga sân bay'],may_bay:['máy bay','trên máy bay'],pho_dem:['phố đêm','phố đài loan','chợ đêm','đường phố','phố','ngoài đường','đài bắc'],cua_hang:['cửa hàng tiện lợi','cửa hàng','siêu thị','quán trà sữa'],ga_tau:['ga tàu','sân ga','ga tàu điện','tàu điện','chuyến tàu','bến xe'],lop_hoc:['lớp học','phòng học','thư viện','giảng đường'],cong_truong:['cổng trường','trường đại học','sân trường','trường học','khuôn viên trường'],xuong:['xưởng','nhà máy','kho hàng','xưởng làm việc','xưởng đài loan'],
 phong_giat:['phòng giặt','máy giặt','tiệm giặt','chỗ giặt đồ','nhà giặt'],nha_ba_chu:['nhà bà chủ','nhà bà chủ nhà','nhà chủ nhà','phòng khách','nhà cô chủ'],
 canh_dong:['cánh đồng','ruộng lúa','đồng lúa','ngoài đồng','đường làng'],phong_tro:['phòng trọ','ký túc xá','phòng ngủ','căn phòng','nhà trọ'],quan_mi:['quán mì','quán ăn','bếp quán','nhà hàng','quán mì bò','quán cơm','quán cà phê','quán'],
 lang_da:['làng cổ','cây đa','giếng nước','đầu làng','cổng làng','làng quê','trong làng','ngôi làng','giếng'],nha_tranh:['nhà tranh','túp lều','căn nhà tranh','sân nhà tranh','lều tranh'],trong_nha_tranh:['trong nhà tranh','bếp lửa','trong lều','trong túp lều','bếp xưa'],rung_than:['rừng thần','rừng','khu rừng','rừng sâu','trong rừng'],ao_sen:['ao sen','đầm sen','bờ ao','ao'],ben_song:['bến sông','bờ sông','dòng sông','sông'],cho_que:['chợ quê','phiên chợ','chợ'],cung_vua:['cung vua','ngai vàng','trong cung','đại điện','hoàng cung'],san_rong:['sân rồng','trước cung điện','cung điện','sân đình','kinh thành','lễ hội'],hang_kho_bau:['hang kho báu','hang đá','hang động','hang','kho báu'],thuy_cung:['thủy cung','long cung','dưới biển','dưới nước','đáy biển'],nui_tien:['núi tiên','trên núi','cõi tiên','thiên đình','trên mây','đỉnh núi','tiên giới']};
for(const[id,D]of Object.entries(KHO))if(D.goi&&!NOI_[id]){const x=new Set([bo(D.ten),'ký túc xá','quán trà sữa','phòng phỏng vấn']);for(const k in NOI_)NOI_[k]=NOI_[k].filter(n=>!x.has(n)||!D.goi.includes(n)&&n!==bo(D.ten));NOI_[id]=D.goi;}
const NOI_GAN={'bệnh viện':'van_phong','phòng bệnh':'van_phong','ngân hàng':'van_phong','khách sạn':'van_phong','biệt thự':'nha_ba_chu','công trường':'xuong','xóm trọ':'phong_tro','sân thượng':'pho_dem','công viên':'cong_truong','hầm xe':'xuong','xe khách':'may_bay','taxi':'pho_dem','ô tô':'pho_dem','nhà vệ sinh':'phong_tro','vườn':'san_nha_que','suối':'ben_song','đền':'lang_da','chùa':'lang_da','miếu':'lang_da'};
const AMB={san_nha_que:'que',canh_dong:'que',lang_da:'que',nha_tranh:'que',ao_sen:'que',ben_song:'que',rung_than:'dem',nui_tien:'que',san_bay:'san_bay',may_bay:'may_bay',pho_dem:'pho',cho_que:'pho',ga_tau:'pho',cong_truong:'que',xuong:'xuong',quan_mi:'bep',phong_tro:'mua',phong_giat:'xuong',trong_nha_tranh:'dem',bai_bien:'bien',vuon_cay:'que',ngo_xom:'que',san_bong:'san_bong'};
function timNoi(s){s=bo(s);if(KHO[s])return{id:s};let b=null,d=0;for(const[id,L]of Object.entries(NOI_))for(const n of[bo(KHO[id].ten),...L]){const k=n.length+(KHO[id].tu?.5:0);if(k>d&&coTu(s,n)){d=k;b=id;}}if(b)return{id:b};for(const[n,id]of Object.entries(NOI_GAN))if(coTu(s,n))return{id,gan:n};return null;}
const timBuoi=(s,id)=>{s=bo(s);const w=/đêm|tối|khuya/.test(s)?'dem':/chiều|hoàng hôn/.test(s)?'chieu':/sáng|trưa|ban ngày|bình minh/.test(s)?'sang':null,B=KHO[id].buoi;const v=w==='dem'?'nha':'nhaSang';return w&&B.includes(w)?w:w&&B.includes(v)?v:B[0];};
// đoán nét mặt, cử chỉ từ lời khi kịch bản không ghi
const DOAN_E=[['khoc',/khóc|nước mắt|nức nở|òa lên/],['ngac',/giật mình|bất ngờ|hóa ra|không ngờ|bỗng|đột nhiên|sững|hoảng|sốc|\?!|cái gì/],['gian',/tức giận|nổi giận|quát|mắng|đuổi|độc ác|cút/],['buon',/buồn|nhớ nhà|nhớ mẹ|một mình|cô đơn|lo lắng|mệt|tủi|đói|rét|thở dài|xin lỗi|trượt|nợ|hối hận|nghèo/],['cuoi',/cười|vui|mừng|hạnh phúc|cảm ơn|thành công|đậu rồi|đỗ|tuyệt|thích quá/]];
const DOAN_C=[['ngủ gật',/ngủ gật|gục ngủ|ngủ quên/],['trèo',/trèo cây|trèo tường|trèo lên|leo cây|leo tường|leo lên cây/],['ném lên',/ném\s+[^,.!?]{0,18}lên(?:\s+cây|\s+trời|\s+cao)?|chọi\s+[^,.!?]{0,18}lên/],['đạp',/giơ chân đạp|đạp vào|đạp mạnh|đạp gốc|đá vào gốc/],['đẩy',/đẩy |đẩy$|xô đổ/],['té ngửa',/té ngửa|ngã ngửa|ngã chổng vó/],['lăn',/lăn lộn|lộn nhào|lăn tròn/],['bay',/bay lên|bay vút|cất cánh/],['nhảy',/nhảy lên|bật nhảy|nhảy cẫng/],['hắt hơi',/hắt hơi|hắt xì|nhảy mũi/],['ngã',/ngã |ngã$|ngã,|té ngửa|té nhào|trượt chân/],['gọi điện',/gọi điện|gọi về|điện thoại reo|nghe máy|a ?lô|alo|mẹ gọi/],['xem điện thoại',/nhắn tin|tin nhắn|điện thoại|mở máy|zalo|facebook/],['lắc đầu',/tôi lắc đầu/],['ăn',/bát mì|ăn mì|ăn cơm|bữa tối|gói mì|bát cơm|húp/],['cầm hộ chiếu',/hộ chiếu|visa|vé máy bay|tấm vé|cầm vé/],['quỳ',/quỳ/],['chắp tay',/van xin|cầu xin|khấn|lạy/],['cúi chào',/cúi đầu|xin lỗi|cảm ơn|dạ thưa|xin chào|chào /],['ôm',/ôm chầm|ôm lấy|ôm mẹ|ôm con/],['nhảy mừng',/reo lên|nhảy lên|sung sướng/],['lau mồ hôi',/mồ hôi|mệt lả|kiệt sức/],['làm việc',/làm thêm|rửa bát|dọn dẹp|lau bàn|đi làm|cấy lúa|quét nhà|nấu cơm|tan ca|ca làm/],['suy nghĩ',/nghĩ|tính toán|tự hỏi|phân vân|học bài|đếm lại/],['chạy',/chạy|đuổi theo|(?<![A-Za-zÀ-ỹđĐ])rượt/],['đi',/bước đi|lên đường|đi bộ|đi mãi|bước xuống|bước ra|cuốc bộ/],['chỉ tay',/chỉ tay|chỉ vào|kia kìa/],['vẫy tay',/vẫy|tạm biệt/],['lau nước mắt',/khóc|nước mắt/],['ngồi',/ngồi/],['lắc đầu',/không được|lắc đầu|không phải/],['gật đầu',/gật đầu|đồng ý|vâng/]];
const doanE=s=>{s=bo(s);const m=DOAN_E.find(([,r])=>r.test(s));return m&&m[0];},doanC=s=>{s=bo(s);const m=DOAN_C.find(([,r])=>r.test(s));return m&&m[0];};
const G_NAM=['Hải Đăng','Quốc Tuấn','Minh Đức','Thiện Minh','Xuân Vĩnh','Phạm Tuyên','Thanh Bình','Adam bựa'],G_NU=['Trúc Ly','Ngọc Huyền','Mai Anh','Quỳnh Anh','Ngọc Linh','Đoan Trang'];
const LENH=/^\s*(TÊN|KIỂU|KHUNG|NHẠC|VAI|NGƯỜI KỂ|CẢNH|KỂ|VÀO|RA|CHỮ|XOÁY|KẾT|BẢNG|NGUỒN|DẤU|NGHĨ|BÀI ĐĂNG|THẾ GIỚI|SIÊU NĂNG LỰC|PHẦN\s*\d+|DỪNG HÌNH|TUA NHANH|NHÃN ĐẠO CỤ|KẾ HOẠCH)\s*(\([^)]*\))?\s*:/i;
let CHU_TAT=0,DAU_={},TMP_=null,TMPk='',MO_IN=0,BIA_=0,ZC_=null,DUNG_AI=null;

function docKB(s,o={}){
 s=s.normalize('NFC').replace(/`{3}\w*|`|\*\*|__/g,'').replace(/[“”]/g,'"');
 // Extract optional AI prop-label block ("NHÃN ĐẠO CỤ: {...}") before parsing script lines
 let nhanRaw=o.nhan||null,khRaw=o.keHoach||null;
 // Whole-script story plan ("KẾ HOẠCH: {...}" on one line), written by AI and edited by the user on the web page
 {const m=s.match(/^\s*KẾ HOẠCH\s*:\s*(.*)$/im);if(m){s=s.replace(m[0],'');if(!khRaw){try{khRaw=JSON.parse(m[1]);}catch(e){}}}}
 const ni=s.search(/^\s*NHÃN ĐẠO CỤ\s*:/im);
 if(ni>=0){const txt=s.slice(ni).replace(/^\s*NHÃN ĐẠO CỤ\s*:\s*/i,'').trim();s=s.slice(0,ni).trim();
  if(!nhanRaw){try{const parsed=JSON.parse(txt);nhanRaw=Array.isArray(parsed)?parsed:(Array.isArray(parsed.nhan)?parsed.nhan:null);}catch(e){}}}
 const V_=docVe(s),kb={khoi:!!o.khoi||/^\s*THẾ GIỚI\s*:\s*khối/im.test(s),thieu:[],tuVe:V_.ten,ten:'',kieu:null,khung:[],nhac:'tram_lang',nguon:'',canh:[],loi:[],bao:[],bai:'',vai:{},doan:0,nhan:null};
 if(Array.isArray(nhanRaw)&&nhanRaw.length){kb.nhan={};for(const item of nhanRaw){if(!item||typeof item.i!=='number')continue;
  const cam=Array.isArray(item.cam)?item.cam.filter(c=>c&&c.id&&VAT[c.id]&&c.ai):[];
  const bay=Array.isArray(item.bay)?item.bay.filter(b=>b&&b.id&&VAT[b.id]&&b.ai):[];
  const dien=Array.isArray(item.dien)?item.dien.filter(d=>d&&d.ai&&(d.cu&&CUCHI[d.cu]||d.e||d.nhin)):[];
  const goc=['rong','trung','can'].includes(item.goc)?item.goc:null;
  if(cam.length||bay.length||dien.length||goc)kb.nhan[item.i]={cam,bay,dien,goc};}
  if(!Object.keys(kb.nhan).length)kb.nhan=null;}
 s=V_.con;kb.bao.push(...V_.loi);const bd=s.search(/^\s*BÀI ĐĂNG\s*:/im);if(bd>=0){kb.bai=s.slice(bd).replace(/^\s*BÀI ĐĂNG\s*:\s*/i,'').trim();s=s.slice(0,bd);}
 const coCanh=/^\s*CẢNH\s*(\d+)?\s*[:.]/im.test(s);if(!coCanh)s=tuChia(s,kb);
 const vai=kb.vai,giong={};let c=null,cho=null,ke=null,gKe=o.giongKe||null,n=0;const bao=(x)=>kb.bao.push(`Dòng ${n+1}: ${x}`);
 const giongCua=t=>{if(giong[t])return giong[t];const v=VAI[vai[t]],g=v.giong,da=new Set(Object.values(giong));return giong[t]=da.has(g)?(v.nu?G_NU:G_NAM).find(x=>!da.has(x))||g:g;};
 const THAY=[['nam','ban_nam','ban_nam2','tong_tai','tu_van'],['nu','ban_nu','ban_nu2','y_ta','co_giao'],['bo','chu_hang_xom','thay_giao'],['me','co_hang_xom','ba_chu'],['trai_ngheo','hoang_tu','linh'],['co_tam','co_cam','cong_chua']],doiKieu=(m,t)=>{const da=Object.entries(vai).filter(([k])=>k!==t).map(x=>x[1]);if(!da.includes(m))return m;const L=THAY.find(L=>L.includes(m));return L&&L.find(x=>!da.includes(x))||m;};
 const thieu=(loai,ten)=>{ten=ten.normalize('NFC').toLowerCase().trim();const bu=loai==='canh'?(/đêm|tối/.test(ten)?'đêm':/chiều|hoàng hôn/.test(ten)?'chiều':'sáng'):'';ten=ten.replace(/[,.]?\s*(ban )?(sáng|trưa|chiều|tối|đêm|đêm mưa|ban ngày|hoàng hôn)(?=$|,).*$/,'').replace(/[(),"]/g,' ').replace(/\s+/g,' ').trim().slice(0,40);if(ten.length>1&&!kb.thieu.some(x=>x.ten===ten&&x.loai===loai))kb.thieu.push({loai,ten,bu});},gan=(o,g)=>{for(const k of['do','doc','kinh','non'])if(g[k]!==undefined)o[k]=g[k];(g.thieu||[]).forEach(t=>thieu('do',t));return o;};
 const lay=t=>{t=t.replace(/[“”"]/g,'').trim();const k=Object.keys(vai).find(x=>bo(x)===bo(t));if(k)return k;let m=timVai(t);const Ng=timNghe(t);if(Ng&&(!m||Ng.d>=Math.max(0,...VAI[m].goi.filter(x=>coTu(bo(t),x)).map(x=>x.length)))){vai[t]=ghepVai(t,t).id;return t;}if(!m){bao(`chưa biết "${t}" là ai, tạm dùng Bạn nam. Thêm dòng VAI: ${t} = kiểu nhân vật`);m='ban_nam';}vai[t]=doiKieu(m,t);return t;};
 const tach=t=>t.split(/;|,(?![^(]*\))/).map(p=>p.match(/^\s*([^(]+?)\s*(?:\((.*)\))?\s*$/)).filter(Boolean).map(z=>{const g=docNgoac(z[2]);if(g.la.length)bao(`chưa có cử chỉ "${g.la.join(', ')}", bỏ qua`);return gan({ten:lay(z[1]),e:g.e,cu:g.cu},g);});
 const canh=()=>{if(!c){c={id:o.kieu==='cotich'?'lang_da':'phong_tro',ds:[],muc:[]};c.b=KHO[c.id].buoi[0];kb.canh.push(c);}return c;},them=x=>canh().muc.push(x);
 const noi=(x,l)=>{l=l.trim().replace(/^"(.*)"$/,'$1').trim();if(l.split(/\s+/).length>34)bao('câu dài quá, nên tách làm hai');x.i=kb.loi.length;const hien=l.replace(/\*/g,'');kb.loi.push({ai:x.ai||'ke',ke:x.k==='ke'?1:0,loi:hien.replace(/…|\.\.\./g,',').replace(/^\s*,/,'').trim(),hien});x.hien=hien;them(x);};
 const choPhan=[];const D=s.split(/\r?\n/);for(n=0;n<D.length;n++){let l=D[n].trim().replace(/^(?:[-•–]\s+|\d+[.)]\s+)/,''),m;if(!l||l.startsWith('#')||/^[-=_*]{3,}$/.test(l))continue;
  let mf=null;for(const[k,re]of MAY_TU){const m_=l.match(new RegExp('\\(([^)]*?)('+re.source+')','i'));if(m_){mf=k;l=l.replace(new RegExp('(\\([^)]*?)('+re.source+')','i'),'$1').replace(/\(\s*,\s*/,'(').replace(/,\s*,/,',').replace(/\s*,\s*\)/,')').replace(/\s*\(\s*\)/,'');break;}}
  let zf=0;if(/\([^)]*\bzoom\b/i.test(l)){zf=1;l=l.replace(/\bzoom( mạnh)?\b/i,'').replace(/\(\s*,\s*/,'(').replace(/,\s*,/,',').replace(/\s*,\s*\)/,')').replace(/\s*\(\s*\)/,'');}
  if(m=l.match(/^TÊN(?: PHIM)?\s*:\s*(.+)/i))kb.ten=m[1].trim();
  else if(m=l.match(/^KIỂU\s*:\s*(.+)/i)){if(/người/i.test(m[1])&&/một|1/i.test(m[1]))kb.kieu='ke';}
  else if(m=l.match(/^KHUNG\s*:\s*(.+)/i))kb.khung=m[1].split('|').map(x=>x.trim()).filter(Boolean).slice(0,2);
  else if(m=l.match(/^NHẠC\s*:\s*(.+)/i)){const x=bo(m[1]);kb.nhac=/kịch tính|hồi hộp|căng thẳng|hành động|rượt đuổi/.test(x)?'kich_tinh':/lofi|chill|thư giãn/.test(x)?'lofi':/tươi|vui|sáng/.test(x)?'tuoi_sang':/nhẹ/.test(x)?'nhe_nhang':/trầm|buồn|kịch/.test(x)?'tram_lang':/^[a-z0-9_]+$/.test(x)?x:'tram_lang';}
  else if(m=l.match(/^NGUỒN\s*:\s*(.+)/i))kb.nguon=m[1].trim();
  else if(m=l.match(/^VAI\s*:\s*(.+)/i))m[1].split(/;/).forEach(p=>{const[a,b=a]=p.split('=').map(x=>x.trim());if(!a)return;if(typeof MO_VAI==='object')MO_VAI[a]=b;const g=b.match(/giọng\s+([^,]+)/i),gv=ghepVai(b,a),v=gv.id;if(gv.thieu)thieu('nguoi',gv.thieu);vai[a]=(VAI[v]||{}).tu?v:doiKieu(v,a);if(g)giong[a]=g[1].trim();if(c)c.doi=1;});
  else if(m=l.match(/^NGƯỜI KỂ\s*:\s*(.+)/i)){const g=m[1].match(/giọng\s+([^,)]+)/i);if(g)gKe=g[1].trim();const t=m[1].replace(/,?\s*\(?giọng.*/i,'').trim();if(t&&!/^(lời dẫn|dẫn chuyện)$/i.test(t))ke=t;}
  else if(m=l.match(/^CẢNH\s*(?:\d+)?\s*[:.]\s*(.+)/i)){const[noi_,nguoi]=m[1].split('|');let q=timNoi(noi_.split('+')[0]);if(!q){q={id:c?c.id:o.kieu==='cotich'?'lang_da':'phong_tro'};bao(`chưa có cảnh "${noi_.trim()}", tạm dùng ${KHO[q.id].ten}`);thieu('canh',noi_.split('+')[0]);}else if(q.gan)thieu('canh',noi_.split('+')[0]),bao(`chưa có cảnh "${q.gan}", tạm dùng cảnh gần giống: ${KHO[q.id].ten}`);
   c={id:q.id,b:timBuoi(noi_,q.id),ds:[],muc:[...choPhan.splice(0)],hai:/\+/.test(noi_)?timNoi(noi_.split('+')[1]):null};kb.canh.push(c);cho=null;if(nguoi)tach(nguoi).forEach(p=>{c.ds.push(p.ten);if(p.e||p.cu.length||p.do||p.kinh)c.muc.push({k:'lam',...p});});}
  else if(m=l.match(/^CÓ\s*:\s*(.+)/i))tach(m[1]).forEach(p=>{canh().ds.push(p.ten);if(p.e||p.cu.length)c.muc.push({k:'lam',...p});});
  else if(m=l.match(/^(VÀO|RA)\s*:\s*(.+)/i))tach(m[2]).forEach(p=>them({k:bo(m[1])==='ra'?'ra':'vao',...p}));
  else if(m=l.match(/^(?:CHỮ|DẤU)\s*:\s*(.+)/i))them({k:'chu',s:m[1]});else if(m=l.match(/^XOÁY\s*:\s*(.+)/i))them({k:'xoay',s:m[1]});
  else if(/^THẾ GIỚI\s*:/i.test(l)){}
  else if(m=l.match(/^SIÊU NĂNG LỰC\s*:\s*(.+)/i))them({k:'sieu',s:m[1].trim()});
  else if(m=l.match(/^PHẦN\s*(\d+)\s*[:.]?\s*(.*)$/i)){const x={k:'phan',so:m[1],s:m[2].trim()};if(c)them(x);else choPhan.push(x);}
  else if(m=l.match(/^DỪNG HÌNH\s*(?:\(([^)]*)\))?\s*:?\s*(.*)$/i))them({k:'dung',ten:m[1]?lay(m[1]):null,s:m[2].trim()||'TÔI'});
  else if(m=l.match(/^TUA NHANH\s*:?\s*(.*)$/i))them({k:'tua',s:m[1].trim()});
  else if(m=l.match(/^KẾT\s*:\s*(.+)/i)){const x={k:'ket',s:m[1].split('|').map(x=>x.trim()).filter(Boolean)};/* blocky: the narrator reads the call to action, so the end card is voiced */if(kb.khoi&&x.s[0]){const h=x.s[0];x.i=kb.loi.length;x.hien=h;kb.loi.push({ai:'ke',ke:1,loi:h.replace(/…|\.\.\./g,',').trim(),hien:h});}them(x);}
  else if(m=l.match(/^NGHĨ\s*(?:\(([^)]*)\))?\s*:\s*(.+)/i))them({k:'nghi',ten:m[1]?lay(m[1]):null,s:m[2]});
  else if(m=l.match(/^BẢNG\s*:\s*([^|]+)(?:\|\s*(?:ghi chú\s*:)?\s*(.+))?/i)){cho={k:'bang',ten:m[1].trim(),ghi:(m[2]||'').trim(),hang:[]};them(cho);}
  else if((m=l.match(/^\+\s*(.+?)\s*=\s*(.+)$/))&&cho){cho.hang.push([m[1],m[2]]);them({k:'hang',b:cho,j:cho.hang.length-1});}
  else if(m=l.match(/^KỂ\s*(?:\(([^)]*)\))?\s*:\s*([^|]+?)\s*(?:\|\s*(.+))?$/i)){const x={k:'ke'},h=m[3]||'';let z;if(m[1])x.ai=lay(m[1]);
   if(z=h.match(/^HÌNH\s*:\s*([^(]+?)\s*(?:\((.+)\))?$/i)){x.hinh=timDo(z[1],0)&&!DO_VAT.ten.includes(bo(z[1]))?null:DO_VAT.ma(z[1]);x.chu=z[2]||'';if(!x.hinh&&(x.vat=timDo(z[1])))x.hinh='3d';if(!x.hinh){thieu('do',z[1]);bao(`chưa có đồ vật "${z[1].trim()}", thay bằng cảnh thường`);}}
   else if(z=h.match(/^XOÁY\s*:\s*(.+)$/i))x.xoay=z[1];else if(z=h.match(/^NỔI BẬT\s*:\s*(.+)$/i)){x.nguoi=tach(z[1]).slice(0,1);x.tia=1;}
   else if(z=h.match(/^VÀO\s*:\s*(.+)$/i)){x.nguoi=tach(z[1]);x.vao=1;}else if(z=h.match(/^\*?\s*(.+?)\s+tát\s+(.+)$/i)){x.nguoi=[...tach(z[1]),...tach(z[2])];x.nguoi[0].cu=['tát'];x.nguoi[1].e='ngac';}
   else if(h)x.nguoi=tach(h);if(x.nguoi&&x.nguoi.length>3){bao('chỉ nên tối đa 3 người trong một hình');x.nguoi.length=3;}noi(x,m[2]);}
  else if(m=l.match(/^\*\s*(.+?)\s+tát\s+(.+)$/i)){them({k:'lam',ten:lay(m[1]),cu:['tát'],e:'gian'});them({k:'lam',ten:lay(m[2]),cu:[],e:'ngac',cung:1});}
  else if(m=l.match(/^\[\s*([^:\]]+?)\s*:\s*([^\]]+)\]$/)){const g=docNgoac(m[2]);if(g.la.length)bao(`chưa có cử chỉ "${g.la.join(', ')}", bỏ qua`);them(gan({k:'lam',ten:lay(m[1]),e:g.e,cu:g.cu},g));}
  else if(m=l.match(/^ĐẶT\s*:\s*(.+)/i))m[1].split(/[;,]/).forEach(t=>{t=t.trim();if(!t)return;const bq=t.match(/["“”]([^"“”]{1,26})["“”]/);if(bq){(canh().bien=c.bien||[]).push(bienChu('bien_dung',bq[1]));return;}const id=timDo(t);if(id)(canh().dat=c.dat||[]).push(id);else{thieu('do',t);bao(`chưa có đồ "${t}"`);}});
  else if(m=l.match(/^([^:("]{1,30}?)\s*(?:\(([^)]*)\))?\s*:\s*(.+)$/)){const g=docNgoac(m[2]);if(g.la.length)bao(`chưa hiểu "${g.la.join(', ')}", bỏ qua`);noi(gan({k:'noi',ai:lay(m[1]),e:g.e,cu:g.cu},g),m[3]);}
  else if(m=l.match(/^([^:(]{1,30}?)\s*\(([^)]*)\)$/)){const g=docNgoac(m[2]);them(gan({k:'lam',ten:lay(m[1]),e:g.e,cu:g.cu},g));}
  else noi({k:'ke'},l);if(zf){const L=canh().muc,x=L[L.length-1];if(x)x.zoom=1;}if(mf){const L=canh().muc,x=L[L.length-1];if(x)x.may=mf;}}
 if(choPhan.length)choPhan.forEach(them);
 // ai kể
 const coThoai=kb.canh.some(c=>c.muc.some(x=>x.k==='noi'));if(!kb.kieu)kb.kieu=coThoai?'thoai':'ke';const toi=kb.loi.some(l=>l.ke&&/(^|\s)(tôi|mình|tớ)(\s|,|$)/i.test(l.loi));
 if(ke)ke=lay(ke);else if(toi)ke=Object.keys(vai).find(k=>/^(tôi|mình)$/i.test(k))||(Object.keys(vai)[0]||(vai['Tôi']='nam','Tôi'));kb.ke=ke;if(kb.khoi&&typeof khoiVai==='function')khoiVai(kb);if(gKe===null)gKe=kb.khoi?'boong_witty':ke?giongCua(ke):o.kieu==='cotich'?'Thiền Tâm Đức':'Minh Đức';
 // blocky: one storyteller reads every line (narration and dialogue); dialogue is only marked to be read a bit livelier
 for(const c of kb.canh)for(const x of c.muc)if(x.i!==undefined){const L=kb.loi[x.i];L.giong=kb.khoi?gKe:x.k==='ke'?(x.ai?giongCua(x.ai):gKe):giongCua(x.ai);if(kb.khoi&&x.k==='noi')L.bieu=1;}
 for(const c of kb.canh){const d=new Set(c.ds);for(const x of c.muc){for(const a of[x.k==='noi'?x.ai:null,x.k==='bang'?null:x.ten,...(x.nguoi||[]).map(p=>p.ten)])if(a)d.add(a);}if(!d.size&&ke)d.add(ke);if(!d.size&&Object.keys(vai).length)d.add(Object.keys(vai)[0]);c.ds=[...d];if(c.ds.length>4)kb.bao.push(`Cảnh "${KHO[c.id].ten}" có ${c.ds.length} người, nên tối đa 3`);}
 kb.canh=kb.canh.filter(c=>c.muc.length);if(kb.doan)kb.canh=kb.canh.reduce((R,c)=>{const q=R[R.length-1];if(q&&q.id===c.id&&q.b===c.b){q.muc.push(...c.muc);q.ds=[...new Set([...q.ds,...c.ds])];}else R.push(c);return R;},[]);const kiem={};for(const[a,v]of Object.entries(vai)){if(kiem[v])kb.bao.push(`${a} và ${kiem[v]} cùng một kiểu nhân vật nên trông giống hệt nhau`);kiem[v]=a;}
 if(kb.khoi)for(const x of kb.loi){let lo=(x.hien||'').normalize('NFC').toLowerCase();for(const n of Object.keys(kb.vai)){const k=bo(n);if(k.length>1)lo=lo.replace(new RegExp('(?<![\\p{L}])'+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\p{L}])','gu'),' '.repeat(k.length));}
  for(const m of lo.matchAll(VB_HIT)){const i=m.index,a=Math.max(lo.lastIndexOf('.',i-1),lo.lastIndexOf('!',i-1),lo.lastIndexOf('?',i-1))+1,win=lo.slice(Math.max(a,i-80),i);if(VBAY.some(o=>win.search(o.re)>=0))continue;if(/^vào /.test(m[0])&&!VB_NEM.test(win))continue;if(/(?<![\p{L}])(chưa|không|chẳng|chả|đừng)(?![\p{L}])/u.test(win))continue;const r=doBay(win);if(r&&!r.id)thieu('do',r.ten);}
  for(const m of lo.matchAll(/(?<![\p{L}])(cầm|bê|bưng|ôm|xách|vác|giơ|cắp)\s+((?:cả\s+)?(?:cái|chiếc|con|quả|cuốn|quyển|bó|thùng|bao|tấm)\s+[^,.;:!?]{2,30})/gu)){const r=doBay(m[2]+' .');if(r&&!r.id&&!timDo(m[2]))thieu('do',r.ten);}}   /* "một con vịt bay tới tát bốp", "bê cái bánh kem": not in the catalog -> drawn for this script */
 if(kb.khoi){
  // Auto-split outdoor scenes when a narration line signals a time-of-day change ("Sáng ra...", "Tối đó...", "Chiều hôm sau...")
  const buoiMoi=(s,id)=>{const B=(KHO[id]||{}).buoi||[];if(B.length<2)return null;const lo=bo(s||'');
   const w=/(^|[.!?]\s*)(sáng ra|sáng hôm sau|hôm sau|trời sáng|bình minh|buổi sáng)(?![\p{L}])/u.test(lo)?'sang':/(^|[.!?]\s*)(chiều đến|chiều hôm đó|chiều hôm sau|hoàng hôn|buổi chiều)(?![\p{L}])/u.test(lo)?'chieu':/(^|[.!?]\s*)(tối đó|tối hôm đó|đêm đó|đêm hôm đó|trời tối|buổi tối)(?![\p{L}])/u.test(lo)?'dem':null;
   return w&&B.includes(w)?w:null;};
  const splitCanh=[];
  for(const c of kb.canh){
   let cur={...c,muc:[],ds:[...c.ds],dat:c.dat?[...c.dat]:undefined};splitCanh.push(cur);
   for(const x of c.muc){
    const bm=cur.muc.length&&x.k==='ke'?buoiMoi(x.hien,cur.id):null;
    if(bm&&bm!==cur.b){cur={...c,b:bm,muc:[x],ds:[...c.ds],dat:c.dat?[...c.dat]:undefined};splitCanh.push(cur);}
    else cur.muc.push(x);
   }
  }
  kb.canh=splitCanh;
  if(khRaw)kb.kh=chuanKH(khRaw,kb);if(kb.kh)khTruocKB(kb);   /* plan scene indexes are the scenes after the time-of-day split, as the web page sees them */
  // Detect fruit trees named in the script or each outdoor scene and place them into the scene
  const allTxt=bo([kb.ten,...kb.khung,...kb.loi.map(x=>x.hien||'')].join(' '));
  const cayChinh=CAY_TRAI.find(o=>o.re.test(allTxt))||null;
  for(const c of kb.canh){const txt=bo(c.muc.map(x=>x.hien||'').join(' '));let ct=CAY_TRAI.find(o=>o.re.test(txt))||null;
   if(!ct&&cayChinh&&KHO[c.id]&&KHO[c.id].ngoaiTroi&&(/(cây này|gốc cây|dưới gốc|lên cây|trên cây|cả cây|quả rơi|rơi xuống|rơi trúng|hái trộm|bổ )/.test(txt)||(VAT[cayChinh.qua]&&coTu(txt,bo(VAT[cayChinh.qua].ten)))))ct=cayChinh;
   if(ct&&VAT[ct.cay]){c.cay=ct.cay;c.qua=ct.qua;if(!(c.dat||[]).includes(ct.cay))(c.dat=c.dat||[]).push(ct.cay);}}
 }
 for(const c of kb.canh)if(c.dat)c.id=canhCoDo(c.id,c.dat);tachDauDay(kb);if(!kb.ten)kb.ten=(kb.loi[0]?kb.loi[0].hien.split(/\s+/).slice(0,8).join(' '):'Phim');kb.bao=[...new Set(kb.bao)];return kb;}

// Gọi điện: người ở đầu dây bên kia phải ở nơi của họ, không đứng chung phòng với người gọi.
const NHA={me:'nha_que_trong',bo:'nha_que_trong',ba:'nha_que_trong',ong:'nha_que_trong',me_ngheo:'nha_que_trong',ba_chu:'nha_ba_chu',chu_quan:'quan_mi',co_giao:'van_phong',thay_giao:'van_phong',tu_van:'van_phong',bac_si:'van_phong',tong_tai:'van_phong'};
function canhCoDo(id,dat){const G=KHO[id],ma='tu_dat_'+id+'_'+dat.join('_');if(KHO[ma])return ma;KHO[ma]={...G,tu:1,goc:G.goc||id,luoi:null,anh(g,b){G.anh&&G.anh(g,b);},dung(L,b){let M=L;if(G.luoi){const q=G.luoi();for(let i=0;i<q.v.length;i++)L.v.push(q.v[i]);L.b.push(...q.b);L.s.push(...q.s);}else G.dung(L,b);const[,X,Z]=G.thu||[0,0,3];dat.slice(0,4).forEach((d,i)=>{const isTree=d.startsWith('cay_');let best=[1e9,0,0];
  const xs=isTree?[1.18,-1.18,1.55,-1.55,.85,-.85]:(i%2?[1.05,1.35,-1.05,-1.35,.7,-.7]:[-1.05,-1.35,1.05,1.35,-.7,.7]);
  const zs=isTree?[Z+1.35,Z+1.05,Z+1.7]:[Z+.75,Z+.45,Z+1.1];
  for(const x of xs)for(const z of zs){let p=Math.abs(x-(isTree?1.18:(i%2?1.05:-1.05)))*.6+Math.abs(z-(isTree?Z+1.35:Z+.75));for(const[a,e]of L.b)if(e[1]>.12&&a[1]<1.4&&x>a[0]-.35&&x<e[0]+.35&&z>a[2]-.3&&z<e[2]+.3)p+=5;if(p<best[0])best=[p,x,z];}
  const[,x,z]=best;(KHO[ma].vt=KHO[ma].vt||[])[i]=[d,x,z];if(isTree)KHO[ma].cay=[d,x,z];const P=new Luoi(),D=VAT[d],up=D.cam==='dat'||D.cam==='keo'?0:D.cam==='xach'?.45:.10,q=isTree?(x>0?.12:-.12):(x>0?.35:-.35),c=Math.cos(q),s_=Math.sin(q),k=D.co||1;D.ve(P,()=>[0,0,.001,.001]);for(let i=0;i<P.v.length;i+=12){const[a,e,f]=P.v.slice(i,i+3),[m,n,o]=P.v.slice(i+3,i+6);P.v[i]=x+(a*c+f*s_)*k;P.v[i+1]=e*k+up;P.v[i+2]=z+(-a*s_+f*c)*k;P.v[i+3]=m*c+o*s_;P.v[i+5]=-m*s_+o*c;}for(let i=0;i<P.v.length;i++)L.v.push(P.v[i]);L.b.unshift(isTree?[[x-.32,0,z-.32],[x+.32,2.2,z+.32]]:[[x-.4*k,0,z-.28],[x+.4*k,.8,z+.28]]);});}};return ma;}
const gocCanh=id=>(KHO[id]||{}).goc||id;
const DTHOAI=p=>p.cu&&p.cu.some(k=>k==='gọi điện'||k==='xem điện thoại');
function tachDauDay(kb){if(kb.kieu!=='ke')return;const xa=(p,c)=>{const n=NHA[vaiGoc(kb.vai[p.ten])];return n&&p.ten!==kb.ke&&n!==c.id&&!(n==='nha_que_trong'&&c.id==='san_nha_que')?n:null;},co=kb.canh.some(c=>c.muc.some(x=>(x.nguoi||[]).some(DTHOAI)||/gọi điện|điện thoại|nhắn tin|cuộc gọi|đầu dây|gọi video/i.test(x.hien||'')));if(!co)return;const R=[];
 for(const c of kb.canh){const gap=new Set();for(const x of c.muc)if(x.nguoi&&x.nguoi.length>1&&!x.nguoi.some(DTHOAI))x.nguoi.forEach(p=>gap.add(p.ten)); // đã đứng cùng nhau ngoài đời trong cảnh này
  const goi=new Set();for(const x of c.muc)for(const p of x.nguoi||[])if(DTHOAI(p)&&xa(p,c)&&!gap.has(p.ten))goi.add(p.ten);const rieng=/^(phong_tro|phong_giat|lop_hoc|may_bay|xuong)$/.test(c.id);
  let q=null;const mo=(id,b,m)=>{if(!q||q.id!==id){q={...c,id,b,muc:[],ds:[],noi:m};R.push(q);}return q;};
  for(const x of c.muc){let n=null;if(x.nguoi&&x.nguoi.length){const X=x.nguoi.filter(p=>goi.has(p.ten)||rieng&&x.nguoi.length===1&&xa(p,c)&&!gap.has(p.ten)),G=x.nguoi.filter(p=>!X.includes(p));if(X.length){const noiX=X.some(p=>p.cu.includes('nói')),noiG=G.some(p=>p.cu.includes('nói'));if(!G.length||noiX&&!noiG){n=xa(X[0],c);x.nguoi=X;for(const p of X)if(!DTHOAI(p))p.cu=['gọi điện',...p.cu.filter(k=>k==='nói')];}else x.nguoi=G;}}
   const Q=n?mo(n,KHO[n].buoi[0],1):mo(c.id,c.b,R.length&&q?1:0);Q.muc.push(x);for(const p of x.nguoi||[])if(!Q.ds.includes(p.ten))Q.ds.push(p.ten);}
  for(const Q of R)if(!Q.ds.length&&kb.ke)Q.ds.push(kb.ke);}
 kb.canh=R;}

// Truyện viết thường (không có dòng CẢNH): tự chia câu, tự đoán nơi, người, cử chỉ
function tuChia(s,kb){kb.doan=1;const R=[],D=s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);let dau=[];const cotich=/ngày xửa|ngày xưa|nhà vua|công chúa|ông bụt|tấm cám|thạch sanh|phú ông|hoàng tử/i.test(s);
 if(D.length>1&&D[0].split(/\s+/).length<=12&&!/[.!?:"]$/.test(D[0])&&!LENH.test(D[0]))R.push('TÊN: '+D.shift());
 let noi_=null,cuoi_=null;const theo=t=>{const q=timNoi(t.replace(/^.*?:/,''))||null;let id=q&&!q.gan?q.id:null;if(id&&cotich!==(KHO[id].kenh==='cotich')&&!(cotich&&id==='canh_dong')){const L=Object.entries(NOI_).filter(([k])=>(KHO[k].kenh==='cotich')===cotich).find(([,L])=>L.some(n=>n.length>2&&coTu(bo(t),n)));id=L?L[0]:null;}const dem=/đêm|khuya|tối hôm/i.test(t)?', đêm':/chiều/i.test(t)?', chiều':/sáng/i.test(t)?', sáng':'';if(!noi_&&!id)id=cotich?'lang_da':'phong_tro';if(id&&id!==noi_){noi_=id;R.push(`CẢNH: ${id==='phong_tro'?'phòng trọ':NOI_[id][0]}${dem}`);}};
 for(const l of D){if(LENH.test(l)){(noi_||/^(TÊN|KIỂU|VAI|NHẠC|KHUNG|NGƯỜI KỂ)/i.test(l)?R:R).push(l);continue;}
  const m=l.match(/^([^:"]{1,24}?)\s*(\([^)]*\))?\s*:\s*(.+)$/);if(m&&m[1].split(/\s+/).length<=4&&(timVai(m[1])||/^\p{Lu}/u.test(m[1]))&&!/(nói|hỏi|bảo|rằng)$/i.test(m[1])){theo(m[3]);R.push(l);continue;}
  for(let c of l.match(/[^.!?…]+[.!?…]*["”]?/g)||[l]){c=c.trim();if(c.length<2)continue;const P=[];const w=c.split(/\s+/).length;if(w>22){let q='';for(const x of c.split(/(?<=[,;:])\s+/)){if(q&&(q+' '+x).split(/\s+/).length>18){P.push(q);q=x;}else q=q?q+' '+x:x;}P.push(q);}else P.push(c);
   for(const x of P){theo(x);const ng=[];if(cotich||/mẹ|bố|chủ|thầy|cô|bà|bác sĩ|tư vấn/i.test(x))for(const[id,v]of Object.entries(VAI)){if(!v.goi)continue;const g=v.goi.find(g=>(g.length>2||g==='mẹ'||g==='bố')&&coTu(bo(x),g));if(g&&!ng.some(y=>y[1]===id)&&(cotich?/trai_ngheo|co_|di_ghe|but|vua|hoang|cong_chua|linh|phu_ong|me_ngheo|yeu/.test(id):/^(me|bo|chu_quan|ba_chu|co_giao|thay_giao|tu_van|bac_si)$/.test(id)))ng.push([g[0].toUpperCase()+g.slice(1),id]);}
    const toi=/(^|\s)(tôi|mình)(\s|,|\.|$)/i.test(x);let h=ng.slice(0,2).map(y=>y[0]);const que=/^(san_nha_que|nha_que_trong|canh_dong|lang_da)$/.test(noi_),nhaMe=!cotich&&h.some(a=>/^(Mẹ|Bố)$/.test(a));if(h.length)cuoi_=h[0];else if(!toi&&cuoi_&&/^(rồi |thế là |lúc ấy,? )?(ông|bà|anh|cô|chú|thầy|mẹ)(\s)/i.test(x))h=[cuoi_];if(nhaMe&&!que){const chu_=/^(rồi |đúng lúc đó,? |lúc ấy,? |hôm ấy,? |thế là )?(mẹ|bố)\s/i.test(x);h=h.filter(a=>!/^(Mẹ|Bố)$/.test(a));if(chu_){const a=/^.{0,16}bố/i.test(x)?'Bố':'Mẹ';R.push('CẢNH: trong nhà quê','KỂ: '+x.replace(/\|/g,',')+` | ${a} (gọi điện${/hỏi|nói|bảo|dặn/i.test(x)?', nói':''})`,`CẢNH: ${noi_==='phong_tro'?'phòng trọ':NOI_[noi_][0]}`);continue;}}if(toi)h=['Tôi',...h.filter(a=>a!=='Tôi')].slice(0,2);R.push('KỂ: '+x.replace(/\|/g,',')+(h.length?' | '+h.join('; '):''));}}}
 return R.join('\n');}

// ---------- ĐẠO DIỄN ----------
let KB_,TL_,ENV_=[];const ENVs=t=>{const i=t*60,a=i|0;return tr(ENV_[a]||0,ENV_[a+1]||0,i-a);};
const RONG=1080;
// tìm chỗ đứng trống trong cảnh
function choDung(S,n){const thu=S.thu||[0,0,3],[,X,Z]=thu,V=(S.vat||[]).filter(([a,b])=>b[1]>.12&&a[1]<1.5&&(b[0]-a[0])<5),cz=(S.cam&&S.cam.z)??-1,f=(S.cam&&S.cam.f)||1330;const dung_=(x,z,r=.24)=>{let p=0;for(const[a,b]of V){const dx=Math.max(a[0]-x,0,x-b[0]),dz=Math.max(a[2]-z,0,z-b[2]),q=Math.hypot(dx,dz);if(q<r)p+=6+(r-q)*20;}for(const[a,b]of V)if(b[1]>.75&&b[2]<z&&a[2]>cz+.5){const k=(z-cz)/((a[2]+b[2])/2-cz),l=cz===0?0:0,x0=a[0]*k,x1=b[0]*k;if(x>x0-.12&&x<x1+.12)p+=5;}return p;};
 const kc=n===1?0:n===2?1.02:n===3?.86:.74,kh=typeof KB_!=='undefined'&&KB_&&KB_.khoi;let best=null;for(let cx=-1;cx<=1.01;cx+=.1)for(let dz=-.5;dz<=.51;dz+=.1){const P=[];let c=Math.abs(cx-(n===1?X:X*.4))*1.3+Math.abs(dz)*1.2;for(let i=0;i<n;i++){const x=cx+(i-(n-1)/2)*kc,z0=Z+dz+(kh?(n===3?[0,.38,-.1][i]:i%2*.36):n>2&&i===1?.22:0);/* blocky: staggered in depth, not a flat lineup */let b=null;for(const e of[0,.2,-.2,.4]){const q=dung_(x,z0+e)+Math.abs(e)*2;if(!b||q<b[0])b=[q,z0+e];}const ria=(b[1]-cz)*W/2/f*.98-.36;if(Math.abs(x)>ria)c+=(Math.abs(x)-ria)*14;c+=b[0];P.push({x,z:b[1]});}if(!best||c<best[0])best=[c,P];}
 // khoảng đi ngang được
 return best[1].map(p=>{const di_=s=>{let d=0;while(d<1.5&&dung_(p.x+s*(d+.1),p.z,.2)<.5)d+=.1;return p.x+s*d;};const ria=(p.z-cz)*W/2/f*.9-.30;return{...p,tr:Math.min(p.x,Math.max(-ria,di_(-1))),ph:Math.max(p.x,Math.min(ria,di_(1)))};});}
const CANH_={};function layCanh(id,b){const kh=KB_&&KB_.khoi?1:0,k=id+':'+b+(kh?':k':'');if(CANH_[k]){CANH_[k].dung_=performance.now();return CANH_[k];}const L=Object.entries(CANH_);if(L.length>=3){const[x,S]=L.sort((a,b)=>a[1].dung_-b[1].dung_)[0],g=S.P.g;for(const q of[S.P.tC,S.P.tN,S.P.tA])g.deleteTexture(q);g.deleteFramebuffer(S.P.fb);g.deleteVertexArray(S.P.vao);g.deleteProgram(S.P.p);g.deleteProgram(S.P.e);delete CANH_[x];}KHOI_CANH=kh;let S;try{S=moCanh(id,b);}finally{KHOI_CANH=0;}S.dung_=performance.now();return CANH_[k]=S;}
const hopCanh={};function choCua(id,n){const k=id+n+(KB_&&KB_.khoi?'k':'');if(hopCanh[k])return hopCanh[k];const D=KHO[id];let L;if(D.luoi)L=D.luoi();else{L=new Luoi();if(!L_||!L_.hoa){L_=L_||{};L_.hoa=L_.hoa||(R=>[...Array(34)].map(()=>[R(),R(),R(),R()]))(sr(77));}D.dung(L,D.buoi[0]);}return hopCanh[k]=choDung({...D,vat:L.b},n);}
const PHAN=(s,max=NGANG?40:24,mot=0)=>{const w=s.split(/\s+/),D=[];let l='';for(const x of w){if(l&&(l+' '+x).length>max){D.push(l);l=x;}else l=l?l+' '+x:x;}if(l)D.push(l);if(mot)return D;const R=[];let i=0;while(i<D.length){const con=D.length-i;R.push(D.slice(i,i+(con===3?3:2)).join('|'));i+=con===3?3:2;}return R;};
// ai là người đeo kính trong câu kể: người được nhắc gần nhất trước chữ "đeo kính"
function aiDeo(s,T,ke){const f=x=>x.normalize('NFC').toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim(),m=(' '+f(s)).match(/^(.*?) (đeo|mang) (cặp )?kính( |$)/);if(!m)return null;let r=null,i=-1;for(const t of T)for(const q of t===ke?['tôi','mình',f(t)]:[f(t),f(t).split(' ')[0]]){const k=(m[1]+' ').lastIndexOf(' '+q+' ');if(k>i){i=k;r=t;}}return r;}
const LAY=x=>{const o={};for(const k of['do','doc','kinh','non'])if(x[k]!==undefined)o[k]=x[k];return o;};
function dungKB(kb,dai){KB_=kb;const kinh={},non={};const tl={canh:[],shots:[],noi:[],am:[],phude:[],nguoi:[],su:[],dan:[],dam:[],bay:[],tt:[],ic:[],the:[]};let t=0;const am=(t,ten,to=1)=>tl.am.push({t:Math.max(0,t),ten,to}),ke=kb.kieu==='ke';
 kb.canh.forEach((c,ci)=>{const t0=t,P={},D=KHO[c.id];NGOAI_KB=!!D.ngoaiTroi;const nhom=ke?null:c.ds.slice(0,4),QUE=/^(me|bo|ba|ong|me_ngheo)$/,maXa=c.ds.find(a=>{const n=NHA[vaiGoc(kb.vai[a])];return n&&n!==c.id&&!QUE.test(vaiGoc(kb.vai[a]))&&c.muc.some(x=>(x.ten===a||x.ai===a)&&DTHOAI(x));}),goi=c.muc.some(x=>(x.cu||[]).includes('gọi điện')||(x.nguoi||[]).some(p=>p.cu.includes('gọi điện')))||c.muc.some(x=>x.hien&&/gọi điện|a ?lô|gọi video/i.test(x.hien)),coQ=c.ds.some(a=>QUE.test(vaiGoc(kb.vai[a]))),haiNoi=c.hai&&c.hai.id!==c.id?c.hai:goi&&coQ&&c.ds.some(a=>!QUE.test(vaiGoc(kb.vai[a])))&&!/que|dong|nha_tranh/.test(c.id)?{id:'nha_que_trong'}:!ke&&maXa&&c.ds.length>1?{id:NHA[vaiGoc(kb.vai[maXa])]}:null,benB=a=>!!haiNoi&&(c.hai&&c.hai.id!==c.id?(coQ?QUE.test(vaiGoc(kb.vai[a])):a!==c.ds[0]):maXa&&haiNoi.id!=='nha_que_trong'?a===maXa:QUE.test(vaiGoc(kb.vai[a])));const them=(a,x)=>P[a]=P[a]||{ten:a,vat:[],kinhT:[[-1,kinh[a]||0]],nonT:[[-1,non[a]||0]],muT:[],ben:benB(a)?1:0,vai:kb.vai[a]||'nam',s:(a.length*7+a.charCodeAt(0)*3+ci)%19,ev:[],mat:[],hien:[],di:[],noi:[],...x};
  const xepNhom=L=>{if(haiNoi&&L.length>1&&L.some(a=>benB(a))&&L.some(a=>!benB(a))){xepNhom(L.filter(benB));xepNhom(L.filter(a=>!benB(a)));return;}const n=Math.min(4,L.length),Q=choCua(L.length&&benB(L[0])?haiNoi.id:c.id,n);L.slice(0,4).forEach((a,i)=>{them(a);P[a].cho={...Q[i]};});L.slice(0,4).forEach((a,i)=>{P[a].huong=n===1?((Q[i].x>0?1:-1)*.16):Q[i].x<Q.reduce((s,q)=>s+q.x,0)/n-.05?-(kb.khoi?.2:.52):Q[i].x>Q.reduce((s,q)=>s+q.x,0)/n+.05?(kb.khoi?.2:.52):0;});};
  const vaoSau=new Set(c.muc.filter(x=>x.k==='vao').map(x=>x.ten));if(!ke){xepNhom(nhom);nhom.forEach(a=>{if(!vaoSau.has(a))P[a].hien.push([t0,1e9]);});}
  const shot=(a,b,x)=>{const s={t0:a,t1:b,ci,...x};tl.shots.push(s);return s;},cu=(a,t,g,cat)=>{const p=P[a];if(!p)return;if(g.do!==undefined||cat)p.vat.push([t,g.do||null,g.doc,cat]);if(g.kinh)p.kinhT.push([t,kinh[a]=g.kinh]);if(g.non)p.nonT.push([t,non[a]=g.non]);if(g.cu&&g.cu.length||cat)p.ev.push({t,cu:g.cu||[],cat});if(g.e)p.mat.push([t,g.e]);};
  let dem=0,truoc='',cuoiKe=null,spT=null;t+=kb.khoi?.02:.12;const co_=()=>Object.values(P).filter(p=>p.hien.some(([a,b])=>a<=t+.01&&b>t));
  const choThoai=(x,i)=>{for(let j=i+1;j<c.muc.length;j++){const y=c.muc[j];if(y.i!==undefined)return y;if(y.k==='ket'||y.k==='xoay'||y.k==='chu')return null;}return null;};
  if(ci&&!c.noi)am(t0-.05,kb.khoi?'vut':'vut_nhe',kb.khoi?.7:.6);
  let bang=null,lam=[];
  const motMuc=(x,i)=>{const d=x.i!==undefined?dai[x.i]:0,nghi=kb.khoi?.02:ke?.16:.24;
   if(x.k==='lam'){if(!ke){if(!P[x.ten]){them(x.ten);}cu(x.ten,t+(x.cung?.15:0),{...LAY(x),e:x.e,cu:x.cu});const y=choThoai(x,i),dv=(x.cu||[]).some(k=>k==='đi'||k==='chạy');if(dv)diChuyen(P[x.ten],t,2.2,x.cu.includes('chạy'),am);if((x.cu||[]).includes('ôm')&&P[x.ten].cho){const b=Object.values(P).find(p=>p.ten!==x.ten&&p.cho&&p.hien.length&&p.ben===P[x.ten].ben);if(b){const p=P[x.ten],s=p.cho.x<b.cho.x?-1:1;p.di.push({t,d:.9,x0:p.cho.x,x1:b.cho.x+s*.56});p.huong=s*1.15;b.huong=-s*.8;b.ev.push({t:t+.5,cu:['ôm']});}}if((x.cu||[]).includes('tát'))am(t+.2,'dau',1.2);if(!y||(x.cu||[]).includes('tát')){const e=x.cung?.9:1.3;shot(t,t+e,{k:(x.cu||[]).some(k=>['nhảy mừng','giơ tay','quỳ','đi','chạy'].includes(k))?'rong':'can',ai:[x.ten]});t+=e;}else if(c.muc[i-1]===undefined||c.muc[i-1].k!=='lam'){if(dv||(x.cu||[]).length&&i===0){shot(t,t+1.0,{k:'rong'});t+=1.0;dem++;}}}else lam.push(x);return;}
   if(x.k==='vao'){if(P[x.ten]){const p=P[x.ten],s=p.cho.x<0?-1:1;p.hien.push([t,1e9]);p.di.push({t,d:1.7,x0:p.cho.x+s*1.9,x1:p.cho.x});cu(x.ten,t+1.5,{...LAY(x),e:x.e,cu:x.cu});for(let k=0;k<4;k++)am(t+.2+k*.4,'buoc',.7);const e=choThoai(x,i)?1.5:1.9;shot(t,t+e,{k:'rong'});t+=e;dem++;}return;}
   if(x.k==='ra'){if(P[x.ten]){const p=P[x.ten],s=p.cho.x<0?-1:1;p.di.push({t,d:1.9,x0:p.cho.x,x1:p.cho.x+s*2.1});p.hien[p.hien.length-1][1]=t+1.9;shot(t,t+1.7,{k:'rong'});t+=1.7;}return;}
   if(x.k==='bang'){bang=x;x.t=t;am(t,'giay',1);return;}if(x.k==='hang'){x.b.hien=x.b.hien||[];x.b.hien[x.j]=t+.1;am(t+.1,'tach',.8);const y=c.muc[i+1];if(!y||y.i===undefined&&y.k!=='hang'){shot(t,t+1.1,{k:'bang',b:x.b});t+=1.1;}return;}
   if(x.k==='chu'||x.k==='nghi'){const L=x.k==='nghi'?`“${x.s}”`:x.s;if(bang){shot(t,t+1.5,{k:'bang',b:bang,dau:L});am(t,'dau',.8);t+=1.5;return;}shot(t,t+1.8,{k:x.ten&&P[x.ten]?'can':'rong',ai:x.ten?[x.ten]:undefined,chu:L});t+=1.8;return;}
   if(x.k==='xoay'){shot(t,t+1.5,{k:'xoay',chu:x.s});am(t,'vut',1);t+=1.5;return;}
   if(x.k==='sieu'){const a=(kb.khoi&&tenDau(x.s,c.ds))||kb.ke||c.ds[0],e=kb.khoi?1.8:2.2;if(a){if(!P[a]||!P[a].cho)xepNhom([a]);const q=P[a];if(ke)q.hien.push([t,t+e+.001,{cho:{...q.cho},huong:q.huong}]);cu(a,t,{e:'cuoi',cu:['giơ tay']},ke?1:0);}shot(t,t+e,{k:'sieu',ai:a?[a]:[],txt:x.s});am(t,'boong',1);am(t,'vut',.9);am(t+.2,'ting',.8);t+=e;return;}
   if(x.k==='phan'){if(kb.khoi)return;shot(t,t+1.6,{k:'phan',so:x.so,txt:x.s});am(t,'vut',1);am(t+.1,'tram',.8);t+=1.6;return;}
   if(x.k==='dung'){let L=tl.shots[tl.shots.length-1];if(!L||L.k==='phan')return;const a=x.ten||kb.ke;const e=kb.khoi?1.25:1.5;
    // blocky: freeze the latest scene shot that shows the named person (the one just before may be a title card of someone else)
    if(kb.khoi&&a){const B=[...tl.shots].reverse().find(q=>q.ci===ci&&['rong','trung','can','nhom'].includes(q.k)&&(q.ai||[]).includes(a));if(B)L=B;}
    shot(t,t+e,{k:'dung',tf:Math.max(L.t0,Math.min(t,L.t1)-.06),ai:a?[a]:[],txt:x.s});am(t,'scratch',1);if(kb.khoi)am(t+.04,'dau',.75);t+=e;return;}
   if(x.k==='tua'){if(t-t0<.5)return;const e=kb.khoi?1.4:1.7;shot(t,t+e,{k:'tua',a:t0+.1,b:t-.05,txt:x.s});am(t,'tua',1);t+=e;return;}
   if(x.k==='ket'){const d=x.i!==undefined?dai[x.i]||0:0,e=kb.khoi?(d?Math.max(1.3,d+.5):1.6):3.4;shot(t,t+e,{k:'ket',s:x.s});am(t,'ting',.8);if(d)tl.noi.push({t:t+.28,i:x.i});if(kb.khoi)for(const p of Object.values(P))if(p.cho)p.ev.push({t:t+.15+.12*(p.s%3),cu:['vẫy tay']});t+=e;return;}
   // câu có tiếng
   // blocky: a short breath when the voice changes role (narration <-> a character), so lines do not run together
   const v=t+(kb.khoi?.12+(spT!==null&&spT!==(x.k==='noi'?x.ai:'')?.12:0):i===0||c.muc.slice(0,i).every(y=>y.i===undefined)?.22:.05),het=v+d+nghi,y0=t;if(kb.khoi)spT=x.k==='noi'?x.ai:'';tl.noi.push({t:v,i:x.i});const ph=PHAN(x.hien,kb.khoi?(NGANG?15:11):undefined,kb.khoi),tong=ph.reduce((a,p)=>a+p.length+4,0);let q=v;ph.forEach((p,k)=>{const e=k===ph.length-1?v+d+.12:q+d*(p.length+4)/tong;tl.phude.push({t0:q-(k?0:.06),t1:e,s:x.k==='noi'&&!kb.khoi?(k?'':'“')+p+(k===ph.length-1?'”':''):p,noi:x.k==='noi'});q=e;});
   if(x.k==='noi'){if(!P[x.ai])them(x.ai);const p=P[x.ai];if(!p.cho)xepNhom([x.ai]);p.noi.push([v,v+d,x.hien]);const e=x.e||doanE(x.hien),g=x.cu&&x.cu.length?x.cu:p.ev.length&&p.ev[p.ev.length-1].t>t-1.2&&p.ev[p.ev.length-1].cu.length?null:[doanC(x.hien)||'nói'].filter(k=>!['đi','chạy','ngồi','ăn','làm việc'].includes(k));
     cu(x.ai,v-.1,{...LAY(x),e:e||'n',cu:g||[]});if(g&&g[0]!=='nói'&&!['gọi điện','quỳ','ngồi','bê bát','ăn','xem điện thoại','khoanh tay'].includes(g[0])&&d>2.4)p.ev.push({t:v+1.9,cu:['nói']});
     const giu=['gọi điện','quỳ','ngồi','bê bát','ăn','xem điện thoại','làm việc','khoanh tay'];const hienTai=[...p.ev].reverse().find(q=>q.cu.length);if(!hienTai||!giu.includes(hienTai.cu[0]))p.ev.push({t:v+d+.15,cu:[]});
     const sl=co_().length;let k=sl>1?(dem===0?'rong':['nhom','can','trung','can'][dem%4]):['trung','can'][dem%2];if(['khoc','ngac','gian'].includes(e)&&dem>0)k='can';if(k==='can'&&truoc==='can'+x.ai)k='trung';truoc=k+x.ai;
     if(d>4.6&&k!=='can'){const m=v+d*.52;shot(y0,m,{k,ai:[x.ai]});shot(m,het,{k:'can',ai:[x.ai]});truoc='can'+x.ai;}else shot(y0,het,{k,ai:[x.ai]});dem++;t=het;
     if(e==='ngac')am(y0,'dau',.6);else if(kb.khoi){if(e==='gian')am(y0,'dau',.55);else if(e==='cuoi'&&/[!]/.test(x.hien))am(y0,'ting',.45);else if(/[?]/.test(x.hien))am(y0,'bup',.45);}if(kb.khoi){suKB(tl,x,v,d,ci,P,cu,am,x.ai);if(!(kb.kh&&kb.kh.mu))muKB(kb,tl,x,v,d,ci,P,het);}return;}
   // lời kể
   if(bang&&!x.nguoi&&!x.hinh){shot(y0,het,{k:'bang',b:bang});t=het;return;}bang=null;
   if(x.xoay){shot(y0,Math.min(het,y0+1.5),{k:'xoay',chu:x.xoay});am(y0,'vut',1);if(het>y0+1.6)shot(y0+1.5,het,{k:'rong'});t=het;return;}
   if(x.hinh){shot(y0,het,{k:'hinh',hinh:x.hinh,chu:x.chu,vat:x.vat});am(y0,'ting',.6);t=het;return;}
   if(ke){let N=x.nguoi;if(!N){N=lam.length?lam.map(l=>({...LAY(l),ten:l.ten,e:l.e,cu:l.cu||[]})):cuoiKe&&!/(^|\s)(tôi|mình)(\s|,|\.|$)/i.test(x.hien)&&dem%3?cuoiKe.map(p=>({ten:p.ten,cu:[]})):[{ten:kb.ke||c.ds[0],cu:[]}].filter(p=>p.ten);}lam=[];
     N=N.filter((p,k)=>N.findIndex(q=>q.ten===p.ten)===k).slice(0,3);{const c0=N.find(p=>coTu(bo(x.hien),bo(p.ten)))||N[0];if(c0){if(!N.some(p=>p.do)&&!(c0.cu||[]).some(k=>/điện|ăn|bát|hộ chiếu/.test(k))){const d=doanDo(x.hien);if(d)c0.do=d;}{const d_=aiDeo(x.hien,Object.keys(kb.vai),kb.ke),n_=d_&&N.find(p=>p.ten===d_);if(n_)n_.kinh=1;else if(d_)kinh[d_]=1;}}}const tu=doanC(x.hien),te=doanE(x.hien);N.forEach((p,k)=>{if(!p.cu)p.cu=[];if(!p.cu.length&&k===0&&tu)p.cu=[tu];if(!p.e)p.e=k===0?te||(p.cu.some(q=>/lau nước mắt/.test(q))?'khoc':'n'):te==='cuoi'?'cuoi':'n';});
     const ten=N.map(p=>p.ten),cungNhom=cuoiKe&&cuoiKe.length===N.length&&cuoiKe.every(p=>ten.includes(p.ten));if(!cungNhom)xepNhom([...ten].sort((a,b)=>Object.keys(kb.vai).indexOf(a)-Object.keys(kb.vai).indexOf(b)));else{const g={};ten.forEach(a=>g[a]=P[a].cho);}
     N.forEach(p=>{const q=P[p.ten];const cho={cho:{...q.cho},huong:q.huong};q.hien.push([y0,het+.001,cho]);if(x.vao){const s=q.cho.x<0?-1:1;q.di.push({t:y0,d:Math.min(1.6,Math.max(1.1,(het-y0)*.7)),x0:q.cho.x+s*1.7,x1:q.cho.x,het});for(let k=0;k<3;k++)am(y0+.2+k*.4,'buoc',.6);}const kn=p.cu.includes('nói');cu(p.ten,y0,{...LAY(p),e:p.e,cu:p.cu.length?p.cu:[]},1);if(kn)q.noi.push([v,v+d,x.hien]);if(!p.cu.length&&d>1.5)q.ev.push({t:v+.35,cu:[N.length>1&&p===N[0]?'nói':['nói','suy nghĩ','thở dài','gật đầu'][(dem+q.s)%4]]});if(!x.vao&&p.cu.some(k=>k==='đi'||k==='chạy'))diChuyen(q,y0,het-y0,p.cu.includes('chạy'),am,het,N.filter(n=>n!==p&&P[n.ten]).map(n=>P[n.ten].cho.x));});
     const e=N[0]&&N[0].e;let k=x.tia?'tia':x.vao||N.some(p=>p.cu.some(k=>['đi','chạy','nhảy mừng','quỳ','thả bóng boong','nhảy chậm boong'].includes(k)))?'rong':dem===0?'rong':N.length>1?['nhom','rong','nhom'][dem%3]:['trung','can','rong','can'][dem%4];if(N.length===1&&['khoc','ngac'].includes(e)&&k==='trung')k='can';if(x.tia){am(y0,'dau',.9);am(y0,'vut',.8);}
     if(d>4.8&&k!=='tia'){const m=v+d*.5;shot(y0,m,{k,ai:ten});shot(m,het,{k:k==='can'?'trung':N.length>1?'nhom':'can',ai:ten});}else shot(y0,het,{k,ai:ten});cuoiKe=N;}
   else if((x.nguoi||[]).some(p=>P[p.ten]&&P[p.ten].cho)){const NG=x.nguoi.filter(p=>P[p.ten]&&P[p.ten].cho),tu=doanC(x.hien),te=doanE(x.hien);
     NG.forEach((p,k)=>{const q=P[p.ten];let g=p.cu&&p.cu.length?[...p.cu]:k===0&&tu&&!(kb.khoi&&['hắt hơi','ngã','té ngửa','lăn','bay','nhảy','run'].includes(tu))?[tu]:[];if(kb.khoi&&g.includes('bay')&&/bay vút|bay đi|bay vèo|bay ra/.test((x.hien||'').toLowerCase()))g=g.filter(c=>c!=='bay');/* the fly-off plays at its word, not hovering from the line's start */const di_=g.find(c=>c==='chạy'||c==='đi');if(di_){const tc=kb.khoi&&di_==='chạy'?runT(x.hien,v,d,het):v;diChuyen(q,tc,Math.max(1,het-tc),di_==='chạy',am,het,NG.filter(n=>n!==p).map(n=>P[n.ten].cho.x));g=g.filter(c=>c!==di_);if(kb.khoi)tl.su.push({k:'chay',ci,ten:p.ten,t0:tc,t1:het});}
       if(g.length)q.ev=q.ev.filter(e=>!(e.t>v-.1&&e.t<v+1.2&&!e.cu.length&&!e.cat));   // a held pose (kneel, sit) is not undone by the previous line's reset
       cu(p.ten,v-.05,{...LAY(p),e:p.e||(k===0?te:null)||'n',cu:g});if(p.do&&!kb.khoi)q.vat.push([het,null]);if(g.length&&d>2.4&&!['quỳ','ngồi','ngủ gật','khoanh tay','run','ngã','gọi điện','xem điện thoại'].includes(g[0]))q.ev.push({t:v+Math.min(d-.3,2.2),cu:[]});});
     const ten=NG.map(p=>p.ten);let k=NG.some(p=>(p.cu||[]).some(c=>['chạy','đi','nhảy mừng','ngã','quỳ','đẩy','đạp','trèo'].includes(c)))||tu==='chạy'||tu==='đạp'||tu==='trèo'?'rong':ten.length>1?['nhom','rong','nhom'][dem%3]:['trung','can','rong'][dem%3];if(ten.length===1&&['khoc','ngac'].includes(NG[0].e||te)&&k==='trung')k='can';shot(y0,het,{k,ai:ten});}
   else{const e=doanE(x.hien),ai=x.ai&&P[x.ai]?x.ai:null,H=co_(),chinh=ai||(H.find(p=>coTu(bo(x.hien),bo(p.ten)))||{}).ten||(kb.ke&&P[kb.ke]&&H.includes(P[kb.ke])?kb.ke:H[0]&&H[0].ten);if(chinh&&!x.ai){const d=doanDo(x.hien);if(d&&!P[chinh].vat.some(q=>q[0]>t-3))cu(chinh,v,{do:d});const d_=aiDeo(x.hien,Object.keys(kb.vai),kb.ke);if(d_)P[d_]?cu(d_,v,{kinh:1}):kinh[d_]=1;}if(chinh){const p=P[chinh],l=p.ev[p.ev.length-1];if(!l||l.t<t-1.4){const g=doanC(x.hien);if(g&&g!=='đi'&&g!=='chạy')cu(chinh,v,{cu:[g],e});else if(g==='chạy'&&kb.khoi&&P[chinh].cho){const tc=runT(x.hien,v,d,het);diChuyen(P[chinh],tc,Math.max(1,het-tc),true,am,het,co_().filter(q=>q!==P[chinh]&&q.cho).map(q=>q.cho.x));tl.su.push({k:'chay',ci,ten:chinh,t0:tc,t1:het});if(e)cu(chinh,v,{e});}else if(e)cu(chinh,v,{e});}}
     let k=dem===0?'rong':H.length>1?['nhom','rong','can'][dem%3]:['trung','rong','can'][dem%3];shot(y0,het,{k,ai:k==='nhom'?undefined:chinh?[chinh]:undefined});}
   if(kb.khoi&&x.k!=='noi'&&dongKB(kb,x,v,P,d,ci,am)==='ghe'){/* a seated class sits between the camera and the board: show the line that names it wide, over the class's shoulders */const s=tl.shots.find(s=>s.t0>=y0-.01&&s.t0<het-.3&&s.ci===ci&&!s.vb&&!s.lv&&!s.va);if(s)s.lop=1;}if(kb.khoi&&x.k!=='noi')diSauKB(tl,x,v,het,y0,P,(x.nguoi||[]).map(p=>p.ten).find(a=>P[a]&&P[a].cho)||(kb.ke&&P[kb.ke]&&P[kb.ke].cho?kb.ke:null),am);if(kb.khoi&&x.k!=='noi')suKB(tl,x,v,d,ci,P,cu,am,(x.nguoi||[]).map(p=>p.ten).find(a=>P[a])||(kb.ke&&P[kb.ke]?kb.ke:null));if(kb.khoi)muKB(kb,tl,x,v,d,ci,P,het);dem++;t=het;};
  c.muc.forEach((x,i)=>{const n0=tl.shots.length;motMuc(x,i);if(x.may&&tl.shots.length>n0)tl.shots[n0].mayTu=x.may;if(x.zoom&&tl.shots.length>n0){const s=tl.shots[n0];s.zoom=1;if(s.k==='trung')s.k='can';am(s.t0,'dau',1.1);am(s.t0,'vut',.8);}});
  if(t<t0+1.2){shot(t,t0+1.2,{k:'rong'});t=t0+1.2;}t+=ci===kb.canh.length-1?.5:kb.khoi||(kb.canh[ci+1]||{}).noi?.02:.12;tl.shots[tl.shots.length-1].t1=t;tl.shots.find(s=>s.ci===ci).t0=t0;
  for(const p of Object.values(P)){p.ev.sort((a,b)=>a.t-b.t);p.vat.sort((a,b)=>a[0]-b[0]);if(ke){const h=p.hien[p.hien.length-1],L=tl.shots[tl.shots.length-1];if(h&&h[1]>=L.t0+.05)h[1]=1e9;const h0=p.hien[0];if(h0&&h0[0]<t0+.2)h0[0]=t0;}p.ev.sort((a,b)=>a.t-b.t);p.mat.sort((a,b)=>a[0]-b[0]);if(!p.ev.length)p.ev.push({t:t0-1,cu:[]});}
  for(const s of tl.shots)if(s.ci===ci&&haiNoi){const a=(s.ai||[]).find(a=>P[a]);s.ben=a&&benB(a)?1:0;if(s.ai)s.ai=s.ai.filter(a=>!P[a]||benB(a)===!!s.ben);}if(haiNoi)for(const p of Object.values(P))if(!p.ev.some(e=>e.cu.includes('gọi điện')))p.ev=[{t:t0-1,cu:['gọi điện']}];else p.ev=p.ev.filter(e=>e.cu.length&&!e.cu.includes('nói'));
  if(kb.khoi)dienCanhKB(kb,c,P,tl,dai,haiNoi,ke);
  const coMua=(tl.tt||[]).some(w=>w.ci===ci&&w.k==='mua_troi');
  tl.canh.push({bien:c.bien,noi:c.noi,noiSau:(kb.canh[ci+1]||{}).noi,t0,t1:t,id:c.id,b:c.b,hai:haiNoi&&{id:haiNoi.id,b:KHO[haiNoi.id].buoi[0]},P,amb:coMua?'mua':c.b==='dem'&&AMB[gocCanh(c.id)]==='que'?'dem':AMB[gocCanh(c.id)]||(D.ngoaiTroi?c.b==='dem'?'dem':'que':'phong')});});
 // blocky: short-form pacing, a new shot about every second (only the first piece keeps the zoom punch and the script's camera word);
 // a dialogue shot with others around gets a reaction cut of a listener near its end (never over a big action)
 if(kb.khoi){const R=[],CAT=new Set(['rong','trung','can','nhom']);let j=0,pr=0,lr=-9;const nghe_=(s,t)=>{const c=tl.canh[s.ci];if(!c||c.hai||!s.ai||s.ai.length!==1)return null;const me=c.P[s.ai[0]];if(!me||!me.noi.some(([a,b])=>a<t+.4&&b>t+.2)||me.ev.some(e=>e.t>t-.5&&e.t<t+1.2&&e.cu.some(k=>!BUOC_OK.has(k))))return null;const O=Object.values(c.P).filter(p=>p!==me&&!p.phu&&p.cho&&p.hien.some(([a,b])=>a<=t&&b>t+.3));if(!O.length)return null;const n_=me.noi.find(([a,b])=>a<t+.4&&b>t+.2),nm=n_&&tenDau(n_[2],O.map(p=>p.ten));if(nm)return nm;const x=me&&me.cho?me.cho.x:0;return O.sort((a,b)=>Math.abs(a.cho.x-x)-Math.abs(b.cho.x-x))[(pr>>1)%O.length].ten;};
  for(const s of tl.shots){const L=s.t1-s.t0;if(CAT.has(s.k)&&!s.chu&&!s.goc&&L>=1.6&&L<2.2&&s.t0-lr>2.8){const m=s.t0+L*.62,o=nghe_(s,m);if(o){lr=s.t0;pr++;const q={...s,t0:m,zoom:0,k:'can',ai:[o],phan:1};delete q.mayTu;R.push({...s,t1:m},q);continue;}}
   if(!CAT.has(s.k)||s.chu||s.goc||L<2.2){R.push(s);continue;}const n=Math.max(2,Math.round(L/1.65)),d=L/n,a=s.ai&&s.ai.length?s.ai:null,rm=n>=3?n-2:pr%2?1:-1;pr++;for(let m=0;m<n;m++){const q={...s,t0:s.t0+m*d,t1:s.t0+(m+1)*d},ch=s.k==='rong'&&tl.su.some(e=>e.k==='chay'&&e.ci===s.ci&&e.t0<q.t1&&e.t1>q.t0);if(m){q.zoom=0;delete q.mayTu;q.k=ch?'rong':m%2?(s.k==='can'?'trung':'can'):s.k;if(q.k==='can'&&a)q.ai=[a[((m-1)>>1)%a.length]];q.goc=ch?null:['sat',null,'nghieng',null][(j++)%4];if(m===rm&&!ch){const o=nghe_(s,q.t0);if(o){q.k='can';q.ai=[o];q.phan=1;q.goc=null;}}}R.push(q);}}tl.shots=R;let o=0;for(const s of R){const P=(tl.canh[s.ci]||{}).P||{};if(!kb.khoi&&!s.goc&&!s.zoom&&(s.k==='trung'||s.k==='can')&&s.ai&&s.ai.length===1&&Object.values(P).filter(p=>p.cho).length>1&&(o++)%3===1)s.goc='quavai';}if(kb.khoi){daoDienKB(tl);sauDaoDienKB(tl);}}
 tl.shots.forEach((s,i)=>{s.i=i;s.co=s.k==='ket'||s.k==='phan'?'chu':s.k;s.x0=s.k!=='rong'&&s.k!=='xoay'?0:(i%2?-1:1);});tl.T=Math.round(t*1000)/1000;if(kb.khoi&&kb.kh)keHoachKB(kb,tl);if(kb.khoi)moKB(tl);return TL_=tl;}
// Blocky acting data for one scene: who listens to whom, the storyteller-character's narration beats, and short
// steps toward (or away from) the listener on some dialogue lines, so people move around instead of standing still.
// the character named first in a text (whole-word match); "tôi"/"mình" never counts, it is the speaker there
function tenDau(s,L){const lo=String(s||'').normalize('NFC').toLowerCase();let b=null,bi=1e9;for(const a of L||[]){const n=String(a).normalize('NFC').toLowerCase();if(!n||/^(tôi|mình)$/.test(n))continue;const m=lo.match(new RegExp('(^|[^\\p{L}])'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\p{L}])','u'));if(m&&m.index<bi){bi=m.index;b=a;}}return b;}
// A crowd in a narration line. Two kinds, one placement:
//  - counted ("có ba mươi tên trộm", "hai chục học trò"): look-alikes of the matching character drilling punches together;
//  - collective ("cả lớp", "cả làng", "mọi người", "cả xóm", "cả chợ", "đám đông"): varied extras (own hair, clothes, colours).
// They stand in rows behind the cast from that line on (at most 8 outdoors, 4 indoors), or sit at the scene's desks (KHO[id].ghe),
// and react whenever a later line of the scene names the crowd again (cheer, laugh, shocked, hands up, sad).
const SO_DONG={'một':1,'hai':2,'ba':3,'bốn':4,'năm':5,'sáu':6,'bảy':7,'tám':8,'chín':9,'mười':10};
const DONG_TAP=/(?<![\p{L}])(cả lớp|cả làng|cả xóm|cả chợ|cả phố|cả trường|mọi người|đám đông|dân làng|bà con)(?![\p{L}])/u;
const DONG_TRE=['be_trai','be_gai','ban_nam','ban_nu','ban_nam2','ban_nu2'],DONG_LON=['nam','nu','chu_hang_xom','co_hang_xom','ong','ba','ban_nam','ban_nu','nam_lam','be_trai','be_gai','ban_nam2','ban_nu2'];
// what the crowd does on a line: [gestures per extra (cycled), face]
function phanUngDong(lo){
 if(/giơ tay|giơ cao tay/.test(lo))return[[['giơ tay'],['giơ tay'],['giơ cao']],'n'];
 if(/reo|hò|hoan hô|vỗ tay|ăn mừng|chào đón|ra đón|mừng rỡ|nhảy cẫng|tung hô/.test(lo))return[[['nhảy mừng'],['vỗ tay'],['vẫy tay'],['giơ cao']],'het'];
 if(/cười/.test(lo))return[[['chỉ tay'],['vỗ tay'],['che miệng'],[]],'cuoi'];
 if(/khóc|buồn|rơm rớm|sụt sùi/.test(lo))return[[['lau nước mắt'],[],['lau nước mắt']],'buon'];
 if(/im lặng|sững|sửng sốt|giật mình|hoảng|há hốc|ngạc nhiên|kinh ngạc|trố mắt|bàng hoàng|ồ lên|nhìn/.test(lo))return[[['che miệng'],[],['ôm đầu'],[]],'ngac'];
 if(/sợ|run/.test(lo))return[[['run'],['ôm đầu']],'so'];
 return[[[]],'n'];}
function dongKB(kb,x,v,P,d=2,ci=0,am=null){const lo=String(x.hien||'').normalize('NFC').toLowerCase(),C=Object.values(P).filter(p=>p.cho&&!p.phu);if(!C.length)return;
 const Dg=Object.values(P).filter(p=>p.phu),ng=(kb.canh&&kb.canh[ci])?KHO[kb.canh[ci].id]:null,G=(ng&&ng.ghe)||null,tap=lo.match(DONG_TAP);
 // a crowd already here reacts when the line names it again
 if(Dg.length){if(!tap)return;const[g,e]=phanUngDong(lo);Dg.forEach((p,i)=>{const a=v+.1+((p.s*7)%5)*.07,c=g[i%g.length],o=p.ngoi?['ngồi',...c]:c;p.ev.push({t:a,cu:o,cat:p.ngoi?1:0});p.ev.push({t:v+d+.2,cu:p.ngoi?['ngồi']:[],cat:p.ngoi?1:0});p.mat.push([a,e],[v+d+.3,'n']);});if(am&&/reo|hò|hoan hô|vỗ tay|ra đón|cười/.test(lo))am(v+.15,'vo_tay',.55);return Dg.some(p=>p.ngoi)?'ghe':1;}
 let n=0,src=null,tre=false;
 if(!tap){const m=lo.match(/(\d+|một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười)(?:\s+(mươi|chục|trăm))?\s+(tên|người|đứa|học trò|học viên|cậu|cô|chú|anh|chị|ông|bà)\s*([^\s,.!?]*)/);if(!m)return;
  n=/\d/.test(m[1])?+m[1]:SO_DONG[m[1]];if(m[2]==='mươi'||m[2]==='chục')n*=10;else if(m[2]==='trăm')n*=100;if(!(n>=3))return;
  const noun=(m[4]||'').trim(),nv=m[3]+(noun?' '+noun:''),mo=a=>((typeof MO_VAI==='object'&&MO_VAI[a])||'').toLowerCase(),nm=a=>a.toLowerCase(),XAU=/trộm|cướp|côn đồ|kẻ gian|xấu|lưu manh/;
  src=C.find(p=>nm(p.ten)===nv||noun&&(nm(p.ten)===noun||mo(p.ten).includes(noun)))||(XAU.test(nv)?C.find(p=>XAU.test(nm(p.ten))||XAU.test(mo(p.ten))):null)||(m[3]==='học trò'||m[3]==='học viên'?C.find(p=>!(kb.ke&&p.ten===kb.ke)):null);if(!src)return;}
 else{n=99;tre=/lớp|trường/.test(tap[1])||!!G;}
 const k=Math.min(n-1,G?G.length:NGOAI_KB?8:4),zb=Math.max(...C.map(p=>p.cho.z))+1.05,xc=C.reduce((a,p)=>a+p.cho.x,0)/C.length,ten0=src?src.ten:'Đám đông',ra=tap&&/chạy ra|ùa ra|kéo ra|đổ ra|kéo đến|kéo tới|chạy tới|chạy lại/.test(lo),vr=ra?Math.min(v+d*Math.max(0,lo.indexOf(tap[1]))/Math.max(1,lo.length),v+Math.max(0,d-1.3)):v;   /* they run in when the words say so, not at the start of the line */
 const[g,e]=tap?phanUngDong(lo):[[['đấm']],'cuoi'],non=/làng|xóm|chợ|dân làng|bà con/.test(tap?tap[1]:'')&&/chài|biển|quê|làng/.test(String(kb.ten||'')+' '+String((kb.canh[ci]||{}).ten||'')+lo);
 for(let i=0;i<k;i++){const r=i>>2,j=i%4,jt=Math.sin(i*12.9898+ci*4.1)*43758.5%1,se=G?G[i]:null,xx=se?se[0]:xc+(j-1.5)*1.0+(r%2?.5:0)+jt*.12,zz=se?se[1]:zb+r*.9+Math.abs(jt)*.15,ten=ten0+'#'+(i+2);
  let vai=src?src.vai:null;if(!vai){const B=tre?DONG_TRE:DONG_LON,b=B[(i*5+ci*3)%B.length];vai=typeof khoiHoa==='function'?khoiHoa(b,non&&i%3===1?'đội nón lá':''):b;}
  const hu=se?(se[2]??Math.PI):-(xx-xc)*.12+(jt-.5)*.2,s_=((src?src.s:11)+5*i+3)%19;
  const p=P[ten]={ten,vat:[],kinhT:src?[...src.kinhT]:[[-1,0]],nonT:src?[...src.nonT]:[[-1,0]],muT:src&&src.muT?[...src.muT]:[],ben:src?src.ben:0,vai,s:s_,ev:[{t:v-1,cu:se?['ngồi']:[],cat:se?1:0}],mat:[[v-1,'n']],hien:[[vr-.02,1e9]],di:[],noi:[],cho:{x:xx,z:zz,tr:xx-.3,ph:xx+.3},huong:hu,phu:1,ngoi:se?1:0};
  if(!tap){p.mat=[[v,'cuoi']];for(let q=0;q<5;q++){const a=v+.35+q*.62+.03*j;p.ev.push({t:a,cu:['đấm']},{t:a+.3,cu:[]});}continue;}
  let a0=v+.1+((s_*7)%5)*.07;if(ra){const sd=xx<xc?-1:1,dd=1.1+.15*(i%3);p.di.push({t:vr,d:dd,x0:xx+sd*(3.2+.4*r),x1:xx});p.ev.push({t:vr,cu:['chạy']});a0=vr+dd+.05;}
  const c=g[i%g.length],o=se?['ngồi',...c]:c,tE=Math.max(v+d+.2,a0+1.4);p.ev.push({t:a0,cu:o,cat:se?1:0},{t:tE,cu:se?['ngồi']:[],cat:se?1:0});p.mat.push([a0,e],[tE+.1,e==='het'?'cuoi':'n']);}
 if(am&&tap&&/reo|hò|hoan hô|vỗ tay|ra đón|cười/.test(lo))am(ra?vr+1.1:v+.15,'vo_tay',.55);return tap?(G?'ghe':1):0;}
// a run starts when the line says it (at the word "chạy"), keeping at least ~1 s of running before the line ends
function runT(s,v,d,het){const lo=String(s||'').normalize('NFC').toLowerCase(),i=lo.search(/(bỏ |tháo )?chạy/);if(i<0)return v;return Math.max(v,Math.min(het-1.1,v+d*i/Math.max(1,lo.length)-.2));}
const BUOC_OK=new Set(['nói','gật đầu','lắc đầu','thở dài','suy nghĩ','chỉ tay','vẫy tay','ôm đầu','che miệng','đút túi','chống nạnh']);
const GIU_CHO=new Set(['ngồi','ngủ gật','quỳ','gọi điện','xem điện thoại','bê bát','ăn','làm việc','ôm','run','khoanh tay','chắp tay']);
function dienCanhKB(kb,c,P,tl,dai,haiNoi,ke){const L=Object.values(P),ci=tl.canh.length,G=[...tl.su.filter(e=>e.ci===ci&&e.k==='tuong').map(e=>e.t),...(tl.pha||[]).filter(e=>e.ci===ci).map(e=>e.t)].sort((a,b)=>a-b);
 for(const p of L)p.giat=G;
 for(const p of L){p.nghe=[];for(const o of L)if(o!==p&&o.ben===p.ben)for(const n of o.noi)p.nghe.push([n[0],n[1],/!/.test(n[2]||'')?1:0]);p.nghe.sort((a,b)=>a[0]-b[0]);}
 // Clear stale shock/fear/hit expressions on listeners when another character delivers a warm or calm line
 const STALE_E=new Set(['ngac','so','chong','dau','dau2']);
 for(const o of L){if(o.phu)continue;for(const n of o.noi){const[a]=n,se=matLuc(o,a+.1);if(!['cuoi','het','n'].includes(se))continue;
  for(const p of L){if(p===o||p.phu||p.ben!==o.ben)continue;const pe=matLuc(p,a-.05);if(!STALE_E.has(pe))continue;
   const lastT=[...p.mat].reverse().find(m=>m[0]<=a-.05);
   if(lastT&&a-lastT[0]>1.2&&!p.mat.some(m=>m[0]>=a-.05&&m[0]<=a+.6))insT(p.mat,[a+.12,se==='cuoi'||se==='het'?'cuoi':'n']);}}}
 const K=kb.ke&&P[kb.ke];if(K){K.keL=[];for(const x of c.muc)if(x.i!==undefined&&x.k!=='noi'){const n=tl.noi.find(q=>q.i===x.i);if(n)K.keL.push([n.t,n.t+dai[x.i],x.hien,.7]);}}
 if(ke||haiNoi)return;const ox=(p,t)=>{const q=dien_(p,t);return q.van?q.van(t).x:q.x;},co=(p,t)=>p.cho&&p.hien.some(([a,b])=>a<=t&&b>t);
 // candidate lines: the person's own dialogue, and narration lines where they are the first person named
 const C=new Map(L.map(p=>[p,p.noi.map(n=>[n[0],n[1]])]));for(const x of c.muc)if(x.i!==undefined&&x.k!=='noi'){const nm=(x.nguoi||[])[0],p=nm&&P[nm.ten],n=tl.noi.find(q=>q.i===x.i);if(p&&n)C.get(p).push([n.t,n.t+dai[x.i]]);}
 for(const p of L){if(!p.cho)continue;let last=-9;for(const[a,b]of C.get(p).sort((m,n)=>m[0]-n[0])){if(b-a<1||a-last<2.2||!co(p,a))continue;
  const O=L.filter(o=>o!==p&&co(o,a)),x0=ox(p,a-.06),nb=O.length?O.map(o=>ox(o,a)).sort((m,n)=>Math.abs(m-x0)-Math.abs(n-x0))[0]:0,sd=O.length?Math.sign(nb-x0)||1:-Math.sign(x0)||1,gap=O.length?Math.abs(nb-x0):9;
  let o=Math.min(.32,gap-.75);if(o<.12)o=-.24;let x1=x0+sd*o;if(x1<p.cho.tr-.05||x1>p.cho.ph+.05){x1=x0-sd*.24;if(x1<p.cho.tr-.05||x1>p.cho.ph+.05||O.some(q=>Math.abs(ox(q,a)-x1)<.7))continue;}
  if(p.di.some(d=>d.t<b+.6&&(d.het||d.t+d.d)>a-.6)||(p.giuDen||0)>a-.2||p.ev.some(e=>e.t<b&&e.t>a-4&&e.cu.some(k=>GIU_CHO.has(k)))||p.ev.some(e=>e.t>a-.4&&e.t<b&&e.cu.some(k=>!BUOC_OK.has(k))))continue;
  const tb=Math.max(a+.6,b-.1),te=tb+.42;p.di.push({t:a-.05,d:.38,x0,x1,mai:1,buoc:1,het:tb},{t:tb,d:.42,x0:x1,x1:x0,mai:1,buoc:1,het:te});last=a;}}}
// blocky: a run within one line really travels - away from the others, fast, and off frame when outdoors
let NGOAI_KB=0;
function diChuyen(p,t,d,chay,am,het,ng=[]){if(!p||!p.cho)return;if(chay&&het&&KB_&&KB_.khoi){const x=p.cho.x,tr=ng.filter(o=>o<x).length,ph=ng.filter(o=>o>x).length,s=ph<tr?1:tr<ph?-1:x>=0?1:-1,cap=NGOAI_KB?4.4:2.2,b=Math.max(-cap,Math.min(cap,x+s*Math.min(1.9*d,cap+2)));if(Math.abs(b-x)>.5){p.di.push({t,d,x0:x,x1:b,mai:1,chay:1,het});for(let k=0;k*.24<d;k++)am(t+k*.24,'buoc',.65);return;}}const q={...p.cho};for(const x of ng){if(x>q.x)q.ph=Math.max(q.x,Math.min(q.ph,x-.6));else q.tr=Math.min(q.x,Math.max(q.tr,x+.6));}const v=chay?1.35:.72,L=Math.min(v*d,Math.max(.12,q.ph-q.tr)),phai=q.ph-q.x>=q.x-q.tr;let a=phai?Math.max(q.tr,q.x-L*.4):Math.min(q.ph,q.x+L*.4),b=phai?a+L:a-L;b=Math.max(q.tr,Math.min(q.ph,b));p.di.push({t,d,x0:a,x1:b,mai:1,chay,het});for(let k=0;k*.42<d;k++)am(t+k*(chay?.26:.42),'buoc',.6);}
const viTri=(p,t)=>{const h=p.hien.find(([a,b,c])=>c&&a<=t+.001&&b>t);return h?h[2]:{cho:p.cho,huong:p.huong};};
function dien_(p,t){const v=viTri(p,t),q={x:v.cho.x,z:v.cho.z,yaw:v.huong,vai:p.vai,s:p.s,ev:p.ev};if(p.tau&&t>=p.tau.t0-.05){const B=tauViTri(p.tau,t);q.x=B.rx;q.z=B.rz;q.nang=B.ry;q.yaw=0;}if(KB_&&KB_.khoi){q.khoi=1;q.noiL=p.keL?p.noi.concat(p.keL):p.noi;q.nghe=p.nghe;q.mat=p.mat;q.giat=p.giat;q.sd=p.sd||(p.sd=[...p.ten].reduce((h,c)=>(h*31+c.charCodeAt(0))%9973,17)/97+3);}
 if(p.vat.length)q.vat=t=>{let m=null;for(const x of p.vat){if(x[0]>t)break;m=x;}if(!m||!m[1]||!VAT[m[1]])return null;const D=VAT[m[1]],C=CAM_TAY[D.cam]||{},w=m[3]?1:mem((t-m[0])/.35),L=(a,b)=>a.map((v,i)=>tr(b[i],v,w)),tay={};if(C.T)tay.T=L(C.T,NGHI_T);if(C.P)tay.P=L(C.P,NGHI_P);return{id:m[1],cam:D.cam,doc:m[2],tay};};
 q.noi=t=>{const n=p.noi.find(([a,b])=>t>=a-.05&&t<=b+.1);if(!n)return{mo:0,gat:0};const e=Math.min(1,ENVs(t)),S=tiengNoi(n,t);if(S)return{mo:e>.03?Math.min(1,(.32+.8*e)*S.k):0,hinh:S.h,nhan:S.n,gat:.035*S.n*Math.sin(Math.PI*S.f)+.012*e};return{mo:e,gat:.02*Math.sin((t-n[0])*7.3+p.s)*mem((t-n[0])/.2)*(1-mem((t-n[1]+.1)/.2))+.018*e};};
 const D=[...p.di].reverse().find(d=>t>=d.t-(d.het?0:.3)&&!(d.het&&t>=d.het));if(D)q.van=t=>{const u=t-D.t,T=D.d,dz=D.z0!==undefined?D.z1-D.z0:0,L=Math.hypot(D.x1-D.x0,dz),s=D.x1>D.x0?-1:1;const k=D.mai?kep(u/T):(k=>k<.8?k/.8*.9:.9+.1*(1-Math.pow(1-(k-.8)/.2,2)))(kep(u/T)),x=tr(D.x0,D.x1,k),w=D.mai?mem((u+.3)/.3)*(1-mem((u-T)/.3)):mem((u+.3)/.3)*(1-mem((u-T*.86)/(T*.2)));return{x,z:dz?tr(D.z0,D.z1,k):q.z,w:L<.05?0:w,phi:L*k/(D.chay?.87:.667),yaw:D.buoc?q.yaw:dz?Math.atan2(-(D.x1-D.x0),-dz):s*1.12,chay:D.chay};};return q;}
const LEN={khoc:'buon'};
function matCua(p,t,noi_,deo){const N_=typeof noi_==='object'&&noi_?noi_:{mo:noi_||0};noi_=N_.mo;let e='n',t0=-9;for(const[a,x]of p.mat){if(a>t)break;if(x!==e){e=x;t0=a;}}const R=sr(p.s*7+3),L=[];let x=R()*2;while(x<t+1){L.push(x);x+=1.9+R()*2.6;}let nhX=0;if(e==='nham'){e='n';nhX=1;}const nh=Math.max(chop(t,L.slice(-4)),t0>0?chop(t,[t0]):0,nhX),kh=e==='khoc';const moR=noi_>.04?Math.min(1,noi_*(KB_&&KB_.khoi?(1.15+.32*Math.abs(Math.sin(t*17+p.s))):1.05)):undefined;return matVai(p.vai,LEN[e]||e,{...(deo?{kinh:deo>0?1:0}:{}),nham:kh?Math.max(nh,.25):nh,m:moR,nx:.22*nhe(t*.5,p.s+11)-(p.nhin||0),ny:e==='buon'||kh?.35:.1*nhe(t*.4,p.s+13),may:e==='buon'||kh?.5+.4*nhe(t*.6,p.s):e==='n'?.25*Math.max(0,nhe(t*.7,p.s+1)):0,le:kh?kep((t-t0)/1.5)*.85:undefined,mh:N_.hinh,nhan:N_.nhan||0});}
const BALO=new Set(['san_bay','cong_truong','ga_tau','pho_dem']);
function mayQuay(s,c,D,P,t){if(P.some(p=>!p.phu))P=P.filter(p=>!p.phu);   /* crowd extras never set the framing */
 const k=mem((t-s.t0)/Math.max(.8,s.t1-s.t0)),goc={x:0,y:1.35,z:-1,f:1330,hor:930,...(D.cam||{})};const dau=p=>{const q_=dien_(p,s.t0+.05),v=q_.van?q_.van(s.k==='rong'?t:s.t1):q_;let g=0;for(const e of p.ev){if(e.t>s.t1-.2)break;g=e.cu.includes('quỳ')?.31:e.cu.includes('ngồi')?.24:0;}return{x:v.x,z:v.z,y:(1.50-g)*((VAI[p.vai]||{}).sc||1)+(q_.nang||0)};};
 if(s.k==='rong'||!P.length){const h=P.map(dau),mx=h.length?h.reduce((a,b)=>a+b.x,0)/h.length:0;return{...goc,x:goc.x+mx*.35*(.6+.4*k)+s.x0*.10*(k-.5),z:goc.z+.16+.40*k,f:goc.f};}
 const N=(s.ai?P.filter(p=>s.ai.includes(p.ten)):P);let H_=(N.length?N:P).map(dau);if(s.k==='nhom'&&H_.length<2)H_=P.map(dau);const xa=Math.min(...H_.map(h=>h.x)),xb=Math.max(...H_.map(h=>h.x)),x=(xa+xb)/2,z=H_.reduce((a,b)=>a+b.z,0)/H_.length,y=Math.max(...H_.map(h=>h.y)),yy=H_.reduce((a,b)=>a+b.y,0)/H_.length;
 let f,sc_,Y;if(s.k==='can'&&H_.length===1){f=2150;sc_=960;Y=790;}else if(s.k==='trung'&&H_.length===1){f=1720;sc_=640;Y=700;}else{f=1560;sc_=Math.min(640,W/(xb-xa+.98));Y=740;}
 if(NGANG){if(s.k==='can'&&H_.length===1){sc_=700;Y=860;}else if(s.k==='trung'&&H_.length===1){sc_=540;Y=820;}else{sc_=Math.min(sc_,500);Y=800;}} // khung ngang thấp hơn: lùi máy, hạ đầu xuống giữa dải 1080
 const dz=f/sc_,cy=1.28,hor=Y+(yy-cy)*sc_,lech=s.k==='can'?.07*(x>0?1:-1):0;return{x:x-lech*0,y:cy,z:z-dz,f,hor,tinh:1};}
const hopDen=(g,a)=>{if(a<=0)return;g.save();g.globalAlpha=Math.min(1,a);g.fillStyle='#0b0616';g.fillRect(0,0,W,H);g.restore();};
function veKB(t){let g=G0;const tl=TL_;if(KN&&KN.N.g.isContextLost())throw Error('mất bộ vẽ 3D');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.filter='none';const s=dungS(tl.shots.find(s=>t<s.t1)||tl.shots[tl.shots.length-1]),c=tl.canh[s.ci],u=t-s.t0,Q_n=s.ben?c.hai:c,S=layCanh(Q_n.id,Q_n.b),D=KHO[Q_n.id];
 if(s.k==='dung'||s.k==='tua')return veDung(s,u);DAU_={};if(!CHU_TAT)ZC_=null;
 const P=Object.values(c.P).filter(p=>p.cho&&(!c.hai||p.ben===(s.ben||0))&&p.hien.some(([a,b])=>a<=t+.001&&b>t)),NOISE={};
 const dongNguoi=(L,o={})=>L.map(p=>{const q=dien_(p,t),d=dien(x=>tuThe(q,x),t),v=VAI[p.vai]||VAI.nam;const cv_=q.vat&&q.vat(t),mk=(L=>{let r=0;for(const x of L){if(x[0]>t)break;r=x[1];}return r;});return{d,p,vai:(p.muT&&p.muT.length&&mk(p.muT))||p.vai,do:cv_&&cv_.id,non:mk(p.nonT)>0?1:mk(p.nonT)<0?0:undefined,balo:BALO.has(gocCanh(Q_n.id))&&/^(nam|ban_nam|nu)$/.test(p.vai),mat:()=>matCua(p,t,q.noi(t),mk(p.kinhT))};});
 const phep=(cam,L)=>{for(const n of L){const k=n.d.J&&tuThe(dien_(n.p,t),t).phep;if(!k)continue;const h=raNgoai(n.d,n.d.J[8]),q=pj(cam,h);g.save();g.globalCompositeOperation='screen';for(let i=0;i<26;i++){const R=sr(i+((t*2.2+i/26)|0)*41),w=(t*2.2+i/26)%1,a=R()*6.28,r=w*(120+R()*190),X=q[0]+Math.cos(a)*r,Y=q[1]+Math.sin(a)*r+w*w*90,z=(1-w)*20+3,G=g.createRadialGradient(X,Y,0,X,Y,z*2);G.addColorStop(0,'rgba(255,250,200,.95)');G.addColorStop(.3,'rgba(255,220,110,.6)');G.addColorStop(1,'rgba(255,190,60,0)');g.fillStyle=G;g.fillRect(X-z*2,Y-z*2,z*4,z*4);}g.restore();}};
 const nenMo=(m=16)=>{const cam={x:0,y:1.35,z:-1,f:1330,hor:930,...(D.cam||{})};veCanh(S,g,cam,[],t,{mo:m,giu:'nen'+s.ci});};
 const MO=KB_.khoi&&tl.mo&&tl.mo.a!=null&&t<tl.mo.t1&&!MO_IN;if(MO){moVe(t);g=(NGANG?CO:C).getContext('2d');}else{   // hook: the opening seconds show the story's most dramatic moment
 if(s.k==='tia'||s.k==='xoay'||s.k==='sieu'){const M=s.k==='sieu'?['#123a9a','#2a7ae8','#5ad0ff','#e8fbff','#0a1a5a']:s.k==='xoay'?['#2a1450','#4a2a8a','#7a4fd0','#f0b8ff','#1a0c38']:['#c8281e','#ff9a2e','#ffd24a','#fff0a8','#8a1420'];tia(g,W/2,H*.42,t,M,150,s.k==='xoay'?120:330);if(s.k!=='xoay'&&P.length){const L=dongNguoi(P.filter(p=>s.ai.includes(p.ten)).slice(0,1));for(const n of L){const z=1+.10*Math.exp(-u*7);n.d.vt=[0,n.d.vt[1],3];const fz=NGANG?.78:1,cam={x:0,y:1.28,z:0,f:2250*z*fz,hor:800+(1.5*n.d.sc-1.28)*750*z*fz};KN.N.anh(KN.N.tS,aoCua(n.vai));g.drawImage(KN.N.ve(cam,n.d,n.mat(),{vien:8,khongBaLo:1,vai:VAI[n.vai],L:[-.35,.72,-.6],MS:[1,.98,.95],MB:[.95,.85,1],RIM:[1,.9,.5]}),0,0);if((VAI[n.vai]||{}).mu)veMu(null,g,cam,n,{MS:[1,.98,.95],MB:[.95,.85,1]},{vien:8});}}else{const z=1+.5*Math.exp(-u*9);chuTo(g,s.chu||'',W/2,H*.44,120*z,'#fff3c8',W-150);}}
 else if(s.k==='phan'){g.fillStyle='#120a26';g.fillRect(0,0,W,H);tia(g,W/2,H*.42,t,['#1a0c38','#3a1c70','#6a3ad0','#ffd24a','#120a26'],90,200);}
 else if(s.k==='hinh'){nenMo(18);g.fillStyle='rgba(24,12,52,.38)';g.fillRect(0,0,W,H);const k=1-Math.exp(-u*9)*Math.cos(u*17);const G=g.createRadialGradient(W/2,800,30,W/2,800,620);G.addColorStop(0,'rgba(255,240,190,.55)');G.addColorStop(1,'rgba(255,220,150,0)');g.fillStyle=G;g.fillRect(0,0,W,H);g.save();g.translate(W/2,800+Math.sin(t*1.6)*9);g.rotate(Math.sin(t*1.1)*.025);g.scale(1.55*k,1.55*k);if(!s.vat)DO_VAT.DO[s.hinh](g,s.chu||'',u);g.restore();if(s.vat){const V=KN.V||(KN.V=new VeVat(KN.N)),v=V.luoi(s.vat);let a=[1e9,1e9],b=[-1e9,-1e9];for(let i=0;i<v.length;i+=12)for(let j=0;j<2;j++){a[j]=Math.min(a[j],v[i+j]);b[j]=Math.max(b[j],v[i+j]);}const cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2,q=1.15/Math.max(b[0]-a[0],b[1]-a[1])*k,an=-.45+.35*Math.sin(t*1.1),c1=Math.cos(an),s1=Math.sin(an),R=p=>[p[0]*c1+p[2]*s1,p[1],-p[0]*s1+p[2]*c1],f=p=>{const r=R([(p[0]-cx)*q,(p[1]-cy)*q,p[2]*q]);return[r[0],r[1]+.015*Math.sin(t*2),r[2]];},r=V.ve({x:0,y:.35,z:-3,f:1900,hor:560},v,f,R,{vien:7,B:{MS:[1,1,.97],MB:[.86,.86,1]}});if(r)g.drawImage(r,0,0);if(s.chu)chuVien(g,s.chu,W/2,1270,74,'#ffe27a');}}
 else if(s.k==='bang'){nenMo(18);g.save();if(NGANG){g.translate(W/2,820);g.scale(.88,.88);g.translate(-540,-820);}bangTien(g,s.b,t,s.dau,u);g.restore();}
 else{let cam=mayQuay(s,c,D,s.k==='rong'?P:P.length?P:[],t);const L=dongNguoi(P),PH=KB_.khoi?(TL_.pha||[]).filter(e=>e.ci===s.ci):[],EP=PH.filter(e=>t>e.t-1.0&&t<(e.tE??(e.tE=Math.min(e.t+1.2,...(TL_.noi||[]).map(n=>n.t).filter(x=>x>e.t+.6))))).sort((a,b)=>b.t-a.t)[0];if(PH.length)choPha(PH,L,S,Object.values(c.P));if(KB_.khoi&&!EP&&(s.goc==='quavai'||s.goc==='sau'))cam=gocKhoi(s,L)||cam;else if(KB_.khoi&&!EP&&s.may)cam=gocMay(s,cam,L,t,S,D);if(EP){const n=L.find(n=>n.p.ten===EP.ai);if(n){const hw=(W/2)/cam.f,mx=(n.d.vt[0]+EP.x)/2;const sp=NGANG?1.5:1.9,R0=phongKB(S);let z=Math.min(cam.z,EP.z-sp/hw),f=cam.f;if(R0&&z<R0.z0+.45){z=Math.min(cam.z,R0.z0+.45);f=Math.max(380,Math.min(cam.f,(EP.z-z)*(W/2)/sp));}cam={...cam,x:R0?kep(mx,R0.xL+.4,R0.xR-.4):mx,z,f,y:Math.max(cam.y,1.15)};}}if(s.va)cam=vaCam(s.va,L,S);if(s.vb)cam=camBay(s.vb,L,S,t)||cam;if(s.tau)cam=camTau(s.tau,t,S,s.tauG);if(s.lv)cam=camVat(s.lv,L,S,t)||cam;if(s.dap)cam=camBay(s.dap,L,S,t)||cam;if(s.dungCam)cam=camBay({ai:s.ai[0],sL:s.i%2?-1:1,sz:.8,k:'bay',t:t+9},L,S,t)||cam;if(KB_.khoi)dayKhoi(L,c,t);if(PH.length)phaKhoi(L,PH,t);if(KB_.khoi&&s.k!=='rong'&&!s.va){const X=L.find(n=>(s.ai||[]).includes(n.p.ten)&&n.d.J)||(L.length===1?L[0]:null);if(X){const k=X.d.sc||1,hy=Math.min(X.d.vt[1],.35)+Math.min(X.d.J[2][1],1.62)*k-1.45*k;if(Math.abs(hy)>.08&&cam.pitch===undefined)cam={...cam,y:Math.max(.35,cam.y+hy*.85)};}}if(KB_.khoi&&s.k!=='rong'&&!s.va&&!s.tau&&s.goc!=='sau')cam=matLo(cam,s,L,S,t);g.save();let z=1,zx=0,zy=0;if(cam.tinh)z=1.0+.045*mem(u/Math.max(1.4,s.t1-s.t0));if(s.zoom){z*=1+.24*mem(Math.min(1,u/.09));const e=Math.exp(-u*7)*16;zx=Math.sin(u*93)*e;zy=Math.cos(u*71)*e;}if(KB_.khoi){const a=rungKB(c,t,(TL_.pha||[]).filter(e=>e.ci===s.ci));if(a>.4){zx+=Math.sin(t*97)*a;zy+=Math.cos(t*83)*a;}}
  // blocky: every shot creeps in, punch-ins hit the beats (centred on the shot's main face), crop shots push in fast
  let cx=W/2,cy=760;const sn=1-Math.exp(-u*7);if(KB_.khoi){z*=1+.05*mem(u/Math.max(1,s.t1-s.t0));let pz=0,ps=0;for(const d of tl.dam||[]){const x=t-d.t;if(x<0||x>1.2||d.t<s.t0-.05)continue;const p=x<.07?x/.07:Math.exp(-(x-.07)*2.6);pz=Math.max(pz,d.a*p);if(x<.3)ps=Math.max(ps,d.a*(1-x/.3));}if(pz){z*=1+pz;zx+=Math.sin(t*91)*ps*40;zy+=Math.cos(t*77)*ps*40;}
   const X=s.va?null:L.find(n=>(s.ai||[]).includes(n.p.ten)&&n.d.J);if(s.va)cy=H*.44;if(X){const q=pj(cam,raNgoai(X.d,X.d.J[2]));if(q&&isFinite(q[0])&&isFinite(q[1])){cx=kep(W/2+(q[0]-W/2)*(EP?.35:.7),W*.25,W*.75);cy=kep(q[1],H*.25,H*.55);}}}
  if(KB_.khoi){const r_=dauTren(cam,s,L,t,cy,z,sn,EP);if(r_){cam=r_.cam;cy=r_.cy;}}ZC_=[cx+zx,cy+zy];if(z!==1||zx){g.translate(cx+zx,cy+zy);g.scale(z,z);g.translate(-cx,-cy);}if(EP&&!KB_.khoi){}else if(s.goc==='nghieng'){const r=KB_.khoi?.045+.03*sn:.06;g.translate(cx,cy);g.rotate((s.i%2?1:-1)*r);g.scale(1.13,1.13);g.translate(-cx,-cy);}else if(s.goc==='sat'){const k=KB_.khoi?EP?1.06+.06*sn:1.2+.12*sn:1.28;g.translate(cx,cy-20);g.scale(k,k);g.translate(-cx,-cy+20);}
  veCanh(S,g,cam,phuKhuat(L,s,cam).filter(n=>!n.an),t,{xen:KB_.khoi&&TL_.tau&&TL_.tau.length?xenTau(s,t,S):null,mo:KB_.khoi&&s.may&&!EP?({doidap:4,thap:2.5,cao:2.5,day:2.5,xien:1,can:2.5}[s.may.k]??(s.k==='can'?1.8:0)):s.k==='can'?(KB_.khoi?1.8:7):s.k==='trung'?(KB_.khoi?.8:2.5):0,vien:s.k==='can'?6.5:5,giu:cam.tinh&&!cam.lech?'s'+s.i+'_'+(s.k==='can'?0:Math.floor(u*(D.ngoaiTroi?8:3))):undefined});if(KB_.khoi)veBongDatKB(g,cam,L,S,D,t);phep(cam,L);if(typeof veBongBoong==='function')for(const n of L)veBongBoong(g,cam,n,t);if(KB_.khoi&&tl.dan.length)veDan(g,cam,s,t,L);if(KB_.khoi&&tl.bay&&tl.bay.length)veBay(g,cam,s,t,L,S,D);if(c.bien&&c.bien.length)veBienKB(g,cam,c,L,S);if(PH.length)vePha(g,cam,PH,L,S,t);if(KB_.khoi&&s.may&&!EP)tienCanh(g,cam,s,S,D);g.restore();for(const n of L){if(!n.d.J)continue;const J=n.d.J[2],q=pj(cam,raNgoai(n.d,[J[0],J[1]-.03,J[2]]));DAU_[n.p.ten]=[cx+zx+(q[0]-cx)*z,cy+zy+(q[1]-cy)*z,q[2]*.24*n.d.sc*z];}
  if(KB_.khoi){vaChamKB(g,cam,s,t,c,{cx,cy,z,zx,zy});veLucKB(g,cam,s,L,t,S,D);}if(KB_.khoi&&tl.tt&&tl.tt.length)veThoiTietKB(g,s,t);}
 if(KB_.khoi){if(!GR)phu(cvs(W,H).getContext('2d'));g.drawImage(GR,0,0,W,H);}else if(S.b==='dem'||D.toi)phuDem(g);else phu(g);
 if(KB_.khoi&&typeof chinhMau==='function')chinhMau(g,{b:S.b,t,s,P});
 // khung ngang: cắt dải 1080 giữa khung ảo (cảnh có bảng, hình to thì lấy dải cao hơn), chữ vẽ thẳng lên ảnh xuất
 if(NGANG){const y=['hinh','bang','xoay','tia','sieu','phan'].includes(s.k)?280:430,o=CO.getContext('2d');o.setTransform(1,0,0,1,0,0);o.globalAlpha=1;o.filter='none';o.drawImage(C,0,y,W,KH,0,0,W,KH);g=o;for(const k in DAU_)DAU_[k][1]-=y;if(ZC_)ZC_[1]-=y;}}
 if(!CHU_TAT&&KB_.khoi)qualKB(NGANG?CO:C,t);   // motion blur + anti-aliasing of the picture (text comes after, stays crisp)
 if(!CHU_TAT&&KB_.khoi)try{liaKB(NGANG?CO:C,t);}catch(e){}   // whip smear before any text, so captions and titles stay sharp
 if(CHU_TAT)return NGANG?CO:C;
 if(KB_.khoi&&!BIA_&&s.k!=='ket'){if(tl.ic&&tl.ic.length)veIconKB(g,s,t);if(tl.the&&tl.the.length)veTheKB(g,s,t);}
 const LY=NGANG?{ket:540,nguon:1010,chu:770,khung:62,khungD:62,khungC:50,ph:968,phC:56,rong:1400}:{ket:820,nguon:1700,chu:1500,khung:150,khungD:76,khungC:58,ph:1560,phC:66,rong:W};
 if(s.k==='sieu'){const k=1-Math.exp(-u*9)*Math.cos(u*15),bw=Math.min(LY.rong-40,NGANG?1360:1000);g.save();g.translate(W/2,NGANG?800:1400);g.scale(k,k);const A=goiDong(g,s.txt||'',NGANG?78:84,bw-80).slice(0,2),hh=120+A.length*96;g.fillStyle='rgba(10,20,70,.8)';g.beginPath();g.roundRect(-bw/2,-hh/2,bw,hh,36);g.fill();g.strokeStyle='#5ad0ff';g.lineWidth=6;g.stroke();chuVien(g,'SIÊU NĂNG LỰC',0,-hh/2+52,50,'#5ad0ff');A.forEach((x,i)=>chuVien(g,x,0,-hh/2+130+i*96,84,'#fff3c8'));g.restore();}
 if(s.k==='phan'){const k=1-Math.exp(-u*8)*Math.cos(u*14);g.save();g.translate(W/2,NGANG?480:840);g.scale(k,k);chuVien(g,'PHẦN '+s.so,0,-60,170,'#ffd24a');goiDong(g,s.txt||'',72,LY.rong-160).slice(0,2).forEach((x,i)=>chuVien(g,x,0,100+i*88,72,'#fff'));g.restore();}
 if(s.k==='ket'){g.fillStyle=KB_.khoi?'rgba(14,7,32,.32)':'rgba(14,7,32,.55)';g.fillRect(0,0,W,H);const k=1-Math.exp(-u*8)*Math.cos(u*14);g.save();g.translate(W/2,LY.ket);g.scale(k,k);const L=s.s.length>1?s.s:[s.s[0]||'',''],A=L.slice(0,-1).flatMap(x=>goiDong(g,x,84,LY.rong-150));A.forEach((x,i)=>chuVien(g,x,0,(i-(A.length-1)/2)*108,84,'#ffe9a8'));if(L[L.length-1])goiDong(g,L[L.length-1],50,LY.rong-190).forEach((x,i)=>chuVien(g,x,0,(A.length+1)/2*108+28+i*64,50,'#fff'));g.restore();if(KB_.nguon)goiDong(g,KB_.nguon,30,LY.rong-160,500).forEach((x,i)=>chuVien(g,x,W/2,LY.nguon+i*40,30,'#e8e0f0'));}
 if(s.chu&&!['hinh','xoay','bang'].includes(s.k)){const k=1-Math.exp(-u*10)*Math.cos(u*16);g.save();g.translate(W/2,LY.chu);g.scale(k,k);goiDong(g,s.chu,78,LY.rong-140).forEach((x,i,A)=>chuVien(g,x,0,(i-(A.length-1)/2)*98,78,'#ffe27a'));g.restore();}
 if(KB_.khoi&&tl.mo&&t<tl.mo.t1&&!BIA_)slamKB(g,t,LY);else if(KB_.khung.length&&s.k!=='ket'&&s.k!=='phan'&&khungA(t)>0){const K=KB_.khung;g.save();g.globalAlpha=khungA(t);K.forEach((x,i)=>{let q=LY.khungC;g.font=`900 ${q}px T`;const w=g.measureText(x).width;if(w>LY.rong-120)q*=(LY.rong-120)/w;chuVien(g,x,W/2,LY.khung+i*LY.khungD,q,i?'#ffe27a':'#fff');});g.restore();}
 if(KB_.khoi)veTuong(g,t,s,LY);const p=tl.phude.find(p=>t>=p.t0&&t<p.t1);if(p&&s.k!=='ket'&&KB_.khoi){const a=t-p.t0,k=1-Math.exp(-a*18)*Math.cos(a*22)*.35;let q=NGANG?96:124;g.font=`900 ${q}px T`;const w=g.measureText(p.s).width+q*.6;if(w>LY.rong-90)q*=(LY.rong-90)/w;g.save();g.translate(W/2,NGANG?890:1420);g.scale(k,k);karaKB(g,p,t,q);g.restore();}
 else if(p&&s.k!=='ket'){const L=p.s.split('|'),k=mem((t-p.t0+.04)/.10);let q=LY.phC;g.font=`800 ${q}px T`;const w=Math.max(...L.map(x=>g.measureText(x).width));if(w>LY.rong-110)q*=(LY.rong-110)/w;g.save();g.globalAlpha=k;L.forEach((x,i)=>chuVien(g,x,W/2,LY.ph+(i-(L.length-1)/2)*q*1.27,q,p.noi?'#fff':'#fff6dc',800));g.restore();}
 const dau=t-c.t0,cuoi=c.t1-t;if(!KB_.khoi){if(s.ci&&!c.noi&&dau<.16)hopDen(g,1-dau/.16);if(!c.noiSau&&cuoi<.12)hopDen(g,1-cuoi/.12);}if(!KB_.khoi&&tl.T-t<.45)hopDen(g,1-(tl.T-t)/.45);if(KB_.khoi&&!BIA_)barKB(g,t);if(KN.N.g.isContextLost())throw Error('mất bộ vẽ 3D');return NGANG?CO:C;}
const chuVien=(g,s,x,y,co_,mau,d=900)=>{g.font=`${d} ${co_}px T`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=co_*.25;g.strokeStyle='#0e0826';g.strokeText(s,x,y);g.fillStyle=mau;g.fillText(s,x,y);};
const goiDong=(g,s,co_,rong,d=900)=>{g.font=`${d} ${co_}px T`;const R=[];let l='';for(const w of s.split(/\s+/)){const q=l?l+' '+w:w;if(l&&g.measureText(q).width>rong){R.push(l);l=w;}else l=q;}if(l)R.push(l);return R;};
const chuTo=(g,s,x,y,co_,mau,rong)=>{const L=goiDong(g,s,co_,rong);L.forEach((q,i)=>chuVien(g,q,x,y+(i-(L.length-1)/2)*co_*1.2,co_,mau));};
function bangTien(g,b,t,dau,u){const W=1080;const n=b.hang.length,h=Math.min(112,860/Math.max(1,n)),y0=Math.max(300,820-(n*h+230)/2),HH=n*h+210+(b.ghi?70:0),k=1-Math.exp(-Math.max(0,t-b.t)*9)*Math.cos(Math.max(0,t-b.t)*15);g.save();g.translate(W/2,y0+HH/2);g.scale(k,k);g.translate(-W/2,-y0-HH/2);g.fillStyle='rgba(10,5,30,.45)';g.beginPath();g.roundRect(84,y0+18,W-150,HH,34);g.fill();g.fillStyle='#fff8e8';g.strokeStyle='#1b1030';g.lineWidth=9;g.beginPath();g.roundRect(70,y0,W-140,HH,34);g.fill();g.stroke();g.save();g.clip();g.fillStyle='#e2483a';g.fillRect(70,y0,W-140,138);g.restore();g.stroke();let q=60;g.font=`900 ${q}px T`;const w=g.measureText(b.ten).width;if(w>W-230)q*=(W-230)/w;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.font=`900 ${q}px T`;g.fillText(b.ten,W/2,y0+72);
 b.hang.forEach(([a,v],i)=>{const t0=(b.hien||[])[i];if(t0===undefined||t<t0)return;const z=mem((t-t0)/.22),y=y0+138+h*(i+.5)+14,am_=/^\s*[-−–]/.test(v),cuoi=/còn lại|tổng/i.test(a);g.save();g.globalAlpha=z;g.translate((1-z)*-60,0);if(cuoi){g.fillStyle='#ffe28a';g.fillRect(88,y-h/2+6,W-176,h-12);}let s1=Math.min(44,h*.42);g.font=`700 ${s1}px T`;g.fillStyle='#2a1c38';g.textAlign='left';const rv=Math.min(52,h*.48);g.font=`900 ${rv}px T`;const wv=g.measureText(v).width;g.font=`700 ${s1}px T`;const wa=g.measureText(a).width,mx=W-260-wv;if(wa>mx){s1*=mx/wa;g.font=`700 ${s1}px T`;}g.fillText(a,108,y);g.textAlign='right';g.font=`900 ${rv}px T`;g.fillStyle=am_?'#d0342a':'#1f8a4c';g.fillText(v,W-108,y);g.restore();});if(b.ghi){g.font='600 30px T';g.textAlign='center';g.fillStyle='#7a6a80';let s=30;const w=g.measureText(b.ghi).width;if(w>W-220)g.font=`600 ${30*(W-220)/w}px T`;g.fillText(b.ghi,W/2,y0+HH-42);}g.restore();
 if(dau){const z=1+1.2*Math.exp(-u*11);g.save();g.translate(W/2,y0+HH*.62);g.rotate(-.14);g.scale(z,z);g.font='900 74px T';const w=g.measureText(dau.toUpperCase()).width,m=Math.min(1,(W-240)/w);g.scale(m,m);g.lineWidth=10;g.strokeStyle='#d0241c';g.fillStyle='rgba(255,245,235,.9)';g.beginPath();g.roundRect(-w/2-34,-66,w+68,132,18);g.fill();g.stroke();g.fillStyle='#d0241c';g.textAlign='center';g.textBaseline='middle';g.fillText(dau.toUpperCase(),0,4);g.restore();}}
// ảnh bìa: khung đẹp nhất + tên phim
// nhãn đỏ + mũi tên chỉ vào đầu nhân vật (dừng hình, ảnh bìa). p=[x,y,bán kính đầu]
function chiTen(g,p,txt,z,k,u,w,h){const rr=(p[2]||120)*z,sd=p[0]<w*.55?1:-1,cho=sd>0?w-(p[0]+rr):p[0]-rr,ben=cho>420,bob=Math.sin(u*10)*8*k;let X,Y,sx,sy,oy;if(ben){X=p[0]+sd*rr*1.05;Y=Math.max(NGANG?260:380,Math.min(h*.7,p[1]))+bob;sx=Math.max(230,Math.min(w-230,X+sd*Math.min(360,w*.25)));sy=Math.max(NGANG?250:360,Y-150);oy=sy+60;}else{X=p[0];Y=Math.min(h-330,p[1]+rr*1.1)+bob;sx=Math.max(230,Math.min(w-230,X+sd*140));sy=Math.min(h-130,Y+250);oy=sy-60;}{g.save();g.font='900 96px T';const m=Math.min(w/2,(g.measureText(txt).width+90)/2+24);g.restore();sx=Math.max(m,Math.min(w-m,sx));}const ar=mem(Math.min(1,(u-.15)/.18));   // keep the whole label inside the frame
  if(ar>0){const ox=ben?sx-sd*60:sx,ex=ox+(X-ox)*ar,ey=oy+(Y-oy)*ar,an=Math.atan2(ey-oy,ex-ox);g.save();g.lineCap='round';g.strokeStyle='#160a2a';g.lineWidth=34;g.beginPath();g.moveTo(ox,oy);g.lineTo(ex,ey);g.stroke();g.strokeStyle='#ff3b3b';g.lineWidth=20;g.stroke();
   g.translate(ex,ey);g.rotate(an);g.beginPath();g.moveTo(14,0);g.lineTo(-52,-36);g.lineTo(-52,36);g.closePath();g.fillStyle='#ff3b3b';g.strokeStyle='#160a2a';g.lineWidth=8;g.lineJoin='round';g.stroke();g.fill();g.restore();}
  const kk=1-Math.exp(-u*10)*Math.cos(u*16);g.save();g.translate(sx,sy);g.scale(kk,kk);g.font='900 96px T';const bw=g.measureText(txt).width+90;g.fillStyle='#ff3b3b';g.strokeStyle='#160a2a';g.lineWidth=10;g.beginPath();g.roundRect(-bw/2,-70,bw,130,28);g.fill();g.stroke();chuVien(g,txt,0,-4,96,'#fff');g.restore();}
// DỪNG HÌNH: giữ khung cuối của cảnh trước, ngả màu, mũi tên chỉ vào nhân vật. TUA NHANH: chạy lại cảnh vừa rồi thật nhanh.
function veDung(s,u){const dung=s.k==='dung',tf=dung?s.tf:s.a+((u*7)%Math.max(.5,s.b-s.a)),key=dung?'d'+s.i+':'+s.tf:'';
 if(!key||TMPk!==key){CHU_TAT=1;DUNG_AI=dung&&s.ai&&s.ai[0]||null;let r;try{r=veKB(tf);}finally{CHU_TAT=0;DUNG_AI=null;}if(!TMP_||TMP_.width!==r.width||TMP_.height!==r.height)TMP_=cvs(r.width,r.height);const q=TMP_.getContext('2d');q.setTransform(1,0,0,1,0,0);q.drawImage(r,0,0);TMPk=key;TMP_.dau=JSON.parse(JSON.stringify(DAU_));}
 const o=NGANG?CO:C,g=o.getContext('2d'),w=o.width,h=o.height,dau=TMP_.dau||{};g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.filter='none';
 if(dung){const a=s.ai&&s.ai[0],p=a&&dau[a]?dau[a]:[w/2,h*.32],k=mem(Math.min(1,u/.2)),z=1+(KB_.khoi?.16:.10)*k;g.save();g.translate(p[0],p[1]);g.scale(z,z);g.translate(-p[0],-p[1]);g.filter=`saturate(${1-.6*k}) contrast(${1+.12*k})`;g.drawImage(TMP_,0,0);g.restore();g.filter='none';
  const G=g.createRadialGradient(w/2,h/2,h*.3,w/2,h/2,h*.9);G.addColorStop(0,'rgba(0,0,0,0)');G.addColorStop(1,`rgba(10,5,30,${.55*k})`);g.fillStyle=G;g.fillRect(0,0,w,h);
  chiTen(g,p,s.txt,z,k,u,w,h);}
 else{const j=Math.sin(u*80)*7;g.drawImage(TMP_,j,0);g.fillStyle='rgba(40,70,140,.14)';g.fillRect(0,0,w,h);const R=sr(((u*24)|0)+5);for(let i=0;i<8;i++){g.fillStyle=`rgba(255,255,255,${.12+R()*.22})`;g.fillRect(0,R()*h,w,2+R()*7);}
  g.save();g.translate(70,NGANG?70:180);g.fillStyle='#fff';g.strokeStyle='#160a2a';g.lineWidth=8;g.lineJoin='round';for(const x0 of[0,48]){g.beginPath();g.moveTo(x0,0);g.lineTo(x0+50,32);g.lineTo(x0,64);g.closePath();g.stroke();g.fill();}g.restore();chuVien(g,'x8',190,NGANG?103:213,64,'#fff');
  if(s.txt){const k=1-Math.exp(-u*9)*Math.cos(u*15);g.save();g.translate(w/2,h*.5);g.scale(k,k);chuTo(g,s.txt,0,0,NGANG?96:104,'#ffe27a',w-200);g.restore();}}
 if(KB_.khung.length&&khungA(s.t0+u)>0)KB_.khung.forEach((x,i)=>{let q=NGANG?50:58;g.font=`900 ${q}px T`;const m=g.measureText(x).width,R_=NGANG?1400:W;if(m>R_-120)q*=(R_-120)/m;chuVien(g,x,w/2,(NGANG?62:150)+i*(NGANG?62:76),q,i?'#ffe27a':'#fff');});
  if(KB_.khoi&&!BIA_&&!CHU_TAT)barKB(g,s.t0+u);
 return o;}
function biaKB(){const tl=TL_,s=(KB_.khoi&&tl.shots.find(s=>(s.k==='nhom'||s.k==='trung')&&s.t1-s.t0>1&&(s.ai||[]).includes(KB_.ke)))||tl.shots.find(s=>s.k==='nhom'&&s.t1-s.t0>1)||tl.shots.find(s=>(s.k==='can'||s.k==='tia')&&s.t1-s.t0>.8)||tl.shots[0],k=KB_.khung,p=tl.phude;KB_.khung=[];tl.phude=[];const c=s.chu,mo=tl.mo;s.chu=null;tl.mo=null;BIA_=1;try{veKB(Math.min(s.t1-.2,(s.t0+s.t1)/2+.1));}finally{BIA_=0;tl.mo=mo;}s.chu=c;KB_.khung=k;tl.phude=p;const g=(NGANG?CO:C).getContext('2d'),dau=KB_.ke&&DAU_[KB_.ke];if(KB_.khoi&&dau){g.save();g.setTransform(1,0,0,1,0,0);chiTen(g,[dau[0],Math.min(dau[1],KH*.42),dau[2]],'TÔI',1,1,1,W,KH);g.restore();}const y0=KH*.5625,G=g.createLinearGradient(0,y0,0,KH);G.addColorStop(0,'rgba(12,5,30,0)');G.addColorStop(1,'rgba(12,5,30,.85)');g.fillStyle=G;g.fillRect(0,y0,W,KH-y0);let co_=NGANG?118:124,L;do{L=goiDong(g,KB_.ten.toUpperCase(),co_,(NGANG?1500:W)-130);co_-=6;}while(L.length>(NGANG?3:4)&&co_>60);L.forEach((x,i)=>chuVien(g,x,W/2,(NGANG?KH-120:1610)-(L.length-1-i)*co_*1.18,co_,i%2?'#ffe27a':'#fff'));return NGANG?CO:C;}

// ---- Thế giới khối: sự việc nhìn thấy được (chữ tượng thanh, biến hình, đàn đồ vật, bị đuổi) ----
const SOK_={'một':1,'hai':2,'ba':3,'bốn':4,'năm':5,'sáu':6,'bảy':7,'tám':8,'chín':9,'mười':10};
function demSo(s){let m=s.match(/(\d+)/);if(m)return +m[1];m=s.match(/(một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười)\s*(trăm|nghìn|ngàn|chục)?\s+(con|cái|chiếc|quả|hộp|cục|bao|túi|đống)/);if(m){let n=SOK_[m[1]];if(m[2]==='chục')n*=10;else if(m[2]==='trăm')n*=100;else if(m[2])n*=1000;return n;}return /hàng (chục|trăm|nghìn|ngàn)|cả đàn|cả bầy|đầy |khắp|tất cả|cả lớp|toàn bộ|cả trường|cả thành phố/.test(s)?60:0;}
const TUONGK=[[/hắt xì|hắt hơi|nhảy mũi/g,'HẮT XÌ!','hat'],[/vỡ kính|đập kính|đấm vỡ kính|vỡ cửa kính|đập vỡ cửa kính|đập cửa kính|xuyên qua cửa kính|cửa sổ vỡ|đập vỡ cửa sổ|vỡ cửa sổ/g,'XOẢNG!','pha_kinh'],[/đập vỡ tường|đập tường|đấm vỡ tường|đấm thủng tường|đập thủng tường|húc đổ tường|húc vỡ tường|phá tường|lao xuyên tường|xuyên qua tường|đạp đổ tường/g,'RẦM!','pha_tuong'],[/đạp tung cửa|đạp cửa|phá cửa|đạp văng cửa|húc tung cửa|đập vỡ cửa(?! kính| sổ)|đạp gãy cửa|đá tung cửa|đá văng cửa/g,'RẦM!','pha_cua'],[/kêu răng rắc|răng rắc|cót két|kẽo kẹt/g,'RẮC RẮC!','rac'],[/đập gãy bàn|gãy bàn|bàn gãy|đập vỡ bàn|chặt gãy bàn|bẻ gãy bàn|đập bàn gãy|đập nát bàn/g,'RẮC!','pha_ban'],[/té ngửa|ngã ngửa|ngã chổng vó|té chổng vó|ngã bật ngửa/g,'RẦM!','tengua'],[/bay lên|bay vút|cất cánh|bay đi|bay vèo/g,'VÈO!','bay'],[/lăn lộn|lộn nhào|lăn tròn|lăn ra|nhào lộn/g,'LỘN VÒNG!','lan'],[/nhảy lên|bật nhảy|nhảy cẫng|nhảy dựng|nhảy cao/g,'BOING!','nhay'],[/run rẩy|run cầm cập|run lẩy bẩy|run bần bật/g,'CẦM CẬP!','run'],[/biến thành|hóa thành|biến ra|hóa ra|biến hết thành|(?<=\S) thành(?= )/g,'BỤP!','bien'],[/ngã |ngã$|ngã,|té nhào|trượt chân|đổ rầm|sập xuống/g,'RẦM!','nga'],[/bỏ chạy|tháo chạy|chạy|đuổi theo|(?<![A-Za-zÀ-ỹđĐ])rượt/g,'VÚT!','chay'],[/nổ tung|phát nổ|bùm/g,'BÙM!','no'],[/đấm|đá văng|tát|đập vỡ|bốp/g,'BỐP!','dap'],[/hét lên|la toáng|kêu cứu|á á|áá|mẹ ơi/g,'ÁÁÁ!','het']];
// tìm sự việc trong một câu: đặt chữ tượng thanh, cử chỉ, tiếng, và đồ vật mới hiện ra trên sân
function suKB(tl,x,v,d,ci,P,cu,am,ai){const s=(x.hien||'').normalize('NFC'),lo=s.toLowerCase(),at=i=>v+Math.max(0,Math.min(Math.max(.1,d-.35),d*i/Math.max(1,s.length)));
 const M=[];for(const[re,txt,k]of TUONGK)for(const m of lo.matchAll(re))M.push({i:m.index,n:m[0].length,txt,k});M.sort((a,b)=>a.i-b.i);
 /* "slips, falls on his back": one fall, and it is the fall on the back (the stumble is dropped when a back-fall follows in the same line) */
 for(let j=M.length-1;j>=0;j--)if(M[j].k==='nga'&&M.some(q=>q.k==='tengua'&&q.i>M[j].i&&q.i-M[j].i<40))M.splice(j,1);
 const ng=Object.values(P).filter(p=>p.cho),zc=ng.length?ng.reduce((a,p)=>a+p.cho.z,0)/ng.length:0,rd=k=>{const z=Math.sin((tl.dan.length+1)*91.7+k*12.9+ci*7.3)*43758.5;return z-Math.floor(z);};
 const gan_=ai&&P[ai]&&P[ai].cho?P[ai].cho.x:null,sinh=(id,n,t,puf)=>{const co=tl.dan.filter(o=>o.ci===ci).length;n=Math.max(0,Math.min(n,36-co));for(let j=0;j<n;j++){const ne=gan_!==null&&j<3&&n<6,x0=ne?gan_+(j%2?1:-1)*(.45+rd(1)*.4):(rd(1)*2-1)*2.3;tl.dan.push({ci,id,t:t+(puf?.12:0)+j*(n>8?.03:.08),x:x0,z:zc-(ne?.15+rd(2)*.5:.25+rd(2)*1.3),se:rd(3),f:rd(4)<.5?-1:1,puf});}if(n)am(t,puf?'ting':'buoc',.6);};
 let last=-9,dem=0;for(const m of M){const t=at(m.i);let id=null;if(m.k==='bien'){const tail=lo.slice(m.i+m.n).split(/[,.!?;]/)[0].trim(),w=tail.split(/\s+/);for(let q=Math.min(4,w.length);q>0&&!id;q--)id=timDo(w.slice(0,q).join(' '));m.tail=tail;if(!id&&m.txt&&/^ thành$/.test(lo.substr(m.i,m.n)))continue;}if((t-last<.55||dem>=3)&&!m.k.startsWith('pha_'))continue;last=t;dem++;tl.su.push({k:'tuong',t,s:m.txt,ci,i:tl.su.length,m:m.k});
  {const F={chay:'vut',bay:'bay_vut',lan:'vut',hat:'vut',bien:'boong',nhay:'boing',tengua:'te_nga',run:'run_cap',pha_kinh:'kinh_vo',pha_tuong:'gach_do',pha_cua:'go_gay',pha_ban:'go_gay',rac:'go_gay'}[m.k];am(t,F||'dam',m.k==='bien'?.7:.9);if(m.k.startsWith('pha_'))am(t,'dam',.6);}
  if(m.k==='hat'){const cl=lo.slice(0,m.i).split(/[,.!?;:]/).pop();let h=null,hi=-1;for(const n of Object.keys(P)){if(!P[n].cho)continue;const k=bo(n),w=k.split(/\s+/)[0];for(const q of [k,w])if(q.length>1&&goiTen(q,n,P)){const j=cl.lastIndexOf(q);if(j>hi&&coTu(cl.slice(Math.max(0,j-1),j+q.length+1),q)){hi=j;h=n;}}}h=h||(ai&&P[ai]&&P[ai].cho?ai:null)||(KB_.ke&&P[KB_.ke]&&P[KB_.ke].cho?KB_.ke:null);   /* "Bé Na hắt xì": whoever is named before the sneeze, else who the line is about */if(h&&P[h]){cu(h,Math.max(v-.05,t-.6),{cu:['hắt hơi']});P[h].ev.push({t:t+.9,cu:[]});}}
  if(m.k==='nga'&&ai&&P[ai])cu(ai,t-.05,{cu:['ngã'],e:'ngac'});
  if(m.k.startsWith('pha_')&&ai&&P[ai]&&P[ai].cho){const K=m.k.slice(4),q=P[ai],kc=K==='tuong'||K==='kinh'?1.15:1.0,O=Object.values(P).filter(o=>o!==q&&o.cho).map(o=>o.cho.x),sc_=z=>{const X=q.cho.x+z*kc;return(O.length?Math.min(...O.map(o=>Math.abs(o-X))):9)-Math.abs(X)*.3;},s=sc_(1)>=sc_(-1)?1:-1,C=tl;(C.pha=C.pha||[]).push({ci,k:K,t,ai,x:q.cho.x+s*(K==='tuong'||K==='kinh'?1.15:1.0),z:q.cho.z+.25,s});cu(ai,t-.25,{cu:[K==='cua'?'cú đá':K==='ban'?'chặt':'đấm'],e:K==='kinh'?'ngac':'gian'});q.ev=q.ev.filter(e=>!(e.t>t&&e.t<t+1.3&&!(e.cu||[]).length&&!e.e));q.ev.push({t:t+1.3,cu:[]});if(K!=='tuong')am(t+.04,'tach',.8);}
  {let G={tengua:['té ngửa',2.4,'chong'],bay:[/bay lên|cất cánh/.test(lo.substr(m.i,m.n))?'bay':'bay vút',2.6,'het'],lan:['lăn',1.9,'chong'],nhay:['nhảy',1.6,'het'],run:['run',2.2,'ngac']}[m.k];if(G&&KB_.khoi&&['bay','nhay','lan'].includes(m.k)){const cl=lo.slice(Math.max(0,m.i-28),m.i).split(/[,.!?;:]/).pop();if(VBAY.some(o=>cl.search(o.re)>=0))G=null;}/* "a slipper flies past": the thing flies, the person stays put */if(G&&ai&&P[ai]){const eS=((x.nguoi||[]).find(p=>p.ten===ai)||{}).e||(x.k==='noi'&&x.e);cu(ai,t-.05,{cu:[G[0]],e:eS||G[2]});P[ai].ev=P[ai].ev.filter(e=>!(e.t>t&&e.t<t+G[1]&&!(e.cu||[]).length&&!e.e));P[ai].ev.push({t:t+G[1],cu:[]});P[ai].giuDen=Math.max(P[ai].giuDen||0,t+G[1]);}}
  if(m.k==='bien'){const tail=m.tail;if(!id){const o=[...tl.dan].reverse().find(o=>o.ci===ci);id=o&&o.id;}
   if(id&&VAT[id]){const co=tl.dan.filter(o=>o.ci===ci&&o.id===id).length,n=demSo(tail)||demSo(lo)||(co?Math.min(8,Math.max(2,co)):1);sinh(id,Math.min(n,30),t,1);}}}
 // a snatch ("giật túi"): a quick reach, and the thing is in the snatcher's hand from then on
 {const m=lo.match(/giật\s+(lấy\s+)?(chiếc\s+|cái\s+)?(túi xách|túi|ví|điện thoại|cặp|mũ|bánh)/);if(m&&ai&&P[ai]&&P[ai].cho){const tg=at(m.index),id=doanDo('cầm '+m[3])||doanDo('cầm túi xách');cu(ai,tg-.18,{cu:['chỉ tay']});P[ai].ev.push({t:tg+.3,cu:[]});if(id)cu(ai,tg+.02,{do:id});am(tg,'vut',.8);}}
 // punch-in beats: comic words, "!" / "?" and a strong feeling at the start of the line
 {const B=[],e=doanE(s);for(const m of M)B.push([at(m.i),.13]);for(const m of lo.matchAll(/[!?]/g))B.push([at(Math.max(0,m.index-4)),lo[m.index]==='!'?.09:.06]);if(/ngac|gian|khoc/.test(e||''))B.push([v+.04,.08]);
  B.sort((a,b)=>a[0]-b[0]);for(const[t,a]of B){const q=tl.dam[tl.dam.length-1];if(q&&t-q.t<.6){q.a=Math.max(q.a,a);continue;}tl.dam.push({t,a});}}
 // số lượng lớn được kể ra ("ba trăm con gà") mà chưa có trên sân thì cho hiện cả đàn
 const mm=lo.match(/(\d+|một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười|hàng chục|hàng trăm|hàng nghìn|cả đàn|cả bầy)(\s+(?:trăm|nghìn|ngàn|chục))?\s+(?:con|cái|chiếc|quả|hộp|cục|bao|túi)\s+([^\s,.!?]+(?:\s[^\s,.!?]+)?)/);
 if(mm&&!M.some(m=>m.k==='bien')){const id=timDo(mm[3]);if(id&&VAT[id]&&VAT[id].cam!=='dat'){const co=tl.dan.filter(o=>o.ci===ci&&o.id===id).length,n=Math.min(30,demSo(mm[0])||1);if(n>co+1)sinh(id,n-co,v+.1,0);}}vatBayKB(tl,x,v,d,ci,P,cu,am,ai,at,lo);
 // text-triggered weather overlays for blocky world (wind+leaves, rain, warm sunbeams)
 if(KB_.khoi){if(!tl.tt)tl.tt=[];const addTT=k=>{const t0=Math.max(0,v-.15),t1=v+Math.max(d,1.4)+1.4,prev=tl.tt.find(w=>w.ci===ci&&w.k===k&&t0<=w.t1+.35);if(prev)prev.t1=Math.max(prev.t1,t1);else tl.tt.push({k,ci,t0,t1});};
  if(/gió\s*(thổi|lùa|cuốn|mạnh|lớn|to|lạnh|rít|giật|nhẹ|mát|ùa)|cơn gió|lốc xoáy|bão tố/.test(lo)){addTT('gio');am(v,'vut_nhe',.55);}
  if((/trời mưa|đổ mưa|mưa to|mưa rào|mưa phùn|mưa rơi|mưa tầm tã|mưa xối xả|cơn mưa|dầm mưa|ướt mưa|mưa gió/.test(lo))&&!/mưa\s+(cá|dép|gối|quả|trái|sầu riêng|xoài|dừa|mít|cam|táo|tiền|hoa)/.test(lo))addTT('mua_troi');
  if(/nắng\s*(gắt|chói|vàng|ấm|sáng|rực|đẹp|nhẹ|lên|chiếu|xuyên)|ánh nắng|nắng mai|bình minh|hoàng hôn/.test(lo)){addTT('nang');am(v,'ting_ting',.45);}
  // Step 8B: cartoon emotion/thought icons beside character heads
  if(!tl.ic)tl.ic=[];
  {const icAi=ai&&P[ai]?ai:Object.keys(P).find(n=>P[n].cho);
   const e0=((x.nguoi||[]).find(p=>p.ten===icAi)||{}).e||(x.k==='noi'&&x.e)||doanE(s)||'';
   let ik=null;
   if(/nảy ra ý|sáng kiến|chợt nhớ|nghĩ ra/.test(lo))ik='y_tuong';
   else if(/suy nghĩ|đang nghĩ|trầm ngâm|thắc mắc/.test(lo))ik='nghi';
   else if(/tức điên|giận dữ|quát|đạp mạnh|cáu|bực mình/.test(lo)||e0==='gian'||e0==='dien')ik='gian';
   else if(/giật mình|hốt hoảng|hoảng hồn|bất ngờ|sốc/.test(lo)||(e0==='ngac'&&/!/.test(s)))ik='cham';
   else if(/là sao|cái gì|tại sao|ai đấy|chuyện gì/.test(lo)||(/\?/.test(s)&&(e0==='ngac'||e0==='buon')))ik='hoi';
   else if(/mồ hôi|hồi hộp|lo lắng|run rẩy|chối|lén|sợ/.test(lo)||e0==='buon')ik='mohoi';
   else if(/yêu thương|ấm áp|cảm ơn|ngọt|hạnh phúc/.test(lo)||e0==='tim')ik='tim';
   if(ik&&icAi){const t0=v+.05,t1=v+Math.min(Math.max(d,1.1),2.4);if(!tl.ic.some(q=>q.ci===ci&&q.ai===icAi&&t0<q.t1+.2))tl.ic.push({ci,ai:icAi,k:ik,t0,t1});}}
  // Step 8B: readable comic insert cards for story-critical text props (exam paper, phone message, notice, wallet/money)
  if(!tl.the)tl.the=[];
  {const qm=s.match(/["“”]([^"“”]{2,36})["“”]/);let card=null;
   const dm=lo.match(/(bài kiểm tra|bảng điểm|giấy kiểm tra|điểm số|bài thi)(?:\s+[^\d,.!?]{0,14})?(0|10|một|hai|ba|mười|không|kém|cao)?/);
   if(dm){const sc=/10|mười|cao/.test(dm[2]||lo)?'10 ĐIỂM':/0|không|kém|một|hai/.test(dm[2]||lo)?'0 ĐIỂM':'BẢNG ĐIỂM';card={k:'diem',tieu:'BÀI KIỂM TRA',chu:sc};}
   else if(/tin nhắn|nhắn tin|màn hình điện thoại|thông báo trên điện thoại/.test(lo)){card={k:'dt',tieu:'TIN NHẮN MỚI',chu:(qm&&qm[1])||s.replace(/^[^:]+:\s*/,'').slice(0,32)};}
   else if(/tờ thông báo|giấy báo|hóa đơn|bảng giá|biển báo/.test(lo)){card={k:'giay',tieu:/hóa đơn|bảng giá/.test(lo)?'HÓA ĐƠN':'THÔNG BÁO',chu:(qm&&qm[1])||s.slice(0,32)};}
   else if(/ví rỗng|hết tiền|trống rỗng|túi tiền|cọc tiền|tiền thưởng/.test(lo)){const rong=/rỗng|hết tiền/.test(lo);card={k:'vi',tieu:rong?'VÍ RỖNG TUẾCH':'TIỀN THƯỞNG',chu:rong?'0 ĐỒNG':'+++',rong};}
   if(card){const t0=v+.08,t1=v+Math.max(Math.min(d,2.2),1.45);if(!tl.the.some(q=>q.ci===ci&&t0<q.t1+.3)){tl.the.push({ci,t0,t1,...card});am(t0,'giay',.55);}}}
  // Step 8C: two-character interactions — prop handoff ("đưa/tặng/trao/chia ... cho ...") and chase/run-off ("đuổi theo / chạy mất / bỏ chạy")
  if(!/(?:không|chưa|chẳng)\s+(?:đưa|trao|tặng|chia|đuổi|rượt|chạy)/.test(lo)){
   const hm=lo.match(/(đưa|trao|tặng|chia|gửi)\s+([^,.!?]{1,38}?)\s+(?:cho|tới|sang)\s+([^,.!?]{1,28})/u);
   if(hm){
    const giver=ai&&P[ai]&&P[ai].cho?ai:Object.keys(P).find(n=>P[n].cho);
    const others=Object.keys(P).filter(n=>n!==giver&&P[n].cho&&!P[n].phu);
    const rec=tenDau(hm[3],others)||others.find(n=>goiTen(hm[3],n,P))||others[0];
    if(giver&&rec&&P[giver]&&P[rec]){
     const gP=P[giver],rP=P[rec];
     const held=[...gP.vat].reverse().find(q=>q[0]<=v+.15&&q[1]);
     const pid=(held&&held[1])||doanDo('cầm '+hm[2])||timDo(hm[2]);
     const tMid=v+Math.min(Math.max(d*.5,.45),1.1);
     const dir=rP.cho.x>=gP.cho.x?1:-1,stepX=rP.cho.x-dir*.68;
     if(Math.abs(stepX-gP.cho.x)>.12)gP.di.push({t:v+.04,d:.45,x0:gP.cho.x,x1:stepX,mai:1,buoc:1,het:v+d+.2});
     gP.huong=-dir*.32;rP.huong=dir*.32;
     cu(giver,v+.05,{cu:['đưa tay']});cu(rec,tMid-.08,{cu:['đưa tay'],e:'cuoi'});
     gP.ev.push({t:v+d+.15,cu:[]});rP.ev.push({t:v+d+.15,cu:[]});
     if(pid&&VAT[pid]){if(!held)insT(gP.vat,[Math.max(0,v-.05),pid]);insT(gP.vat,[tMid,null]);insT(rP.vat,[tMid,pid]);}
     am(tMid,'ting',.45);
     const ls=tl.shots[tl.shots.length-1];if(ls&&ls.ci===ci&&!ls.mayTu)ls.k='rong';
    }
   }
   const cm=lo.match(/(đuổi theo|rượt theo|chạy đuổi|chạy trốn|chạy mất|bỏ chạy|vọt chạy|chạy biến)/u);
   if(cm){
    const act=ai&&P[ai]&&P[ai].cho?ai:Object.keys(P).find(n=>P[n].cho);
    const others=Object.keys(P).filter(n=>n!==act&&P[n].cho&&!P[n].phu);
    const isChase=/đuổi|rượt/.test(cm[1]);
    if(isChase&&act&&others.length){
     const runner=tenDau(lo.slice(cm.index),others)||others[0],chP=P[act],rnP=P[runner];
     const dir=rnP.cho.x>=chP.cho.x?1:-1,dist=NGOAI_KB?3.4:1.9,dur=Math.max(1.0,d);
     rnP.di=rnP.di.filter(q=>!(q.chay&&q.t>=v-.3&&q.t<=v+dur));
     chP.di=chP.di.filter(q=>!(q.chay&&q.t>=v-.3&&q.t<=v+dur));
     rnP.di.push({t:v+.04,d:dur,x0:rnP.cho.x,x1:rnP.cho.x+dir*dist,mai:1,chay:1,het:v+dur+.2});
     chP.di.push({t:v+.16,d:dur,x0:chP.cho.x,x1:chP.cho.x+dir*(dist-.35),mai:1,chay:1,het:v+dur+.2});
     cu(runner,v+.04,{cu:['chạy'],e:'ngac'});cu(act,v+.16,{cu:['chạy'],e:'gian'});
     am(v+.08,'vut',.65);for(let k=0;k*.28<dur;k++)am(v+.1+k*.28,'buoc',.55);
     const ls=tl.shots[tl.shots.length-1];if(ls&&ls.ci===ci&&!ls.mayTu)ls.k='rong';
    }else if(act&&P[act]&&!P[act].di.some(q=>q.chay&&Math.abs(q.t-v)<.6)){
     const dur=Math.max(1.0,d);
     diChuyen(P[act],v+.05,dur,1,am,v+dur+.2,others.map(n=>P[n].cho.x));
     cu(act,v+.05,{cu:['chạy'],e:'ngac'});
     const ls=tl.shots[tl.shots.length-1];if(ls&&ls.ci===ci&&!ls.mayTu)ls.k='rong';
    }
   }
  }
  // Group 11: companion pet (blocky dog "Con Mực" or cat) standing/following beside owner when mentioned
  {const pm=lo.match(/(con mực|chú chó|con chó|cún con|chó con|con mèo|chú mèo|mèo con)/u);
   if(pm&&!/lao tới|bay tới|tát bốp|ném/.test(lo)){
    const pid=/mèo/.test(pm[1])?'meo':'cho';
    if(VAT[pid]&&!tl.dan.some(o=>o.ci===ci&&o.pet&&o.id===pid)){
     const ow=ai&&P[ai]&&P[ai].cho?ai:Object.keys(P).find(n=>P[n].cho);
     if(ow){const f=P[ow].cho.x>0?-1:1;tl.dan.push({ci,id:pid,t:Math.max(0,v-.05),x:P[ow].cho.x+f*.58,z:P[ow].cho.z+.14,se:.35,f,puf:0,pet:1,ai:ow});}
    }
    // "úp/đội cái mũ của Chú Tư lên đầu (con chó)": the pet wears that person's hat for the rest of the scene
    const um=lo.match(/(?:úp|đội|chụp)[^.!?]{0,30}?(?:mũ|nón)[^.!?]{0,12}?của\s+([^,.!?]+?)\s+(?:lên|vào)/u),pe=tl.dan.find(o=>o.ci===ci&&o.pet&&o.id===pid);
    if(um&&pe&&!(KB_.kh&&KB_.kh.do.some(d=>d.mu))){const own=Object.keys(KB_.vai).find(n=>bo(um[1]).startsWith(bo(n)));if(own)pe.mu=[[v+.2,muChu(KB_,own)]];}
   }
  }}}
// Step 8B: draw crisp comic emotion/thought icons next to character heads
function veIconKB(g,s,t){const L=(TL_.ic||[]).filter(q=>q.ci===s.ci&&t>=q.t0&&t<=q.t1);if(!L.length)return;
 g.save();g.setTransform(1,0,0,1,0,0);
 for(const q of L){const dau=DAU_[q.ai];if(!dau)continue;const u=t-q.t0,rem=q.t1-t,pop=1-Math.exp(-u*15)*Math.cos(u*20),fade=kep(rem/.22,0,1),sc=pop*fade;if(sc<.05)continue;
  const r=kep(dau[2]||75,45,110),x=kep(dau[0]+r*1.12,86,W-86),y=kep(dau[1]-r*1.02+Math.sin(t*7)*6,175,KH*.66);
  g.save();g.translate(x,y);g.scale(sc,sc);
  if(q.k==='hoi'||q.k==='cham'){
   g.fillStyle=q.k==='cham'?'#ff3b30':'#ffb703';g.strokeStyle='#1d1324';g.lineWidth=7;g.beginPath();g.arc(0,0,42,0,6.283);g.fill();g.stroke();
   chuVien(g,q.k==='cham'?'!':'?',0,18,56,'#ffffff');
  }else if(q.k==='gian'){
   g.strokeStyle='#ff2e43';g.lineWidth=9;g.lineCap='round';
   for(let i=0;i<4;i++){g.save();g.rotate(i*1.5708+.35);g.beginPath();g.moveTo(10,10);g.quadraticCurveTo(22,22,34,10);g.stroke();g.restore();}
  }else if(q.k==='mohoi'){
   g.fillStyle='#56ccf2';g.strokeStyle='#1b3b5c';g.lineWidth=5;g.beginPath();g.moveTo(0,-38);g.bezierCurveTo(26,-2,28,32,0,34);g.bezierCurveTo(-28,32,-26,-2,0,-38);g.closePath();g.fill();g.stroke();
   g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.ellipse(-8,4,5,11,-.25,0,6.283);g.fill();
  }else if(q.k==='tim'){
   g.fillStyle='#ff4d6d';g.strokeStyle='#3d1020';g.lineWidth=5;g.beginPath();g.moveTo(0,26);g.bezierCurveTo(-40,-2,-36,-34,-12,-34);g.bezierCurveTo(0,-34,0,-18,0,-18);g.bezierCurveTo(0,-18,0,-34,12,-34);g.bezierCurveTo(36,-34,40,-2,0,26);g.fill();g.stroke();
  }else if(q.k==='nghi'||q.k==='y_tuong'){
   g.fillStyle='#ffffff';g.strokeStyle='#241c32';g.lineWidth=5;
   for(const[cx,cy,cr]of[[-24,28,8],[-12,18,12],[0,-6,30],[-24,-2,22],[24,-2,22],[0,-22,22]]){g.beginPath();g.arc(cx,cy,cr,0,6.283);g.fill();g.stroke();}
   g.fillStyle='#ffffff';g.beginPath();g.ellipse(0,-6,30,22,0,0,6.283);g.fill();
   if(q.k==='y_tuong'){g.fillStyle='#ffd43b';g.strokeStyle='#3b2a00';g.lineWidth=3.5;g.beginPath();g.arc(0,-10,14,0,6.283);g.fill();g.stroke();g.fillStyle='#7a7f8c';g.fillRect(-7,4,14,9);}
   else{g.fillStyle='#3b334f';for(const dx of[-14,0,14]){g.beginPath();g.arc(dx,-6,4.5,0,6.283);g.fill();}}
  }
  g.restore();}
 g.restore();}
// Step 8B: draw readable story-critical inset cards (exam paper, phone chat, notice, wallet) in upper safe zone
function veTheKB(g,s,t){const c=(TL_.the||[]).find(q=>q.ci===s.ci&&t>=q.t0&&t<=q.t1);if(!c)return;
 const u=t-c.t0,rem=c.t1-t,pop=1-Math.exp(-u*13)*Math.cos(u*16),fade=kep(rem/.22,0,1),sc=pop*fade;if(sc<.05)return;
 g.save();g.setTransform(1,0,0,1,0,0);
 const bw=NGANG?420:480,bh=c.k==='dt'?220:240,x=W-bw/2-46,y=(NGANG?210:340)+Math.sin(t*4)*5;
 g.translate(x,y);g.rotate(-.04);g.scale(sc,sc);
 g.fillStyle='rgba(12,8,24,.34)';g.beginPath();g.roundRect(-bw/2+10,-bh/2+12,bw,bh,24);g.fill();
 if(c.k==='diem'){
  g.fillStyle='#fffdf7';g.strokeStyle='#221a2e';g.lineWidth=6;g.beginPath();g.roundRect(-bw/2,-bh/2,bw,bh,20);g.fill();g.stroke();
  g.strokeStyle='#d6e4f0';g.lineWidth=2;for(let ly=-bh/2+64;ly<bh/2-18;ly+=28){g.beginPath();g.moveTo(-bw/2+20,ly);g.lineTo(bw/2-20,ly);g.stroke();}
  chuVien(g,c.tieu,0,-bh/2+44,32,'#26344a');
  const red=/^0/.test(c.chu);g.strokeStyle=red?'#e53935':'#1e8e3e';g.lineWidth=7;g.beginPath();g.ellipse(0,26,118,52,-.08,0,6.283);g.stroke();
  chuVien(g,c.chu,0,46,62,red?'#ff3b30':'#22c55e');
 }else if(c.k==='dt'){
  g.fillStyle='#181c28';g.strokeStyle='#4c5870';g.lineWidth=6;g.beginPath();g.roundRect(-bw/2,-bh/2,bw,bh,28);g.fill();g.stroke();
  g.fillStyle='#25d366';g.beginPath();g.roundRect(-bw/2+22,-bh/2+58,bw-44,bh-80,18);g.fill();
  chuVien(g,c.tieu,0,-bh/2+40,26,'#9be7ff');
  goiDong(g,c.chu,32,bw-76).slice(0,2).forEach((ln,i)=>chuVien(g,ln,0,-bh/2+108+i*42,32,'#ffffff'));
 }else if(c.k==='vi'){
  g.fillStyle=c.rong?'#5d4037':'#2b2118';g.strokeStyle='#1d130e';g.lineWidth=6;g.beginPath();g.roundRect(-bw/2,-bh/2,bw,bh,24);g.fill();g.stroke();
  g.fillStyle=c.rong?'#8d6e63':'#f4b400';g.beginPath();g.roundRect(-bw/2+24,-bh/2+70,bw-48,bh-94,16);g.fill();
  chuVien(g,c.tieu,0,-bh/2+48,32,'#ffe082');chuVien(g,c.chu,0,36,56,c.rong?'#ffd6d6':'#fff8dc');
 }else{
  g.fillStyle='#fff6d6';g.strokeStyle='#3a2812';g.lineWidth=6;g.beginPath();g.roundRect(-bw/2,-bh/2,bw,bh,20);g.fill();g.stroke();
  g.fillStyle='#e53935';g.beginPath();g.roundRect(-bw/2,-bh/2,bw,58,[20,20,0,0]);g.fill();
  chuVien(g,c.tieu,0,-bh/2+42,30,'#ffffff');
  goiDong(g,c.chu,32,bw-56).slice(0,3).forEach((ln,i)=>chuVien(g,ln,0,-bh/2+102+i*42,32,'#261c12'));
 }
 g.restore();}
// Group 9: soft contact shadows under blocky characters + footstep dust puffs when running/jumping
function veBongDatKB(g,cam,L,S,D,t){if(!L||!L.length)return;g.save();
 for(const n of L){if(!n.d||!n.d.vt||n.an)continue;const vt=n.d.vt,air=Math.max(0,vt[1]),q=pj(cam,[vt[0],.02,vt[2]]);
  if(!q||!isFinite(q[0])||q[2]<=0)continue;
  const sc=(n.d.sc||1)*q[2]*.34*Math.max(.45,1-air*.45),al=kep(.26*(1-air*.55),.06,.28);
  const gr=g.createRadialGradient(q[0],q[1],sc*.1,q[0],q[1],sc);
  gr.addColorStop(0,`rgba(18,12,30,${al})`);gr.addColorStop(.65,`rgba(18,12,30,${al*.45})`);gr.addColorStop(1,'rgba(18,12,30,0)');
  g.fillStyle=gr;g.beginPath();g.ellipse(q[0],q[1],sc,sc*.32,0,0,6.283);g.fill();
  const run=n.p&&n.p.di&&n.p.di.some(d=>d.chay&&t>=d.t&&t<=d.t+d.d+.15);
  if(run||air>.12){for(let i=0;i<3;i++){const ph=(t*3.8+i*.33)%1,r=sc*(.18+.22*ph),dx=(i-1)*sc*.35,dy=-ph*sc*.45;
   g.fillStyle=`rgba(240,234,220,${(1-ph)*.48})`;g.beginPath();g.arc(q[0]+dx,q[1]+dy,r,0,6.283);g.fill();}}}
 g.restore();}
// Group 9 + 10: drifting blocky sky clouds, warm dusk/night street halos, and radial action speed-lines
function veLucKB(g,cam,s,L,t,S,D){g.save();g.setTransform(1,0,0,1,0,0);
 if(D&&D.ngoaiTroi&&S.b!=='dem'){
  const yMax=Math.min((cam.hor||900)*.48,340),col=S.b==='chieu'?'rgba(255,222,196,.42)':'rgba(255,255,255,.46)';
  g.fillStyle=col;
  for(let i=0;i<3;i++){const x=((t*(16+i*6)+i*420)%(W+360))-180,y=75+i*68;if(y>yMax)continue;
   const bw=160+i*28,bh=38+i*6;g.beginPath();g.roundRect(x,y,bw,bh,16);g.roundRect(x+bw*.2,y-bh*.55,bw*.55,bh*.8,14);g.fill();}
 }else if(D&&D.ngoaiTroi&&(S.b==='dem'||S.b==='chieu')){
  g.save();g.globalCompositeOperation='screen';
  for(const[lx,ly,lr]of[[W*.16,KH*.30,190],[W*.84,KH*.28,210]]){
   const gr=g.createRadialGradient(lx,ly,10,lx,ly,lr);gr.addColorStop(0,'rgba(255,214,130,.24)');gr.addColorStop(1,'rgba(255,190,90,0)');
   g.fillStyle=gr;g.beginPath();g.arc(lx,ly,lr,0,6.283);g.fill();}
  g.restore();
 }
 const fast=s.zoom||s.vb||s.dap||(L||[]).some(n=>n.p&&n.p.di&&n.p.di.some(d=>d.chay&&t>=d.t&&t<=d.t+d.d));
 if(fast&&s.k!=='ket'){
  const cx=W/2,cy=KH*.44;g.strokeStyle='rgba(255,255,255,.26)';g.lineCap='round';
  for(let i=0;i<18;i++){const a=(i/18)*6.283+Math.sin(t*18+i)*.05,r0=Math.min(W,KH)*.38,r1=Math.max(W,KH)*.75;
   g.lineWidth=3+(i%3)*2;g.beginPath();g.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);g.lineTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);g.stroke();}
 }
 g.restore();}
// Blocky weather overlays: wind+leaves (gio), angled rain (mua_troi), warm sunbeams (nang)
function veThoiTietKB(g,s,t){const L=(TL_.tt||[]).filter(w=>w.ci===s.ci&&t>=w.t0&&t<=w.t1);if(!L.length)return;
 const h0=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
 g.save();g.setTransform(1,0,0,1,0,0);
 for(const w of L){const a=kep(Math.min((t-w.t0)/.35,(w.t1-t)/.45),0,1);if(a<=.01)continue;
  if(w.k==='gio'){
   g.lineCap='round';
   for(let i=0;i<7;i++){const sp=520+h0(i*3)*340,ph=((t*sp+h0(i*7)*1400)%(W+480))-240,y=180+h0(i*11)*(H-520),len=170+h0(i*13)*190;
    g.strokeStyle=`rgba(255,255,255,${(.22+h0(i*5)*.16)*a})`;g.lineWidth=4+h0(i*17)*3;g.beginPath();g.moveTo(ph,y);g.quadraticCurveTo(ph+len*.5,y-22*Math.sin(t*3+i),ph+len,y+8*Math.cos(t*2.4+i));g.stroke();}
   const cols=['#55b848','#82c946','#b9d33a','#e09f3e'];
   for(let i=0;i<14;i++){const sp=300+h0(i*19)*260,x=((t*sp+h0(i*23)*1500)%(W+180))-90,y=((h0(i*29)*H+t*(55+h0(i*31)*65)+Math.sin(t*4+i)*36)%(H-220))+60,sz=14+h0(i*37)*12;
    g.save();g.translate(x,y);g.rotate(t*(3.2+h0(i*41)*3)+i);g.fillStyle=cols[i%cols.length];g.globalAlpha=.88*a;g.fillRect(-sz*.6,-sz*.35,sz*1.2,sz*.7);g.strokeStyle='rgba(20,45,15,.45)';g.lineWidth=2;g.strokeRect(-sz*.6,-sz*.35,sz*1.2,sz*.7);g.restore();}
  }else if(w.k==='mua_troi'){
   g.fillStyle=`rgba(24,44,78,${.17*a})`;g.fillRect(0,0,W,H);g.lineCap='square';
   for(let i=0;i<56;i++){const sp=1350+h0(i*7)*550,x0=h0(i*11)*(W+260)-80,y=((t*sp+h0(i*13)*H*1.4)%(H+140))-100,len=42+h0(i*17)*36,dx=-len*.22;
    g.strokeStyle=`rgba(214,236,255,${(.34+h0(i*19)*.26)*a})`;g.lineWidth=2.5+h0(i*23)*2;g.beginPath();g.moveTo(x0,y);g.lineTo(x0+dx,y+len);g.stroke();}
   for(let i=0;i<10;i++){const cyc=(t*2.6+h0(i*29)*4)%1,x=80+h0(i*31)*(W-160),y=H*.74+h0(i*37)*(H*.2),r=6+cyc*22;
    g.strokeStyle=`rgba(220,240,255,${(1-cyc)*.42*a})`;g.lineWidth=2.5;g.beginPath();g.ellipse(x,y,r,r*.35,0,0,6.283);g.stroke();}
  }else if(w.k==='nang'){
   g.save();g.globalCompositeOperation='screen';
   for(let i=0;i<4;i++){const x0=-120+i*240+Math.sin(t*.7+i)*26,bw=120+h0(i*5)*90;
    const gr=g.createLinearGradient(x0,0,x0+340,H*.78);gr.addColorStop(0,`rgba(255,238,175,${.22*a})`);gr.addColorStop(.65,`rgba(255,222,135,${.09*a})`);gr.addColorStop(1,'rgba(255,220,120,0)');
    g.fillStyle=gr;g.beginPath();g.moveTo(x0,0);g.lineTo(x0+bw,0);g.lineTo(x0+bw+380,H*.82);g.lineTo(x0+300,H*.82);g.closePath();g.fill();}
   for(let i=0;i<16;i++){const x=(h0(i*13)*W+Math.sin(t*.9+i)*24+W)%W,y=(h0(i*17)*H*.72+Math.cos(t*.7+i)*18+H)%H,sz=7+h0(i*19)*9;
    g.fillStyle=`rgba(255,244,196,${(.28+.24*Math.sin(t*2.6+i*1.7))*a})`;g.fillRect(x-sz/2,y-sz/2,sz,sz);}
   g.restore();
  }}
 g.restore();}
// ---- Thế giới khối: things that fly into faces, fall from the sky, get dropped, and props taken from the words ----
// tl.bay entries: {k:'bay'|'roi'|'de'|'mua'|'tuot', ci, t (impact / drop / rain start), id (VAT), sz (metres), ai (target), tu (from), sL (side, person-local), TF (flight time)}
const VB_W=w=>new RegExp('(?<![\\p{L}])(?:'+w+')(?![\\p{L}])','u');
// Fruit trees detected from script text -> [tree prop id, fruit prop id]
const CAY_TRAI=[['cây sầu riêng|gốc sầu riêng|vườn sầu riêng','cay_sau_rieng','sau_rieng'],['cây xoài|gốc xoài|vườn xoài','cay_xoai','xoai'],['cây dừa|gốc dừa|rặng dừa|vườn dừa','cay_dua','qua_dua'],['cây mít|gốc mít|vườn mít','cay_mit','qua_mit'],['cây cam|cây quýt|cây bưởi|gốc cam|gốc bưởi','cay_cam','qua_cam'],['cây táo|cây ổi|gốc táo|gốc ổi','cay_tao','qua_tao']].map(([w,cay,qua])=>({re:new RegExp('(?<![\\p{L}])(?:'+w+')(?![\\p{L}])','u'),cay,qua}));
const VBAY=[['cá voi','ca_voi',5],['cá mập','ca_map',1.5],['cá trê','ca_tre',.55],['cá lóc|cá quả','ca_loc',.6],['cá cơm|cá bé xíu|cá tí hon|cá nhỏ|cá con|cá bé|cá tép','ca_com',.16],['cá ươn','ca_uon',.4],['cá chép|cá rô|cá thu|cá','ca_to',.38],
 ['sầu riêng','sau_rieng',.46],['quả mít|trái mít|mít','qua_mit',.55],['dưa hấu','dua_hau',.45],['quả dừa|trái dừa|dừa tươi|dừa khô','qua_dua',.34],['quả xoài|trái xoài|xoài','xoai',.26],['quả cam|trái cam|quả bưởi|trái bưởi|quả quýt','qua_cam',.24],['quả táo|trái táo|quả ổi|trái ổi','qua_tao',.22],
 ['dép|chiếc giày|giày','dep_bay',.28],['chảo','chao_bay',.5],['gối','goi_bay',.55],['quả bóng|trái bóng|bóng(?! đèn| tối| dáng| người| râm| đêm)','bong_da',.3],['nồi','noi_',.42]].map(([w,id,sz])=>({re:new RegExp('(?<![\\p{L}])(?:'+w+')(?![\\p{L}])','gu'),id,sz}));
const VB_HIT=/(?<![\p{L}])(tát|bốp|trúng|đập vào|đập trúng|va vào|đâm sầm vào|đè bẹp|đè lên|rơi trúng|vào mặt|vào đầu|vào lưng|vào người)(?![\p{L}])/gu,VB_NEM=/(?<![\p{L}])(ném|quăng|phi|chọi|liệng|vứt|tung)(?![\p{L}])/u;
const LOAI_=/(?<![\p{L}])(con|cái|chiếc|quả|trái|tảng|cục|hòn|bao|thùng|bó|cây|cuốn|quyển|đôi|tấm)\s+([\p{L}]+(?:\s+[\p{L}]+){0,3})/gu,DUNG_=/^(bay|lao|rơi|vọt|phi|văng|từ|to|khổng|bé|nhỏ|xíu|trên|ở|đang|cũng|lại|trúng|đập|vào|xuống|tới|đến|qua|bật|nhảy|đâm|va|tát|đè|rớt|liền|bỗng|thế|nữa|ấy|đó|này|kia|bốp|thẳng|vèo|vút|ngay|rồi|cả|và|với)$/,KHONG_BAY=/^(nào|gì|bé|trai|gái|người|út|số|lúc|hồi|đường|giây|phút|ngày|đêm|tháng|năm|lần|mắt|tay|chân|đầu|mặt|miệng|tát|đấm|cú)$/;
function doBay(w){let r=null;for(const m of w.matchAll(LOAI_)){const ws=[];for(const x of m[2].split(/\s+/)){if(DUNG_.test(x))break;ws.push(x);}if(!ws.length||KHONG_BAY.test(ws[0]))continue;const ten=m[1]+' '+ws.join(' '),j=m.index+m[0].length-m[2].length+ws.join(' ').length;let id=null;for(let q=ws.length;q>0&&!id;q--)id=timDo(m[1]+' '+ws.slice(0,q).join(' '));r={id,ten,j,n:ten.length,sz:id?({mot:.32,hai:.5,xach:.45,dai:.9,dat:.9}[VAT[id].cam]||.4):0};}return r;}   /* the nearest "con/cái/quả … X" before the hit word */
function goiTen(t,n,P){const k=bo(n);if(coTu(t,k))return true;const w=k.split(/\s+/)[0];if(w===k||w.length<2)return false;return coTu(t,w)&&Object.keys(P).filter(m=>P[m].cho&&bo(m).split(/\s+/)[0]===w).length===1;}   /* a short call: "bác" for Bác Hai, "cô" for Cô Út */
function insT(A,x,k){let i=A.length;const tv=q=>k?q[k]:q[0];while(i>0&&tv(A[i-1])>tv(x))i--;A.splice(i,0,x);return x;}
function matLuc(p,t){let e='n';for(const[a,x]of p.mat){if(a>t)break;e=x;}return e;}
// Export catalog of valid prop IDs for AI prop-labeling (excludes internal/structural meshes)
function dsDaoCuAI(){const skip=/(_vo$|^tau_|^tien_cay$|^tuong_gach$|^cua_pha$|^kinh_pha$|^ban_pha$|^cay_)/;
 return Object.entries(VAT).filter(([id,v])=>v&&!v.tu&&!skip.test(id)).map(([id,v])=>({id,ten:v.ten,cam:v.cam}));}
function vatBayKB(tl,x,v,d,ci,P,cu,am,ai,at,lo0){if(!tl.bay)tl.bay=[];
 // person names never count as things ("Cô bán cá" is not a fish)
 let lo=lo0;for(const n of Object.keys(P)){const k=bo(n);if(k.length<2)continue;let i=lo.indexOf(k);while(i>=0){lo=lo.slice(0,i)+' '.repeat(k.length)+lo.slice(i+k.length);i=lo.indexOf(k,i+1);}}
 const rd=k=>{const z=Math.sin((tl.bay.length+1)*71.3+k*19.7+ci*5.1+v*3.3)*43758.5;return z-Math.floor(z);},cau=i=>{const a=Math.max(lo.lastIndexOf('.',i-1),lo.lastIndexOf('!',i-1),lo.lastIndexOf('?',i-1))+1;let b=lo.slice(i).search(/[.!?]/);b=b<0?lo.length:i+b;return[a,b];};
 const moi=tl._ci!==ci;if(moi){tl._ci=ci;tl._t0=v;for(const[n,p]of Object.entries(P))if(p.cho&&/bán cá/.test(bo(n))&&!p.vat.some(q=>q[1]))insT(p.vat,[v,'me_ca',0,1]);}   /* a fish seller carries her tray of fish */
 const sP=ai&&P[ai]&&P[ai].cho?ai:null;
 // 0. Apply AI prop labels for this line when present (overrides keyword matching for held/flying props on this line)
 const nAI=KB_&&KB_.nhan&&x.i!==undefined?KB_.nhan[x.i]:null;
 const matchCast=name=>{if(!name)return null;const k=bo(String(name));return Object.keys(P).find(n=>P[n].cho&&(bo(n)===k||goiTen(k,n,P)))||null;};
 let aiBay=false,aiCam=false;
 if(nAI){
  for(const c of nAI.cam||[]){const o=matchCast(c.ai);if(o&&VAT[c.id]){aiCam=true;if(!P[o].vat.some(q=>q[1]===c.id&&q[0]<=v+.15))insT(P[o].vat,[v+.05,c.id]);}}
  // Apply AI-directed acting (pose, expression, gaze direction) when script has no explicit override
  for(const d_ of nAI.dien||[]){const o=matchCast(d_.ai);if(!o||!P[o])continue;
   const hasExplicit=(x.k==='noi'&&x.ai===o&&x.cu&&x.cu.length&&!x.cu.every(k=>k==='nói'))||(x.nguoi||[]).some(q=>q.ten===o&&q.cu&&q.cu.length);   /* "Bé Na (ngủ gật)" on a narration line beats an AI label */
   const g={};if(d_.cu&&CUCHI[d_.cu]&&!hasExplicit)g.cu=[d_.cu];if(d_.e)g.e=d_.e;
   if(g.cu||g.e){cu(o,v-.04,g);if(g.cu&&!['ngồi','ngủ gật','quỳ','khoanh tay','gọi điện','xem điện thoại','bê bát','làm việc'].includes(g.cu[0]))P[o].ev.push({t:v+d+.15,cu:[]});}
   if(d_.nhin){const tg=matchCast(d_.nhin);if(tg&&tg!==o&&P[o].cho&&P[tg].cho){const dx=P[tg].cho.x-P[o].cho.x;if(Math.abs(dx)>.15)P[o].huong=(dx>0?-1:1)*.26;}}}
  if(nAI.goc){const ls=tl.shots[tl.shots.length-1];if(ls&&ls.ci===ci&&!ls.mayTu&&['rong','trung','can','nhom'].includes(ls.k)){ls.k=nAI.goc;ls.aiGoc=nAI.goc;}}
  for(const b of nAI.bay||[]){const tg=matchCast(b.ai)||sP;if(!tg||!VAT[b.id])continue;aiBay=true;
   const defSz=(VBAY.find(q=>q.id===b.id)||{}).sz||({mot:.32,hai:.48,xach:.45,dai:.85,dat:.9}[VAT[b.id].cam]||.4);
   const sz=kep(Number(b.sz)||defSz,.12,6),k=['bay','roi','de'].includes(b.k)?b.k:(sz>=3?'de':'bay'),so=Math.max(1,Math.min(4,Math.round(Number(b.so)||1)));
   const nem=b.nem?matchCast(b.nem):null,sL=nem&&P[nem].cho&&P[tg].cho&&Math.abs(P[nem].cho.x-P[tg].cho.x)>.05?Math.sign(P[tg].cho.x-P[nem].cho.x):(rd(1)<.5?-1:1);
   const tu=nem?'nem':(['cuaso','duoi','ben'].includes(b.tu)?b.tu:'ben'),TF=k==='de'?.75:sz<.3?.42:sz<1?.5:.58,t=v+Math.max(.18,Math.min(d-.15,d*.55));
   tl.bay.push({k,ci,t,id:b.id,sz,ai:tg,tu,sL,TF,nem,so,aiLabel:1});const p=P[tg];
   if(nem){const q=P[nem];insT(q.ev,{t:t-TF-.3,cu:['ném']},'t');insT(q.ev,{t:t-TF+.8,cu:[]},'t');}
   am(t-TF,'vut',.8);if(tu==='cuaso')am(t-TF+.04,'kinh_vo',.6);
   if(k==='de'){am(t,'gach_do',.95);am(t+.02,'dam',1);insT(p.ev,{t:t-.02,cu:['ngã']},'t');insT(p.ev,{t:t+1.9,cu:[]},'t');const pe=matLuc(p,t+2.2);insT(p.mat,[t,'dau2']);insT(p.mat,[t+1.0,'chong']);insT(p.mat,[t+2.2,pe]);tl.dam.push({t,a:.22});}
   else{insT(p.ev,{t:t-.03,cu:[sL>0?'bị tát':'bị tát trái']},'t');insT(p.ev,{t:t+.9,cu:[]},'t');const pe=matLuc(p,t+1.1);insT(p.mat,[t,sL>0?'dau2':'dau']);insT(p.mat,[t+1.1,pe]);}
   tl.dam.sort((a,b)=>a.t-b.t);}
 }
 // 1. a thing flies (or falls) into someone's face (keyword fallback when AI did not label flying props)
 let last=-99;if(!aiBay)for(const m of lo.matchAll(VB_HIT)){const i=m.index;if(i-last<16)continue;const[a,b]=cau(i),win=lo.slice(Math.max(a,i-80),i);let best=null;for(const o of VBAY)for(const q of win.matchAll(o.re)){const j=q.index+q[0].length;if(!best||j>best.j||(j===best.j&&q[0].length>best.n))best={...o,j,n:q[0].length};}
  if(!best){const r=doBay(win);if(r&&r.id)best={id:r.id,sz:r.sz,j:r.j,n:r.n};}   /* anything in the catalog (or drawn for this script) can fly */
  if(!best)continue;if(/^vào /.test(m[0])&&!VB_NEM.test(lo.slice(a,i)))continue;   /* "bay vào mặt" on its own is a threat, "ném … vào mặt" is a hit */
  if(/(?<![\p{L}])(chưa|không|chẳng|chả|đừng|chưa hề|không hề)(?![\p{L}])/u.test(lo.slice(Math.max(a,best.j-best.n-24),i)))continue;   /* negated: nothing flies */
  last=i;const S=lo.slice(a,b);let tg=sP;const sau=lo0.slice(i,b);for(const n of Object.keys(P))if(P[n].cho&&goiTen(bo(sau),n,P))tg=n;if(!tg)continue;
  const roi=/rơi|từ trên trời|từ trên cao|rớt/.test(S),k=roi?(best.sz>=3?'de':'roi'):'bay',tu=/cửa sổ/.test(S)?'cuaso':/vọt lên|nhảy lên|bật dậy|bật lên|từ dưới|nhảy khỏi|trên mẹt|dưới sông|dưới nước/.test(S)?'duoi':'ben',t=at(i),sL=rd(1)<.5?-1:1,TF=k==='de'?.75:best.sz<.3?.42:best.sz<1?.5:.58;
  let nem=null;{const mv=lo0.slice(a,i).match(VB_NEM);if(mv){const pre=bo(lo0.slice(a,a+mv.index));let bi=-1;for(const n of Object.keys(P)){if(!P[n].cho||n===tg)continue;const k=bo(n);for(const q of [k,k.split(/\s+/)[0]]){if(q.length<2||!goiTen(q,n,P))continue;const j=pre.lastIndexOf(q);if(j>bi&&coTu(pre.slice(Math.max(0,j-1),j+q.length+1),q)){bi=j;nem=n;}}}}}
  const sL2=nem&&P[nem].cho&&P[tg].cho&&Math.abs(P[nem].cho.x-P[tg].cho.x)>.05?Math.sign(P[tg].cho.x-P[nem].cho.x):sL;   /* it comes from the thrower's side */
  const soM=k==='roi'?win.match(/(?:\b(\d+)|(?<![\p{L}])(hai|ba|bốn|năm))(?:\s+(?:quả|trái|cái|con))/u):null,so=soM?Math.min(4,soM[1]?+soM[1]:SOK_[soM[2]]||1):1;
  const e={k,ci,t,id:best.id,sz:best.sz,ai:tg,tu:nem?'nem':tu,sL:sL2,TF,nem,so};tl.bay.push(e);const p=P[tg];
  if(nem){const q=P[nem];insT(q.ev,{t:t-TF-.3,cu:['ném']},'t');insT(q.ev,{t:t-TF+.8,cu:[]},'t');}
  am(t-TF,'vut',.8);if(tu==='cuaso')am(t-TF+.04,'kinh_vo',.6);
  if(k==='de'){am(t,'gach_do',.95);am(t+.02,'dam',1);insT(p.ev,{t:t-.02,cu:['ngã']},'t');insT(p.ev,{t:t+1.9,cu:[]},'t');const pe=matLuc(p,t+2.2);insT(p.mat,[t,'dau2']);insT(p.mat,[t+1.0,'chong']);insT(p.mat,[t+2.2,pe]);tl.dam.push({t,a:.22});}
  else{insT(p.ev,{t:t-.03,cu:[sL2>0?'bị tát':'bị tát trái']},'t');insT(p.ev,{t:t+.9,cu:[]},'t');const pe=matLuc(p,t+1.1);insT(p.mat,[t,sL2>0?'dau2':'dau']);insT(p.mat,[t+1.1,pe]);}
  tl.dam.sort((a,b)=>a.t-b.t);}
 // 2. rain of things for the length of the line (fish, slippers, pillows, or falling fruit)
 {const m=lo.match(/mưa (cá|dép|gối)|(cá|dép|gối) rơi như mưa|rơi như mưa|mưa xuống những con cá|(?:quả|trái|sầu riêng|xoài|dừa|mít|cam|táo)[^.!?]{0,18}(?:rơi lộp bộp|rơi rào rào|rơi khắp|rơi đầy)/);if(m){const t0=at(m.index),S=lo.slice(...cau(m.index)),cQua=(KB_.canh[ci]||{}).qua;
  const id=coTu(S,'dép')?'dep_bay':coTu(S,'gối')?'goi_bay':coTu(S,'sầu riêng')?'sau_rieng':coTu(S,'xoài')?'xoai':coTu(S,'dừa')?'qua_dua':coTu(S,'mít')?'qua_mit':(coTu(S,'cam')||coTu(S,'bưởi'))?'qua_cam':(coTu(S,'táo')||coTu(S,'ổi'))?'qua_tao':/quả|trái/.test(m[0])&&cQua?cQua:'ca_com';
  tl.bay.push({k:'mua',ci,t:t0,t1:Math.max(t0+1.2,v+d+.3),id,id2:id==='ca_com'?'ca_to':id});
  for(let j=0;j<6;j++)am(t0+.15+j*.32,j%2?'tach':'buoc',.35);
  const ng=Object.values(P).filter(p=>p.cho&&!p.phu),zc=ng.length?ng.reduce((a,p)=>a+p.cho.z,0)/ng.length:0;if(id==='ca_com'||/sau_rieng|xoai|qua_/.test(id))for(let j=0;j<8;j++){let gx=(rd(10+j)*2-1)*2.1,gz=zc-(.35+rd(20+j)*1.2);for(let tr_=0;tr_<12&&ng.some(p=>Math.hypot(gx-p.cho.x,gz-p.cho.z)<.88);tr_++){gx=(rd(50+j*13+tr_)*2-1)*2.6;gz=zc-(.45+rd(80+j*13+tr_)*1.3);}if(ng.some(p=>Math.hypot(gx-p.cho.x,gz-p.cho.z)<.88))gx=gx<0?-2.35:2.35;tl.dan.push({ci,id:id==='ca_com'?'ca':id,t:t0+.3+j*(Math.max(.8,v+d-t0)/8),x:gx,z:gz,se:rd(30+j),f:rd(40+j)<.5?-1:1,puf:0});}}}
 // 3. eyes shut for the line (or nodding off to sleep)
 {const m=lo.match(/nhắm (nghiền |tịt |chặt )?mắt|ngủ gật|gục ngủ/);if(m&&sP){const p=P[sP],pe=matLuc(p,v+d+.05);insT(p.mat,[at(m.index),'nham']);insT(p.mat,[v+d+.05,pe]);}}
 // 4. props from the words: "X trên tay Y", "đánh rơi X", "cầm đèn", fish on a tray
 {const m=lo0.match(/([\p{L} ]{2,40}?)\s+trên tay\s+([\p{L} ]{1,20})/u);if(m){let o=null;for(const n of Object.keys(P))if(P[n].cho&&goiTen(' '+bo(m[2])+' ',n,P))o=n;const w=m[1].trim().split(/\s+/),id=(()=>{for(let q=Math.min(3,w.length);q>0;q--){const r=timDo(w.slice(-q).join(' '),1,1);if(r)return r;}return null;})();if(o&&id){insT(P[o].vat,[Math.min(v,tl._t0??v)+.05,id,0,1]);(tl.lo=tl.lo||[]).push({ci,ai:o,id,t0:v+.15,t1:v+d,sL:rd(7)<.5?-1:1});}}}   /* it was in their hand all scene: the words only point at it */
 {const m=lo.match(/(đánh rơi|làm rơi|đánh đổ|làm đổ|buông rơi|đánh tuột)\s+(cả\s+|luôn\s+)?(cái\s+|chiếc\s+)?([\p{L} ]{2,20})/u);if(m&&sP){const w=m[4].trim().split(/\s+/);let id=null;for(let q=Math.min(3,w.length);q>0&&!id;q--)id=timDo(w.slice(0,q).join(' '),1,1);if(id&&VAT[id]&&VAT[id].cam!=='dat'){const p=P[sP],td=at(m.index)+.12,tc=Math.max(tl._t0??v,v-1.5);
   if(!p.vat.some(q=>q[0]<=td&&q[1]===id))insT(p.vat,[tc,id,0,1]);p.vat=p.vat.filter(q=>!(q[0]>tc&&q[0]<td));insT(p.vat,[td,null]);
   tl.bay.push({k:'tuot',ci,t:td,id,ai:sP,x:p.cho.x+(rd(3)<.5?-.28:.28),z:p.cho.z-.3,sz:.42});am(td+.42,'te_nga',.7);am(td+.44,'tach',.85);am(td+.6,'ting',.5);}}}
 /* "cầm đèn ra bến" in a narration line: the person it names holds it from here to the end of the scene */
 {if(x.k!=='noi'&&!aiCam){const id=doanDo(lo0);let o=null;if(id){const mv=[...lo0.matchAll(CAU_CAM)][0],iv=mv?mv.index+1:lo0.length;let bi=-1;for(const n of Object.keys(P)){if(!P[n].cho)continue;const re=new RegExp('(?<![\\p{L}])'+bo(n).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\p{L}])','gu');for(const q of lo0.matchAll(re))if(q.index<iv&&q.index>bi){bi=q.index;o=n;}}}o=o||sP;if(id&&o&&VAT[id]&&!P[o].vat.some(q=>q[1]===id&&q[0]<=v+.1))insT(P[o].vat,[v+.1,id]);}}
 {if(/(?<![\p{L}])mẹt(?![\p{L}])/u.test(lo0)&&sP&&!P[sP].vat.some(q=>q[1]==='me_ca'))insT(P[sP].vat,[tl._t0??v,'me_ca',0,1]);}
 tauKB(tl,x,v,d,ci,P,at,lo0,lo,sP,am);}
// ---- a sailboat comes in from the horizon ("một cánh buồm xuất hiện", "thuyền cập bến", "thuyền về"); "X đứng trên thuyền vẫy tay"
// puts X on its deck. tl.tau entries: {ci, t0 (it shows up), t1 (moored), x0,z0 -> x1,z1, fl (sprite mirrored: bow to the right), v0,v1 (the line)}
const TAU_RE=/(cánh buồm|con thuyền|chiếc thuyền|thuyền buồm|thuyền|con tàu|chiếc ghe|ghe)[^.!?]{0,30}?(xuất hiện|hiện ra|cập bến|cập bờ|vào bờ|về bến|trở về|đang về|về rồi|về|tới|đến)|(xuất hiện|hiện ra|thấp thoáng)[^.!?]{0,30}?(cánh buồm|con thuyền|chiếc thuyền|thuyền buồm|thuyền|ghe)/u,TAU_LEN=/(đứng|ngồi|nhảy|vẫy tay)\s+(ở\s+)?trên\s+(con\s+|chiếc\s+)?(thuyền|tàu|ghe|mũi thuyền)/u;
function tauKB(tl,x,v,d,ci,P,at,lo0,lo,sP,am){const c=KB_.canh[ci];if(!c||!KHO[c.id]||!KHO[c.id].ngoaiTroi)return;const T=tl.tau=tl.tau||[];let e=T.find(q=>q.ci===ci);
 const m=lo.match(TAU_RE);if(m&&!e&&!/(không|chẳng|chưa)(?![\p{L}])/u.test(m[0])&&!/(không|chẳng|chưa)\s+(có\s+)?(cánh buồm|thuyền|con thuyền|ghe)/u.test(lo)){const t0=Math.max(tl._t0??v,v-.05);e={ci,t0,t1:t0+8.5,x0:-12,z0:120,x1:-1.35,z1:8.7,fl:1,v0:v,v1:v+d,ti:at(m.index)};T.push(e);am(t0+.3,'ting',.45);}
 const r=lo.match(TAU_LEN);if(!r)return;if(!e){const t0=tl._t0??v;e={ci,t0,t1:t0,x0:-1.35,z0:8.7,x1:-1.35,z1:8.7,fl:1,v0:v,v1:v};T.push(e);}
 // the rider: whoever is named before "đứng trên thuyền", else who the line is about
 const pre=bo(lo0.slice(0,r.index));const H=[];for(const n of Object.keys(P)){if(!P[n].cho||P[n].phu)continue;const k=bo(n);for(const q of[k,k.split(/\s+/)[0]]){if(q.length<2||!goiTen(q,n,P))continue;const j=pre.lastIndexOf(q);if(j>=0&&coTu(pre.slice(Math.max(0,j-1),j+q.length+1),q))H.push([j,j+q.length,n]);}}H.sort((a,b)=>b[0]-a[0]);
 /* "bố tôi" is my father: a tôi/mình right after another name is a possessive */let ai=H[0]?H[0][2]:null;if(H[0]&&/^(tôi|mình|tớ|em)$/.test(bo(H[0][2]))){const o=H.find(h=>h[2]!==H[0][2]&&h[1]+1>=H[0][0]-1&&h[1]<=H[0][0]);if(o)ai=o[2];}ai=ai||sP;if(!ai||!P[ai])return;
 const p=P[ai];p.tau=e;p.hien=p.hien.map(h=>[Math.max(h[0],e.t0),...h.slice(1)]).filter(h=>h[1]>h[0]);if(!p.hien.length)p.hien.push([e.t0,1e9]);p.huong=0;
 if(e.t1>v+1.5)e.t1=Math.max(e.t0+4.5,v+1.5);}   /* the boat is in when the line shows the rider */
// where the boat is at t: world anchor (waterline centre), bob, and the deck spot a rider stands on
function tauViTri(e,t){const u=e.t1>e.t0?kep((t-e.t0)/(e.t1-e.t0)):1,k=u*u*(3-2*u),x=e.x0+(e.x1-e.x0)*k,z=e.z0+(e.z1-e.z0)*k,y=-.06+.035*Math.sin(t*1.9)+.015*Math.sin(t*3.3),sp=u<1?(1-u):0,c=Math.cos(.45);
 return{x,y,z,sp,rx:x+(e.fl?1:-1)*.5*c,ry:y+.31,rz:z-.22};}
// the two sprites of the boat, merged into the depth order of the people (sail behind a rider, hull in front)
const SPRT_={};function sprTau(id){return SPRT_[id]||(SPRT_[id]=anhVat(id,640));}
function xenTau(s,t,S){const e=(TL_.tau||[]).find(q=>q.ci===s.ci);if(!e||t<e.t0-.05)return null;const B=tauViTri(e,t),S_=4.32,cy=1.225,dem=S&&(S.b==='dem'||S.toi);
 const ve=(id,g,cam)=>{const q=pj(cam,[B.x,B.y+cy,B.z]);if(!q||!isFinite(q[0])||q[2]<=0)return;const px=S_*q[2];if(px<3||px>6000)return;g.save();if(dem)g.filter='brightness(.55) saturate(.8)';g.translate(q[0],q[1]);if(e.fl)g.scale(-1,1);g.rotate(.02*Math.sin(t*1.7));g.drawImage(sprTau(id),-px/2,-px/2,px,px);g.restore();};
 const bot=(g,cam)=>{const q=pj(cam,[B.x,-.05,B.z]);if(!q||!isFinite(q[0])||q[2]<=0)return;const w=2.2*q[2];g.save();g.globalAlpha=.55+.3*B.sp;g.fillStyle='#ffffff';for(let j=0;j<5;j++){const a=(t*1.3+j/5)%1,r=w*(.55+.7*a);g.globalAlpha=(.5+.3*B.sp)*(1-a);g.fillRect(q[0]-r/2,q[1]-Math.max(2,.04*q[2])*(1+j%2),r,Math.max(2,.05*q[2]));}
  if(B.sp>.02){g.globalAlpha=.7*B.sp;for(let j=0;j<6;j++){const k=(j+1)/6,dx=(e.fl?-1:1)*w*.9*k;g.fillRect(q[0]+dx-w*.15,q[1]-2+j*.6,w*.3*(1-k*.5),Math.max(2,.04*q[2]));}}g.restore();};
 return[{xz:B.z+.45,ve:(g,cam)=>ve('tau_buom',g,cam)},{xz:B.z-.55,ve:(g,cam)=>{bot(g,cam);ve('tau_than',g,cam);}}];}
// crowd extras that would stand right in front of the lens or between it and the person the shot is on are left out of that frame
function phuKhuat(L,s,cam){if(!L.some(n=>n.p.phu))return L;const X=s.k==='rong'?null:L.find(n=>!n.p.phu&&(s.ai||[]).includes(n.p.ten)&&n.d.J);
 return L.filter(n=>{if(!n.p.phu)return true;const v=n.d.vt,dz=v[2]-cam.z;if(dz<1.3)return false;if(!X)return true;const T=X.d.vt,Dz=T[2]-cam.z;if(Dz<=.5||dz>Dz-.3)return true;const xl=cam.x+(T[0]-cam.x)*dz/Dz;return Math.abs(v[0]-xl)>.6;});}
// the first cut of a line naming a seated class is a wide shot with no framing tricks, so the class's reaction is seen
function shotLopKB(tl){let q=null;for(const s of tl.shots){if(s.lop&&!(q&&q.lop&&q.ci===s.ci)&&!s.tau&&!s.vb&&!s.lv&&!s.va){s.k='rong';s.ai=[];delete s.may;s.goc=null;}q=s;}}
// the arrival gets its own wide shot over the line that tells it (at least 1.6 s, never over an impact or a prop shot)
function shotTauKB(tl){const K=new Set(['rong','trung','can','nhom']);for(const e of tl.tau||[]){const c0=tl.canh[e.ci],R=c0?Object.values(c0.P).filter(p=>p.tau===e).map(p=>p.ten):[];
  /* a shot on someone standing on the boat films them from the water: no over-the-shoulder from the shore, no tilted or pushed framings */
  for(const s of tl.shots)if(s.ci===e.ci&&s.t1>e.t0&&(s.ai||[]).some(a=>R.includes(a))){delete s.may;s.goc=null;if(s.t0<e.t1-.15&&!s.vb&&!s.lv&&!s.va){s.tau=e;s.tauG=1;}}   /* while the boat is still coming in, the camera follows the rider */
  if(e.v1-e.v0<.5)continue;const c=tl.canh[e.ci];if(!c)continue;let b=Math.min(e.v1+.1,c.t1),a=Math.max(e.v0,Math.min(e.ti-1.2,b-1.6),c.t0??0);const S=tl.shots;
  const O=S.filter(s=>s.ci===e.ci&&s.t1>a+.001&&s.t0<b-.001);if(!O.length||O.some(s=>!K.has(s.k)||s.vb||s.lv||s.va))continue;const f=O[0],l=O[O.length-1];if(a-f.t0<.25)a=f.t0;if(l.t1-b<.25)b=l.t1;
  const v={...f,t0:a,t1:b,k:'rong',ai:[],tau:e,tauG:0,zoom:0,lia:0,goc:null,phan:0};delete v.mayTu;delete v.may;const N=[];if(a>f.t0+.001)N.push({...f,t1:a});N.push(v);if(b<l.t1-.001)N.push({...l,t0:b,lia:0,zoom:0});S.splice(S.indexOf(f),O.length,...N);}}
// the arrival shot: from the water's edge behind the cast, out to sea, following the boat in with a slow push
function camTau(e,t,S,G){const B=tauViTri(e,t),C=[.25,1.62,3.9];if(G){/* a long lens from the shore on the rider, kept on him as the boat comes in */const d=Math.hypot(B.rx-C[0],B.rz-C[2]),hw=NGANG?2.2:1.25;return{x:C[0],y:C[1],z:C[2],f:Math.min(5200,Math.max(900,(W/2)*d/hw)),hor:H*.5,yaw:Math.atan2(B.rx-C[0],B.rz-C[2]),pitch:0};}const u=kep((t-e.v0)/Math.max(1,e.v1-e.v0)),yaw=Math.atan2(B.x-C[0],B.z-C[2])*.75,f=(NGANG?1100:1380)*(1+.18*mem(u));return{x:C[0],y:C[1],z:C[2],f,hor:H*.56,yaw,pitch:0};}
// camera for a hit: a close three-quarter shot on the target's face (wide and low when a whale comes down)
function camBay(e,L,S,t){const n=L.find(n=>n.p.ten===e.ai&&n.d.J);if(!n)return null;const d=n.d,J=d.J[2],hd=raNgoai(d,[J[0],J[1]-.06,J[2]]),y0=Math.min(...L.map(n=>n.d.vt[1])),R0=S&&phongKB(S),de=e.k==='de';
 const a=-(e.sL||1)*.42,Fr=[-Math.sin(a),0,-Math.cos(a)];{const y=Math.atan2(Fr[0],Fr[2])-(e.sL||1)*.18;d.yaw=y;d.YAW=cv(qy(y));}/* the target turns to the camera */const hd2=raNgoai(d,[J[0],J[1]-.06,J[2]]);hd[0]=hd2[0];hd[1]=hd2[1];hd[2]=hd2[2];const f=de?700:NGANG?820:980,hw=de?2.3:Math.min(1.5,.6+.42*e.sz),D=hw*f/(W/2);
 const T=de?[d.vt[0],y0+1.5,d.vt[2]]:[hd[0],hd[1]-.08,hd[2]],C=[T[0]+Fr[0]*D,de?y0+1.05:hd[1]+.06,T[2]+Fr[2]*D];
 if(R0){C[2]=Math.max(C[2],R0.z0+.45);C[0]=kep(C[0],R0.xL+.4,R0.xR-.4);C[1]=kep(C[1],.4,(R0.yT<1e8?R0.yT:3)-.3);}else{C[1]=Math.max(C[1],.35);if(S&&S.khung)C[2]=Math.max(C[2],S.khung[0][2]+.3);}
 {const B=((S&&S.vat)||[]).filter(([a,b])=>b[1]-a[1]>.5);for(let j=0;j<4;j++){const bx=B.find(([a,b])=>C[0]>a[0]-.2&&C[0]<b[0]+.2&&C[2]>a[2]-.2&&C[2]<b[2]+.2&&C[1]<b[1]+.1);if(!bx)break;const[a,b]=bx,o=[[0,a[0]-.25],[0,b[0]+.25],[2,a[2]-.25],[2,b[2]+.25]].filter(([i,v])=>!R0||(i===0?v>R0.xL+.3&&v<R0.xR-.3:v>R0.z0+.3)).sort((m,q)=>Math.abs(C[m[0]]-m[1])-Math.abs(C[q[0]]-q[1]))[0];if(!o)break;C[o[0]]=o[1];}}
 const u=t-e.t,sh=u>0?Math.exp(-u*7)*(de?.06:.025):0,dv=[T[0]-C[0],T[1]-C[1],T[2]-C[2]];return{x:C[0]+sh*Math.sin(t*93),y:C[1]+sh*Math.cos(t*79),z:C[2],f,hor:H*.44,yaw:Math.atan2(dv[0],dv[2]),pitch:Math.atan2(dv[1],Math.hypot(dv[0],dv[2]))};}
// a prop pointed at ("chai rượu trên tay bố"): head and hand in one frame, a slow push in
function camVat(e,L,S,t){const n=L.find(n=>n.p.ten===e.ai&&n.d.J);if(!n)return null;const d=n.d,a=-(e.sL||1)*.3,Fr=[-Math.sin(a),0,-Math.cos(a)];{const y=Math.atan2(Fr[0],Fr[2])-(e.sL||1)*.25;d.yaw=y;d.YAW=cv(qy(y));}
 const hd=raNgoai(d,d.J[2]),hn=raNgoai(d,[d.J[8][0],d.J[8][1]-.15,d.J[8][2]]),T=[hd[0]*.45+hn[0]*.55,hd[1]*.45+hn[1]*.55,hd[2]*.45+hn[2]*.55],u=kep((t-e.t0)/Math.max(.6,e.t1-e.t0)),hw=Math.max(.55,Math.abs(hd[1]-hn[1])*.9+.25)*(1.12-.14*mem(u)),f=NGANG?820:900,D=hw*f/(W/2),R0=S&&phongKB(S);
 const C=[T[0]+Fr[0]*D,T[1]+.05,T[2]+Fr[2]*D];if(R0){C[2]=Math.max(C[2],R0.z0+.45);C[0]=kep(C[0],R0.xL+.4,R0.xR-.4);C[1]=kep(C[1],.4,(R0.yT<1e8?R0.yT:3)-.3);}else{C[1]=Math.max(C[1],.35);if(S&&S.khung)C[2]=Math.max(C[2],S.khung[0][2]+.3);}
 {const B=((S&&S.vat)||[]).filter(([a,b])=>b[1]-a[1]>.5);for(let j=0;j<4;j++){const bx=B.find(([a,b])=>C[0]>a[0]-.2&&C[0]<b[0]+.2&&C[2]>a[2]-.2&&C[2]<b[2]+.2&&C[1]<b[1]+.1);if(!bx)break;const[a,b]=bx,o=[[0,a[0]-.25],[0,b[0]+.25],[2,a[2]-.25],[2,b[2]+.25]].filter(([i,v])=>!R0||(i===0?v>R0.xL+.3&&v<R0.xR-.3:v>R0.z0+.3)).sort((m,q)=>Math.abs(C[m[0]]-m[1])-Math.abs(C[q[0]]-q[1]))[0];if(!o)break;C[o[0]]=o[1];}}
 const dv=[T[0]-C[0],T[1]-C[1],T[2]-C[2]];return{x:C[0],y:C[1],z:C[2],f,hor:H*.44,yaw:Math.atan2(dv[0],dv[2]),pitch:Math.atan2(dv[1],Math.hypot(dv[0],dv[2]))};}
// the impact shots: flight and hit stay on the target's face (wind-up and aftermath keep the director's shots)
function shotBayKB(tl){const K=new Set(['rong','trung','can','nhom']);for(const e of tl.lo||[]){const S=tl.shots,a=e.t0,b=e.t1;if(b-a<.6||(tl.bay||[]).some(h=>h.ci===e.ci&&/^(bay|roi|de)$/.test(h.k)&&h.t+.6>a&&h.t-h.TF-.12<b))continue;const O=S.filter(s=>s.ci===e.ci&&s.t1>a+.001&&s.t0<b-.001);if(!O.length||O.some(s=>!K.has(s.k)||s.vb||s.lv))continue;const f=O[0],l=O[O.length-1],A=a-f.t0<.25?f.t0:a,B=l.t1-b<.25?l.t1:b;const v={...f,t0:A,t1:B,k:'trung',ai:[e.ai],lv:e,zoom:0,lia:0,goc:null,phan:0};delete v.mayTu;delete v.va;delete v.vb;const N=[];if(A>f.t0+.001)N.push({...f,t1:A});N.push(v);if(B<l.t1-.001)N.push({...l,t0:B,lia:0,zoom:0});S.splice(S.indexOf(f),O.length,...N);}for(const e of tl.bay||[]){if(!/^(bay|roi|de)$/.test(e.k))continue;const c=tl.canh[e.ci];if(!c)continue;let a=Math.max(c.t0??0,e.t-e.TF-.12),b=Math.min(e.t+(e.k==='de'?1.2:.6),c.t1);const S=tl.shots;
  for(const s of S)if(s.ci===e.ci&&s.t1>a&&s.t0<b&&!K.has(s.k)){if(s.t0>=e.t)b=Math.min(b,s.t0);else if(s.t1<=e.t)a=Math.max(a,s.t1);else{a=b;break;}}if(b-a<.4)continue;
  const O=S.filter(s=>s.ci===e.ci&&s.t1>a+.001&&s.t0<b-.001);if(!O.length||O.some(s=>!K.has(s.k)||s.vb||s.lv))continue;const f=O[0],l=O[O.length-1];if(a-f.t0<.2)a=f.t0;if(l.t1-b<.2)b=l.t1;
  const v={...f,t0:a,t1:b,k:'can',ai:[e.ai],vb:e,zoom:0,lia:0,goc:null,phan:0,may:{k:'thang',ben:1}};delete v.mayTu;delete v.va;const N=[];if(a>f.t0+.001)N.push({...f,t1:a});N.push(v);if(b<l.t1-.001)N.push({...l,t0:b,lia:0,zoom:0});S.splice(S.indexOf(f),O.length,...N);}
 /* a throw: a beat on the thrower winding up, then the cut to the face as it leaves the hand */
 for(const e of tl.bay||[]){if(!e.nem||e.k!=='bay')continue;const S=tl.shots,iv=S.findIndex(s=>s.vb===e);if(iv<0)continue;const vb=S[iv],w1=Math.max(vb.t0,e.t-e.TF);let w0=Math.max(tl.canh[e.ci].t0??0,w1-.62);if(w1-w0<.35||vb.t1-w1<.5)continue;const O=S.filter(s=>s!==vb&&s.ci===e.ci&&s.t1>w0+.001&&s.t0<w1-.001);if(O.some(s=>!K.has(s.k)||s.vb||s.lv))continue;const fs=O[0]||vb,i0=S.indexOf(fs),N=[];if(fs.t0<w0&&w0-fs.t0<.3)w0=fs.t0;if(fs.t0<w0-.001)N.push({...fs,t1:w0});const th={...fs,t0:w0,t1:w1,k:'trung',ai:[e.nem],zoom:0,lia:0,goc:null,phan:0};delete th.vb;delete th.lv;delete th.va;delete th.mayTu;N.push(th,{...vb,t0:w1});S.splice(i0,iv-i0+1,...N);}
 /* a freeze frame right at a hit catches the thing just before it lands on the face */
 for(const s of tl.shots)if(s.k==='dung'&&s.ai&&s.ai[0])for(const e of tl.bay||[])if(/^(bay|roi|de)$/.test(e.k)&&e.ai===s.ai[0]&&s.tf>e.t-e.TF*.6&&s.tf<e.t+(e.k==='de'?1.3:.45))s.tf=e.t-.1;}
const SPRB_={};function sprBay(id){return SPRB_[id]||(SPRB_[id]=anhVat(id,512));}
// draws the things of tl.bay that belong to this shot (inside the shot's zoom transform, so pj() coordinates apply)
function veBay(g,cam,s,t,L,S,D){const E=(TL_.bay||[]).filter(e=>e.ci===s.ci),dem=S.b==='dem'||(D&&D.toi);
 const ve1=(id,x,y,px,an,fl,al=1,sx=1,sy=1)=>{if(px<4||px>4000)return;const c=sprBay(id);g.save();g.globalAlpha=al;g.translate(x,y);if(fl)g.scale(-1,1);g.rotate(an);g.scale(sx,sy);g.drawImage(c,-px/2,-px/2,px,px);g.restore();};
 const dau=n=>{const J=n.d.J[2];return raNgoai(n.d,[J[0],J[1]-.04,J[2]]);},y0=L.length?Math.min(...L.map(n=>n.d.vt[1])):0;
 // a lantern in the hand glows at night
 if(dem)for(const n of L)if(n.do==='den_long'&&n.d.J){const J=n.d.J[8],q=pj(cam,raNgoai(n.d,[J[0],J[1]-.27,J[2]]));if(!q||!isFinite(q[0])||q[2]<=0)continue;const r=.75*q[2];g.save();g.globalCompositeOperation='lighter';const G=g.createRadialGradient(q[0],q[1],0,q[0],q[1],r);G.addColorStop(0,'rgba(255,214,120,.55)');G.addColorStop(.35,'rgba(255,170,70,.22)');G.addColorStop(1,'rgba(255,140,40,0)');g.fillStyle=G;g.fillRect(q[0]-r,q[1]-r,2*r,2*r);g.restore();}
 for(const e of E){const u=t-e.t;
  if(e.k==='mua'){if(t<e.t||t>e.t1+1.2)continue;for(let j=0;j<38;j++){const R=sr(j*13+7),x=(R()*1.1-.05)*W,sp=1200+R()*900,per=(H+500)/sp,ph=R()*per,c0=Math.floor((t-e.t+ph)/per),st=e.t-ph+c0*per;if(st<e.t-.001||st>e.t1)continue;const y=(t-st)*sp-250,px=(110+R()*130)*(W/1080);ve1(R()<.55?e.id:e.id2,x+Math.sin(t*3+j)*30,y,px,-1.35+.35*Math.sin(t*6+j),R()<.5,.95);}continue;}
  if(e.k==='tuot'){if(u<0)continue;const gr=9.8,t1=Math.sqrt(2*.95/gr);let h,ro;if(u<t1){h=.95-gr*u*u/2;ro=u*1.2;}else{const w=u-t1;h=w<.22?.16*Math.sin(w/.22*Math.PI):w<.34?.04*Math.sin((w-.22)/.12*Math.PI):0;ro=kep(t1*1.2+w*4,0,1.45);}
   const q=pj(cam,[e.x,y0+h+.12,e.z]);if(!q||!isFinite(q[0])||q[2]<=0)continue;const px=1.35*e.sz*q[2];
   if(u>t1){const w=u-t1,pf=pj(cam,[e.x,y0+.005,e.z]);if(pf&&isFinite(pf[0])){g.save();g.globalAlpha=.85;g.fillStyle=/canh/.test(e.id)?'#d8743a':'#f4ead8';g.beginPath();g.ellipse(pf[0]+px*.15,pf[1],px*(.25+.55*kep(w/.5)),px*(.06+.12*kep(w/.5)),0,0,7);g.fill();g.restore();}
    if(w<.45){g.save();g.strokeStyle='#1d1a24';g.lineWidth=Math.max(2,px*.025);g.globalAlpha=1-w/.45;for(let j=0;j<6;j++){const an=-Math.PI*(.15+.7*j/5),r0=px*.45,r1=px*(.62+.25*w);g.beginPath();g.moveTo(q[0]+Math.cos(an)*r0,q[1]+Math.sin(an)*r0*.7);g.lineTo(q[0]+Math.cos(an)*r1,q[1]+Math.sin(an)*r1*.7);g.stroke();}g.restore();}}
   ve1(e.id,q[0],q[1],px,ro,0);continue;}
  const n=L.find(n=>n.p.ten===e.ai&&n.d.J);if(!n||u<-e.TF||u>1.6)continue;const hd=dau(n),pH=pj(cam,hd);if(!pH||!isFinite(pH[0])||pH[2]<=0)continue;
  const pA=pj(cam,raNgoai(n.d,[n.d.J[2][0]+e.sL*.5,n.d.J[2][1],n.d.J[2][2]])),sd=pA&&isFinite(pA[0])&&Math.abs(pA[0]-pH[0])>2?Math.sign(pA[0]-pH[0]):e.sL,hr=pH[2]*.2*(n.d.sc||1),px=Math.max(1.35*e.sz,.3)*pH[2],fish=/^ca_/.test(e.id);
  if(e.k==='de'){const pF=pj(cam,[n.d.vt[0],y0,n.d.vt[2]]);if(!pF||!isFinite(pF[0]))continue;const hpx=e.sz*.34*pF[2],pw=1.35*e.sz*pF[2],yl=pF[1]-hpx*.55;let x=pF[0],y,sx=1,sy=1,an=0;
   if(u<0){const k=(u+e.TF)/e.TF;y=-pw*.4+(yl+pw*.4)*k*k;x+=sd*60*(1-k);sy=1.08;}else if(u<.6){y=yl;const w=Math.exp(-u*7)*Math.cos(u*26);sx=1+.16*w;sy=1-.2*w;}else{const w=u-.6;y=yl-Math.sin(Math.min(w,.4)/.4*Math.PI)*hpx*.5+w*w*1400;x+=sd*w*1900;an=sd*w*2.6;}
   if(u<0){g.save();g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=Math.max(3,pw*.012);for(let j=0;j<7;j++){const xx=x+(j/6-.5)*pw*.7;g.beginPath();g.moveTo(xx,y-pw*.25);g.lineTo(xx,y-pw*.25-300*(j%2?.7:1));g.stroke();}g.restore();}
   if(u>=0&&u<.7){const a=1-u/.7;g.save();g.globalAlpha=a*.9;for(let j=0;j<10;j++){const sgn=j%2?1:-1,r=pw*(.3+.45*u/.7)+j*8;g.fillStyle='#f4f0e8';g.beginPath();g.arc(pF[0]+sgn*r*(.6+.1*(j>>1)),pF[1]-10-(j>>1)*6,pw*(.04+.02*(1-u)),0,7);g.fill();}g.restore();}
   ve1(e.id,x,y,pw,an,sd<0,1,sx,sy);if(u>=0&&u<.3){e._f=t;e._hit=[pF[0],yl];}continue;}
  // flight path (screen space, aimed at the face): a bezier from off-frame into the cheek on the side it comes from
  const hit=[pH[0]+sd*hr*.55,pH[1]+hr*.1],P0=e.tu==='duoi'?[pH[0]+sd*hr*1.6,pH[1]+hr*7]:e.k==='roi'?[pH[0]+sd*hr*.4,-px]:e.tu==='cuaso'?[sd>0?W+px*.6:-px*.6,pH[1]-H*.22]:[sd>0?W+px*.6:-px*.6,pH[1]-H*.05],Pc=e.k==='roi'?[hit[0]+sd*hr*.3,(P0[1]+hit[1])/2]:e.tu==='duoi'?[pH[0]+sd*hr*2.4,pH[1]-hr*1.2]:[(P0[0]+hit[0])/2,Math.min(P0[1],hit[1])-H*.12];
  if(e.nem&&e.k==='bay'){const m=L.find(m=>m.p.ten===e.nem&&m.d.J);if(m){const q=pj(cam,raNgoai(m.d,[m.d.J[8][0],m.d.J[8][1]-.1,m.d.J[8][2]]));if(q&&isFinite(q[0])&&q[2]>0&&q[0]>-px&&q[0]<W+px&&q[1]>0&&q[1]<H&&Math.sign(q[0]-pH[0])===sd){P0[0]=q[0];P0[1]=q[1];Pc[0]=(q[0]+hit[0])/2;Pc[1]=Math.min(q[1],hit[1])-H*.08;}}}   /* seen leaving the thrower's hand when they are in the frame */
  const bz=k=>{const m=1-k;return[m*m*P0[0]+2*m*k*Pc[0]+k*k*hit[0],m*m*P0[1]+2*m*k*Pc[1]+k*k*hit[1]];},ez=k=>.55*k+.45*k*k;
  if(u<0){const k=ez(1+u/e.TF),p=bz(k),p2=bz(Math.max(0,k-.04)),vx=p[0]-p2[0],vy=p[1]-p2[1],an=Math.atan2(vy,vx);
   if(e.tu==='cuaso'&&k<.3){g.save();g.fillStyle='rgba(200,235,255,.9)';g.strokeStyle='#5a8ab0';g.lineWidth=2;const R=sr(Math.round(e.t*97));for(let j=0;j<9;j++){const a=R()*6.28,r=k*500*(0.4+R()),x=P0[0]+Math.cos(a)*r*.6-sd*k*300,y=P0[1]+Math.sin(a)*r*.4+k*k*300,z=14+R()*22;g.beginPath();g.moveTo(x,y-z);g.lineTo(x+z*.7,y+z*.3);g.lineTo(x-z*.5,y+z*.6);g.closePath();g.fill();g.stroke();}g.restore();}
   // motion trail: a tapering white streak along the path, speed lines, two fading ghosts
   g.save();g.lineCap='round';for(let j=0;j<12;j++){const k0=Math.max(0,k-.32*(j+1)/12),k1=Math.max(0,k-.32*j/12),a=bz(k0),b=bz(k1);g.strokeStyle=`rgba(255,255,255,${.55*(1-j/12)})`;g.lineWidth=Math.max(2,px*.42*(1-j/12));g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();}
   const nx=-vy/(Math.hypot(vx,vy)||1),ny=vx/(Math.hypot(vx,vy)||1);g.strokeStyle='rgba(40,34,60,.55)';g.lineWidth=Math.max(2,px*.03);for(const o of[-.5,.5,.15]){const a=bz(Math.max(0,k-.38)),b=bz(Math.max(0,k-.1));g.beginPath();g.moveTo(a[0]+nx*px*o,a[1]+ny*px*o);g.lineTo(b[0]+nx*px*o,b[1]+ny*px*o);g.stroke();}g.restore();
   for(const[dk,al]of[[.09,.22],[.05,.38]]){const q=bz(Math.max(0,k-dk));fish?ve1(e.id,q[0],q[1],px,vx>=0?-an:an-Math.PI,vx>=0,al):ve1(e.id,q[0],q[1],px,(t-dk)*14,0,al);}
   fish?ve1(e.id,p[0],p[1],px,vx>=0?-an:an-Math.PI,vx>=0):ve1(e.id,p[0],p[1],px,t*14,0);
   // multiple falling fruits at once (e.g. "ba quả sầu riêng rơi xuống cùng lúc")
   if(e.k==='roi'&&(e.so||1)>1)for(let m=1;m<e.so;m++){const off=(m%2?1:-1)*Math.ceil(m/2)*px*.52,km=ez(kep(1+(u-m*.05)/e.TF)),qm=bz(km);ve1(e.id,qm[0]+off,qm[1]-m*px*.18,px*.92,(t+m*.7)*12,0);}continue;}
  // impact: squashed on the cheek for a beat, then it bounces off (small ones) or drops away (big ones)
  const p2=bz(.96),vx=hit[0]-p2[0],vy=hit[1]-p2[1],an=Math.atan2(vy,vx),fl=vx>=0,a0=fish?(fl?-an:an-Math.PI):0;if(u<.3){e._f=t;e._hit=hit;}
  if(u<.1){const w=u/.1;ve1(e.id,hit[0]-sd*px*.08*w,hit[1],px,a0,fl,1,1-.22*Math.sin(w*Math.PI),1+.18*Math.sin(w*Math.PI));
   if(e.k==='roi'&&(e.so||1)>1)for(let m=1;m<e.so;m++){const off=(m%2?1:-1)*Math.ceil(m/2)*px*.52;ve1(e.id,hit[0]+off,hit[1]-m*px*.14,px*.92,m*.6,0,1,1-.18*Math.sin(w*Math.PI),1+.14*Math.sin(w*Math.PI));}continue;}
  const w=u-.1,big=e.sz>=1,K=W/1080,x=hit[0]+sd*(big?220:720)*K*w,y=hit[1]-(big?250:950)*K*w+(big?2600:3300)*K*w*w,al=u>1.1?Math.max(0,1-(u-1.1)/.4):1;if(y>H+px||al<=0)continue;ve1(e.id,x,y,px,a0+sd*w*(big?3:15),fl,al);
  if(e.k==='roi'&&(e.so||1)>1)for(let m=1;m<e.so;m++){const ms=m%2?-sd:sd,xm=hit[0]+ms*(520+m*140)*K*w,ym=hit[1]-(760+m*120)*K*w+3100*K*w*w;if(ym<=H+px)ve1(e.id,xm,ym,px*.92,a0+ms*w*13+m,0,al);}}}
const SPRK_={};
function sprDan(id){if(SPRK_[id])return SPRK_[id];const c=anhVat(id,320),V=KN.V,v=V.luoi(id);let a=[1e9,1e9],b=[-1e9,-1e9];for(let i=0;i<v.length;i+=12)for(let j=0;j<2;j++){a[j]=Math.min(a[j],v[i+j]);b[j]=Math.max(b[j],v[i+j]);}const s=Math.max(b[0]-a[0],b[1]-a[1],.1)*1.35;return SPRK_[id]={c,s,hb:b[1]-a[1]};}
// đàn đồ vật đứng trên sàn: hiện ra kèm khói, nhảy lò cò, mổ, và đuổi theo người đang chạy
function veDan(g,cam,s,t,L){const tl=TL_,D=tl.dan.filter(o=>o.ci===s.ci&&t>=o.t-.15);if(!D.length)return;const y0=L.length?Math.min(...L.map(n=>n.d.vt[1])):0,ch=tl.su.find(e=>e.k==='chay'&&e.ci===s.ci&&t>=e.t0&&t<e.t1+1),R=ch&&L.find(n=>n.p.ten===ch.ten),kc=ch?mem((t-ch.t0)/.7):0;
 const A=D.map(o=>{let x=o.x,z=o.z;if(o.pet&&o.ai){const ow=L.find(n=>n.p&&n.p.ten===o.ai&&n.d&&n.d.vt);if(ow){x=ow.d.vt[0]+(o.f>=0?.58:-.58);z=ow.d.vt[2]+.14;}}else if(R){x+=(R.d.vt[0]+(o.se-.5)*1.8-o.x)*kc;z+=(R.d.vt[2]-.2-o.se*.9-o.z)*kc;}return{o,x,z};}).filter(q=>q.z-cam.z>1.1).sort((a,b)=>b.z-a.z);
 for(const{o,x,z}of A){const S=sprDan(o.id),k=(VAT[o.id].co||1)*1.6,a=t-o.t,p=pj(cam,[x,y0,z]),sz=S.s*k*p[2];if(sz<8||sz>1400)continue;
  if(o.puf&&a<.5){const e=kep((a+.15)/.65);g.save();g.globalAlpha=1-e*e;for(let j=0;j<6;j++){const an=j*1.047+o.se*3,r=sz*(.12+.32*e);g.beginPath();g.arc(p[0]+Math.cos(an)*r*.8,p[1]-sz*.3+Math.sin(an)*r*.45,sz*(.13+.07*(1-e)),0,7);g.fillStyle='rgba(248,246,255,.92)';g.fill();g.lineWidth=Math.max(1.5,sz*.012);g.strokeStyle='rgba(42,33,64,.55)';g.stroke();}g.restore();}
  if(a<0)continue;const pop=a<.22?1.25*Math.sin(Math.min(1,a/.22)*1.9):1,ph=(t*(R?3.4:1.7)+o.se*7)%1,hop=ph<.4?Math.sin(ph/.4*Math.PI)*(R?.22:.1):0,rot=!R&&ph>.6?Math.sin((ph-.6)*Math.PI*5)*.22:0,fl=R?(R.d.vt[0]>x?1:-1):(Math.floor(t*.4+o.se*5)%2?o.f:-o.f);
  g.save();g.globalAlpha=.22;g.fillStyle='#000';g.beginPath();g.ellipse(p[0],p[1],sz*.28*(1-hop),sz*.07,0,0,7);g.fill();g.restore();
  g.save();g.translate(p[0],p[1]-hop*sz);g.rotate(rot*fl);g.scale(fl*pop,pop);const off=S.hb/2/S.s*sz;g.drawImage(S.c,-sz/2,-sz/2-off,sz,sz);
  if(o.mu){let h=null;for(const q of o.mu){if(q[0]>t)break;h=q[1];}if(h){const H=sprDan(vatMuBay(h)),hs=sz*.62;g.drawImage(H.c,-hs/2,-2*off-hs*.36,hs,hs);}}   /* a pet wearing someone's hat */
  g.restore();}}
// chữ tượng thanh kiểu truyện tranh, bật to rồi tắt sau gần một giây
function veTuong(g,t,s,LY){if(s.k==='ket'||s.k==='phan'||s.k==='sieu')return;for(const e of TL_.su){if(e.k!=='tuong')continue;const a=t-e.t;if(a<0||a>.95)continue;if(KB_.khoi&&((e.ci!==undefined&&e.ci!==s.ci)||(e.t<s.t0-.02&&a>.45)))continue;/* a label never rides across a cut */
 const sc=a<.12?a/.12*1.25:a<.24?1.25-(a-.12)/.12*.25:1,al=a>.8?(.95-a)/.15:1,sd=e.i%2?1:-1,j=a<.3?(1-a/.3)*8:0,q=NGANG?104:112;g.font=`900 ${q}px T`;const w=g.measureText(e.s).width,r1=w*.58+22,r2=r1*.74,mx=Math.max(0,LY.rong/2-r1*1.25-24);
 g.save();g.globalAlpha=al;g.translate(W/2+sd*Math.min(LY.rong*.22,mx)+Math.sin(a*90)*j,(NGANG?260:440)+Math.cos(a*77)*j);g.rotate(-sd*.1);g.scale(sc,sc);g.font=`900 ${q}px T`;
 g.beginPath();for(let k=0;k<28;k++){const an=k/28*Math.PI*2,r=k%2?r2:r1;g.lineTo(Math.cos(an)*r,Math.sin(an)*r*.62);}g.closePath();g.fillStyle='#ffd84a';g.fill();g.lineWidth=10;g.strokeStyle='#0e0826';g.stroke();
 chuVien(g,e.s,0,4,q,'#ff3b2f');g.restore();}}

// ---- Thế giới khối: góc qua vai và đi sâu vào cảnh ----
const DI_SAU=/(đi|bước|chạy|lao|tiến|lẻn|mò|phi|lon ton)\s+(thẳng\s+|một mạch\s+|nhanh\s+|vội\s+)?(vào|vô|tới|đến|về phía|lại gần|sang|qua)(\s|$|,|\.)/;
function diSauKB(tl,x,v,het,y0,P,ai,am){const m=(x.hien||'').toLowerCase().match(DI_SAU);if(!m||!ai)return;if(/(^|\s)(con|cái|chiếc|quả|trái|hòn|cục|viên|đàn|bầy|đôi)\s/.test((x.hien||'').toLowerCase().slice(0,m.index).split(/[.!?]/).pop()))return;/* a thing or an animal dashes in (a fish through the window), not the person: no shot from behind them */const q=P[ai],chay=/chạy|lao|phi/.test(m[1]),z=q.cho.z,xx=q.cho.x;
 q.di.push({t:v,d:Math.max(1.2,het-v),x0:xx*.4,x1:xx,z0:z-1.8,z1:z,mai:1,chay,het});for(let k=0;k*(chay?.26:.42)<het-v;k++)am(v+k*(chay?.26:.42),'buoc',.55);
 for(const s of tl.shots)if(s.t0>=y0-.01&&s.ci===tl.shots[tl.shots.length-1].ci&&s.t0<het){s.goc='sau';s.ai=[ai];s.k='rong';s.zoom=0;}}
function gocKhoi(s,L){const X=L.find(n=>(s.ai||[]).includes(n.p.ten)&&n.d.J)||L.find(n=>n.d.J);if(!X)return null;const sc=(VAI[X.vai]||{}).sc||1,xv=X.d.vt;
 if(s.goc==='sau'){const cz=xv[2]-2.7,f=1500,Z=xv[2]-cz;return{x:xv[0]*.75+.3,y:1.5,z:cz,f,hor:(NGANG?800:780)+(1.45*sc-1.5)*f/Z};}
 const O=L.filter(n=>n!==X&&n.d.J&&!n.p.phu).sort((a,b)=>Math.abs(a.d.vt[0]-xv[0])-Math.abs(b.d.vt[0]-xv[0]));if(!O.length)return null;const Y=O[0],sd=Y.d.vt[0]>=xv[0]?1:-1;
 Y.d.vt=[xv[0]+sd*.62,Y.d.vt[1],xv[2]-1.35];const huong=(a,b)=>Math.atan2(-(b[0]-a[0]),-(b[2]-a[2])),xoay=(d,y)=>{d.yaw=y;d.YAW=cv(qy(y));};xoay(Y.d,Math.PI+huong(Y.d.vt,xv));xoay(X.d,Math.PI+kep(huong(xv,Y.d.vt),-.55,.55));
 for(const n of O.slice(1))n.d.vt=[n.d.vt[0],n.d.vt[1],n.d.vt[2]+.4];
 const cz=Y.d.vt[2]-1.05,f=1450,Z=xv[2]-cz;return{x:xv[0]*.55+Y.d.vt[0]*.45,y:1.42,z:cz,f,hor:(NGANG?820:740)+(1.48*sc-1.42)*f/Z};}

// ---- Thế giới khối, camera group 3: faces first ----
// DỪNG HÌNH: the frozen frame is re-shot as a close three-quarter shot on the named person's face
function dungS(s){if(!DUNG_AI||!KB_||!KB_.khoi||!['rong','trung','can','nhom'].includes(s.k)||(s.vb&&s.vb.k!=='de'&&s.vb.ai===DUNG_AI))return s;
 return{...s,ai:[DUNG_AI],k:'can',goc:null,zoom:0,lia:0,va:null,vb:null,lv:null,tau:null,tauG:0,may:{k:'thang',ben:1},dungCam:1};}
// the top title (KHUNG) shows in the hook only, then fades (blocky); other modes keep it all film long
const khungT=()=>Math.max(3.2,((TL_&&TL_.mo&&TL_.mo.t1)||0)+1.8);
function khungA(t){if(!KB_||!KB_.khoi)return 1;if(MO_IN)return 1;return kep((khungT()-t)/.35);}
// The face of the person the shot is about: they turn to the camera (never more than ~57° off their front when
// standing still), and nobody nearer the camera covers it: the camera slides sideways (and re-aims) until the
// nearer head clears the face; if the room stops it, that nearer person is left out of this frame.
function matLo(cam,s,L,S,t){const X=L.find(n=>!n.p.phu&&(s.ai||[]).includes(n.p.ten)&&n.d.J);if(!X)return cam;
 const walk=(X.p.di||[]).some(m=>t>=m.t&&t<m.t+m.d);if(!walk&&!X.p.tau&&isFinite(X.d.yaw)){const tc=Math.atan2(cam.x-X.d.vt[0],cam.z-X.d.vt[2]);let df=X.d.yaw-tc;df=Math.atan2(Math.sin(df),Math.cos(df));if(Math.abs(df)>1.0){const y=tc+Math.sign(df)*1.0;X.d.yaw=y;X.d.YAW=cv(qy(y));}}
 const R0=phongKB(S),hr=n=>.30*(n.d.sc||1)*((n.non||(VAI[n.vai]||{}).mu)?1.6:1),hc=n=>raNgoai(n.d,n.d.J[2]),O=L.filter(n=>n!==X&&n.d.J&&!n.p.phu);if(!O.length)return cam;
 const lo=c=>{const qx=pj(c,hc(X));if(!qx||!(qx[2]>0))return null;let w=null;for(const n of O){const q=pj(c,hc(n));if(!q||!(q[2]>qx[2]*1.02))continue;const lim=(hr(X)*qx[2]+hr(n)*q[2])*1.05,dx=q[0]-qx[0],dy=q[1]-qx[1];if(Math.abs(dy)>lim*1.25)continue;const need=lim-Math.abs(dx);if(need>0&&(!w||need>w.need))w={n,q,qx,dx,need};}return w;};
 let c=cam;for(let it=0;it<3;it++){const w=lo(c);if(!w)return c;const R=camR(c),r=R?R[0]:[1,0,0],dir=w.dx<0?1:w.dx>0?-1:(c.x>X.d.vt[0]?1:-1),d=Math.min(.9,w.need/Math.max(1,w.q[2]-w.qx[2])+.03);
  let nx=c.x+r[0]*d*dir,nz=c.z+r[2]*d*dir;if(R0){nx=kep(nx,R0.xL+.4,R0.xR-.4);nz=Math.max(nz,R0.z0+.45);}const mv=(nx-c.x)*r[0]+(nz-c.z)*r[2];if(Math.abs(mv)<.01)break;
  c={...c,x:nx,z:nz,yaw:(c.yaw||0)-Math.atan2(mv,c.f/w.qx[2]),pitch:c.pitch||0,lech:1};}
 const w=lo(c);if(w&&w.need>.35*hr(X)*w.qx[2])w.n.an=1;return c;}
// Head tops stay inside the frame after the punch-in zoom, and under the title while it shows: the camera's
// horizon is lowered just enough (a re-projection, so no empty band at the frame edge).
function dauTren(cam,s,L,t,cy,z,sn,EP){if(s.va||s.k==='rong'||!isFinite(cam.hor))return null;const X=L.find(n=>(s.ai||[]).includes(n.p.ten)&&n.d.J);if(!X)return null;
 const J=X.d.J[2],hat=X.non||(VAI[X.vai]||{}).mu,top=[J[0],J[1]+(hat?.66:.52),J[2]],k2=s.goc==='sat'?(EP?1.06+.06*sn:1.2+.12*sn):s.goc==='nghieng'?1.13:1,
  M=(NGANG?430:0)+(KB_.khung.length&&khungA(t)>0?(NGANG?170:300):(NGANG?40:70));
 let c=cam,y=cy;for(let i=0;i<3;i++){const q=pj(c,raNgoai(X.d,J)),qt=pj(c,raNgoai(X.d,top));if(!(q[2]>0)||!(qt[2]>0))return null;y=kep(q[1],H*.25,H*.55);const o=s.goc==='sat'?y-20:y,p1=y+(qt[1]-y)*z,p2=o+(p1-o)*k2;if(p2>=M-1)break;c={...c,hor:c.hor+(M-p2)/(z*k2)+2,lech:1};}
 return c===cam?null:{cam:c,cy:y};}
// a BỐP with no flying thing drawn (a fruit not in the catalog yet): still a close three-quarter shot on the face it lands on
function shotDapKB(tl){const K=new Set(['rong','trung','can','nhom']);for(const e of tl.su){if(e.k!=='tuong'||!/BỐP|BỘP|CỐP/.test(e.s||'')||(tl.bay||[]).some(b=>b.ci===e.ci&&/^(bay|roi|de)$/.test(b.k)&&Math.abs(b.t-e.t)<.6)||(tl.pha||[]).some(b=>Math.abs(b.t-e.t)<.6))continue;
  const S=tl.shots,h=S.find(s=>e.t<s.t1&&s.ci===e.ci),c=tl.canh[e.ci],ai=h&&(h.ai||[])[0];if(!ai||!c||!c.P[ai]||c.P[ai].phu)continue;let a=Math.max(c.t0??0,e.t-.4),b=Math.min(e.t+.55,c.t1);
  const O=S.filter(s=>s.ci===e.ci&&s.t1>a+.001&&s.t0<b-.001);if(!O.length||O.some(s=>!K.has(s.k)||s.vb||s.lv||s.va||s.tau||s.dap))continue;const f=O[0],l=O[O.length-1];if(a-f.t0<.2)a=f.t0;if(l.t1-b<.2)b=l.t1;
  const v={...f,t0:a,t1:b,k:'can',ai:[ai],dap:{ai,sL:e.i%2?1:-1,sz:.5,k:'bay',t:e.t},zoom:0,lia:0,goc:null,phan:0,may:{k:'thang',ben:1}};delete v.mayTu;const N=[];if(a>f.t0+.001)N.push({...f,t1:a});N.push(v);if(b<l.t1-.001)N.push({...l,t0:b,lia:0,zoom:0});S.splice(S.indexOf(f),O.length,...N);}}
// "cả làng chạy ra đón": the crowd running in gets its own wide shot (the boat-rider follow shots must not cover it)
function shotDongKB(tl){const K=new Set(['rong','trung','can','nhom']);tl.canh.forEach((c,ci)=>{const R=Object.values(c.P||{}).filter(p=>p.phu&&p.di&&p.di.length);if(!R.length)return;const v=Math.min(...R.map(p=>p.di[0].t)),S=tl.shots;let a=v-.05,b=Math.min(v+2.3,c.t1);
  const O=S.filter(s=>s.ci===ci&&s.t1>a+.001&&s.t0<b-.001);if(!O.length||O.some(s=>!K.has(s.k)||s.vb||s.lv||s.va))return;const f=O[0],l=O[O.length-1];if(a-f.t0<.25)a=f.t0;if(l.t1-b<.25)b=l.t1;
  const w={...f,t0:a,t1:b,k:'rong',ai:[],tau:null,tauG:0,zoom:0,lia:0,goc:null,phan:0,dong:1};delete w.mayTu;delete w.may;const N=[];if(a>f.t0+.001)N.push({...f,t1:a});N.push(w);if(b<l.t1-.001)N.push({...l,t0:b,lia:0,zoom:0});S.splice(S.indexOf(f),O.length,...N);});}

// biển chữ đứng trong cảnh: vẽ từng khung (lưới có chữ), che đúng sau người nhờ lớp sâu
function veBienKB(g,cam,c,L,S){const V=KN.V||(KN.V=new VeVat(KN.N)),ng=Object.values(c.P||{}).filter(p=>p.cho),zc=ng.length?Math.max(...ng.map(p=>p.cho.z)):0,y0=L.length?Math.min(...L.map(n=>n.d.vt[1])):0;
 c.bien.slice(0,2).forEach((id,i)=>{const x=i%2?1.0:-1.0,z=zc+.95,q=i%2?-.3:.3,cs=Math.cos(q),sn=Math.sin(q),R=p=>[p[0]*cs+p[2]*sn,p[1],-p[0]*sn+p[2]*cs],v=V.luoi(id),f=p=>{const r=R(p);return[x+r[0],y0+r[1],z+r[2]];};
  const o=V.ve(cam,v,f,R,{nguoi:KN.N.tN,phong:S&&S.P?S.P.tN:null,B:{},vien:4});if(o)g.drawImage(o,0,0);});}

// Align characters with scene props/trees for push, tree-kick, and dozing-under-tree poses
function dayKhoi(L,c,t){const D=KHO[c.id]||{},V=D.vt,cay=D.cay;if((!V||!V.length)&&!cay)return;for(const n of L){let e=null;for(const x of n.p.ev){if(x.t>t)break;if(x.cu.length||x.cat)e=x;}if(!e)continue;
 if(e.cu.includes('đẩy')&&V&&V.length){const xv=n.d.vt,q=V.filter(Boolean).sort((a,b)=>Math.abs(a[1]-xv[0])-Math.abs(b[1]-xv[0]))[0];if(!q)continue;const r=q[0]==='tang_da'?1.1:.75,k=(VAT[q[0]]||{}).co||1;n.d.vt=[q[1]-(q[1]>0?.12:-.12),xv[1],q[2]-r*k];n.d.yaw=q[1]>0?.25:-.25;n.d.YAW=cv(qy(n.d.yaw));}
 else if(cay&&e.cu.includes('đạp')){const[,tx,tz]=cay,sd=tx>0?1:-1;n.d.vt=[tx-sd*.62,n.d.vt[1],tz-.28];n.d.yaw=sd*.65;n.d.YAW=cv(qy(n.d.yaw));}
 else if(cay&&e.cu.includes('ngủ gật')){const[,tx,tz]=cay,sd=tx>0?1:-1;n.d.vt=[tx-sd*.52,n.d.vt[1],tz-.45];}}
}

// máy rung theo cú ngã, cú tiếp đất, cú cất cánh, cú đạp (Thế giới khối)
const RUNG_K={'té ngửa':[[.32,26]],'ngã':[[.3,20]],'đạp':[[.24,14]],'nhảy':[[.75,12],[1.5,12]],'lăn':[[.15,7],[.55,7],[.95,7],[1.35,9]],'bay':[[0,15]],'đẩy':[[.15,6]],'run':[[0,4],[.4,4],[.8,4],[1.2,4]]};
function rungKB(c,t,PH){let a=0;for(const e of PH||[]){const v=t-e.t;if(v>=0&&v<.6)a=Math.max(a,(e.k==='kinh'?18:28)*Math.exp(-v*9));}for(const p of Object.values(c.P||{}))for(const e of p.ev||[]){const u=t-e.t;if(u<0||u>2.5)continue;for(const k of e.cu||[]){const I=RUNG_K[k];if(I)for(const[ti,A]of I){const v=u-ti;if(v>=0&&v<.6)a=Math.max(a,A*Math.exp(-v*9));}}}return a;}

// Lip sync: split a spoken line into syllables (one Vietnamese word = one syllable), spread them over
// the line's time weighted by length, and give each one a mouth shape from its vowel.
// A wide open, O round, E wide flat; m/b/p onsets close the lips first.
const TN_DAU=/^(ngh|ng|nh|ch|tr|th|ph|kh|gh|gi|qu|[bcdđghklmnpqrstvx])/;
function hinhTieng(w){const b=w.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');const r=b.replace(/^(ngh|ng|nh|ch|tr|th|ph|kh|gh|gi|qu|[bcdghklmnpqrstvx])/,'');const v=(r.match(/[aeiouy]/)||['a'])[0];return{h:'ao'.includes(v)&&v==='a'?'A':'ou'.includes(v)?'O':'E',m:/^(m|b|p)/.test(b)&&!/^ph/.test(b)};}
function tiengNoi(n,t){if(!n[2])return null;if(!n.tt){const s=String(n[2]).toLowerCase(),W=[];for(const m of s.matchAll(/([\p{L}\p{N}]+)([^\p{L}\p{N}]*)/gu)){const p=m[2]||'',hi=hinhTieng(m[1]);W.push({w:.55+.07*m[1].length,...hi,n:/[!?]/.test(p)?1:0});if(/[,.;:!?…]/.test(p))W.push({w:/[.!?…]/.test(p)?.9:.55,lang:1});}
  for(let i=W.length-1,c=0;i>=0;i--){if(W[i].lang)c=0;else if(W[i].n){c=1;}else if(c&&c<3){W[i].n=.6;c++;}}
  const S=W.reduce((a,x)=>a+x.w,0)||1,d=Math.max(.2,n[1]-n[0]);let a=n[0];n.tt=W.map(x=>{const r={...x,t0:a,t1:a+x.w/S*d};a=r.t1;return r;});}
 const x=n.tt.find(r=>t>=r.t0&&t<r.t1);if(!x)return{k:0,h:'M',n:0,f:0};if(x.lang)return{k:.04,h:'M',n:0,f:0};
 const f=(t-x.t0)/Math.max(.05,x.t1-x.t0);let k=Math.pow(Math.sin(Math.PI*Math.min(1,f*1.08)),.6);if(x.m&&f<.22)k=.03;return{k:.12+.88*k,h:x.h,n:x.n||0,f};}

// Đập vỡ (Thế giới khối): món đồ đứng cạnh người đập, mặt quay xiên về phía người đó; trước cú đánh vẽ bản nguyên,
// sau đó bản vỡ, kèm mảnh vỡ bay có trọng lực, nảy trên sàn, bụi tỏa ra.
const PHA_ID={tuong:'tuong_gach',cua:'cua_pha',kinh:'kinh_pha',ban:'ban_pha'};
const MANH={tuong:{n:18,c:['#b9573f','#a14a35','#d8c2a2'],s:[.09,.17],y:.95,v:1},cua:{n:13,c:['#a8713f','#8a5a32','#d9a46a'],s:[.08,.22],y:1.0,v:.9,dai:1},kinh:{n:26,c:['#bfe8ff','#e6f7ff','#8fd0f0'],s:[.05,.12],y:1.3,v:1.15,tam:1},ban:{n:12,c:['#b07a48','#8a5a32','#d9a46a'],s:[.06,.18],y:.75,v:.75,dai:1}};
function phaKhoi(L,PH,t){for(const e of PH){const n=L.find(n=>n.p.ten===e.ai);if(!n||!n.d.J)continue;const u=t-e.t;if(u<-1.2||u>1.6)continue;if(!e.s)continue;const k=Math.max(0,1-Math.abs(u)/.7),k2=u<-.35?mem((u+1.05)/.6):u<1?1:1-mem((u-1)/.55);n.d.vt=[n.d.vt[0]+(e.lun!==undefined?e.lun*k2:e.s*.3*k),n.d.vt[1],n.d.vt[2]+(e.lz||0)*k2];const y=e.yw??e.s*(Math.PI/2+.3);n.d.yaw=y;n.d.YAW=cv(qy(y));}}
function vePha(g,cam,PH,L,S,t){const V=KN.V||(KN.V=new VeVat(KN.N)),y0=L.length?Math.min(...L.map(n=>n.d.vt[1])):0;
 const Q=[...PH].sort((a,b)=>a.t-b.t),sw=i=>Math.min(Q[i+1].t-.3,Math.max(Q[i].t+.9,Q[i+1].t-1.0));
 for(let i=0;i<Q.length;i++){const e=Q[i];if(i>0&&t<sw(i-1))continue;if(i<Q.length-1&&t>=sw(i))continue;if(e.x===undefined||t<e.t-1.0&&!(e.k==='ban'&&i===0))continue;/* a table to be broken stands there from the scene's start */if(t>e.t+2.0){const u=t-e.t;if(u<8)veManh(g,cam,e,u,y0);continue;}const q=e.q??e.s*1.0,cs=Math.cos(q),sn=Math.sin(q),R=p=>[p[0]*cs+p[2]*sn,p[1],-p[0]*sn+p[2]*cs],v=V.luoi(PHA_ID[e.k]+(t>=e.t?'_vo':'')),f=p=>{const r=R(p);return[e.x+r[0],y0+r[1],e.z+r[2]];};
  /* the piece is an overlay: where someone stands nearer and in front of it, leave it out (the set's own window shows there) */
  const rc=P3=>{const Q=P3.map(p=>pj(cam,p)).filter(q=>q[2]>0);return Q.length<P3.length?null:[Math.min(...Q.map(q=>q[0])),Math.min(...Q.map(q=>q[1])),Math.max(...Q.map(q=>q[0])),Math.max(...Q.map(q=>q[1])),Math.min(...Q.map(q=>q[2]))];},bx=(x,y,z,w,h)=>[[x-w,y,z],[x+w,y,z],[x-w,y+h,z],[x+w,y+h,z]],A=rc(bx(e.x,y0,e.z,.6,2.2)),che=A&&L.some(n=>{if(!n.d.J)return false;const B=rc(bx(n.d.vt[0],n.d.vt[1],n.d.vt[2],.42,1.75*(n.d.sc||1)));return B&&B[4]>A[4]*1.25&&B[0]<A[2]&&B[2]>A[0]&&B[1]<A[3]&&B[3]>A[1];});
  if(!che){const o=V.ve(cam,v,f,R,{nguoi:KN.N.tN,phong:S&&S.P?S.P.tN:null,B:{},vien:4});if(o)g.drawImage(o,0,0);}
  const u=t-e.t;if(u>=0&&u<8)veManh(g,cam,e,u,y0);}}
function veManh(g,cam,e,u,y0){const M=MANH[e.k],rd=sr(Math.round(e.t*97+e.x*13)),hit=[e.x-e.s*.22,y0+M.y,e.z-(e.s?.15:.05)];
 if(u<1.6)for(let i=0;i<8;i++){const a=rd()*6.28,h=rd(),j=rd(),k=Math.min(1,u/1.2),p=pj(cam,[hit[0]+Math.cos(a)*(.15+.7*k),y0+.12+h*.5+(i<3?M.y-.3:0),hit[2]+Math.sin(a)*.35]);if(p[2]<=0||p[2]>cam.f/1.1)continue;g.globalAlpha=Math.max(0,.6*(1-u/1.6));g.fillStyle='#efe4d2';g.beginPath();g.arc(p[0],p[1],Math.min(110,(.16+.36*k)*p[2]*(.7+j*.6)),0,7);g.fill();}
 g.globalAlpha=1;
 for(let i=0;i<M.n;i++){const sz=M.s[0]+rd()*(M.s[1]-M.s[0]),col=M.c[i%M.c.length];let X=(e.s||(i%2?1:-1))*(.4+rd()*2.4)*M.v,Y=(1+rd()*3)*M.v,Z=-(.5+rd()*2.6)*M.v,A=(rd()-.5)*18,x=hit[0]+(rd()-.5)*.4,y=hit[1]+(rd()-.5)*.5,z=hit[2],a=rd()*6;
  const dt=1/60,N=Math.min(Math.round(u/dt),360);for(let j=0;j<N;j++){Y-=9.8*dt;x+=X*dt;y+=Y*dt;z+=Z*dt;a+=A*dt;if(z<e.z-2.6){z=e.z-2.6;Z=0;}if(y<y0+sz*.3){y=y0+sz*.3;if(Y<0){Y=-Y*.35;X*=.55;Z*=.55;A*=.5;if(Y<.5)Y=0;}}}
  const p=pj(cam,[x,y,z]);if(p[2]<=0||p[2]>cam.f/.9)continue;const w=Math.min(sz*p[2],90),h=M.dai?w*.32:w*.8;/* a shard right at the lens would fill the frame */g.save();g.translate(p[0],p[1]);g.rotate(a);g.fillStyle=col;g.strokeStyle=M.tam?'rgba(255,255,255,.95)':'#2a2026';g.lineWidth=Math.max(1.5,w*.08);g.beginPath();if(M.tam){g.moveTo(-w*.6,h*.5);g.lineTo(w*.5,h*.6);g.lineTo(0,-h*.7);g.closePath();}else g.rect(-w/2,-h/2,w,h);g.fill();g.stroke();g.restore();}}

// place each breakable beside its striker using where people actually stand in this frame, on the emptier side
// Indoors a wall, door or glass break sits flush in the nearest free side wall and the striker dashes over to it
// (decided from the scene layout only, so every render chunk agrees); outdoors it stands beside the striker.
function choPha(PH,L,S,TA){const R0=S&&phongKB(S);for(const e of PH){const n=L.find(n=>n.p.ten===e.ai);if(!n||!n.d.vt)continue;
 if(e.k!=='ban'&&R0&&e.w===undefined){e.w=0;const c=n.p.cho||{x:n.d.vt[0],z:n.d.vt[2]},x=c.x,O=(TA||L.map(m=>m.p)).filter(p=>p!==n.p&&p.cho).map(p=>p.cho.x),o=[1,-1].map(s=>{const w=s>0?R0.xR:R0.xL,dx=Math.abs(w-x);return{s,w,dx,bi:O.some(q=>(q-x)*s>0&&(q-x)*s<dx)};}).filter(q=>!q.bi&&q.dx<3.4).sort((a,b)=>a.dx-b.dx)[0];
  if(o){const V=(S.vat||[]).filter(([a,b])=>b[1]>.3&&a[1]<1.6&&(o.s>0?b[0]>o.w-1:a[0]<o.w+1)),zz=[.1,.7,-.5,1.3,-1.1,1.9].map(d=>c.z+d).find(z=>z>R0.z0+1&&!V.some(([a,b])=>a[2]<z+.85&&b[2]>z-.85));
   if(zz!==undefined){e.w=1;e.s=e.s0=o.s;e.x=o.w-o.s*.1;e.z=zz;e.q=o.s*Math.PI/2;e.lun=(o.w-o.s*.78)-x;e.lz=zz-.1-c.z;}}}
 // otherwise (a wall lined with shelves, or outdoors) the break sits flush on the nearest tall face: a shelf, a fridge,
 // a stair house, a fence, or a room wall; side faces turn the piece sideways, a face ahead keeps it square to the camera
 if(e.k!=='ban'&&!e.w&&e.f===undefined){e.f=0;const c=n.p.cho||{x:n.d.vt[0],z:n.d.vt[2]},x=c.x,z0=c.z,F=[],B=(S.vat||[]).filter(([a,b])=>b[1]-a[1]>1.2&&a[1]<.5);
  for(const m of(S.matPha||[]))B.push([m[0],m[1],1]);/* far building faces of an open set (school front), used when nothing is near */
  if(R0)B.push([[R0.xR,0,R0.z0+1],[R0.xR+.2,3,R0.z0+7]],[[R0.xL-.2,0,R0.z0+1],[R0.xL,3,R0.z0+7]]);
  for(const[a,b,xa]of B){if(b[2]-a[2]>=.9&&(x<a[0]||x>b[0])){const s=x<a[0]?1:-1,w=s>0?a[0]:b[0],z=kep(z0+.1,a[2]+.45,b[2]-.45);F.push({xa,d:Math.hypot(w-x,z-z0),s,x:w-s*.1,z,q:s*Math.PI/2,lun:(w-s*.78)-x,lz:z-.1-z0});}
   if(b[0]-a[0]>=.9&&x>=a[0]-.3&&x<=b[0]+.3&&a[2]>z0+.6){const px=kep(x,a[0]+.45,b[0]-.45);F.push({xa,d:a[2]-z0,s:1,x:px,z:a[2]-.1,q:0,yw:Math.PI,lun:xa?0:px-x,lz:xa?0:a[2]-.78-z0});}}
  const f=F.filter(f=>f.d>.4&&f.d<3.6||f.xa&&f.d<7.5).sort((m,k)=>m.d-k.d)[0];if(f){e.w=e.f=1;Object.assign(e,{s:f.s,s0:f.s,x:f.x,z:f.z,q:f.q,lun:f.lun,lz:f.lz,yw:f.yw});}}
 if(e.w)continue;const x=n.d.vt[0],kc=e.k==='tuong'||e.k==='kinh'?1.15:1.0,O=L.filter(m=>m!==n&&m.d.vt).map(m=>m.d.vt[0]),sc=z=>{const X=x+z*kc;return(O.length?Math.min(...O.map(o=>Math.abs(o-X))):9)-Math.abs(X)*.3-(Math.abs(X)>1.7?3:0);};
 if(e.k==='ban'){e.s=0;const c0=n.p.cho;e.x=c0?c0.x:x;e.z=(c0?c0.z:n.d.vt[2])-.72;continue;}if(e.s0===undefined)e.s0=sc(1)>=sc(-1)?1:-1;e.s=e.s0;e.x=x+e.s*kc;e.z=n.d.vt[2]+.25;}}

// ===== Máy quay đạo diễn (Thế giới khối) =====
// Lệnh máy viết trong ngoặc của câu: Tôi (sốc, góc thấp): ...
const MAY_TU=[['thap',/góc thấp|từ dưới lên|góc ngước/],['cao',/góc cao|từ trên xuống|góc nhìn xuống/],['doidap',/qua vai/],['xien',/góc xiên|góc chéo/],['mo',/toàn cảnh|góc rộng/],['day',/đẩy máy|máy tiến vào|máy đẩy vào/],['vong',/máy lượn|lượn vòng|máy xoay quanh/],['can',/cận mặt|cận cảnh/]];
// Each shot gets a style: mo (establishing, high and drifting), doidap (over the listener's shoulder),
// xien (3/4 angle with a slow orbit), day (push in), thap (low angle), cao (high angle), vong (orbit), can (close).
function daoDienKB(tl){let ci=-1,n=0,last='';const H=[],gan=x=>H.slice(-2).includes(x);const LB={},LE={},MO={},DD={},ST={ngac:['dun_dun',.8],uam:['tuot',.7],khoc:['tuot',.6],ngai:['ting_ting',.7],tim:['ting_ting',.8]},CANH=['rong','trung','can','nhom'];let lastSt=-9,pv=null,nl=0;const ke=typeof KB_!=='undefined'&&KB_?KB_.ke:null;
 for(const s of tl.shots){if(s.goc==='sau'||s.chu)continue;const c=tl.canh[s.ci]||{},ng=Object.values(c.P||{}).filter(p=>p.cho),ai=s.ai&&s.ai[0],p=ai&&c.P?c.P[ai]:null;let e='n';if(p&&p.mat)for(const[a,x]of p.mat){if(a>s.t0+.25)break;e=x;}
  const mot=ng.length>1&&s.ai&&s.ai.length===1;let k;if(s.ci!==ci){ci=s.ci;n=0;k='mo';}else if(s.zoom)k='thang';else if((/gian|dien|vua/.test(e)||(ai&&ai===ke&&n%3===1))&&LB[ai]!=='thap'&&!gan('thap'))k='thap';else if(/buon|khoc|uam/.test(e)&&!gan('cao'))k='cao';else if(s.k==='rong')k=['xien','vong'][n%2];else if(mot)k=['xien','can','doidap','day','thap','can'][n%6];else k=['xien','day','can','vong','thap','xien'][n%6];
  // never the same style twice in a row (fast cuts must look like real cuts)
  if(s.mayTu)k=s.mayTu;else if(k===last)k=['xien','day','can','doidap','vong'].find(x=>x!==last&&(x!=='doidap'||mot));
  /* over the shoulder at most once per scene, and only between exactly two people: faces first */
  if(k==='doidap'&&!s.mayTu&&(DD[s.ci]||ng.filter(p=>!p.phu).length!==2))k=last==='xien'?'can':'xien';if(k==='doidap')DD[s.ci]=1;
  s.may={k,ben:n%2?1:-1};last=k;H.push(k);if(ai)LB[ai]=k;n++;
  // comic stinger when someone's mood flips (spaced out so it stays a punchline)
  if(ai&&e!==LE[ai]&&ST[e]&&s.t0-lastSt>3){tl.am.push({t:s.t0+.05,ten:ST[e][0],to:ST[e][1]});lastSt=s.t0;if(tl.dam&&!tl.dam.some(d=>Math.abs(d.t-s.t0)<.6))tl.dam.push({t:s.t0+.05,a:.08});}if(ai)LE[ai]=e;
  const m=MO[s.ci]||(MO[s.ci]={buon:0,n:0});m.n++;if(/buon|khoc|uam/.test(e))m.buon++;
  // whip pan: every scene change between two acted shots, and every 4th cut inside a scene
  const va=[...(tl.pha||[]),...tl.su.filter(e=>e.k==='tuong')].some(e=>Math.abs(e.t-s.t0)<.55);   // never smear an impact
  if(pv&&!va&&CANH.includes(s.k)&&CANH.includes(pv.k)&&!s.zoom&&!pv.zoom&&(pv.ci!==s.ci||n%4===3)){s.lia=(nl++)%2?1:-1;if(pv.ci===s.ci)tl.am.push({t:s.t0-.06,ten:'vut',to:.7});}
  pv=s;}
 for(const k in MO){const m=MO[k];if(m.n>=3&&m.buon/m.n>=.45&&tl.canh[k])tl.canh[k].nhacKB='tram_lang';}}
// After the director pass (blocky): every break gets a short close, low, wide-lens shot right at the impact
// (wind-up stays wide, the hit is close, the aftermath goes back out), and the end card pushes in.
function sauDaoDienKB(tl){for(const s of tl.shots)if(s.k==='dung'&&s.ai&&s.ai[0]){for(const c of tl.canh){const q=c.P&&c.P[s.ai[0]];const e=q&&q.ev.filter(e=>(e.cu||[]).includes('bay vút')&&e.t<s.tf&&s.tf>e.t+.55).pop();if(e)s.tf=e.t+.3;}}/* a freeze after a fly-off catches them mid-air, before they leave the frame */
 const K=new Set(['rong','trung','can','nhom']);for(const e of tl.pha||[]){const c=tl.canh[e.ci];if(!c)continue;let a=e.t-.1,b=Math.min(e.t+.55,c.t1);const S=tl.shots,O=S.filter(s=>s.ci===e.ci&&s.t1>a+.001&&s.t0<b-.001);if(!O.length||O.some(s=>!K.has(s.k)))continue;
  const f=O[0],l=O[O.length-1];if(a-f.t0<.25)a=f.t0;if(l.t1-b<.25)b=l.t1;const v={...f,t0:a,t1:b,k:'can',ai:[e.ai],va:e,zoom:0,lia:0,goc:null,phan:0,may:{k:'thang',ben:1}};delete v.mayTu;
  const N=[];if(a>f.t0+.001)N.push({...f,t1:a});N.push(v);if(b<l.t1-.001)N.push({...l,t0:b,lia:0,zoom:0});S.splice(S.indexOf(f),O.length,...N);}
 shotBayKB(tl);shotDapKB(tl);shotTauKB(tl);shotDongKB(tl);shotLopKB(tl);
 for(const s of tl.shots)if(s.k==='ket')s.may={k:'vong',ben:1};/* a clear orbit (a push-in can be capped by the room and stay still) */}
function vaCam(e,L,S){const y0=L.length?Math.min(...L.map(n=>n.d.vt[1])):0,P=[e.x-(e.s||0)*.2,y0+(e.k==='ban'?.8:e.k==='cua'?.95:1.15),e.z-(e.s?.1:.05)],R0=S&&phongKB(S),sd=e.s||1;
 const C=e.k==='ban'?[P[0]+.55,y0+.5,P[2]-1.4]:[P[0]-sd*.7,y0+.5,P[2]-1.45];if(R0){C[2]=Math.max(C[2],R0.z0+.45);C[0]=kep(C[0],R0.xL+.4,R0.xR-.4);}
 const d=[P[0]-C[0],P[1]-C[1],P[2]-C[2]],D=Math.hypot(...d);return{x:C[0],y:C[1],z:C[2],f:kep(D*(W/2)/1.25,560,1400),hor:H*.44,yaw:Math.atan2(d[0],d[2]),pitch:Math.atan2(d[1],Math.hypot(d[0],d[2]))};}
// interior bounds from the room's walls (null when the scene has no side walls)
function phongKB(S){if(S._ph!==undefined)return S._ph;if(S.khung&&!S.ngoaiTroi){const[a,c]=S.khung;if(c[0]-a[0]<14&&c[0]-a[0]>2.5&&c[1]>2.2&&c[1]<6)return S._ph={xL:a[0],xR:c[0],z0:a[2],yT:c[1]};}let xL=-1e9,xR=1e9,z0=-1e9,yT=1e9,co=0;for(const[a,b]of S.vat||[]){const w=b[0]-a[0],d=b[2]-a[2],h=b[1]-a[1];if(h>2&&w<.5&&d>2){if(b[0]<0)xL=Math.max(xL,b[0]);else xR=Math.min(xR,a[0]);co++;}if(w>3&&d>2&&h<.5&&a[1]>2)yT=Math.min(yT,a[1]);if(w>3&&d>2&&b[1]<=.02&&a[1]<0)z0=Math.max(z0,a[2]);}return S._ph=co>=2&&xL>-1e8&&xR<1e8?{xL,xR,z0,yT}:null;}
// The camera never rests: a quick start after the cut, then the move keeps travelling at a steady pace to the next cut.
function gocMay(s,cam,L,t,S,D){const M=s.may;if(!M||M.k==='thang')return cam;const u=kep((t-s.t0)/Math.max(.5,s.t1-s.t0)),k=.4*(1-Math.exp(-(t-s.t0)*7))+.6*u,G=L.filter(n=>n.d.J&&(M.k==='mo'||!s.ai||!s.ai.length||s.ai.includes(n.p.ten))),A=G.length?G:L.filter(n=>n.d.J);if(!A.length)return cam;
 const hd=n=>[n.d.vt[0],Math.min(n.d.vt[1],.35)+Math.min(n.d.J[2][1],1.62)*(n.d.sc||1),n.d.vt[2]];/* the camera does not rise with someone flying off: they leave the frame */let T=[0,0,0];for(const n of A){const h=hd(n);T=T.map((v,i)=>v+h[i]/A.length);}
 const R0=phongKB(S),ngoai=!!(D&&D.ngoaiTroi),tu=R0||ngoai,Zt=Math.max(.6,T[2]-cam.z),sc=cam.f/Zt,b=M.ben;if(s.k==='rong'||M.k==='mo')T[1]*=.75;const yT=cam.hor-(T[1]-cam.y)*sc;
 let C=null,sc2=sc;
 if(M.k==='doidap'){const X=A.find(n=>n.p.ten===(s.ai||[])[0])||A[0],O=L.filter(n=>n!==X&&n.d.J&&!n.p.phu).sort((a,c)=>Math.abs(a.d.vt[0]-X.d.vt[0])-Math.abs(c.d.vt[0]-X.d.vt[0]))[0];if(O&&tu){const Sh=hd(X),Lh=hd(O),sd=Math.sign(Lh[0]-Sh[0])||1;C=[Lh[0]+sd*1.0,Lh[1]+.12,Lh[2]-1.62+.2*k];T=[Sh[0]*.94+Lh[0]*.06,Sh[1]-.06,Sh[2]];sc2=sc*1.1;   // the listener is only a blurred shoulder at the frame edge
   const xo=(d,y)=>{d.yaw=y;d.YAW=cv(qy(y));},hu=(a,c)=>Math.atan2(-(c[0]-a[0]),-(c[2]-a[2]));xo(O.d,Math.PI+hu(O.d.vt,X.d.vt)*.55);/* the listener turns only part-way: a cheek, never the back of the head */xo(X.d,Math.PI+kep(hu(X.d.vt,O.d.vt),-.8,.8)*.7);}}
 if(!C){let yaw={mo:b*(.42-.36*k),xien:b*(.22+.36*k),day:b*(.06+.16*k),thap:b*(.06+.34*k),cao:-b*(.12+.24*k),can:b*(-.06+.32*k),vong:b*(-.62+1.24*k),doidap:b*(.2+.12*k)}[M.k]??0,pit={mo:-.14,thap:.2-.06*k,cao:-.28+.06*k,day:-.03,can:.1-.03*k}[M.k]??-.05;
  const m={day:1.42-.52*k,thap:1.16-.22*k,cao:1.16-.22*k,can:1.16-.16*k,xien:1.08-.14*k,doidap:1.1-.16*k}[M.k]??1;sc2=sc/m;if(M.k==='mo'&&s.k!=='rong')sc2=Math.min(sc2,sc*.5);
  if(!tu){yaw=kep(yaw,-.16,.16);pit=kep(pit,-.07,.07);}
  // close dialogue shots (close, low): a wide lens right up at the face, so the blocks loom big
  const Dd=(tu?Math.min(Zt*m,R0?3.2:4.5):Zt*m)*(M.k==='can'?.50:M.k==='thap'?.55:1);if(M.k==='can')sc2*=1.06;C=[T[0]-Dd*Math.sin(yaw)*Math.cos(pit),T[1]-Dd*Math.sin(pit),T[2]-Dd*Math.cos(yaw)*Math.cos(pit)];if(M.k==='mo'||M.k==='xien')C[0]+=b*.6*(k-.5);}
 if(R0){C[2]=Math.max(C[2],R0.z0+.45);C[0]=kep(C[0],R0.xL+.4,R0.xR-.4);C[1]=kep(C[1],.4,(R0.yT<1e8?R0.yT:3)-.35);}else{C[1]=Math.max(C[1],.35);if(S&&S.khung)C[2]=Math.max(C[2],S.khung[0][2]+.3);}
 if(T[1]<.95)C[1]=Math.max(C[1],T[1]+.85);
 {const B=((S&&S.vat)||[]).filter(([a,b])=>b[1]-a[1]>.5);for(let j=0;j<4;j++){const bx=B.find(([a,b])=>C[0]>a[0]-.2&&C[0]<b[0]+.2&&C[2]>a[2]-.2&&C[2]<b[2]+.2&&C[1]<b[1]+.1);if(!bx)break;const[a,b]=bx,o=[[0,a[0]-.25],[0,b[0]+.25],[2,a[2]-.25],[2,b[2]+.25]].filter(([i,v])=>!R0||(i===0?v>R0.xL+.3&&v<R0.xR-.3:v>R0.z0+.3)).sort((m,q)=>Math.abs(C[m[0]]-m[1])-Math.abs(C[q[0]]-q[1]))[0];if(!o)break;C[o[0]]=o[1];}}/* never inside a shelf, fridge or wall block: step out through its nearest open face */   // someone low (fallen, rolling, sitting on the floor) is seen from above, over railings
 const d=[T[0]-C[0],T[1]-C[1],T[2]-C[2]],Dc=Math.hypot(...d),f=kep(sc2*Dc,560,2800),hh=s.i*1.7;
 // light handheld energy: smooth multi-sine wobble, never a locked-off frame
 return{x:C[0]+.012*nhe(t*1.9,hh),y:C[1]+.01*nhe(t*2.3,hh+4),z:C[2],f,hor:kep(yT,H*.3,H*.62),yaw:Math.atan2(d[0],d[2])+.006*nhe(t*2.1,hh+1),pitch:Math.atan2(d[1],Math.hypot(d[0],d[2]))+.0045*nhe(t*2.7,hh+3)};}

// Impact frame (Thế giới khối): on a hit, a small star-burst at the point of impact (no flash)
function vaChamKB(g,cam,s,t,c,T){const E=[...(TL_.pha||[]).filter(e=>e.ci===s.ci).map(e=>({t:e.t,p:[e.x-(e.s||0)*.2,1.1,e.z]})),...TL_.su.filter(e=>e.k==='tuong'&&e.ci===s.ci&&e.m!=='rac'&&/BỐP|RẦM|XOẢNG|RẮC|BÙM/.test(e.s)&&!(TL_.bay||[]).some(b=>b.ci===s.ci&&/^(bay|roi|de)$/.test(b.k)&&Math.abs(b.t-e.t)<.45)).map(e=>({t:e.t})),...(TL_.bay||[]).filter(b=>b.ci===s.ci&&/^(bay|roi|de)$/.test(b.k)).map(b=>({t:b.t,q:b._f===t?b._hit:null,soft:b.k!=='de'}))];
 let e=null,x=9;for(const q of E){const u=t-q.t;if(u>=0&&u<x){x=u;e=q;}}if(!e||x>.3)return;let X=W/2,Y=H*.42;
 if(e.p){const q=pj(cam,e.p);if(q&&isFinite(q[0])&&q[2]>0){X=T.cx+T.zx+(q[0]-T.cx)*T.z;Y=T.cy+T.zy+(q[1]-T.cy)*T.z;}}else if(e.q){X=T.cx+T.zx+(e.q[0]-T.cx)*T.z;Y=T.cy+T.zy+(e.q[1]-T.cy)*T.z;}else{const d=Object.values(DAU_)[0];if(d){X=d[0];Y=d[1];}}X=kep(X,W*.15,W*.85);Y=kep(Y,H*.2,H*.75);
 g.save();g.setTransform(1,0,0,1,0,0);const a=1-x/.3,R=sr(Math.round(e.t*131));g.globalCompositeOperation='lighter';g.globalAlpha=.8*a;
 for(let i=0;i<12;i++){const an=i/12*6.2832+R()*.3,r0=34+x*170,r1=r0+46+R()*64+x*150,w=.09+R()*.05;g.fillStyle=i%2?'#fff6c0':'#ffd23a';g.beginPath();g.moveTo(X+Math.cos(an-w)*r0,Y+Math.sin(an-w)*r0);g.lineTo(X+Math.cos(an)*r1,Y+Math.sin(an)*r1);g.lineTo(X+Math.cos(an+w)*r0,Y+Math.sin(an+w)*r0);g.closePath();g.fill();}
 g.restore();}   /* no white flash: it hid the thing and the face at the very moment of the hit */
// blurred blocky plant in a lower corner of the frame, near the camera, for depth (every other angled shot)
function tienCanh(g,cam,s,S,D){if(s.may.k!=='mo')return;const R=camR(cam);if(!R)return;const R0=phongKB(S);if(!R0&&!(D&&D.ngoaiTroi))return;
 const sd=-s.may.ben,zc=1.5,xc=sd*.56*(W/2)/cam.f*zc*2,P=[cam.x+R[0][0]*xc+R[2][0]*zc,0,cam.z+R[0][2]*xc+R[2][2]*zc];if(R0&&(P[0]<R0.xL+.3||P[0]>R0.xR-.3||P[2]<R0.z0+.3))return;
 const V=KN.V||(KN.V=new VeVat(KN.N)),q=cam.yaw||0,cs=Math.cos(q),sn=Math.sin(q),Rt=p=>[p[0]*cs+p[2]*sn,p[1],-p[0]*sn+p[2]*cs],v=V.luoi('tien_cay'),f=p=>{const r=Rt(p);return[P[0]+r[0]*.6,r[1]*.55,P[2]+r[2]*.6];};
 const o=V.ve(cam,v,f,Rt,{nguoi:null,phong:null,B:{},vien:3});if(!o)return;g.save();g.filter='blur(10px)';g.drawImage(o,0,0);g.restore();}
// ===== Whip-pan transitions (Thế giới khối): the frame slides with a motion smear across marked cuts =====
function liaKB(c,t){const tl=TL_;if(!KB_||!KB_.khoi||!tl||!tl.shots)return;const S=tl.shots,i=S.findIndex(s=>t<s.t1);if(i<0)return;const s=S[i],nx=S[i+1],DI=.14,DO=.1;let o=0,dir=0;
 if(s.lia&&t-s.t0<DI){const k=(t-s.t0)/DI;dir=s.lia;o=dir*(1-k)*(1-k)*.6;}else if(nx&&nx.lia&&nx.t0-t<DO){const k=1-(nx.t0-t)/DO;dir=nx.lia;o=-dir*k*k*.6;}
 const m=tl.mo,e=m&&m.a!=null?m.t1:-9;if(!dir){if(t<DI||(t>=e&&t-e<DI)){const k=(t<DI?t:t-e)/DI;dir=t<DI?1:-1;o=dir*(1-k)*(1-k)*.6;}else if(tl.T-t<DO||(t<e&&e-t<DO)){const k=1-(t<e?e-t:tl.T-t)/DO;dir=t<e?-1:1;o=-dir*k*k*.6;}}   // the last frame whips out the way the first whips in, so the video loops
 if(!dir)return;const w=c.width,h=c.height,K=liaKB.K||(liaKB.K=document.createElement('canvas'));if(K.width!==w||K.height!==h){K.width=w;K.height=h;}const kg=K.getContext('2d');kg.setTransform(1,0,0,1,0,0);kg.drawImage(c,0,0);
 const g=c.getContext('2d'),x0=o*w,sp=Math.abs(o)*w*.16+w*.015;g.save();g.setTransform(1,0,0,1,0,0);g.filter='none';
 for(let j=0;j<6;j++){g.globalAlpha=j?.17:1;const x=x0+dir*j*sp/5;for(const d of[0,-w,w])g.drawImage(K,x+d,0);}g.restore();}


// ===== Picture quality (Thế giới khối): a light zoom blur on the snap of every punch-in, then FXAA over the picture, before any text =====
// The 3D parts are ray-marched in fragment shaders, so WebGL MSAA would not smooth them: one post pass smooths every edge instead.
// Motion blur stays 2D and cheap (no extra renders): the picture is redrawn a few times, slightly bigger each time, around the
// punch centre while the zoom snaps in. Whip pans already get their own smear (liaKB). A half-frame second sample was tried
// and dropped: camera shake turned it into double images and it doubled the render time of busy chunks.
const MB_={n:0,f:0,ms:0,aa:0};
function mbKB(t){if((TL_.bay||[]).some(b=>/^(bay|roi|de)$/.test(b.k)&&t>b.t-.2&&t<b.t+.15))return 0;/* keep a flying hit sharp */let k=0;for(const d of TL_.dam||[]){const x=t-d.t;if(x>=0&&x<.12)k=Math.max(k,d.a/.13*(1-x/.12*.6));}return Math.min(1.2,k);}
function qualKB(o,t){const a=performance.now(),k=ZC_?mbKB(t):0;MB_.f++;
 if(k>.05){let B=MB_.b;if(!B)B=MB_.b=document.createElement('canvas');if(B.width!==o.width||B.height!==o.height){B.width=o.width;B.height=o.height;}
  const bg=B.getContext('2d');bg.setTransform(1,0,0,1,0,0);bg.globalAlpha=1;bg.globalCompositeOperation='copy';bg.drawImage(o,0,0);bg.globalCompositeOperation='source-over';
  const g=o.getContext('2d'),[x,y]=ZC_;g.save();g.setTransform(1,0,0,1,0,0);g.filter='none';g.globalCompositeOperation='source-over';
  for(let j=1;j<=4;j++){const z=1+.011*k*j;g.globalAlpha=.2;g.setTransform(z,0,0,z,x*(1-z),y*(1-z));g.drawImage(B,0,0);}g.restore();MB_.n++;}
 const b=performance.now();MB_.ms+=b-a;aaKB(o);MB_.aa+=performance.now()-b;}
const FXAA_=`#version 300 es
precision highp float;uniform sampler2D T;uniform vec2 R;out vec4 o;
void main(){vec2 p=gl_FragCoord.xy/R,x=1./R;const vec3 L=vec3(.299,.587,.114);
 vec3 cM=texture(T,p).rgb;float nw=dot(texture(T,p+vec2(-1,-1)*x).rgb,L),ne=dot(texture(T,p+vec2(1,-1)*x).rgb,L),sw=dot(texture(T,p+vec2(-1,1)*x).rgb,L),se=dot(texture(T,p+vec2(1,1)*x).rgb,L),m=dot(cM,L);
 float lo=min(m,min(min(nw,ne),min(sw,se))),hi=max(m,max(max(nw,ne),max(sw,se)));if(hi-lo<max(.0312,hi*.125)){o=vec4(cM,1.);return;}
 vec2 d=vec2(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se));float r=max((nw+ne+sw+se)*.03125,1./128.),rc=1./(min(abs(d.x),abs(d.y))+r);d=clamp(d*rc,vec2(-8.),vec2(8.))*x;
 vec3 A=.5*(texture(T,p+d*(1./3.-.5)).rgb+texture(T,p+d*(2./3.-.5)).rgb),B=A*.5+.25*(texture(T,p-d*.5).rgb+texture(T,p+d*.5).rgb);float lb=dot(B,L);
 o=vec4((lb<lo||lb>hi)?A:B,1.);}`;
let AA_=null;
function aaKB(c){if(AA_===0)return;try{if(!AA_){const k=document.createElement('canvas'),g=k.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:true,premultipliedAlpha:false});if(!g){AA_=0;return;}
  const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));return x;},p=g.createProgram();
  g.attachShader(p,sh(g.VERTEX_SHADER,'#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,FXAA_));g.bindAttribLocation(p,0,'a');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));
  const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  const tx=g.createTexture();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,tx);for(const q of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,q,g.LINEAR);for(const q of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,q,g.CLAMP_TO_EDGE);
  g.useProgram(p);g.uniform1i(g.getUniformLocation(p,'T'),0);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);AA_={k,g,R:g.getUniformLocation(p,'R')};}
 const{k,g,R}=AA_;if(g.isContextLost())return;const w=c.width,h=c.height;if(k.width!==w||k.height!==h){k.width=w;k.height=h;}
 g.viewport(0,0,w,h);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c);g.uniform2f(R,w,h);g.drawArrays(g.TRIANGLES,0,3);
 const o=c.getContext('2d');o.save();o.setTransform(1,0,0,1,0,0);o.globalAlpha=1;o.filter='none';o.globalCompositeOperation='copy';o.drawImage(k,0,0);o.restore();}catch(e){AA_=0;console.warn('FXAA off:',e&&e.message);}}
// ===== Hook, punch-ins on key lines, karaoke captions, progress bar (Thế giới khối) =====
// Cold open: the first ~1.4 s replay the story's most dramatic moment (a break, a fall, a fly-off, a loud comic hit) while the
// title slams in, then a whip back to the start. With no such moment the first shot is a fast push-in with a punch instead.
const MO_AM={kinh:'kinh_vo',tuong:'gach_do',cua:'go_gay',ban:'go_gay',chay:'vut',bay:'bay_vut',lan:'vut',hat:'vut',bien:'boong',nhay:'boing',tengua:'te_nga',run:'run_cap',pha_kinh:'kinh_vo',pha_tuong:'gach_do',pha_cua:'go_gay',pha_ban:'go_gay',rac:'go_gay'};
function moKB(tl){const S=tl.shots;if(!S.length)return;const ket=S.find(s=>s.k==='ket'),end=ket?ket.t0:tl.T,HK=1.4,LEAD=.6,OK=new Set(['rong','trung','can','nhom']),A=(t,ten,to)=>tl.am.push({t,ten,to});
 const C=[...(tl.pha||[]).map(e=>({t:e.t,w:3,am:MO_AM[e.k]})),...tl.su.filter(e=>e.k==='tuong'&&!/^pha_/.test(e.m||'')).map(e=>({t:e.t,w:/bay|tengua|nga/.test(e.m||'')?2:/BỐP|RẦM|XOẢNG|BÙM|RẮC/.test(e.s||'')?1.5:1,am:MO_AM[e.m]})),...(tl.dam||[]).filter(d=>d.a>=.12).map(d=>({t:d.t,w:.5}))]
  .filter(e=>e.t-LEAD>HK+.5&&e.t+HK-LEAD<end-.3&&S.filter(s=>s.t1>e.t-LEAD&&s.t0<e.t-LEAD+HK).every(s=>OK.has(s.k)));
 C.sort((a,b)=>b.w-a.w||b.t-a.t);const e=C[0];tl.mo={t1:HK,a:e?e.t-LEAD:null,te:e?e.t:null};
 A(0,'vut',.8);if(e){A(LEAD,e.am||'dam',.9);A(LEAD+.02,'dam',.7);A(HK-.08,'vut',.75);}
 const s0=S[0];if(s0&&s0.may&&!s0.mayTu&&OK.has(s0.k))s0.may={k:'day',ben:1};   // never a slow establishing drift first
 const pu=(t,a)=>{if(!tl.dam.some(d=>Math.abs(d.t-t)<.5))tl.dam.push({t,a});};pu(e?HK+.02:.04,.13);
 // key lines: the punchline before the end card and every short shouted line get a punch-in
 const N=(tl.noi||[]).filter(n=>n.t<end-.2);if(N.length>1)pu(N[N.length-1].t+.03,.1);
 for(const p of tl.phude)if(p.noi&&/!/.test(p.s)&&p.s.split(/\s+/).length<=3)pu(p.t0+.05,.09);
 tl.dam.sort((a,b)=>a.t-b.t);}
function moVe(t){const m=TL_.mo,ct=CHU_TAT;MO_IN=1;CHU_TAT=1;try{veKB(m.a+t);}finally{CHU_TAT=ct;MO_IN=0;}
 const o=NGANG?CO:C,g=o.getContext('2d');g.setTransform(1,0,0,1,0,0);g.filter='none';g.globalCompositeOperation='source-over';if(t<.1){g.globalAlpha=.45*(1-t/.1);g.fillStyle='#fff';g.fillRect(0,0,o.width,o.height);}g.globalAlpha=1;}
// the title slams in big at the centre, then flies up to its usual place as the hook ends
function slamKB(g,t,LY){const m=TL_.mo,K=KB_.khung.length?KB_.khung:[KB_.ten||''];if(!K[0])return;const e=mem(kep((t-(m.t1-.22))/.22)),z=(1+1.6*Math.exp(-t*12))*(1-.5*e),y=(NGANG?400:720)*(1-e)+LY.khung*e;
 let q=NGANG?100:116;g.font=`900 ${q}px T`;const mw=Math.max(...K.map(x=>g.measureText(x).width));if(mw>LY.rong-150)q*=(LY.rong-150)/mw;
 g.save();g.translate(W/2,y);g.rotate(-.05*(1-e)*Math.exp(-t*3));g.scale(z,z);const hh=K.length*q*1.15+q*.5,bw=Math.min(LY.rong-60,mw*q/(NGANG?100:116)+q*1.2);g.fillStyle=`rgba(14,8,38,${.5*(1-e)})`;g.beginPath();g.roundRect(-bw/2,-hh/2,bw,hh,q*.3);g.fill();
 K.forEach((x,i)=>chuVien(g,x,0,(i-(K.length-1)/2)*q*1.15,q,i?'#ffe27a':'#fff'));g.restore();}
// key words in the karaoke captions (blocky): hits, names, numbers with their unit, the flying thing, shouted words
const KW_DANH=new Set(['tát','bốp','bộp','rầm','đập','đánh','rơi','té','ngã','lao','vọt','nổ','vỡ','xoảng','đấm','cắn','ngửa','trúng','ném','sập','dối']),KW_SO=new Set(['một','hai','ba','bốn','năm','sáu','bảy','tám','chín','mười','trăm','nghìn','ngàn','triệu','nửa','mấy']),KW_DV=new Set(['năm','ngày','đêm','giây','phút','giờ','tháng','tuần','lần','trăm','nghìn','ngàn','triệu','tuổi','phần','cân','ký','đồng']),KW_CHUNG=new Set(['tôi','mẹ','bố','ba','má','em','anh','chị','ông','bà','cô','chú','bác','thầy','con','cháu','bé','nó','dì','thím','cậu','mợ']);
let KW_={};function kwCum(){if(KW_.tl===TL_&&KW_.L)return KW_.L;const L=[];const add=x=>{const a=String(x||'').normalize('NFC').toLowerCase().split(/\s+/).filter(Boolean);if(a.length&&!(a.length===1&&KW_CHUNG.has(a[0]))&&!L.some(b=>b.join(' ')===a.join(' ')))L.push(a);};
 for(const n of Object.keys((KB_&&KB_.vai)||{})){const w=n.split(/\s+/);if(w.length>1)add(n);else if(/^\p{Lu}/u.test(n))add(n);const mo=(typeof MO_VAI==='object'&&MO_VAI[n])||'';for(const x of String(mo).split(/\s+/).slice(1))if(/^\p{Lu}\p{Ll}+$/u.test(x))add(x.replace(/[^\p{L}]/gu,''));}
 for(const b of(TL_&&TL_.bay)||[]){const v=VAT[b.id];if(v&&v.ten)add(v.ten);}add('nói dối');return(KW_={tl:TL_,L}).L;}
function tuKhoa(p,Wd){if(p.kw&&p.kw.length===Wd.length)return p.kw;const Q=(TL_&&TL_.phude)||[],ip=Q.indexOf(p),sp=x=>x?x.s.split(/\s+/).filter(Boolean):[],A=sp(Q[ip-1]),B=sp(Q[ip+1]),o=ip>0?A.length:0;Wd=[...(ip>0?A:[]),...Wd,...(ip>=0?B:[])];   /* a name or a thing split across two caption pieces still counts */
 const w=Wd.map(x=>x.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')),f=w.map(()=>0);
 w.forEach((x,i)=>{if(/\d/.test(x)||KW_DANH.has(x)||/!$/.test(Wd[i])||(Wd[i].length>1&&/^[\p{Lu}\d!?.,-]+$/u.test(Wd[i])&&/\p{Lu}{2}/u.test(Wd[i])))f[i]=1;const y=w[i+1];if(KW_SO.has(x)&&y&&(KW_DV.has(y)||(x!=='một'&&/^(quả|con|cái|người|đứa|chiếc)$/.test(y)))&&!(x==='một'&&y==='lần')){f[i]=1;f[i+1]=1;}});
 for(const a of kwCum())for(let i=0;i+a.length<=w.length;i++)if(a.every((x,j)=>w[i+j]===x))for(let j=0;j<a.length;j++)f[i+j]=1;return p.kw=f.slice(o,o+Wd.length-(ip>0?A.length:0)-(ip>=0?B.length:0));}
// karaoke: the word being spoken sits on a coloured box and pops; timing spread over the piece by word length
function karaKB(g,p,t,q){const Wd=p.s.split(/\s+/).filter(Boolean);if(!Wd.length)return;const wt=Wd.map(x=>x.length+2),tot=wt.reduce((a,b)=>a+b,0),a=p.t0+.06,b=Math.max(a+.2,p.t1-.1),st=[];let c=0,j=0;
 for(let i=0;i<Wd.length;i++){st.push(a+(b-a)*c/tot);c+=wt[i];if(t>=st[i])j=i;}
 g.font=`900 ${q}px T`;const sp=g.measureText(' ').width*1.15,ww=Wd.map(x=>g.measureText(x).width),tw=ww.reduce((a,b)=>a+b,0)+sp*(Wd.length-1);let x=-tw/2;
 const K=tuKhoa(p,Wd);Wd.forEach((w,i)=>{const cx=x+ww[i]/2;if(i===j){const z=1+(K[i]?.22:.14)*Math.exp(-Math.max(0,t-st[i])*12),pd=q*.14;g.save();g.translate(cx,0);g.scale(z,z);g.fillStyle=p.noi?'#ff3b5c':'#7b3cff';g.strokeStyle='#0e0826';g.lineWidth=q*.07;g.beginPath();g.roundRect(-ww[i]/2-pd,-q*.6,ww[i]+pd*2,q*1.18,q*.2);g.fill();g.stroke();chuVien(g,w,0,0,q,K[i]?'#ffe27a':'#fff');g.restore();}
  else chuVien(g,w,cx,0,q,K[i]?'#ff4434':p.noi?'#ffe27a':'#fff');x+=ww[i]+sp;});}
function barKB(g,t){const c=g.canvas,w=c.width,h=NGANG?6:9,k=kep(t/Math.max(.1,TL_.T));g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.filter='none';g.globalCompositeOperation='source-over';g.fillStyle='rgba(14,8,38,.5)';g.fillRect(0,0,w,h);
 const G=g.createLinearGradient(0,0,w,0);G.addColorStop(0,'#ffd23a');G.addColorStop(1,'#ff5a3a');g.fillStyle=G;g.fillRect(0,0,w*k,h);g.restore();}

// ---- Story hats (blocky): hats move between heads as the narration says ----
// "X đội nhầm mũ của Y", "đổi mũ cho X", "chiếc mũ bay trúng đầu Z", "mũ tuột ra", "anh đội nhầm mũ của em".
// Each person keeps a muT track [[t, vai id]]; the vai id is a copy of their look with another hat (or none).
const MU_LOAI=[[/^(len|nón len)/,8],[/^(phớt|cao bồi|dạ|nồi)/,16],[/^(lưỡi trai|kết|thể thao)/,4],[/^(bảo hiểm)/,1024],[/^(lá)/,512]];
function muChu(kb,n){const V=VAI[kb.vai[n]]||{};let b=(V.pk||0)&MU_KHOI;if(b)b=b&-b;
 if(b)return{bit:b,c:b&512?['#eadba0','#a8925a']:(V.pkA||['#e8453a','#8a2030']),co:1};
 if(V.tocK===6)return{bit:4,c:V.toc_||['#e8453a','#8a2030'],co:1};
 return V.nu?{bit:8,c:['#ff6f9e','#b0386a']}:{bit:4,c:['#3a8ae8','#1f4c9e']};}   /* no hat in the cast list: a pink knit hat for girls, a blue cap for the rest */
function muVaiId(base,h){const B=VAI[base];if(!B)return base;const id=base+'~mu'+(h?h.bit+h.c[0]:'0');if(VAI[id])return id;
 VAI[id]={...B,id,goi:[],tu:1,pk:((B.pk||0)&~MU_KHOI)|(h?h.bit:0),tocK:B.tocK===6?13:B.tocK,pkA:h?h.c:B.pkA};return id;}
function vatMuBay(h){const id='mu_bay_'+h.bit+'_'+h.c[0].replace('#','');if(VAT[id])return id;const c=h.c[0],c2=h.c[1]||c;
 vat(id,'cái mũ',[],'hai',L=>{if(h.bit&16){L.tien(0,-.02,0,[[.13,0],[.126,.09],[.10,.13],[.04,.125],[0,.12]],c,0,{n:28});L.tien(0,-.02,0,[[.128,0],[.24,-.012],[.24,.004],[.128,.012]],c,0,{n:32});L.tien(0,-.012,0,[[.133,0],[.133,.03]],'#1a1420',0,{n:28});}
  else if(h.bit&8){L.tien(0,-.02,0,[[.17,0],[.172,.08],[.14,.15],[.07,.185],[0,.19]],c,4,{n:28});L.tien(0,-.03,0,[[.178,0],[.188,.03],[.178,.06]],c2,4,{n:28});L.mem(0,.2,0,.042,.042,.042,'#ffffff',0,1);}
  else{L.tien(0,-.02,0,[[.17,0],[.165,.07],[.12,.14],[.05,.175],[0,.18]],c,0,{n:28});L.mem(0,-.005,-.15,.13,.016,.09,c2,0,.8);L.mem(0,.165,0,.018,.014,.018,'#ffffff',0,1);}},{tu:1});return id;}
function muKB(kb,tl,x,v,d,ci,P,het){const S=tl.mu||(tl.mu={deo:{},vua:null,truoc:null});
 const s=(x.hien||'').normalize('NFC'),lo=s.toLowerCase(),L=Math.max(1,s.length),at=i=>v+Math.max(0,Math.min(d-.3,d*i/L)),CAST=Object.keys(kb.vai);
 const noi=x.k==='noi'&&x.ai&&kb.vai[x.ai]?x.ai:null,tr=lo.trim();
 const T=[];for(const n of CAST){const k=bo(n);if(k.length<2)continue;let i=-1;while((i=lo.indexOf(k,i+1))>=0)if(coTu(lo.slice(Math.max(0,i-1),i+k.length+1),k))T.push({n,i,e:i+k.length});}T.sort((a,b)=>a.i-b.i);
 const tenSau=i=>{const o=T.find(o=>o.i>=i&&o.i<=i+2);return o&&o.n;};
 const veu=i=>{let a=i;while(a>0&&!/[,;:.!?]/.test(lo[a-1]))a--;let b=i;while(b<lo.length&&!/[,;:.!?]/.test(lo[b]))b++;return[a,b];};
 const gia=(a,i)=>/nghĩ bụng|nghĩ thầm|(?<!\p{L})định(?!\p{L})|chỉ cần|giá mà|(?<!\p{L})nếu(?!\p{L})|kế hoạch/u.test(lo.slice(a,i))||/(không|chưa|khỏi|đừng|chẳng|chả)\s+(\p{L}+\s+)?$/u.test(lo.slice(Math.max(a,i-14),i));
 const muId=n=>{const w=S.deo[n],base=kb.vai[n];if(w===undefined)return base;const B=VAI[base]||{},co=((B.pk||0)&MU_KHOI)||B.tocK===6;if(w===null)return co?muVaiId(base,null):base;if(w===n&&co)return base;return muVaiId(base,muChu(kb,w));};
 const dat=t=>{for(const n of Object.keys(P)){const p=P[n];if(!kb.vai[n]||!p.muT)continue;const id=muId(n);let cur=p.vai;for(const q of p.muT)if(q[0]<=t+1e-6)cur=q[1];if(id!==cur)insT(p.muT,[t,id]);}};
 const deo=(n,o)=>{for(const z of CAST){if(z===n)continue;const w=S.deo[z];if(w===o||(w===undefined&&z===o))S.deo[z]=null;}S.deo[n]=o;S.vua=o;};
 const thao=o=>{for(const z of CAST){const w=S.deo[z];if(w===o||(w===undefined&&z===o))S.deo[z]=null;}};
 // whose hat a phrase means: "mũ phớt của Chú Tư", "mũ của em", "chiếc mũ len" (the one cast member wearing that kind), else the hat in play
 const chuMu=(a,b)=>{const m=lo.slice(a,b).match(/(mũ|nón)(?:\s+([\p{L}]+(?:\s+[\p{L}]+)?))?/u);if(!m)return S.vua;const j=a+m.index;const c=lo.slice(j,Math.min(b,j+34)).match(/của\s+/);if(c){const k=j+c.index+c[0].length,n=tenSau(k);if(n)return n;if(noi&&/^(em|tớ|mình|tôi|con|cháu)(?!\p{L})/u.test(lo.slice(k)))return noi;if(/^(người khác|ai|nó)/.test(lo.slice(k)))return'?';}
  const kd=m[1]==='nón'&&/^lá/.test(m[2]||'')?512:(MU_LOAI.find(([r])=>r.test(m[2]||''))||[])[1];if(kd){const H=CAST.filter(n=>{const V=VAI[kb.vai[n]]||{};return((V.pk||0)&kd)||(kd===4&&V.tocK===6);});if(H.length===1)return H[0];}return S.vua;};
 // time jumps put everyone's own hat back; a flashback ("Hôm trước…", "Còn…") only lasts its line
 if(!noi&&/^(sáng ra|sáng hôm sau|hôm sau|ngày hôm sau|mấy ngày sau|vài hôm sau|từ hôm đó|một tuần sau)/.test(tr)){S.deo={};S.vua=null;}
 const tam=!noi&&/^(hôm trước|hôm qua|bữa trước|lần trước|có lần|ngày trước|năm ngoái|còn )/.test(tr),luu=tam?{...S.deo}:null,vua0=S.vua;
 dat(Math.max(0,v-.02));const E=[];
 // 1. swap: "đổi mũ cho X" (whose hat it was may only come in the next lines: "lấy nhầm chiếc mũ phớt của Chú Tư")
 for(const m of lo.matchAll(/(?<!\p{L})(đổi|tráo|đánh tráo)\s+(chiếc\s+|cái\s+)?(mũ|nón)\s+(cho|với)\s+/gu)){const[a,b]=veu(m.index);if(gia(a,m.index))continue;const n=tenSau(m.index+m[0].length);if(!n)continue;
  let o=null;const c=lo.slice(m.index,b).match(/của\s+/);if(c)o=tenSau(m.index+c.index+c[0].length);
  if(!o){const K=kb.loi||[],j=K.findIndex(q=>q===x||q.hien===x.hien);for(let q=j+1;q>0&&q<=j+2&&q<K.length&&!o;q++){const w=String(K[q].hien||'').normalize('NFC').toLowerCase(),r=w.match(/(mũ|nón)(?:\s+[\p{L}]+){0,2}\s+của\s+/u);if(r){const k=r.index+r[0].length;o=CAST.find(z=>{const kz=bo(z);return w.startsWith(kz,k);})||null;}}}
  if(!o)o=T.filter(q=>q.i<m.index&&q.n!==n).map(q=>q.n).pop()||null;if(o&&o!==n)E.push({t:at(m.index),f:()=>deo(n,o)});}
 // 2. a hat flies onto a head: "chiếc mũ bay vút trúng đầu Cô Lan"
 const bayI=[];for(const m of lo.matchAll(/(mũ|nón)[^.!?,;:]{0,34}?(?<!\p{L})(bay|văng|rơi|rớt|lao|phóng)(?!\p{L})[^.!?]{0,22}?(trúng|vào|lên|xuống)\s+(đầu|người|mặt|tóc)\s+/gu)){const[a]=veu(m.index);if(gia(a,m.index))continue;const z=tenSau(m.index+m[0].length);if(!z)continue;bayI.push(m.index);
  const o=chuMu(m.index,m.index+m[0].length);if(!o||o==='?')continue;const h=muChu(kb,o),ti=at(m.index+m[0].length);
  const b=(tl.bay||[]).find(q=>q.ci===ci&&q.t>=v-.05&&q.t<=het+.05&&(q.ai===z||!q.ai)&&VAT[q.id]&&/mũ|nón/.test(VAT[q.id].ten+' '+(VAT[q.id].goi||[]).join(' ')));
  if(b){b.id=vatMuBay(h);E.push({t:b.t-(b.TF||.5),f:()=>thao(o)});E.push({t:b.t,f:()=>deo(z,o)});}else E.push({t:ti,f:()=>deo(z,o)});}
 // 3. putting a hat on: "Bé Na đội nhầm mũ của Ông Nội", "vớ chiếc mũ len của Ông Nội đội lên", "Thằng Bự đội mũ lên"
 for(const m of lo.matchAll(/(?<!\p{L})(đội|úp|chụp)(?!\p{L})/gu)){const[a,b]=veu(m.index);if(gia(a,m.index)||!/(mũ|nón)/.test(lo.slice(a,b)))continue;if(/(đổi|tráo)\s+(chiếc\s+|cái\s+)?(mũ|nón)/.test(lo.slice(a,b)))continue;
  const cl=lo.slice(a,b),hm=cl.search(/(mũ|nón)/)+a,o=chuMu(Math.min(hm,m.index),b);if(!o||o==='?')continue;
  let w=null;const ld=lo.slice(m.index,b).match(/lên đầu\s+/);if(ld)w=tenSau(m.index+ld.index+ld[0].length);
  if(!w){const bi=lo.slice(a,m.index).search(/(?<!\p{L})bị(?!\p{L})/u);const O=T.filter(q=>q.i>=a&&q.i<(bi>=0?a+bi:m.index)&&!/của\s+$/.test(lo.slice(Math.max(a,q.i-6),q.i)));if(bi>=0&&!O.length)continue;w=O.length?O[O.length-1].n:null;}
  if(!w&&noi&&!T.some(q=>q.i>=a&&q.i<b))w=/^\s*(tớ|tôi|mình|em|con|cháu)/.test(lo.slice(a,m.index))?noi:null;
  if(w&&o!==w)E.push({t:at(m.index),f:()=>deo(w,o)});}
 // 4. "anh đang đội nhầm mũ của em": the one called by name wears the speaker's hat, already in the line before so the reveal shows it
 if(noi){const m=lo.match(/đội nhầm\s+(chiếc\s+|cái\s+)?(mũ|nón)\s+của\s+(em|tớ|mình|tôi|con|cháu)(?!\p{L})/u);if(m){const w=T.map(q=>q.n).find(n=>n!==noi);if(w){deo(w,noi);const t0=S.truoc&&S.truoc.ci===ci?S.truoc.v:v;if(P[w]&&P[w].muT)insT(P[w].muT,[Math.max(0,t0-.02),muId(w)]);}}}
 // 5. hats off: "những chiếc mũ đồng loạt tuột ra", "cởi mũ"
 for(const m of lo.matchAll(/(mũ|nón)[^.!?]{0,26}?(?<!\p{L})(tuột|rơi|văng|bay|rớt|lột)\s*(ra|mất|khỏi|xuống)(?!\p{L})|(?<!\p{L})(cởi|tháo|bỏ|lột)\s+(chiếc\s+|cái\s+)?(mũ|nón)/gu)){if(bayI.some(i=>Math.abs(i-m.index)<4))continue;const[a,b]=veu(m.index);if(gia(a,m.index))continue;const se=lo.slice(Math.max(0,a-40),b);
  if(/tất cả|đồng loạt|(?<!\p{L})mọi(?!\p{L})|cả đám|những chiếc|các chiếc|ai nấy/u.test(se)){E.push({t:at(m.index+m[0].length*.6),f:()=>{for(const z of CAST)S.deo[z]=null;S.vua=null;}});continue;}
  const o=chuMu(m.index,b),w=T.filter(q=>q.i>=a&&q.i<m.index).map(q=>q.n).pop();E.push({t:at(m.index),f:()=>{if(w)S.deo[w]=null;else if(o&&o!=='?')thao(o);}});}
 E.sort((a,b)=>a.t-b.t);for(const e of E){e.f();dat(e.t);}
 if(tam){S.deo=luu;S.vua=vua0;dat(Math.max(v,het-.08));}
 S.truoc={v,ci};}

// ---------------- STORY PLAN (KẾ HOẠCH) ----------------
// One AI call reads the whole script and writes a plan that the user can edit on the web page before rendering; the director
// follows it, and the keyword rules stay the fallback for anything the plan leaves out. Every field is optional:
// {vai:{Name:{mu:0|4|8|16|512|1024, mau:'#rrggbb', kinh:0|1|2}},            cast looks picked from the library (hat bit, hat colour, glasses)
//  thu:[{ten:'Con Mực', loai:'cho'|'meo', chu:Name}],                       pets
//  do:[{ma, ten, mu:bit, chu} | {ma, ten, id:VAT id, chu}],                 main story props (hats by bit, others from the catalog) and owner
//  canh:[{c:scene index, dat:[VAT ids]}],                                   set dressing per scene (trees, stalls)
//  dong:[{i:line, khung:[names], dien:[{ai, cu, e}], troi:'mua'|'gio'|'nang'|'khong', the:0,
//         do:[{ma, o:'dau'|'tay'|'bay'|'dat', ai, tam:1}]}]}                 per line: who is framed, acting, weather, cards, prop state
// A prop state holds from its line on ("bay" = flies to ai and lands on the head); tam:1 makes it last for that line only (a flashback).
const KH_MU=[0,4,8,16,512,1024],KH_TROI={mua:'mua_troi',gio:'gio',nang:'nang'},KH_E=new Set(['cuoi','gian','ngac','buon','khoc','het','vua','lanh','n','chong','tim','ngai','ngu','dien','uam']);
const KH_MAU={4:['#3a8ae8','#1f4c9e'],8:['#ff6f9e','#b0386a'],16:['#6a4a3a','#2a1a14'],512:['#eadba0','#a8925a'],1024:['#f4f4f4','#e53935']};
const khToi=c=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.substr(i,2),16)*.62).toString(16).padStart(2,'0')).join('');
function chuanKH(r,kb){if(!r||typeof r!=='object')return null;const names=Object.keys(kb.vai),N=kb.loi.length;
 const ten=x=>{const k=bo(String(x||''));return k?names.find(n=>bo(n)===k)||null:null;},mau=x=>/^#[0-9a-f]{6}$/i.test(String(x||''))?String(x).toLowerCase():null;
 const kh={vai:{},thu:[],do:[],canh:[],dong:{},mu:false};
 for(const[k,v]of Object.entries(r.vai&&typeof r.vai==='object'?r.vai:{})){const n=ten(k);if(!n||!v)continue;const q={};if(v.mu!==undefined&&v.mu!==null&&KH_MU.includes(+v.mu))q.mu=+v.mu;const m=mau(v.mau);if(m)q.mau=m;if(v.kinh!==undefined&&[0,1,2].includes(+v.kinh))q.kinh=+v.kinh;if(Object.keys(q).length)kh.vai[n]=q;}
 for(const t of(Array.isArray(r.thu)?r.thu:[]).slice(0,3)){const nm=String(t&&t.ten||'').trim().slice(0,30);if(!nm||ten(nm)||kh.thu.some(q=>bo(q.ten)===bo(nm)))continue;kh.thu.push({ten:nm,loai:t.loai==='meo'?'meo':'cho',chu:ten(t.chu)});}
 const thuTen=x=>{const k=bo(String(x||''));const t=kh.thu.find(q=>bo(q.ten)===k);return t?t.ten:null;},ai=x=>ten(x)||thuTen(x);
 const ma=new Set();for(const d of(Array.isArray(r.do)?r.do:[]).slice(0,12)){const m=String(d&&d.ma||'').trim().slice(0,30);if(!m||ma.has(m))continue;const q={ma:m,ten:String(d.ten||m).slice(0,40),chu:ai(d.chu)};
  if(+d.mu&&KH_MU.includes(+d.mu))q.mu=+d.mu;else if(d.id&&VAT[d.id])q.id=d.id;else continue;const c=mau(d.mau);if(c)q.mau=c;ma.add(m);kh.do.push(q);if(q.mu)kh.mu=true;}
 for(const c of(Array.isArray(r.canh)?r.canh:[])){const ci=Math.round(+(c&&c.c));if(!(ci>=0&&ci<kb.canh.length))continue;const ok=new Set(dsDungCanhAI().map(x=>x.id)),dat=(Array.isArray(c.dat)?c.dat:[]).filter(id=>ok.has(id)).slice(0,4);if(dat.length)kh.canh.push({c:ci,dat});}
 for(const l of(Array.isArray(r.dong)?r.dong:[])){const i=Math.round(+(l&&l.i));if(!(i>=0&&i<N))continue;const q={};
  const kk=(Array.isArray(l.khung)?l.khung:[]).map(ten).filter(Boolean);if(kk.length)q.khung=[...new Set(kk)].slice(0,3);
  const di=(Array.isArray(l.dien)?l.dien:[]).map(d=>({ai:ten(d&&d.ai),cu:d&&CUCHI[d.cu]?d.cu:null,e:d&&KH_E.has(d.e)?d.e:null})).filter(d=>d.ai&&(d.cu||d.e));if(di.length)q.dien=di;
  if(KH_TROI[l.troi]||l.troi==='khong')q.troi=l.troi;if(l.the===0||l.the===false)q.the=0;
  const dd=(Array.isArray(l.do)?l.do:[]).map(x=>({ma:String(x&&x.ma||''),o:['dau','tay','bay','dat'].includes(x&&x.o)?x.o:null,ai:ai(x&&x.ai),tam:x&&x.tam?1:0})).filter(x=>ma.has(x.ma)&&x.o&&(x.o==='dat'||x.ai));if(dd.length)q.do=dd;
  if(Object.keys(q).length)kh.dong[i]=q;}
 return kh;}
// set dressing the plan may place: fruit trees and standing props, never the internal break-apart meshes
function dsDungCanhAI(){return Object.entries(VAT).filter(([k,v])=>(k.startsWith('cay_')||v.cam==='dat')&&!/(_vo$|^tau_|^tien_cay$|^tuong_|_pha$|^tu_xich$)/.test(k)).map(([id,v])=>({id,ten:v.ten}));}
// before the timeline: cast looks and set dressing (scene indexes count scenes after the time-of-day split)
function khTruocKB(kb){const kh=kb.kh;
 for(const[n,q]of Object.entries(kh.vai)){const B=VAI[kb.vai[n]];if(!B)continue;const id=kb.vai[n]+'~kh'+(q.mu??'x')+(q.mau||'')+(q.kinh??'x');
  if(!VAI[id]){let pk=B.pk||0;if(q.mu!==undefined)pk=(pk&~MU_KHOI)|q.mu;if(q.kinh!==undefined)pk=(pk&~3)|q.kinh;
   VAI[id]={...B,id,goi:[],tu:1,pk,tocK:q.mu!==undefined&&q.mu!==4&&B.tocK===6?13:B.tocK,pkA:q.mau?[q.mau,khToi(q.mau)]:B.pkA};}kb.vai[n]=id;}
 for(const c of kh.canh){const C=kb.canh[c.c];if(C)C.dat=[...new Set([...(C.dat||[]),...c.dat])].slice(0,4);}}
// after the keyword timeline is built: the plan wins on the lines it covers
function keHoachKB(kb,tl){const kh=kb.kh,N=[...tl.noi].sort((a,b)=>a.t-b.t),W_={};
 N.forEach((n,k)=>{const ci=tl.canh.findIndex(c=>n.t>=c.t0-1e-6&&n.t<c.t1);if(ci<0||W_[n.i])return;const t1=k+1<N.length?N[k+1].t:tl.T;W_[n.i]={t0:n.t,t1:Math.min(t1,tl.canh[ci].t1),ci};});
 const evAt=(p,t)=>{let e=null;for(const x of p.ev){if(x.t>t)break;e=x;}return e;};
 for(const[i,l]of Object.entries(kh.dong)){const w=W_[i];if(!w)continue;const P=tl.canh[w.ci].P;
  // acting: the planned pose holds for the whole line (nothing else overrides it), then whatever was going on comes back
  for(const d of l.dien||[]){const p=P[d.ai];if(!p||!p.cho)continue;
   if(d.cu){p.ev.sort((a,b)=>a.t-b.t);const af=evAt(p,w.t1);p.ev=p.ev.filter(e=>!(e.t>=w.t0-.08&&e.t<w.t1));insT(p.ev,{t:w.t0-.03,cu:[d.cu],kh:1},'t');
    if(!p.ev.some(e=>e.t>=w.t1&&e.t<w.t1+.06))insT(p.ev,{t:w.t1,cu:af?[...af.cu]:[],cat:af&&af.cat},'t');}
   if(d.e){p.mat.sort((a,b)=>a[0]-b[0]);const pe=matLuc(p,w.t1);p.mat=p.mat.filter(q=>!(q[0]>=w.t0-.06&&q[0]<w.t1));insT(p.mat,[w.t0-.02,d.e]);insT(p.mat,[w.t1,pe]);}}
  // framing: every shot that mostly sits in this line shows the planned people
  if(l.khung)for(const s of tl.shots){if(s.ci!==w.ci||s.vb||['ket','phan','sieu','dung'].includes(s.k))continue;const ov=Math.min(s.t1,w.t1)-Math.max(s.t0,w.t0);if(ov<=(s.t1-s.t0)*.5)continue;if(!(s.ai||[]).some(n=>l.khung.includes(n))){s.ai=[...l.khung];s.khKhung=1;}}
  if(l.troi){tl.tt=tl.tt||[];if(l.troi==='khong')tl.tt=tl.tt.filter(q=>!(q.ci===w.ci&&q.t0>=w.t0-.3&&q.t0<w.t1));
   else{const k=KH_TROI[l.troi],t0=Math.max(0,w.t0-.15),t1=w.t1+1.4,pv=tl.tt.find(q=>q.ci===w.ci&&q.k===k&&t0<=q.t1+.35);if(pv)pv.t1=Math.max(pv.t1,t1);else tl.tt.push({k,ci:w.ci,t0,t1});}}
  if(l.the===0&&tl.the)tl.the=tl.the.filter(q=>!(q.ci===w.ci&&q.t0>=w.t0-.1&&q.t0<w.t1));}
 if(kh.do.length)khDoKB(kb,tl,W_);}
// story props: walk the lines, keep each prop's state, then write hats (muT tracks, pet hats), held props and flights
function khDoKB(kb,tl,W_){const kh=kb.kh,ord=Object.keys(W_).map(Number).sort((a,b)=>a-b),D={};
 for(const d of kh.do){D[d.ma]=d;if(d.mu){const V=d.chu&&VAI[kb.vai[d.chu]];d.h={bit:d.mu,c:d.mau?[d.mau,khToi(d.mau)]:V&&((V.pk||0)&MU_KHOI)===d.mu?muChu(kb,d.chu).c:KH_MAU[d.mu]};}}
 const thu=n=>kh.thu.find(q=>q.ten===n),dat=(st,ma,q)=>{if(q.o==='dau'&&q.ai)for(const[m,x]of Object.entries(st))if(m!==ma&&x.o==='dau'&&x.ai===q.ai&&D[m].mu)st[m]={o:'dat',ai:null};st[ma]=q;};
 let st={};for(const d of kh.do)st[d.ma]=d.chu&&d.mu&&!thu(d.chu)?{o:'dau',ai:d.chu}:{o:'dat',ai:null};
 const SN={},fly=[];
 for(const i of ord){const l=kh.dong[i],ln={...st},pm={...st};
  for(const x of(l&&l.do)||[]){const q={o:x.o==='bay'?'dau':x.o,ai:x.o==='dat'?null:x.ai};if(x.o==='bay')fly.push({i,ma:x.ma,tu:st[x.ma]&&st[x.ma].ai,ai:x.ai});dat(ln,x.ma,q);if(!x.tam)dat(pm,x.ma,q);}
  const h={},t={};for(const[m,q]of Object.entries(ln)){if(!q.ai)continue;if(q.o==='dau'&&D[m].mu)h[q.ai]=m;if(q.o==='tay')(t[q.ai]=t[q.ai]||[]).push(m);}SN[i]={h,t};st=pm;}
 const chuMu=new Set(kh.do.filter(d=>d.mu&&d.chu).map(d=>d.chu)),dung=new Set(chuMu);for(const i of ord)for(const n of Object.keys(SN[i].h))dung.add(n);
 // flights first: they set when a hat changes heads
 const flyT={};for(const f of fly){const w=W_[f.i],d=D[f.ma],P=tl.canh[w.ci].P,L=w.t1-w.t0,t=w.t0+Math.max(.18,Math.min(L-.15,L*.55)),id=d.mu?vatMuBay(d.h):d.id;if(!id||!VAT[id])continue;
  tl.bay=(tl.bay||[]).filter(b=>!(b.ci===w.ci&&b.t>=w.t0&&b.t<w.t1&&(String(b.id).startsWith('mu_bay_')||b.id===id)));
  flyT[f.i+'|'+f.ai]=t;if(!P[f.ai]||!P[f.ai].cho)continue;const src=f.tu&&P[f.tu]&&P[f.tu].cho?f.tu:null,sL=src&&Math.abs(P[src].cho.x-P[f.ai].cho.x)>.05?Math.sign(P[f.ai].cho.x-P[src].cho.x):1;
  tl.bay.push({k:'bay',ci:w.ci,t,id,sz:d.mu?.34:.4,ai:f.ai,tu:'ben',sL,TF:.5,so:1,kh:1});}
 tl.bay&&tl.bay.sort((a,b)=>a.t-b.t);
 tl.canh.forEach((C,ci)=>{const L=ord.filter(i=>W_[i].ci===ci);if(!L.length)return;
  for(const[n,p]of Object.entries(C.P)){if(!p.cho)continue;
   if(dung.has(n)){p.muT=[];let last;L.forEach((i,k)=>{const m=SN[i].h[n]||null;if(m===last)return;const t=k===0?C.t0-.01:flyT[i+'|'+n]??W_[i].t0-.02;last=m;
     insT(p.muT,[t,m?muVaiId(p.vai,D[m].h):chuMu.has(n)?muVaiId(p.vai,null):p.vai]);});}
   let had=[];L.forEach((i,k)=>{const now=(SN[i].t[n]||[]).map(m=>D[m].mu?vatMuBay(D[m].h):D[m].id).filter(id=>id&&VAT[id]),t=k===0?C.t0:W_[i].t0;
    if(now[0]!==had[0])insT(p.vat,[t+(now[0]?.05:0),now[0]||null]);had=now;});}
  // pets: a pet that wears a hat in this scene is on set, and its hat follows the plan line by line
  for(const pt of kh.thu){const id=pt.loai,wear=L.filter(i=>SN[i].h[pt.ten]);let o=tl.dan.find(q=>q.ci===ci&&q.pet&&q.id===id);
   if(!o&&wear.length&&VAT[id]){const ow=pt.chu&&C.P[pt.chu]&&C.P[pt.chu].cho?pt.chu:Object.keys(C.P).find(n=>C.P[n].cho);if(ow){const f=C.P[ow].cho.x>0?-1:1;o={ci,id,t:Math.max(C.t0,W_[wear[0]].t0-.05),x:C.P[ow].cho.x+f*.58,z:C.P[ow].cho.z+.14,se:.35,f,puf:0,pet:1,ai:ow};tl.dan.push(o);}}
   if(!o)continue;o.mu=[];let last;L.forEach((i,k)=>{const m=SN[i].h[pt.ten]||null;if(m===last)return;last=m;o.mu.push([k===0?C.t0:flyT[i+'|'+pt.ten]??W_[i].t0-.02,m?D[m].h:null]);});}});}
