/* MÁY DIỄN NGƯỜI QUE – Chuyện du học.
   Một file dùng chung cho máy dựng video (GitHub) và xem trước trên trang web.
   KC.parse(chữ) -> kịch bản; KC.build(kịch bản, độ dài lời) -> dòng thời gian; KC.draw(g, dòng thời gian, giây). */
(function () {
'use strict';
const INK = '#1f1b1a', PAPER = '#faf7f0', RED = '#d8432b', GREEN = '#1f7a4a', YEL = '#f5b82e', BLUE = '#3b7fb5';
const W = 1080, H = 1920, PY = 250, PH = 1350, WW = 2420, WH = 1351;
let FT = '"KC Chu", Montserrat, Inter, Arial, sans-serif';

/* ================= tiện ích ================= */
const bo = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ez = x => { x = cl(x); return x * x * (3 - 2 * x); };
const back = x => { x = cl(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a + (b - a) * k;
const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const nhanCua = (o, ten) => { if (!o || !ten) return ''; const b = bo(ten).trim(); for (const k in o) if (bo(k).trim() === b) return o[k]; return ''; };
const has = (t, w) => new RegExp('(^|[^a-z0-9])(' + w + ')(?![a-z0-9])').test(t);

/* ================= BỐI CẢNH ================= */
// fx: giữa sân khấu, gy: mặt đất, s: cỡ người, tint: ánh sáng phủ lên người, amb: tiếng nền
const NEN = {
  nha_que: { ten: 'Sân nhà quê', k: 'nhà quê|sân nhà|quê nhà|ở nhà|về nhà|ở quê|gia đình|bố mẹ|làm ruộng|giấc mơ', fx: 1120, gy: 1225, s: 1.5, amb: 'que' },
  nha_que_tet: { ten: 'Nhà quê ngày Tết', k: 'tết|giao thừa|năm mới|hoa đào', fx: 960, gy: 1235, s: 1.5, amb: 'que' },
  san_khau: { ten: 'Sân khấu tối', k: 'sân khấu|sân khấu tối|ánh đèn sân khấu|đèn rọi', fx: 1210, gy: 1180, s: 1.5, amb: 'phong' },
  lang_que: { ten: 'Cổng làng chiều', k: 'đầu ngõ|cổng làng|làng quê|cánh đồng|đường làng|làng|rời quê|lên đường|lời nhắn gửi', fx: 1180, gy: 1225, s: 1.45, tint: 'rgba(255,170,60,.10)', amb: 'que' },
  phong_khach: { ten: 'Phòng khách nhà mình', k: 'phòng khách|mâm cơm|bữa cơm|trong nhà|cơm tối|gian nhà|tủ cũ|chiếc tủ|mở tủ|dành dụm', fx: 900, gy: 1290, s: 1.55, tint: 'rgba(255,170,70,.12)', amb: 'phong' },
  phong_ngu: { ten: 'Phòng ngủ đêm', k: 'phòng ngủ|nửa đêm|mất ngủ|đêm khuya', fx: 1150, gy: 1300, s: 1.5, tint: 'rgba(40,80,170,.22)', amb: 'dem' },
  ky_tuc_xa: { ten: 'Ký túc xá', k: 'ký túc xá|ký túc|kí túc xá|ktx|phòng trọ|cùng phòng|giường tầng|đồng lương|tháng lương|tiền lương|cuộc điện thoại|gọi điện', fx: 1240, gy: 1285, s: 1.5, tint: 'rgba(255,190,100,.08)', amb: 'phong' },
  xom_tro: { ten: 'Xóm trọ', k: 'xóm trọ|khu trọ|dãy trọ', fx: 1330, gy: 1260, s: 1.45, tint: 'rgba(255,170,70,.10)', amb: 'pho' },
  van_phong: { file: 'van_phong_trong', ten: 'Văn phòng du học', k: 'trung tâm|văn phòng|tư vấn|nộp tiền|đặt cọc|hợp đồng|hồ sơ|công ty', fx: 1700, gy: 1255, s: 1.5, amb: 'phong' },
  xuong_dai_loan: { ten: 'Xưởng ở Đài Loan', k: 'xưởng|nhà máy|công xưởng|tăng ca|tan ca|ca đêm|làm thêm|đi làm|xưởng đài loan', fx: 1180, gy: 1265, s: 1.5, tint: 'rgba(50,90,90,.22)', amb: 'xuong' },
  xuong_nhat: { ten: 'Xưởng lắp ráp ở Nhật', k: 'xưởng nhật|ở nhật|nhật bản|lắp ráp|dây chuyền', fx: 1230, gy: 1275, s: 1.5, tint: 'rgba(40,70,100,.24)', amb: 'xuong' },
  benh_vien: { ten: 'Bệnh viện', k: 'bệnh viện|nhập viện|bác sĩ|phòng khám', fx: 1760, gy: 1270, s: 1.5, tint: 'rgba(90,190,180,.10)', amb: 'phong' },
  bo_song: { file: 'bo_ke_ngang', ten: 'Bờ sông đêm', k: 'bờ sông|bờ kè|bờ hồ|bờ biển|một mình trong đêm', fx: 1050, gy: 1225, s: 1.5, tint: 'rgba(40,60,140,.30)', amb: 'dem' },
  quan_an: { file: 'quan_nhau', ten: 'Quán ăn vỉa hè', k: 'quán nhậu|vỉa hè|quán ăn việt|quán cóc', fx: 900, gy: 1320, s: 1.5, tint: 'rgba(80,50,120,.20)', amb: 'pho' },
  nha_kho: { file: 'kho_hang', ten: 'Nhà kho', k: 'nhà kho|kho hàng|bốc vác', fx: 1150, gy: 1310, s: 1.5, tint: 'rgba(50,40,40,.28)', amb: 'xuong' },
  // vẽ bằng code
  san_bay: { ve: 1, ten: 'Sân bay', k: 'sân bay|ra sân bay|tiễn đi|ngày đi|cất cánh|ngày bay', fx: 1210, gy: 1240, s: 1.5, amb: 'san_bay' },
  may_bay: { ve: 1, ten: 'Bầu trời, máy bay', k: 'máy bay|chuyến bay|bầu trời|bay qua|trên máy bay', fx: 1210, gy: 1700, s: 1.5, amb: 'may_bay' },
  cua_hang: { ve: 1, ten: 'Cửa hàng tiện lợi', k: 'cửa hàng tiện lợi|cửa hàng|mua đồ|siêu thị|tiện lợi', fx: 1150, gy: 1250, s: 1.5, amb: 'phong' },
  lop_hoc: { ve: 1, ten: 'Lớp học', k: 'lớp học|giảng đường|trường học|đến trường|lên lớp|thầy giáo|cô giáo|học tiếng|đại học', fx: 1180, gy: 1250, s: 1.5, amb: 'phong' },
  pho_dai: { ve: 1, ten: 'Phố đêm Đài Loan', k: 'phố đài loan|phố đài|phố đêm đài loan|chợ đêm|đài bắc|đài loan|đất khách|xứ người', fx: 1210, gy: 1245, s: 1.5, tint: 'rgba(70,50,140,.08)', amb: 'pho' },
  pho_viet: { ve: 1, ten: 'Phố Việt Nam', k: 'phố|phố xá|phố phường|đường phố|ngoài phố|ra phố|góc phố|con phố|dãy phố|mặt phố|thành phố|ngoài đường|ngõ|ngõ phố|ngõ nhỏ|con ngõ|trong ngõ|hà nội|sài gòn|hải phòng', fx: 1210, gy: 1245, s: 1.5, tint: 'rgba(255,190,120,.06)', amb: 'pho' },
  cho: { ve: 1, ten: 'Chợ dân sinh', k: 'chợ|chợ dân sinh|chợ cóc|chợ phiên|chợ quê|sạp chợ|hàng chợ|ra chợ|đi chợ|ngoài chợ|trong chợ|bán hàng ở chợ|bán rau', fx: 1210, gy: 1245, s: 1.5, tint: 'rgba(255,190,120,.05)', amb: 'pho' },
  cong_truong: { ve: 1, ten: 'Công trường', k: 'công trường|công trình|xây dựng|phụ hồ|làm hồ|thợ xây|thợ hồ|giàn giáo|đổ bê tông|khuân gạch', fx: 1210, gy: 1245, s: 1.5, tint: 'rgba(255,200,120,.05)', amb: 'xuong' },
  tra_da: { ve: 1, ten: 'Quán trà đá', k: 'quán trà đá|trà đá|hàng nước|quán nước|quán nước vỉa hè|hàng trà đá|ghế nhựa|gốc cây', fx: 1210, gy: 1245, s: 1.5, tint: 'rgba(255,190,120,.06)', amb: 'pho' },
  bep_quan: { ve: 1, ten: 'Bếp quán ăn', k: 'bếp quán ăn|bếp|rửa bát|rửa chén|nhà hàng|quán ăn|phụ bếp', fx: 1150, gy: 1260, s: 1.5, amb: 'bep' },
};

/* ================= NHÂN VẬT ================= */
const DANG = {
  nam: { toc: 'dung', ao: '#d8432b', quan: '#2f4a6b', giong: 'Hải Đăng' },
  me: { toc: 'bui', tocMau: '#4b4542', ao: '#8d5a86', quan: '#2d2a33', nu: 1, gia: 1, giong: 'Đoan Trang' },
  bo: { toc: 'ngan', tocMau: '#77706b', ao: '#5f7f58', quan: '#3d3a38', ria: 1, gia: 1, giong: 'Xuân Vĩnh' },
  ba: { toc: 'bui', tocMau: '#d9d4cf', ao: '#7a5540', quan: '#2d2a33', nu: 1, gia: 1, giong: 'Ngọc Linh' },
  ong: { toc: 'hoi', tocMau: '#d9d4cf', ao: '#8b8170', quan: '#3d3a38', ria: 1, gia: 1, giong: 'Thanh Bình' },
  co: { toc: 'non', ao: '#f0b93a', cham: RED, quan: '#2d2a33', nu: 1, giong: 'Trúc Ly' },
  em_gai: { toc: 'haibim', ao: '#f08fa6', quan: '#4f6fa3', nu: 1, be: .78, giong: 'Quỳnh Anh' },
  ban_nam: { toc: 'mu', muMau: BLUE, ao: '#e88b3a', quan: '#3d4656', giong: 'Quốc Tuấn' },
  ban_nu: { toc: 'dai', tocMau: '#3a2a24', ao: '#57b0a0', quan: '#3d4656', nu: 1, giong: 'Ngọc Huyền' },
  tu_van: { toc: 're', ao: '#f7f7f4', quan: '#23334d', cavat: '#2046aa', giong: 'Minh Đức' },
  tu_van_nu: { toc: 'bob', ao: '#f7f7f4', quan: '#23334d', cavat: RED, nu: 1, giong: 'Mai Anh' },
  thay: { toc: 're', tocMau: '#4b4542', ao: '#6b7f9e', quan: '#2f3440', kinh: 1, giong: 'Phạm Tuyên' },
  co_giao: { toc: 'bob', ao: '#4b79b8', quan: '#2f3440', kinh: 1, nu: 1, giong: 'Ngọc Huyền' },
  chu: { toc: 'hoi', ao: '#4b5563', quan: '#2b2f38', ria: 1, giong: 'Phạm Tuyên' },
  cho_vang: { cho: 1, long: '#e3a43f', bung: '#f8e2b0', tai: '#b06d24', vong: RED, be: .86, giong: 'Minh Đức' },
  cho_muc: { cho: 1, long: '#3f3735', bung: '#9a887b', tai: '#221d1c', vong: '#2f7fd0', be: .9, giong: 'Thiền Tâm Đức' },
  nhan_vien: { toc: 'mu', muMau: '#3f8f6b', ao: '#3f8f6b', quan: '#3d4656', giong: 'Adam bựa' },
  giang_ho: { toc: 'troc', tocMau: '#3b3633', ao: '#26262b', quan: '#1d1d22', kinhDen: 1, dayVang: 1, seo: 1, giong: 'Thanh Bình' }, // người đòi nợ, cho vay nặng lãi
};
const VAI = [['cho muc|muc|cho den', 'cho_muc'], ['cho vang|vang|cho|cun', 'cho_vang'], ['em gai|be gai|chau be|con gai nho', 'em_gai'], ['ba noi|ba ngoai|ba cu|^ba$', 'ba'], ['ong noi|ong ngoai|ong cu|^ong$', 'ong'],
  ['nu tu van|chi tu van|co tu van', 'tu_van_nu'], ['tu van|anh tu van|giam doc|trung tam', 'tu_van'], ['co giao|giang vien nu', 'co_giao'], ['thay|giang vien|giao su', 'thay'],
  ['doi no|giang ho|chu no|xa hoi den|dan anh|cho vay nang lai|tin dung den', 'giang_ho'], ['ong chu|chu quan|chu xuong|quan doc|sep|moi gioi', 'chu'], ['nhan vien|thu ngan|phuc vu', 'nhan_vien'],
  ['me|ma|u', 'me'], ['bo|ba|cha|thay u', 'bo'], ['co tam|co hang xom|hang xom|ba tam|thim|di|co', 'co'],
  ['ban nu|ban gai|chi|lan|hoa|mai|huong|linh|trang|thao|ngoc|nhung|yen|vy', 'ban_nu'], ['nam|em|toi|con|hien|bac', 'nam'], ['ban|tuan|hung|dung|anh|long|minh|duc|tung|nguoi di truoc', 'ban_nam']];
function dangCua(ten) {
  const b = bo(ten).trim();
  if (/^bà/i.test(ten.trim())) return b.includes('tam') ? 'co' : 'ba';
  if (/^ba$/i.test(ten.trim())) return 'bo';
  for (const [k, v] of VAI) if (has(b, k.replace(/\^|\$/g, ''))) return v;
  return hash(b) % 2 ? 'ban_nam' : 'ban_nu';
}

/* ================= TỪ KHOÁ: cảm xúc, hành động, đồ vật, cỡ cảnh ================= */
// viết CÓ DẤU để không nhầm "cuối" với "cười", "về" với "vé"
const CAM = [['khóc|rơi nước mắt|nước mắt|nghẹn|nức nở|rưng rưng', 'khoc'], ['cười|vui|hạnh phúc|phấn khởi|mừng|tươi|tự hào', 'cuoi'], ['buồn|tủi thân|tủi|thất vọng|nhớ nhà|cô đơn|chán nản|chán', 'buon'], ['lo|lo lắng|băn khoăn|bối rối|sợ|hoảng|run|ngại', 'lo'],
  ['giận|cáu|tức|quát|bực', 'gian'], ['ngạc nhiên|bất ngờ|giật mình|hét|sốc', 'ngac'], ['mệt|mệt mỏi|kiệt sức|uể oải', 'met'], ['thương|ấm áp|ấm|dịu dàng|nhẹ nhàng|trăn trở', 'am'], ['nghiêm|nghiêm túc|lạnh', 'nghiem'], ['bình thường|thường', 'thuong']];
const HANH = [['đi vào|bước vào|chạy vào', 'vao'], ['đi ra|bước ra|rời đi|quay đi|chạy ra', 'ra'], ['mở tủ|mở chiếc tủ|mở hòm|lục tủ', 'motu'], ['đếm tiền|cầm tiền|đếm đi', 'demtien'], ['đưa tiền|dúi tiền|dúi vào tay|đưa phong bì|giao tiền', 'duatien'],
  ['nhận tiền|nhận phong bì', 'nhan'], ['gọi điện|nghe điện thoại|nghe máy|gọi về|gọi điện thoại', 'goidien'], ['xem điện thoại|bấm điện thoại|lướt điện thoại|cầm điện thoại|nhìn điện thoại|nhắn tin|lướt app|bấm app|xem app|xem kèo|lướt mạng', 'xemdt'], ['ngồi xem điện thoại|ngồi bấm điện thoại|ngồi lướt điện thoại|ngồi nhìn điện thoại|ngồi nhắn tin|ngồi xem kèo|ngồi lướt app', 'ngoidt'], ['dắt xe|dắt xe máy|dắt chiếc xe|giữ xe|vịn xe', 'datxe'], ['dắt xe đi|dắt xe ra|đẩy xe đi|dắt xe máy đi', 'datxedi'], ['kéo vali|xách vali|kéo va li', 'keovali'], ['kéo vali đi|kéo vali chạy', 'keovalidi'], ['vẫy tay|vẫy|tạm biệt', 'vay'], ['ôm đầu|vò đầu', 'omdau'], ['ôm nhau|ôm con|ôm mẹ|ôm chầm|ôm', 'om'],
  ['cúi đầu|cúi mặt|gằm mặt', 'cuidau'], ['bật khóc|khóc|lau nước mắt|gạt nước mắt|rơm rớm', 'khoc'], ['học bài|đọc sách|mở sách|học', 'hoc'], ['đọc hồ sơ|xem giấy|ký giấy|đọc hợp đồng|cầm giấy|đọc thư|ký hợp đồng', 'doc'], ['ăn mì|ăn cơm|ăn', 'an'],
  ['rửa bát|rửa chén', 'ruabat'], ['bốc vác|khuân|bê thùng|bê đồ|bưng đồ|vác', 'vac'], ['quét nhà|quét sân|quét dọn|lau nhà|cầm chổi', 'quet'], ['làm việc|làm máy|lắp ráp|tăng ca|đứng máy', 'lamviec'], ['chỉ tay|chỉ vào', 'chitay'], ['khoanh tay', 'khoanhtay'], ['chống nạnh', 'chongnanh'],
  ['nhảy cẫng|reo|mừng rỡ|giơ tay', 'mung'], ['giật mình', 'giatminh'], ['lắc đầu', 'lacdau'], ['gật đầu|gật gù', 'gatdau'], ['ngồi gục|gục đầu|gục', 'guc'], ['ngồi', 'ngoi'], ['xin lỗi|cúi người|cúi chào', 'cuinguoi'], ['nhìn xa|ngắm|nhìn trời|nhìn lên', 'nhinxa'], ['nhảy lên|nhảy', 'nhay'], ['đứng', 'dung'], ['đi bộ|đi dọc phố|đi dạo|đi', 'dibo'], ['chạy', 'chay']];
const VAT = [['sổ nợ|sổ vay|đi vay|khoản nợ|trả nợ|vay nợ', 'so_no'], ['phong bì', 'phong_bi'], ['vali mở|vali đồ ăn|vali của mẹ', 'vali_mo'], ['hũ ruốc|lọ ruốc|ruốc|giò|xúc xích', 'ruoc'], ['công thức', 'cong_thuc'], ['lá thư|tờ giấy|mảnh giấy|thư tay|thư', 'thu'], ['tiền|đồng lương|tháng lương', 'tien'], ['vé máy bay|tấm vé|vé', 've'], ['hộ chiếu|visa', 'ho_chieu'], ['hợp đồng|hồ sơ|giấy tờ|văn bản', 'giay'], ['vali|va li', 'vali'], ['điện thoại|cuộc gọi', 'dien_thoai'],
  ['sách|vở', 'sach'], ['bát mì|mì tôm|mì gói|mì', 'mi'], ['đồng hồ', 'dong_ho'], ['tờ lịch|lịch', 'lich'], ['ảnh gia đình|bức ảnh|tấm ảnh', 'anh'], ['chìa khóa|chìa khoá', 'chia_khoa'], ['xe máy|chiếc xe máy|con xe|xe ôm|xe số|xe ga', 'xe_may'], ['tấm bằng|bằng tốt nghiệp', 'bang']];
// khi máy tự đoán từ văn xuôi thì bỏ các từ quá chung (học, ăn, đi...) để khỏi diễn sai
const HANH_DOAN = HANH.map(([k, v]) => [k.split('|').filter(w => /\s/.test(w) || ['khóc', 'khuân', 'vẫy'].includes(w)).join('|'), v]).filter(x => x[0]);
const coDau = t => bo(t) !== t;
const tim = (ds, t) => { const x = String(t).normalize('NFC').toLowerCase(), d = coDau(x); let best = null, bi = 1e9, bl = 0; for (const [k, v] of ds) for (const w of k.split('|')) { const y = d ? w : bo(w), z = d ? x : bo(x), m = z.match(new RegExp('(^|[^\\p{L}])' + y + '(?![\\p{L}])', 'u')); if (m && (y.length > bl || (y.length === bl && m.index < bi))) { best = v; bl = y.length; bi = m.index; } } return best; };
const timNen = t => { const b = bo(t).split(/[,|]/)[0].trim(); for (const [id, n] of Object.entries(NEN)) if (bo(n.ten) === b || id === b.replace(/ /g, '_')) return id; return tim(Object.entries(NEN).map(([id, n]) => [n.k, id]), t); };

/* ================= ĐỌC KỊCH BẢN ================= */
const DAU = /^(KỂ|KE|DẪN|LỜI KỂ|NGƯỜI KỂ)\s*(?:\(([^)]*)\))?\s*:\s*(.*)$/i;
/* Hình AI vẽ kèm kịch bản:  HÌNH nồi cơm: <svg viewBox="0 0 600 600">…</svg>
   Tự đọc một phần nhỏ của SVG rồi vẽ bằng cọ của máy: không chạy mã, không tải gì từ ngoài. */
const HINH_CHO = ['rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'path', 'text'];
function docSvg(ma) {
  const goc = new DOMParser().parseFromString(ma, 'text/html').querySelector('svg'); if (!goc) return null;
  const so = (e, k, d = 0) => { const v = parseFloat(e.getAttribute(k)); return isFinite(v) ? v : d; }, vb = (goc.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number), kh = vb.length === 4 && vb.every(isFinite) && vb[2] > 0 && vb[3] > 0 ? vb : [0, 0, so(goc, 'width', 600) || 600, so(goc, 'height', 600) || 600], ds = [];
  const kieu = (e, cha) => { const o = { ...cha }, st = {}; (e.getAttribute('style') || '').split(';').forEach(x => { const [a, b] = x.split(':'); if (b) st[a.trim()] = b.trim(); }); for (const k of ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'font-size', 'font-weight', 'text-anchor']) { const v = st[k] || e.getAttribute(k); if (v) o[k] = v; } const op = parseFloat(st.opacity || e.getAttribute('opacity')); if (isFinite(op)) o.op = (o.op == null ? 1 : o.op) * op; const tf = e.getAttribute('transform'); if (tf) o.tf = [...(cha.tf || []), ...[...tf.matchAll(/(translate|rotate|scale|matrix)\s*\(([^)]*)\)/g)].map(m => [m[1], m[2].split(/[\s,]+/).filter(Boolean).map(Number)])].filter(x => x[1].every(isFinite)); return o; };
  const di = (e, cha, sau) => { if (ds.length >= 200 || sau > 12) return; const t = e.tagName.toLowerCase(), k = kieu(e, cha); if (t === 'svg' || t === 'g') { [...e.children].forEach(c => di(c, k, sau + 1)); return; } if (!HINH_CHO.includes(t)) return; const q = { t, k }; if (t === 'path') { q.d = e.getAttribute('d') || ''; } else if (t === 'polyline' || t === 'polygon') q.p = (e.getAttribute('points') || '').match(/-?[\d.]+/g)?.map(Number) || []; else if (t === 'text') { q.s = e.textContent.trim().slice(0, 60); q.x = so(e, 'x'); q.y = so(e, 'y'); q.giua = /middle|central/.test(e.getAttribute('dominant-baseline') || ''); } else for (const a of ['x', 'y', 'width', 'height', 'rx', 'ry', 'cx', 'cy', 'r', 'x1', 'y1', 'x2', 'y2']) q[a] = so(e, a); ds.push(q); };
  di(goc, { fill: '#000', stroke: 'none', 'stroke-width': '1' }, 0); return ds.length ? { kh, ds } : null; }
function veSvg(h) { const [vx, vy, vw, vh] = h.kh, z = Math.min(660 / vw, 620 / vh), mau = v => !v || v === 'none' || v === 'transparent' ? null : /^url/i.test(v) ? '#d9cfbb' : /^currentcolor$/i.test(v) ? INK : v; g.save(); g.scale(z, z); g.translate(-vx - vw / 2, -vy - vh / 2); g.lineJoin = 'round';
  for (const q of h.ds) { const k = q.k, f = mau(k.fill), st = mau(k.stroke); g.save(); if (k.op != null) g.globalAlpha *= cl(k.op); g.translate(j(.7) / z, j(.7) / z); for (const [a, v] of k.tf || []) { if (a === 'translate') g.translate(v[0] || 0, v[1] || 0); else if (a === 'scale') g.scale(v[0] || 1, v[1] || v[0] || 1); else if (a === 'rotate') { g.translate(v[1] || 0, v[2] || 0); g.rotate((v[0] || 0) * Math.PI / 180); g.translate(-(v[1] || 0), -(v[2] || 0)); } else if (v.length === 6) g.transform(...v); }
    g.fillStyle = '#888'; if (f) g.fillStyle = f; g.strokeStyle = INK; if (st) g.strokeStyle = st; g.lineWidth = Math.max(4 / z, parseFloat(k['stroke-width']) || 1); g.lineCap = k['stroke-linecap'] === 'butt' ? 'butt' : 'round';
    if (q.t === 'text') { g.font = `${/bold|[6-9]00/.test(k['font-weight'] || '') ? 800 : 600} ${parseFloat(k['font-size']) || 40}px ${FT}`; g.textAlign = k['text-anchor'] === 'middle' ? 'center' : k['text-anchor'] === 'end' ? 'right' : 'left'; g.textBaseline = q.giua ? 'middle' : 'alphabetic'; if (f) g.fillText(q.s, q.x, q.y); g.restore(); continue; }
    let d = new Path2D(); if (q.t === 'path') d = new Path2D(q.d); else if (q.t === 'rect') { const rr = Math.min(q.rx || q.ry || 0, Math.abs(q.width) / 2, Math.abs(q.height) / 2); d.roundRect(q.x, q.y, Math.abs(q.width), Math.abs(q.height), Math.max(0, rr)); } else if (q.t === 'circle') d.ellipse(q.cx, q.cy, Math.abs(q.r), Math.abs(q.r), 0, 0, 7); else if (q.t === 'ellipse') d.ellipse(q.cx, q.cy, Math.abs(q.rx), Math.abs(q.ry), 0, 0, 7); else if (q.t === 'line') { d.moveTo(q.x1, q.y1); d.lineTo(q.x2, q.y2); } else { for (let i = 0; i + 1 < q.p.length; i += 2) i ? d.lineTo(q.p[i], q.p[i + 1]) : d.moveTo(q.p[0], q.p[1]); if (q.t === 'polygon') d.closePath(); }
    if (f && q.t !== 'line') g.fill(d); if (st) g.stroke(d); g.restore(); } g.restore(); }
const veHinh = (ctx, id, w) => { g = ctx; boil = 0; sd = 0; HALO = 0; FT = FTQ; g.setTransform(1, 0, 0, 1, 0, 0); FR(0, 0, w, w, '#f3dfb4'); g.translate(w / 2, w / 2); g.scale(w / 760, w / 760); if (VE_VAT[id]) VE_VAT[id](); g.setTransform(1, 0, 0, 1, 0, 0); };
// Hai cuộc đời. Chụp trạng thái ở từng câu để tua ngược và xuất từng khung độc lập.
function haiDoi(lines, kb) {
  if (!lines.some(l => /^KIỂU\s*:\s*(song song|hai cuộc đời)$/i.test(l))) return null;
  const ben = ['TRÁI', 'PHẢI'].map((side, i) => {
    const row = lines.find(l => l.split(':')[0].trim().toUpperCase() === side && l.includes(':'));
    const [ten, vai = '', mau = ''] = (row || ':').split(':')[1].split('|').map(x => x.trim());
    if (!ten) kb.bao.push('Thiếu tên bên ' + side);
    return { ten: ten || (i ? 'Tuấn' : 'Nam'), vai, mau: ({xanh:'#176199',cam:'#b6491b','xanh la':'#147563',tim:'#674095'})[bo(mau)] || (i ? '#b6491b' : '#176199'),
      tien:0, no:0, goc:0, hoc:null };
  });
  if (ben[0].ten === ben[1].ten) kb.bao.push('Hai bên cần hai tên khác nhau.');
  const nen = ['Ký túc xá','Ký túc xá'];
  let canh = -1, cot = -1, moc = '', zoom = -1, tong = '', phi = '', truoc;
  const side = s => bo(s) === 'trai' ? 0 : 1;
  const sua = (i, k, raw, cong) => {
    const a = ben[i], v = raw.trim().replace(/(đ|%|VND)$/i,'').trim();
    const n = Number(v.replace(/\./g,''));
    const x = cong ? a[k] + n : n;
    if (!/^[+-]?(\d+|\d{1,3}(\.\d{3})+)$/.test(v) || !Number.isSafeInteger(x) ||
        (k !== 'tien' && x < 0) || (k === 'hoc' && x > 100)) {
      kb.bao.push('Giá trị không hợp lệ cho ' + a.ten + ': ' + raw);
      return;
    }
    a[k] = x;
    if (k === 'no') a.goc = Math.max(a.goc, x);
  };
  const clear = i => { lines[i] = ''; };
  lines.forEach((l,i) => {
    let m;
    if (/^(TRÁI|PHẢI)\s*:/i.test(l)) clear(i);
    else if ((m = l.match(/^CẢNH (TRÁI|PHẢI)\s*:\s*(.+)$/i))) {
      nen[side(m[1])] = m[2];
      if (canh < 0) canh = i;
      clear(i);
      lines[canh] = 'CẢNH: ' + nen.join(' + ') + ' | ' + ben.map(a=>a.ten).join(', ');
    } else if (/^CẢNH\s*:/.test(l)) canh = -1;
    else if (/^(KỂ|KẾT|[\p{L} ]+\s*\([^)]*\))\s*:/iu.test(l) || ben.some(a=>l.startsWith(a.ten+':'))) canh = -1;
  });
  const copy = () => ben.map(a=>({...a}));
  truoc = copy();
  return {
    doc(l) {
      let m;
      if (/^CẢNH\s*:/i.test(l)) { zoom = -1; tong = ''; cot = -1; return false; }
      if ((m = l.match(/^THỜI GIAN\s*:\s*(.+)$/i))) moc = m[1];
      else if ((m = l.match(/^TÀI CHÍNH (TRÁI|PHẢI)\s*:/i))) cot = side(m[1]);
      else if ((m = l.match(/^(Tiết kiệm|Nợ|Học tập)\s*=\s*(.*)$/i))) {
        if (cot < 0) kb.bao.push('Thiếu bên tài chính cho ' + l);
        else sua(cot, {'tiet kiem':'tien',no:'no','hoc tap':'hoc'}[bo(m[1])], m[2], false);
      } else if ((m = l.match(/^(TIỀN|NỢ|HỌC) (TRÁI|PHẢI)\s*:\s*(.*)$/i))) {
        sua(side(m[2]), {tien:'tien',no:'no',hoc:'hoc'}[bo(m[1])], m[3], /^[+-]/.test(m[3]));
      } else if ((m = l.match(/^CHI PHÍ (TRÁI|PHẢI)\s*:\s*([^|]+)\|\s*(.*)$/i))) {
        phi = m[2].trim(); sua(side(m[1]), 'tien', '-' + m[3], true);
      } else if ((m = l.match(/^PHÓNG TO\s*:\s*(TRÁI|PHẢI|CẢ HAI)$/i))) zoom = bo(m[1]) === 'ca hai' ? -1 : side(m[1]);
      else if ((m = l.match(/^SO KẾT\s*:\s*(.+)$/i))) tong = m[1];
      else if (/^(CHI PHÍ|PHÓNG TO|TÀI CHÍNH|TIỀN |NỢ |HỌC |SO KẾT|THỜI GIAN)/i.test(l)) kb.bao.push('Kiểm tra lệnh: ' + l);
      else return false;
      return true;
    },
    snap(sc,o) {
      const sau = copy();
      if (o.loai === 'noi' && zoom >= 0 && ben[zoom].ten !== o.ai) zoom = -1;
      const dungCap = sc.doi && ben.every((a,i) => sc.co[i] === a.ten);
      if (sc.doi && !dungCap) kb.bao.push('Thứ tự nhân vật cảnh đôi phải trùng TRÁI và PHẢI.');
      if (dungCap || tong) o.hai = {truoc, sau, moc, zoom, tong, phi, noi:o.loai === 'noi'};
      truoc = sau; phi = ''; cot = -1;
    }
  };
}

function veHai(S,t) {
  const {truoc,sau,moc,tong,phi,noi} = S.hai;
  const k = ez(cl((t-S.tb)/Math.min(.8, Math.max(.1,S.te-S.tb))));
  const fmt = n => n.toLocaleString('vi-VN') + ' đ';
  const box = (x,y,w,h,r,c) => { g.fillStyle=c; g.beginPath(); g.roundRect(x,y,w,h,r); g.fill(); };
  g.save();
  if (tong) FR(0,0,QW,QH,'#f5ecd7');
  const cap = tong || (phi ? phi + '  •  ' + moc : moc);
  if (cap && (!noi || tong)) {
    const w = Math.min(QW-80, Math.max(310, cap.length*25+96));
    box(QM-w/2,24,w,78,39,INK);
    TX(cap,QM,65,42,{col:PAPER,mw:w-44});
  }
  sau.forEach((a,i)=>{
    const old = truoc[i], val = key => Math.round(old[key] + (a[key]-old[key])*k);
    const h = tong ? Math.min(740,QH-184) : NG ? 180 : 232;
    const w = QM-40, x = i*QM+20, y = tong ? (QH-h)/2+50 : QH-h-16;
    const delta = a.tien-old.tien;
    g.save(); g.translate(x,y);
    box(0,0,w,h,25,'#fffdf6');
    box(0,0,w,60,[25,25,0,0],a.mau);
    TX(a.ten+(a.vai ? ' · '+a.vai : ''),w/2,32,36,{col:'#fff',mw:w-30});
    const row = (label,value,yy,col) => {
      TX(label,22,yy,30,{al:'left',col:'#514d49',mw:w*.27});
      TX(value,w-22,yy,38,{al:'right',col,w:800,mw:w*.61});
    };
    const bar = (yy,r,c,width=w-44) => {
      box(22,yy,width,12,6,'#dfdfda');
      if (r>0) box(22,yy,width*cl(r),12,6,c);
    };
    row('Số dư',fmt(val('tien')),tong?h*.24:NG?88:100,val('tien')<0?RED:GREEN);
    row('Nợ',fmt(val('no')),tong?h*.42:NG?130:155,RED);
    bar(tong?h*.48:h-28,a.goc?val('no')/a.goc:0,RED,!tong && a.hoc!=null ? w*.43 : w-44);
    if (a.hoc!=null) {
      if (tong) { row('Đã học',val('hoc')+'%',h*.61,a.mau); bar(h*.67,val('hoc')/100,a.mau); }
      else { const r = val('hoc')/100;
        box(w*.5,h-37,w*.5-16,31,9,'#e1ebf6');
        if (r>0) box(w*.5,h-37,(w*.5-16)*r,31,9,'#96c6f1');
        TX('Học '+val('hoc')+'%',w*.75-6,h-21,26,{col:INK}); }
    }
    if (tong) {
      TX('Số dư trừ nợ',w/2,h*.79,32);
      const net = val('tien')-val('no');
      TX(fmt(net),w/2,h*.91,49,{col:net<0?RED:GREEN,mw:w-40});
    } else if(delta && t-S.tb<1.6) {
      box(38,-74,w-76,62,30,delta>0?GREEN:RED);
      TX((delta>0?'+':'')+fmt(delta),w/2,-41,37,{col:'#fff',mw:w-100});
    }
    g.restore();
  });
  g.restore();
}

function parse(src) {
  src = String(src || '').normalize('NFC').replace(/\r/g, '').replace(/[\u200b-\u200f\u2060\ufeff]/g, '').replace(/\*\*/g, '').replace(/\\(?=[<>"'=#_\/*`-])/g, ''); const hinh = [], loiHinh = []; // lấy phần HÌNH ra trước khi đọc kịch bản
  src = src.replace(/^[ \t]*HÌNH\s+([^\n:：<]{1,40}?)\s*[:：]([\s`a-z]{0,30}?)\\?(<svg[\s\S]*?<\\?\/svg\\?>)\s*`{0,3}/gimu, (_, ten, __, ma) => { ten = ten.trim(); let h = null; if (ma.length < 20000) try { h = docSvg(ma.replace(/\\(?=[^\w\s])/g, '').replace(/[“”]/g, '"').replace(/[‘’]/g, "'")); } catch (e) { /* hình hỏng */ } if (h) { let id = 7; for (const c of ten + ma) id = (id * 31 + c.charCodeAt(0)) >>> 0; id = 'h' + id; VE_VAT[id] = () => veSvg(h); hinh.push({ ten, id }); } else loiHinh.push(`Không đọc được hình "${ten}". Nhờ AI vẽ lại đơn giản hơn.`); return '\n'; });
  src = src.replace(/^[ \t]*HÌNH\s+([^\n:：]{1,40}?)\s*[:：][^\n]*(?:\n[ \t]*<[^\n]*)*/gimu, (_, ten) => { loiHinh.push(`Hình "${ten.trim()}" bị thiếu hoặc chép chưa hết. Nhờ AI viết lại phần HÌNH này.`); return '\n'; });
  const tv = t => { const b = ' ' + bo(t).replace(/[^\p{L}\d]+/gu, ' ') + ' ', h = hinh.find(x => b.includes(' ' + bo(x.ten).replace(/[^\p{L}\d]+/gu, ' ').trim() + ' ')); return h ? h.id : tim(VAT, t); };
  let khung = null; const kb = { hinh, sk: SKC ? 1 : 0, kieu: 'que', ten: '', nhac: '', ke: '', vai: {}, canh: [], bao: [...loiHinh] };
  // dọn rác khi chép từ ChatGPT / Gemini: dấu \ cuối dòng, \[ \], khung ```, ký tự vô hình, dấu hai chấm kiểu Trung
  const L = String(src || '').normalize('NFC').replace(/\r/g, '').replace(/[\u200b-\u200f\u2060\ufeff]/g, '').replace(/\u00a0/g, ' ').replace(/：/g, ':').split('\n').map(l => l.replace(/\\+\s*$/, '').replace(/\\(?=[^\p{L}\d\s])/gu, '').replace(/^\s*```.*$/, '').replace(/<br\s*\/?>/gi, '').replace(/^\s*>\s?/, '')).map(l => l.replace(/\*\*|__/g, '').replace(/^\s*#{1,6}\s+/, '# ').replace(/^\s*[-•]\s+/, '').trim());
  kb.dang = {}; // phần bài đăng AI viết kèm: CHỮ BÌA, BÀI FACEBOOK, BÀI TIKTOK, BÀI YOUTUBE, BÌNH LUẬN GHIM
  { const D = /^(?:#\s*)?(CHỮ BÌA|BÀI FACEBOOK|BÀI FB|BÀI TIKTOK|BÀI YOUTUBE|BÀI YT|BÌNH LUẬN GHIM)\s*:?\s*(.*)$/i, TEN = { 'chu bia': 'bia', 'bai facebook': 'fb', 'bai fb': 'fb', 'bai tiktok': 'tt', 'bai youtube': 'yt', 'bai yt': 'yt', 'binh luan ghim': 'ghim' };
    let o = null; for (let i = 0; i < L.length; i++) { const m = L[i].match(D); if (m) { const k = TEN[bo(m[1])]; kb.dang[k] = m[2]; o = k === 'bia' ? null : k; L[i] = ''; continue; } if (o) { if (/^(CẢNH|KỂ|TÊN)\s*:/i.test(L[i])) { o = null; continue; } kb.dang[o] += '\n' + L[i]; L[i] = ''; } } for (const k in kb.dang) kb.dang[k] = kb.dang[k].replace(/\n{3,}/g, '\n\n').trim(); }
  const hai = haiDoi(L, kb);
  let sc = null, cho = [], bang = 0, tuDo = 0, noiTiep = null, het = false, phanCho = null, soPhan = 0;
  const datPhan = () => { if (phanCho && sc) { sc.y.push({ loai: 'chu', chu: phanCho.ten, phan: phanCho.so, loi: '', d: mods(''), truoc: [] }); phanCho = null; } }; // PHẦN: tấm thẻ tên phần, chèn vào đầu cảnh ngay sau
  const vai = ten => { ten = ten.trim(); if (!kb.vai[ten]) { const d = dangCua(ten); kb.vai[ten] = { dang: d, giong: DANG[d].giong }; } return ten; };
  const canh = (mo, tieu) => { const [a0, b] = mo.split('|'), [a, a2] = a0.split(/\s+\+\s+/); khung = null; const nen = timNen(a), doi = a2 ? timNen(a2) : null; const x = bo(a); sc = { nhan: kb.nhan ? { ...kb.nhan } : null, mo: a.trim(), tieu: tieu || '', nen, doi, gio: /dem|toi/.test(x) ? 'dem' : /chieu|hoang hon/.test(x) ? 'chieu' : '', mua: has(x, 'mua') ? 1 : 0, cat: has(x, 'cat thang|cat') ? 1 : 0, co: [], y: [] }; if (b) b.split(/[,+]/).map(s => s.trim()).filter(Boolean).forEach(t => sc.co.push(vai(t))); sc.khai = b ? sc.co.slice() : null; kb.canh.push(sc); datPhan(); };
  const can = () => { if (!sc) canh('', ''); };
  const mods = (s, ai) => { // "mẹ: buồn, mở tủ, cận" -> chỉ dẫn
    const o = { ai: ai || null, cam: null, hanh: null, co: null, vat: null, lang: 0, chot: 0 };
    String(s || '').split(/[,;.]/).forEach(m => { m = m.trim(); if (!m) return; const b = bo(m);
      if (/^(toan|toan canh|xa)$/.test(b)) o.co = 'toan'; else if (/^(trung|trung canh)$/.test(b)) o.co = 'trung'; else if (/^(can|can mat|can canh)$/.test(b)) o.co = 'can';
      else if (/^can /.test(b)) { const v = tv(m); if (v) { o.co = 'vat'; o.vat = v; } else kb.bao.push(`Chưa có hình đồ vật "${m.trim()}", phim bỏ qua cảnh cận này. Nhờ AI viết thêm phần HÌNH cho món đó là có.`); } else if (/^(lang|im lang|ngung|dung hinh)/.test(b)) o.lang = 1.3; else if (/^chot( cau| hai| cau hai)?$/.test(b)) o.chot = 1;
      else { const h = tim(HANH, m), c = tim(CAM, m); if (h && !(o.hanh && h === 'khoc')) o.hanh = h; if (c && o.cam !== 'khoc') o.cam = c; if (!h && !c) kb.bao.push('Chưa hiểu chỉ dẫn "' + m + '" (bỏ qua)'); } });
    return o; };
  const hangK = x => { const k = x.lastIndexOf('='), a0 = (k < 0 ? x : x.slice(0, k)).trim(), b = k < 0 ? '' : x.slice(k + 1).trim(), m = a0.match(/^(.*\S)\s*\(([^)]+)\)$/), a = (m ? m[1] : a0); return { a: a.replace(/^\*/, ''), sub: m ? m[2] : '', b: b.replace(/^-/, '−'), dam: /^\*/.test(a) || /^(còn lại|tổng|kết quả|thực nhận)/i.test(a) }; };
  const tenTrong = t => { const r = []; for (const n of Object.keys(kb.vai)) if (new RegExp('(^|[^\\p{L}])' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}])', 'iu').test(t)) r.push(n); return r; };
  const day = o => { can(); datPhan(); if (hai) hai.snap(sc,o); o.truoc = cho; cho = []; for (const d of o.truoc) if (d.ai && !sc.co.includes(d.ai)) sc.co.push(d.ai); if (o.ai && !sc.co.includes(o.ai)) sc.co.push(o.ai); sc.y.push(o); };
  // lượt 1: tìm vai có lời hoặc khai báo
  for (const l of L) { let m = l.match(/^VAI\s*:\s*(.+)$/i); if (m) m[1].split(/[;|]/).forEach(p => { const [t, r] = p.split('='); if (!t.trim()) return; vai(t); if (r) { const g = r.match(/giọng\s+([^,]+)/i); const d = r.replace(/giọng\s+[^,]+/i, '').replace(/,/g, ' ').trim(); if (d) { kb.vai[t.trim()].dang = DANG[bo(d).replace(/ /g, '_')] ? bo(d).replace(/ /g, '_') : dangCua(d); kb.vai[t.trim()].giong = DANG[kb.vai[t.trim()].dang].giong; } if (g) { kb.vai[t.trim()].giong = g[1].trim(); kb.vai[t.trim()].rieng = 1; } } }); }
  const RN = /^([\p{Lu}][\p{L} ]{0,24}?)\s*(?:\(([^)]*)\))?\s*:\s*(.+)$/u;
  const CAM_TU = /^(NHÃN|LEO|ĐÁ RƠI|HẤT ĐÁ|LỊCH|NGÃ RẼ|CHỌN|BẬC THANG|HÓA ĐƠN|HOÁ ĐƠN|SO SÁNH|DANH SÁCH|BIỂU ĐỒ|MỐC|THẺ|DẤU|SỐ|NGHĨ|ĐẾM|KẾT|HẾT BẢNG|KIỂU|TÊN|TIÊU ĐỀ|CẢNH|KỂ|KE|DẪN|LỜI KỂ|NGƯỜI KỂ|BẢNG|CHỮ|CẬN|VAI|NHẠC|GIỌNG KỂ|NGUỒN|KIỂM TRA|GHI CHÚ|THỂ LOẠI|KỊCH BẢN.*|THỜI LƯỢNG|THÔNG ĐIỆP|LỜI MỜI|PHẦN)$/iu;
  const daC = L.findIndex(l => /^#?\s*Cảnh\s+\d+(\s*[–—:.-]|\s*$)/i.test(l)); if (daC > 0) { for (let i = 0; i < daC; i++) { const q = L[i].match(/^#?\s*(?:kịch bản|tập)[^:]*:\s*(.+)/i) || L[i].match(/^(?:TÊN|TIÊU ĐỀ)\s*:\s*(.+)$/i); if (q) kb.ten = q[1].trim(); L[i] = ''; } }
  const coCanh = L.some(l => /^CẢNH\s*:/i.test(l)), coVai = L.some(l => DAU.test(l) || /^VAI\s*:/i.test(l));
  if (!coVai) { const t = L.join('\n'); for (const n of ['Nam', 'Mẹ', 'Bố', 'Lan', 'Tuấn']) if (new RegExp('(^|[^\\p{L}])' + n + '(?![\\p{L}])', 'u').test(t)) vai(n); }
  for (let i = 0; i < L.length; i++) {
    let l = L[i], m; if (!l || /^-{3,}$/.test(l)) { noiTiep = null; continue; }
    if (hai && hai.doc(l)) continue;
    if ((m = l.match(/^(?:TÊN|TIÊU ĐỀ)\s*:\s*(.+)$/i))) { kb.ten = m[1]; continue; }
    if ((m = l.match(/^NHẠC\s*:\s*(.+)$/i))) { const b = bo(m[1]); kb.nhac = /tuoi|vui/.test(b) ? 'tuoi_sang' : /tat|khong/.test(b) ? 'tat' : /nhe/.test(b) ? 'nhe_nhang' : 'tram_lang'; continue; }
    if ((m = l.match(/^GIỌNG KỂ\s*:\s*(.+)$/i))) { kb.ke = m[1].trim(); continue; }
    if (/^VAI\s*:/i.test(l)) continue;
    if ((m = l.match(/^KIỂU\s*:\s*(.+)$/i))) { kb.kieu = /tranh|chi tiet/.test(bo(m[1])) ? 'tranh' : 'que'; if (/san khau/.test(bo(m[1]))) kb.sk = 1; continue; }
    if ((m = l.match(/^NHÃN\s*:\s*(.*)$/i))) { if (/^(tắt|bỏ|không)?$/i.test(m[1].trim())) kb.nhan = {}; else { kb.nhan = { ...(kb.nhan || {}) }; m[1].split(/[|;]/).forEach(p => { const k = p.indexOf('='); if (k < 0) return; const a = p.slice(0, k).trim(), v = p.slice(k + 1).trim(); if (!a) return; if (v) kb.nhan[a] = v.toUpperCase(); else delete kb.nhan[a]; }); } if (sc) sc.nhan = { ...kb.nhan }; continue; } // nhãn chữ trên đầu: NHÃN: Nam = BẠN | Hùng = BẠN THÂN
    if ((m = l.match(/^LỜI MỜI\s*:\s*(.+)$/i))) { kb.moi = m[1].trim(); continue; } // câu đọc mời lưu, theo dõi ở cuối; "LỜI MỜI: tắt" để bỏ
    if ((m = l.match(/^KẾT\s*:\s*(.+)$/i))) { const q = m[1].split('|').map(x => x.trim()).filter(Boolean); can(); khung = null; day({ loai: 'ket', ket: q, loi: q.join('. ').replace(/([?!.,…])\.\s/g, '$1 '), d: mods('') }); noiTiep = null; continue; }
    if ((m = l.match(/^THẺ\s*:\s*(.+)$/i))) { cho.the = m[1].split('|').map(x => x.trim()).filter(Boolean); continue; }
    if ((m = l.match(/^SỐ\s*:\s*(.+)$/i))) { cho.so = m[1].trim(); continue; }
    if ((m = l.match(/^ĐẾM\s*:?\s*(\d)/i))) { cho.dem = Math.min(5, +m[1]); continue; }
    if ((m = l.match(/^NGHĨ\s*(?:\(([^)]*)\))?\s*:\s*(.+)$/i))) { cho.nghi = { ai: m[1] ? vai(m[1]) : null, s: m[2].trim(), v: tv(m[2]) }; continue; }
    if ((m = l.match(/^(ĐÁ RƠI|LỊCH|NGÃ RẼ|BẬC THANG)\s*(?:\([^)]*\))?\s*(?::\s*(.*))?$/i))) { const k = { 'da roi': 'da', 'lich': 'lich', 'nga re': 're', 'bac thang': 'thang' }[bo(m[1])]; let p = (m[2] || '').split('|').map(x => x.trim()).filter(Boolean); khung = { kieu: k, ten: '', ghichu: '', d: [], dau: [], moc: [] }; if (k === 'thang') khung.ten = p.shift() || '';
      if (k === 'lich' && p.length === 1) { const q = p[0].split(/\s*(?:→|->|=>|⟶|➜|\bđến\b|\btới\b)\s*/), a = (q[0] || '').match(/^(.*?)(\d+)(.*)$/), b = (q[1] || '').match(/^(.*?)(\d+)(.*)$/); if (a && b) { const u = +a[2], v = +b[2], n = Math.min(12, Math.abs(v - u)); p = Array.from({ length: n + 1 }, (_, i) => (b[1] || a[1]) + Math.round(u + (v - u) * i / Math.max(1, n)) + (b[3].trim() ? b[3] : a[3])); } else if (q.length > 1) p = q; }
      p.forEach(x => khung.d.push(hangK(x))); can(); cho.khMoi = khung; cho.hang = khung.d.map((_, q) => q); continue; }
    if ((m = l.match(/^LEO\s*:\s*(.+)$/i))) { if (khung && khung.kieu === 'thang') { khung.leo = []; m[1].split(/[|;,]/).forEach(p => { const q = p.match(/^(.+?)\s*(?:=|:|đến|tới)\s*(?:bậc\s*)?(\d+)\s*$/i); if (q) khung.leo.push({ ten: vai(q[1]), den: +q[2] }); else if (p.trim()) khung.leo.push({ ten: vai(p), den: 99 }); }); } else kb.bao.push('Dòng LEO phải nằm sau BẬC THANG, trong cùng một cảnh.'); continue; } // ai leo tới bậc mấy
    if (/^HẤT ĐÁ\s*:?/i.test(l)) { if (khung && khung.kieu === 'da') cho.hat = 1; else kb.bao.push('Dòng HẤT ĐÁ phải nằm sau ĐÁ RƠI, trong cùng một cảnh.'); continue; }
    if ((m = l.match(/^CHỌN\s*:\s*(.+)$/i))) { if (khung && khung.kieu === 're') { const x = bo(m[1]).trim(), i = khung.d.findIndex(r => bo(r.a) === x || bo(r.a).includes(x) || x.includes(bo(r.a))); cho.chon = { i: i < 0 ? 1 : i }; } else kb.bao.push('Dòng CHỌN phải nằm sau NGÃ RẼ, trong cùng một cảnh.'); continue; }
    if (/^HẾT BẢNG/i.test(l)) { khung = null; continue; }
    if ((m = l.match(/^DẤU\s*:\s*(.+)$/i))) { cho.dau = m[1].trim(); continue; }
    if (khung && (m = l.match(/^\+\s*(.+)$/))) { khung.d.push(hangK(m[1])); (cho.hang = cho.hang || []).push(khung.d.length - 1); continue; }
    if (/^CÒN (NỮA|TIẾP)/i.test(l)) { kb.con = 1; continue; }
    if ((m = l.match(/^PHẦN\s*(?:\d+|[IVX]+)?\s*[:.\-–]\s*(.+)$/iu))) { khung = null; noiTiep = null; phanCho = { so: ++soPhan, ten: m[1].trim() }; if (sc && sc.y.length && !/^CẢNH\s*:/i.test(L.slice(i + 1).find(Boolean) || '')) datPhan(); continue; }
    if (/^(NGUỒN|KIỂM TRA|GHI CHÚ|THỂ LOẠI|THỜI LƯỢNG|THÔNG ĐIỆP)/i.test(l)) { if (/^KIỂM TRA/i.test(l)) het = true; if (/^NGUỒN/i.test(l) && /chuyện thật|thực tế|có thật/i.test(l)) kb.that = 1; continue; }
    if (het) continue;
    if ((m = l.match(/^CẢNH\s*:\s*(.+)$/i))) { canh(m[1]); if (!sc.nen) kb.bao.push('Chưa có bối cảnh "' + sc.mo + '", máy tạm chọn bối cảnh gần nhất.'); continue; }
    if ((m = l.match(/^#?\s*Cảnh\s+\d+\s*(?:[–—:.-]\s*(.*))?$/i))) { canh(m[1] || '', m[1] || ''); sc.tuDoan = 1; tuDo = 1; continue; }
    if ((m = l.match(/^\[([^\]]+)\]$/))) { const p = m[1].split(':'); let ai, s; if (p.length > 1) { ai = vai(p[0]); s = p.slice(1).join(':'); } else { ai = tenTrong(m[1])[0]; s = m[1].replace(ai || '', ''); } if (ai) cho.push(mods(s, ai)); continue; }
    if ((m = l.match(/^(BẢNG|HÓA ĐƠN|HOÁ ĐƠN|SO SÁNH|DANH SÁCH|BIỂU ĐỒ|MỐC)\s*(?:\([^)]*\))?\s*:\s*(.+)$/i))) { // khung giải thích; các dòng bắt đầu bằng "+" hiện dần theo lời kể
      const k = { 'bang': 'bang', 'hoa don': 'hoadon', 'so sanh': 'sosanh', 'danh sach': 'ds', 'bieu do': 'cot', 'moc': 'moc' }[bo(m[1])], p = m[2].split('|').map(x => x.trim()).filter(Boolean); khung = { kieu: k, ten: '', ghichu: '', d: [], dau: [], moc: [] };
      p.forEach((x, q) => { const gc = x.match(/^ghi chú\s*:?\s*(.+)$/i); if (gc) khung.ghichu = gc[1]; else if (q === 0 && !/=/.test(x)) khung.ten = x; else khung.d.push(hangK(x)); }); can(); cho.khMoi = khung; cho.hang = khung.d.map((_, q) => q); continue; }
    if ((m = l.match(/^CHỮ\s*(?:\(([^)]*)\))?\s*:\s*(.+)$/i))) { const ai = m[1] && m[1].trim(); const d = mods(''); if (ai && !kb.vai[ai]) vai(ai); day({ loai: 'chu', chu: m[2], loi: ai ? m[2] : '', doc: ai || null, d }); noiTiep = null; continue; }
    if ((m = l.match(/^CẬN\s*:\s*(.+)$/i))) { cho.vat = tv(m[1]); if (!cho.vat) { delete cho.vat; kb.bao.push(`Chưa có hình đồ vật "${m[1].trim()}", phim bỏ qua cảnh cận này. Nhờ AI viết thêm phần HÌNH cho món đó là có.`); } continue; }
    const nhan = (o) => { for (const k of ['the', 'so', 'dem', 'nghi']) if (cho[k]) o[k] = cho[k]; if (o.nghi && !o.nghi.ai) o.nghi.ai = o.ai || sc && sc.co[0];
      const giuK = cho.hang || cho.dau || cho.hat || cho.chon; if (cho.vat || o.the || cho.length && !cho.khMoi && !giuK) khung = cho.khMoi || null; if (o.loai === 'noi') { if (!giuK) khung = null; } if (khung) { o.khung = khung; o.hang = cho.hang || []; o.dau = cho.dau || null; o.hat = cho.hat; o.chon = cho.chon; } if (cho.vat) { o.d.co = 'vat'; o.d.vat = cho.vat; } day(o); noiTiep = o; };
    if ((m = l.match(DAU))) { let d = mods(''), mm = m[2] || ''; mm.split(',').forEach(p => { const q = p.split(':'); if (q.length > 1 && kb.vai[q[0].trim()]) cho.push(mods(q[1], q[0].trim())); else { const x = mods(p); for (const k in x) if (x[k]) d[k] = x[k]; } }); if (m[3]) nhan({ loai: 'ke', loi: m[3], d }); continue; }
    if ((m = l.match(RN)) && !CAM_TU.test(m[1].trim()) && (coCanh || kb.vai[m[1].trim()])) { const ai = vai(m[1]);
      if (sc && sc.khai && !sc.khai.includes(ai) && sc.y.concat(cho.map(d => ({ d }))).some(y => y.d && y.d.hanh === 'goidien' || (y.truoc || []).some(q => q.hanh === 'goidien'))) { // đang gọi điện: cắt sang nơi của người kia, không để hai người đứng chung phòng
        const cu = kb.canh.filter(c => c !== sc && c.co.includes(ai) && (!c.co.some(x => sc.khai.includes(x)))).pop(), moi = { ...sc, khai: [ai], co: [ai], y: [], cat: 1, nen: cu ? cu.nen : 'ky_tuc_xa', gio: cu ? cu.gio : '', mua: 0 }; if (kb.kieu === 'que') { moi.nen = sc.nen; moi.gio = sc.gio; moi.doi = cu ? cu.nen : 'ky_tuc_xa'; moi.khai = [sc.khai[0], ai]; moi.co = moi.khai.slice(); } kb.canh.push(moi); sc = moi; cho = []; if (kb.kieu === 'que') cho.push(mods('gọi điện', moi.co[0])); const d = mods(m[2], ai); if (!d.hanh) d.hanh = 'goidien'; nhan({ loai: 'noi', ai, loi: m[3].replace(/^["“]|["”]$/g, ''), d }); continue; }
      nhan({ loai: 'noi', ai, loi: m[3].replace(/^["“]|["”]$/g, ''), d: mods(m[2], ai) }); continue; }
    // ---- văn xuôi dán thẳng: máy tự hiểu ----
    if (/^\|/.test(l) || /^https?:/.test(l)) continue;
    if (l.startsWith('# ')) { const q = l.slice(2).match(/(?:kịch bản|tập)[^:]*:\s*(.+)/i); if (q && !kb.canh.some(c => c.y.length)) { kb.ten = q[1]; kb.canh = []; sc = null; } else if (kb.canh.some(c => c.y.length)) { het = true; } continue; }
    if ((m = l.match(/^["“](.+?)["”]$/))) { const tr = L.slice(0, i).filter(Boolean).pop() || ''; const ai = tenTrong(tr)[0] || sc && sc.co[0]; if (ai) { can(); const y = sc.y; if (y.length && /[:]$/.test(y[y.length - 1].loi) && y[y.length - 1].loi.split(/\s+/).length <= 6) y.pop(); nhan({ loai: 'noi', ai, loi: m[1], d: mods('', ai) }); continue; } }
    if (!coCanh && !tuDo && !kb.canh.length && !/[.!?…:]$/.test(l)) { if (!kb.ten) kb.ten = l; continue; }
    can(); if (noiTiep && coVai) { noiTiep.loi += ' ' + l; continue; }
    const cuoi = sc.y[sc.y.length - 1];
    if (!coVai && cuoi && cuoi.loai === 'ke' && !cuoi.dong && (cuoi.loi + ' ' + l).length < 92) { cuoi.loi += ' ' + l; if (/[:]$/.test(l)) cuoi.dong = 1; }
    else { const o = { loai: 'ke', loi: l, d: mods('') }; day(o); if (/[:]$/.test(l)) o.dong = 1; }
  }
  // ---- máy tự điền phần còn thiếu ----
  kb.canh.forEach(c => c.y = c.y.filter(y => ['chu', 'ket'].includes(y.loai) || /[\p{L}\d]/u.test(y.loi)));
  kb.canh.forEach(c => c.y.forEach(y => { if (y.loi && y.loi.includes('*')) { y.nhan = [...y.loi.matchAll(/\*([^*]+)\*/g)].map(m => m[1].trim()).filter(Boolean); y.loi = y.loi.replace(/\*/g, '').replace(/\s{2,}/g, ' '); } })); // *từ khoá* để tô màu phụ đề
  kb.canh = kb.canh.filter(c => c.y.length);
  { // câu mời ở màn kết: đọc sau câu hỏi, lúc thẻ thương hiệu hiện ra
    const k = kb.canh.flatMap(c => c.y).filter(y => y.loai === 'ket').pop(), tat = kb.moi && /^(tắt|tat|không|khong|bỏ|bo)$/i.test(kb.moi);
    if (k && !tat && !/theo dõi|follow|lưu lại/i.test(k.loi)) { k.cta = kb.moi || (kb.con ? 'Nếu thấy hay, nhớ lưu lại và theo dõi để nghe phần tiếp theo nhé.' : 'Nếu thấy hay, nhớ lưu lại và theo dõi để nghe chuyện tiếp nhé.'); k.loi = k.loi.replace(/[^?!.…]$/, '$&.') + ' ' + k.cta; } }
  kb.canh.forEach(c => c.y.forEach((y, i) => { if (y.khung && !y.hang.length && !y.dau && !y.hat && !y.chon && !c.y.slice(i + 1).some(z => z.khung === y.khung && (z.hang.length || z.dau || z.hat || z.chon))) { const dau = c.y.findIndex(z => z.khung === y.khung); if (dau !== i) y.khung = null; } }));
  const dem = {}; kb.canh.forEach(c => c.y.forEach(y => { if (y.ai) dem[y.ai] = (dem[y.ai] || 0) + 1; }));
  const tatCa = kb.canh.flatMap(c => c.y.map(y => y.loi)).join(' ');
  const tuKe = kb.ke ? Object.keys(kb.vai).filter(n => kb.vai[n].rieng && kb.vai[n].giong === kb.ke) : []; // người tự kể: vai được khai cùng giọng với GIỌNG KỂ
  const chinh = (tuKe.length === 1 && tuKe[0]) || Object.keys(kb.vai).find(n => kb.vai[n].dang === 'nam') || Object.keys(kb.vai)[0] || vai('Nam');
  { // soát phép tính trong HÓA ĐƠN: các khoản cộng trừ phải ra đúng dòng chốt
    const so = x => { const m = String(x).replace(/\s/g, '').match(/^([−–+-]?)(\d{1,3}(?:\.\d{3})+|\d+)(?![\d,.]|tr|k)/i); return m ? (/[−–-]/.test(m[1]) ? -1 : 1) * +m[2].replace(/\./g, '') : null; }, viet = v => (v < 0 ? '-' : '') + String(Math.abs(v)).replace(/\B(?=(\d{3})+$)/g, '.');
    new Set(kb.canh.flatMap(c => c.y.map(y => y.khung)).filter(B => B && B.kieu === 'hoadon')).forEach(B => { const q = B.d.findIndex(r => r.dam); if (q < 1) return; const v = B.d.slice(0, q).map(r => so(r.b)), chot = so(B.d[q].b); if (chot == null || v.includes(null)) return; const tong = v.reduce((x, y) => x + y, 0); if (tong !== chot) kb.bao.push(`Hóa đơn "${B.ten}" tính chưa khớp: cộng trừ ra ${viet(tong)} nhưng dòng "${B.d[q].a}" ghi ${B.d[q].b}. Hãy xem lại số.`); }); }
  kb.chinh = chinh; kb.toi = /(^|[^\p{L}])tôi(?![\p{L}])/iu.test(kb.canh.flatMap(c => c.y.filter(y => y.loai === 'ke').map(y => y.loi)).join(' '));
  if (!kb.ke) kb.ke = kb.toi ? kb.vai[chinh].giong : 'Thiện Minh';
  if (!kb.ten) kb.ten = 'Chuyện du học';
  if (!kb.nhac) kb.nhac = /buồn|khóc|mẹ|nhớ|nợ/i.test(tatCa) ? 'tram_lang' : 'nhe_nhang';
  let truoc = null;
  kb.canh.forEach((c, i) => {
    if (!c.nen) c.nen = timNen(c.tieu) || timNen(c.y.map(y => y.loi).join(' ')) || truoc || 'nha_que';
    truoc = c.nen;
    c.y.forEach(y => { if (y.loai === 'ke') { const t = tenTrong(y.loi); if (!coCanh) t.slice(0, 3).forEach(n => { if (!c.co.includes(n) && c.co.length < 3) c.co.push(n); }); y.chu = t[0] || ((/(^|\s)(tôi|em|mình)(\s|,|$)/i.test(y.loi)) ? chinh : null); if (y.chu === chinh && !c.co.includes(chinh) && c.co.length < 3 && !coCanh) c.co.push(chinh); } });
    if (!c.co.length) c.co.push(chinh);
    c.co = c.co.slice(0, 4);
    let daVat = 0;
    c.y.forEach(y => {
      const ai = y.ai || y.chu;
      if (!y.d.cam) { const k = tim(CAM.slice(0, 7), y.loi); if (k && (y.loai === 'noi' || ai)) y.d.cam = k; }
      if (y.loai === 'ke' && ai && c.co.includes(ai)) { if (!y.d.ai) y.d.ai = ai; if (!coCanh && !y.d.hanh && !y.truoc.some(q => q.ai === ai)) y.d.hanh = tim(HANH_DOAN, y.loi); }
      if (!coCanh && y.loai === 'noi' && !y.d.hanh && /điện thoại|gọi điện|gọi về/i.test(c.tieu + ' ' + c.y.map(q => q.loi).join(' '))) y.d.hanh = 'goidien';
      if (!coCanh && !daVat && !y.d.co && y.loai === 'ke') { const v = tim(VAT, y.loi); if (v) { y.d.co = 'vat'; y.d.vat = v; daVat = 1; } }
    });
  });
  if (kb.sk) { kb.kieu = 'que'; kb.canh.forEach(c => { c.nen = 'san_khau'; if (c.doi) c.doi = 'san_khau'; c.gio = ''; c.mua = 0; }); kb.bao = kb.bao.filter(b => !/^Chưa có bối cảnh/.test(b)); } // sân khấu: mọi cảnh trên cùng một sân khấu tối
  else if (kb.canh.some(c => c.nen === 'san_khau' || c.doi === 'san_khau')) kb.kieu = 'que';
  return kb;
}

// chia phụ đề theo dấu câu, câu dài thì chẻ đều để không rớt chữ lẻ
/* tô từ khoá trong phụ đề: số và đơn vị đi kèm, tên nhân vật, vài từ đắt, và chữ đặt giữa *dấu sao* trong kịch bản */
const DON_VI = /^(tuổi|triệu|nghìn|ngàn|tỷ|tỉ|đồng|đô|tệ|man|vạn|năm|tháng|tuần|ngày|giờ|phút|km|cây|lần|người|kg|cân|điểm|%)$/;
const TU_DAT = ['tiền', 'nợ', 'giàu', 'nghèo', 'lừa', 'bí mật', 'sự thật', 'không bao giờ', 'duy nhất', 'lần đầu', 'cuối cùng'];
const tron = w => w.toLowerCase().replace(/[^\p{L}\d%]/gu, '');
function danhTuKhoa(ds, nhan, ten) { const tach = x => x.split(/\s+/).map(tron).filter(Boolean), cum = [...(nhan || []), ...TU_DAT].map(tach).concat(ten.filter(x => !/^(mẹ|má|bố|ba|bà|ông|em|anh|chị|cô|chú|bác|dì|cậu|mợ|thím)$/i.test(x.trim())).map(x => Object.assign(tach(x), { hoa: 1 }))).filter(x => x.length); // tên nhân vật chỉ tô khi viết hoa như tên riêng (Cô Tám, không tô chữ mẹ thường)
  ds.forEach(L => { let n = 0; for (let i = 0; i < L.length && n < 2; i++) { const w = tron(L[i].w); if (/\d/.test(w)) { L[i].k = 1; if (L[i + 1] && DON_VI.test(tron(L[i + 1].w))) L[++i].k = 1; n++; continue; }
    const c = cum.find(x => (!x.hoa || /^\p{Lu}/u.test(L[i].w) && !(L[i - 1] && /^\p{Lu}/u.test(L[i - 1].w))) && x.every((z, q) => L[i + q] && tron(L[i + q].w) === z)); if (c) { for (let q = 0; q < c.length; q++) L[i + q].k = 1; i += c.length - 1; n++; } } }); }
function chiaPhu(loi) { const MAX = 50, vu = loi.match(/[^.!?…,;:]+[.!?…,;:]*["”]?/g) || [loi], ra = []; for (let v of vu) { v = v.trim(); if (!v) continue; const c = ra[ra.length - 1]; if (c && (c + ' ' + v).length <= MAX && !/[.!?…]$/.test(c) || c && !/[.!?…]$/.test(c) && (v.length < 9 || c.length < 9) && (c + ' ' + v).length <= MAX + 6) { ra[ra.length - 1] = c + ' ' + v; continue; } if (v.length <= MAX) { ra.push(v); continue; } const t = v.split(/\s+/), n = Math.ceil(v.length / MAX), d = v.length / n; let cur = ''; for (const w of t) { if (cur && cur.length + w.length / 2 > d && ra.length >= 0) { ra.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; } if (cur) { if (cur.length < 12 && ra.length) ra[ra.length - 1] += ' ' + cur; else ra.push(cur); } } return ra; }

/* ================= DÒNG THỜI GIAN ================= */
const soTieng = s => String(s).split(/\s+/).filter(Boolean).length;
const uoc = y => y.loi ? Math.max(.9, soTieng(y.loi) / 3.9) : 2;
function loiCua(kb) { // danh sách câu cần đọc
  const r = []; kb.canh.forEach((c, i) => c.y.forEach((y, j) => { if (y.loi) r.push({ i, j, loi: y.loi, ai: y.ai || null, giong: y.loai === 'noi' ? kb.vai[y.ai].giong : y.doc ? kb.vai[y.doc].giong : kb.ke, loai: y.loai, cam: y.d.cam }); })); return r; }
const nangNhat = (B, hang) => { if (!B || B.kieu !== 'hoadon' || !hang || hang.length !== 1) return -1; let q = -1, v = 0; B.d.forEach((r, i) => { if (r.dam || !doSo(r.b)) return; const x = +String(r.b).replace(/\D/g, '') || 0; if (x > v) { v = x; q = i; } }); return hang[0] === q ? q : -1; };
/* phụ đề từng chữ: chia giờ cho từng từ theo tiếng thật.
   nh = các đoạn có tiếng [[đầu, cuối], …] (giây, tính từ đầu câu). Chỗ giọng ngắt được ghim vào dấu câu gần nhất. */
function chiaTu(cum, d, nh) { const tu = []; cum.forEach((c, q) => c.split(/\s+/).filter(Boolean).forEach(w => { const so = (w.match(/\d/g) || []).length; tu.push({ w, q, n: so ? so * 4 : 3 + .35 * Math.min(6, w.replace(/[^\p{L}]/gu, '').length), dau: /[.,;:!?…]["”]?$/.test(w) }); }));
  const D = nh && nh.length ? nh : [[0, d]], V = D.reduce((z, x) => z + x[1] - x[0], 0), tong = tu.reduce((z, x) => z + x.n, 0) || 1; let c = 0; tu.forEach(x => { c += x.n / tong; x.c = c; });
  const ghim = [[0, 0]]; let v = 0; for (let j = 0; j < D.length - 1; j++) { v += D[j][1] - D[j][0]; let hay = null; tu.slice(0, -1).forEach(x => { const l = Math.abs(x.c * V - v); if (x.dau && x.c > ghim[ghim.length - 1][0] + 1e-6 && l < .5 && (!hay || l < hay[0])) hay = [l, x.c]; }); if (hay) ghim.push([hay[1], v]); } ghim.push([1, V]);
  const sang = x => { let k = 1; while (k < ghim.length - 1 && ghim[k][0] < x - 1e-9) k++; const [a, va] = ghim[k - 1], [b, vb] = ghim[k]; return va + (vb - va) * (x - a) / Math.max(1e-9, b - a); };
  const gio = (x, dau) => { let z = 0; for (let j = 0; j < D.length; j++) { const l = D[j][1] - D[j][0]; if (j === D.length - 1 || (dau ? x < z + l - 1e-6 : x <= z + l + 1e-6)) return D[j][0] + Math.max(0, x - z); z += l; } };
  let tr = 0; tu.forEach(x => { x.a = gio(sang(tr), 1); x.b = gio(sang(x.c), 0); tr = x.c; }); return tu; }
function build(kb, dai, nhip) {
  const Q = kb.kieu !== 'tranh', tl = { kb, pk: [], shots: [], phu: [], bong: [], nguoi: [], am: [], noi: [], canh: [], phan: [], T: 0 }; let t = .25, n = 0;
  const am = (ten, luc, to) => tl.am.push({ ten, t: +luc.toFixed(3), to: to == null ? 1 : to });
  const khongKe = !kb.canh.some(c => c.y.some(y => y.loai === 'ke')); // kịch bản toàn lời thoại (như hai con chó): lời thoại cũng lên phụ đề
  kb.canh.forEach((c, ci) => {
    const N = NEN[c.nen], t0 = ci ? t : 0, k = c.co.length, kc = (k === 1 ? 0 : Q ? (k === 2 ? 600 : k === 3 ? 440 : 340) : k === 2 ? 470 : 340) * (c.co.some(x => DANG[kb.vai[x].dang].cho) ? 1.3 : 1);
    const cs = { i: ci, nhan: c.nhan, nen: c.nen, gio: c.gio, mua: c.mua, cat: c.cat, doi: Q && k > 1 ? c.doi : null, t0, t1: 0, amb: c.mua ? 'mua' : c.gio === 'dem' && N.amb === 'que' ? 'dem' : N.amb };
    const A = c.co.map((ten, q) => ({ ten, dang: kb.vai[ten].dang, x: (Q ? QX : N.fx) + (q - (k - 1) / 2) * kc, f: k === 1 ? 1 : q < k / 2 ? 1 : -1, ci, ev: [{ t: t0 - 9, hanh: 'dung', cam: 'thuong' }] }));
    cs.A = A; tl.canh.push(cs); const tim_ = x => A.find(a => a.ten === x); if (ci && !c.cat) { am('vut', t0 - .2, .8); t += .3; }
    let truocShot = null;
    const dat = (d, luc) => { const a = d.ai && tim_(d.ai); if (!a || !(d.hanh || d.cam)) return; const cu = a.ev[a.ev.length - 1]; const h = d.hanh || (GIU.has(cu.hanh) || Q && DI[cu.hanh] ? cu.hanh : 'dung');
      if (h === 'vao') { a.ev.forEach(e => e.an = 1); for (let s = 0; s < 4; s++) am('buoc', luc + s * .3, .6); } if (h === 'ra') { a.ra = luc; for (let s = 0; s < 4; s++) am('buoc', luc + s * .3, .6); }
      a.ev.push({ t: luc, hanh: h, cam: d.cam || (d.hanh ? (cu.cam === 'khoc' ? 'buon' : cu.cam) : 'thuong') });
      if (h === 'goidien' && cu.hanh !== 'goidien') am('chuong', luc - .1, .7); if (h === 'demtien' || h === 'duatien') am('tien', luc + .25, .8); if (h === 'motu') am('tu', luc + .3, .9); if (h === 'giatminh') am('boong', luc, .5); if (h === 'ruabat') am('nuoc', luc, .5); if (h === 'vac' || h === 'lamviec') am('may', luc + .3, .5); if (h === 'keovali') am('vali', luc, .5); if (h === 'doc' || h === 'hoc') am('giay', luc + .15, .7);
      if (h === 'duatien' && A.length > 1) { const b = A.find(z => z !== a); const l = b.ev[b.ev.length - 1]; b.ev.push({ t: luc + .5, hanh: 'nhan', cam: l.cam }); }
      if (h === 'om' && A.length > 1) { const b = A.find(z => z !== a); b.ev.push({ t: luc + .1, hanh: 'om', cam: b.ev[b.ev.length - 1].cam }); } };
    c.y.forEach((y, yi) => {
      const d = y.loi ? (dai ? dai[n] : uoc(y)) : (y.loai === 'chu' ? (y.phan ? 2.8 : 1.9) : 1.5); if (y.loi) n++;
      const ro = (y.truoc || []).filter(q => !y.d.ai || q.ai === y.d.ai); if (y.loai === 'ke' && ro.length) y.d = { ...y.d, cam: ro.some(q => q.cam) ? null : y.d.cam, hanh: ro.some(q => q.hanh) ? null : y.d.hanh }; // chỉ dẫn [Tên: …] đứng trên lời máy tự đoán
      (y.truoc || []).forEach(q => dat(q, t - .1)); dat(y.d, t - .05);
      const a = y.ai && tim_(y.ai); if (a && !y.d.hanh && !GIU.has(a.ev[a.ev.length - 1].hanh) && !(Q && DI[a.ev[a.ev.length - 1].hanh])) a.ev.push({ t: t - .05, hanh: 'noi', cam: y.d.cam || a.ev[a.ev.length - 1].cam });
      const s0 = t, e0 = t + d, chot = Q && y.d.chot && y.loi ? .85 : 0, nghi = chot + (y.d.lang ? y.d.lang : (y.loai === 'noi' ? .32 : .28) + (yi === c.y.length - 1 ? .45 : 0) + (y.khung ? (y.khung.d.length && y.hang.some(q => y.khung.d[q].dam) || y.dau ? 1 : .45) : 0) + (y.dem ? y.dem * .9 : 0) + (y.hat || y.chon ? Math.max(.6, 2.7 - d) : 0) + (y.khung && y.khung.kieu === 'thang' && y.hang.includes(y.khung.d.length - 1) ? .9 : 0) + (y.the ? .9 : 0) + (y.so ? .4 : 0) + (y.nghi && !y.dem ? (y.loai === 'noi' ? 1.8 : .5) : 0) + (y.loai === 'ket' ? 1.8 : 0) + (nangNhat(y.khung, y.hang) >= 0 ? .95 : 0));
      if (y.loi) tl.noi.push({ t: s0, d, ai: y.ai, loai: y.loai });
      // cỡ cảnh
      let co = y.d.co, dich = y.ai || (y.d.ai && tim_(y.d.ai) ? y.d.ai : null) || ((y.truoc || [])[0] || {}).ai || null;
      const manh = ['khoc', 'buon', 'ngac', 'lo', 'am'].includes(y.d.cam), ng = ['motu', 'keovali', 'vac', 'lamviec', 'ruabat', 'vao', 'ra', 'om', 'duatien', 'mung', 'guc'].includes(y.d.hanh) || (y.truoc || []).some(q => ['motu', 'keovali', 'vac', 'lamviec', 'ruabat', 'vao', 'ra', 'om', 'duatien', 'mung', 'guc'].includes(q.hanh));
      if (!co) { if (y.loai === 'chu') co = 'chu'; else if (Q) co = manh && y.loai === 'noi' && ['khoc', 'buon', 'am'].includes(y.d.cam) && !c.doi && !y.nghi && !y.the ? 'trung' : 'toan'; else if (yi === 0 || ng) co = 'toan'; else if (y.loai === 'noi') co = manh ? 'can' : 'trung'; else co = dich ? (manh ? 'can' : 'trung') : 'toan'; if (!Q && truocShot && truocShot.co === co && truocShot.dich === dich) co = co === 'can' ? 'trung' : co === 'trung' ? (manh ? 'can' : 'toan') : dich ? 'trung' : 'toan'; }
      if (c.nen === 'may_bay' && co !== 'chu' && co !== 'vat') co = 'toan'; if (y.loai === 'ket') co = 'ket'; if (y.khung) co = 'khung'; if (Q && c.doi && (co === 'can' || co === 'trung')) co = 'toan';
      const S = { t0: yi === 0 ? t0 : s0 - .06, t1: 0, co, dich: dich || A[0].ten, ci, vat: y.d.vat, khung: y.khung, ket: y.ket, ...(() => { const w = x => x.split(/\s+/).filter(Boolean).length, db = y.cta ? d * (1 - w(y.cta) / w(y.loi)) : d; return { hoi: s0 + db * .6, moi: y.cta ? s0 + db : null }; })(), chu: y.chu, phan: y.phan, tb: s0, te: e0, lat: n % 2 }; if (y.phan) tl.phan.push({ t: +Math.max(0, S.t0).toFixed(2), so: y.phan, ten: y.chu });
      if (y.hai) {
        S.hai = y.hai;
        if (y.hai.sau.some((a,i) => a.tien !== y.hai.truoc[i].tien)) am(y.hai.phi ? 'dau' : 'tien', s0, .55);
      }
      if (y.khung) { const B = y.khung; B.het = e0 + nghi; if (B.t0 == null) { B.t0 = S.t0; B.ai = kb.vai[kb.chinh].dang; B.lv = (B.leo && B.leo.length ? B.leo : [{ ten: kb.chinh, den: 99 }]).map(l => ({ dang: (kb.vai[l.ten] || kb.vai[kb.chinh]).dang, den: Math.max(0, Math.min(B.d.length, l.den)), nhan: nhanCua(c.nhan, l.ten) })); } const m = y.hang.length, b0 = Math.min(1.25, (d - .15) / Math.max(1, m)); if (B.kieu === 'lich') { B.t1 = e0; const n = B.d.length - 1, per = Math.min(.55, Math.max(.8, e0 - B.t0 - .4) * .85 / Math.max(1, n)); for (let q = 0; q < n; q++) am('giay', B.t0 + .4 + q * per, .7); } if (y.hat) { B.hat = s0 + .05; am('tram', s0, .5); am('vut', s0 + 1.05, 1); am('ting', s0 + 1.15, .9); } if (y.chon) { B.chon = { ...y.chon, t: s0 + .1 }; am('ting', s0 + .1, .8); for (let q = 0; q < 6; q++) am('buoc', s0 + .25 + q * .35, .5); }
        y.hang.forEach((q, i) => { B.moc[q] = s0 + (B.kieu === 'da' ? .34 : .12) + i * b0; if (B.kieu === 'hoadon' && nangNhat(B, y.hang) === q) { B.tre = { i: q, d: 1.1 }; am('tien', B.moc[q] + 1.25, .9); } if (B.kieu === 'lich') return; if (B.kieu === 'da') { am('vut_nhe', B.moc[q] - .36, .9); am('dau', B.moc[q], 1); } else if (B.kieu === 're' || B.kieu === 'thang') am('bup', B.moc[q], 1); else if (B.kieu === 'hoadon') { am('may_in', B.moc[q] - .04, .8); am(B.d[q].dam ? 'ting' : 'tach', B.moc[q] + .3, 1); if (doSo(B.d[q].b) || B.d[q].dam) am('but', B.moc[q] + .5, .9); } else am(B.d[q].dam ? 'ting' : B.kieu === 'cot' ? 'bup' : 'tach', B.moc[q], .7); }); if (y.dau) { const z = s0 + Math.max(.2, d * .42); B.dau.push({ s: y.dau, t: z }); am('dau', z, 1); } }
      const het = e0 + nghi * .85; if (y.the) { tl.pk.push({ loai: 'the', d: y.the, t0: s0 - .05, t1: het, ci }); am('dau', s0, .7); } if (y.so) { tl.pk.push({ loai: 'so', s: y.so, t0: s0 + .15, t1: het, ci }); am('ting', s0 + .15, .9); } if (y.nghi) { tl.pk.push({ loai: 'nghi', ai: y.nghi.ai, s: y.nghi.s, v: y.nghi.v, t0: y.loai === 'noi' ? e0 : s0 + .1, t1: het, ci }); if (/tầng|nhà lầu|biệt thự|xây nhà/i.test(y.nghi.s)) for (let q = 0; q < Math.min(7, +(y.nghi.s.match(/\d+/) || [4])[0]); q++) am('bup', (y.loai === 'noi' ? e0 : s0 + .1) + .3 + q * .34, .8); } if (y.dem) { tl.pk.push({ loai: 'dem', n: y.dem, t0: e0 + .1, t1: e0 + .1 + y.dem * .9, ci }); for (let q = 0; q < y.dem; q++) am('tach', e0 + .1 + q * .9, 1); }
      if (co === 'vat') am('vut_nhe', S.t0, .5); if (co === 'chu') am('tram', S.t0 + .1, .6);
      const cuoi = tl.shots[tl.shots.length - 1]; if (cuoi && cuoi.ci === ci) cuoi.t1 = S.t0; tl.shots.push(S); truocShot = S;
      if (Q && co === 'vat' && d > 2.4) { const g2 = s0 + d * .5; S.t1 = g2; tl.shots.push({ ...S, co: 'toan', t0: g2, vat: null }); }
      if (d > (co === 'vat' ? 2.5 : 4.6) && !Q && !['chu', 'khung', 'ket'].includes(co) && c.nen !== 'may_bay') { const ph = co === 'toan' ? 'trung' : co === 'vat' ? 'toan' : co === 'trung' ? 'can' : 'trung'; const g = s0 + d * .52; S.t1 = g; const S2 = { ...S, co: ph, t0: g, vat: null }; tl.shots.push(S2); truocShot = S2; }
      if (chot && !['chu', 'khung', 'ket', 'vat'].includes(co)) { // khoảnh khắc chốt câu hài: đứng hình, máy dí sát mặt người nói, rồi trở lại
        const L = tl.shots[tl.shots.length - 1]; L.t1 = e0; const C = { ...L, co: 'chot', t0: e0, t1: e0 + .8, dich: y.ai || L.dich, vat: null }, V = { ...L, t0: e0 + .8, t1: 0 }; tl.shots.push(C, V); truocShot = V; am('chot', e0, 1); }
      // phụ đề / bong bóng
      if (y.loai === 'ke' || y.loai === 'noi' && khongKe) { const cum = chiaPhu(y.loi), tu = chiaTu(cum, d, nhip && nhip[n - 1]), ds = cum.map((c, q) => tu.filter(x => x.q === q).map(x => ({ w: x.w, a: s0 + x.a, b: s0 + x.b }))); danhTuKhoa(ds, y.nhan, Object.keys(kb.vai)); cum.forEach((c, q) => { if (ds[q].length) tl.phu.push({ t0: q ? ds[q][0].a : s0, t1: q < cum.length - 1 && ds[q + 1].length ? ds[q + 1][0].a : e0 + nghi * .7, s: c, tu: ds[q] }); }); }
      if (y.loai === 'noi') { tl.bong.push({ t0: s0 - .08, t1: y.nghi ? e0 + .05 : e0 + nghi * .75, ai: y.ai, s: y.loi, ci, dt: !!(c.doi && A.length > 1 && y.ai === A[1].ten) }); am('bup', s0 - .08, .5); }
      t = e0 + nghi;
    });
    const l = tl.shots[tl.shots.length - 1]; l.t1 = t; cs.t1 = t;
    if (Q && !cs.doi && c.nen !== 'may_bay') { const dc = [], truoc = tl.canh[ci - 1]; A.forEach(a => a.ev.forEach((e, i) => { if (DI[e.hanh]) dc.push({ ai: a.ten, t0: e.t, t1: (a.ev[i + 1] || { t: 1e9 }).t, v: DI[e.hanh] * a.f, cung: e.hanh !== 'chay', h: e.hanh }); }));
      A.forEach(a => { a.dc = dc; const e = a.ev.filter(z => z.t < t0 + 1.2).pop(), cu = truoc && truoc.nen === c.nen && truoc.A.some(z => z.ten === a.ten); if (!c.cat && !cu && a.x && ['dung', 'noi', 'chitay', 'gatdau', 'lacdau', 'nhinxa', 'vay'].includes(e.hanh) && !dc.some(d => d.t0 < t0 + 1.4)) { a.vt = ci ? t0 + .05 : -.25; if (ci) for (let q = 0; q < 2; q++) am('buoc', t0 + .25 + q * .3, .35); } }); dc.forEach(d => { for (let q = 0; q < Math.min(14, (Math.min(d.t1, t) - d.t0) / .38); q++) am('buoc', d.t0 + .1 + q * .38, .35); }); }
  });
  tl.shots.forEach((s, i) => { if (!s.t1) s.t1 = (tl.shots[i + 1] || { t0: t }).t0; });
  new Set(tl.shots.map(s => s.khung).filter(Boolean)).forEach(B => mocQuay(B).slice(1).forEach(([m, v]) => { if (v === 'mat' || v === 'toan') am('vut_nhe', m, .45); }));
  tl.T = t + .7; tl.shots[tl.shots.length - 1].t1 = tl.T + 9; tl.canh[tl.canh.length - 1].t1 = tl.T + 9;
  tl.canh.forEach(c => { if (!c.mua && c.t1) return; }); return tl;
}

/* ================= CỌ VẼ ================= */
let g, T = 0, boil = 0, sd = 0, HALO = 0;
const rnd = n => { const x = Math.sin(n * 127.1 + boil * 311.7) * 43758.5; return x - Math.floor(x) - .5; };
const j = (a = 1.8) => HALO ? 0 : rnd(++sd) * a;
const HC0 = 'rgba(255,248,230,.62)'; let HC = HC0;
function P(p, { close, fill, w = 7, col = INK, jit = 1.6 } = {}) { g.beginPath(); p.forEach((q, i) => { const x = q[0] + j(jit), y = q[1] + j(jit); i ? g.lineTo(x, y) : g.moveTo(x, y); }); if (close) g.closePath(); g.lineJoin = g.lineCap = 'round'; if (HALO) { g.lineWidth = (w || 2) + 9; g.strokeStyle = HC; g.stroke(); return; } if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = col; g.stroke(); } }
function E(x, y, rx, ry, fill, w = 6, col = INK, rot = 0) { g.beginPath(); g.ellipse(x + j(1), y + j(1), Math.max(.1, rx), Math.max(.1, ry), rot, 0, 7); if (HALO) { g.lineWidth = w + 9; g.strokeStyle = HC; g.stroke(); return; } if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = col; g.stroke(); } }
const R = (x, y, w, h, fill, lw = 6, col = INK) => P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { close: 1, fill, w: lw, col });
function TX(s, x, y, size, { w = 700, col = INK, al = 'center', vien = 0, vm = INK, mw } = {}) { g.font = `${w} ${size}px ${FT}`; g.textAlign = al; g.textBaseline = 'middle'; if (vien) { g.lineJoin = 'round'; g.lineWidth = vien; g.strokeStyle = vm; g.strokeText(s, x, y, mw); } g.fillStyle = col; if (mw) g.fillText(s, x, y, mw); else g.fillText(s, x, y); }
function goi(s, size, maxw, w = 700) { g.font = `${w} ${size}px ${FT}`; const o = []; let c = ''; for (const t of s.split(/\s+/)) { const n = c ? c + ' ' + t : t; if (g.measureText(n).width > maxw && c) { o.push(c); c = t; } else c = n; } if (c) o.push(c); if (o.length > 1) { // cân hai dòng cuối cho đẹp
    const a = o[o.length - 2].split(' '), b = o[o.length - 1]; if (b.length < o[o.length - 2].length * .45 && a.length > 2) { const x = a.pop(); if (g.measureText(x + ' ' + b).width < maxw) { o[o.length - 2] = a.join(' '); o[o.length - 1] = x + ' ' + b; } } } return o; }

/* ================= ĐỒ VẬT CẦM TAY / ĐỒ VẬT CẬN CẢNH ================= */
function toTien(x, y, s, r = 0, mau = '#8fc3a0') { g.save(); g.translate(x, y); g.rotate(r); R(-46 * s, -22 * s, 92 * s, 44 * s, mau, 4.5 * Math.min(1.6, s)); E(0, 0, 13 * s, 13 * s, 'rgba(255,255,255,.55)', 3 * Math.min(1.6, s)); if (!HALO) { g.strokeStyle = 'rgba(31,27,26,.35)'; g.lineWidth = 2 * s; g.strokeRect(-39 * s, -16 * s, 78 * s, 32 * s); } g.restore(); }
const CAM_DO = {
  choi: h => { const d = h[0] < 0 ? -1 : 1, x = h[0] + d * 46; P([[h[0] - d * 30, h[1] - 74], [x, -46]], { w: 9, col: '#8a5a34' }); P([[x - 12, -50], [x + 12, -50], [x + 40, -2], [x - 34, -2]], { close: 1, fill: '#e8c56a', w: 6 }); P([[x - 8, -30], [x - 12, -6]], { w: 4 }); P([[x + 8, -30], [x + 14, -6]], { w: 4 }); },
  dien_thoai: h => { g.save(); g.translate(h[0], h[1]); R(-13, -36, 26, 54, '#2c2a2e', 5); if (!HALO) { g.fillStyle = '#9fd0ea'; g.fillRect(-8, -29, 16, 38); } g.restore(); },
  dt_xem: h => { g.save(); g.translate(h[0], h[1] - 6); g.rotate((h[0] < 0 ? 1 : -1) * .5); if (!HALO) { const q = g.createRadialGradient(0, -20, 4, 0, -20, 120); q.addColorStop(0, 'rgba(170,220,255,.45)'); q.addColorStop(1, 'rgba(170,220,255,0)'); g.fillStyle = q; g.fillRect(-120, -140, 240, 240); } R(-12, -34, 24, 50, '#2c2a2e', 5); if (!HALO) { g.fillStyle = '#bfe6ff'; g.fillRect(-7, -28, 14, 36); } g.restore(); },
  tien: h => { for (let i = 0; i < 3; i++) toTien(h[0] + 10 + i * 5, h[1] - 14 - i * 6, .74, -.25 + i * .16); },
  phong_bi: h => { g.save(); g.translate(h[0] + 16, h[1] - 8); g.rotate(-.12); R(-36, -24, 72, 48, '#f3dfb0', 5); P([[-36, -24], [0, 6], [36, -24]], { w: 4 }); g.restore(); },
  giay: h => { g.save(); g.translate(h[0] + 14, h[1] - 26); g.rotate(-.1); R(-30, -40, 60, 80, '#fffdf6', 5); if (!HALO) { g.strokeStyle = '#9b938a'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-20, -26 + i * 13); g.lineTo(i == 4 ? 4 : 20, -26 + i * 13); g.stroke(); } } g.restore(); },
  sach: h => { P([[h[0] - 42, h[1] - 44], [h[0] + 4, h[1] - 32], [h[0] + 50, h[1] - 44], [h[0] + 50, h[1] + 12], [h[0] + 4, h[1] + 24], [h[0] - 42, h[1] + 12]], { close: 1, fill: '#fffdf6', w: 5 }); P([[h[0] + 4, h[1] - 32], [h[0] + 4, h[1] + 24]], { w: 4 }); },
  bat: h => { P([[h[0] - 34, h[1] - 22], [h[0] + 34, h[1] - 22], [h[0] + 20, h[1] + 10], [h[0] - 20, h[1] + 10]], { close: 1, fill: RED, w: 5 }); if (!HALO) for (let i = 0; i < 2; i++) { const q = (T * .6 + i / 2) % 1; g.globalAlpha = .7 * (1 - q); P([[h[0] - 10 + i * 20, h[1] - 30 - q * 34], [h[0] - 4 + i * 20, h[1] - 42 - q * 34]], { w: 4, col: '#fff' }); g.globalAlpha = 1; } },
  thung: h => { R(h[0] - 18, h[1] - 74, 104, 84, '#c99358', 6); R(h[0] + 22, h[1] - 74, 24, 84, '#e0b57f', 3); },
  dia: h => E(h[0] + 24, h[1] - 8, 38, 32, '#fff', 5),
};
// xe máy số kiểu Việt Nam, nhìn ngang; (x, y) là điểm chạm đất ở giữa, f = 1 đầu xe quay phải, -1 quay trái
function xeMay(x, y, s, c = '#d8432b', f = 1) { bongDo(x, y + 4 * s, 250 * s, 26 * s); g.save(); g.translate(x, y); g.scale(s * f, s);
  for (const X of [-165, 170]) { E(X, -72, 72, 72, '#2b2b33', 10); E(X, -72, 30, 30, '#b9c4c8', 7); } P([[170, -72], [122, -270]], { w: 15 });
  P([[-40, -84], [-250, -96]], { w: 24 }); P([[-40, -84], [-250, -96]], { w: 12, col: '#b9c4c8' }); E(-40, -98, 54, 36, '#8d979b', 8);
  P([[-252, -150], [-215, -205], [-30, -212], [40, -160], [10, -116], [-200, -118]], { close: 1, fill: c, w: 9 });
  R(-212, -244, 210, 36, '#2b2b33', 8); R(-262, -194, 54, 34, '#fffdf6', 5); R(-268, -150, 26, 22, RED, 5);
  P([[10, -116], [78, -128], [118, -262]], { w: 24 }); P([[10, -116], [78, -128], [118, -262]], { w: 12, col: c });
  P([[64, -126], [100, -256], [150, -266], [134, -146]], { close: 1, fill: c, w: 8 });
  const vanh = (w, col) => { g.beginPath(); g.arc(170, -72, 92, -2.75, -.45); g.lineWidth = w; g.strokeStyle = col; g.lineCap = 'round'; g.stroke(); }; vanh(26, INK); vanh(12, c); // chắn bùn trước
  P([[94, -294], [156, -280]], { w: 13 }); E(166, -268, 22, 18, '#ffe9a0', 6); P([[122, -284], [104, -336]], { w: 6 }); E(100, -346, 17, 12, '#cfe0f5', 5);
  g.restore(); }
const VE_VAT = {
  xe_may: () => { g.rotate(Math.sin(T * 2) * .01); xeMay(0, 190, 1.2, '#d8432b'); },
  vali_mo() { R(-330, -300, 660, 270, '#2f6f9f', 12); R(-296, -268, 592, 206, '#e9dcc0', 6); for (let i = 1; i < 4; i++) P([[-296, -268 + i * 52], [296, -268 + i * 52]], { w: 3, col: '#cdbb94' }); // nắp
    const lo = (x, y, c) => { R(x - 48, y - 130, 96, 130, '#f7efdc', 8); R(x - 42, y - 96, 84, 90, c, 0); R(x - 54, y - 154, 108, 30, RED, 8); }; lo(-212, 46, '#c98f55'); lo(-92, 30, '#c98f55'); lo(212, 46, '#c98f55');
    for (let i = 0; i < 4; i++) { g.save(); g.translate(36 + i * 34, 10 - (i % 2) * 22); g.rotate(-.25 + i * .16); g.beginPath(); g.roundRect(-17, -120, 34, 150, 17); g.fillStyle = '#d8604a'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.restore(); }
    R(-330, 20, 660, 250, '#3d87bd', 12); P([[-330, 84], [330, 84]], { w: 6 }); R(-62, 122, 124, 56, '#f2c14e', 8); E(0, 150, 9, 9, INK, 0); for (const x of [-270, 270]) { E(x, 286, 28, 28, '#4d4a48', 9); } },
  ruoc() { R(-190, -190, 380, 440, '#fdf8ea', 13); g.save(); g.beginPath(); g.rect(-176, -90, 352, 326); g.clip(); FR(-176, -90, 352, 326, '#d39a58'); for (let i = 0; i < 90; i++) { const x = -176 + (i * 137) % 352, y = -84 + (i * 71) % 316, a = i * 1.7; P([[x, y], [x + Math.cos(a) * 34, y + Math.sin(a) * 18]], { w: 6, col: i % 3 ? '#b87a3c' : '#e8ba7c', jit: 1 }); } g.restore(); R(-214, -272, 428, 88, RED, 13); P([[-190, -228], [190, -228]], { w: 5 }); R(-130, -20, 260, 130, '#fff', 9); TX('RUỐC MẸ', 0, 24, 46, { w: 800 }); TX('rang', 0, 74, 38, { w: 600, col: '#6d6660' }); },
  thu() { g.save(); g.rotate(-.03); FR(-236, -286, 500, 610, INK); R(-250, -300, 500, 610, '#fffdf2', 11); for (let i = 0; i < 9; i++) P([[-196, -200 + i * 54], [i === 8 ? -40 : 196 - (i * 37) % 60, -200 + i * 54]], { w: 8, col: '#2046aa', jit: 5 }); g.restore(); },
  cong_thuc() { g.save(); g.rotate(-.03); FR(-236, -286, 500, 610, INK); R(-250, -300, 500, 610, '#fffdf2', 11); for (let i = 0; i < 9; i++) P([[-216, -176 + i * 52], [216, -176 + i * 52]], { w: 2.5, col: '#b9cfe0', jit: 1 }); TX('Cách rang ruốc', 0, -232, 54, { w: 800, col: '#2046aa' }); ['1. Thịt nạc, luộc chín', '2. Xé cho thật nhỏ', '3. Nước mắm, vừa thôi', '4. Lửa nhỏ, đảo đều tay', '5. Nhớ ăn cơm đầy đủ'].forEach((q, i) => TX(q, -212, -142 + i * 82, 39, { al: 'left', w: 700, col: i === 4 ? RED : '#2046aa' })); g.restore(); }, // cận cảnh, gốc toạ độ ở giữa khung, rộng ~700
  tien: () => { for (let i = 0; i < 9; i++) toTien(Math.sin(i * 2.4) * 120 - 10, 170 - i * 34, 4.1, Math.sin(i * 1.7) * .16, ['#8fc3a0', '#e6a9a0', '#a7bfe0', '#cdb88f'][i % 4]); P([[-210, 10], [210, -30]], { w: 24, col: '#b4553a' }); },
  phong_bi: () => { g.rotate(-.06); R(-300, -190, 600, 380, '#f3dfb0', 11); P([[-300, -190], [0, 50], [300, -190]], { w: 10 }); toTien(60, -200, 3, .08); R(-300, -120, 600, 310, '#efd59c', 11); P([[-300, -120], [0, 80], [300, -120]], { w: 9 }); },
  ve: () => { g.rotate(-.08); R(-340, -160, 680, 320, '#fffdf6', 11); R(-340, -160, 680, 86, BLUE, 9); TX('THẺ LÊN MÁY BAY', -20, -115, 46, { w: 800, col: '#fff' }); TX('HAN', -210, 10, 92, { w: 800 }); TX('TPE', 60, 10, 92, { w: 800 }); P([[-120, 10], [-40, 10]], { w: 9 }); P([[-60, -10], [-38, 10], [-60, 30]], { w: 9 }); TX('Hà Nội', -210, 84, 34, { w: 600, col: '#6d6660' }); TX('Đài Bắc', 60, 84, 34, { w: 600, col: '#6d6660' }); g.setLineDash([16, 14]); P([[190, -74], [190, 160]], { w: 6, jit: 0 }); g.setLineDash([]); for (let i = 0; i < 9; i++) R(222 + i * 11, -40, i % 3 ? 4 : 8, 160, INK, 0); },
  ho_chieu: () => { g.rotate(.06); R(-200, -270, 400, 540, '#2f6b4f', 12); E(0, -40, 92, 92, null, 9, '#e8c56a'); P([[0, -110], [20, -56], [78, -56], [32, -22], [50, 34], [0, 0], [-50, 34], [-32, -22], [-78, -56], [-20, -56]], { close: 1, fill: '#e8c56a', w: 0 }); TX('HỘ CHIẾU', 0, 130, 54, { w: 800, col: '#e8c56a' }); TX('PASSPORT', 0, 190, 34, { w: 700, col: '#e8c56a' }); },
  giay: () => { g.rotate(-.04); R(-230, -320, 460, 640, '#fffdf6', 11); TX('HỢP ĐỒNG', 0, -250, 54, { w: 800 }); for (let i = 0; i < 8; i++) P([[-170, -180 + i * 46], [i % 3 == 2 ? 60 : 170, -180 + i * 46]], { w: 8, col: '#b9b0a4' }); P([[40, 250], [80, 215], [100, 262], [140, 222], [172, 250]], { w: 8, col: BLUE }); },
  so_no: () => { g.rotate(-.05); R(-280, -300, 560, 600, '#fffdf6', 11); R(-280, -300, 560, 96, '#b4553a', 9); TX('SỔ VAY', 0, -252, 56, { w: 800, col: '#fff' }); for (let i = 0; i < 6; i++) { P([[-230, -120 + i * 70], [60, -120 + i * 70]], { w: 7, col: '#b9b0a4' }); P([[110, -120 + i * 70], [230, -120 + i * 70]], { w: 9, col: RED }); } },
  vali: () => { P([[-70, -230], [-70, -330], [70, -330], [70, -230]], { w: 16 }); R(-230, -230, 460, 520, BLUE, 13); for (const x of [-120, 0, 120]) P([[x, -190], [x, 250]], { w: 8, col: '#24577f' }); R(-120, -60, 240, 110, '#fffdf6', 8); TX('NAM', 0, -2, 64, { w: 800 }); E(-160, 304, 24, 24, INK, 0); E(160, 304, 24, 24, INK, 0); },
  dien_thoai: () => { g.rotate(Math.sin(T * 34) * .018); R(-190, -350, 380, 700, '#2c2a2e', 14); R(-160, -310, 320, 600, '#33507a', 6); E(0, -130, 84, 84, '#f3e6d2', 8); g.save(); g.translate(0, -126); g.scale(.95, .95); P([[-22, 2], [-14, 2]], { w: 9 }); P([[14, 2], [22, 2]], { w: 9 }); g.beginPath(); g.arc(0, 18, 18, .3, 2.84); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.restore(); E(34, -214, 34, 30, '#4b4542', 6); TX('Mẹ', 0, 20, 72, { w: 800, col: '#fff' }); TX('đang gọi…', 0, 84, 36, { w: 600, col: '#cfe0f5' }); E(-76, 196, 48, 48, RED, 7); E(76, 196, 48 + Math.sin(T * 9) * 4, 48 + Math.sin(T * 9) * 4, '#3fae6a', 7); },
  sach: () => { g.scale(5.2, 5.2); CAM_DO.sach([-4, 10]); g.scale(1 / 5.2, 1 / 5.2); for (let i = 0; i < 4; i++) { P([[-210, -120 + i * 46], [-40, -80 + i * 46]], { w: 6, col: '#b9b0a4' }); P([[50, -80 + i * 46], [210, -120 + i * 46]], { w: 6, col: '#b9b0a4' }); } },
  mi: () => { P([[-250, -60], [250, -60], [160, 190], [-160, 190]], { close: 1, fill: RED, w: 12 }); E(0, -60, 250, 66, '#f4d58a', 11); for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(-120 + i * 48, -60 + Math.sin(i * 2) * 14, 52, 18, i, 0, 7); g.lineWidth = 7; g.strokeStyle = '#d19b3a'; g.stroke(); } P([[60, -70], [300, -330]], { w: 14, col: '#8a5a34' }); P([[100, -60], [340, -310]], { w: 14, col: '#8a5a34' }); for (let i = 0; i < 3; i++) { const q = (T * .4 + i / 3) % 1; g.globalAlpha = .55 * (1 - q); P([[-100 + i * 80, -140 - q * 130], [-80 + i * 80, -180 - q * 130], [-100 + i * 80, -220 - q * 130]], { w: 13, col: '#fff' }); g.globalAlpha = 1; } },
  dong_ho: () => { E(0, 0, 260, 260, '#fffdf6', 16); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; P([[Math.sin(a) * 210, -Math.cos(a) * 210], [Math.sin(a) * 232, -Math.cos(a) * 232]], { w: 10 }); } const a = T * .9; P([[0, 0], [Math.sin(2.1 + a / 12) * 120, -Math.cos(2.1 + a / 12) * 120]], { w: 18 }); P([[0, 0], [Math.sin(a) * 185, -Math.cos(a) * 185]], { w: 12 }); E(0, 0, 16, 16, RED, 6); },
  lich: () => { R(-230, -280, 460, 560, '#fffdf6', 12); R(-230, -280, 460, 130, RED, 11); TX('THÁNG', 0, -212, 56, { w: 800, col: '#fff' }); const k = Math.floor(T * 5) % 12 + 1; TX('' + k, 0, 60, 260, { w: 800 }); },
  anh: () => { g.rotate(-.05); R(-310, -240, 620, 480, '#8a5a34', 12); R(-260, -190, 520, 380, '#dcecf2', 8); [['bo', -150], ['nam', 0], ['me', 150]].forEach(([d, x]) => { g.save(); g.translate(x, 250); g.scale(.8, .8); nguoi({ dang: d, f: 1, p: { ...GOC, look: 0 }, cam: 'cuoi', noi: 0 }); g.restore(); }); R(-310, 190, 620, 52, '#8a5a34', 0); P([[-310, 240], [310, 240]], { w: 12 }); },
  chia_khoa: () => { g.rotate(-.6); E(-150, 0, 90, 90, '#e8c56a', 14); E(-150, 0, 36, 36, '#fffdf6', 11); R(-60, -22, 300, 44, '#e8c56a', 12); R(150, 22, 30, 50, '#e8c56a', 11); R(204, 22, 30, 40, '#e8c56a', 11); },
  bang: () => { R(-320, -220, 640, 440, '#fff6df', 13); R(-290, -190, 580, 380, null, 6, '#c9a24a'); TX('BẰNG TỐT NGHIỆP', 0, -110, 54, { w: 800, col: '#b32a16' }); for (let i = 0; i < 3; i++) P([[-200, -30 + i * 48], [200, -30 + i * 48]], { w: 7, col: '#cfc2a2' }); E(190, 150, 52, 52, RED, 9); },
};

/* ================= DÁNG ĐIỆU ================= */
const GOC = { aF: [14, 24], aB: [-14, -4], l1: [10, 6], l2: [-10, -6], hip: 0, lean: 0, tilt: 0, look: 1, ly: 0, dx: 0, dy: 0 };
const GIU = new Set(['xemdt', 'ngoidt', 'datxe', 'goidien', 'hoc', 'an', 'ngoi', 'ruabat', 'vac', 'lamviec', 'keovali', 'guc', 'om', 'doc', 'demtien', 'khoanhtay', 'chongnanh', 'ra', 'quet']), DI = { dibo: 250, keovalidi: 290, chay: 540, datxedi: 170 }; // px mỗi giây khi đi trong cảnh
const NGOI = { hip: 104, l1: [82, 3], l2: [72, -5] };
const s_ = (f, p = 0) => Math.sin(T * f + p);
const buoc = v => { const a = Math.sin(T * v) * 30, c = Math.cos(T * v); return { l1: [a, a - Math.max(0, -c) * 34], l2: [-a, -a - Math.max(0, c) * 34], dy: -Math.abs(Math.sin(T * v)) * 8, aF: [-a * .8, -a * .8 + 16], aB: [a * .8, a * .8 + 12] }; };
const HD = {
  dung: () => ({}), nghe: () => ({ tilt: s_(1.6) * 3 }),
  noi: (u, w, sd) => { const k = sd % 3; return k == 0 ? { aF: [38 + w * 22, 112 + s_(4.2) * 14 + w * 16] } : k == 1 ? { aF: [30 + w * 14, 96 + s_(3.6) * 16], aB: [-30 - w * 12, 34 + s_(3.6, 1) * 12] } : { aF: [58 + w * 14, 128 + s_(3.2) * 12], lean: 5 }; },
  vay: () => ({ aF: [124, 166 + s_(11) * 22] }), cuidau: () => ({ tilt: 15, ly: 13, look: .6, lean: 7, aF: [6, 4], aB: [-6, 2] }),
  khoc: () => ({ aF: [62, 168 + s_(7) * 5], tilt: 12, ly: 11, lean: 6, dy: Math.abs(s_(5)) * 4 }), omdau: () => ({ aF: [112, 214], aB: [-112, -214], tilt: 6, lean: 4 }),
  goidien: () => ({ aF: [50, 172], do: 'dien_thoai' }), xemdt: () => ({ aF: [26, 146 + s_(.9) * 3], aB: [18, 138], tilt: 15, ly: 14, look: .25, do: 'dt_xem' }),
  ngoidt: () => ({ ...NGOI, aF: [30, 134 + s_(.9) * 3], aB: [22, 126], tilt: 17, ly: 14, look: .25, lean: 6, ghe: 1, do: 'dt_xem' }),
  datxe: () => ({ aF: [55, 80], aB: [48, 84], xe: 1 }), datxedi: () => ({ ...buoc(6), aF: [55, 80], aB: [48, 84], lean: 5, xe: 1 }), demtien: () => ({ aF: [44, 100 + s_(8) * 7], aB: [34, 92], ly: 13, tilt: 9, do: 'tien' }),
  duatien: u => ({ aF: [30 + 54 * ez(u / .5), 40 + 52 * ez(u / .5)], lean: 9 * ez(u / .5), do: 'phong_bi' }), nhan: u => ({ aF: [72, 96], aB: [58, 92], tilt: 8, ly: 7 }),
  keovali: () => ({ aB: [-34, -16], keo: 1 }), om: u => ({ aF: [72, 64], aB: [66, 78], lean: 12, tilt: 12, dx: 1, nham: 1 }),
  ngoi: () => ({ ...NGOI, aF: [34, 70], aB: [24, 66], ghe: 1 }), hoc: () => ({ ...NGOI, aF: [44, 98], aB: [34, 92], ly: 14, tilt: 10, ghe: 1, do: 'sach' }),
  an: () => ({ ...NGOI, aB: [42, 112], aF: [60, 128 + s_(4) * 22], ly: 7, ghe: 1, doB: 'bat' }), guc: () => ({ ...NGOI, lean: 34, tilt: 34, ly: 13, aF: [58, 40], aB: [46, 34], ghe: 1 }),
  doc: () => ({ aF: [44, 112], aB: [34, 100], ly: 13, tilt: 9, do: 'giay' }), vac: () => ({ aF: [64, 94 + s_(3) * 4], aB: [52, 94 + s_(3) * 4], lean: -6, dy: s_(3) * 4, do: 'thung' }),
  lamviec: () => ({ aF: [52 + s_(4) * 12, 94 + s_(4, 1) * 14], aB: [40 + s_(4, 2) * 12, 88 + s_(4, 3) * 14], ly: 12, tilt: 8, ban: 1 }), ruabat: () => ({ aF: [56 + s_(9) * 8, 98], aB: [46 - s_(9) * 8, 92], ly: 11, tilt: 7, bon: 1, do: 'dia' }),
  chitay: u => ({ aF: [88, 90 + s_(3) * 3], lean: 5 }), khoanhtay: () => ({ aF: [34, 118], aB: [28, 112] }), chongnanh: () => ({ aF: [42, -44], aB: [-42, 44] }),
  mung: u => ({ aF: [150, 172 + s_(9) * 9], aB: [-150, -172 - s_(9) * 9], dy: -Math.abs(s_(7)) * 34, ly: -7 }), giatminh: u => ({ aF: [112, 160], aB: [-112, -160], dy: u < .4 ? -Math.sin(u / .4 * Math.PI) * 60 : 0 }),
  lacdau: () => ({ look: s_(8) * 1.1 }), gatdau: () => ({ tilt: 6 + s_(8) * 8, ly: 4 + s_(8) * 5 }), cuinguoi: u => ({ lean: 46 * ez(u / .5), tilt: 30 * ez(u / .5), ly: 11, aF: [40, 20], aB: [30, 14] }),
  nhinxa: () => ({ ly: -13, tilt: -7 }), motu: u => ({ lean: 24, tilt: 10, ly: 13, aF: [78, 84], aB: [60, 74], tu: ez((u - .35) / .6) }), quet: () => ({ aF: [44 + s_(5) * 16, 62 + s_(5) * 20], aB: [20 + s_(5) * 14, 66 + s_(5) * 18], lean: 12 + s_(5) * 4, ly: 13, tilt: 7, do: 'choi' }), nhay: () => ({ aF: [120, 160], aB: [-120, -160], dy: -Math.max(0, s_(8)) * 80, ly: -6 }), keovalidi: () => ({ ...buoc(8.6), aB: [-38, -18], keo: 1 }), dibo: () => buoc(8), chay: () => ({ ...buoc(13), lean: 14 }), vao: () => ({}), ra: () => ({}),
};
const CT = { buon: { tilt: 7, ly: 8 }, met: { tilt: 8, ly: 6, lean: 6 }, khoc: { tilt: 9, ly: 9 }, lo: { tilt: 2, lean: -2 }, gian: { lean: 5 }, cuoi: {}, ngac: { lean: -5 }, am: { tilt: 5, ly: 3 }, nghiem: {}, thuong: {} };
const SO = ['aF', 'aB', 'l1', 'l2', 'hip', 'lean', 'tilt', 'look', 'ly', 'dy', 'dx'];
function dang(ev, t, w, sd) { const o = { ...GOC }, h = (HD[ev.hanh] || HD.dung)(Math.max(0, t - ev.t), w, sd), c = CT[ev.cam] || {}; Object.assign(o, h); for (const k in c) o[k] = (o[k] || 0) + c[k] * (h[k] ? .4 : 1); return o; }
const dangDi = (a, t) => a.dc.find(d => t >= d.t0 && t < d.t1 && (d.cung || d.ai === a.ten)), xaDi = (a, t) => a.dc.reduce((z, d) => z + (t > d.t0 && (d.cung || d.ai === a.ten || t >= d.t1) ? d.v * (Math.min(t, d.t1) - d.t0) : 0), 0);
// nhịp riêng: động tác mạnh chuyển nhanh, buồn chuyển chậm (giây)
const CHUYEN = { giatminh: .14, mung: .2, nhay: .2, chitay: .22, vay: .22, duatien: .3, omdau: .4, cuidau: .6, khoc: .6, guc: .65, om: .55, cuinguoi: .6 }, CHAM = { buon: .55, khoc: .6, met: .55, am: .5 };
const daiChuyen = (e, c) => CHUYEN[e.hanh] || (e.cam !== c.cam && CHAM[e.cam]) || (e.cam === 'ngac' ? .18 : .34);
// lấy đà: nhún người xuống trước khi bật, hoặc kéo tay ra sau trước khi chỉ, vẫy
const DA = .16, NHUN = new Set(['giatminh', 'mung', 'nhay']), VUNG = new Set(['chitay', 'vay', 'duatien']);
const DA_P = { nhun: { hip: 24, l1: [40, -24], l2: [30, -36], aF: [-26, 6], aB: [-36, -4], lean: 9, tilt: 7, ly: 5 }, vung: { aF: [-18, 34], lean: -4, tilt: -3 } };
const kieuDa = (e, c) => !c || GIU.has(c.hanh) || DI[c.hanh] || ['vao', 'ra', 'ngoi', 'hoc', 'an', 'guc'].includes(c.hanh) ? null : NHUN.has(e.hanh) || e.cam === 'ngac' && e.hanh !== c.hanh ? 'nhun' : VUNG.has(e.hanh) && e.hanh !== c.hanh ? 'vung' : null;
const layDa = (p, kd, k) => { if (!kd || k <= 0 || p.ghe) return p; const o = { ...p }, D = DA_P[kd]; for (const z in D) o[z] = Array.isArray(D[z]) ? mix(p[z], D[z], k) : (p[z] || 0) + D[z] * k; return o; };
function tinh(a, t, w) { // trạng thái một người ở giây t
  let i = 0; while (i + 1 < a.ev.length && a.ev[i + 1].t <= t) i++; const e = a.ev[i], sd = hash(a.ten) + i; let p = dang(e, t, w, sd); const u = t - e.t, n = a.ev[i + 1];
  if (i) { const c = a.ev[i - 1], du = daiChuyen(e, c); if (u < du) { const q = layDa(dang(c, t, 0, sd - 1), kieuDa(e, c), 1), k = back(u / du); for (const z of SO) p[z] = mix(q[z], p[z], k); if (k < .5) { p.do = q.do; p.doB = q.doB; } } }
  if (n && t > n.t - DA) p = layDa(p, kieuDa(n, e), ez((t - n.t + DA) / DA));
  let x = a.x, an = false, f = a.f; const ev = a.ev.find(z => z.hanh === 'vao'); if (ev) { const d = 1.25, v = (t - ev.t) / d, tu = a.f > 0 ? a.x - 900 : a.x + 900; if (v < 0) an = true; else if (v < 1) { x = mix(tu, a.x, 1 - Math.pow(1 - v, 1.6)); Object.assign(p, buoc(9)); } }
  if (a.ra != null && t > a.ra) { const v = t - a.ra; f = -a.f; x = a.x + f * v * 520; const q = p.keo; Object.assign(p, buoc(9)); p.keo = q || a.ev.some(z => z.hanh === 'keovali'); if (p.keo) p.aB = [-34, -16]; if (v > 2.2) an = true; }
  if (a.dc) { const di = dangDi(a, t); x += xaDi(a, t); if (di && !GIU.has(e.hanh) && !p.ghe) { const keo = p.keo; Object.assign(p, di.h === 'chay' ? { ...buoc(13), lean: 14 } : buoc(8)); if (keo) { p.keo = 1; p.aB = [-38, -18]; } f = di.v > 0 ? 1 : -1; }
    if (a.vt != null && t < a.vt + .95) { const v = cl((t - a.vt) / .95); x -= a.f * 430 * Math.pow(1 - v, 1.7); Object.assign(p, buoc(10)); }
    else if (!p.ghe) { if (w) { p.dy -= w * 8; p.tilt += s_(9) * w * 3.5; } if (i && e.cam === 'ngac' && u > 0 && u < .36) p.dy -= Math.sin(u / .36 * Math.PI) * 44; else if (e.cam === 'cuoi' && ['dung', 'noi'].includes(e.hanh)) p.dy -= Math.abs(s_(7)) * 5; } }
  if (DANG[a.dang] && DANG[a.dang].cho) p.cho = 1;
  return { x, f, p, cam: e.cam, u, an, hanh: e.hanh }; }

/* ================= VẼ NGƯỜI ================= */
const RH = 72;
function dauO(p, f) { if (p.cho) return p.ghe ? [118 * f, -110] : [112 * f, -200]; const hip = [0, -150 + p.hip], r = p.lean * Math.PI / 180, neck = [Math.sin(r) * 132 * f, hip[1] - Math.cos(r) * 132]; return [neck[0] + 4 * f + Math.sin(r) * 60 * f, neck[1] - 64]; }
function nguoi(o) {
  const c = DANG[o.dang], f = o.f, p = o.p, t = T + (o.ph || 0), m = o.cam, br = s_(2.4, o.ph || 0) * 2.4, LW = 15;
  const D = (q, a, l) => [q[0] + Math.sin(a * Math.PI / 180) * l * f, q[1] + Math.cos(a * Math.PI / 180) * l];
  const hip = [0, -150 + p.hip], r = p.lean * Math.PI / 180, neck = [Math.sin(r) * 132 * f, hip[1] - Math.cos(r) * 132 + br], sh = [neck[0] - Math.sin(r) * 18 * f, neck[1] + 20];
  const tay = (a, ao) => { const e = D(sh, a[0], 68), h = D(e, a[1], 62); P([sh, e, h], { w: LW }); const q = [sh[0] + (e[0] - sh[0]) * .62, sh[1] + (e[1] - sh[1]) * .62]; if (!HALO) { P([sh, q], { w: 31 }); P([sh, q], { w: 20, col: ao, jit: 0 }); } E(h[0], h[1], 12.5, 12.5, '#fff', 5.5); return h; };
  const chan = a => { const k = D(hip, a[0], 78), q = D(k, a[1], 72); P([hip, k, q], { w: LW }); if (!HALO) { const z = [hip[0] + (k[0] - hip[0]) * .8, hip[1] + (k[1] - hip[1]) * .8]; P([hip, z], { w: 29 }); P([hip, z], { w: 18, col: c.quan, jit: 0 }); } P([[q[0] - 5 * f, q[1]], [q[0] + 24 * f, q[1]]], { w: 18 }); };
  if (p.ghe) { const y = hip[1] + 12; R(-52, y, 104, 18, '#a8703f', 6); P([[-40, y + 18], [-46, 0]], { w: 10 }); P([[40, y + 18], [46, 0]], { w: 10 }); }
  const hB = tay(p.aB, c.ao); if (p.doB) CAM_DO[p.doB](hB);
  if (p.keo) { const x = hB[0] - 22 * f; P([[hB[0], hB[1]], [x - 6 * f, -112]], { w: 7 }); R(x - 46 * (f > 0 ? 1 : .6) - 10, -112, 84, 100, BLUE, 7); P([[x - 22, -98], [x - 22, -26]], { w: 4, col: '#24577f' }); P([[x + 4, -98], [x + 4, -26]], { w: 4, col: '#24577f' }); E(x - 34, -6, 8, 8, INK, 0); E(x + 14, -6, 8, 8, INK, 0); }
  if (o.balo) P([[neck[0] - 18 * f, sh[1] + 2], [neck[0] - 62 * f, sh[1] + 14], [hip[0] - 62 * f, hip[1] - 20], [hip[0] - 18 * f, hip[1] - 14]], { close: 1, fill: '#3d6b8f', w: 7 });
  chan(p.l2); chan(p.l1);
  // thân áo
  const n = [Math.cos(r), Math.sin(r) * f], v = c.nu ? 25 : 30, e = c.nu ? 40 : 34, day = c.nu ? 24 : 12;
  const than = [[neck[0] - v * n[0], neck[1] + 8 - v * n[1]], [neck[0] + v * n[0], neck[1] + 8 + v * n[1]], [hip[0] + e, hip[1] + day], [hip[0] - e, hip[1] + day]];
  P(than, { close: 1, fill: c.ao, w: 8 });
  if (!HALO) { g.save(); g.beginPath(); than.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.clip(); g.fillStyle = 'rgba(20,10,30,.15)'; g.beginPath(); g.moveTo(neck[0] - 60 * f, neck[1] - 20); g.lineTo(neck[0] - 8 * f, neck[1]); g.lineTo(hip[0] - 4 * f, hip[1] + 40); g.lineTo(hip[0] - 80 * f, hip[1] + 40); g.fill(); if (c.cham) for (const [a, b] of [[-14, 34], [14, 56], [-18, 84], [16, 104], [-2, 128]]) { g.fillStyle = c.cham; g.beginPath(); g.arc(neck[0] + a, neck[1] + b, 7, 0, 7); g.fill(); } g.restore(); if (c.cavat) P([[neck[0] + 4 * f, neck[1] + 10], [neck[0] + 13 * f, neck[1] + 56], [neck[0] + 4 * f, neck[1] + 72], [neck[0] - 5 * f, neck[1] + 56]], { close: 1, fill: c.cavat, w: 4 }); }
  // đầu
  const noi = o.noi || 0, tl = (p.tilt + (noi ? s_(9) * 2 * noi : s_(1.7, o.ph || 0) * 1.3)) * f, dx = neck[0] + 4 * f + Math.sin(r) * 60 * f, dy = neck[1] - 64;
  P([[neck[0], neck[1] + 8], [dx, dy + 40]], { w: LW });
  g.save(); g.translate(dx, dy); g.rotate(tl * Math.PI / 180); const tm = c.tocMau || INK;
  if (c.toc == 'bui') E(-52 * f, -48, 27, 25, tm, 8); if (c.toc == 'dai') P([[-50 * f, -40], [-84 * f, 10], [-78 * f, 92], [-26 * f, 96], [-10 * f, 40], [40 * f, -40]], { close: 1, fill: tm, w: 8 }); if (c.toc == 'haibim') { for (const s of [-1, 1]) E(s * 74, 18, 17, 30, tm, 7, INK, s * -.3); } if (c.toc == 'bob') P([[-70, -20], [-80, 40], [-60, 62], [60, 62], [80, 40], [70, -20]], { close: 1, fill: tm, w: 8 });
  E(0, 0, RH, RH * .97, '#fffdf8', 9);
  if (!HALO) { g.save(); g.beginPath(); g.arc(0, 0, RH - 4, 0, 7); g.clip(); g.fillStyle = 'rgba(120,90,110,.16)'; g.beginPath(); g.rect(-100, -100, 200, 200); g.moveTo(15 * f + RH + 1, -12); g.arc(15 * f, -12, RH + 1, 0, Math.PI * 2, true); g.fill('evenodd'); g.restore(); }
  const mai = (a0, a1, dy2) => { if (HALO) return; g.beginPath(); g.arc(0, 0, RH, Math.PI * a0, Math.PI * a1); g.quadraticCurveTo(12 * f, dy2, -RH * .97, -10); g.closePath(); g.fillStyle = tm; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); };
  if (c.toc == 'dung') P([[-50, -50], [-58, -84], [-34, -70], [-22, -106], [-4, -76], [14, -108], [26, -74], [50, -90], [50, -50], [30, -60], [10, -54], [-12, -62], [-30, -54]], { close: 1, fill: tm, w: 7 });
  if (['bui', 'dai', 'haibim', 'bob'].includes(c.toc)) mai(1.03, 1.97, -44); if (c.toc == 'ngan') mai(1.06, 1.94, -58); if (c.toc == 're') { if (!HALO) { g.beginPath(); g.arc(0, 0, RH + 2, Math.PI * 1.04, Math.PI * 1.97); g.quadraticCurveTo(40 * f, -44, 18 * f, -56); g.quadraticCurveTo(-20 * f, -30, -70 * f, -16); g.closePath(); g.fillStyle = tm; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); } P([[10 * f, -70], [30 * f, -92], [52 * f, -66]], { fill: tm, w: 7 }); }
  if (c.toc == 'troc') mai(1.12, 1.88, -64);
  if (c.toc == 'hoi') { E(-66 * f, -4, 13, 22, tm, 6); E(64 * f, -8, 8, 16, tm, 5); P([[-8, -72], [2, -86], [14, -72]], { w: 5 }); }
  const L = cl(p.look, -1.15, 1.15), ex = L * 17 * f, ey = p.ly + 2, chop = p.nham || ((t * .31 + (o.ph || 0)) % 1) > .968;
  if (!HALO) {
    if (m == 'cuoi' || m == 'am') { g.fillStyle = 'rgba(240,120,110,.32)'; for (const q of [-38, 38]) { g.beginPath(); g.ellipse(ex + q, ey + 20, 12, 8, 0, 0, 7); g.fill(); } }
    const mo = m == 'ngac' ? 1.5 : m == 'lo' ? 1.2 : 1; for (const q of [-21, 21]) { if (chop || m == 'khoc' && !noi) P([[ex + q - 11, ey + 1], [ex + q, ey + 5], [ex + q + 11, ey + 1]], { w: 6, jit: .5 }); else if (m == 'cuoi') P([[ex + q - 11, ey + 5], [ex + q, ey - 7], [ex + q + 11, ey + 5]], { w: 6.5, jit: .5 }); else { E(ex + q, ey, 8 * mo, (m == 'met' ? 6 : 11) * mo, INK, 0); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + q + 3 * f, ey - 4, 3, 0, 7); g.fill(); if (m == 'met') P([[ex + q - 12, ey - 6], [ex + q + 12, ey - 6]], { w: 6, jit: .5 }); } }
    const lm = { buon: [-19, -30], khoc: [-17, -30], lo: [-20, -31], am: [-25, -29], gian: [-29, -16], nghiem: [-24, -22], ngac: [-38, -38], met: [-21, -25] }[m]; if (lm) { P([[ex - 35, ey + lm[0]], [ex - 12, ey + lm[1]]], { w: 6.5, jit: .6 }); P([[ex + 35, ey + lm[0]], [ex + 12, ey + lm[1]]], { w: 6.5, jit: .6 }); }
    if (c.kinhDen) { for (const q of [-21, 21]) R(ex + q - 19, ey - 13, 38, 26, '#151517', 7); P([[ex - 3, ey - 6], [ex + 3, ey - 6]], { w: 5 }); }
    if (c.seo) P([[ex + 36 * f, ey + 18], [ex + 50 * f, ey + 36]], { w: 4, col: '#b4574e' });
    if (c.kinh) { E(ex - 21, ey + 1, 19, 18, 'rgba(200,225,240,.35)', 5); E(ex + 21, ey + 1, 19, 18, 'rgba(200,225,240,.35)', 5); P([[ex - 3, ey], [ex + 3, ey]], { w: 5 }); }
    if (c.gia) { g.strokeStyle = 'rgba(31,27,26,.4)'; g.lineWidth = 3; for (const q of [-1, 1]) { g.beginPath(); g.arc(ex + q * 38, ey + 10, 8, q > 0 ? -.9 : Math.PI - .9, q > 0 ? .9 : Math.PI + .9); g.stroke(); } }
    const my = ey + 34; if (noi > .05) { E(ex, my, 11 + noi * 4, 3 + noi * 15, '#7c2018', 5.5); if (noi > .5) { g.fillStyle = '#e2766b'; g.beginPath(); g.ellipse(ex, my + noi * 8, 7, noi * 5, 0, 0, 7); g.fill(); } } else { g.beginPath(); if (m == 'cuoi') { g.arc(ex, my - 9, 19, .15, Math.PI - .15); g.closePath(); g.fillStyle = '#7c2018'; g.fill(); } else if (m == 'ngac') { g.ellipse(ex, my + 4, 9, 13, 0, 0, 7); g.fillStyle = '#7c2018'; g.fill(); } else if (m == 'lo') for (let i = 0; i <= 8; i++) { const X = ex - 19 + i * 4.8, Y = my + (i % 2 ? 4 : -4); i ? g.lineTo(X, Y) : g.moveTo(X, Y); } else if (['buon', 'khoc', 'gian'].includes(m)) g.arc(ex, my + 13, 15, Math.PI + .35, -.35); else if (m == 'nghiem' || m == 'met') { g.moveTo(ex - 13, my); g.lineTo(ex + 13, my); } else if (m == 'am') g.arc(ex, my - 11, 16, .4, Math.PI - .4); else g.arc(ex, my - 25, 27, Math.PI * .5 - .42, Math.PI * .5 + .42); g.lineWidth = 6.5; g.strokeStyle = INK; g.lineCap = g.lineJoin = 'round'; g.stroke(); }
    if (c.ria) P([[ex - 18, my - 12], [ex, my - 17], [ex + 18, my - 12]], { w: 8, col: tm == '#d9d4cf' ? '#a39b94' : tm });
    if (m == 'khoc') for (const q of [-21, 21]) { const z = (t * .75 + (q > 0 ? .4 : 0)) % 1; g.globalAlpha = 1 - z * z; E(ex + q, ey + 14 + z * 44, 7, 10, '#6bb8ea', 3); g.globalAlpha = 1; }
    if (m == 'lo' || m == 'met') { const z = (t * .7) % 1; g.globalAlpha = 1 - z * z; const X = -54 * f, Y = -30 + z * 46; g.beginPath(); g.moveTo(X, Y - 20); g.quadraticCurveTo(X + 15, Y + 6, X, Y + 9); g.quadraticCurveTo(X - 15, Y + 6, X, Y - 20); g.fillStyle = '#6bb8ea'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.globalAlpha = 1; }
    if (m == 'gian') { g.save(); g.translate(50 * f, -50); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); P([[4, 5], [6, 16], [17, 16]].map(q => q), { w: 5, col: RED, jit: .6 }); } g.restore(); }
  }
  if (c.toc == 'non') { P([[-112, -26], [0, -118], [112, -26]], { close: 1, fill: '#ecd9a0', w: 9 }); if (!HALO) { g.strokeStyle = 'rgba(120,90,40,.4)'; g.lineWidth = 3; for (const q of [.35, .68]) { g.beginPath(); g.moveTo(-112 * q, -118 + 92 * q); g.lineTo(112 * q, -118 + 92 * q); g.stroke(); } } }
  if (c.toc == 'mu') { if (!HALO) { g.beginPath(); g.arc(0, -8, RH + 4, Math.PI, 0); g.closePath(); g.fillStyle = c.muMau; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); } P([[30 * f, -10], [112 * f, -5]], { w: 15 }); }
  g.restore();
  const hF = tay(p.aF, c.ao); if (p.do) { CAM_DO[p.do](p.do == 'thung' && f < 0 ? [hF[0] - 70, hF[1]] : p.do == 'dien_thoai' ? hF : [hF[0] - (f < 0 ? 26 : 0), hF[1]]); E(hF[0], hF[1], 12.5, 12.5, '#fff', 5.5); }
}
function doSan(p, x, gy, s, f) { // đồ đạc đi kèm hành động
  g.save(); g.translate(x, gy); g.scale(s, s);
  if (p.tu != null) { const X = 118 * f, k = p.tu; g.translate(X, 0); P([[-84, -104], [-84 - 14 * k, -104 - 78 * k], [84 - 14 * k, -104 - 78 * k], [84, -104]], { close: 1, fill: '#7a4a28', w: 8 }); if (k > .2 && !HALO) { g.fillStyle = 'rgba(255,220,130,' + .5 * k + ')'; g.beginPath(); g.moveTo(-76, -104); g.lineTo(-120, -240); g.lineTo(120, -240); g.lineTo(76, -104); g.fill(); for (let i = 0; i < 4; i++) toTien(-40 + i * 26, -110 - k * 12 - (i % 2) * 8, .7, -.3 + i * .2); } R(-84, -104, 168, 104, '#94602f', 8); R(-84, -70, 168, 12, '#6b4020', 4); R(-14, -84, 28, 34, '#e8c56a', 5); }
  if (p.xe) { g.restore(); g.save(); g.translate(x, gy); g.scale(s, s); xeMay(20 * f, 0, .78, '#3f6fb0', f); }
  if (p.ban) { const X = 112 * f; R(X - 92, -132, 184, 20, '#8d979b', 7); P([[X - 74, -112], [X - 74, 0]], { w: 11 }); P([[X + 74, -112], [X + 74, 0]], { w: 11 }); const q = (T * .35) % 1; R(X - 60 + q * 70 * f, -170, 52, 38, '#c99358', 5); }
  if (p.bon) { const X = 116 * f; R(X - 96, -134, 192, 24, '#d3dadd', 7); R(X - 84, -110, 168, 110, '#b9c4c8', 7); for (let i = 0; i < 5; i++) E(X + 44 * f, -142 - i * 13, 40, 9, '#fff', 4.5); if (!HALO) for (let i = 0; i < 5; i++) { const q = (T * .6 + i / 5) % 1; g.globalAlpha = 1 - q; E(X - 40 * f + i * 14, -146 - q * 110, 6 + i % 3 * 4, 6 + i % 3 * 4, 'rgba(255,255,255,.75)', 3, '#58a9e0'); g.globalAlpha = 1; } }
  g.restore(); }

/* ================= BỐI CẢNH VẼ BẰNG CODE ================= */
const grad = (x0, y0, x1, y1, ...c) => { const q = g.createLinearGradient(x0, y0, x1, y1); c.forEach((z, i) => q.addColorStop(i / (c.length - 1), z)); return q; };
const FR = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const bongDo = (x, y, rx, ry) => { const q = g.createRadialGradient(x, y, 0, x, y, rx); q.addColorStop(0, 'rgba(20,12,20,.35)'); q.addColorStop(1, 'rgba(20,12,20,0)'); g.save(); g.translate(x, y); g.scale(1, ry / rx); g.translate(-x, -y); g.fillStyle = q; g.fillRect(x - rx, y - rx, 2 * rx, 2 * rx); g.restore(); };
const tia = (x, y, w, h, l, a) => { g.fillStyle = `rgba(255,244,205,${a})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w + l, y + h); g.lineTo(x + l - 60, y + h); g.fill(); };
const may = (x, y, s, c = '#fff') => { g.fillStyle = c; g.beginPath(); for (const [a, b, r] of [[0, 8, 48], [70, -26, 78], [160, -14, 66], [230, 10, 46]]) { g.moveTo(x + a * s + r * s, y + b * s); g.arc(x + a * s, y + b * s, r * s, 0, 7); } g.rect(x, y - 4 * s, 230 * s, 60 * s); g.fill(); };
const VE_NEN = {
  san_bay() {
    FR(0, 0, WW, WH, grad(0, 0, 0, 900, '#e9d9bd', '#d9c19a')); FR(0, 120, WW, 720, grad(0, 120, 0, 840, '#6fb4dd', '#f7dcb4')); may(260, 330, 1.2, 'rgba(255,255,255,.85)'); may(1500, 260, 1.5, 'rgba(255,255,255,.8)'); may(900, 420, .8, 'rgba(255,255,255,.6)');
    FR(0, 690, WW, 150, grad(0, 690, 0, 840, '#b9b6a4', '#9d9a8c')); for (let i = 0; i < 12; i++) FR(i * 220 + 30, 770, 110, 8, '#f2efdc');
    // máy bay đỗ
    g.save(); g.translate(690, 560); P([[-330, 30], [-250, -50], [300, -50], [420, -150], [476, -150], [430, 0], [390, 50], [-260, 60]], { close: 1, fill: '#f4f5f3', w: 7 }); P([[-40, 30], [120, 150], [200, 150], [110, 24]], { close: 1, fill: '#c9d0d4', w: 6 }); P([[420, -150], [476, -150], [452, -70], [372, -110]], { close: 1, fill: RED, w: 5 }); for (let i = 0; i < 13; i++) E(-200 + i * 38, -12, 8, 10, '#3d5a73', 3); P([[-318, 10], [-276, -26], [-246, -22], [-256, 12]], { close: 1, fill: '#3d5a73', w: 4 }); R(-120, 60, 12, 60, '#555', 3); R(150, 60, 12, 60, '#555', 3); E(-114, 126, 18, 18, INK, 0); E(156, 126, 18, 18, INK, 0); g.restore();
    for (let x = 0; x <= WW; x += 403) R(x - 14, 110, 28, 735, '#6d6257', 5); R(-20, 440, WW + 40, 14, '#6d6257', 4); R(-20, 100, WW + 40, 30, '#5b5048', 6); R(-20, 828, WW + 40, 32, '#5b5048', 6);
    FR(0, 860, WW, 500, grad(0, 860, 0, 1351, '#cdb894', '#a98f6a')); g.strokeStyle = 'rgba(90,70,40,.28)'; g.lineWidth = 4; for (let i = -10; i < 24; i++) { g.beginPath(); g.moveTo(1210 + (i - 7) * 150, 860); g.lineTo(1210 + (i - 7) * 420, 1351); g.stroke(); } for (const y of [920, 1010, 1140, 1310]) { g.beginPath(); g.moveTo(0, y); g.lineTo(WW, y); g.stroke(); }
    for (let i = 0; i < 6; i++) tia(i * 403 + 40, 862, 300, 470, -260, .13);
    R(860, -10, 700, 186, '#26313d', 8); TX('GA ĐI QUỐC TẾ', 1240, 90, 58, { w: 800, col: YEL }); TX('INTERNATIONAL DEPARTURES', 1240, 142, 28, { w: 700, col: '#e8e4d8' }); P([[884, 104], [916, 72], [916, 92], [950, 92], [950, 116], [916, 116], [916, 136]], { close: 1, fill: YEL, w: 0 });
    // hàng ghế chờ
    for (const X of [60, 1900]) { bongDo(X + 230, 1075, 300, 40); for (let i = 0; i < 3; i++) { R(X + i * 150, 900, 132, 96, '#3f6f8f', 7); R(X + i * 150 - 4, 996, 140, 26, '#335b76', 6); } P([[X, 1030], [X + 440, 1030]], { w: 12 }); P([[X + 50, 1030], [X + 40, 1080]], { w: 11 }); P([[X + 390, 1030], [X + 400, 1080]], { w: 11 }); }
    g.save(); g.translate(1790, 850); R(-90, -380, 180, 240, '#1d2a36', 7); for (let i = 0; i < 5; i++) { TX(['HAN  TPE', 'HAN  ICN', 'HAN  NRT', 'HAN  TPE', 'HAN  KHH'][i], -14, -345 + i * 44, 24, { w: 700, col: i ? '#e6dca8' : '#8fe0a8' }); E(66, -345 + i * 44, 6, 6, i ? YEL : '#5fd07f', 0); } P([[0, -140], [0, 60]], { w: 13 }); g.restore();
  },
  may_bay() {
    FR(0, 0, WW, WH, grad(0, 0, 0, WH, '#33508f', '#8c7fb8', '#f2a678', '#ffd9a0')); E(1880, 930, 110, 110, '#ffe9b0', 0); const q = g.createRadialGradient(1880, 930, 60, 1880, 930, 620); q.addColorStop(0, 'rgba(255,235,180,.75)'); q.addColorStop(1, 'rgba(255,235,180,0)'); g.fillStyle = q; g.fillRect(1200, 300, 1220, 1051);
    for (let i = 0; i < 16; i++) may((i * 331) % 2500 - 120, 1130 + (i * 67) % 190, 1.1 + (i % 4) * .35, i % 2 ? 'rgba(255,226,205,.9)' : 'rgba(214,170,190,.85)'); for (let i = 0; i < 7; i++) may((i * 503) % 2300, 260 + (i * 131) % 420, .5 + (i % 3) * .2, 'rgba(255,215,205,.5)');
  },
  cua_hang() {
    FR(0, 0, WW, 870, grad(0, 0, 0, 870, '#f4f1e2', '#dfe9dc')); R(-20, -20, WW + 40, 150, '#2f8f6b', 8); FR(0, 100, WW, 12, '#f5b82e'); TX('CỬA HÀNG TIỆN LỢI', 1190, 46, 66, { w: 800, col: '#fff' }); TX('24H', 1660, 46, 66, { w: 800, col: YEL });
    for (let i = 0; i < 5; i++) { FR(150 + i * 480, 160, 300, 18, '#fff'); const q = g.createLinearGradient(0, 178, 0, 520); q.addColorStop(0, 'rgba(255,255,240,.6)'); q.addColorStop(1, 'rgba(255,255,240,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(150 + i * 480, 178); g.lineTo(450 + i * 480, 178); g.lineTo(540 + i * 480, 520); g.lineTo(60 + i * 480, 520); g.fill(); }
    // cửa kính đêm
    R(40, 240, 420, 640, '#1d2c50', 10); for (const [a, b, r] of [[120, 420, 30], [330, 350, 22], [260, 560, 40], [390, 610, 26]]) { g.globalAlpha = .35; E(a, b, r, r, ['#f5b82e', '#e2766b', '#7fc6ef', '#f5b82e'][a % 4], 0); g.globalAlpha = 1; } P([[250, 240], [250, 880]], { w: 10 }); P([[226, 540], [226, 640]], { w: 9 }); P([[274, 540], [274, 640]], { w: 9 }); g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.moveTo(60, 860); g.lineTo(200, 260); g.lineTo(240, 260); g.lineTo(110, 860); g.fill();
    // kệ hàng
    const C = [RED, YEL, BLUE, '#3f8f6b', '#e88b3a', '#8d5a86', '#57b0a0', '#f0a0a8']; for (const X of [540, 1010]) { R(X, 330, 420, 545, '#fffaf0', 9); for (let r = 0; r < 4; r++) { const y = 452 + r * 132; FR(X + 6, y - 112, 408, 112, 'rgba(90,110,100,.18)'); for (let i = 0; i < 9; i++) { const h = 58 + (i * 7 + r * 5) % 4 * 11; R(X + 14 + i * 44, y - h, 37, h, C[(i * 3 + r * 5 + (X > 600 ? 2 : 0)) % 8], 4); FR(X + 20 + i * 44, y - h * .62, 25, 12, 'rgba(255,255,255,.75)'); } R(X - 4, y, 428, 14, '#cfd8cf', 5); for (let i = 0; i < 4; i++) FR(X + 24 + i * 104, y + 2, 50, 10, '#f5b82e'); } }
    // tủ lạnh
    R(1480, 300, 360, 575, '#c9d9de', 9); for (let k = 0; k < 2; k++) { R(1496 + k * 168, 320, 158, 540, '#e6f5fa', 7); for (let r = 0; r < 4; r++) { for (let i = 0; i < 4; i++) { R(1506 + k * 168 + i * 36, 366 + r * 130, 26, 74, C[(i + r + k * 3) % 8], 4); R(1512 + k * 168 + i * 36, 350 + r * 130, 14, 18, '#fff', 3); } R(1496 + k * 168, 442 + r * 130, 158, 8, '#b7c8ce', 3); } g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.moveTo(1500 + k * 168, 850); g.lineTo(1580 + k * 168, 325); g.lineTo(1610 + k * 168, 325); g.lineTo(1540 + k * 168, 850); g.fill(); }
    FR(0, 875, WW, 480, grad(0, 875, 0, 1351, '#cfdad3', '#9fb3aa')); P([[0, 875], [WW, 875]], { w: 8 }); g.strokeStyle = 'rgba(40,70,60,.2)'; g.lineWidth = 4; for (let i = -10; i < 24; i++) { g.beginPath(); g.moveTo(1210 + (i - 7) * 170, 875); g.lineTo(1210 + (i - 7) * 440, 1351); g.stroke(); } for (const y of [940, 1030, 1160, 1320]) { g.beginPath(); g.moveTo(0, y); g.lineTo(WW, y); g.stroke(); }
    // quầy
    bongDo(2120, 1180, 420, 60); R(1860, 820, 600, 350, '#c98f55', 9); R(1836, 780, 640, 50, '#e7b87c', 9); R(1900, 880, 180, 220, '#b57c44', 6); R(2120, 880, 180, 220, '#b57c44', 6); R(2080, 620, 190, 130, '#3c4146', 8); R(2098, 636, 154, 96, '#9fe0b8', 5); R(2150, 750, 50, 32, '#3c4146', 6); R(1890, 700, 110, 80, '#fffaf0', 6); for (let i = 0; i < 3; i++) E(1915 + i * 30, 720, 12, 12, C[i], 4);
  },
  lop_hoc() {
    FR(0, 0, WW, 880, grad(0, 0, 0, 880, '#f0e4c8', '#e3d2ac')); FR(0, 640, WW, 240, '#9fb89a'); P([[0, 640], [WW, 640]], { w: 8 });
    R(640, 180, 1080, 420, '#8a5a34', 11); R(664, 204, 1032, 372, '#2f5d4d', 7); g.globalAlpha = .9; TX('你好！', 900, 310, 96, { w: 700, col: '#f4f1e2' }); TX('Nǐ hǎo', 900, 410, 50, { w: 600, col: '#f4f1e2' }); TX('謝謝', 1330, 310, 96, { w: 700, col: '#f4f1e2' }); TX('Xièxie', 1330, 410, 50, { w: 600, col: '#f4f1e2' }); TX('對不起  duìbùqǐ', 1130, 510, 54, { w: 600, col: '#f7dd8a' }); g.globalAlpha = 1; R(1080, 586, 260, 18, '#8a5a34', 5); R(1120, 576, 46, 12, '#fff', 3);
    for (const X of [60, 2000]) { R(X, 190, 380, 420, '#fffdf6', 10); FR(X + 14, 204, 352, 392, grad(0, 204, 0, 596, '#8fcbe8', '#fbe6bd')); may(X + 60, 340, .7, 'rgba(255,255,255,.85)'); g.fillStyle = '#7fae6c'; g.beginPath(); g.arc(X + 90, 610, 90, Math.PI, 0); g.arc(X + 250, 620, 120, Math.PI, 0); g.fill(); R(X + 182, 190, 14, 420, '#fffdf6', 5); R(X, 390, 380, 14, '#fffdf6', 5); R(X - 14, 606, 408, 22, '#fffdf6', 6); }
    E(1860, 250, 62, 62, '#fff', 8); P([[1860, 250], [1860, 212]], { w: 7 }); P([[1860, 250], [1888, 262]], { w: 8 }); R(500, 220, 110, 150, '#fff', 6); FR(512, 232, 86, 70, '#f0b0a0'); R(500, 390, 110, 150, '#fff', 6); FR(512, 402, 86, 70, '#a7bfe0');
    FR(0, 880, WW, 480, grad(0, 880, 0, 1351, '#c79a63', '#9a6f42')); P([[0, 880], [WW, 880]], { w: 8 }); g.strokeStyle = 'rgba(70,40,10,.3)'; g.lineWidth = 4; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(0, 915 + i * i * 6 + i * 10); g.lineTo(WW, 915 + i * i * 6 + i * 10); g.stroke(); } tia(70, 884, 360, 460, 420, .2); tia(1990, 884, 360, 460, -420, .16);
    for (const [X, Y, s] of [[60, 1130, 1.25], [480, 960, .95], [1600, 960, .95], [1930, 1130, 1.25]]) { bongDo(X + 170 * s, Y + 150 * s, 240 * s, 34 * s); R(X, Y - 30 * s, 340 * s, 34 * s, '#dca963', 8); P([[X + 30 * s, Y], [X + 18 * s, Y + 150 * s]], { w: 12 }); P([[X + 310 * s, Y], [X + 322 * s, Y + 150 * s]], { w: 12 }); R(X + 60 * s, Y - 62 * s, 110 * s, 32 * s, BLUE, 6); R(X + 70 * s, Y - 88 * s, 96 * s, 26 * s, RED, 6); R(X + 230 * s, Y - 84 * s, 34 * s, 54 * s, '#57b0a0', 6); }
  },
  pho_dai() {
    FR(0, 0, WW, WH, grad(0, 0, 0, 900, '#161f45', '#3a3470', '#7d4f86')); for (let i = 0; i < 60; i++) { g.globalAlpha = .3 + (i % 5) * .14; FR((i * 397) % WW, (i * 173) % 330, 4, 4, '#fff'); } g.globalAlpha = 1;
    // tháp và nhà xa
    g.fillStyle = '#3d3a78'; for (let i = 0; i < 20; i++) { const h = 180 + (i * 97) % 220; g.fillRect(i * 126, 760 - h, 118, h); } for (let i = 0; i < 130; i++) { g.globalAlpha = .6; FR((i * 211) % WW, 420 + (i * 89) % 320, 9, 13, '#f5cf7a'); } g.globalAlpha = 1; g.save(); g.translate(1230, 760); for (let i = 0; i < 8; i++) P([[-46 + i * 2, -i * 62], [-58 + i * 2, -(i + 1) * 62], [58 - i * 2, -(i + 1) * 62], [46 - i * 2, -i * 62]], { close: 1, fill: i % 2 ? '#5a66a6' : '#4e5a98', w: 5 }); P([[0, -496], [0, -610]], { w: 12 }); R(-30, -530, 60, 36, '#4e5a98', 5); g.restore();
    // dãy cửa hàng hai bên
    const bien = [['牛肉麵', RED, '#fff3c4'], ['珍珠奶茶', '#2f8f6b', '#fff'], ['小吃', '#e88b3a', '#fff'], ['水果', '#8d3f8a', '#ffe9a0'], ['便當', BLUE, '#fff']];
    const nha = (X, w, h, c, k) => { FR(X, 880 - h, w, h, c); P([[X, 880], [X, 880 - h], [X + w, 880 - h], [X + w, 880]], { w: 8 }); for (let r = 0; r < Math.floor((h - 330) / 130); r++) for (let i = 0; i < Math.floor(w / 130); i++) { const on = (i + r + k) % 3; R(X + 26 + i * 130, 880 - h + 34 + r * 130, 84, 84, on ? '#f5d58a' : '#2b2f55', 6); P([[X + 68 + i * 130, 880 - h + 34 + r * 130], [X + 68 + i * 130, 880 - h + 118 + r * 130]], { w: 4 }); R(X + 92 + i * 130, 880 - h + 96 + r * 130, 34, 26, '#8d93a8', 4); } const q = g.createLinearGradient(0, 600, 0, 880); q.addColorStop(0, '#ffdf9a'); q.addColorStop(1, '#e8a45a'); g.fillStyle = q; g.fillRect(X + 12, 640, w - 24, 240); R(X + 12, 640, w - 24, 240, null, 7); for (let i = 0; i < 5; i++) R(X + 30 + i * (w - 70) / 5, 780, (w - 90) / 5, 100, ['#a8552f', '#8f4a2c'][i % 2], 5); for (let i = 0; i < 4; i++) { P([[X + 40 + i * (w - 80) / 4, 640], [X + 40 + i * (w - 80) / 4, 676]], { w: 4 }); E(X + 40 + i * (w - 80) / 4, 694, 17, 20, RED, 5); } P([[X - 10, 640], [X + 20, 572], [X + w - 20, 572], [X + w + 10, 640]], { close: 1, fill: k % 2 ? '#d8432b' : '#2f8f6b', w: 7 }); for (let i = 1; i < 8; i += 2) { g.fillStyle = 'rgba(255,255,255,.75)'; const a = (w - 40) / 8; g.beginPath(); g.moveTo(X + 20 + i * a, 575); g.lineTo(X + 20 + (i + 1) * a, 575); g.lineTo(X + (i + 1) * (w + 0) / 8, 637); g.lineTo(X + i * w / 8, 637); g.fill(); } };
    nha(-40, 420, 780, '#5d4a78', 1); nha(400, 400, 640, '#6d5482', 2); nha(1500, 420, 690, '#5b5488', 3); nha(1940, 520, 820, '#6a4c74', 4);
    const bh = (X, Y, i, doc) => { const [s, c, d] = bien[i]; if (doc) { R(X, Y, 92, s.length * 88 + 24, c, 8); [...s].forEach((z, k) => TX(z, X + 46, Y + 58 + k * 88, 66, { w: 800, col: d })); } else { const w = s.length * 84 + 40; R(X, Y, w, 100, c, 8); TX(s, X + w / 2, Y + 54, 70, { w: 800, col: d }); } const q = g.createRadialGradient(X + 80, Y + 90, 20, X + 80, Y + 90, 330); q.addColorStop(0, 'rgba(255,210,140,.28)'); q.addColorStop(1, 'rgba(255,210,140,0)'); g.fillStyle = q; g.fillRect(X - 260, Y - 250, 680, 680); };
    bh(330, 250, 0, 1); bh(760, 300, 1, 1); bh(1430, 260, 3, 1); bh(1900, 180, 4, 1); bh(520, 470, 2, 0); bh(2080, 470, 2, 0);
    FR(0, 880, WW, 480, grad(0, 880, 0, 1351, '#6a5a86', '#3c3560')); P([[0, 880], [WW, 880]], { w: 8 }); for (let i = 0; i < 18; i++) { g.globalAlpha = .16; E((i * 293) % WW, 960 + (i * 71) % 330, 120 + i % 4 * 40, 12 + i % 3 * 5, ['#ffd58a', '#ff9a7a', '#8fe0c0'][i % 3], 0); } g.globalAlpha = 1; for (let i = 0; i < 7; i++) FR(120 + i * 350, 1110, 170, 14, 'rgba(255,255,255,.35)');
    // xe máy đậu
    for (const X of [150, 2090]) { bongDo(X + 120, 1048, 190, 26); E(X + 30, 1010, 38, 38, '#2b2b33', 9); E(X + 210, 1010, 38, 38, '#2b2b33', 9); P([[X + 20, 990], [X + 60, 930], [X + 170, 930], [X + 200, 880], [X + 226, 990]], { close: 1, fill: X > 900 ? '#57b0a0' : '#e8e4d8', w: 8 }); P([[X + 196, 880], [X + 180, 850], [X + 214, 846]], { w: 9 }); R(X + 66, 912, 96, 20, '#2b2b33', 6); }
  },
  pho_viet() { FR(0, 0, WW, WH, '#c9c0b2'); g.save(); g.translate(0, 880 - QN); NQ.pho_viet('ngay'); g.restore(); },
  cho() { FR(0, 0, WW, WH, '#c9c0b2'); g.save(); g.translate(0, 880 - QN); NQ.cho('ngay'); g.restore(); },
  cong_truong() { FR(0, 0, WW, WH, '#c9c0b2'); g.save(); g.translate(0, 880 - QN); NQ.cong_truong('ngay'); g.restore(); },
  tra_da() { FR(0, 0, WW, WH, '#c9c0b2'); g.save(); g.translate(0, 880 - QN); NQ.tra_da('ngay'); g.restore(); },
  bep_quan() {
    FR(0, 0, WW, 880, grad(0, 0, 0, 880, '#dfe9ea', '#c4d4d6')); g.strokeStyle = 'rgba(90,130,140,.28)'; g.lineWidth = 4; for (let y = 60; y < 880; y += 82) { g.beginPath(); g.moveTo(0, y); g.lineTo(WW, y); g.stroke(); } for (let x = 0; x < WW; x += 110) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 880); g.stroke(); }
    // chụp hút, bếp
    P([[1560, 0], [1560, 190], [1440, 330], [2280, 330], [2160, 190], [2160, 0]], { close: 1, fill: '#b4bec1', w: 9 }); R(1440, 330, 840, 40, '#95a1a5', 8); R(1440, 700, 860, 300, '#9aa6aa', 9); R(1420, 670, 900, 40, '#c6ced0', 8); for (let i = 0; i < 4; i++) { E(1530 + i * 210, 850, 24, 24, '#4b5357', 6); } for (const X of [1560, 2000]) { E(X + 90, 662, 120, 22, '#2d2f33', 8); for (let i = 0; i < 5; i++) P([[X + 20 + i * 34, 690], [X + 32 + i * 34, 664], [X + 44 + i * 34, 690]], { close: 1, fill: '#f5902e', w: 0 }); P([[X - 20, 560], [X + 200, 560], [X + 184, 650], [X - 4, 650]], { close: 1, fill: X > 1800 ? '#d8d2c4' : '#4b5357', w: 8 }); } for (let i = 0; i < 5; i++) { g.globalAlpha = .22; E(1640 + i * 130, 480 - i % 3 * 46, 70, 46, '#fff', 0); g.globalAlpha = 1; }
    // kệ chén bát
    for (const Y of [270, 470]) { R(120, Y, 1120, 20, '#8d979b', 7); for (let i = 0; i < 7; i++) { const X = 160 + i * 156; if ((i + Y) % 3) for (let k = 0; k < 4; k++) E(X + 50, Y - 10 - k * 15, 54, 11, '#fff', 5); else R(X, Y - 110, 96, 104, ['#e2766b', '#57b0a0', '#f5b82e'][i % 3], 7); } } for (let i = 0; i < 6; i++) { P([[1290, 250 + i * 64], [1390, 250 + i * 64]], { w: 0 }); R(1288, 226 + i * 64, 104, 46, '#fffdf6', 5); FR(1300, 240 + i * 64, 70, 6, '#b9b0a4'); FR(1300, 254 + i * 64, 50, 6, '#b9b0a4'); }
    FR(0, 880, WW, 480, grad(0, 880, 0, 1351, '#8fa0a3', '#64757a')); P([[0, 880], [WW, 880]], { w: 8 }); g.strokeStyle = 'rgba(30,50,55,.25)'; g.lineWidth = 4; for (let i = -10; i < 24; i++) { g.beginPath(); g.moveTo(1210 + (i - 7) * 160, 880); g.lineTo(1210 + (i - 7) * 430, 1351); g.stroke(); } for (const y of [945, 1035, 1165, 1325]) { g.beginPath(); g.moveTo(0, y); g.lineTo(WW, y); g.stroke(); }
    bongDo(330, 1150, 420, 50); R(40, 760, 620, 40, '#d3dadd', 8); R(60, 800, 580, 340, '#aab6ba', 8); P([[350, 800], [350, 1140]], { w: 7 }); P([[300, 760], [300, 660], [370, 660], [370, 700]], { w: 14, col: '#6f7b80' }); for (let i = 0; i < 7; i++) E(540, 748 - i * 13, 66, 12, '#fff', 5);
  },
};

/* ================= NẠP NỀN ================= */
const KHO = {};
async function load(ids, base) {
  const x = ids[0]; if (x && x.kb) { const tl = x; if (tl.kb.kieu !== 'tranh') { tl.canh.forEach(c => { napQ(c.nen, c.gio); if (c.doi) napQ(c.doi, c.gio); }); return; } ids = tl.canh.map(c => c.nen); }
  await Promise.all([...new Set(ids)].map(async id => { if (KHO[id]) return; const N = NEN[id], c = document.createElement('canvas'); c.width = WW; c.height = WH; const cg = c.getContext('2d');
    if (N.ve) { const og = g; g = cg; boil = 0; sd = 0; HALO = 0; VE_NEN[id](); g = og; const q = cg.createRadialGradient(WW / 2, WH * .45, 300, WW / 2, WH * .5, 1500); q.addColorStop(0, 'rgba(255,240,210,.05)'); q.addColorStop(1, 'rgba(30,15,40,.34)'); cg.fillStyle = q; cg.fillRect(0, 0, WW, WH); }
    else { const im = new Image(); im.src = (base || 'nen/') + (N.file || id) + '.jpg'; await im.decode(); cg.drawImage(im, 0, 0, WW, WH); }
    const b = document.createElement('canvas'); b.width = WW / 4 | 0; b.height = WH / 4 | 0; const bg = b.getContext('2d'); bg.imageSmoothingQuality = 'high'; bg.filter = 'blur(2.6px)'; bg.drawImage(c, 0, 0, b.width, b.height); KHO[id] = { c, b }; })); }

/* ================= MÁY QUAY + DỰNG KHUNG ================= */
let lop = null;
function quay(s, cs, t) { const N = NEN[cs.nen], a = cs.A.find(z => z.ten === s.dich) || cs.A[0], u = cl((t - s.t0) / Math.max(.8, s.t1 - s.t0)), st = tinh(a, t, 0), S = N.s * (DANG[a.dang].be || 1), dh = dauO(st.p, st.f), ngo = a.x + dh[0] * S * .6, hy = N.gy + dh[1] * S; let z, cx, cy;
  if (s.co == 'trung') { z = 1.42 + .09 * ez(u); cx = ngo + a.f * 55; cy = hy + .13 * PH / z; } else if (s.co == 'can') { z = 2.02 + .16 * ez(u); cx = ngo + a.f * 22; cy = hy + .035 * PH / z; }
  else { z = cs.nen === 'may_bay' ? 1 + .07 * u : 1.02 + .075 * ez(u); cx = cs.A.reduce((q, b) => q + b.x, 0) / cs.A.length + (s.lat ? 1 : -1) * (26 - 52 * u); cy = WH / 2 + (N.gy - WH / 2) * .25 * (z - 1) * 4; }
  const hw = W / 2 / z, hh = PH / 2 / z; return { z, cx: cl(cx, hw + 2, WW - hw - 2), cy: cl(cy, hh, WH - hh) }; }
const MAYBAY = (t, t0) => { const u = t - t0; g.save(); g.translate(1010 + u * 62, 700 - u * 16 + Math.sin(t * 1.3) * 8); g.rotate(-.1); g.scale(1.15, 1.15); P([[-30, -30], [-110, -150], [-60, -150], [70, -34]], { close: 1, fill: '#c9d0d4', w: 7 }); P([[-250, 0], [-330, -120], [-270, -120], [-180, -44], [180, -44], [262, 0], [200, 44], [-190, 44]], { close: 1, fill: '#f7f7f4', w: 8 }); P([[-330, -120], [-270, -120], [-212, -70], [-292, -62]], { close: 1, fill: RED, w: 6 }); P([[-20, 14], [-130, 160], [-64, 160], [90, 16]], { close: 1, fill: '#dfe4e6', w: 7 }); for (let i = 0; i < 9; i++) E(-130 + i * 34, -10, 8, 10, '#3d5a73', 3); P([[192, -26], [230, -18], [242, -4], [196, -4]], { close: 1, fill: '#3d5a73', w: 4 }); g.restore(); };
function nenVa(cs, cam, mo) { const K = KHO[cs.nen], hw = W / 2 / cam.z, hh = PH / 2 / cam.z; if (!K) { FR(0, 0, W, PH, '#cbb'); return; } if (mo) { g.imageSmoothingQuality = 'high'; g.drawImage(K.b, (cam.cx - hw) / WW * K.b.width, (cam.cy - hh) / WH * K.b.height, 2 * hw / WW * K.b.width, 2 * hh / WH * K.b.height, 0, 0, W, PH); } else g.drawImage(K.c, cam.cx - hw, cam.cy - hh, 2 * hw, 2 * hh, 0, 0, W, PH); }
function troi(cs, t) { const toi = cs.gio == 'dem' && ['que', 'pho'].includes(NEN[cs.nen].amb) && !['bo_song', 'pho_dai', 'quan_an'].includes(cs.nen) || cs.gio == 'dem' && ['van_phong', 'lop_hoc', 'san_bay'].includes(cs.nen);
  if (toi) { g.globalCompositeOperation = 'multiply'; FR(0, 0, W, PH, grad(0, 0, 0, PH, '#33427e', '#6a6fa6')); g.globalCompositeOperation = 'screen'; const q = g.createRadialGradient(W * .5, PH * .62, 40, W * .5, PH * .62, 620); q.addColorStop(0, 'rgba(255,180,90,.34)'); q.addColorStop(1, 'rgba(255,180,90,0)'); g.fillStyle = q; g.fillRect(0, 0, W, PH); g.globalCompositeOperation = 'source-over'; }
  else if (cs.gio == 'chieu' && cs.nen !== 'lang_que') { g.globalCompositeOperation = 'multiply'; FR(0, 0, W, PH, grad(0, 0, 0, PH, '#ffc98a', '#f2b8a0')); g.globalCompositeOperation = 'source-over'; }
  if (cs.mua) { g.globalCompositeOperation = 'multiply'; FR(0, 0, W, PH, '#a9b4cc'); g.globalCompositeOperation = 'source-over'; g.strokeStyle = 'rgba(220,235,255,.55)'; g.lineWidth = 3.5; g.beginPath(); for (let i = 0; i < 110; i++) { const sp = 1500 + i % 5 * 260, y = (i * 197 + t * sp) % (PH + 120) - 60, x = (i * 331) % (W + 200) - y * .12; g.moveTo(x, y); g.lineTo(x - 7, y + 56); } g.stroke(); }
  else if (['phong', 'xuong'].includes(NEN[cs.nen].amb) || cs.nen == 'lang_que') { for (let i = 0; i < 16; i++) { g.globalAlpha = .18 + .2 * Math.sin(t * .8 + i); FR((i * 211 + t * (6 + i % 4 * 4)) % W, (i * 137 + Math.sin(t * .4 + i) * 40 + 80) % PH, 5, 5, '#fff6d8'); } g.globalAlpha = 1; } }
const vien = () => { const q = g.createRadialGradient(W / 2, PH * .46, PH * .34, W / 2, PH * .5, PH * .82); q.addColorStop(0, 'rgba(20,8,24,0)'); q.addColorStop(1, 'rgba(20,8,24,.40)'); g.fillStyle = q; g.fillRect(0, 0, W, PH); };
function bongNoi(b, cs, cam, t, env) { const k = back((t - b.t0) / .26) * (1 - ez((t - b.t1 + .14) / .14)); if (k <= 0) return; const a = cs.A.find(z => z.ten === b.ai); if (!a) return; const N = NEN[cs.nen], S = N.s * (DANG[a.dang].be || 1), st = tinh(a, t, 0), dh = dauO(st.p, st.f), X = (a.x + dh[0] * S - cam.cx) * cam.z + W / 2, Yd = (N.gy + (dh[1] - 100) * S - cam.cy) * cam.z + PH / 2;
  const size = b.s.length > 70 ? 43 : 48, dong = goi(b.s, size, 660); let w = 0; g.font = `700 ${size}px ${FT}`; dong.forEach(l => w = Math.max(w, g.measureText(l).width)); w += 76; const h = dong.length * size * 1.28 + 46; let y = cl(Yd - h - 44, 26, PH - 400), x = cl(X - w * (a.f > 0 ? .4 : .6), 26, W - 26 - w), ty = cl(Yd, y + h + 18, y + h + 60), tx = cl(X, x + 56, x + w - 56);
  g.save(); g.translate(tx, ty); g.scale(k, k); g.translate(-tx, -ty); const hinh = () => { g.beginPath(); g.roundRect(x, y, w, h, 34); }; g.fillStyle = 'rgba(20,10,20,.25)'; g.save(); g.translate(7, 10); hinh(); g.fill(); g.restore(); hinh(); g.fillStyle = '#fffdf8'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(tx - 24, y + h - 5); g.lineTo(tx + (X > tx ? 10 : X < tx ? -10 : 0), ty); g.lineTo(tx + 24, y + h - 5); g.fillStyle = '#fffdf8'; g.fill(); g.beginPath(); g.moveTo(tx - 24, y + h); g.lineTo(tx + (X > tx ? 10 : X < tx ? -10 : 0), ty); g.lineTo(tx + 24, y + h); g.lineJoin = 'round'; g.stroke(); dong.forEach((l, i) => TX(l, x + w / 2, y + 25 + size * .64 + i * size * 1.28, size)); g.restore(); }
const GC0 = 'Nhân vật và câu chuyện được hư cấu'; let CH = 'Bùi Văn Bắc · Chuyện du học', GC = GC0;
function draw(ctx, tl, t, env, ngang) { // env(t) 0..1: độ to của giọng
  if (tl.kb.kieu !== 'tranh') return drawQ(ctx, tl, t, env, ngang); datKhung(0); FT = FTT;
  g = ctx; T = t; boil = Math.floor(t * 6); sd = 0; HALO = 0; const bien = env || (x => { const n = tl.noi.find(q => x >= q.t && x < q.t + q.d); return n ? Math.abs(Math.sin(x * 13) + .4 * Math.sin(x * 23)) * .6 : 0; });
  if (!lop) { lop = document.createElement('canvas'); lop.width = W; lop.height = PH; } const LG = lop.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); FR(0, 0, W, H, PAPER);
  const dt = goi(tl.kb.ten, 70, 900, 800).slice(0, 2), sz = dt.length > 1 ? 66 : 76; dt.forEach((l, i) => TX(l, W / 2, dt.length > 1 ? 98 + i * 80 : 140, sz, { w: 800, col: i == dt.length - 1 && dt.length > 1 ? RED : INK }));
  let i = tl.shots.length - 1; while (i > 0 && tl.shots[i].t0 > t) i--; const S = tl.shots[i], cs = tl.canh[S.ci], cam = quay(S, cs, t), N = NEN[cs.nen];
  g.save(); g.beginPath(); g.rect(0, PY, W, PH); g.clip(); g.translate(0, PY);
  if (S.co == 'chu') { FR(0, 0, W, PH, '#1d1a24'); const k = ez((t - S.t0) / .4); g.globalAlpha = k; const l = goi(S.chu, 92, 880, 800); l.forEach((s, q) => TX(s, W / 2, PH / 2 + (q - (l.length - 1) / 2) * 118, 92, { w: 800, col: '#f7efdc' })); if (S.phan) TX('PHẦN ' + S.phan, W / 2, PH / 2 - (l.length - 1) * 59 - 150, 46, { w: 800, col: YEL }); P([[W / 2 - 90 * k, PH / 2 + l.length * 62 + 40], [W / 2 + 90 * k, PH / 2 + l.length * 62 + 40]], { w: 9, col: YEL }); g.globalAlpha = 1; }
  else if (S.co == 'ket') { g.translate(0, (PH - QH) / 2); FR(0, -200, W, PH, YEL); ketQ(S, t, tl); g.translate(0, -(PH - QH) / 2); }
  else if (S.co == 'vat' || S.co == 'khung') { const c2 = { z: 1.5, cx: cl(N.fx, 400, WW - 400), cy: WH * .55 }; nenVa(cs, c2, 1); FR(0, 0, W, PH, S.co == 'khung' ? 'rgba(25,15,30,.45)' : 'rgba(25,15,30,.30)'); troi(cs, t);
    if (S.co == 'vat') { const q = g.createRadialGradient(W / 2, PH * .46, 60, W / 2, PH * .46, 640); q.addColorStop(0, 'rgba(255,232,170,.62)'); q.addColorStop(1, 'rgba(255,232,170,0)'); g.fillStyle = q; g.fillRect(0, 0, W, PH); const u = cl((t - S.t0) / (S.t1 - S.t0)), k = back((t - S.t0) / .3) * (1.16 + .12 * u); g.save(); g.translate(W / 2, PH * .46 + Math.sin(t * 1.5) * 6); g.scale(k, k); g.rotate(-.02 + u * .03); g.save(); g.shadowColor = 'rgba(20,10,20,.5)'; g.shadowBlur = 0; HALO = 0; (VE_VAT[S.vat] || VE_VAT.tien)(); g.restore(); g.restore(); } else { g.translate(0, (PH - QH) / 2); veKhung(S.khung, t); g.translate(0, -(PH - QH) / 2); } vien(); }
  else { nenVa(cs, cam, S.co == 'can'); troi(cs, t);
    if (cs.nen === 'may_bay') { g.save(); g.translate(W / 2, PH / 2); g.scale(cam.z, cam.z); g.translate(-cam.cx, -cam.cy); MAYBAY(t, cs.t0); g.restore(); }
    else { const og = g; g.save(); g.translate(W / 2, PH / 2); g.scale(cam.z, cam.z); g.translate(-cam.cx, -cam.cy); const nn = tl.noi.find(q => t >= q.t && t < q.t + q.d), DS = cs.A.map((a, q) => { const no = nn && (nn.ai === a.ten) ? cl(bien(t)) : 0; return { a, q, no, st: tinh(a, t, no) }; }).filter(z => !z.st.an);
      DS.forEach(z => { if (z.st.p.dx && cs.A.length > 1) z.st.x += (cs.A.reduce((q, b) => q + b.x, 0) / cs.A.length - z.a.x) * .5 * z.st.p.dx; const S2 = N.s * (DANG[z.a.dang].be || 1); bongDo(z.st.x, N.gy + 4, 120 * S2, 17 * S2); }); g.restore();
      g = LG; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, PH); for (const h of [1, 0]) { HALO = h; DS.forEach(z => { const S2 = N.s * (DANG[z.a.dang].be || 1); g.setTransform(cam.z, 0, 0, cam.z, W / 2 - cam.cx * cam.z, PH / 2 - cam.cy * cam.z); g.save(); g.translate(z.st.x, N.gy + z.st.p.dy * S2); g.scale(S2, S2); sd = z.q * 500; nguoi({ dang: z.a.dang, f: z.st.f, p: z.st.p, cam: z.st.cam, noi: z.no, ph: z.q * .7 + .2, balo: z.a.dang === 'nam' && ['san_bay', 'pho_dai', 'lop_hoc', 'cua_hang'].includes(cs.nen) && !z.st.p.keo }); g.restore(); doSan(z.st.p, z.st.x, N.gy, S2, z.st.f); }); } HALO = 0;
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; let tint = N.tint; if (cs.gio == 'dem' && ['que'].includes(N.amb)) tint = 'rgba(40,55,130,.22)'; if (tint) FR(0, 0, W, PH, tint); g.globalCompositeOperation = 'source-over'; g = og; g.drawImage(lop, 0, 0); }
    vien(); tl.bong.filter(b => b.ci === S.ci && t >= b.t0 && t < b.t1).forEach(b => bongNoi(b, cs, cam, t)); }
  const ph = tl.phu.find(p => t >= p.t0 && t < p.t1); if (ph) phuDe(ph, t, W / 2, PH - 118, 54, 900, { trang: 1, cao: 74 });
  // chuyển cảnh
  for (const c of tl.canh.slice(1)) { if (c.cat) continue; const u = (t - c.t0 + .24) / .48; if (u > 0 && u < 1) { const x = -1650 + u * 3300; g.fillStyle = '#1d1a24'; g.beginPath(); g.moveTo(x - 120, 0); g.lineTo(x + 1420, 0); g.lineTo(x + 1240, PH); g.lineTo(x - 300, PH); g.fill(); g.fillStyle = YEL; g.beginPath(); g.moveTo(x + 1420, 0); g.lineTo(x + 1470, 0); g.lineTo(x + 1290, PH); g.lineTo(x + 1240, PH); g.fill(); } }
  g.restore(); sd = 9000; P([[-10, PY], [1090, PY]], { w: 9 }); P([[-10, PY + PH], [1090, PY + PH]], { w: 9 });
  if (CH) TX(CH, W / 2, PY + PH + 62, 42, { w: 800 }); if (GC) TX(GC === GC0 && tl.kb.that ? 'Dựa trên chuyện thật, tên nhân vật đã thay đổi' : GC, W / 2, PY + PH + 112, 28, { w: 500, col: '#857c73' });
  if (t > tl.T - .5) { g.globalAlpha = ez((t - tl.T + .5) / .5); FR(0, PY, W, PH, '#1d1a24'); g.globalAlpha = 1; }
}

/* ================= NÉT QUE (kiểu chính của kênh) ================= */
// Nền phẳng, người que mảnh, lời kể nằm dưới khung. Khung giải thích và mảng miếng là trung tâm.
let QY = 300, QH = 1140, QW = 1080, QF = 1920, QM = 540, NG = 0; // khung hình; bản ngang đổi các số này
let CHE = 'duhoc', SKC = 0, SK = 0; // SKC: chế độ Sân khấu ẩn dụ (nền tối, nhãn trên đầu) // chế độ: duhoc (TikTok chuyện du học) hoặc yt (YouTube chuyện đời, hai con chó)
let NHAN = 'huy'; // nhãn kênh ở bản dọc: huy (huy hiệu nhỏ + màn kết thương hiệu, mặc định), cuoi (chỉ màn kết), cu (dòng tên kênh cũ), tren, goc
const ZQ = 1.12; // bản dọc: quay gần hơn để người que to hơn trên điện thoại
const datKhung = n => { NG = n ? 1 : 0; [QY, QH, QW, QF] = NG ? [92, 820, 1920, 1080] : [300, 1140, 1080, 1920]; QM = QW / 2; };
const QX = 1210, QG = 1180, QS = 1.5, QN = 1090; // khung hình, giữa sân khấu, chân người, cỡ người, vạch đất
const FTT = '"KC Chu", Montserrat, Arial, sans-serif', FTQ = '"KC Than", Inter, Arial, sans-serif';
const voiFont = (f, viec) => { const c = FT; FT = f; try { return viec(); } finally { FT = c; } };
const TT = (s, x, y, size, o) => voiFont(FTT, () => TX(s, x, y, size, { w: 800, ...o }));
/* vẽ phụ đề: từ đang đọc nằm trong ô vàng, từ đã đọc đậm, từ chưa đọc nhạt. mot = mỗi lúc chỉ hiện một dòng ngắn */
function phuDe(ph, t, x, y, size, rong, { mot, cao, trang } = {}) { const k = [x, size, rong].join(), L = (ph.xep = ph.xep || {})[k] || (ph.xep[k] = voiFont(FT, () => { g.font = `800 ${size}px ${FT}`; const ho = g.measureText(' ').width * 1.55, dai = a => a.reduce((z, u) => z + g.measureText(u.w).width + ho, -ho);
    const T = ph.tu, n = T.length, gia = [0], tu_ = [0]; for (let i = 1; i <= n; i++) { gia[i] = 1e9; for (let j = i - 1; j >= 0; j--) { const w = dai(T.slice(j, i)); if (w > rong && j < i - 1) break; const c = gia[j] + 1 + Math.pow(1 - Math.min(1, w / rong), 2) * 2 - (i < n && /[.,;:!?…]["”]?$/.test(T[i - 1].w) ? .7 : 0); if (c < gia[i]) { gia[i] = c; tu_[i] = j; } } }
    const ra = []; for (let i = n; i > 0; i = tu_[i]) ra.unshift(T.slice(tu_[i], i)); return ra; })); // chia dòng cân nhau, ưu tiên ngắt ở dấu câu
  let j = 0; ph.tu.forEach((u, i) => { if (t >= u.a) j = i; }); const nay = ph.tu[j], dang = t < nay.b + .12, dong = mot ? [L.find(l => l.includes(nay)) || L[0]] : L, vao = ez((t - (mot ? dong[0][0].a : ph.t0)) / .1 + (mot && dong[0] !== L[0] ? .4 : 0)); g.globalAlpha = vao;
  dong.forEach((l, q) => { g.font = `800 ${size}px ${FT}`; const ho = g.measureText(' ').width * 1.55, r = l.map(u => g.measureText(u.w).width), Y = y + (q - (trang ? dong.length - 1 : (dong.length - 1) / 2)) * (cao || size * 1.22); let X = x - (r.reduce((z, v) => z + v, 0) + ho * (l.length - 1)) / 2;
    l.forEach((u, i) => { const xong = t >= u.b, cx = X + r[i] / 2; if (u === nay && dang) { const z = (u.k ? .9 : .86) + (u.k ? .18 : .14) * back((t - u.a) / .16), h = size * 1.2, w = r[i] + size * .28; g.save(); g.translate(cx, Y); g.scale(z, z); g.fillStyle = u.k ? RED : YEL; g.beginPath(); g.roundRect(-w / 2, -h / 2 - size * .02, w, h, size * .22); g.fill(); g.lineWidth = size * .075; g.strokeStyle = INK; g.stroke(); TX(u.w, 0, 0, size, { w: 800, col: u.k ? '#fff' : INK }); g.restore(); } else TX(u.w, cx, Y, size, trang ? { w: 800, col: u.k ? YEL : '#fff', vien: 15 } : { w: 800, col: u.k ? (t >= u.a || xong ? RED : '#e3a497') : t >= u.a || xong ? INK : '#9c948b' }); X += r[i] + ho; }); }); g.globalAlpha = 1; }
const coVua = (s, size, mw, w = 800, f) => voiFont(f || FT, () => { for (; size > 24; size -= 2) { g.font = `${w} ${size}px ${FT}`; if (g.measureText(s).width <= mw) break; } return size; });

/* ---------- người que ---------- */
function nguoiQ(o) {
  if (DANG[o.dang].cho) return choQ(o);
  const c = DANG[o.dang], f = o.f, p = o.p, t = T + (o.ph || 0), m = o.cam, LW = 13, br = s_(2.5, o.ph || 0) * 2.6, noi = o.noi || 0;
  const D = (q, a, l) => [q[0] + Math.sin(a * Math.PI / 180) * l * f, q[1] + Math.cos(a * Math.PI / 180) * l];
  const hip = [0, -150 + p.hip], r = p.lean * Math.PI / 180, neck = [Math.sin(r) * 132 * f, hip[1] - Math.cos(r) * 132 + br], sh = [neck[0] - Math.sin(r) * 18 * f, neck[1] + 20];
  const tay = a => { const e = D(sh, a[0], 68), h = D(e, a[1], 64); P([sh, e, h], { w: LW, jit: 1.4 }); return h; };
  const chan = a => { const k = D(hip, a[0], 78), q = D(k, a[1], 72); P([hip, k, q, [q[0] + 20 * f, q[1]]], { w: LW, jit: 1.4 }); };
  if (p.ghe) { const y = hip[1] + 10; R(-78, y, 170, 20, '#c98f55', 7); P([[-60, y + 20], [-60, 0]], { w: 11 }); P([[74, y + 20], [74, 0]], { w: 11 }); }
  const hB = tay(p.aB); if (p.doB) CAM_DO[p.doB](hB);
  if (p.keo) { const x = hB[0] - 22 * f; P([[hB[0], hB[1]], [x, -112]], { w: 7 }); R(x - 46, -112, 92, 100, BLUE, 7); P([[x - 20, -98], [x - 20, -26]], { w: 4 }); P([[x + 20, -98], [x + 20, -26]], { w: 4 }); E(x - 28, -5, 8, 8, INK, 0); E(x + 28, -5, 8, 8, INK, 0); }
  if (o.balo) P([[neck[0] - 14 * f, sh[1] - 2], [neck[0] - 62 * f, sh[1] + 10], [hip[0] - 64 * f, hip[1] - 14], [hip[0] - 12 * f, hip[1] - 10]], { close: 1, fill: RED, w: 7 });
  chan(p.l2); chan(p.l1); P([hip, neck], { w: LW, jit: 1.4 });
  if (o.dang !== 'nam') { const a = c.nu ? 25 : 26, b = c.nu ? 45 : 31, dd = c.nu ? 28 : 8, n = [Math.cos(r), Math.sin(r) * f]; P([[neck[0] - a * n[0], sh[1] - 4 - a * n[1]], [neck[0] + a * n[0], sh[1] - 4 + a * n[1]], [hip[0] + b, hip[1] + dd], [hip[0] - b, hip[1] + dd]], { close: 1, fill: c.ao, w: 7 });
    if (c.cham) for (const [x, y] of [[-12, 30], [12, 52], [-20, 80], [16, 100], [-4, 122]]) E(neck[0] + x, sh[1] + y, 7, 7, c.cham, 0); if (c.cavat) P([[neck[0], sh[1]], [neck[0] + 9, sh[1] + 48], [neck[0], sh[1] + 64], [neck[0] - 9, sh[1] + 48]], { close: 1, fill: c.cavat, w: 4 });
    if (c.dayVang && !HALO) { g.save(); g.lineWidth = 6; g.strokeStyle = '#e8b93a'; g.beginPath(); g.ellipse(neck[0], sh[1] + 4, 24, 20, 0, .15, Math.PI - .15); g.stroke(); g.restore(); } }
  const tl = (p.tilt + (noi ? s_(10) * 2.2 * noi : s_(1.7, o.ph || 0) * 1.4)) * f, dx = neck[0] + 4 * f + Math.sin(r) * 60 * f, dy = neck[1] - 62, tm = c.tocMau || INK;
  g.save(); g.translate(dx, dy); g.rotate(tl * Math.PI / 180);
  if (c.toc == 'bui') E(-46 * f, -46, 26, 25, tm, 7); if (c.toc == 'dai') P([[-46 * f, -36], [-76 * f, 10], [-70 * f, 84], [-24 * f, 86], [0, 30]], { close: 1, fill: tm, w: 7 }); if (c.toc == 'haibim') for (const s of [-1, 1]) E(s * 67, 16, 15, 28, tm, 7, INK, s * -.3); if (c.toc == 'bob') P([[-62, -16], [-72, 38], [-52, 58], [52, 58], [72, 38], [62, -16]], { close: 1, fill: tm, w: 7 });
  E(0, 0, 64, 64, '#fff', 9);
  if (c.toc == 'dung') P([[-30, -57], [-34, -88], [-12, -66], [-4, -96], [12, -66], [30, -86], [30, -57]], { fill: INK, w: 6 });
  const mai = (a0, a1, cy, cx2) => { if (HALO) return; g.beginPath(); g.arc(0, 0, 64, Math.PI * a0, Math.PI * a1); g.quadraticCurveTo(cx2 || 0, cy, -62, -8); g.fillStyle = tm; g.fill(); };
  if (['bui', 'dai', 'haibim', 'bob'].includes(c.toc)) mai(1.04, 1.96, -38); if (c.toc == 'ngan') mai(1.08, 1.92, -54); if (c.toc == 're') { mai(1.05, 1.95, -62, 34 * f); P([[8 * f, -62], [24 * f, -84], [42 * f, -58]], { fill: tm, w: 6 }); }
  if (c.toc == 'troc') { mai(1.13, 1.87, -58); if (!HALO) { g.fillStyle = 'rgba(255,255,255,.22)'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(-36 + i * 12, -54 + Math.abs(i - 3) * 2.5, 2, 0, 7); g.fill(); } } }
  if (c.toc == 'hoi') { E(-60 * f, -2, 11, 19, tm, 6); E(58 * f, -6, 7, 14, tm, 5); P([[-8, -64], [2, -80], [12, -64]], { w: 5 }); }
  const L = cl(p.look, -1.1, 1.1), ex = L * 16 * f, ey = p.ly + (['mu', 'non'].includes(c.toc) ? 8 : 0), bl = p.nham || ((t * .37 + (o.ph || 0)) % 1) > .965;
  if (!HALO) {
    for (const q of [-19, 19]) { if (bl || m == 'khoc' && !noi) P([[ex + q - 9, ey], [ex + q + 9, ey]], { w: 6, jit: .5 }); else if (m == 'cuoi' || m == 'am') P([[ex + q - 10, ey + 4], [ex + q, ey - 6], [ex + q + 10, ey + 4]], { w: 6, jit: .5 }); else E(ex + q, ey, m == 'ngac' ? 10 : m == 'lo' ? 8.5 : 7, m == 'ngac' ? 10 : m == 'met' ? 4 : 8, INK, 0); }
    const lm = { buon: [-18, -28], khoc: [-16, -28], lo: [-18, -28], met: [-17, -22], gian: [-27, -15], ngac: [-32, -32], nghiem: [-21, -20] }[m]; if (lm) { P([[ex - 32, ey + lm[0]], [ex - 12, ey + lm[1]]], { w: 6, jit: .6 }); P([[ex + 32, ey + lm[0]], [ex + 12, ey + lm[1]]], { w: 6, jit: .6 }); }
    if (c.kinhDen) { for (const q of [-19, 19]) R(ex + q - 17, ey - 11, 34, 23, '#151517', 6); P([[ex - 3, ey - 5], [ex + 3, ey - 5]], { w: 5 }); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(ex - 30, ey - 7, 7, 4); g.fillRect(ex + 8, ey - 7, 7, 4); }
    if (c.seo) P([[ex + 34 * f, ey + 14], [ex + 46 * f, ey + 32]], { w: 4, col: '#b4574e' });
    if (c.kinh) { E(ex - 19, ey, 17, 16, null, 4.5); E(ex + 19, ey, 17, 16, null, 4.5); }
    const my = ey + 31; if (noi > .06) E(ex, my, 10 + noi * 3, 2 + noi * 15, '#7c2018', 5);
    else { g.beginPath(); if (m == 'ngac') g.ellipse(ex, my + 3, 8, 11, 0, 0, 7); else if (m == 'lo') for (let i = 0; i <= 8; i++) { const X = ex - 18 + i * 4.5, Y = my + (i % 2 ? 4 : -4); i ? g.lineTo(X, Y) : g.moveTo(X, Y); } else if (['buon', 'khoc', 'gian'].includes(m)) g.arc(ex, my + 12, 14, Math.PI + .3, -.3); else if (['nghiem', 'met'].includes(m)) { g.moveTo(ex - 12, my); g.lineTo(ex + 12, my); } else g.arc(ex, my - 9, 15, .25, Math.PI - .25); g.lineWidth = 6; g.strokeStyle = INK; g.lineCap = g.lineJoin = 'round'; g.stroke(); }
    if (c.ria) P([[ex - 15, my - 11], [ex, my - 15], [ex + 15, my - 11]], { w: 7, col: tm == '#d9d4cf' ? '#a39b94' : tm });
    if (m == 'khoc') for (const q of [-19, 19]) { const z = (t * .7 + (q > 0 ? .4 : 0)) % 1; g.globalAlpha = 1 - z * z; E(ex + q, ey + 12 + z * 44, 7, 10, '#58a9e0', 3.5); g.globalAlpha = 1; }
    if (m == 'lo' || m == 'met' || m == 'ngac') { const z = (t * 1) % 1, X = -50 * f, Y = -26 + z * 50; g.globalAlpha = 1 - z * z; g.beginPath(); g.moveTo(X, Y - 20); g.quadraticCurveTo(X + 15, Y + 6, X, Y + 9); g.quadraticCurveTo(X - 15, Y + 6, X, Y - 20); g.fillStyle = '#58a9e0'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.globalAlpha = 1; }
    if (m == 'gian') { g.save(); g.translate(46 * f, -44); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); P([[4, 5], [6, 15], [16, 15]], { w: 5, col: RED, jit: .6 }); } g.restore(); }
  }
  if (c.toc == 'non') P([[-104, -22], [0, -112], [104, -22]], { close: 1, fill: '#ecd9a0', w: 8 });
  if (c.toc == 'mu') { if (!HALO) { g.beginPath(); g.arc(0, -6, 67, Math.PI, 0); g.closePath(); g.fillStyle = c.muMau; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); } P([[30 * f, -8], [100 * f, -4]], { w: 13 }); }
  g.restore();
  const hF = tay(p.aF); if (p.do) CAM_DO[p.do](p.do == 'thung' && f < 0 ? [hF[0] - 70, hF[1]] : p.do == 'dien_thoai' ? hF : [hF[0] - (f < 0 ? 20 : 0), hF[1]]);
}

function choQ(o) { // chó: "ngồi" trong kịch bản thì nằm bẹp; vui vẫy đuôi, buồn cụp đuôi cụp tai
  const c = DANG[o.dang], f = o.f, p = o.p, t = T + (o.ph || 0), m = o.cam, noi = o.noi || 0, nam = !!p.ghe, L = c.long, X = x => x * f;
  const vui = ['cuoi', 'am', 'ngac'].includes(m), buon = ['buon', 'khoc', 'lo', 'met'].includes(m);
  const by = nam ? -48 : -122, rx = nam ? 120 : 106, ry = nam ? 42 : 50;
  const w = Math.sin(t * (vui ? 15 : 5)) * (vui ? 26 : buon ? 4 : 12), goc = [X(-rx + 16), by - 12];
  const duoi = buon ? [goc, [X(-rx - 30), by + 8], [X(-rx - 48), by + 34 + w * .3]] : [goc, [X(-rx - 44 + w * .7), by - 40], [X(-rx - 40 + w * .4), by - 80 + Math.abs(w) * .2]];
  P(duoi, { w: 30, jit: .8 }); P(duoi, { w: 16, col: L, jit: .4 });
  const chanQ = (x, y0, mau) => { const q = [[X(x), y0], [X(x + 4), -8]]; P(q, { w: 34, jit: .6 }); P(q, { w: 20, col: mau, jit: .3 }); E(X(x + 12), -8, 21, 11, mau, 6); };
  if (!nam) { chanQ(-46, by + 20, c.tai); chanQ(80, by + 20, c.tai); }
  const hx = nam ? 118 : 112, hy = (nam ? -110 : -200) + (noi ? s_(10) * 4 * noi : s_(1.7, o.ph || 0) * 2.5) + (buon && !noi ? 10 : 0), cx = (hx + rx - 40) / 2, cy = (hy + by) / 2 + 8;
  E(X(cx), cy, 40, 52, L, 9, INK, -.5 * f);
  if (nam) E(X(-72), by - 4, 56, 44, L, 8);
  E(0, by, rx, ry, L, 9); E(X(14), by + ry * .38, rx * .55, ry * .38, c.bung, 0);
  if (nam) for (const d of [0, 36]) { const q = [[X(60 + d), -18], [X(152 + d), -14]]; P(q, { w: 34, jit: .5 }); P(q, { w: 20, col: L, jit: .3 }); E(X(160 + d), -13, 22, 13, L, 6); }
  else { chanQ(-80, by + 22, L); chanQ(46, by + 22, L); }
  P([[X(cx - 32), cy - 20], [X(cx - 4), cy - 2], [X(cx + 26), cy + 18]], { w: 13, col: c.vong, jit: .4 }); E(X(cx - 2), cy + 14, 10, 10, '#f2c94c', 4);
  g.save(); g.translate(X(hx), hy); g.rotate((p.tilt || 0) * f * Math.PI / 180 + (buon && !noi ? .12 * f : 0));
  P([[X(16), -50], [X(0), -68], [X(-12), -34]], { close: 1, fill: c.tai, w: 6 });
  E(0, 0, 62, 56, L, 9); E(X(54), 16, 42, 30, c.bung, 8); E(X(91), 4, 14, 11, INK, 0); P([[X(89), 14], [X(84), 30]], { w: 5, jit: .3 });
  if (!HALO) {
    if (noi > .06) E(X(60), 40 + noi * 4, 24, 5 + noi * 13, '#7c2018', 5);
    else if (vui) { P([[X(40), 34], [X(58), 44], [X(78), 34]], { w: 6, jit: .3 }); E(X(60), 50, 9, 12, '#e8798a', 4); }
    else if (buon) P([[X(40), 44], [X(60), 36], [X(80), 44]], { w: 6, jit: .3 }); else P([[X(42), 38], [X(76), 38]], { w: 6, jit: .3 });
    const lk = cl(p.look || 0, -1.1, 1.1) * 5 * f, bl = p.nham || ((t * .37 + (o.ph || 0)) % 1) > .965;
    for (const e of [4, 32]) { const x = X(e); if (bl || m === 'khoc' && !noi) P([[x - 9, -14], [x + 9, -14]], { w: 6, jit: .4 }); else if (m === 'cuoi' || m === 'am') P([[x - 10, -10], [x, -20], [x + 10, -10]], { w: 6, jit: .4 }); else { const to = m === 'ngac'; E(x, -14, to ? 14 : 11, to ? 15 : 12, '#fff', 4.5); E(x + lk, -12, to ? 5 : 6.5, to ? 5 : 7, INK, 0); } }
    if (buon || m === 'gian') { const h = m === 'gian' ? [-40, -30] : [-32, -42]; P([[X(-8), h[0]], [X(13), h[1]]], { w: 6, jit: .4 }); P([[X(45), h[0]], [X(24), h[1]]], { w: 6, jit: .4 }); }
    if (m === 'khoc') for (const e of [4, 32]) { const z = (t * .7 + (e > 10 ? .4 : 0)) % 1; g.globalAlpha = 1 - z * z; E(X(e), -2 + z * 44, 7, 10, '#58a9e0', 3.5); g.globalAlpha = 1; }
  }
  if (m === 'ngac') P([[X(-14), -40], [X(-40), -96], [X(-54), -28]], { close: 1, fill: c.tai, w: 7 });
  else P([[X(-16), -46], [X(-48), -54], [X(-64), 8 + (buon ? 16 : 0)], [X(-34), 6]], { close: 1, fill: c.tai, w: 7 });
  g.restore();
}

/* ---------- nền phẳng ---------- */
const TOI = '#24365a';
const troiQ = gio => { FR(0, 0, WW, WH, gio === 'dem' ? grad(0, 0, 0, QN, '#1b2748', '#5566a0') : gio === 'chieu' ? grad(0, 0, 0, QN, '#f6b37a', '#fde6bd') : grad(0, 0, 0, QN, '#a9d8ea', '#e8f5f0')); if (gio === 'dem') { for (let i = 0; i < 60; i++) { g.globalAlpha = .4 + (i % 5) * .12; FR((i * 397) % WW, (i * 83) % 480, 5, 5, '#fff'); } g.globalAlpha = 1; E(1780, 190, 62, 62, '#f7e6a6', 0); E(1752, 174, 52, 52, '#25335c', 0); } else E(1790, 190, 62, 62, YEL, 8); };
const mayQ = (x, y, s) => may(x, y, s, 'rgba(255,255,255,.92)');
const datQ = (c, y = QN) => { FR(0, y, WW, WH - y, c); P([[-20, y], [WW + 20, y]], { w: 8 }); };
const doiNui = gio => { g.fillStyle = gio === 'dem' ? '#4d6f78' : gio === 'chieu' ? '#b9b765' : '#9fd08a'; g.beginPath(); g.moveTo(0, 860); g.quadraticCurveTo(620, 640, 1180, 840); g.quadraticCurveTo(1760, 660, WW, 850); g.lineTo(WW, QN); g.lineTo(0, QN); g.fill(); };
const chuoi = x => { P([[x, QN], [x + 8, 740]], { w: 30 }); P([[x, QN - 4], [x + 8, 746]], { w: 16, col: '#7fae5c' }); for (const [a, b] of [[-150, 40], [-100, -110], [24, -170], [140, -100], [160, 50]]) { g.beginPath(); g.moveTo(x + 8, 740); g.quadraticCurveTo(x + 8 + a * .4, 740 + b * 1.2 - 50, x + 8 + a, 740 + b); g.quadraticCurveTo(x + 8 + a * .7, 740 + b * .4 + 24, x + 8, 740); g.fillStyle = '#6fae55'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); } };
const nhaTon = (x, gio) => { R(x, 780, 500, 310, gio === 'dem' ? '#c9ad86' : '#f0d9b0', 8); P([[x - 56, 786], [x + 26, 620], [x + 474, 620], [x + 556, 786]], { close: 1, fill: '#9aa7ad', w: 9 }); for (let i = 1; i < 8; i++) P([[x - 56 + i * 76, 782], [x + 26 + i * 56, 624]], { w: 3, jit: 1 }); R(x + 130, 656, 92, 68, '#b96f4a', 6); R(x + 50, 870, 116, 220, '#8a5a34', 7); R(x + 250, 860, 160, 116, gio === 'dem' ? '#f5cf6a' : '#3d4f5c', 7); P([[x + 330, 860], [x + 330, 976]], { w: 6 }); R(x + 520, 940, 78, 150, '#4f7fa0', 7); };
const cuaSo = (x, y, w, h, gio) => { R(x, y, w, h, gio === 'ngay' ? '#a9d8ea' : TOI, 10); if (gio === 'ngay') mayQ(x + w * .2, y + h * .5, w / 620); else { E(x + w * .62, y + h * .3, 34, 34, '#f7e6a6', 0); for (const [a, b] of [[.2, .2], [.3, .6], [.8, .7], [.15, .8]]) E(x + w * a, y + h * b, 3.5, 3.5, '#fff', 0); } P([[x + w / 2, y], [x + w / 2, y + h]], { w: 8 }); P([[x, y + h / 2], [x + w, y + h / 2]], { w: 8 }); };
const banQ = (x, w, y = 900, c = '#e7b87c') => { R(x, y, w, 30, c, 8); P([[x + 44, y + 30], [x + 44, 1200]], { w: 13 }); P([[x + w - 44, y + 30], [x + w - 44, 1200]], { w: 13 }); };
const chongSach = (x, y, n = 4) => { for (let i = 0; i < n; i++) R(x - i * 5, y - 32 * (i + 1), 180, 32, [RED, BLUE, YEL, '#3f8f6b', '#8d5a86'][i % 5], 6); };
const soc = (a, b) => { FR(0, 0, WW, WH, a); g.fillStyle = b; for (let i = -4; i < 24; i++) { g.beginPath(); g.moveTo(i * 130, 0); g.lineTo(i * 130 + 65, 0); g.lineTo(i * 130 - 360, WH); g.lineTo(i * 130 - 425, WH); g.fill(); } };
const gach = (a, b, n = 100) => { FR(0, 0, WW, WH, a); g.strokeStyle = b; g.lineWidth = 4; g.beginPath(); for (let x = 0; x < WW; x += n) { g.moveTo(x, 0); g.lineTo(x, QN); } for (let y = 0; y < QN; y += n * .8) { g.moveTo(0, y); g.lineTo(WW, y); } g.stroke(); };
const dongHo = (x, y) => { E(x, y, 92, 92, '#fff', 10); P([[x, y], [x, y - 62]], { w: 8 }); P([[x, y], [x + 40, y + 16]], { w: 10 }); };
const thungQ = (x, y, w, h) => { R(x, y, w, h, '#c99358', 7); R(x + w * .38, y, w * .24, h, '#e0b57f', 4); };
const NQ = {
  nha_que(q) { troiQ(q); if (q !== 'dem') mayQ(820, 250, .9); doiNui(q); datQ(q === 'dem' ? '#a08a66' : '#d8bd86'); chuoi(620); nhaTon(1400, q); },
  nha_que_tet(q) { NQ.nha_que(q); P([[1010, QN], [1020, 800], [960, 680]], { w: 14, col: '#6b4a32' }); P([[1020, 800], [1090, 660]], { w: 11, col: '#6b4a32' }); for (let i = 0; i < 26; i++) E(950 + (i * 53) % 170, 600 + (i * 37) % 190, 13, 13, i % 4 ? '#f5a3b5' : '#e2607f', 3); for (const x of [1440, 1860]) { P([[x, 786], [x, 830]], { w: 5 }); E(x, 862, 30, 34, RED, 7); P([[x, 896], [x, 930]], { w: 5, col: YEL }); } },
  lang_que(q) { troiQ(q || 'chieu'); doiNui(q || 'chieu'); datQ('#d8bd86'); g.fillStyle = '#b7a94e'; for (let i = 0; i < 60; i++) { g.fillRect(i * 42, QN - 34 - i % 3 * 9, 8, 40); } for (const x of [760, 1580]) { R(x, 560, 90, 530, '#e8d2a6', 9); R(x - 16, 530, 122, 36, '#b96f4a', 8); } P([[700, 530], [760, 420], [1670, 420], [1730, 530]], { close: 1, fill: '#b96f4a', w: 9 }); R(900, 440, 630, 80, '#8a3a24', 7); TT('LÀNG TA', 1215, 482, 54, { col: YEL }); chuoi(480); },
  phong_khach(q) { FR(0, 0, WW, WH, grad(0, 0, 0, QN, '#f6dfb2', '#f0cf98')); datQ('#b5834f'); cuaSo(560, 260, 250, 300, q === 'dem' ? 'dem' : 'ngay'); R(1060, 270, 300, 210, '#fff', 9); E(1210, 350, 42, 42, '#f3e6d2', 6); E(1130, 375, 34, 34, '#f3e6d2', 6); E(1290, 375, 34, 34, '#f3e6d2', 6); P([[1100, 440], [1320, 440]], { w: 6 }); R(1560, 620, 380, 470, '#94602f', 9); P([[1750, 620], [1750, 1090]], { w: 7 }); E(1724, 850, 9, 9, YEL, 4); E(1776, 850, 9, 9, YEL, 4); R(1620, 520, 120, 100, '#3c4146', 8); R(1634, 534, 92, 66, '#9fd0ea', 4); P([[1830, 620], [1830, 560]], { w: 8 }); E(1830, 540, 34, 30, '#6fae55', 6); P([[1210, 0], [1210, 110]], { w: 7 }); P([[1130, 170], [1170, 110], [1250, 110], [1290, 170]], { close: 1, fill: '#ffe9a0', w: 8 }); },
  phong_ngu() { FR(0, 0, WW, WH, grad(0, 0, 0, QN, '#8794bd', '#aab3d2')); datQ('#6f6a86'); cuaSo(640, 240, 300, 340, 'dem'); R(1300, 830, 720, 170, '#d9a7a0', 9); R(1300, 760, 170, 90, '#fff', 8); R(1960, 640, 46, 450, '#8a5a34', 8); R(1270, 700, 40, 390, '#8a5a34', 8); R(1300, 990, 700, 40, '#8a5a34', 8); R(1500, 300, 260, 180, '#f4ead2', 9); P([[1530, 450], [1600, 370], [1650, 420], [1690, 380], [1735, 450]], { w: 7 }); },
  ky_tuc_xa(q) { FR(0, 0, WW, WH, '#e9e2d2'); datQ('#b89c78'); for (const [y, c] of [[470, '#a9c7dd'], [830, '#d9a7a0']]) { R(380, y, 420, 46, '#8a5a34', 8); R(380, y - 54, 400, 54, c, 7); R(390, y - 100, 120, 50, '#fff', 7); } P([[800, 330], [800, QN + 10]], { w: 17 }); cuaSo(1290, 260, 330, 360, q === 'ngay' ? 'ngay' : 'dem'); banQ(1480, 560); chongSach(1790, 900); P([[1560, 862], [1660, 862], [1638, 900], [1582, 900]], { close: 1, fill: RED, w: 7 }); },
  xom_tro(q) { troiQ(q); FR(420, 420, 1600, 670, q === 'dem' ? '#b59c7c' : '#f0d9b0'); P([[420, 1090], [420, 420], [2020, 420], [2020, 1090]], { w: 9 }); R(380, 370, 1680, 60, '#9aa7ad', 9); for (let i = 0; i < 4; i++) { const x = 520 + i * 390; R(x, 640, 160, 450, ['#4f7fa0', '#b5553f', '#5f8f6b', '#8d5a86'][i], 8); E(x + 130, 880, 9, 9, YEL, 4); R(x + 200, 680, 130, 130, q === 'dem' ? '#f5cf6a' : '#3d4f5c', 7); TT('P' + (i + 1), x + 80, 600, 44); } datQ('#b9b0a4'); P([[460, 520], [1990, 540]], { w: 5 }); for (let i = 0; i < 5; i++) P([[700 + i * 240, 526], [700 + i * 240, 606], [770 + i * 240, 606], [770 + i * 240, 528]], { close: 1, fill: [RED, YEL, BLUE, '#57b0a0', '#f08fa6'][i], w: 6 }); },
  van_phong() { FR(0, 0, WW, WH, '#dfeaf2'); datQ('#b9a88f'); R(860, 120, 700, 130, '#2046aa', 9); TT('TƯ VẤN DU HỌC', 1210, 190, 70, { col: '#fff' }); R(560, 320, 220, 290, '#fff', 8); TT('ĐÀI LOAN', 670, 375, 36, { col: RED }); P([[640, 570], [650, 420], [670, 400], [690, 420], [700, 570]], { close: 1, fill: '#7cc6a0', w: 6 }); R(1650, 320, 220, 290, '#fff', 8); TT('HÀN QUỐC', 1760, 375, 34, { col: BLUE }); P([[1680, 480], [1760, 420], [1840, 480]], { close: 1, fill: '#8a5a34', w: 6 }); R(1700, 480, 120, 90, '#e8c56a', 6); E(1210, 440, 120, 120, '#a9d8ea', 9); P([[1130, 400], [1190, 380], [1220, 430], [1170, 490], [1140, 450]], { close: 1, fill: '#7cc6a0', w: 5 }); P([[1250, 380], [1310, 400], [1300, 470], [1260, 450]], { close: 1, fill: '#7cc6a0', w: 5 }); banQ(1700, 420, 880, '#c98f55'); R(1860, 760, 160, 110, '#3c4146', 8); chongSach(1720, 880, 2); P([[540, 1090], [560, 960], [640, 960], [660, 1090]], { close: 1, fill: '#b96f4a', w: 8 }); for (const a of [-70, -25, 25, 70]) P([[600, 960], [600 + a, 820 + Math.abs(a) * .6]], { w: 20, col: '#5f9f5a' }); },
  xuong_dai_loan() { FR(0, 0, WW, WH, '#c9d6d6'); for (let i = 0; i < 6; i++) { P([[420 + i * 320, 0], [420 + i * 320, 120]], { w: 8 }); P([[360 + i * 320, 170], [390 + i * 320, 120], [450 + i * 320, 120], [480 + i * 320, 170]], { close: 1, fill: '#ffe9a0', w: 8 }); } datQ('#8d979b'); R(380, 760, 1660, 46, '#4d4a48', 9); for (let i = 0; i < 12; i++) E(430 + i * 140, 832, 24, 24, '#b9c4c8', 7); for (let i = 0; i < 5; i++) thungQ(470 + i * 330, 650, 130, 110); for (const x of [420, 1180, 1960]) P([[x, 856], [x, 1090]], { w: 14 }); R(1500, 260, 380, 180, '#fff', 9); TT('AN TOÀN', 1690, 322, 50, { col: RED }); TT('LÀ TRÊN HẾT', 1690, 384, 44, { col: RED }); R(600, 250, 300, 220, '#3f8f6b', 9); E(680, 330, 24, 24, RED, 6); E(750, 330, 24, 24, YEL, 6); E(820, 330, 24, 24, '#8fe0a8', 6); R(640, 390, 220, 46, '#fff', 6); },
  xuong_nhat() { NQ.xuong_dai_loan(); R(1500, 260, 380, 180, '#fff', 9); TT('安全第一', 1690, 354, 70, { col: '#1f7a4a' }); P([[1210, 760], [1210, 600], [1330, 500], [1440, 590]], { w: 34, col: INK }); P([[1210, 756], [1210, 600], [1330, 500], [1440, 590]], { w: 20, col: YEL }); P([[1440, 590], [1420, 650]], { w: 12 }); P([[1440, 590], [1470, 650]], { w: 12 }); },
  benh_vien(q) { FR(0, 0, WW, WH, '#d9efec'); datQ('#a9c2bd'); R(1130, 300, 160, 160, '#fff', 9); FR(1192, 326, 36, 108, RED); FR(1156, 362, 108, 36, RED); cuaSo(580, 250, 260, 300, q === 'dem' ? 'dem' : 'ngay'); R(1400, 880, 620, 90, '#fff', 9); R(1400, 820, 170, 70, '#a9c7dd', 8); R(1370, 760, 34, 330, '#8d979b', 8); R(1990, 840, 34, 250, '#8d979b', 8); P([[1300, 1090], [1300, 560], [1370, 560]], { w: 10 }); R(1340, 570, 60, 90, '#bfe3f5', 6); P([[1370, 660], [1440, 860]], { w: 4 }); },
  bo_song() { troiQ('dem'); g.fillStyle = '#39487c'; for (let i = 0; i < 16; i++) { const h = 90 + (i * 97) % 190; g.fillRect(i * 160, 760 - h, 140, h); } for (let i = 0; i < 70; i++) FR((i * 211) % WW, 600 + (i * 47) % 150, 12, 15, '#f5cf6a'); FR(0, 760, WW, 330, grad(0, 760, 0, 1090, '#3a4d8c', '#5d74b8')); for (let i = 0; i < 24; i++) P([[(i * 331) % WW, 800 + (i * 59) % 250], [(i * 331) % WW + 110, 800 + (i * 59) % 250]], { w: 6, col: i % 3 ? 'rgba(255,255,255,.35)' : '#f5cf6a' }); datQ('#8f8a86'); P([[380, 960], [2040, 960]], { w: 12 }); for (let i = 0; i < 10; i++) P([[420 + i * 180, 960], [420 + i * 180, 1090]], { w: 10 }); P([[640, 1090], [640, 420], [740, 400]], { w: 16 }); P([[700, 400], [790, 400], [768, 446], [722, 446]], { close: 1, fill: '#ffe9a0', w: 7 }); },
  quan_an(q) { troiQ(q || 'dem'); NHA(0, 540, 560, '#6a79ab'); NHA(1600, 620, 620, '#7383b5'); datQ('#8f8a86'); P([[720, 520], [780, 400], [1640, 400], [1700, 520]], { close: 1, fill: RED, w: 9 }); for (let i = 1; i < 8; i += 2) P([[720 + i * 122, 516], [780 + i * 107, 404], [780 + (i + 1) * 107, 404], [720 + (i + 1) * 122, 516]], { close: 1, fill: '#fff', w: 0 }); P([[760, 520], [760, 1090]], { w: 14 }); P([[1660, 520], [1660, 1090]], { w: 14 }); R(900, 560, 620, 90, '#fff8e0', 8); TT('PHỞ · CƠM · BÚN', 1210, 608, 54, { col: RED }); banQ(930, 560, 900, '#4f7fa0'); for (const x of [1050, 1330]) P([[x, 862], [x + 90, 862], [x + 70, 900], [x + 20, 900]], { close: 1, fill: '#fff', w: 7 }); },
  nha_kho() { FR(0, 0, WW, WH, '#d8cdb8'); datQ('#a09482'); for (const X of [420, 1500]) { for (let r = 0; r < 3; r++) { R(X, 360 + r * 250, 520, 24, '#4f7fa0', 8); for (let i = 0; i < 3; i++) { const h = 110 + (i + r) % 3 * 28; thungQ(X + 24 + i * 164, 360 + r * 250 - h, 140, h); } } P([[X, 180], [X, 1090]], { w: 15 }); P([[X + 520, 180], [X + 520, 1090]], { w: 15 }); } P([[1210, 0], [1210, 130]], { w: 8 }); P([[1130, 190], [1170, 130], [1250, 130], [1290, 190]], { close: 1, fill: '#ffe9a0', w: 8 }); },
  san_bay(q) { FR(0, 0, WW, WH, '#f3dfb4'); R(300, 200, 1820, 640, q === 'dem' ? TOI : '#a9d8ea', 12); if (q !== 'dem') { mayQ(560, 330, 1); mayQ(1560, 290, 1.1); } g.save(); g.translate(1180, 680); P([[-330, 30], [-250, -50], [300, -50], [400, -170], [470, -170], [430, 0], [390, 50], [-260, 60]], { close: 1, fill: '#fff', w: 9 }); P([[-40, 30], [130, 140], [210, 140], [110, 24]], { close: 1, fill: RED, w: 8 }); for (let i = 0; i < 9; i++) E(-190 + i * 54, -8, 10, 12, TOI, 0); g.restore(); for (const x of [750, 1210, 1670]) P([[x, 200], [x, 840]], { w: 16 }); datQ('#d9b878', 1090); R(960, 120, 500, 104, INK, 0); TT('SÂN BAY', 1210, 176, 68, { col: YEL }); },
  may_bay(q) { FR(0, 0, WW, WH, q === 'dem' ? grad(0, 0, 0, WH, '#1b2748', '#5566a0') : grad(0, 0, 0, WH, '#8fcbe8', '#e3f3ee')); E(1800, 260, 74, 74, q === 'dem' ? '#f7e6a6' : YEL, 9); for (const [x, y, s] of [[480, 330, 1.2], [1250, 220, .8], [620, 1000, 1.9], [1500, 1060, 2.2], [1000, 1180, 2.4], [300, 1200, 2]]) mayQ(x, y, s); },
  cua_hang(q) { FR(0, 0, WW, WH, '#dff0ea'); R(-20, -20, WW + 40, 260, '#3f8f6b', 9); TT('CỬA HÀNG TIỆN LỢI 24H', 1210, 172, 62, { col: '#fff' }); R(480, 260, 300, 830, q === 'ngay' ? '#a9d8ea' : TOI, 10); P([[630, 260], [630, 1090]], { w: 9 }); if (q !== 'ngay') E(560, 380, 34, 34, '#f7e6a6', 0); const C = [RED, YEL, BLUE, '#3f8f6b', '#e88b3a', '#8d5a86']; R(880, 480, 520, 610, '#fffaf0', 9); for (let r = 0; r < 3; r++) { const y = 660 + r * 200; for (let i = 0; i < 6; i++) { const h = 84 + ((i * 7 + r * 5) % 4) * 15; R(904 + i * 81, y - h, 62, h, C[(i + r * 2) % 6], 6); } P([[880, y], [1400, y]], { w: 9 }); } datQ('#b9cfc8'); R(1540, 800, 520, 290, '#c98f55', 10); R(1516, 764, 568, 46, '#e7b87c', 10); R(1860, 620, 160, 144, '#4d4a48', 9); R(1880, 640, 120, 64, '#9fe0b8', 6); },
  lop_hoc(q) { FR(0, 0, WW, WH, '#f4e8c9'); datQ('#c79a63'); R(760, 180, 900, 430, '#8a5a34', 12); R(786, 206, 848, 378, '#2f5d4d', 8); TT('你好！', 1000, 372, 100, { col: '#fff' }); TT('谢谢', 1410, 372, 100, { col: '#fff' }); TX('Nǐ hǎo', 1000, 490, 50, { w: 600, col: '#f7dd8a' }); TX('Xièxie', 1410, 490, 50, { w: 600, col: '#f7dd8a' }); cuaSo(420, 250, 250, 320, q === 'dem' ? 'dem' : 'ngay'); dongHo(1840, 330); for (const x of [420, 1620]) { banQ(x, 400, 930, '#dca963'); chongSach(x + 60, 930, 2); } },
  pho_viet(q) { const dem = q === 'dem', chieu = q === 'chieu'; troiQ(q);
    g.fillStyle = dem ? '#3a4676' : chieu ? '#e0b08e' : '#c9d9e2'; for (let i = 0; i < 19; i++) { const h = 470 + (i * 137) % 250; g.fillRect(i * 132 - 30, QN - h, 124, h); }
    const MAU = ['#f2d38a', '#9fd0b8', '#f3b8a6', '#a9c4e4', '#ece4cf', '#f0c27a', '#c8b3dd', '#b9d98f', '#f2d38a'], NEP = [RED, YEL, BLUE, '#57b0a0', '#f08fa6'];
    const BIEN = [['TẠP HÓA', RED, '#fff3c4'], ['SỬA XE', BLUE, '#fff'], ['PHỞ BÒ', '#2f8f6b', '#fff'], ['CẮT TÓC', '#8d3f8a', '#fff'], ['SIM THẺ', '#e88b3a', '#fff'], ['CƠM BÌNH DÂN', RED, '#fff'], ['THUỐC', '#2f8f6b', '#fff'], ['ĐIỆN THOẠI', BLUE, '#fff'], ['GẠO', '#8a5a34', '#fff3c4']];
    [[-60, 300, 700], [240, 270, 820], [510, 300, 640], [810, 260, 760], [1070, 290, 700], [1360, 280, 850], [1640, 300, 650], [1940, 260, 790], [2200, 280, 720]].forEach(([x, w, h], i) => { const top = QN - h, tang = 250;
      R(x, top, w, h, MAU[i], 8); R(x - 8, top - 24, w + 16, 30, '#d8d0c0', 7); // nhà ống, mái bằng
      if (i % 3 !== 1) { R(x + w - 110, top - 110, 76, 86, '#c9d2d6', 6); E(x + w - 72, top - 110, 38, 12, '#c9d2d6', 6); } // téc nước inox
      for (let y = QN - tang - 170, n = 0; y > top + 40; y -= 170, n++) { const sang = dem && (i * 3 + n) % 3 !== 0; // mỗi tầng: cửa chớp xanh, ban công lan can
        R(x + w * .24, y + 26, w * .52, 104, sang ? '#f5cf6a' : dem ? '#2b3560' : '#8fbfd6', 6); P([[x + w / 2, y + 26], [x + w / 2, y + 130]], { w: 5 }); R(x + w * .1, y + 26, w * .13, 104, '#3f8f6b', 5); R(x + w * .77, y + 26, w * .13, 104, '#3f8f6b', 5);
        R(x - 6, y + 136, w + 12, 14, '#b9b0a4', 5); P([[x, y + 96], [x + w, y + 96]], { w: 5 }); for (let k = 1; k < 8; k++) P([[x + k * w / 8, y + 96], [x + k * w / 8, y + 136]], { w: 4 }); if (n === 1 && i % 2) for (let k = 0; k < 3; k++) E(x + 30 + k * 34, y + 86, 18, 14, '#6fae55', 4); }
      const [ten, mb, mc] = BIEN[i], cy = QN - tang + 72, ch = tang - 72; R(x + 10, QN - tang, w - 20, 72, mb, 7); TT(ten, x + w / 2, QN - tang + 38, ten.length > 8 ? 32 : 44, { col: mc, mw: w - 44 }); // biển hiệu tầng trệt
      if (i % 3 === 1) { R(x + 18, cy, w - 36, ch, dem ? '#7d8188' : '#b9bdc2', 6); for (let k = 1; k < 9; k++) P([[x + 20, cy + k * ch / 9], [x + w - 20, cy + k * ch / 9]], { w: 3, col: '#80858c' }); } // cửa cuốn kéo xuống
      else { R(x + 18, cy, w - 36, ch, dem ? '#f1c77a' : '#6b5a4c', 6); for (let k = 0; k < 2; k++) { const yy = cy + 54 + k * 66; P([[x + 26, yy], [x + w - 26, yy]], { w: 5 }); for (let j = 0; j < 4; j++) R(x + 36 + j * (w - 72) / 4, yy - 34, (w - 72) / 4 - 14, 34, NEP[(i + j + k) % 5], 4); } } });
    for (const X of [506, 1636]) { P([[X, QN + 10], [X + 6, QN - 820]], { w: 24 }); P([[X, QN + 4], [X + 6, QN - 814]], { w: 12, col: '#c9c2b4' }); R(X - 74, QN - 764, 160, 16, '#8a8478', 5); R(X - 38, QN - 650, 88, 72, '#8d979b', 6); } // cột điện, hộp công tơ
    g.strokeStyle = INK; for (let k = 0; k < 9; k++) { g.lineWidth = k % 3 ? 3 : 5; const y0 = QN - 758 + (k % 5) * 14, v = 60 + k * 13; g.beginPath(); g.moveTo(-40, y0 + 20 + k * 6); g.quadraticCurveTo(250, y0 + v, 510, y0); g.quadraticCurveTo(1073, y0 + v + 30 - k * 4, 1640, y0 + (k % 3) * 8); g.quadraticCurveTo(2030, y0 + v * .8, WW + 40, y0 + 30 + k * 4); g.stroke(); } // dây điện chằng chịt
    for (const X of [509, 1639]) for (let k = 0; k < 5; k++) { g.lineWidth = 4; g.beginPath(); g.ellipse(X, QN - 600 + k * 10, 40 + k * 8, 16 + k * 3, k * .3, 0, 7); g.stroke(); } // cuộn dây rối trên cột
    P([[1642, QN - 700], [1546, QN - 728]], { w: 10 }); E(1536, QN - 712, 34, 16, dem ? '#fff3c4' : '#ffe9a0', 6); // đèn đường
    datQ(dem ? '#8f8a86' : '#c9c0b2'); g.strokeStyle = 'rgba(60,50,40,.22)'; g.lineWidth = 4; g.beginPath(); for (let x = 0; x < WW + 200; x += 120) { g.moveTo(x, QN + 4); g.lineTo(x - 70, WH); } for (const y of [QN + 70, QN + 170]) { g.moveTo(0, y); g.lineTo(WW, y); } g.stroke(); // vỉa hè lát gạch
    xeMay(400, QN + 56, .62, '#e8e4d8', 1); xeMay(2000, QN + 56, .62, '#d8432b', -1); xeMay(2240, QN + 66, .62, '#4f7fa0', -1); }, // xe máy đậu trên vỉa hè
  cho(q) { const dem = q === 'dem', chieu = q === 'chieu'; troiQ(q); // chợ dân sinh: dãy sạp che bạt, hàng bày trên mẹt, thúng rổ dưới chân
    g.fillStyle = dem ? '#3a4676' : chieu ? '#e0b08e' : '#c9d9e2'; for (let i = 0; i < 19; i++) { const h = 430 + (i * 137) % 230; g.fillRect(i * 132 - 30, QN - h, 124, h); }
    const NHA_C = ['#f2d38a', '#a9c4e4', '#f3b8a6', '#ece4cf', '#b9d98f', '#f0c27a']; [[-40, 420, 560], [380, 470, 620], [850, 420, 540], [1270, 460, 600], [1730, 430, 580], [2160, 320, 640]].forEach(([x, w, h], i) => { R(x, QN - h, w, h, NHA_C[i], 7); for (let r = 0; r < 2; r++) R(x + w * .25, QN - h + 50 + r * 150, w * .5, 96, dem && (i + r) % 2 ? '#f5cf6a' : dem ? '#2b3560' : '#8fbfd6', 6); });
    datQ(dem ? '#7f7a76' : '#a9a39a'); for (let i = 0; i < 9; i++) { g.globalAlpha = .35; E(170 + i * 270, QN + 60 + (i % 3) * 70, 90 + (i % 2) * 40, 12, dem ? '#b9c1dc' : '#d9e3e8', 0); } g.globalAlpha = 1; // nền xi măng ướt, vũng nước
    const BAT = [[RED, '#fff'], ['#3b7fb5', '#9fd0ea'], ['#2f8f6b', '#bfe3c6'], ['#e88b3a', '#fff3c4'], ['#8d3f8a', '#f3c8ea'], [RED, YEL]];
    const HANG = ['RAU SẠCH', 'HOA QUẢ', 'CÁ TƯƠI', 'THỊT', 'GẠO', 'HOA'];
    [-40, 380, 800, 1220, 1640, 2060].forEach((x, i) => { const w = 400, y0 = QN - 470, y1 = QN - 390, [a, b] = BAT[i];
      for (const X of [x + 16, x + w - 16]) P([[X, y1], [X, QN - 20]], { w: 9, col: '#6b5a4c' }); // cọc tre
      P([[x - 10, y0], [x + w + 10, y0], [x + w + 34, y1], [x - 34, y1]], { close: 1, fill: a, w: 8 }); g.save(); g.beginPath(); g.moveTo(x - 10, y0); g.lineTo(x + w + 10, y0); g.lineTo(x + w + 34, y1); g.lineTo(x - 34, y1); g.closePath(); g.clip(); g.fillStyle = b; for (let k = 0; k < 9; k += 2) g.fillRect(x - 34 + k * 52, y0, 52, 80); g.restore(); P([[x - 10, y0], [x + w + 10, y0], [x + w + 34, y1], [x - 34, y1]], { close: 1, w: 8 }); // bạt sọc
      for (let k = 0; k < 8; k++) P([[x - 30 + k * 60, y1], [x - 18 + k * 60, y1 + 26], [x + 2 + k * 60, y1]], { close: 1, fill: a, w: 4 }); // diềm bạt
      R(x + 40, y1 + 46, 150, 54, '#f3e6c8', 5); TT(HANG[i], x + 115, y1 + 74, HANG[i].length > 5 ? 22 : 28, { col: '#7a2a1a', mw: 136 }); // biển bìa các-tông
      R(x + 20, QN - 190, w - 40, 30, '#a0764a', 7); for (const X of [x + 50, x + w - 50]) P([[X, QN - 160], [X, QN - 10]], { w: 10, col: '#6b5a4c' }); // sạp gỗ
      for (let k = 0; k < 3; k++) { const cx = x + 90 + k * 110, cy = QN - 200; E(cx, cy + 6, 52, 14, '#c9a46a', 5); // mẹt
        if (i === 0) for (let m = 0; m < 4; m++) E(cx - 24 + m * 16, cy - 10 - (m % 2) * 8, 20, 16, ['#5f9f4a', '#7dbb59', '#3f7f3a'][m % 3], 4);
        else if (i === 1) for (let m = 0; m < 5; m++) E(cx - 26 + m * 13, cy - 10 - (m % 2) * 14, 15, 15, ['#f0a03a', YEL, RED, '#7dbb59'][(m + k) % 4], 4);
        else if (i === 2) for (let m = 0; m < 3; m++) { E(cx - 6, cy - 6 - m * 10, 42, 11, '#b9c6cf', 4); P([[cx + 34, cy - 6 - m * 10], [cx + 50, cy - 16 - m * 10], [cx + 50, cy + 4 - m * 10]], { close: 1, fill: '#b9c6cf', w: 4 }); }
        else if (i === 3) { R(cx - 36, cy - 30, 72, 30, '#e48f86', 4); R(cx - 20, cy - 48, 44, 20, '#f2c1b5', 4); }
        else if (i === 4) { E(cx, cy - 18, 44, 26, '#f6f0e0', 5); for (let m = 0; m < 6; m++) FR(cx - 22 + m * 8, cy - 26 + (m % 2) * 6, 4, 3, '#d8cfb5'); }
        else for (let m = 0; m < 5; m++) { P([[cx - 20 + m * 10, cy - 2], [cx - 26 + m * 12, cy - 54]], { w: 3, col: '#3f7f3a' }); E(cx - 26 + m * 12, cy - 58, 12, 12, ['#e2607f', YEL, '#f5a3b5', '#fff', RED][m], 3); } }
      E(x + 110, QN - 70, 62, 44, '#c9a46a', 6); P([[x + 54, QN - 82], [x + 166, QN - 82]], { w: 4 }); R(x + 220, QN - 120, 120, 100, i % 2 ? '#3b7fb5' : RED, 6); for (let k = 1; k < 4; k++) P([[x + 220 + k * 30, QN - 116], [x + 220 + k * 30, QN - 24]], { w: 3 }); // thúng, két nhựa
      if (dem) E(x + w / 2, y1 + 16, 14, 18, '#fff3c4', 4); });
    for (const [X, s] of [[150, 1], [2250, -1]]) { E(X, QN + 110, 96, 56, '#c9a46a', 7); P([[X - 90, QN + 92], [X + 90, QN + 92]], { w: 5 }); for (let m = 0; m < 4; m++) E(X - 40 + m * 26, QN + 72, 22, 18, ['#5f9f4a', '#7dbb59'][m % 2], 4); P([[X + 70 * s, QN + 60], [X + 150 * s, QN - 30]], { w: 9, col: '#8a5a34' }); } }, // thúng rau trước mặt, đòn gánh
  cong_truong(q) { const dem = q === 'dem', chieu = q === 'chieu'; troiQ(q); // công trường: khung bê tông dở dang, giàn giáo, cần cẩu, gạch cát xi măng
    const VANG = '#f5b82e', BT = dem ? '#7d8188' : '#b9b8b2';
    P([[1960, QN - 260], [1960, 120]], { w: 20 }); P([[2040, QN - 260], [2040, 120]], { w: 20 }); for (let y = 140; y < QN - 260; y += 70) { P([[1960, y], [2040, y + 70]], { w: 5 }); P([[2040, y], [1960, y + 70]], { w: 5 }); } P([[1960, QN - 260], [1960, 120]], { w: 10, col: VANG }); P([[2040, QN - 260], [2040, 120]], { w: 10, col: VANG }); // cột cẩu tháp
    R(1300, 92, 1160, 40, VANG, 8); for (let x = 1300; x < 2440; x += 60) P([[x, 92], [x + 30, 132]], { w: 4 }); R(1940, 40, 120, 52, '#e88b3a', 7); P([[1600, 132], [1600, 420]], { w: 4 }); P([[1580, 420], [1620, 420], [1600, 446]], { close: 1, fill: '#8d979b', w: 5 }); // cần ngang, cabin, móc
    R(1300, QN - 260, 1160, 260, '#3b7fb5', 8); for (let x = 1320; x < 2460; x += 46) P([[x, QN - 256], [x, QN - 4]], { w: 3, col: '#2d6496' }); R(1560, QN - 210, 640, 110, '#fff', 7); TT('CÔNG TRÌNH ĐANG THI CÔNG', 1880, QN - 176, 40, { col: RED, mw: 600 }); TT('AN TOÀN LÀ TRÊN HẾT', 1880, QN - 126, 32, { col: '#1f7a4a', mw: 600 }); // hàng rào tôn
    for (const y of [QN - 340, QN - 640, QN - 940]) { R(60, y, 1040, 44, BT, 7); for (let k = 0; k < 14; k++) P([[80 + k * 74, y], [80 + k * 74, y - 50]], { w: 3, col: '#7a4a2a' }); } // sàn bê tông, sắt chờ
    for (const X of [80, 420, 760, 1040]) R(X, QN - 940, 46, 940, BT, 7); // cột
    for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) if ((k + r) % 4 !== 0) R(130 + k * 70 + (r % 2) * 35, QN - 300 + r * 70 - 70 * 0, 66, 34, '#c0623f', 3); // tường gạch xây dở
    g.save(); g.globalAlpha = .55; FR(470, QN - 900, 300, 560, '#3f8f6b'); g.globalAlpha = 1; g.strokeStyle = '#2c6b4f'; g.lineWidth = 3; for (let x = 470; x <= 770; x += 30) { g.beginPath(); g.moveTo(x, QN - 900); g.lineTo(x, QN - 340); g.stroke(); } for (let y = QN - 900; y <= QN - 340; y += 30) { g.beginPath(); g.moveTo(470, y); g.lineTo(770, y); g.stroke(); } g.restore(); // lưới che
    for (const X of [20, 260, 500, 740, 980, 1180]) P([[X, QN + 10], [X, QN - 980]], { w: 10, col: '#5f7f99' }); for (let y = QN - 120; y > QN - 980; y -= 220) { P([[20, y], [1180, y]], { w: 9, col: '#5f7f99' }); for (let k = 0; k < 5; k++) P([[20 + k * 240, y], [260 + k * 240, y - 220]], { w: 5, col: '#5f7f99' }); R(20, y - 16, 1160, 16, '#a0764a', 4); } // giàn giáo, ván đi
    datQ(dem ? '#8a7860' : '#c8a77a'); g.strokeStyle = 'rgba(80,55,30,.25)'; g.lineWidth = 5; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo((i * 211) % WW, QN + 40 + (i * 53) % 200); g.lineTo((i * 211) % WW + 120, QN + 46 + (i * 53) % 200); g.stroke(); } // đất, vết bánh xe
    P([[1840, QN + 90], [1960, QN - 90], [2040, QN - 110], [2200, QN + 90]], { close: 1, fill: '#e2c07a', w: 7 }); // đống cát
    for (let r = 0; r < 5; r++) for (let k = 0; k < 4; k++) R(2230 + k * 46 + (r % 2) * 20, QN + 60 - r * 30, 44, 28, '#c0623f', 3); // chồng gạch
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3 - r; k++) { R(90 + k * 120 + r * 60, QN + 40 - r * 56, 116, 54, '#d9d4c6', 5); TT('XI MĂNG', 148 + k * 120 + r * 60, QN + 68 - r * 56, 18, { col: RED, mw: 100 }); } // bao xi măng
    E(560, QN + 100, 34, 34, '#2b2b33', 7); P([[470, QN + 10], [640, QN + 10], [600, QN + 70], [500, QN + 70]], { close: 1, fill: '#4f7fa0', w: 7 }); P([[470, QN + 10], [380, QN - 30]], { w: 8 }); P([[500, QN + 70], [480, QN + 110]], { w: 7 }); // xe rùa
    if (dem) { P([[1180, QN - 980], [1120, QN - 1010]], { w: 8 }); E(1110, QN - 1000, 30, 20, '#fff3c4', 5); } }, // đèn pha công trường
  tra_da(q) { const dem = q === 'dem', chieu = q === 'chieu'; troiQ(q); // quán trà đá vỉa hè: gốc bàng, tường vôi vàng, ghế nhựa, chõng tre
    R(-20, QN - 760, WW + 40, 760, dem ? '#b59c6a' : chieu ? '#f0c27a' : '#ecd08a', 8); g.globalAlpha = .18; for (let i = 0; i < 14; i++) E((i * 331) % WW, QN - 200 - (i * 97) % 500, 70 + (i % 3) * 40, 30 + (i % 2) * 20, '#7a6040', 0); g.globalAlpha = 1; // tường vôi loang
    R(-20, QN - 790, WW + 40, 40, '#d8d0c0', 7);
    R(1480, QN - 560, 520, 560, dem ? '#2f5d4d' : '#3f8f6b', 8); for (let k = 1; k < 4; k++) P([[1480 + k * 130, QN - 556], [1480 + k * 130, QN - 4]], { w: 5 }); for (const y of [QN - 420, QN - 200]) P([[1484, y], [1996, y]], { w: 5 }); // cửa sắt xanh
    R(820, QN - 640, 300, 240, dem ? '#f5cf6a' : '#8fbfd6', 7); for (let k = 1; k < 6; k++) P([[820 + k * 50, QN - 640], [820 + k * 50, QN - 400]], { w: 6 }); // cửa sổ song sắt
    R(2140, QN - 690, 220, 60, '#fff', 6); TT('SỐ 27', 2250, QN - 660, 32, { col: BLUE });
    for (const X of [2080]) { P([[X, QN + 10], [X + 6, QN - 1060]], { w: 24 }); P([[X, QN + 4], [X + 6, QN - 1054]], { w: 12, col: '#c9c2b4' }); } g.strokeStyle = INK; for (let k = 0; k < 6; k++) { g.lineWidth = k % 2 ? 3 : 5; g.beginPath(); g.moveTo(-40, QN - 980 + k * 18); g.quadraticCurveTo(1000, QN - 880 + k * 22, 2086, QN - 1000 + k * 10); g.quadraticCurveTo(2260, QN - 940, WW + 40, QN - 960 + k * 12); g.stroke(); } // cột điện, dây điện
    R(440, QN - 820, 110, 840, '#7a5a3c', 8); for (let k = 0; k < 6; k++) P([[460 + (k % 3) * 28, QN - 760 + k * 120], [470 + (k % 3) * 28, QN - 690 + k * 120]], { w: 4, col: '#5a3f28' }); // thân bàng
    for (const [x, y, r] of [[200, 120, 230], [480, 40, 260], [780, 130, 220], [330, 250, 180], [640, 260, 190], [40, 260, 170], [960, 70, 160]]) E(x, y, r, r * .62, dem ? '#2f5a3a' : '#5f9f4a', 7); for (let i = 0; i < 26; i++) E(60 + (i * 83) % 960, 40 + (i * 61) % 300, 26, 16, dem ? '#3d6e48' : '#7dbb59', 3, INK, i * .7); // tán bàng
    R(380, QN - 560, 200, 80, '#f3e6c8', 6); TT('TRÀ ĐÁ', 480, QN - 520, 40, { col: '#7a2a1a', mw: 180 }); P([[400, QN - 560], [430, QN - 610]], { w: 3 }); P([[560, QN - 560], [530, QN - 610]], { w: 3 }); // biển treo gốc cây
    R(70, QN - 190, 360, 28, '#c79a63', 7); for (const X of [96, 404]) P([[X, QN - 162], [X, QN - 10]], { w: 11, col: '#8a5a34' }); for (let k = 0; k < 6; k++) P([[80 + k * 60, QN - 190], [80 + k * 60, QN - 162]], { w: 3 }); // chõng tre
    R(96, QN - 300, 70, 110, '#e8eef0', 5); E(131, QN - 300, 35, 10, '#e8eef0', 5); R(112, QN - 330, 38, 28, '#b9c6cf', 5); // lọ kẹo lạc
    for (let m = 0; m < 8; m++) FR(106 + (m % 4) * 14, QN - 280 + (m >> 2) * 40, 10, 22, ['#f0c27a', '#e2607f', YEL, '#9fd0b8'][m % 4]);
    R(196, QN - 290, 72, 100, '#e9e4d8', 5); E(232, QN - 290, 36, 10, '#c9c2b4', 5); P([[268, QN - 270], [296, QN - 250], [268, QN - 230]], { w: 6 }); // ấm nhôm
    for (let k = 0; k < 4; k++) { const x = 296 + k * 34; P([[x, QN - 246], [x + 26, QN - 246], [x + 22, QN - 192], [x + 4, QN - 192]], { close: 1, fill: '#e0a24a', w: 4 }); FR(x + 6, QN - 238, 8, 8, 'rgba(255,255,255,.8)'); } // cốc trà đá
    R(30, QN - 150, 90, 140, '#3b7fb5', 6); E(75, QN - 150, 45, 12, '#9fd0ea', 5); P([[120, QN - 120], [140, QN - 100], [120, QN - 80]], { w: 5 }); // bình đá
    const ghe = (x, c) => { R(x - 52, QN + 40, 104, 20, c, 6); P([[x - 44, QN + 60], [x - 54, QN + 130]], { w: 9, col: c }); P([[x + 44, QN + 60], [x + 54, QN + 130]], { w: 9, col: c }); E(x, QN + 46, 18, 6, 'rgba(255,255,255,.4)', 0); }; // ghế nhựa thấp
    datQ(dem ? '#8f8a86' : '#c9c0b2', QN + 140); g.strokeStyle = 'rgba(60,50,40,.22)'; g.lineWidth = 4; g.beginPath(); for (let x = 0; x < WW + 200; x += 120) { g.moveTo(x, QN + 144); g.lineTo(x - 50, WH); } g.stroke();
    FR(0, QN, WW, 140, dem ? '#a39a8a' : '#d9cfbf'); P([[-20, QN], [WW + 20, QN]], { w: 8 }); for (let x = 0; x < WW; x += 140) P([[x, QN], [x - 20, QN + 140]], { w: 3, col: 'rgba(60,50,40,.3)' }); // vỉa hè lát gạch
    ghe(250, BLUE); ghe(1990, RED);
    xeMay(2260, QN + 150, .62, '#d8432b', -1);
    if (dem) { P([[600, QN - 700], [600, QN - 600]], { w: 3 }); E(600, QN - 586, 16, 20, '#fff3c4', 4); } }, // bóng đèn treo dưới tán cây
  pho_dai(q) { troiQ(q === 'ngay' ? '' : 'dem'); NHA(380, 380, 600, '#6a79ab'); NHA(770, 320, 780, '#5f6e9f'); NHA(1100, 380, 520, '#7383b5'); NHA(1490, 330, 720, '#5f6e9f'); NHA(1830, 420, 560, '#6a79ab'); for (const [x, y, s, c] of [[700, 560, '牛肉麵', RED], [1420, 480, '珍珠奶茶', '#2f8f6b'], [1770, 620, '便當', '#e88b3a']]) { R(x, y, 92, s.length * 88 + 22, c, 9); [...s].forEach((z, i) => TT(z, x + 46, y + 56 + i * 88, 64, { col: '#fff' })); } datQ('#8f8a86'); },
  san_khau() { FR(0, 0, WW, WH, grad(0, 0, 0, QN, '#110f17', '#221e2c')); g.fillStyle = 'rgba(255,255,255,.028)'; for (let i = 0; i < 26; i++) g.fillRect(i * 96, 0, 40, QN); FR(0, QN, WW, WH - QN, grad(0, QN, 0, WH, '#2c2735', '#141118')); P([[-10, QN], [WW + 10, QN]], { w: 5, col: '#3d3649' }); },
  bep_quan() { gach('#dfe9ea', '#c3d5d9'); datQ('#a9b4b6'); dongHo(620, 250); R(1480, 420, 540, 26, '#8d979b', 8); for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) E(1570 + i * 180, 406 - k * 20, 66, 14, '#fff', 6); P([[900, 0], [900, 120], [820, 230], [1420, 230], [1340, 120], [1340, 0]], { close: 1, fill: '#b4bec1', w: 10 }); },
};
const NHA = (x, w, h, c) => { R(x, QN - h, w, h, c, 8); for (let r = 0; r < Math.floor((h - 60) / 105); r++) for (let i = 0; i < Math.floor(w / 100); i++) FR(x + 34 + i * 96, QN - h + 44 + r * 105, 46, 56, (i * 5 + r * 3 + x) % 4 == 0 ? '#f5cf6a' : '#4c5a8c'); };
/* ---------- ánh sáng: bóng tối dồn về góc, quầng sáng quanh đèn và cửa sổ ---------- */
let ANH_SANG = 1;
const AM = '255,214,150', LANH = '185,210,255', TRANG = '255,248,228';
const DEN = { // nguồn sáng của từng nền: [x, y, kiểu]. tran đèn trần, cua cửa sổ, ban đèn bàn, pho đèn đường, bien biển hiệu, den cửa nhà sáng đèn ban đêm
  phong_khach: [[1210, 165, 'tran'], [685, 410, 'cua']], phong_ngu: [[790, 410, 'cua'], [1630, 390, 'ban']], ky_tuc_xa: [[1455, 440, 'cua'], [1620, 840, 'ban']],
  xom_tro: [0, 1, 2, 3].map(i => [785 + i * 390, 745, 'den']), van_phong: [[1210, 185, 'bien'], [1210, 60, 'tran']], benh_vien: [[710, 400, 'cua']],
  xuong_dai_loan: [0, 1, 2, 3, 4, 5].map(i => [420 + i * 320, 160, 'tran']), xuong_nhat: [0, 1, 2, 3, 4, 5].map(i => [420 + i * 320, 160, 'tran']),
  bo_song: [[745, 430, 'pho']], quan_an: [[1210, 560, 'bien'], [1210, 470, 'tran']], nha_kho: [[1210, 180, 'tran']], cua_hang: [[630, 640, 'cua'], [1140, 760, 'bien']],
  lop_hoc: [[545, 410, 'cua']], bep_quan: [[1120, 240, 'tran']], san_bay: [[1210, 520, 'cua']], nha_que: [[1730, 918, 'den']], nha_que_tet: [[1730, 918, 'den']],
  pho_dai: [[746, 700, 'bien'], [1466, 660, 'bien'], [1816, 710, 'bien']], pho_viet: [[1536, 380, 'pho'], [90, 878, 'bien'], [660, 878, 'bien'], [1500, 878, 'bien'], [2070, 878, 'bien']],
  cho: [160, 580, 1000, 1420, 1840, 2260].map(x => [x, 720, 'bien']), cong_truong: [[1110, 90, 'den']], tra_da: [[600, 504, 'den']] };
const NGOAI = ['nha_que', 'nha_que_tet', 'lang_que', 'xom_tro', 'bo_song', 'quan_an', 'pho_dai', 'pho_viet', 'cho', 'cong_truong', 'tra_da'];
const quang = (x, y, r, c, a, sy = 1) => { g.save(); g.translate(x, y); g.scale(1, sy); const G = g.createRadialGradient(0, 0, 0, 0, 0, r); G.addColorStop(0, `rgba(${c},${a})`); G.addColorStop(.45, `rgba(${c},${a * .45})`); G.addColorStop(1, `rgba(${c},0)`); g.fillStyle = G; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };
const chum = (x, y, w0, w1, y1, c, a, lech = 0) => { const G = g.createLinearGradient(0, y, 0, y1); G.addColorStop(0, `rgba(${c},${a})`); G.addColorStop(1, `rgba(${c},0)`); g.fillStyle = G; g.beginPath(); g.moveTo(x - w0, y); g.lineTo(x + w0, y); g.lineTo(x + lech + w1, y1); g.lineTo(x + lech - w1, y1); g.fill(); };
function anhSangNen(id, q) { if (id === 'may_bay') return; const dem = q === 'dem', chieu = q === 'chieu', ngoai = NGOAI.includes(id); g.save();
  g.globalCompositeOperation = 'multiply'; // trần và mép tối hơn giữa phòng, nền nhà hơi tối về phía trước
  FR(0, 0, WW, WH, grad(0, 0, 0, WH, dem ? '#5d6696' : chieu ? '#e6b9a0' : ngoai ? '#f2f2f6' : '#cfc8dc', dem ? '#9aa0c8' : '#fbf6ef', '#ffffff', dem ? '#8f95bc' : '#ddd3c8'));
  if (dem && !ngoai) FR(0, 0, WW, WH, '#b6b9d4'); if (chieu) FR(0, 0, WW, WH, '#ffe3c4');
  g.globalCompositeOperation = 'screen'; if (!dem && ngoai) { quang(1790, 190, 260, '255,246,200', .75); quang(1790, 190, 900, '255,236,180', .35); }
  for (const [x, y, k] of DEN[id] || []) {
    if (k === 'tran') { quang(x, y + 20, 250, AM, dem ? .7 : .4); chum(x, y + 40, 60, 360, QN + 40, AM, dem ? .26 : .14); quang(x, QN + 60, 520, AM, dem ? .45 : .22, .2); }
    else if (k === 'cua') { if (dem) { quang(x, y, 300, LANH, .28); quang(x + 36, y - 66, 80, '255,250,215', .95); } else { quang(x, y, 380, chieu ? AM : TRANG, .45); chum(x, y + 140, 130, 260, QN + 70, chieu ? AM : TRANG, .22, 300); quang(x + 300, QN + 70, 460, chieu ? AM : TRANG, .3, .2); } }
    else if (k === 'ban') { quang(x, y, 260, AM, dem ? .85 : .35); quang(x, y + 40, 560, AM, dem ? .28 : .1); quang(x, QN + 40, 420, AM, dem ? .4 : .15, .22); }
    else if (k === 'pho') { quang(x, y, 300, AM, .65); chum(x, y + 20, 40, 300, QN + 40, AM, .3); quang(x, QN + 60, 420, AM, .45, .22); }
    else if (k === 'bien') quang(x, y, 440, AM, dem ? .45 : .18);
    else if (k === 'den' && dem) { quang(x, y, 230, AM, .7); quang(x, QN + 60, 300, AM, .35, .22); } }
  g.restore(); }
// tối dần ra mép khung (vẽ theo khung hình, đi theo máy quay)
function toiVien(dem) { const R0 = Math.hypot(QW, QH) / 2, G = g.createRadialGradient(QM, QH * .5, R0 * .42, QM, QH * .5, R0 * 1.02); G.addColorStop(0, 'rgba(24,18,36,0)'); G.addColorStop(1, `rgba(24,18,36,${dem ? .55 : .26})`); g.fillStyle = G; g.fillRect(0, 0, QW, QH); }
const khoaQ = (id, gio) => 'q:' + id + ':' + (gio || '');
function napQ(id, gio) { const k = khoaQ(id, gio); if (KHO[k]) return; const c = document.createElement('canvas'); c.width = WW; c.height = WH; const og = g; g = c.getContext('2d'); boil = 0; sd = 0; HALO = 0; const of = FT; FT = FTQ; const q = gio || (['ky_tuc_xa', 'pho_dai', 'quan_an', 'lang_que', 'cua_hang'].includes(id) ? '' : 'ngay'); (NQ[id] || NQ.nha_que)(q); if (ANH_SANG && id !== 'san_khau') anhSangNen(NQ[id] ? id : 'nha_que', q); FT = of; g = og; KHO[k] = { c }; }

/* ---------- cảnh ẩn dụ: biến ý thành hình ---------- */
const buocQ = ph => { const L = q => { const a = 30 * Math.sin(q), b = 52 * Math.max(0, Math.cos(q)); return [a, a - b - 4]; }, s = Math.sin(ph); return { l1: L(ph), l2: L(ph + Math.PI), dy: -Math.abs(Math.cos(ph)) * 7, aF: [-28 * s, -28 * s + 22], aB: [28 * s, 28 * s + 18], lean: 6 }; };
const khuyu = h => { const a = Math.acos(cl(1 - h / 150)) * 180 / Math.PI; return { hip: h, l1: [a + 6, -a + 2], l2: [-a - 6, a - 2] }; }; // gối chùng xuống h
function daQ(x, y, w, h, s, i, ng) { const n = 11, p = []; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, r = 1 + .09 * Math.sin(k * 5.3 + i * 2.1), c = Math.cos(a), d = Math.sin(a), X = Math.sign(c) * Math.pow(Math.abs(c), .62), Y = Math.sign(d) * Math.pow(Math.abs(d), .62); p.push([X * w / 2 * r, Y * h / 2 * (Math.abs(Y) > .6 ? 1 : r)]); } g.save(); g.translate(x, y); g.rotate(ng || 0); sd = 700 + i * 60; P(p, { close: 1, fill: ['#d9d2c3', '#cbbfa8', '#e3ddd0'][i % 3], w: 10 }); for (const v of [[[-.36, -.22], [-.26, -.34], [-.12, -.3]], [[.3, .3], [.38, .14]], [[-.4, .2], [-.33, .32]]]) P(v.map(q => [q[0] * w, q[1] * h]), { w: 5, col: '#8b8272' }); const S = s.toUpperCase(); TT(S, 0, 4, coVua(S, Math.min(66, h * .5), w - 64, 800, FTT), { col: RED }); g.restore(); }
function buiQ(t0, x, y, r) { const u = (T - t0) / .7; if (u < 0 || u > 1) return; for (let i = 0; i < 12; i++) { const h = i % 2 ? 1 : -1, a = .2 + (i * .37) % .9, v = 120 + (i * 53) % 190; g.globalAlpha = 1 - u; E(x + h * (r * .4 + Math.cos(a) * v * ez(u)), y - Math.sin(a) * v * .8 * ez(u) + 130 * u * u, 13 * (1 - u * .5), 12 * (1 - u * .5), '#cbbfa8', 5); } g.globalAlpha = 1; }
function phaoGiay(t0, x, y) { const u = T - t0; if (u < 0 || u > 4) return; for (let i = 0; i < 46; i++) { const a = i * 2.4, v = 380 + (i * 61) % 520; g.save(); g.translate(x + Math.cos(a) * v * Math.min(1.1, u * 1.2), y + Math.sin(a) * v * .7 * Math.min(1, u * 1.5) + 260 * u * u); g.rotate(u * 6 + i); FR(-11, -7, 22, 14, [RED, YEL, BLUE, '#57b0a0', '#f08fa6'][i % 5]); g.restore(); } }
const MUNG = () => ({ aF: [108 + s_(14) * 8, 158 + s_(14) * 14], aB: [-108 - s_(14) * 8, -158 - s_(14) * 14] });
const dungQ = (x, y, s, o) => { g.save(); g.translate(x, y); g.scale(s, s); sd = 200; nguoiQ({ noi: 0, ph: 0, f: 1, ...o, p: { ...GOC, ...o.p } }); g.restore(); };
const doHD = B => { const n = Math.max(1, B.d.length), mayH = NG ? 128 : 176, day = QH - (NG ? 18 : 30), mieng = day - mayH, w = NG ? 900 : 690, x0 = NG ? 120 : 36, gc = B.ghichu ? 40 : 0, dau = (B.ten ? (NG ? 80 : 96) : 30) + gc, rh = Math.min(NG ? 116 : 128, (mieng - 26 - dau - 18) / n); return { n, mayH, day, mieng, w, x0, cx: x0 + w / 2, gc, dau, rh, dem: i => dau + rh * i + 18, px: NG ? 1470 : 902, ps: NG ? 1.28 : 1.22 }; };
/* ---------- máy quay cho khung giải thích ----------
   Cùng nhịp với video vẽ tay: lao vào nhanh rồi hãm êm, trôi nhẹ khi đứng, hết ý thì lùi ra toàn cảnh.
   mocQuay: danh sách mốc [giây, nhìn vào đâu, dòng nào]; camKhung: đổi thành vị trí máy quay ở giây t. */
function mocQuay(B) { if (B.quay) return B.quay; const K = [[B.t0 - 1, 'toan']], het = B.het || 1e9, su = [...B.moc.filter(x => x != null), ...B.dau.map(d => d.t), het].sort((a, b) => a - b), sau = m => su.find(x => x > m + .01) || het, hd = B.kieu === 'hoadon', them = (t, v, i) => { const c = K[K.length - 1]; if (c[1] !== v || c[2] !== i) K.push([t, v, i]); };
  if (['hoadon', 'bang', 'ds', 'sosanh', 'moc', 'cot'].includes(B.kieu)) { B.d.forEach((r, i) => { const m = B.moc[i]; if (m == null) return; const ho = sau(m) - m;
      if (hd && r.dam) { them(m - .1, 'toan'); if (ho > 2.4) them(m + 1.15, 'dong', i); } else if (hd && B.tre && B.tre.i === i) { them(m - .08, 'dong', i); them(m + B.tre.d - .1, 'mat'); } else if (hd && i === 0 && !doSo(r.b)) { if (ho > 2) them(m + 1.1, 'mat'); }
      else if (B.kieu === 'cot') { if (i === B.d.length - 1 && ho > 1.5) them(m + .35, 'dong', i); } else if (B.kieu === 'sosanh' && i === 0) them(m, 'toan'); else if (ho >= .9) { them(m - .08, 'dong', i); if (r.dam && ho > 2.2) them(m + 1.5, 'toan'); } else them(m - .08, 'toan'); });
    B.dau.forEach(d => them(d.t - .02, 'dau')); } K.sort((a, b) => a[0] - b[0]); return B.quay = K; }
function choQuay(B, v, i) { let z = 1, x = QM, y = QH / 2; if (v === 'dau') { z = 1.07; if (B.kieu === 'hoadon') y = QH; }
  if (B.kieu === 'hoadon') { const D = doHD(B); if (v === 'dong') { z = NG ? 1.5 : 1.25; x = D.cx; y = D.mieng - D.rh * .5 - 70; } else if (v === 'mat') { z = NG ? 1.36 : 1.5; x = D.px; y = NG ? 300 : 470; } }
  else if (v === 'dong') { if (B.kieu === 'cot') { z = NG ? 1.1 : 1.02; x = NG ? 880 : 540; y = QH * .48; } else { const o = B.o || { y0: 80, tieu: 120, hh: 112, gy: 420 }, yy = o.y0 + o.tieu + (i + .5) * o.hh; z = NG ? 1.18 : 1.03; x = NG ? 870 : 540; y = NG ? QH / 2 - 8 + (yy - o.gy) * 1.04 : 420 + (yy - 420) * .86; } }
  const a = QM / z, b = QH / 2 / z; return [z, cl(x, a, QW - a), cl(y, b, QH - b)]; }
function camKhung(B, t) { const K = mocQuay(B); let k = K.length - 1; while (k > 0 && K[k][0] > t) k--;
  const dung = (q, tt) => { const [m, v, i] = K[q], c = choQuay(B, v, i), troi = v === 'dau' ? 0 : .045 * ez((tt - Math.max(m, B.t0)) / 4), z = c[0] * (1 + troi), a = QM / z, b = QH / 2 / z; return [z, cl(c[1], a, QW - a), cl(c[2], b, QH - b)]; }; // trôi nhẹ khi đứng
  const [m, v] = K[k]; let c = dung(k, t); if (k) { const d = v === 'dau' ? .12 : v === 'toan' ? .6 : v === 'mat' ? .5 : .42, u = cl((t - m) / d), e = v === 'toan' || v === 'mat' ? ez(u) : 1 - Math.pow(1 - u, 3); c = mix(dung(k - 1, m), c, e); if (v === 'dau') { const q = t - m - .1; if (q > 0) { c[0] = 1 + .07 * Math.exp(-q * 1.6) ; const r = 13 * Math.exp(-q * 9); c[1] += Math.sin(q * 95) * r; c[2] += Math.cos(q * 80) * r; } } }
  const a = QM / c[0], b = QH / 2 / c[0]; return [c[0], cl(c[1], a, QW - a), cl(c[2], b, QH - b)]; }
const ADU = {
  // đá rơi xuống đè người, HẤT ĐÁ thì gồng lên hất tung
  da(B, t) { const n = B.d.length, s = NG ? 1.12 : 1.5, dat = QH * .92, x = QM, hmax = 106, cao = Math.min(150, (dat - (430 - hmax) * s - 14) / Math.max(2, n) + 6), so = B.moc.filter(m => t >= m).length, kq = B.hat && t >= B.hat + 1, gong = B.hat && t >= B.hat && !kq; let rung = 0; B.moc.forEach(m => { if (t > m && t < m + .35) rung = (1 - (t - m) / .35) * 16; }); g.save(); g.translate(Math.sin(t * 95) * rung, Math.cos(t * 83) * rung); P([[-60, dat], [QW + 60, dat]], { w: 9 });
    let h = 0; if (so) { const u = t - B.moc[so - 1], q = i => hmax * i / n; h = mix(q(so - 1), q(so), Math.min(1, u / .09)) + 26 * Math.exp(-7 * u) * Math.sin(Math.min(u, .6) * 26); } if (gong) h = mix(hmax * so / n, 20, ez((t - B.hat) / 1)) + Math.sin(t * 60) * 2.5; let nhay = 0; if (kq) { h = 0; const u = t - B.hat - 1.25; nhay = u > 0 ? -Math.max(0, Math.sin(u % .62 / .62 * Math.PI)) * 95 : 0; } h = cl(h, 0, 125);
    const giu = so && !kq, run = giu && so === n ? Math.sin(t * 55) * 3 : 0, sap = B.moc.length && t > B.moc[0] - .5 && !so, cam = kq ? 'cuoi' : gong ? 'gian' : !so ? (sap ? 'ngac' : 'cuoi') : so === n && n > 1 ? 'khoc' : so > 1 ? 'lo' : 'met';
    dungQ(x + run, dat + nhay, s, { dang: B.ai, cam, p: { ...khuyu(h), ...(giu ? { aF: [118, 172], aB: [-118, -172], look: 0, ly: 6 } : kq ? { ...MUNG(), look: 0, ...(nhay ? { l1: [34, -10], l2: [-34, 10] } : {}) } : { look: .3, ly: sap ? -12 : 0, tilt: sap ? -8 : 0 }) } });
    let y = dat + (-430 + h) * s; B.d.forEach((r, i) => { const a = B.moc[i], w = (370 + i % 3 * 35) * (NG ? 1.05 : 1), dich = y - cao / 2; y -= cao - 6; if (a == null || t < a - .38) return; let X = x + run * (1 + i * .5), Y = mix(-cao * 2, dich, t < a ? Math.pow((t - a + .38) / .38, 2) : 1), ng = (i % 3 - 1) * .05 + (giu ? Math.sin(t * 5 + i) * .012 : 0); if (kq) { const u = t - B.hat - 1, hg = i % 2 ? 1 : -1; X += hg * (900 + i * 160) * u; Y += -1150 * u + 1500 * u * u; ng += hg * u * 4; } daQ(X, Y, w, cao, r.a, i, ng); buiQ(a, x, dich + cao / 2, w); });
    if (kq) phaoGiay(B.hat + 1, x, QH * .42); g.restore(); },
  // lịch lật
  lich(B, t) { const L = B.d.map(r => r.a), n = L.length, du = Math.max(.8, (B.t1 || B.t0 + 2) - B.t0 - .4), per = Math.min(.55, du * .85 / Math.max(1, n - 1)), k = cl(Math.floor((t - B.t0 - .4) / per) + 1, 0, n - 1), xong = t > B.t0 + .4 + per * (n - 1), cx = NG ? 700 : QM, cy = NG ? 420 : 330, w = NG ? 820 : 720, h = NG ? 480 : 420, vao = back((t - B.t0) / .4);
    const to = (s, X, Y, z) => { const S = s.toUpperCase(); TT(S, X, Y, coVua(S, z, w - 110, 800, FTT), { col: RED }); }; g.save(); g.translate(cx, cy); g.scale(vao, vao); g.rotate(-.015 + (xong ? 0 : Math.sin(t * 22) * .006)); FR(-w / 2 + 20, -h / 2 + 22, w, h, INK); for (let i = 2; i >= 0; i--) R(-w / 2 + i * 7, -h / 2 + i * 8, w, h, '#fffdf6', 9); R(-w / 2, -h / 2, w, 74, RED, 9); for (let i = 0; i < 7; i++) { const X = -w / 2 + w * (i + .5) / 7; E(X, -h / 2 + 30, 13, 13, INK, 0); P([[X, -h / 2 + 28], [X, -h / 2 - 30]], { w: 13, col: '#8d979b' }); } to(L[k], 0, 50, NG ? 190 : 165); if (xong) P([[-w * .3, 148], [w * .3, 140]], { w: 9, col: YEL });
    for (let q = Math.max(1, k - 2); q <= k; q++) { const u = (t - B.t0 - .4 - per * (q - 1)) / .6; if (u < 0 || u > 1) continue; g.save(); g.globalAlpha = 1 - u * u; g.translate(w * .5 * u * (q % 2 ? 1 : -1), -h * 1.0 * u + 37); g.rotate(u * 1.1 * (q % 2 ? 1 : -1)); const z = 1 - .35 * u; g.scale(z, z * (1 - .4 * Math.sin(u * Math.PI))); R(-w / 2, -h / 2 + 37, w, h - 74, '#fffdf6', 8); to(L[q - 1], 0, 14, NG ? 190 : 165); g.restore(); } g.restore();
    dungQ(NG ? 1500 : 540, QH - 26, NG ? 1.45 : .94, { dang: B.ai, cam: xong ? (B.ket || 'nghiem') : 'ngac', f: NG ? -1 : 1, p: xong ? { look: 0, ly: -4, aF: [30, 168] } : { look: NG ? .9 : 0, ly: -13, tilt: -5 + s_(20) * 2, aF: [112, 200], aB: [-112, -200] } }); },
  // ngã rẽ, CHỌN thì đi về phía đó
  re(B, t) { const yh = QH * .5, dx = NG ? 560 : 300, nen = grad(0, 0, 0, yh, '#a9d8ea', '#e8f5f0'); FR(0, 0, QW, yh + 4, nen); mayQ(QW * .42, yh * .3, .55); g.fillStyle = '#9fd08a'; g.beginPath(); g.moveTo(0, yh); g.quadraticCurveTo(QW * .25, yh - 90, QW * .5, yh - 10); g.quadraticCurveTo(QW * .78, yh - 100, QW, yh); g.fill(); FR(0, yh, QW, QH - yh, '#b9d68f'); P([[0, yh], [QW, yh]], { w: 6 }); P([[QM - 190, QH + 20], [QM - dx - 52, yh], [QM - dx + 52, yh], [QM, QH * .76], [QM + dx - 52, yh], [QM + dx + 52, yh], [QM + 190, QH + 20]], { close: 1, fill: '#ecd9ab', w: 8 });
    const c = B.chon && t >= B.chon.t ? B.chon : null, ben = c ? (c.i ? 1 : -1) : 0; B.d.slice(0, 2).forEach((r, i) => { const m = B.moc[i]; if (m == null || t < m) return; const h = i ? 1 : -1, k = back((t - m) / .35), bo_ = c && h !== ben, w = NG ? 640 : 470, X = QM + h * (NG ? 560 : 278); g.save(); g.globalAlpha = bo_ ? 1 - .6 * ez((t - c.t) / .5) : 1; P([[QM + h * dx * (NG ? 1 : 1.28), yh + 24], [QM + h * dx * (NG ? 1 : 1.28), yh - 160]], { w: 20, col: '#8a5a34' }); g.translate(X, yh - 250); g.scale(k, k); g.rotate(h * .02 + (bo_ ? h * .12 * ez((t - c.t) / .5) : 0)); FR(-w / 2 + 14, -88, w, 190, INK); R(-w / 2, -102, w, 190, c && !bo_ ? '#e0f3e6' : '#fffdf6', 10, c && !bo_ ? GREEN : INK); const s = (r.a + (r.b ? ' ' + r.b : '')).toUpperCase(), z = NG ? 62 : 50, l = voiFont(FTT, () => goi(s, z, w - 50, 800)).slice(0, 2); l.forEach((q, e) => TT(q, 0, -7 + (e - (l.length - 1) / 2) * z * 1.25, coVua(q, z, w - 44, 800, FTT), { col: c && !bo_ ? GREEN : INK })); g.restore(); });
    const u = c ? cl((t - c.t) / 2.4) : 0, e = ez(u), s0 = NG ? 1.02 : 1.2, qua = Math.sin(t * 1.9), x = mix(QM, QM + ben * dx * .93, e), y = mix(QH - 34, yh + 112, e), s = mix(s0, s0 * .46, e); dungQ(x, y + (c && u < 1 ? buocQ(t * 9).dy * s : 0), s, { dang: B.ai, f: c ? ben : qua > 0 ? 1 : -1, cam: c ? 'cuoi' : 'lo', balo: B.ai === 'nam', p: c ? (u < 1 ? buocQ(t * 9) : MUNG()) : { look: Math.abs(qua) * .9 + .1, tilt: 4, ly: -5, aF: [34, 168], aB: [-24, 20] } }); },
  // leo bậc thang
  thang(B, t) { const n = B.d.length, s = NG ? .92 : 1.02, day = QH - 46, so = B.moc.filter(m => t >= m).length, w = (QW - 60) / (n + 1), cao = Math.min(120, (day - 440 * s - 70) / Math.max(1, n)), top = k => day - cao * k, giua = k => 30 + w * (k + .5), C = ['#7cc6a0', '#e8c56a', '#e88b3a', '#8fb7dd', '#d9a7a0', '#b9a3d0'];
    P([[-20, day], [30 + w, day], [30 + w, day]], { w: 9 }); FR(0, day, 30 + w, QH - day, SK ? '#2a2633' : '#d8bd86'); B.d.forEach((r, i) => { const k = i + 1, m = B.moc[i], mo = m != null && t >= m, a = mo ? back((t - m) / .3) : 1, X = 30 + w * k; R(X, top(k) + (mo ? (1 - a) * 20 : 0), w, QH - top(k) + 30, mo ? (SK ? '#d8d1c2' : C[i % 6]) : (SK ? '#24202d' : '#eee4cd'), 8, mo ? INK : (SK ? '#4a4458' : '#b9ad95')); const S = r.a + (r.b ? ' ' + r.b : ''), z = n > 4 ? 30 : 36, l = goi(mo ? S : '?', mo ? z : 60, w - 22, 800).slice(0, 3); l.forEach((q, e) => TX(q, X + w / 2, top(k) + 42 + e * z * 1.2, coVua(q, mo ? z : 56, w - 18), { w: 800, col: mo ? INK : (SK ? '#6d6680' : '#b9ad95') })); });
    const X = 30 + w * (n + 1) - 22, Y = top(n); P([[X, Y], [X, Y - 190]], { w: 11, col: SK ? '#d8d1c2' : INK }); const ph = s_(5) * 8; P([[X, Y - 188], [X - 92, Y - 160 + ph], [X, Y - 128]], { close: 1, fill: RED, w: 7 }); if (B.ten) { const S = B.ten.toUpperCase(), mw = QW * (NG ? .5 : .52), z = coVua(S, 54, mw - 60, 800, FTT), ww = voiFont(FTT, () => { g.font = `800 ${z}px ${FT}`; return g.measureText(S).width; }) + 60, k = back((t - B.t0) / .35); const tx = !NG && NHAN === 'huy' && CHE !== 'yt' ? 150 : 40; g.save(); g.translate(tx + ww / 2, 96); g.scale(k, k); FR(-ww / 2 + 12, -46, ww, 108, INK); R(-ww / 2, -58, ww, 108, '#fffdf6', 9); TT(S, 0, -3, z); g.restore(); }
    const lv = B.lv || [{ dang: B.ai, den: n, nhan: '' }], m = lv.length, sz = m > 1 ? s * .8 : s, cach = Math.min(w * .62, 130), nhanO = []; // nhiều người leo: ai dừng ở bậc nào thì ngồi đó, ai lên tới đỉnh thì mừng
    lv.forEach((c, j) => { const den = Math.min(n, c.den), k = Math.min(so, den), dl = j * .14; let x = giua(0), y = day, bay = 0; if (k) { const u = cl((t - B.moc[k - 1] - dl) / .55); x = mix(giua(k - 1), giua(k), ez(u)); y = mix(top(k - 1), top(k), ez(u)) - Math.sin(u * Math.PI) * 80; bay = u > 0 && u < 1; }
      const len = k === n && den === n, xong = len && !bay, met = !len && so > den && t >= B.moc[den] + .3; if (len) x -= 26 * ez((t - B.moc[n - 1] - dl) / .55); if (m > 1) x += (j - (m - 1) / 2) * cach; const nhun = xong ? -Math.max(0, Math.sin(t * 9 + j * 2)) * 30 : 0;
      if (SK) { g.save(); g.globalCompositeOperation = 'screen'; quang(x, y - 120 * sz, 330, '255,226,170', .32); g.restore(); }
      for (const h of SK ? [1, 0] : [0]) { HALO = h; if (h) HC = 'rgba(255,246,226,.9)'; dungQ(x, y + nhun, sz, { dang: c.dang, cam: xong || bay || !k ? 'cuoi' : met ? 'buon' : 'met', balo: c.dang === 'nam', p: bay ? { aF: [120, 160], aB: [-70, -110], l1: [52, -20], l2: [-30, -62], lean: 8 } : xong ? MUNG() : met ? { ...khuyu(45), look: .2, ly: 20, aF: [4, 12], aB: [-4, -12] } : { look: .7, ly: -10, aF: [18, 26] } }); } HALO = 0; HC = HC0;
      if (c.nhan) nhanO.push([c.nhan, x, y + nhun - 410 * sz]); if (xong) phaoGiay(B.moc[n - 1] + .55 + dl, x, y - 300); });
    nhanO.forEach((o, j) => { for (let q = 0; q < j; q++) { const p = nhanO[q]; if (Math.abs(p[1] - o[1]) < 190 && Math.abs(p[2] - o[2]) < 56) o[2] = p[2] - 58; } nhanDau(o[0], o[1], o[2], t - B.t0); }); }, // nhãn vẽ sau cùng, hai người đứng sát thì nhãn sau đẩy lên trên
  // hóa đơn: máy in đẩy giấy lên từng dòng, bút đỏ khoanh khoản trừ, tiền trong túi tụt dần
  hoadon(B, t) { const { n, mayH, day, mieng, w, x0, cx, gc, dau, rh, dem, px, ps } = doHD(B), so = B.moc.filter(m => t >= m).length;
    const giaTri = r => { const m = String(r.b).match(/[−–-]?\s*[\d.]+/); return m ? (/^[−–-]/.test(m[0]) ? -1 : 1) * (parseInt(m[0].replace(/\D/g, ''), 10) || 0) : null; }, gt = B.d.map(giaTri), tinhDuoc = B.d.every((r, i) => r.dam || gt[i] != null) && gt.some(v => v < 0), cham = v => String(Math.round(Math.abs(v))).replace(/\B(?=(\d{3})+$)/g, '.');
    P([[-20, day], [QW + 20, day]], { w: 8 }); FR(0, day, QW, QH - day, '#e2c893');
    const vao = ez((t - B.t0) / .4), dai = so ? mix(dem(so - 1), dem(so), ez((t - B.moc[so - 1]) / .3)) : dem(0) * vao, inn = so && t < B.moc[so - 1] + .3, lac = inn ? Math.sin(t * 90) * 1.6 : 0, top = mieng + 16 - dai;
    g.save(); g.beginPath(); g.rect(-20, -60, QW + 40, mieng + 72); g.clip(); // giấy chui ra từ khe máy
    const rang = []; for (let i = 0; i <= 24; i++) rang.push([x0 + w * i / 24, top + (i % 2 ? 0 : 13)]); FR(x0 + 14, top + 22, w, dai + 40, 'rgba(31,27,26,.22)'); P([...rang, [x0 + w, mieng + 60], [x0, mieng + 60]], { close: 1, fill: '#fffdf6', w: 7, jit: .8 });
    if (B.ten) { const s = B.ten.toUpperCase(); TT(s, cx, top + (dau - gc) * .5 + 6, coVua(s, NG ? 48 : 46, w - 70, 800, FTT)); g.save(); g.setLineDash([16, 12]); P([[x0 + 30, top + dau - 4], [x0 + w - 30, top + dau - 4]], { w: 4, jit: .5 }); g.restore(); }
    if (B.ghichu) TX(B.ghichu, cx, top + dau - 26, coVua(B.ghichu, 28, w - 60, 500), { w: 500, col: '#6d6660' });
    B.d.forEach((r, i) => { const m = B.moc[i]; if (m == null || t < m) return; const y = top + dau + rh * (i + .5), tru = doSo(r.b), L = x0 + 34, Rr = x0 + w - 40, z2 = coVua(r.b, r.dam ? 66 : 54, w * .42); g.font = `800 ${z2}px ${FT}`; const wb = g.measureText(r.b).width, hi = back((t - m - .3) / .22);
      if (r.dam) { FR(x0 + 8, y - rh / 2 + 4, w - 16, rh - 4, '#ffe9a8'); P([[L, y - rh / 2 + 2], [x0 + w - 34, y - rh / 2 + 2]], { w: 5 }); P([[L, y - rh / 2 + 11], [x0 + w - 34, y - rh / 2 + 11]], { w: 3 }); }
      const cho = w - 110 - wb, z1 = coVua(r.a, r.dam ? 52 : 42, cho, r.dam ? 800 : 700); TX(r.a, L, r.sub ? y - 18 : y, z1, { al: 'left', w: r.dam ? 800 : 700 }); if (r.sub) TX(r.sub, L, y + 26, coVua(r.sub, 30, cho, 500), { al: 'left', w: 500, col: '#6d6660' });
      if (t > m + .3) { g.save(); g.translate(Rr - wb / 2, y); g.scale(hi, hi); TX(r.b, 0, 0, z2, { w: 800, col: tru ? RED : r.dam ? INK : GREEN }); g.restore(); }
      const k = cl((t - m - .5) / .38); if (k > 0 && (tru || r.dam)) { const p = [], rx = wb / 2 + 24, ry = Math.min(rh * .43, z2 * .72); for (let q = 0; q <= 40 * k; q++) { const a = -2.3 + q / 40 * 6.9, e = 1 + q * .0022; p.push([Rr - wb / 2 + Math.cos(a) * rx * e, y + Math.sin(a) * ry * e]); } if (p.length > 1) P(p, { w: 7, col: RED, jit: 1 }); if (k < 1) { const c = p[p.length - 1]; g.save(); g.translate(c[0], c[1]); g.rotate(-.75); P([[0, 0], [24, -13], [130, -13], [130, 13], [24, 13]], { close: 1, fill: RED, w: 6 }); P([[0, 0], [24, -13], [24, 13]], { close: 1, fill: '#f3d9ae', w: 5 }); g.restore(); } } });
    g.restore();
    g.save(); g.translate(lac, 0); const mx = x0 - 18, mw = w + 36; P([[mx + 22, mieng], [mx + mw - 22, mieng], [mx + mw, mieng + 42], [mx + mw, day], [mx, day], [mx, mieng + 42]], { close: 1, fill: '#4b5f7c', w: 9 }); P([[x0 - 4, mieng + 14], [x0 + w + 4, mieng + 14]], { w: 13 }); P([[mx, mieng + 44], [mx + mw, mieng + 44]], { w: 5 }); E(mx + mw - 54, (mieng + 44 + day) / 2, 15, 15, inn ? '#8be08f' : '#d7dde6', 6); for (let i = 0; i < 4; i++) P([[mx + 40 + i * 30, mieng + 66], [mx + 40 + i * 30, day - 24]], { w: 5, col: '#33435a' }); g.restore();
    // người và tiền trong túi
    const r = so ? B.d[so - 1] : null, u = so ? t - B.moc[so - 1] : 9, dongDau = B.dau.filter(d => t >= d.t).pop(), am_ = B.d.slice(0, so).filter(q => doSo(q.b)).length, cam = dongDau ? 'khoc' : !r ? 'cuoi' : r.dam ? (am_ ? 'buon' : 'cuoi') : doSo(r.b) ? (am_ > 1 ? 'lo' : 'ngac') : 'cuoi', nhay = u < .6 ? -Math.abs(Math.sin(u * 9)) * 14 * (1 - ez(u / .6)) : 0;
    dungQ(px, day + nhay, ps, { dang: B.ai, cam, f: -1, p: { look: dongDau ? 0 : .8, ly: dongDau ? 0 : cl(6 - so * 2, -6, 6), tilt: dongDau ? 8 : 0, ...(dongDau ? { aF: [118, 208], aB: [-118, -208] } : cam === 'cuoi' ? { aF: [54, 150] } : { aF: [34, 168], aB: [-26, -8] }) } });
    if (tinhDuoc) { let a = 0, b = 0; B.d.forEach((q, i) => { if (q.dam || i >= so) return; a = b; b += gt[i]; }); const cuoi = r && r.dam, tr = B.tre && B.tre.i === so - 1 ? B.tre.d : 0, v = cuoi ? b : mix(a, b, ez((u - .35 - tr) / .5)), giam = !cuoi && so > 1 && u > .35 + tr && u < .9 + tr, k = back((t - B.t0 - .2) / .35), bw = NG ? 400 : 276, X = NG ? px : px - 38, Y = NG ? 118 : 250, s = so ? cham(v) : '0'; g.save(); g.translate(X + (giam ? Math.sin(t * 70) * 4 : 0), Y); g.scale(k, k); FR(-bw / 2 + 12, -80 + 12, bw, 160, INK); R(-bw / 2, -80, bw, 160, giam ? '#fbd9d2' : '#fff', 8); TX('Trong túi còn (Đài tệ)', 0, -42, coVua('Trong túi còn (Đài tệ)', 32, bw - 36, 700), { w: 700, col: '#6d6660' }); TT(s, 0, 20, coVua(s, NG ? 84 : 70, bw - 40, 800, FTT), { col: giam || cuoi ? RED : INK }); g.restore();
      if (r && !r.dam && doSo(r.b) && u > .3 + tr && u < 1.2 + tr) { const m = cl(Math.round(Math.abs(gt[so - 1]) / Math.max(1, gt[0] || 1) * 10), 1, 6); for (let q = 0; q < m; q++) { const z = cl((u - .3 - tr - q * .05) / .6); if (z <= 0 || z >= 1) continue; g.globalAlpha = 1 - z * z; toTien(mix(px - 70, x0 + w + 20, z), day - (NG ? 235 : 225) - Math.sin(z * Math.PI) * 60 + q * 10, .95, z * 5 + q); g.globalAlpha = 1; } } }
    if (dongDau) { g.save(); g.translate(cx - (NG ? 1545 : 390), (mieng + day) / 2 + (NG ? 2 : 8) - (NG ? 190 : 898)); veDau(dongDau, t); g.restore(); } },
};
/* ---------- khung giải thích ---------- */
const doSo = s => /^[-−–]|^(không|chưa|thiếu|mất|hết|0\b|phạt|nợ|trả thêm|tính riêng|đóng thêm)/i.test(String(s).trim()), xanhSo = s => /^\+?[\d.,]+|^(có|đủ|xong|được|đã)/i.test(String(s).trim());
const veDau = (dau, t) => {if (dau) { const u = t - dau.t, b = 1 + 1.6 * (1 - ez(u / .16)), s = dau.s.toUpperCase(), z = coVua(s, 64, 560, 800, FTT), w = voiFont(FTT, () => { g.font = `800 ${z}px ${FT}`; return g.measureText(s).width; }) / 2 + 36; g.save(); g.translate(NG ? 1545 : 390, NG ? 190 : 898); g.rotate(-.05); g.scale(b, b); g.globalAlpha = cl(u / .1); g.fillStyle = 'rgba(255,253,246,.95)'; g.fillRect(-w, -62, w * 2, 124); P([[-w, -62], [w, -62], [w, 62], [-w, 62]], { close: 1, w: 11, col: RED }); TT(s, 0, 3, z, { col: RED }); g.globalAlpha = 1; g.restore(); } };
function veKhung(B, t) { if (ADU[B.kieu]) { T = t; ADU[B.kieu](B, t); if (B.kieu !== 'hoadon') veDau(B.dau.filter(d => t >= d.t).pop(), t); return; } // vẽ trong khung 1080 x 1010
  const n = B.d.length, hien = B.moc.filter(m => t >= m).length, moi = B.moc.reduce((a, m, i) => t >= m && t < m + 1.3 ? i : a, -1), k = back((t - B.t0) / .4) * (NG ? 1.04 : 1), dau = B.dau.filter(d => t >= d.t).pop(), gc = B.ghichu ? 46 : 14;
  const tieu = B.ten ? 120 : 26, cao = B.kieu === 'cot' ? 660 : Math.min(716, tieu + gc + Math.max(2, n) * (B.kieu === 'sosanh' ? 118 : 112) + 8), y0 = Math.max(48, (770 - cao) / 2), hh = (cao - tieu - gc) / Math.max(n, B.kieu === 'cot' ? 1 : 2), X0 = 52, RW = 960;
  const gy = NG ? y0 + cao / 2 : 420; B.o = { y0, tieu, hh, gy }; g.save(); g.translate(NG ? 650 : 480, NG ? QH / 2 - 8 : 420); g.scale(k * (NG ? 1 : .86), k * (NG ? 1 : .86)); g.rotate(-.008); /* bản dọc: thu lại, chừa cột nút bên phải của TikTok */ g.translate(-540, -gy); FR(X0 + 22, y0 + 22, RW + 2, cao + 2, INK); R(X0, y0, RW, cao, '#fffdf6', 9);
  if (B.ten) { const s = B.ten.toUpperCase(), z = coVua(s, 52, 850, 800, FTT); TT(s, 532, y0 + 62, z); P([[94, y0 + 110], [970, y0 + 110]], { w: 5 }); }
  const Y = y0 + tieu, danh = (i, y, h) => { if (i === moi) { g.globalAlpha = .55 * (1 - ez((t - B.moc[i] - .9) / .4)); const w = (RW - 40) * ez((t - B.moc[i]) / .22); FR(X0 + 20, y + 5, w, h - 10, '#ffe08a'); g.globalAlpha = 1; } };
  if (B.kieu === 'cot') { const so = B.d.map(r => parseFloat(String(r.b).replace(/\.(?=\d{3})/g, '').replace(',', '.').replace(/[^\d.]/g, '')) || 0), mx = Math.max(...so, 1), w = Math.min(210, 820 / n * .62), day = y0 + cao - gc - 92, dai = day - Y - 78; P([[110, day], [954, day]], { w: 8 });
    B.d.forEach((r, i) => { if (t < B.moc[i]) return; const u = back((t - B.moc[i]) / .7), x = 532 + (i - (n - 1) / 2) * (840 / n), h = Math.max(10, dai * so[i] / mx * u); R(x - w / 2, day - h, w, h, r.dam ? RED : ['#7cc6a0', '#e88b3a', BLUE, '#8d5a86', YEL][i % 5], 8); const z = coVua(r.b, 54, 840 / n - 16); TX(r.b, x, day - h - 40, z, { w: 800, col: doSo(r.b) || r.dam ? RED : INK }); const l = goi(r.a, 36, 840 / n - 20, 700); l.slice(0, 2).forEach((s, q) => TX(s, x, day + 32 + q * 40, 36)); });
  } else if (B.kieu === 'sosanh') { const gi = 532; B.d.forEach((r, i) => { const y = Y + i * hh, a = ez((t - B.moc[i]) / .2); if (a <= 0) return; g.globalAlpha = a; if (i === 0) { R(84, y + 8, 436, hh - 18, '#fbd9d2', 6); R(544, y + 8, 436, hh - 18, '#d5eedd', 6); TT(r.a.toUpperCase(), 302, y + hh / 2, coVua(r.a.toUpperCase(), 44, 400, 800, FTT), { col: RED }); TT(r.b.toUpperCase(), 762, y + hh / 2, coVua(r.b.toUpperCase(), 44, 400, 800, FTT), { col: GREEN }); } else { danh(i, y, hh); g.globalAlpha = a; for (const [s, x] of [[r.a, 302], [r.b, 762]]) { if (x > gi && t < B.moc[i] + .45) continue; const l = goi(s, 41, 400, 700).slice(0, 2); l.forEach((q, z) => TX(q, x, y + hh / 2 + (z - (l.length - 1) / 2) * 46, 41, { w: x > gi ? 800 : 600 })); } P([[94, y + hh], [970, y + hh]], { w: 2, col: '#cfc6b4', jit: 1 }); } g.globalAlpha = 1; }); P([[gi, Y + 8], [gi, y0 + cao - gc]], { w: 5 });
  } else if (B.kieu === 'moc') { P([[150, Y + hh / 2], [150, Y + hh * (Math.max(1, hien) - .5)]], { w: 9 }); B.d.forEach((r, i) => { const y = Y + (i + .5) * hh, a = ez((t - B.moc[i]) / .2); if (a <= 0) return; danh(i, y - hh / 2, hh); g.globalAlpha = a; const z = back((t - B.moc[i]) / .3); E(150, y, 24 * z, 24 * z, r.dam ? RED : YEL, 8); const s1 = coVua(r.a, 44, 250); TX(r.a, 200, y, s1, { al: 'left', w: 800 }); const l = goi(r.b || '', 42, 480, 600).slice(0, 2); l.forEach((s, q) => TX(s, 478, y + (q - (l.length - 1) / 2) * 48, 42, { al: 'left', w: 600, col: doSo(r.b) ? RED : INK })); g.globalAlpha = 1; });
  } else B.d.forEach((r, i) => { const y = Y + (i + .5) * hh, a = ez((t - B.moc[i]) / .2); if (a <= 0) return; danh(i, y - hh / 2, hh); g.globalAlpha = a; let x = 98; const z = back((t - B.moc[i] - .16) / .28), sau = t > B.moc[i] + .16;
    if (B.kieu === 'ds') { const xau = /^[✗xX✕]\s/.test(r.a) || r.xau, tot = /^[✓✔v]\s/.test(r.a); const chu = r.a.replace(/^[✗✕✓✔xXv]\s+/, ''); if (sau) { g.save(); g.translate(138, y); g.scale(z, z); if (xau) { P([[-22, -22], [22, 22]], { w: 12, col: RED }); P([[22, -22], [-22, 22]], { w: 12, col: RED }); } else if (tot) P([[-24, 2], [-6, 22], [28, -24]], { w: 12, col: GREEN }); else { E(0, 0, 34, 34, YEL, 7); TX('' + (i + 1), 0, 2, 40, { w: 800 }); } g.restore(); } x = 196; const l = goi(chu, 45, r.b ? 480 : 760, 700).slice(0, 2); l.forEach((s, q) => TX(s, x, y + (q - (l.length - 1) / 2) * 50, 45, { al: 'left' })); }
    else { if (r.dam) P([[94, y - hh / 2 + 2], [970, y - hh / 2 + 2]], { w: 5 }); g.font = `800 52px ${FT}`; const wb = g.measureText(r.b || '').width, s1 = coVua(r.a, r.dam ? 54 : 45, 850 - Math.min(wb, 440), r.dam ? 800 : 700); TX(r.a, x, r.sub ? y - 18 : y, s1, { al: 'left', w: r.dam ? 800 : 700 }); if (r.sub) TX(r.sub, x, y + 28, coVua(r.sub, 33, 520, 500), { al: 'left', w: 500, col: '#6d6660' }); }
    if (r.b && sau) { const s2 = coVua(r.b, r.dam ? 68 : 52, 440); g.save(); g.translate(968, y); g.scale(z, z); TX(r.b, 0, 0, s2, { al: 'right', w: 800, col: doSo(r.b) ? RED : xanhSo(r.b) || r.dam ? GREEN : INK }); g.restore(); } g.globalAlpha = 1; });
  if (B.ghichu) TX(B.ghichu, 94, y0 + cao - 30, coVua(B.ghichu, 28, 670, 500), { al: 'left', w: 500, col: '#6d6660' }); g.restore();
  veDau(dau, t);
  // người ló đầu, nét mặt đổi theo con số
  const r = hien ? B.d[hien - 1] : null, coDo = B.d.slice(0, hien).some(q => doSo(q.b)), cam = dau ? 'lo' : !r ? 'cuoi' : r.dam ? (coDo ? 'buon' : 'cuoi') : doSo(r.b) || r.xau || /^[✗xX]\s/.test(r.a) ? (hien > 2 ? 'lo' : 'buon') : 'cuoi', kq = back((t - B.t0 - .3) / .4), nhay = moi >= 0 ? -Math.abs(Math.sin((t - B.moc[moi]) * 9)) * 12 * (1 - ez((t - B.moc[moi]) / .6)) : 0;
  const choLen = DANG[B.ai] && DANG[B.ai].cho ? (NG ? -330 : -200) : 0; // chó thấp hơn người, nhấc lên cho ló đầu
  g.save(); g.translate(NG ? 1545 : 862, (NG ? 1700 - 540 * kq + nhay : 1480 - 290 * kq + nhay) + choLen * kq); g.scale(NG ? 1.7 : 1.08, NG ? 1.7 : 1.08); sd = 300; nguoiQ({ dang: B.ai, f: -1, p: { ...GOC, look: .35, ly: r && !dau ? -5 : 0, tilt: dau ? 7 : 0, aF: dau ? [112, 206] : cam == 'cuoi' ? [50, 165] : [30, 170], aB: dau ? [-112, -206] : [-30, -10] }, cam, noi: 0, ph: .2 }); g.restore();
}

/* ---------- mảng miếng ---------- */
function villaQ(t, n, x, day, s) { const gap = .34, cols = ['#7cc6a0', '#8fd0ae']; g.save(); g.translate(x, day); g.scale(s, s); let y = 0; for (let i = 0; i < n; i++) { if (t < i * gap) break; const k = back((t - i * gap) / .3), h = 96 * k, w = 300 - i * 8; R(-w / 2, y - h, w, h, cols[i % 2], 7); if (k > .8) for (const q of [-90, 0, 90]) { if (i == 0 && q == 0) R(-24, y - 74, 48, 74, '#8a5a34', 5); else R(q - 22, y - 72, 44, 44, '#fff3b8', 5); } P([[-w / 2 - 14, y - 8], [w / 2 + 14, y - 8]], { w: 8 }); y -= h; } if (t > (n - 1) * gap + .2) P([[-160, y], [0, y - 80 * back((t - (n - 1) * gap - .2) / .3)], [160, y]], { close: 1, fill: RED, w: 8 }); g.restore(); }
function nghiQ(k, t, X, Y) { const a = back((t - k.t0) / .35) * (1 - ez((t - k.t1 + .15) / .15)); if (a <= 0) return; const le = NG ? 295 : 250, cx = X < QM ? Math.min(X + le, QW - 280) : Math.max(X - le, 280), cy = NG ? 165 : 172, R0 = 158; for (const [q, z] of [[.1, 9], [.28, 14], [.46, 20]]) E((X + (X < QM ? 34 : -34)) + (cx - X) * q, Y - 12 + (cy - Y) * q, z * a, z * a, '#fff', 6); cloud(cx, cy, R0, a); if (a < .6) return; const u = t - k.t0 - .3, b = bo(k.s), so = +(k.s.match(/\d+/) || [0])[0];
  if (/nha lau|biet thu|xay nha|can nha|nha \d|tang/.test(b)) { const n = Math.min(7, so || 4); villaQ(u, n, cx, cy + 108, Math.min(.6, 2.35 / (n + 1))); }
  else { const v = k.v; if (v && k.s.split(/\s+/).length <= 4) { g.save(); g.translate(cx, cy + 4); const z = .34 * back(u / .3); g.scale(z, z); VE_VAT[v](); g.restore(); } else { const l = goi(k.s, 46, 280, 800).slice(0, 3); l.forEach((s, i) => TX(s, cx, cy + (i - (l.length - 1) / 2) * 56, 46, { w: 800 })); } } }
function cloud(x, y, r, k) { g.save(); g.translate(x, y); g.scale(k, k); const p = [[-.9, .1, .5], [-.5, -.45, .55], [.1, -.6, .6], [.65, -.35, .55], [.95, .15, .48], [.5, .5, .55], [-.1, .6, .6], [-.6, .48, .5]]; for (const q of [1, 0]) { g.fillStyle = q ? INK : '#fff'; for (const [a, b, c] of p) { g.beginPath(); g.arc(a * r, b * r, c * r + (q ? 7 : 0), 0, 7); g.fill(); } } g.fillRect(-r * .8, -r * .5, r * 1.6, r); g.restore(); }
function phuKienQ(tl, S, t, vt) { tl.pk.filter(k => k.ci === S.ci && t >= k.t0 && t < k.t1).forEach(k => { const u = t - k.t0, ra = 1 - ez((t - k.t1 + .18) / .18);
  if (k.loai === 'nghi') { const v = vt(k.ai); nghiQ(k, t, v[0], v[1]); }
  if (k.loai === 'so') { const a = back(u / .3) * ra, do_ = doSo(k.s), z = coVua(k.s, 78, 800), w = (g.font = `800 ${z}px ${FT}`, g.measureText(k.s).width) / 2 + 44; g.save(); g.translate(QM, (NG ? 150 : 260) - 14 * ez(u)); g.scale(a, a); R(-w, -72, w * 2, 144, do_ ? '#fde3dd' : '#e6f6ec', 9); TX(k.s, 0, 4, z, { w: 800, col: do_ ? RED : GREEN }); g.restore(); }
  if (k.loai === 'dem') { const q = Math.floor(u / .9), n = k.n - q, v = u % .9; if (n > 0) { const z = 1.5 - .5 * ez(v / .22); g.save(); g.translate(QW - 190, NG ? 160 : 190); g.scale(z, z); E(0, 0, 92, 92, YEL, 10); TX('' + n, 0, 6, 120, { w: 800 }); g.restore(); } }
  if (k.loai === 'the') { const a = back(u / .3) * ra; g.fillStyle = `rgba(20,16,16,${.58 * cl(a)})`; g.fillRect(0, 0, QW, QH); const d = k.d.slice(1), cao = 130 + d.reduce((z, s) => z + (s.length > 24 ? 84 : 104), 0) + 30; g.save(); g.translate(QM, NG ? 405 : 480); g.scale(a, a); g.rotate(.012); FR(-430, -cao / 2 + 20, 900, cao, INK); R(-450, -cao / 2, 900, cao, '#fffdf6', 10); FR(-445, -cao / 2 + 5, 890, 112, RED); const s0 = k.d[0].toUpperCase(); TT(s0, 0, -cao / 2 + 62, coVua(s0, 58, 820, 800, FTT), { col: '#fff' }); let y = -cao / 2 + 130; d.forEach((s, i) => { const h = s.length > 24 ? 84 : 104, b = back((u - .25 - i * .3) / .25); y += h; if (b <= 0) return; g.save(); g.translate(0, y - h / 2 + 8); g.scale(b, b); TX(s, 0, 0, coVua(s, s.length > 24 ? 46 : 64, 820), { w: 800, col: i === 0 || i === d.length - 1 ? RED : INK }); g.restore(); }); g.restore(); } }); }
function bongQ(b, t, X, Yd, f) { const k = back((t - b.t0) / .28) * (1 - ez((t - b.t1 + .15) / .15)); if (k <= 0) return; const m = b.s.match(/^(.*?)\s*\(([^)]+)\)\s*$/), chu = m ? m[1] : b.s, sub = m && m[2], to = chu === chu.toUpperCase() && /\p{L}/u.test(chu), size = to ? 58 : chu.length > 70 ? 38 : 42, dong = goi(chu, size, NG ? 640 : 500, to ? 800 : 700); let w = 0; g.font = `${to ? 800 : 700} ${size}px ${FT}`; dong.forEach(l => w = Math.max(w, g.measureText(l).width)); if (sub) { g.font = `500 30px ${FT}`; w = Math.max(w, g.measureText(sub).width); } w += 72; const h = dong.length * size * 1.28 + (sub ? 44 : 0) + 44; let y = Math.max(24, Yd - h - 46), x = cl(X - w * (f > 0 ? .42 : .58), 24, QW - 24 - w); const ty = Math.max(y + h + 22, Math.min(Yd - 6, y + h + 40)), tx = cl(X, x + 58, x + w - 58);
  g.save(); g.translate(tx, ty); g.scale(k, k); if (to) g.rotate(Math.sin(t * 40) * .012 * (t - b.t0 < .7 ? 1 : 0)); g.translate(-tx, -ty); g.beginPath(); g.roundRect(x, y, w, h, 28); g.fillStyle = to ? '#fff3c9' : b.dt ? '#f1e2f0' : '#fff'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(tx - 22, y + h - 5); g.lineTo(tx, ty); g.lineTo(tx + 22, y + h - 5); g.fillStyle = to ? '#fff3c9' : b.dt ? '#f1e2f0' : '#fff'; g.fill(); g.beginPath(); g.moveTo(tx - 22, y + h); g.lineTo(tx, ty); g.lineTo(tx + 22, y + h); g.lineJoin = 'round'; g.stroke(); dong.forEach((l, i) => TX(l, x + w / 2, y + 24 + size * .64 + i * size * 1.28, size, { w: to ? 800 : 700 })); if (sub) TX(sub, x + w / 2, y + h - 38, 30, { w: 500, col: '#6d6660' }); g.restore(); }
function ketQ(S, t, tl) { const u = t - S.t0; FR(0, 0, QW, QH, YEL); g.fillStyle = 'rgba(255,255,255,.17)'; for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7 + u * .08; g.beginPath(); const ky = NG ? 430 : 640; g.moveTo(QM, ky); g.lineTo(QM + Math.cos(a) * 1400, ky + Math.sin(a) * 1400); g.lineTo(QM + Math.cos(a + .2) * 1400, ky + Math.sin(a + .2) * 1400); g.fill(); } const L = S.ket.filter(s => !/\?$/.test(s)), H_ = S.ket.find(s => /\?$/.test(s)), a = back(u / .35); g.save(); g.translate(QM, NG ? 270 : 150); g.scale(a, a); L.slice(0, 2).forEach((s, i) => TT(s, 0, (i - (Math.min(2, L.length) - 1) / 2) * 94, coVua(s, 72, 960, 800, FTT), { col: i ? '#b32a16' : INK })); g.restore();
  const v = Object.keys(tl.kb.vai), c1 = tl.kb.chinh, c2 = v.find(x => ['me', 'bo'].includes(tl.kb.vai[x].dang)) || v.find(x => x !== c1); for (const [ten, x, f, s] of NG ? [[c1, 250, 1, 1.35], [c2, 1680, -1, 1.27]] : [[c1, c2 ? 380 : 540, 1, 1.15], [c2, 700, -1, 1.08]]) if (ten) { g.save(); g.translate(x, NG ? 775 : 965); g.scale(s, s); nguoiQ({ dang: tl.kb.vai[ten].dang, f, p: { ...GOC, ...(f > 0 ? { aF: [126, 160 + s_(9) * 18] } : {}) }, cam: 'cuoi', noi: 0, ph: f, balo: f > 0 }); g.restore(); }
  if (H_ && t > S.hoi) { const b = back((t - S.hoi) / .35), z = coVua(H_, 46, 820), w = (g.font = `800 ${z}px ${FT}`, g.measureText(H_).width) / 2 + 44; g.save(); g.translate(QM, NG ? 470 : 372); g.scale(b, b); R(-w, -54, w * 2, 108, '#fff', 9); TX(H_, 0, 3, z, { w: 800 }); g.restore(); }
  if (!['cu', 'tren'].includes(NHAN)) ketThuongHieu(S, t, tl); }

/* ---------- dựng khung hình ---------- */
function quayQ(S, cs, t, x0, w, z0) { const u = cl((t - S.t0) / Math.max(1.2, S.t1 - S.t0)), a = cs.A.find(q => q.ten === S.dich) || cs.A[0], st = tinh(a, t, 0), d = dauO(st.p, st.f), be = DANG[a.dang].be || 1; let z, cx, cy; if (S.co === 'can') { z = 1.22 + .08 * ez(u); cx = a.x + a.f * 60; cy = QG + d[1] * QS * be + .1 * QH / z; } else if (S.co === 'chot') { const q = Math.max(0, T - S.t0), k = 1 - Math.exp(-q * 14), r = Math.exp(-q * 5); z = (NG ? 1.25 : 1.3) + .3 * k; cx = a.x + a.f * 30 + Math.sin(q * 61) * 16 * r; cy = QG + d[1] * QS * be + .04 * QH / z + Math.sin(q * 47 + 1) * 12 * r; } else if (S.co === 'trung') { z = (NG ? .9 : .92) + .05 * ez(u); cx = (a.x + QX) / 2; cy = QG + d[1] * QS * be + .13 * QH / z; } else { z = (NG ? .83 : .76) + .045 * ez(u); cx = QX; cy = NG ? 1262 - QH / 2 / z : 675 + 40 * ez(u); } if (!NG) z *= ZQ; const hh = QH / 2 / z, theo = a.dc && a.dc.length ? a.dc.filter(q => t >= q.t0).pop() : null, xa = theo ? xaDi({ ten: theo.ai, dc: a.dc }, t) : 0; return { z, cx: cl(cx, QM / z, WW - QM / z) + xa, cy: cl(cy, hh, WH - hh) }; }
const NEN_TOI = '#15121b';
function nhanDau(s, x, y, u) { const k = back(u / .35); if (k <= 0) return; const z = s.length > 12 ? 34 : 40; g.save(); g.translate(x, y); g.scale(k, k); if (SK) TX(s, 0, 0, z, { w: 900, col: '#fff', vien: 13, vm: '#0d0b12' }); else { g.font = `900 ${z}px ${FT}`; const w = g.measureText(s).width / 2 + 24; R(-w, -z * .78, w * 2, z * 1.56, '#fffdf6', 6); TX(s, 0, 2, z, { w: 900 }); } g.restore(); } // nhãn chữ trên đầu người
function canhQ(tl, S, cs, nen, A, cam, t, bien, ox) { const K = KHO[khoaQ(nen, cs.gio)]; g.save(); g.translate(ox, QH / 2); g.scale(cam.z, cam.z); g.translate(-cam.cx, -cam.cy); if (K) for (let q = Math.floor((cam.cx - 1300) / WW); q <= Math.floor((cam.cx + 1300) / WW); q++) if (q === 0 || A.some(a => a.dc && a.dc.length)) g.drawImage(K.c, q * WW, 0); if (nen === 'may_bay') { MAYBAY(t, cs.t0); g.restore(); return; }
  const san = nen === 'san_khau'; if (san) { g.save(); g.globalCompositeOperation = 'screen'; A.forEach(a => { const st = tinh(a, t, 0); if (st.an) return; chum(st.x, -60, 80, 300, QG + 20, '255,232,185', .2); quang(st.x, QG + 8, 360, '255,226,170', .6, .22); }); g.restore(); } // đèn rọi từ trên xuống từng người
  const nn = tl.noi.find(q => t >= q.t && t < q.t + q.d); A.forEach((a, q) => { const no = nn && nn.ai === a.ten ? cl(bien(t)) : 0, st = tinh(a, t, no); if (st.an) return; if (st.p.dx && A.length > 1) st.x += (A.reduce((z, b) => z + b.x, 0) / A.length - a.x) * .62 * st.p.dx; const s = QS * (DANG[a.dang].be || 1); if (ANH_SANG) { const n = cl(1 + st.p.dy / 120); E(st.x, QG + 4, 96 * s * n, 15 * s * n, `rgba(30,22,44,${.26 * n})`, 0); } for (const h of san ? [1, 0] : [0]) { HALO = h; if (h) HC = 'rgba(255,246,226,.9)'; g.save(); g.translate(st.x, QG + st.p.dy * s); g.scale(s, s); sd = q * 500; nguoiQ({ dang: a.dang, f: st.f, p: st.p, cam: st.cam, noi: no, ph: q * .7 + .2, balo: a.dang === 'nam' && ['san_bay', 'pho_dai', 'lop_hoc', 'cua_hang', 'lang_que', 'van_phong'].includes(nen) && !st.p.keo }); g.restore(); } HALO = 0; HC = HC0; if (!st.p.cho) doSan(st.p, st.x, QG, s, st.f); }); g.restore();
  if (cs.mua) { g.strokeStyle = 'rgba(90,130,190,.55)'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < (NG ? 130 : 80); i++) { const y = (i * 197 + t * (1400 + i % 5 * 200)) % (QH + 100) - 50, x = (i * 331) % (QW + 120); g.moveTo(x, y); g.lineTo(x - 8, y + 48); } g.stroke(); } }
function chotQ(S, t, v) { // chớp sáng và các vệt tập trung quanh mặt người vừa nói câu chốt
  const q = t - S.t0; if (q < .1) { g.globalAlpha = .6 * (1 - q / .1); FR(0, 0, QW, QH, '#fff'); g.globalAlpha = 1; } const al = cl(1 - (q - .45) / .3) * .45; if (!v || al <= 0) return;
  const cx = v[0], cy = v[1] + 120, R = Math.hypot(QW, QH); g.save(); g.globalAlpha = al; g.fillStyle = INK; for (let k = 0; k < 30; k++) { const an = k / 30 * 6.283 + (hash('c' + k) % 100) / 300, r1 = (NG ? 470 : 340) + hash('r' + k) % 150, w = .011 + (hash('w' + k) % 10) / 1200; g.beginPath(); g.moveTo(cx + Math.cos(an - w) * R, cy + Math.sin(an - w) * R); g.lineTo(cx + Math.cos(an) * r1, cy + Math.sin(an) * r1); g.lineTo(cx + Math.cos(an + w) * R, cy + Math.sin(an + w) * R); g.fill(); } g.restore(); }
// bản ngang: người đứng thoáng hơn cho kín khung, trừ cảnh ôm nhau hoặc đưa đồ
const nguoiNg = cs => cs.An || (cs.An = (k => cs.A.map(a => ({ ...a, x: QX + (a.x - QX) * k })))(cs.A.some(a => a.ev.some(e => ['om', 'duatien', 'nhan'].includes(e.hanh))) ? 1 : 1.4));
function drawQ(ctx, tl, t, env, ngang) {
  datKhung(ngang); g = ctx; T = t; boil = Math.floor(t * 7); sd = 0; HALO = 0; FT = FTQ; SK = !!tl.kb.sk; const bien = env || (x => { const n = tl.noi.find(q => x >= q.t && x < q.t + q.d); return n ? Math.abs(Math.sin(x * 13) + .4 * Math.sin(x * 23)) * .6 : 0; });
  g.setTransform(1, 0, 0, 1, 0, 0); FR(0, 0, QW, QF, SK ? NEN_TOI : PAPER); const ten = tl.kb.ten, ph_ = ten.split(/,\s+/), dt = ph_.length === 2 ? [ph_[0] + ',', ph_[1]] : ten.length > 20 ? (x => [x.slice(0, Math.ceil(x.length / 2)).join(' '), x.slice(Math.ceil(x.length / 2)).join(' ')])(ten.split(' ')) : [ten]; if (NG) { const co = voiFont(FTT, () => { let z = 46; for (; z > 26; z -= 2) { g.font = `800 ${z}px ${FT}`; if (g.measureText(dt.join(' ')).width < 1180) break; } return z; }); let x = 44; dt.forEach((s, i) => { TT(s, x, 48, co, { al: 'left', col: i ? (SK ? YEL : RED) : (SK ? '#f7efdc' : INK) }); g.font = `800 ${co}px ${FTT}`; x += g.measureText(s + ' ').width; }); } else { const cs_ = Math.min(...dt.map(s => coVua(s, dt.length > 1 ? 72 : 86, 980, 800, FTT))); dt.forEach((s, i) => TT(s, 540, dt.length > 1 ? 168 + i * 84 : 214, Math.min(cs_, 66), { col: i ? (SK ? YEL : RED) : (SK ? '#f7efdc' : INK) })); }
  let i = tl.shots.length - 1; while (i > 0 && tl.shots[i].t0 > t) i--; const S = tl.shots[i], cs = NG ? { ...tl.canh[S.ci], A: nguoiNg(tl.canh[S.ci]) } : tl.canh[S.ci]; g.save(); g.beginPath(); g.rect(0, QY, QW, QH); g.clip(); g.translate(0, QY);
  if (S.co === 'chu') { FR(0, 0, QW, QH, '#1d1a24'); const k = ez((t - S.t0) / .4), l = voiFont(FTT, () => goi(S.chu, 88, QW - 200, 800)); g.globalAlpha = k; l.forEach((s, q) => TT(s, QM, QH / 2 + (q - (l.length - 1) / 2) * 112, 88, { col: '#f7efdc' })); if (S.phan) TX('PHẦN ' + S.phan, QM, QH / 2 - (l.length - 1) * 56 - 140, 44, { w: 800, col: YEL }); P([[QM - 90 * k, QH / 2 + l.length * 58 + 40], [QM + 90 * k, QH / 2 + l.length * 58 + 40]], { w: 9, col: YEL }); g.globalAlpha = 1; }
  else if (S.co === 'ket') { if (!NG && QH > 1010) { FR(0, 0, QW, QH, YEL); g.save(); g.translate(0, QH - 1010); ketQ(S, t, tl); g.restore(); } else ketQ(S, t, tl); }
  else if (S.co === 'khung') { const c = camKhung(S.khung, t); g.save(); g.translate(QM, QH / 2); g.scale(c[0], c[0]); g.translate(-c[1], -c[2]); if (SK) FR(-WW, -WH, WW * 3, WH * 3, '#1b1823'); else soc('#f3dfb4', 'rgba(216,67,43,.07)'); veKhung(S.khung, t); g.restore(); }
  else if (S.co === 'vat') { if (SK) FR(0, 0, QW, QH, '#1b1823'); else soc('#f3dfb4', 'rgba(216,67,43,.07)'); const u = cl((t - S.t0) / (S.t1 - S.t0)), k = back((t - S.t0) / .3) * (.98 + .1 * u); g.save(); g.translate(QM, QH * .5 + Math.sin(t * 1.5) * 6); g.scale(k * (NG ? .88 : 1), k * (NG ? .88 : 1)); g.rotate(-.02 + u * .03); (VE_VAT[S.vat] || VE_VAT.tien)(); g.restore(); }
  else { const vtri = {}; const dat = (a, cam, ox, tt = t) => { const st = tinh(a, tt, 0), d = dauO(st.p, st.f), s = QS * (DANG[a.dang].be || 1); vtri[a.ten] = [(st.x + d[0] * s - cam.cx) * cam.z + ox, (QG + (d[1] - 98) * s - cam.cy) * cam.z + QH / 2, a.f, cam.z]; };
    const focus = S.hai && cs.doi && S.hai.zoom >= 0 && cs.A[S.hai.zoom];
    if (focus) {
      const z = (NG ? .84 : 1.14) + .09*ez(cl((t-S.t0)/1.2));
      const cam = {z,cx:focus.x,cy:NG ? 760 : 745};
      canhQ(tl,S,cs,S.hai.zoom ? cs.doi : cs.nen,[focus],cam,t,bien,QM);
      dat(focus,cam,QM);
    } else if (cs.doi) { const u = cl((t - cs.t0) / Math.max(2, cs.t1 - cs.t0)), x1 = NG ? 1010 : 590, x2 = NG ? 910 : 490, hai = [[cs.nen, cs.A.slice(0, 1), [[0, 0], [x1, 0], [x2, QH], [0, QH]], NG ? 480 : 275], [cs.doi, cs.A.slice(1), [[x1, 0], [QW, 0], [QW, QH], [x2, QH]], NG ? 1440 : 810]]; hai.forEach(([nen, A, v, ox]) => { const z = (.84 + .05 * ez(u)) * (NG ? (S.hai ? .78 : 1) : ZQ), cam = { z, cy: S.hai ? (NG ? 1180-210/z : 790) : NG ? 1262 - QH / 2 / z : 690, cx: A.length ? A.reduce((q, a) => q + a.x, 0) / A.length : QX }; g.save(); g.beginPath(); v.forEach((p, q) => q ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.clip(); canhQ(tl, S, cs, nen, A, cam, t, bien, ox); g.restore(); A.forEach(a => dat(a, cam, ox)); }); P([[x1, -10], [x2, QH + 10]], { w: 13 }); }
    else { const tt = S.co === 'chot' ? S.t0 : t, cam = quayQ(S, cs, tt); canhQ(tl, S, cs, cs.nen, cs.A, cam, tt, bien, QM); cs.A.forEach(a => dat(a, cam, QM, tt)); if (S.co === 'chot') chotQ(S, t, vtri[S.dich]); }
    if (ANH_SANG && cs.nen !== 'may_bay') toiVien(cs.gio === 'dem');
    if (S.hai) veHai(S,t);
    if (cs.nhan) cs.A.forEach(a => { const v = vtri[a.ten], s = nhanCua(cs.nhan, a.ten); if (v && s && !tinh(a, t, 0).an) nhanDau(s, v[0], v[1] - 44 * (v[3] || 1), t - cs.t0); }); // nhãn chữ trên đầu
    tl.bong.filter(b => b.ci === S.ci && t >= b.t0 && t < b.t1).forEach(b => { const v = vtri[b.ai]; if (v) bongQ(b, t, v[0], v[1] - (nhanCua(cs.nhan, b.ai) ? 58 * (v[3] || 1) : 0), v[2]); }); phuKienQ(tl, S, t, ai => vtri[ai] || [QM, 420]); }
  for (const c of tl.canh.slice(1)) { if (c.cat) continue; const u = (t - c.t0 + .22) / .44; if (u > 0 && u < 1) { g.fillStyle = YEL; const m = NG ? 2250 : 1400, x = -(m + 100) + u * (QW + m + 520); g.beginPath(); g.moveTo(x - 100, 0); g.lineTo(x + m, 0); g.lineTo(x + m - 150, QH); g.lineTo(x - 250, QH); g.fill(); } }
  g.restore(); sd = 9000; P([[-10, QY], [QW + 10, QY]], { w: 8 }); P([[-10, QY + QH], [QW + 10, QY + QH]], { w: 8 });
  const ph = tl.phu.find(p => t >= p.t0 && t < p.t1); if (ph) { if (NG) phuDe(ph, t, QM, 994, 56, 1640, { cao: 70, trang: SK }); else phuDe(ph, t, QM, QY + QH + 64, 64, 740, { mot: 1, trang: SK }); } else if (S.co === 'ket') { TX(tl.kb.con ? 'Theo dõi để xem phần tiếp theo' : 'Theo dõi để nghe chuyện sau', QM, NG ? 998 : QY + QH + 76, 52, { w: 800, col: SK ? '#f7efdc' : INK }); }
  if (!NG && NHAN !== 'cu') nhanKenh(tl, S); else { if (CH) TT(CH, NG ? 1876 : 540, NG ? 34 : 1690, NG ? 28 : 36, { col: '#4b4542', al: NG ? 'right' : 'center' }); if (GC) TX(GC === GC0 && tl.kb.that ? 'Dựa trên chuyện thật, tên nhân vật đã thay đổi' : GC, NG ? 1876 : 540, NG ? 68 : 1738, NG ? 22 : 26, { al: NG ? 'right' : 'center', w: 500, col: '#857c73' }); }
  if (t > tl.T - .4) { g.globalAlpha = ez((t - tl.T + .4) / .4); FR(0, QY, QW, QH, SK ? NEN_TOI : PAPER); g.globalAlpha = 1; }
}

function anhBac(cx, cy, r) { // hình đại diện người kể: người que đeo balo trên nền vàng tròn
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = YEL; g.fill(); g.clip(); const s = r / 100, o = sd; sd = 4242;
  g.translate(cx - 6 * s, cy + 335 * s); g.scale(s, s); nguoiQ({ dang: 'nam', f: 1, p: { ...GOC, look: .2 }, cam: 'cuoi', noi: 0, ph: .2, balo: 1 }); sd = o; g.restore();
  g.beginPath(); g.arc(cx, cy, r, 0, 7); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); }
function anhCho(cx, cy, r) { // hình đại diện kênh YouTube: chó Vàng nằm trên nền vàng tròn
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = '#7fc4e8'; g.fill(); g.clip(); const s = r / 92, o = sd; sd = 4343;
  g.translate(cx - 96 * s, cy + 92 * s); g.scale(s, s); choQ({ dang: 'cho_vang', f: 1, p: { ...GOC, ghe: 1, cho: 1, look: .2 }, cam: 'cuoi', noi: 0, ph: .2 }); sd = o; g.restore();
  g.beginPath(); g.arc(cx, cy, r, 0, 7); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); }
function anhDoi(cx, cy, r) { // hình đại diện kênh Chuyện Đời: người que trước dãy phố lúc chiều
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.clip(); FR(cx - r, cy - r, 2 * r, 2 * r, grad(cx, cy - r, cx, cy + r, '#f39a6b', '#fde3b8')); const s = r / 100, o = sd; sd = 4444;
  for (let k = 0; k < 6; k++) { const x = cx - r + k * 36 * s, h = (70 + (k * 37) % 50) * s; FR(x, cy + 40 * s - h, 32 * s, h + 80 * s, ['#c4765a', '#b8664f', '#d08a64'][k % 3]); FR(x + 10 * s, cy + 52 * s - h, 12 * s, 14 * s, '#ffe3a0'); }
  g.translate(cx - 6 * s, cy + 372 * s); g.scale(1.08 * s, 1.08 * s); nguoiQ({ dang: 'nam', f: 1, p: { ...GOC, look: .2 }, cam: 'cuoi', noi: 0, ph: .2 }); sd = o; g.restore();
  g.beginPath(); g.arc(cx, cy, r, 0, 7); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); }
const coChoKB = tl => !!(tl && Object.values(tl.kb.vai || {}).some(v => DANG[v.dang] && DANG[v.dang].cho));
const anhKenh = (cx, cy, r, tl) => CHE !== 'yt' ? anhBac(cx, cy, r) : coChoKB(tl) ? anhCho(cx, cy, r) : anhDoi(cx, cy, r);
function tenKenh(tl) { if (CHE !== 'yt') return ['Bùi Văn Bắc', 'Chuyện du học']; const t = (CH || '').split(/\s*[·|]\s*/); return [t[0] || '', t.slice(1).join(' · ') || (t[0] ? (coChoKB(tl) ? 'Ở cái làng này' : 'Kể chuyện đời thường') : '')]; }
const NUT_KET = () => CHE === 'yt' ? ['Thích', 'Đăng ký', 'Lưu', 'Chia sẻ'] : ['Tim', 'Theo dõi', 'Lưu', 'Chia sẻ'];
function nhanKenh(tl, S) { const gc = GC ? (GC === GC0 && tl.kb.that ? 'Dựa trên chuyện thật, tên nhân vật đã thay đổi' : GC) : '';
  if (NHAN === 'tren') { if (CH) TT(CH, 540, 46, 34, { col: '#4b4542' }); if (gc) TX(gc, 540, 88, 24, { w: 500, col: '#857c73' }); return; }
  if (NHAN === 'huy' && S.co !== 'ket' && !S.hai && CHE !== 'yt') { const y = QY + 78, ten = 'Bắc · Chuyện du học', mo = 1 - cl((T - 3) / .4); // sau 3 giây chỉ còn hình tròn
    if (mo > 0) { const w = voiFont(FTT, () => { g.font = `800 38px ${FTT}`; return g.measureText(ten).width; }) + 150; g.save(); g.globalAlpha = mo; R(34, y - 42, w, 84, '#fffdf6', 7); const of = FT; FT = FTT; TX(ten, 34 + 92 + (w - 92) / 2, y + 2, 38, { w: 800 }); FT = of; g.restore(); }
    anhBac(76, y, 58); }
  if (NHAN === 'goc') anhBac(90, QY + QH + 64, 60);
  if (gc) TX(gc, 540, QY + QH + 116, 22, { w: 500, col: '#857c73' }); }

function bieuTuong(i) { // tim, theo dõi, lưu, chia sẻ
  if (i === 0) { const p = []; for (let k = 0; k < 44; k++) { const a = k / 44 * Math.PI * 2; p.push([16 * Math.pow(Math.sin(a), 3) * 3.9, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 3.9 - 4]); } P(p, { close: 1, fill: RED, w: 7 }); }
  else if (i === 1) { E(0, 0, 58, 58, RED, 7); P([[-28, 0], [28, 0]], { w: 13, col: '#fff' }); P([[0, -28], [0, 28]], { w: 13, col: '#fff' }); }
  else if (i === 2) P([[-38, -58], [38, -58], [38, 60], [0, 30], [-38, 60]], { close: 1, fill: YEL, w: 7 });
  else P([[-56, 30], [-56, 4], [4, 4], [4, -34], [60, 14], [4, 62], [4, 30]].map(q => [q[0], q[1] - 12]), { close: 1, fill: '#5aa9e6', w: 7 }); }
function ketThuongHieu(S, t, tl) { // màn kết: huy hiệu người kể + mời tim, theo dõi, lưu, chia sẻ
  const t0 = S.moi != null ? Math.max(S.moi, S.hoi + .6) : (S.hoi != null ? S.hoi : S.t0 + .8) + 1.4, u = t - t0; if (u < 0) return; const vao = ez(cl(u / .45)), y0 = 720 + (1 - vao) * 540, of = FT, o = sd; sd = 5151;
  if (NG) { // bản ngang (YouTube): một thẻ dài ở giữa, dưới câu hỏi, không che hai người hai bên
    g.save(); g.translate(QM, 690 + (1 - vao) * 420); R(-550, -115, 1100, 230, '#fffdf6', 8);
    { const [a, b] = tenKenh(tl); anhKenh(-466, 0, 72, tl); FT = FTT; if (a) TX(a, -378, b ? -26 : 0, 46, { w: 800, al: 'left', mw: 330 }); if (b) TX(b, -378, 32, 34, { w: 700, al: 'left', col: RED, mw: 330 }); FT = of; }
    NUT_KET().forEach((nh, i) => { const k = back((u - .35 - i * .16) / .35); if (k <= 0) return; const x = 50 + i * 140, nhip = i === 0 ? 1 + .07 * Math.max(0, Math.sin((u - .9) * 7)) : 1; g.save(); g.translate(x, -22); g.scale(k * nhip * .78, k * nhip * .78); bieuTuong(i); g.restore(); g.save(); g.globalAlpha = cl(k); TX(nh, x, 80, 30, { w: 800 }); g.restore(); });
    if (tl.kb.con) { const k = back((u - .2) / .35); if (k > 0) { g.save(); g.translate(400, -142); g.rotate(-.06); g.scale(k, k); FT = FTT; const w = (g.font = `800 42px ${FTT}`, g.measureText('Còn nữa…').width) + 56; R(-w / 2, -36, w, 72, RED, 7); TX('Còn nữa…', 0, 3, 42, { w: 800, col: '#fff' }); FT = of; g.restore(); } }
    g.restore(); sd = o; return; }
  g.save(); g.translate(QM - 40, y0); R(-410, -252, 820, 500, '#fffdf6', 8); // lệch trái để tránh cột nút TikTok
  { const [a, b] = tenKenh(tl); anhKenh(-296, -136, 84, tl); FT = FTT; if (a) TX(a, -190, b ? -170 : -140, 52, { w: 800, al: 'left', mw: 560 }); if (b) TX(b, -190, -108, 38, { w: 700, al: 'left', col: RED, mw: 560 }); FT = of; }
  NUT_KET().forEach((nh, i) => { const k = back((u - .35 - i * .16) / .35); if (k <= 0) return; const x = -300 + i * 200, nhip = i === 0 ? 1 + .07 * Math.max(0, Math.sin((u - .9) * 7)) : 1; g.save(); g.translate(x, 66); g.scale(k * nhip, k * nhip); bieuTuong(i); g.restore(); g.save(); g.globalAlpha = cl(k); TX(nh, x, 176, 34, { w: 800 }); g.restore(); });
  if (tl.kb.con) { const k = back((u - .2) / .35); if (k > 0) { g.save(); g.translate(250, -252); g.rotate(-.1); g.scale(k, k); FT = FTT; const w = (g.font = `800 46px ${FTT}`, g.measureText('Còn nữa…').width) + 60; R(-w / 2, -40, w, 80, RED, 7); TX('Còn nữa…', 0, 3, 46, { w: 800, col: '#fff' }); FT = of; g.restore(); } }
  g.restore(); sd = o; }

/* ================= ẢNH BÌA ================= */
const DIEM = { khoc: 9, ngac: 8, gian: 7, lo: 6, buon: 5, met: 4, cuoi: 3, am: 3, nghiem: 2, thuong: 0 };
function dsBia(tl) { // những khoảnh khắc hợp làm bìa, mạnh nhất đứng trước
  const r = [], co = new Set(); tl.canh.forEach(c => { if (c.nen === 'may_bay') return; c.A.forEach(a => a.ev.forEach((e, i) => { const k = [c.nen, a.ten, e.cam, e.hanh].join(); if (i === 0 && a.ev.length > 1 || co.has(k) || a.ra != null && e.t >= a.ra) return; co.add(k); const v = (tl.shots.find(s => s.ci === c.i && s.vat) || {}).vat; r.push({ c, a, t: Math.max(c.t0, e.t) + .9, cam: e.cam, vat: v, d: (DIEM[e.cam] || 0) + (a.ten === tl.kb.chinh ? 1.5 : 0) + (c.A.length > 1 ? .6 : 0) + (['duatien', 'demtien', 'om', 'goidien', 'motu', 'omdau', 'guc'].includes(e.hanh) ? 1.2 : 0) - (e.hanh === 'om' ? 2 : 0) }); })); });
  r.sort((x, y) => y.d - x.d); const ra = []; let cho = r; while (cho.length) { const thay = new Set(), du = []; for (const z of cho) { if (thay.has(z.c.nen)) du.push(z); else { thay.add(z.c.nen); ra.push(z); } } cho = du; } return ra; }
function chuBia(kb) { const b = (kb.dang && kb.dang.bia || '').split('|').map(x => x.trim()).filter(Boolean); if (b.length > 1) return b.slice(0, 2); const p2 = (b[0] || kb.ten).split(/,\s+/); if (p2.length === 2) return p2; const t = (b[0] || kb.ten).split(/\s+/), n = t.length < 3 ? t.length : Math.ceil(t.length / 2); return [t.slice(0, n).join(' '), t.slice(n).join(' ')]; }
function bia(ctx, tl, o = {}) {
  const ng = !!o.ngang, w = ng ? 1920 : 1080, h = ng ? 1080 : 1920, ds = dsBia(tl), c = ds[(o.k || 0) % Math.max(1, ds.length)] || { c: tl.canh[0], a: tl.canh[0].A[0], t: tl.canh[0].t0 + 1, cam: 'thuong' }; const que = tl.kb.kieu !== 'tranh', N = que ? { amb: '' } : NEN[c.c.nen], K = KHO[que ? khoaQ(c.c.nen, c.c.gio) : c.c.nen], veN = que ? nguoiQ : nguoi; FT = FTT;
  g = ctx; T = c.t; boil = 3; sd = 0; HALO = 0; g.setTransform(1, 0, 0, 1, 0, 0); FR(0, 0, w, h, '#1d1a24');
  const z = ng ? (que ? 1.15 : 1.02) : 1.46, sw = w / z, sh = h / z, sx = cl(c.a.x - sw * (ng ? .7 : .5), 0, WW - sw), sy = cl((WH - sh) * .7, 0, WH - sh); if (K) g.drawImage(K.c, sx, sy, sw, Math.min(sh, WH), 0, 0, w, h);
  if (c.c.gio === 'dem' && N.amb === 'que') { g.globalCompositeOperation = 'multiply'; FR(0, 0, w, h, '#5a68a8'); g.globalCompositeOperation = 'source-over'; }
  const hx = ng ? w * .75 : w * (c.c.A.length > 1 ? (c.a.f > 0 ? .4 : .6) : .5), hy = ng ? h * .46 : h * (que ? (['non', 'mu'].includes(DANG[c.a.dang].toc) ? .7 : .665) : .605), S = ng ? 3 : que ? 2.9 : 3.1;
  const tia_ = g.createRadialGradient(hx, hy, 60, hx, hy, ng ? 820 : 900); tia_.addColorStop(0, 'rgba(255,214,110,.85)'); tia_.addColorStop(.45, 'rgba(255,170,70,.30)'); tia_.addColorStop(1, 'rgba(20,8,30,.62)'); g.fillStyle = tia_; g.fillRect(0, 0, w, h);
  g.save(); g.translate(hx, hy); g.fillStyle = 'rgba(255,238,190,.17)'; for (let i = 0; i < 14; i++) { g.rotate(Math.PI / 7); g.beginPath(); g.moveTo(0, 0); g.lineTo(1700, -120); g.lineTo(1700, 120); g.fill(); } g.restore();
  const ve = (a, X, Y, s, mo) => { const st = tinh(a, c.t, 0), be = DANG[a.dang].be || 1, d = dauO(st.p, st.f); for (const q of [1, 0]) { HALO = q; HC = '#fffdf6'; g.save(); g.translate(X - d[0] * s * be, Y - d[1] * s * be); g.scale(s * be, s * be); sd = 40; const pp = { ...st.p, tu: null, keo: 0, ban: 0, bon: 0, ghe: 0 }; if (pp.look > -0.3) pp.look *= .55; pp.ly = Math.min(pp.ly, 6); veN({ dang: a.dang, f: st.f, p: pp, cam: st.cam, noi: 0, ph: .37, balo: que && a.dang === 'nam' }); g.restore(); } HALO = 0; HC = HC0; };
  const kia = ng ? null : c.c.A.find(a => a !== c.a); if (kia) ve(kia, ng ? w * .5 : hx + (c.a.f > 0 ? 1 : -1) * 500, hy + (ng ? 120 : 100), S * .74); ve(c.a, hx, hy, S);
  if (c.vat && VE_VAT[c.vat] && !kia) { g.save(); g.translate(ng ? w * .535 : w * (c.a.f > 0 ? .8 : .2), ng ? h * .8 : h * .775); const q = ng ? .55 : .62; g.scale(q, q); g.rotate(c.a.f > 0 ? .1 : -.1); T = 2.2; VE_VAT[c.vat](); g.restore(); }
  const day_ = grad(0, h * (ng ? .72 : .84), 0, h, 'rgba(20,8,24,0)', 'rgba(20,8,24,.78)'); FR(0, h * (ng ? .72 : .84), w, h, day_); if (!ng) FR(0, 0, w, 760, grad(0, 0, 0, 760, 'rgba(20,8,24,.72)', 'rgba(20,8,24,0)')); else FR(0, 0, w * .62, h, grad(0, 0, w * .62, 0, 'rgba(20,8,24,.66)', 'rgba(20,8,24,0)'));
  // chữ: dòng trắng viền đen + dòng trong khung vàng
  const [a1, a2] = [o.d1, o.d2].some(x => x != null) ? [o.d1 || '', o.d2 || ''] : chuBia(tl.kb), mw = ng ? 1010 : 940, vua = (t, to) => { let z2 = to, l; for (let q = to; q >= to * .72; q -= 4) { g.font = `800 ${q}px ${FT}`; if (g.measureText(t).width <= mw) return [q, [t]]; } for (; z2 > 54; z2 -= 4) { l = goi(t, z2, mw, 800); g.font = `800 ${z2}px ${FT}`; if (l.length <= 2 && l.every(q => g.measureText(q).width <= mw)) break; } return [z2, l]; };
  const t1 = a1.toUpperCase(), t2 = a2.toUpperCase(), [s1, l1] = t1 ? vua(t1, ng ? 150 : 170) : [0, []], [s2, l2] = t2 ? vua(t2, ng ? 140 : 165) : [0, []], cao = l1.length * s1 * 1.12 + (l2.length ? l2.length * s2 * 1.14 + 96 : 0); let y = ng ? (h - cao) / 2 - 20 : Math.max(250, 600 - cao); const xt = ng ? 84 + mw / 2 : w / 2; g.save(); g.translate(xt, y + cao / 2); g.rotate(-.028); g.translate(-xt, -(y + cao / 2));
  l1.forEach(q => { TX(q, xt, y + s1 * .58, s1, { w: 800, col: '#fff', vien: s1 * .2, vm: '#17131a' }); y += s1 * 1.12; }); if (l2.length) { y += 24; g.font = `800 ${s2}px ${FT}`; const bw = Math.max(...l2.map(q => g.measureText(q).width)) + 72, bh = l2.length * s2 * 1.14 + 36; FR(xt - bw / 2 + 12, y + 14, bw, bh, '#17131a'); g.fillStyle = YEL; g.fillRect(xt - bw / 2, y, bw, bh); g.lineWidth = 9; g.strokeStyle = '#17131a'; g.strokeRect(xt - bw / 2, y, bw, bh); l2.forEach((q, i) => TX(q, xt, y + 18 + s2 * (.6 + i * 1.14), s2, { w: 800, col: '#b3200f' })); } g.restore();
  if (CH) { const z2 = ng ? 42 : 46; if (!ng) { g.font = `800 ${z2}px ${FT}`; const bw = g.measureText(CH).width + 70; g.fillStyle = 'rgba(23,19,26,.82)'; g.beginPath(); g.roundRect(w / 2 - bw / 2, h - 312, bw, 84, 42); g.fill(); } TX(CH, ng ? xt : w / 2, ng ? h - 62 : h - 270, z2, { w: 800, col: '#fff', vien: 10, vm: '#17131a' }); } return { n: ds.length, w, h }; }

/* ================= BÀI ĐĂNG (khi AI chưa viết kèm) ================= */
function baiDang(kb, kenh, chuong) { // chuong: [{t, so, ten}] lấy từ video đã dựng, để ghi mốc chương cho YouTube
  const D = kb.dang || {}, ke = kb.canh.flatMap(c => c.y).filter(y => y.loi), tat = ke.map(y => y.loi).join(' '), x = tat.toLowerCase() + ' ' + kb.canh.map(c => NEN[c.nen].ten).join(' ').toLowerCase(), nha = /(^|\s)(mẹ|bố)(\s|,|\.|$)/.test(x);
  const cau = y => y.loai === 'noi' || y.doc ? `${y.ai || y.doc}: “${y.loi}”` : y.loi, mo = ke.slice(0, 3).map(cau), hay = ke.filter(y => y.loai === 'noi').map(cau), giua = hay[Math.floor(hay.length * .6)] || '', that = kb.that ? 'Dựa trên chuyện thật, tên nhân vật đã thay đổi.' : 'Nhân vật và câu chuyện được hư cấu từ những tình huống đời thường.';
  const hoi = /con ổn|vẫn ổn|đừng lo/.test(x) ? 'Bạn đã bao giờ nói “con ổn” với bố mẹ, trong khi không hề ổn chưa?' : /nợ|vay|chi phí|khoản/.test(x) ? 'Ngày bạn đi du học, gia đình đã phải xoay tiền thế nào?' : /xin việc|rửa bát|làm thêm|xưởng/.test(x) ? 'Công việc làm thêm đầu tiên của bạn là gì?' : nha ? 'Câu nào của bố mẹ bạn nhớ mãi đến giờ?' : 'Bạn đã từng trải qua chuyện giống vậy chưa?';
  const coCho = Object.values(kb.vai || {}).some(v => DANG[v.dang] && DANG[v.dang].cho), yt_ = CHE === 'yt', the = yt_ ? (coCho ? ['#ocailangnay', '#chuyenlang', '#chuyendoi'] : ['#chuyendoi', '#chuyencuocsong']) : ['#chuyenduhoc', '#duhocsinh']; if (/đài loan|sang đài|đài bắc/.test(x)) the.push(yt_ ? '#dailoan' : '#duhocdailoan'); if (/nhật/.test(x)) the.push(yt_ ? '#nhatban' : '#duhocnhatban'); if (/hàn quốc|sang hàn/.test(x)) the.push(yt_ ? '#hanquoc' : '#duhochanquoc'); if (nha) the.push('#giadinh'); if (/làm thêm|xin việc|rửa bát/.test(x)) the.push('#lamthem'); the.push('#nguoique'); const ten = kb.ten;
  const hoiYt = CHE === 'yt' ? (/nước ngoài|đài loan|nhật|hàn|xuất khẩu|đi làm xa/.test(x) ? 'Làng bạn có ai đi nước ngoài không, giờ họ thế nào?' : 'Làng bạn có chuyện nào giống vậy không?') : hoi;
  const fb = `${ten.toUpperCase()}\n\n${mo.join('\n\n')}\n\n…\n\n${giua && !mo.includes(giua) ? giua + '\n\n' : ''}Phần còn lại, mời bạn xem trong video.\n\n${hoiYt} Kể cho mình nghe dưới bình luận nhé.\n\n${that}\n${kenh || ''}\n\n${the.join(' ')}`.replace(/\n{3,}/g, '\n\n');
  const gio = x => { x = Math.floor(x); const h = Math.floor(x / 3600), m = Math.floor(x / 60) % 60, z = String(x % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${z}` : `${m}:${z}`; };
  const ch = (chuong || []).filter(c => c && c.ten), moc = ch.length >= 2 ? `CHƯƠNG:\n${ch[0].t > 9 ? '0:00 Mở đầu\n' : ''}${ch.map((c, i) => `${gio(i === 0 && c.t <= 9 ? 0 : c.t)} Phần ${c.so}: ${c.ten}`).join('\n')}\n\n` : '';
  const tt = `${ten}. ${hoiYt} ${[...the].slice(0, 5).join(' ')}`, td = CHE === 'yt' ? ten : `${ten} | Chuyện du học`, yt = CHE === 'yt'
    ? `TIÊU ĐỀ: ${td}\n\n${mo.slice(0, 2).join(' ')}\n\n${hoiYt}\n\n${coCho ? 'Hai con chó đầu ngõ kể chuyện làng. ' : ''}Đăng ký kênh để nghe chuyện tiếp theo.\n\n${moc}${that}\n\n${the.join(' ')}`
    : `TIÊU ĐỀ: ${td}\n\n${mo.slice(0, 2).join(' ')}\n\n${hoi}\n\nMỗi tập là một câu chuyện đời du học, kể bằng người que. Đăng ký kênh để nghe chuyện tiếp theo.\n\n${that}\n\n${the.join(' ')} #shorts`;
  return { fb: D.fb || fb, tt: D.tt || tt, yt: D.yt ? (moc && !/\b0:00\b/.test(D.yt) ? D.yt.replace(/\n*(#\S+(?:\s+#\S+)*)\s*$/, m => '\n\n' + moc.trim() + m) : D.yt) : yt, ghim: D.ghim || hoiYt, tuAI: !!(D.fb || D.tt || D.yt) }; }

const tuDien = () => ({ canh: Object.values(NEN).map(n => n.ten), cam: CAM.map(c => c[0].split('|')[0]), hanh: HANH.map(c => c[0].split('|')[0]), vat: VAT.map(c => c[0].split('|')[0]) });
window.KC = { veHinh, tuDien, bia, dsBia, chuBia, baiDang, parse, build, load, draw, loiCua, NEN, DANG, VE_VAT, HD, uoc, W, H, dat: o => { if (o.che != null) { CHE = o.che === 'yt' ? 'yt' : 'duhoc'; SKC = o.che === 'sankhau' ? 1 : 0; if (CHE === 'yt' && o.kenh == null && /Bùi Văn Bắc/.test(CH)) CH = 'Chuyện Đời'; } if (o.nhan != null) NHAN = o.nhan; if (o.kenh != null) CH = o.kenh; if (o.ghichu != null) GC = o.ghichu; }, KHO };
})();
