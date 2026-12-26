// Bộ nhân vật đầu bánh bao: vẽ hoàn toàn bằng mã. Gốc toạ độ ở bàn chân, cao khoảng 470.
const DEN = '#17130f', TAU = Math.PI * 2;
const kep = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mem = x => { x = kep(x); return x * x * (3 - 2 * x); }, tron = (a, b, k) => a + (b - a) * k;
const nay = x => { x = kep(x); return 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2); };
// nét cọ: to ở giữa, nhọn hai đầu
function co(g, x0, y0, cx, cy, x1, y1, w, mau = DEN) {
  const A = [], B = [], n = 14; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1, dx = 2 * u * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * u * (cy - y0) + 2 * t * (y1 - cy), L = Math.hypot(dx, dy) || 1, r = w / 2 * Math.pow(Math.sin(Math.PI * (.06 + .88 * t)), .7); A.push([x - dy / L * r, y + dx / L * r]); B.unshift([x + dy / L * r, y - dx / L * r]); }
  g.fillStyle = mau; g.beginPath(); A.concat(B).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill();
}
const elip = (g, x, y, a, b, f, w = 0, r = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(.1, a), Math.max(.1, b), r, 0, TAU); if (f) { g.fillStyle = f; g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = DEN; g.stroke(); } };
const duong = (g, d, f, w = 0, s = DEN) => { const p = new Path2D(d); if (f) { g.fillStyle = f; g.fill(p); } if (w) { g.lineWidth = w; g.strokeStyle = s; g.lineJoin = g.lineCap = 'round'; g.stroke(p); } };

const AI = {
  chutich: { da: '#fdf3e6', ao: '#23283a', tay: '#23283a', quan: '#1b1f2d', giay: '#0f0f12', toc: 'vuot', do: 'vest', cavat: '#c8202c' },
  bach: { da: '#fdf3e6', ao: '#d9763a', tay: 0, quan: '#5c6b52', dui: 1, giay: '#e8d9a8', toc: 'vuot', do: 'baloo', ban: 1 },
  troly: { da: '#fdf3e6', ao: '#7d8798', tay: '#7d8798', quan: '#4a5160', giay: '#222', toc: 'nam', do: 'vest', cavat: '#2f62b0', kinh: 1 },
  me: { da: '#fbe9d6', ao: '#8c4f8f', tay: '#8c4f8f', quan: '#26222b', giay: '#c96f3a', toc: 'bui', do: 'hoa', nu: 1 },
  ongtu: { da: '#f6dfc6', ao: '#7a5a3c', tay: '#7a5a3c', quan: '#3f352c', giay: '#caa56a', toc: 'hoi', do: 'nut', rau: 1 },
  colanh: { da: '#fdeee0', ao: '#f1b63a', tay: '#f1b63a', quan: '#30354a', giay: '#d85b6a', toc: 'non', do: 'nut', nu: 1 },
  chuno: { da: '#f3d8ba', ao: '#c3283a', tay: '#c3283a', quan: '#1f1f26', giay: '#111', toc: 'troc', do: 'hoa', bung: 1, xich: 1, kinhden: 1, rau2: 1 },
};
function tocSau(g, k) {
  if (k === 'non') duong(g, 'M-108 -40C-140 60 -118 120 -84 128L84 128C118 120 140 60 108 -40Z', '#221b18', 7);
  if (k === 'bui') { elip(g, -20, -140, 46, 40, '#3b332f', 7); }
}
function tocTruoc(g, k) {
  const T = '#1d1816';
  if (k === 'vuot') { duong(g, 'M-128 -8C-150 -110 -70 -158 10 -150C90 -150 142 -96 128 -14C112 -30 108 -52 98 -74C60 -58 10 -62 -40 -96C-60 -70 -96 -50 -106 -30C-112 -18 -118 -10 -128 -8Z', T, 6); duong(g, 'M-20 -140C0 -176 34 -186 62 -174C40 -168 36 -158 40 -142Z', T, 6); co(g, -80, -96, -40, -128, 20, -128, 7, '#6b625c'); co(g, 40, -126, 82, -118, 100, -88, 6, '#6b625c'); }
  if (k === 'nam') { duong(g, 'M-130 6C-150 -110 -80 -152 4 -148C92 -148 146 -100 128 6C118 -10 112 -34 108 -52L-100 -50C-112 -32 -118 -12 -130 6Z', '#332a26', 6);[-60, -20, 24, 66].forEach(x => co(g, x, -48, x + 6, -76, x + 20, -100, 6, '#6d5f57')); }
  if (k === 'bui') { duong(g, 'M-128 0C-146 -104 -80 -146 0 -142C82 -144 146 -100 128 2C112 -30 60 -78 4 -92C-56 -78 -108 -36 -128 0Z', '#3b332f', 6); co(g, 4, -92, 40, -112, 84, -106, 5, '#7d726c'); co(g, 0, -92, -40, -114, -80, -100, 5, '#7d726c'); }
  if (k === 'hoi') { duong(g, 'M-126 -6C-140 -50 -124 -80 -104 -86C-104 -56 -110 -30 -126 -6Z', '#d8d3cb', 6); duong(g, 'M126 -6C140 -50 124 -80 104 -86C104 -56 110 -30 126 -6Z', '#d8d3cb', 6); co(g, -30, -118, 0, -150, 34, -128, 6); }
  if (k === 'troc') { co(g, -50, -100, -20, -112, 10, -108, 5, '#c79c74'); g.globalAlpha = .5; elip(g, 44, -84, 22, 10, '#fff', 0, .5); g.globalAlpha = 1; }
  if (k === 'non') { duong(g, 'M-116 -30C-90 -60 -40 -70 0 -70C40 -70 90 -60 116 -30L110 -80L-110 -80Z', '#221b18'); duong(g, 'M-196 -52L-6 -204Q0 -210 6 -204L196 -52Q100 -86 0 -86Q-100 -86 -196 -52Z', '#ecd9a0', 7);[.3, .55, .8].forEach(q => duong(g, `M${-190 * q} ${-206 + 148 * q}Q0 ${-206 + 122 * q} ${190 * q} ${-206 + 148 * q}`, 0, 3, '#b3975a')); }
}
// nét mặt. m: độ mở miệng 0..1 ; mặt nhìn sang phải
function mat(g, e, m, c, t) {
  g.save(); g.translate(20, 6); const nhay = (t % 3.1) < .11 && !['soc', 'cuoi'].includes(e), D = (a, b) => ({ x: a, y: b });
  const L = D(-46, -18), R = D(42, -18);
  const mt = (p, a, b, r, dx = 4, dy = 2) => { if (nhay) return co(g, p.x - a, p.y, p.x, p.y + 6, p.x + a, p.y, 8); elip(g, p.x, p.y, a, b, '#fff', 6); elip(g, p.x + dx, p.y + dy, r, r, DEN); elip(g, p.x + dx - r * .3, p.y + dy - r * .35, r * .3, r * .3, '#fff'); };
  const hoc = () => { co(g, -28, 26, -52, 40, -50, 66, 6); co(g, 40, 26, 62, 40, 58, 66, 6); };       // nếp má kiểu ảnh chế
  const mui = () => { co(g, 4, 2, 20, 26, 2, 30, 7); };
  let my = 58, mx = 4;
  if (e === 'vua') { // vênh váo
    for (const p of [L, R]) { if (!nhay) { g.save(); g.beginPath(); g.rect(p.x - 40, p.y - 3, 80, 40); g.clip(); elip(g, p.x, p.y, 27, 20, '#fff', 6); elip(g, p.x + 9, p.y + 3, 11, 11, DEN); g.restore(); } co(g, p.x - 32, p.y - 4, p.x, p.y - 9, p.x + 32, p.y - 2, 11); }
    co(g, -80, -44, -50, -54, -16, -38, 17); co(g, 14, -52, 44, -84, 82, -60, 17); mui(); hoc();
    if (m < .12) { co(g, -26, 60, 14, 74, 50, 42, 9); co(g, 46, 36, 56, 40, 56, 50, 6); }
  } else if (e === 'soc') {
    const r = 33 + 2 * Math.sin(t * 60); mt(L, r, r + 4, 7, 0, 0); mt(R, r, r + 4, 7, 0, 0); co(g, -84, -66, -50, -92, -22, -74, 13); co(g, 20, -74, 50, -92, 80, -66, 13); g.globalAlpha = .55;[-70, -54, -38, 60, 76].forEach((x, i) => co(g, x, -104, x, -84, x, -66 + (i % 2) * 8, 5, '#3d63a8')); g.globalAlpha = 1; m = Math.max(m, .75); my = 66;
    duong(g, 'M104 -40C92 -20 92 -8 104 -8C116 -8 116 -20 104 -40Z', '#8fd0f5', 5);
  } else if (e === 'gian') {
    mt(L, 24, 17, 8); mt(R, 24, 17, 8); duong(g, 'M-84 -52L-14 -20L-16 -36L-80 -72Z', DEN); duong(g, 'M82 -52L12 -20L14 -36L78 -72Z', DEN); co(g, -4, -36, 0, -46, -2, -56, 6); co(g, 6, -36, 4, -48, 8, -56, 6); mui(); hoc(); if (m < .12) co(g, -24, 66, 6, 46, 36, 66, 10);
    g.save(); g.translate(82, -86); g.scale(.8, .8); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); co(g, 6, 18, 8, 8, 18, 6, 8, '#d3222f'); } g.restore();
  } else if (e === 'ngo') { // ngơ ngác
    mt(L, 29, 31, 8, 2, 0); mt(R, 20, 21, 6, 2, 0); co(g, -82, -62, -50, -84, -18, -64, 12); co(g, 16, -40, 44, -50, 70, -38, 13); mui(); if (m < .12) { co(g, -16, 60, 0, 48, 14, 60, 8); co(g, 12, 60, 24, 70, 38, 56, 8); }
  } else if (e === 'cuoi') {
    co(g, L.x - 28, L.y + 8, L.x, L.y - 28, L.x + 28, L.y + 8, 11); co(g, R.x - 28, R.y + 8, R.x, R.y - 28, R.x + 28, R.y + 8, 11); co(g, -76, -58, -48, -74, -20, -60, 9); co(g, 18, -60, 44, -74, 72, -58, 9); mui(); m = Math.max(m, .42); g.globalAlpha = .4; elip(g, -74, 24, 20, 12, '#f08a7c'); elip(g, 72, 24, 20, 12, '#f08a7c'); g.globalAlpha = 1;
  } else if (e === 'thuong') { // ái ngại, thương hại
    mt(L, 22, 23, 11, 5, 4); mt(R, 22, 23, 11, 5, 4); co(g, -78, -44, -48, -64, -20, -66, 10); co(g, 18, -66, 46, -64, 74, -44, 10); mui(); if (m < .12) co(g, -14, 64, 6, 52, 26, 64, 8);
  } else { mt(L, 22, 24, 12); mt(R, 22, 24, 12); co(g, -76, -58, -46, -70, -20, -58, 11); co(g, 16, -58, 44, -70, 72, -58, 11); mui(); if (m < .12) co(g, -18, 60, 6, 70, 30, 58, 8); }
  if (m >= .12) { // miệng nói
    const a = 27 + (e === 'soc' ? 6 : 8 * (1 - m)), b = 6 + 30 * m; g.save(); g.beginPath(); g.ellipse(mx, my + 4, a, b, 0, 0, TAU); g.fillStyle = '#5d1420'; g.fill(); g.clip(); elip(g, mx + 2, my + 4 + b * .95, a * .75, b * .6, '#e0616b'); g.fillStyle = '#fff'; g.fillRect(mx - a, my + 4 - b, a * 2, Math.min(9, b * .45)); g.restore(); g.beginPath(); g.ellipse(mx, my + 4, a, b, 0, 0, TAU); g.lineWidth = 6; g.strokeStyle = DEN; g.stroke();
  }
  if (c.kinh) { g.lineWidth = 6; g.strokeStyle = '#2b3550'; for (const p of [L, R]) { g.beginPath(); g.roundRect(p.x - 36, p.y - 28, 72, 58, 14); g.stroke(); } g.beginPath(); g.moveTo(-10, -20); g.lineTo(6, -20); g.stroke(); }
  if (c.kinhden) { g.save(); g.translate(0, -4); duong(g, 'M-88 -36L90 -36L84 8C76 26 28 26 18 4L10 -14L-12 -14L-20 4C-30 26 -76 26 -84 8Z', '#111', 5); g.globalAlpha = .45; duong(g, 'M-66 -26L-40 -26L-58 8L-72 2Z', '#fff'); duong(g, 'M34 -26L58 -26L42 8L28 0Z', '#fff'); g.globalAlpha = 1; g.restore(); duong(g, 'M-86 -48L-16 -40L-18 -56L-80 -70Z', DEN); duong(g, 'M86 -48L16 -40L18 -56L80 -70Z', DEN); }
  if (c.rau) { duong(g, 'M-52 44C-20 34 -6 40 4 46C16 38 34 36 58 44C40 56 20 56 4 52C-14 58 -36 56 -52 44Z', '#f1eee8', 5); duong(g, 'M-22 98C-20 150 0 176 8 180C16 160 30 140 34 98Z', '#f1eee8', 6); }
  if (c.rau2) duong(g, 'M-12 100C-8 118 18 118 22 100C10 108 0 108 -12 100Z', DEN, 5);
  g.restore();
}
function chi(g, x, y, a, b, side, l1, l2, wd, mau, da, tayao) { // tay hai khúc
  const x1 = x + Math.sin(a) * l1 * side, y1 = y + Math.cos(a) * l1, x2 = x1 + Math.sin(a + b) * l2 * side, y2 = y1 + Math.cos(a + b) * l2;
  const v = (w, s) => { g.lineCap = g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = s; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  v(wd + 13, DEN); elip(g, x2, y2, wd * .62 + 6, wd * .62 + 6, DEN); v(wd, mau || da); elip(g, x2, y2, wd * .62, wd * .62, da);
  if (tayao) { elip(g, tron(x1, x2, .72), tron(y1, y2, .72), 25, 21, DEN, 0, -(a + b) * side); elip(g, tron(x1, x2, .72), tron(y1, y2, .72), 19, 15, tayao, 0, -(a + b) * side); elip(g, x2, y2, wd * .62 + 5, wd * .62 + 5, DEN); elip(g, x2, y2, wd * .6, wd * .6, da); }
  return [x2, y2, a + b];
}
// p: {x,y,s,lat,e,m,t,tayT:[a,b],tayP:[a,b],di,nghieng,dau,cam(g,x,y,goc)}
function nguoi(g, ten, p) {
  const c = AI[ten], t = p.t || 0, s = p.s || 1, bung = c.bung ? (c.bung === 1 ? 1.32 : c.bung) : 1, m = p.m || 0; g.save(); g.translate(p.x, p.y); if (!p.bay) { g.globalAlpha = .28; elip(g, 0, 4, 92 * s * bung, 15 * s, '#000'); g.globalAlpha = 1; } g.scale(s * (p.lat ? -1 : 1), s);
  if (p.xoay) { g.translate(0, -230); g.rotate(p.xoay); g.translate(0, 230); }
  const tho = Math.sin(t * 3.2) * 2.5, di = p.di || 0, w = di ? Math.sin(t * di) : 0; g.translate(0, di ? -Math.abs(Math.cos(t * di)) * 9 : 0);
  const daiToc = c.voan || ['dai', 'xoan', 'co_nu', 'dai_nam'].includes(c.toc); if (daiToc) { g.save(); g.translate(0, -90); g.rotate(p.nghieng || 0); g.translate(0, 90 - 214 + tho); g.rotate(p.dau || 0); g.translate(0, -112); tocSau(g, c.toc, c); g.restore(); }
  if (c.choang) duong(g, `M-50 -208C-110 -150 -${112 + w * 8} -60 -${104 + w * 10} -14L${104 - w * 10} -14C${112 - w * 8} -60 110 -150 50 -208Z`, c.choang, 7);
  if (c.gio) { duong(g, 'M-104 -206h70v110h-70z', '#b98a4a', 7); for (let y = -190; y < -100; y += 18) co(g, -100, y, -70, y + 5, -40, y, 4, '#7d5a28'); [-92, -72, -52].forEach((x, i) => elip(g, x, -214 - (i % 2) * 10, 13, 20, '#5fa75a', 5, (i - 1) * .4)); }
  if (c.balo) { duong(g, 'M-92 -196Q-92 -214 -70 -214L70 -214Q92 -214 92 -196L88 -92Q86 -80 72 -80L-72 -80Q-86 -80 -88 -92Z', c.balo, 7); duong(g, 'M-20 -214Q0 -240 20 -214', 0, 8); }
  // chân
  for (const [sd, q] of [[-1, w], [1, -w]]) { const x0 = 27 * sd * bung, x1 = x0 + (p.chan ? p.chan[sd < 0 ? 0 : 1] : q * 40), y1 = -12 - (di ? Math.max(0, q * sd) * 14 : 0); g.lineCap = 'round'; const v = (w0, s0, k = 1) => { g.lineWidth = w0; g.strokeStyle = s0; g.beginPath(); g.moveTo(x0, -98); g.lineTo(tron(x0, x1, k), tron(-98, y1, k)); g.stroke(); }; v(48, DEN); v(35, c.dui ? c.da : c.quan); if (c.dui) { v(35, c.quan, .42); } duong(g, `M${x1 - 24} ${y1 - 6}h36q24 4 24 20h-62q-6 -12 2 -20Z`, c.giay, 6); }
  if (c.vay) { const x = c.xoe ? 108 : c.do === 'bao' || c.do === 'giap' ? 84 : 74, d = c.xoe || c.do === 'bao' || c.do === 'giap' ? -10 : -34, z = w * 12; duong(g, `M-56 -112L56 -112C70 -70 ${x} -50 ${x + z} ${d}Q0 ${d + 16} ${-x + z} ${d}C${-x} -50 -70 -70 -56 -112Z`, c.vay, 7); co(g, -26, -88, -34, -50, -40 + z, d - 4, 5, 'rgba(0,0,0,.28)'); co(g, 24, -88, 32, -50, 38 + z, d - 4, 5, 'rgba(0,0,0,.28)'); if (c.vien && c.do === 'bao') { co(g, 4, -88, 6, -50, 6 + z, d + 2, 13, c.vien); } }
  g.save(); g.translate(0, -90); g.rotate((p.nghieng || 0) + w * .03); g.translate(0, 90);
  const vaiY = -196 + tho * .5, tt = p.tayT || [.22, .1], tp = p.tayP || [.22, .1], dw = di ? w * .5 : 0;
  const sau = p.tayTruoc ? 0 : 1; if (sau) chi(g, -50 * bung, vaiY, tt[0] - dw, tt[1], -1, 52, 50, 28, c.tay, c.gang || c.da, c.do === 'bao' ? c.vien : 0);
  // thân
  const B = `M${-52 * bung} -204Q0 -222 ${52 * bung} -204Q${66 * bung} -150 ${60 * bung} -84Q0 -72 ${-60 * bung} -84Q${-66 * bung} -150 ${-52 * bung} -204Z`; duong(g, B, c.ao, 7); g.save(); g.clip(new Path2D(B));
  if (c.do === 'vest') { duong(g, 'M-20 -222L6 -130L32 -222Z', '#fff', 5); duong(g, 'M2 -206L10 -206L15 -146L6 -134L-3 -146Z', c.cavat, 3); duong(g, 'M6 -130L6 -70', 0, 5); elip(g, 18, -108, 4, 4, '#e9c25a'); duong(g, 'M-34 -160l18 -4', 0, 5, '#fff'); }
  if (c.do === 'baloo') { duong(g, 'M-26 -226Q4 -168 34 -226Z', c.da, 6); duong(g, 'M-58 -100l22 4l-4 20', 0, 4, '#8a4319'); g.globalAlpha = .5; elip(g, 30, -128, 15, 10, '#d8d2c6'); elip(g, -30, -150, 10, 8, '#d8d2c6'); elip(g, -8, -104, 12, 7, '#d8d2c6'); g.globalAlpha = 1; }
  if (c.do === 'hoa') { const h = c.xich ? '#f6d04a' : '#f0a9d0'; for (let i = 0; i < 14; i++) { const x = -78 + (i * 47) % 160, y = -200 + ((i * 31) % 124); for (let k = 0; k < 5; k++) elip(g, x + Math.cos(k * 1.257) * 7, y + Math.sin(k * 1.257) * 7, 5, 5, h); elip(g, x, y, 4, 4, '#fff'); } duong(g, 'M6 -214L6 -76', 0, 4); if (c.xich) { duong(g, 'M-22 -226L6 -168L34 -226Z', c.da, 5); duong(g, 'M-34 -214Q6 -128 46 -214', 0, 13); duong(g, 'M-34 -214Q6 -128 46 -214', 0, 7, '#ffcf33'); elip(g, 6, -160, 15, 15, '#ffcf33', 5); } }
  if (c.do === 'nut') { duong(g, 'M6 -214L6 -76', 0, 5);[-180, -148, -116].forEach(y => elip(g, 15, y, 4, 4, '#fff', 2)); duong(g, 'M-14 -216L6 -196L28 -216', 0, 5); }
  if (typeof aoThem === 'function') aoThem(g, c, bung);
  g.restore();
  const T2 = chi(g, 50 * bung, vaiY, tp[0] + dw, tp[1], 1, 52, 50, 28, c.tay, c.gang || c.da, c.do === 'bao' ? c.vien : 0); if (p.cam) { g.save(); g.translate(T2[0], T2[1]); p.cam(g, T2[2]); g.restore(); }
  // đầu
  g.save(); g.translate(0, -214 + tho); g.rotate((p.dau || 0) + (m > .1 ? Math.sin(t * 17) * .018 : 0)); g.translate(0, -112 - m * 5); g.scale(1 + m * .015, 1 - m * .012);
  if (!daiToc) tocSau(g, c.toc, c); if (c.toc !== 'non') { elip(g, -126, 12, 20, 26, c.da, 7); elip(g, 124, 12, 16, 24, c.da, 7); }
  const H = 'M-128 -4C-132 -96 -70 -130 0 -130C74 -130 134 -92 128 0C126 44 118 84 84 104C50 120 -44 122 -82 106C-120 88 -126 42 -128 -4Z'; duong(g, H, c.da, 9);
  g.save(); g.clip(new Path2D(H)); g.globalAlpha = .13; duong(g, 'M-140 -20C-118 60 -60 104 60 104L60 140L-150 140Z', '#a0522d'); g.globalAlpha = 1; if (c.ban) { g.globalAlpha = .55; elip(g, -86, 46, 17, 9, '#a8a196', 0, .4); elip(g, 88, -48, 11, 7, '#a8a196'); g.globalAlpha = 1; } g.restore();
  mat(g, p.e || 'vua', m, c, t); tocTruoc(g, c.toc, c); if (c.khuyen) [-122, 126].forEach(x => elip(g, x, 46, 8, 11, c.khuyen, 4)); if (c.tai) { duong(g, 'M126 20C134 60 120 90 100 120', 0, 5, '#fff'); } g.restore(); if (c.gay && !p.cam) { duong(g, `M${T2[0]} ${T2[1] - 24}L${T2[0] + 6} -2`, 0, 17); duong(g, `M${T2[0]} ${T2[1] - 24}L${T2[0] + 6} -2`, 0, 9, '#7a4a22'); elip(g, T2[0], T2[1] - 24, 15, 13, '#e8b42e', 5); }
  if (!sau) { const Q = chi(g, -50 * bung, vaiY, tt[0], tt[1], -1, 52, 50, 28, c.tay, c.gang || c.da, c.do === 'bao' ? c.vien : 0); if (p.camT) { g.save(); g.translate(Q[0], Q[1]); p.camT(g, Q[2]); g.restore(); } }
  g.restore(); g.restore();
}
function voChuoi(g, x, y, s = 1, r = 0) { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); duong(g, 'M-6 -26C-20 -10 -50 -8 -62 8C-40 12 -20 8 -6 -4C-10 10 -8 22 4 30C10 18 12 6 10 -4C24 8 44 12 62 4C48 -8 22 -10 12 -26Z', '#ffd93b', 7); duong(g, 'M-8 -24L-4 -44L10 -44L12 -24Z', '#caa02a', 6); co(g, -4, -10, -24, -2, -44, 4, 4, '#b98a1c'); co(g, 10, -10, 26, -2, 44, 2, 4, '#b98a1c'); g.restore(); }
function lon(g, x, y, s, t, lat) { g.save(); g.translate(x, y); g.globalAlpha = .28; elip(g, 0, 2, 120 * s, 14 * s, '#000'); g.globalAlpha = 1; g.scale(s * (lat ? -1 : 1), s); g.translate(0, -Math.abs(Math.sin(t * 9)) * 6); const D = '#f6a9b4';[-62, -28, 34, 66].forEach((a, i) => { duong(g, `M${a - 12} -50L${a - 11} 0L${a + 13} 0L${a + 12} -50Z`, i % 2 ? D : '#e58d9b', 7); }); elip(g, 0, -88, 104, 62, D, 8); duong(g, `M-100 -100q-26 -6 -20 -24q14 -12 20 4q2 14 -16 10`, 0, 7); g.save(); g.translate(84, -112); g.rotate(Math.sin(t * 6) * .05); duong(g, 'M-34 -36L-44 -78L-4 -52Z', '#e58d9b', 7); duong(g, 'M20 -50L42 -82L46 -36Z', '#e58d9b', 7); elip(g, 4, 0, 56, 52, D, 8); elip(g, 38, 12, 25, 21, '#ef8d9d', 7); elip(g, 31, 12, 4, 7, DEN); elip(g, 47, 12, 4, 7, DEN); elip(g, -4, -14, 7, 9, DEN); elip(g, 26, -16, 7, 9, DEN); elip(g, -6, -17, 2.5, 2.5, '#fff'); elip(g, 24, -19, 2.5, 2.5, '#fff'); co(g, 2, 32, 18, 46, 36, 38, 6); g.restore(); g.restore(); }
