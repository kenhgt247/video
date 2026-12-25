// MÁY ĐỌC KỊCH BẢN: chữ -> cảnh, góc quay, cử chỉ, phụ đề. Dùng nhan_vat.js + kho.js. Khung ngang và dọc dùng chung.
const C = document.getElementById('c'), G = C.getContext('2d', { alpha: false }), BW = 2420, BH = 1351, SAN = 1195, CO = 1.3; let W = 1080, H = 1920, NG = 0;
const CHU = (s, w = 900) => `${w} ${s}px T`;
const vien = (g, s, x, y, co_, f, w = 14, v = DEN, cn = 'center') => { g.font = CHU(co_); g.textAlign = cn; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = v; g.strokeText(s, x, y); g.fillStyle = f; g.fillText(s, x, y); };
const bo = s => s.normalize('NFC').toLowerCase().trim();
const NOI = { // tên gọi trong kịch bản -> hình nền
  phong_tong_tai: ['phòng tổng tài', 'phòng làm việc', 'văn phòng'], biet_thu_trong: ['biệt thự', 'phòng khách biệt thự'], cong_biet_thu_mua: ['cổng biệt thự', 'đêm mưa'], phong_hop: ['phòng họp', 'công ty'],
  le_duong: ['lễ đường', 'đám cưới'], sanh_tiec: ['sảnh tiệc', 'tiệc'], phong_co_dau: ['phòng cô dâu', 'phòng trang điểm'], cua_khach_san: ['khách sạn', 'cửa khách sạn'],
  phong_benh_vip: ['phòng bệnh', 'bệnh viện'], quan_ca_phe: ['quán cà phê', 'cà phê'], ham_xe: ['hầm xe', 'hầm để xe'], nha_kho_hoang: ['nhà kho hoang', 'nhà kho'],
  dao_quan: ['đạo quán', 'trên núi'], hieu_thuoc_nam: ['hiệu thuốc'], dai_dien: ['đại điện', 'hoàng cung'], ngu_hoa_vien: ['ngự hoa viên'], khue_phong: ['khuê phòng', 'phòng cổ trang'], pho_co: ['phố cổ'], san_hoang_cung: ['sân hoàng cung', 'cổng hoàng cung'], nha_lao_co: ['nhà lao', 'ngục'],
  'cu/nha_que': ['nhà quê'], 'cu/lang_que': ['làng quê', 'cổng làng'], 'cu/cho': ['chợ'], 'cu/cong_truong': ['công trường'], 'cu/xom_tro': ['xóm trọ'], 'cu/pho_viet': ['phố', 'đường phố'], 'cu/san_thuong': ['sân thượng'], 'cu/ruong_lua': ['ruộng lúa'], 'cu/ngan_hang': ['ngân hàng'], 'cu/bep_nha': ['bếp'] };
const TOI = { cong_biet_thu_mua: .3, cua_khach_san: .16, ham_xe: .2, nha_kho_hoang: .24, nha_lao_co: .22, 'cu/san_thuong': .28 };
const TIENG = { cong_biet_thu_mua: 'mua', cua_khach_san: 'pho', 'cu/pho_viet': 'pho', pho_co: 'que', ngu_hoa_vien: 'que', dao_quan: 'que', 'cu/nha_que': 'que', 'cu/lang_que': 'que', 'cu/ruong_lua': 'que', 'cu/cho': 'pho', 'cu/san_thuong': 'dem' };
const MAT = [['soc', ['sốc', 'hoảng', 'giật mình', 'sợ', 'kinh ngạc']], ['gian', ['giận', 'tức', 'quát', 'gằn', 'độc ác']], ['khoc', ['khóc', 'đau', 'nức nở']], ['vua', ['vênh', 'nhếch', 'khinh', 'kiêu', 'mỉa', 'đắc ý']], ['cuoi', ['cười', 'vui']], ['lanh', ['lạnh', 'nghiêm']], ['ngo', ['ngơ', 'khó hiểu', 'ngạc nhiên']], ['thuong', ['ái ngại', 'lo', 'buồn', 'thương']], ['yeu', ['yêu', 'xao xuyến', 'dịu dàng']], ['n', ['bình thường']]];
const S_ = Math.sin;
const CU = { // cử chỉ: hàm theo giờ t, trả về dáng tay, thân
  'chỉ tay': t => ({ tayP: [tron(.3, 1.5, mem(t / .22)) + S_(t * 7) * .05, .08], nghieng: .05 }), 'che miệng': t => ({ tayP: [.75, 2.15], dau: -.04 }), 'nhìn tay': t => ({ tayP: [.75, 1.55], tayT: [.75, 1.55], dau: .07 }), 'đưa tay': t => ({ tayP: [tron(.3, 1.15, mem(t / .3)), .35] }), 'đút túi': t => ({ tayP: [.45, -1.2], tayT: [.45, -1.2] }), 'khoanh tay': t => ({ tayP: [.5, -1.8], tayT: [.5, -1.8], tayTruoc: 1 }), 'chống nạnh': t => ({ tayP: [1, -1.75], tayT: [1, -1.75] }), 'giơ tay': t => ({ tayP: [2.5 + S_(t * 8) * .12, .2], tayT: [2.5 - S_(t * 8) * .12, .2] }), 'ôm đầu': t => ({ tayP: [2.2, 1], tayT: [2.2, 1], dau: S_(t * 22) * .02 }), 'cúi chào': t => ({ nghieng: mem(t / .4) * .42, dau: .1 }), 'quỳ': t => ({ quy: mem(t / .3) }), 'nằm': t => ({ nam: 1 }), 'run': t => ({ rung: 1 }) };
const NOI_TAY = [t => ({ tayP: [.75 + S_(t * 6) * .12, .95 + S_(t * 6 + 1) * .15] }), t => ({ tayP: [.55, 1.25 + S_(t * 5) * .18], tayT: [.45, .6] }), t => ({ tayT: [.7 + S_(t * 5) * .1, .8], tayP: [.7 - S_(t * 5) * .1, .8] })];
const GIONG = { tong_tai: 'Thiện Minh', thieu_gia: 'Hải Đăng', chang_re: 'Quốc Tuấn', tro_ly: 'Minh Đức', ve_si: 'Phạm Tuyên', quan_gia: 'Xuân Vĩnh', lao_gia: 'Thanh Bình', bac_si: 'Minh Đức', dai_ca: 'Phạm Tuyên', nu_ngheo: 'Ngọc Huyền', nu_lot_xac: 'Ngọc Huyền', co_dau: 'Ngọc Huyền', tra_xanh: 'Trúc Ly', nu_tong_tai: 'Mai Anh', me_chong: 'Đoan Trang', bao_mau: 'Quỳnh Anh', y_ta: 'Quỳnh Anh', me_que: 'Đoan Trang', be_trai: 'Quỳnh Anh', be_gai: 'Quỳnh Anh', than_y: 'Quốc Tuấn', su_phu: 'Thanh Bình', chien_than: 'Thiện Minh', sat_thu: 'Phạm Tuyên', bao_ve: 'Adam bựa', co_hang_xom: 'Trúc Ly', ong_hang_xom: 'Xuân Vĩnh', hoang_de: 'Phạm Tuyên', hoang_hau: 'Mai Anh', vuong_gia: 'Thiện Minh', tieu_thu: 'Ngọc Huyền', quy_phi: 'Đoan Trang', cung_nu: 'Quỳnh Anh', thai_giam: 'Adam bựa', tuong_quan: 'Xuân Vĩnh', thai_tu: 'Hải Đăng' };
const maVai = s => { s = bo(s); let b = null, d = 0; for (const [, L] of KHO) for (const [ma, ten] of L) { const n = bo(ten); if (n === s) return ma; const k = n.startsWith(s) || s.startsWith(n) || n.includes(s) ? s.length : 0; if (k > d) { d = k; b = ma; } } return b; };
const maNoi = s => { s = bo(s); let b = null, d = 0; for (const [ma, L] of Object.entries(NOI)) for (const n of [ma, ...L]) if (s.includes(n) && n.length > d) { d = n.length; b = ma; } return b; };
function ngoac(s) { const r = { cu: [] }; for (const p of (s || '').split(',').map(bo).filter(Boolean)) { const m = MAT.find(([, L]) => L.some(x => p.startsWith(x) || p.includes(x))); if (CU[p]) r.cu.push(p); else if (m) r.e = m[0]; else r.la = p; } return r; }

function doc(s) { // kịch bản chữ -> danh sách cảnh
  const kb = { ten: 'Phim', nhac: 'tram_lang', canh: [], loi: [], bao: [] }; let vai = {}, giong = {}, c = null;
  const tim = ten => { ten = ten.trim(); if (!vai[ten]) { const m = maVai(ten); if (!m) { kb.bao.push(`Chưa biết vai "${ten}", tạm dùng Trợ lý`); } vai[ten] = m || 'tro_ly'; } return ten; };
  const them = o => { if (!c) { kb.bao.push('Có câu nằm trước dòng CẢNH'); c = { nen: 'biet_thu_trong', muc: [], vai: { ...vai }, co: {} }; kb.canh.push(c); } c.muc.push(o); };
  const noi = (o, loi) => { o.i = kb.loi.length; kb.loi.push({ ai: o.ai || 'ke', ke: o.k === 'ke' ? 1 : 0, giong: o.ai ? giong[o.ai] || GIONG[vai[o.ai]] || 'Thiện Minh' : 'Thiện Minh', loi: loi.replace(/\.\.\./g, ',').replace(/^\s*,/, '').trim(), hien: loi }); them(o); };
  s.split(/\r?\n/).forEach((l, n) => {
    l = l.trim(); if (!l || l.startsWith('#')) return; let m;
    if (m = l.match(/^TÊN\s*:\s*(.+)/i)) kb.ten = m[1]; else if (m = l.match(/^NHẠC\s*:\s*(.+)/i)) kb.nhac = m[1].trim();
    else if (m = l.match(/^VAI\s*:\s*(.+)/i)) m[1].split(';').forEach(p => { const [a, b = a] = p.split('=').map(x => x.trim()); if (!a) return; const gi = b.match(/giọng\s+([^,]+)/i), k = maVai(b.replace(/,?\s*giọng.*/i, '')); if (!k) kb.bao.push(`Dòng ${n + 1}: chưa có kiểu nhân vật "${b}"`); vai[a] = k || 'tro_ly'; if (gi) giong[a] = gi[1].trim(); });
    else if (m = l.match(/^CẢNH\s*:\s*(.+)/i)) { const q = maNoi(m[1]); if (!q) kb.bao.push(`Dòng ${n + 1}: chưa có bối cảnh "${m[1]}"`); c = { nen: q || 'biet_thu_trong', muc: [], vai: { ...vai }, co: {} }; kb.canh.push(c); }
    else if (m = l.match(/^CÓ\s*:\s*(.+)/i)) m[1].split(/;|,(?![^(]*\))/).forEach(p => { const z = p.match(/^\s*([^(]+?)\s*(?:\((.+)\))?\s*$/); if (z && c) { c.co[tim(z[1])] = ngoac(z[2]); c.vai[z[1].trim()] = vai[z[1].trim()]; } });
    else if (m = l.match(/^(VÀO|RA)\s*:\s*(.+)/i)) m[2].split(',').forEach(p => them({ k: bo(m[1]) === 'ra' ? 'ra' : 'vao', ai: tim(p) }));
    else if (m = l.match(/^KỂ\s*(?:\(([^)]+)\))?\s*:\s*(.+)/i)) noi({ k: 'ke', ai: m[1] ? tim(m[1]) : null }, m[2]);
    else if (m = l.match(/^CHỮ\s*:\s*(.+)/i)) them({ k: 'chu', s: m[1] }); else if (m = l.match(/^XOÁY\s*:\s*(.+)/i)) them({ k: 'xoay', s: m[1] }); else if (m = l.match(/^KẾT\s*:\s*(.+)/i)) them({ k: 'ket', s: m[1].split('|').map(x => x.trim()) });
    else if (m = l.match(/^\*\s*(.+?)\s+tát\s+(.+)$/i)) them({ k: 'tat', ai: tim(m[1]), bi: tim(m[2]) });
    else if (m = l.match(/^([^:(]{1,30}?)\s*(?:\(([^)]*)\))?\s*:\s*(.+)$/)) { const g = ngoac(m[2]); if (g.la) kb.bao.push(`Dòng ${n + 1}: chưa hiểu "${g.la}"`); noi({ k: 'noi', ai: tim(m[1]), ...g }, m[3]); }
    else if (m = l.match(/^([^:(]{1,30}?)\s*\(([^)]*)\)$/)) them({ k: 'mat', ai: tim(m[1]), ...ngoac(m[2]) }); else kb.bao.push(`Dòng ${n + 1}: không hiểu "${l.slice(0, 40)}"`);
    if (c) for (const o of c.muc) for (const a of [o.ai, o.bi]) if (a && !c.vai[a]) c.vai[a] = vai[a];
  }); return kb;
}
let KB, TL, ENV = [];
function dung(kb, dai) { // danh sách cú máy với giờ
  KB = kb; let t = 0; const tl = { canh: [], noi: [], am: [], shots: [], cu: [], phude: [] }, am = (t, ten, to = 1) => tl.am.push({ t, ten, to });
  kb.canh.forEach((c, ci) => {
    const t0 = t, vao = c.muc.filter(o => o.k === 'vao').map(o => o.ai), P = {}, ten = [...new Set([...Object.keys(c.co), ...c.muc.flatMap(o => [o.ai, o.bi]).filter(Boolean)])];
    // chỗ đứng: người nằm ở giường, người khác cách đều quanh giữa cảnh
    const nam = ten.filter(a => c.co[a]?.cu?.includes('nằm')), dung_ = ten.filter(a => !nam.includes(a)), x0 = nam.length ? 1330 : 1210 - (dung_.length - 1) * 195;
    dung_.forEach((a, i) => P[a] = { x: x0 + i * 390 }); nam.forEach(a => P[a] = { x: 430, nam: 1 });
    ten.forEach(a => { const d = AI[c.vai[a]].e; P[a] = { ...P[a], ma: c.vai[a], e: c.co[a]?.e || (['khoc', 'cuoi', 'soc', 'gian', 'yeu'].includes(d) ? 'n' : d), cu: c.co[a]?.cu || [], vao: vao.includes(a) ? 1e9 : -9, ra: 1e9, tg: 0 }; if (nam.includes(a)) P[a].e = c.co[a].e || 'thuong'; });
    let truoc = null, dem = 0, moi = 1;
    const chup = nn => { const o = {}; for (const a of ten) { const p = P[a]; let nhin = nn && nn !== a ? nn : truoc && truoc !== a ? truoc : ten.find(b => b !== a && P[b].vao < t); const bx = nhin ? P[nhin].x : 1210; o[a] = { ...p, lat: p.nam ? 0 : bx < p.x ? 1 : 0 }; } return o; };
    const them = (d, o) => { tl.cu.push({ t0: t, t1: t + d, c, nen: c.nen, P: chup(o.ai), moi, ...o }); moi = 0; t += d; };
    if (ci) am(t, 'vut', .8);
    c.muc.forEach((o, oi) => {
      const p = o.ai && P[o.ai], d = o.i !== undefined ? dai[o.i] : 0, sau = c.muc[oi + 1], q = c.muc.slice(0, oi).reverse().find(z => z.k === 'noi' && z.ai !== o.ai);
      if (o.k === 'noi') {
        if (o.e) p.e = o.e; p.cu = o.cu.length ? o.cu : p.nam ? [] : p.cu.includes('quỳ') ? ['quỳ'] : []; p.tg = t; const manh = ['soc', 'gian', 'khoc'].includes(p.e); dem++;
        const kieu = moi ? 'toan' : manh ? (dem % 2 ? 'can' : 'trung') : ['doi', 'trung', 'can', 'trung'][dem % 4]; if (p.e === 'soc') am(t, 'dau', .7); else if (o.cu.includes('chỉ tay')) am(t, 'vut_nhe', 1.2);
        tl.noi.push({ i: o.i, t: t + .12 }); them(d + .3, { k: 'noi', ai: o.ai, voi: truoc !== o.ai ? truoc || ten.find(a => a !== o.ai && P[a].vao < t) : ten.find(a => a !== o.ai && P[a].vao < t), i: o.i, kieu, dem }); truoc = o.ai;
      } else if (o.k === 'ke') { tl.noi.push({ i: o.i, t: t + .15 }); them(d + .35, { k: 'ke', ai: o.ai, i: o.i, kieu: moi ? 'toan' : 'can', dem: ++dem }); }
      else if (o.k === 'mat') { if (o.e) p.e = o.e; p.cu = o.cu; p.tg = t; am(t, 'dau', 1.1); them(1.0, { k: 'mat', ai: o.ai, kieu: 'can', dem: ++dem }); }
      else if (o.k === 'vao') { p.vao = t; [0, .22, .44, .66].forEach(z => am(t + z, 'buoc', 1.4)); them(1.05, { k: 'vao', ai: o.ai, voi: truoc && truoc !== o.ai ? truoc : ten.find(a => a !== o.ai && P[a].vao < t), kieu: 'doi', dem: ++dem }); }
      else if (o.k === 'ra') { am(t, 'buoc'); p.ra = t; them(1, { k: 'ra', ai: o.ai, kieu: 'doi', dem: ++dem }); }
      else if (o.k === 'tat') { p.e = 'gian'; p.cu = []; P[o.bi].cu = []; am(t + .1, 'vut', 1.2); am(t + .42, 'dau', 1.5); am(t + .42, 'chot', .8); P[o.bi].e = 'soc'; them(1.45, { k: 'tat', ai: o.ai, voi: o.bi, kieu: 'doi', dem: ++dem }); P[o.bi].e = 'khoc'; P[o.bi].do_ = 1; truoc = o.bi; }
      else if (o.k === 'chu') { tl.chuCho = o.s; }
      else if (o.k === 'xoay') { am(t, 'vut', 1.3); am(t + .6, 'vut', 1.2); am(t + 1.2, 'vut', 1.3); am(t + 2, 'tram', 1); them(2.3, { k: 'xoay', s: o.s, ma: ten.map(a => P[a]).find(z => z.nam)?.ma || P[truoc || ten[0]].ma }); }
      else if (o.k === 'ket') { am(t, 'tram', 1.2); them(2.8, { k: 'ket', s: o.s, ai: tl.cu[tl.cu.length - 1].ai, kieu: 'can', dem: ++dem }); }
      const cuoi = tl.cu[tl.cu.length - 1]; if (tl.chuCho && o.k !== 'chu') { cuoi.chu = tl.chuCho; am(cuoi.t0 + .25, 'dau', 1); tl.chuCho = null; }
    });
    tl.canh.push({ t0, t1: t, amb: TIENG[c.nen] || 'phong' });
  });
  tl.T = t; TL = tl;
  for (const q of tl.noi) { const L0 = kb.loi[q.i], tu = L0.hien.split(/\s+/), ve_ = []; let a = []; for (const w of tu) { a.push(w); if (/[.,!?]$/.test(w)) { ve_.push(a); a = []; } } if (a.length) ve_.push(a); for (let i = 0; i < ve_.length; i++) if (ve_[i].length < 3 && ve_[i + 1] && ve_[i + 1].length < 6) { ve_[i + 1].unshift(...ve_[i]); ve_.splice(i--, 1); } const cum = []; for (const x of ve_) { const n = Math.ceil(x.length / 7); let z = 0; for (let j = 1; j <= n; j++) { const y = Math.round(x.length * j / n); cum.push(x.slice(z, y)); z = y; } } const L = cum.reduce((z, x) => z + x.join(' ').length + 2, 0); let p = 0; for (const x of cum) { const n = x.join(' ').length + 2; tl.phude.push({ a: q.t + dai[q.i] * p / L, b: q.t + dai[q.i] * (p + n) / L, tu: x, ke: L0.ke }); p += n; } }
  return tl;
}
// ---- vẽ
const cap = s => s.kieu === 'doi' && s.voi && !s.P[s.ai].nam && !s.P[s.voi].nam; // cú đôi: hai người đứng sát lại giữa cảnh
const XX = (s, a) => { const P = s.P, x = P[a].x; if (!cap(s) || (a !== s.ai && a !== s.voi)) return x; const b = a === s.ai ? s.voi : s.ai, r = NG ? 235 : 188; return 1210 + (x < P[b].x ? -r : r); };
const thay = (s, a) => ['can', 'trung'].includes(s.kieu) ? a === s.ai : cap(s) ? a === s.ai || a === s.voi : 1;
const ANH = {}; const LOP = document.createElement('canvas');
function quay(s, t) { // chọn khung máy quay theo cú máy
  const u = t - s.t0, k = u / (s.t1 - s.t0), P = s.P, co_ = a => P[a] && P[a].vao <= s.t1 && P[a].ra > s.t0, min = Math.max(W / BW, H / BH); let L = Object.keys(P).filter(co_), kieu = s.kieu;
  if (kieu === 'doi') L = [s.ai, s.voi || L.filter(a => a !== s.ai).sort((a, b) => Math.abs(P[a].x - P[s.ai].x) - Math.abs(P[b].x - P[s.ai].x))[0]].filter(Boolean); if (['trung', 'can'].includes(kieu)) L = [s.ai || L[0]].filter(Boolean);
  const x = L.map(a => XX(s, a)), a = Math.min(...x), b = Math.max(...x), rong = b - a + (NG ? 480 : 384), ph = P[s.ai || L[0]]; let cx = (a + b) / 2, z = Math.min(W / rong, NG ? 1.5 : 1.75), cy;
  if (kieu === 'toan') { z = Math.max(min, Math.min(z, NG ? 1.15 : 1.5)); if (rong * z > W * 1.1) cx = tron(a + W / 2 / z - 220, b - W / 2 / z + 220, mem(k)); z *= 1 + .05 * k; }
  else if (kieu === 'doi') { if (rong * min > W * 1.05) { cx = XX(s, s.ai); } z = Math.max(min, Math.min(z, NG ? 1.27 : 9)) * (1 + .03 * k); }
  else if (kieu === 'trung') { z = (NG ? 1.5 : 1.85) * (1 + .04 * k); cx += (ph.lat ? -1 : 1) * (NG ? 130 : 20); } else { z = (NG ? 2.05 : 2.35) * (1 + .06 * k); cx += (ph.lat ? -1 : 1) * (NG ? 60 : 8); }
  if (s.k === 'mat' || s.e === 'soc' || ph?.e === 'soc' && kieu === 'can') z *= tron(1.12, 1, mem(u / .18));
  const dau = ph?.nam ? 760 : SAN - 430; cy = kieu === 'can' ? dau + (NG ? 45 : 60) : kieu === 'trung' ? dau + (NG ? 140 : 110) : BH; let rung = 0; if (s.k === 'tat' && u > .42 && u < .8) rung = 16 * (1 - (u - .42) / .38); if (s.k === 'mat' && u < .3) rung = 10 * (1 - u / .3);
  z = Math.max(z, min * 1.001); const hx = W / 2 / z, hy = H / 2 / z; return { z, cx: kep(cx, hx, BW - hx) + S_(t * 91) * rung / z, cy: kep(cy, hy, BH - hy) + S_(t * 113) * rung / z };
}
function ngvai(g, s, a, t) { // một người trong cú máy
  const p = s.P[a], u = t - s.t0; if (p.vao > t + .001 || p.ra + 1 < t || !thay(s, a)) return; const lang = s.i === undefined || s.k === 'ke' || s.ai !== a, e = !lang || s.k === 'mat' || s.k === 'tat' ? p.e : p.e === 'cuoi' ? 'n' : p.e === 'soc' ? (s.k === 'ke' ? 'thuong' : t - p.tg > 5 ? 'ngo' : 'soc') : p.e, noi = s.k === 'noi' && s.ai === a, m = noi ? kep((ENV[Math.floor(t * 60)] || 0) * 1.05) : 0; let d = {}, x = XX(s, a), y = SAN;
  if (noi && !p.cu.length) d = NOI_TAY[s.dem % 3](t); for (const q of p.cu) d = { ...d, ...CU[q](t - p.tg) }; let di = 0;
  if (s.k === 'vao' && s.ai === a) { const v = mem(u / .85); x = XX(s, a) + (1 - v) * (p.lat ? 700 : -700); di = v < 1 ? 13 : 0; d = {}; } if (s.k === 'ra' && s.ai === a) { x = XX(s, a) + mem(u) * (p.x > 1210 ? 900 : -900); di = 13; }
  if (s.k === 'tat') { if (a === s.ai) d = u < .3 ? { tayP: [tron(.3, 2.3, mem(u / .3)), .5], nghieng: -.08 } : { tayP: [tron(2.3, 1.1, mem((u - .3) / .12)), tron(.5, .2, mem((u - .3) / .12))], nghieng: tron(-.08, .16, mem((u - .3) / .12)) }; else if (a === s.voi && u > .42) { const v = mem((u - .42) / .12); d = { dau: -.42 * v + .2 * mem((u - .9) / .4), nghieng: -.16 * v, tayP: [.5, 2.3 * v] }; } }
  if (d.rung) x += S_(t * 50) * 3;
  const o = { x, y, s: CO, e, m, t: t + p.x * .013, lat: p.lat, di, ...d };
  if (p.nam) { g.save(); g.translate(440, 700); g.rotate(-1.3); g.translate(0, 326 * .8); nguoi(g, p.ma, { ...o, x: 0, y: 0, s: .8, bay: 1, lat: 0, tayP: [.2, .1], tayT: [.2, .1] }); g.restore(); duong(g, 'M560 662C700 640 860 690 992 748L1010 862C860 884 690 866 580 838C556 780 548 720 560 662Z', '#f4f7fb', 8); co(g, 640, 700, 760, 726, 900, 744, 6, '#b9c4d2'); co(g, 650, 790, 780, 814, 910, 812, 6, '#b9c4d2'); return; }
  if (d.quy) { g.save(); g.beginPath(); g.rect(x - 400, 0, 800, SAN + 12); g.clip(); nguoi(g, p.ma, { ...o, y: SAN + 78 * d.quy }); g.restore(); } else nguoi(g, p.ma, o);
  if (p.do_) { g.save(); g.globalAlpha = .55; g.translate(x + (p.lat ? 70 : -70), SAN - 395); for (let i = 0; i < 4; i++) elip(g, -16 + i * 11, -14, 5, 17, '#e0485a'); elip(g, 0, 12, 21, 15, '#e0485a'); g.restore(); }
}
function vach(t, a = .7) { G.save(); G.globalAlpha = a; const R = Math.hypot(W, H); for (let i = 0; i < 46; i++) { const k = i / 46 * TAU + S_(i * 9 + Math.floor(t * 14) * 3) * .06, r = .36 + .08 * Math.abs(S_(i * 5 + Math.floor(t * 14))); G.fillStyle = i % 2 ? '#fff' : DEN; G.beginPath(); G.moveTo(W / 2 + Math.cos(k) * r * W * 1.15, H * .45 + S_(k) * r * H * 1.1); G.lineTo(W / 2 + Math.cos(k - .025) * R, H * .45 + S_(k - .025) * R); G.lineTo(W / 2 + Math.cos(k + .025) * R, H * .45 + S_(k + .025) * R); G.fill(); } G.restore(); }
function mua(t) { G.save(); G.strokeStyle = 'rgba(200,220,245,.4)'; G.lineWidth = 3; G.beginPath(); for (let i = 0; i < 110; i++) { const x = (i * 197.3) % (W + 200), y = ((i * 311.7 + t * 2300) % (H + 200)) - 100; G.moveTo(x - y * .1, y); G.lineTo(x - y * .1 - 7, y + 62); } G.stroke(); G.restore(); }
function dau(s, x, y, t, m = '#d3222f', co_ = 92, r = -.05) { if (t < 0) return; const k = tron(2.4, 1, mem(t / .16)); G.save(); G.translate(x, y); G.rotate(r); G.scale(k, k); G.globalAlpha = kep(t / .1); G.font = CHU(co_); const w = G.measureText(s).width + 70; G.fillStyle = '#fffdf4'; G.beginPath(); G.roundRect(-w / 2, -co_ * .78, w, co_ * 1.56, 18); G.fill(); G.lineWidth = 12; G.strokeStyle = m; G.stroke(); G.fillStyle = m; G.textAlign = 'center'; G.textBaseline = 'middle'; G.fillText(s, 0, 4); G.restore(); }
function viem(a) { const q = G.createRadialGradient(W / 2, H * .45, Math.min(W, H) * .35, W / 2, H * .45, Math.hypot(W, H) * .55); q.addColorStop(0, 'rgba(10,8,25,0)'); q.addColorStop(1, `rgba(10,8,25,${a})`); G.fillStyle = q; G.fillRect(0, 0, W, H); }
function xoay(s, t) { const u = t - s.t0; G.fillStyle = '#1a1046'; G.fillRect(0, 0, W, H); G.save(); G.translate(W / 2, H * .5); G.rotate(u * 2.4); for (let i = 26; i > 0; i--) { const r = i * i * 3.4; G.rotate(.33); G.fillStyle = ['#5b2bd6', '#ff5fa2', '#22c1ee', '#2a1878'][i % 4]; G.beginPath(); G.ellipse(0, 0, r, r * .82, 0, 0, TAU); G.fill(); } G.restore(); const z = tron(1.3, .3, kep(u / 2.2)) * (NG ? .8 : 1.1); nguoi(G, s.ma, { x: W / 2 + S_(u * 5) * 90, y: H * .5 + 230 * z, s: z, e: 'soc', t, bay: 1, xoay: u * 4.4, tayT: [2.3, .3], tayP: [2.3, .3], m: 1 }); const k = nay((u - .3) / .35); if (u > .3) { G.save(); G.translate(W / 2, H * (NG ? .2 : .24)); G.scale(k, k); vien(G, s.s, 0, 0, NG ? 130 : 128, '#ffd93b', 30); G.restore(); } if (u > 2.1) { G.fillStyle = `rgba(255,255,255,${kep((u - 2.1) / .18)})`; G.fillRect(0, 0, W, H); } }
function phude(t) { const p = TL.phude.find(p => t >= p.a && t < p.b + .04); if (!p) return; const k = nay((t - p.a) / .14), co_ = NG ? 60 : 72, toi = NG ? 1500 : 940; G.font = CHU(co_); let D = [p.tu]; if (G.measureText(p.tu.join(' ')).width > toi) { let b = 1e9; for (let i = 1; i < p.tu.length; i++) { const z = Math.max(G.measureText(p.tu.slice(0, i).join(' ')).width, G.measureText(p.tu.slice(i).join(' ')).width); if (z < b) { b = z; D = [p.tu.slice(0, i), p.tu.slice(i)]; } } } const tong = p.tu.join(' ').length, n_ = (t - p.a) / (p.b - p.a) * tong; let dem = 0; G.save(); G.translate(W / 2, NG ? 985 : 1580); G.scale(.88 + .12 * k, .88 + .12 * k); D.forEach((d, i) => { const y = (i - (D.length - 1) / 2) * co_ * 1.25; let x = -G.measureText(d.join(' ')).width / 2; for (const w of d) { const on = n_ >= dem && n_ < dem + w.length + 1; vien(G, w, x, y, co_, on ? (p.ke ? '#8fe3ff' : '#ffd93b') : '#fff', co_ * .24, DEN, 'left'); x += G.measureText(w + ' ').width; dem += w.length + 1; } }); G.restore(); }
function ve(t, ng) {
  NG = ng; W = ng ? 1920 : 1080; H = ng ? 1080 : 1920; t = Math.min(t, TL.T - .001); const s = TL.cu.find(s => t >= s.t0 && t < s.t1), u = t - s.t0; G.resetTransform(); G.globalAlpha = 1; if (s.k === 'xoay') { xoay(s, t); return; }
  const q = quay(s, t), T = g => g.setTransform(q.z, 0, 0, q.z, W / 2 - q.cx * q.z, H / 2 - q.cy * q.z); T(G); G.drawImage(ANH[s.nen], 0, 0, BW, BH);
  const A = Object.keys(s.P).sort((a, b) => (a === s.ai) - (b === s.ai)), toi = TOI[s.nen]; if (toi) { if (LOP.width !== W || LOP.height !== H) { LOP.width = W; LOP.height = H; } const g = LOP.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.resetTransform(); g.clearRect(0, 0, W, H); T(g); A.forEach(a => ngvai(g, s, a, t)); g.resetTransform(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(16,20,48,${toi})`; g.fillRect(0, 0, W, H); G.resetTransform(); G.drawImage(LOP, 0, 0); } else A.forEach(a => ngvai(G, s, a, t));
  if (s.k === 'tat' && u > .4 && u < .75) { const p = s.P[s.voi]; T(G); G.translate(XX(s, s.voi) + (p.lat ? -110 : 110), SAN - 420); G.rotate(u * 3); const z = nay((u - .4) / .15); G.scale(z, z); G.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 52 : 120, k = i / 16 * TAU; G.lineTo(Math.cos(k) * r, S_(k) * r); } G.closePath(); G.fillStyle = '#ffd93b'; G.fill(); G.lineWidth = 9; G.strokeStyle = DEN; G.stroke(); }
  G.resetTransform(); if (s.nen === 'cong_biet_thu_mua') mua(t); if (s.k === 'ke') viem(.62); if (s.k === 'mat' || (s.k === 'tat' && u > .42 && u < 1) || (s.k === 'noi' && s.kieu !== 'toan' && ['soc', 'gian'].includes(s.P[s.ai].e) && u < .55)) vach(t, .6);
  if (s.moi && u < .22) { G.fillStyle = `rgba(255,255,255,${1 - u / .22})`; G.fillRect(0, 0, W, H); } if (s.chu) dau(s.chu, W / 2, NG ? 150 : 430, u - .25, '#d3222f', NG ? 84 : 100);
  if (s.k === 'ket') { const c = kep((u - .25) / .35); G.fillStyle = `rgba(12,10,26,${c * .7})`; G.fillRect(0, 0, W, H); G.save(); G.globalAlpha = c; s.s.forEach((x, i) => { let z = i ? (NG ? 54 : 52) : (NG ? 92 : 82); G.font = CHU(z); const w = G.measureText(x).width; if (w > W * .9) z *= W * .9 / w; vien(G, x, W / 2, H * .45 + i * (NG ? 110 : 120), z, i ? '#fff' : '#ffd93b', z * .2); }); G.restore(); }
  G.save(); const z = NG ? 30 : 38; G.font = CHU(z); const w = G.measureText(KB.ten).width + 56, x = NG ? 40 + w / 2 : W / 2, y = NG ? 62 : 200; G.fillStyle = 'rgba(18,14,12,.78)'; G.beginPath(); G.roundRect(x - w / 2, y - z, w, z * 2, z); G.fill(); vien(G, KB.ten, x, y + 2, z, '#ffd93b', .1); G.restore(); phude(t);
}
async function nap(kb) { await document.fonts.load('900 40px T', 'Ắ'); for (const n of new Set(kb.canh.map(c => c.nen))) { const i = new Image(); i.src = n.startsWith('cu/') ? `../ke_chuyen/nen/${n.slice(3)}.jpg` : `nen/${n}.jpg`; await i.decode(); ANH[n] = i; } }
