// HD Vẽ Tay – Du Học Hải Dương.
// Trang web chỉ nhận kịch bản và chuyển lệnh; video được dựng trên GitHub Actions và lưu ở mục Releases.
import PAGE from './page.html';
import KC_PAGE from './ke_chuyen.html';
import PH_PAGE from './phim_hay.html';
import KT_PAGE from './kich_tinh.html';
import AM_PAGE from './anime.html';
import SUA_CANH from './sua_canh.html';     // bảng sửa từng cảnh
import MAU_KB from './mau_kich_ban.js';   // ready-made Thế giới khối scripts for the anime page
import CHUNG from './chung.html';           // thanh chuyển phần mềm, lưu vào Ảnh, xem phim trong trang: dùng chung cho mọi trang

const WF = 'render.yml';
const KC_WF = 'ke-chuyen.yml';        // phim người que (kênh Chuyện du học)
const PH_WF = 'phim-hay.yml';         // phim hoạt hình 2D, máy dựng ở kho kenhgt247/Phim-hay
const AM_WF = 'anime.yml';            // phim anime vẽ bằng code, máy dựng ở anime/
const KT_WF = 'kich-tinh.yml';        // phim kịch tính (tổng tài, thần y, xuyên không), máy dựng ở tong_tai/
const DANG_WF = 'dang.yml';           // đăng phim anime lên YouTube / TikTok (anime/dang.py)
// YouTube channels: key = the part after YT_TOKEN_ in the GitHub secret name
const KENH_YT = [{ key: 'BOONG', ten: 'Boong Kể Chuyện' }, { key: 'AHTHIRATHE', ten: 'AH THÌ RA THẾ' }];
const enc = new TextEncoder();

async function sha256(s) {
  const d = await crypto.subtle.digest('SHA-256', enc.encode(s));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}
function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra },
  });
}
const err = (msg, status = 400) => json({ error: msg }, status);
function cookieVal(req, name) {
  const m = (req.headers.get('cookie') || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
  return m ? m[1] : null;
}
async function authed(req, env) {
  return !!env.APP_PASSWORD && cookieVal(req, 'hdvt') === await sha256(env.APP_PASSWORD + '|hdvetay');
}

function gh(env, path, opt = {}) {
  return fetch(`https://api.github.com/repos/${env.REPO}${path}`, {
    ...opt,
    headers: {
      authorization: `Bearer ${env.GH_TOKEN}`, 'user-agent': 'hdvetay', 'x-github-api-version': '2022-11-28',
      accept: 'application/vnd.github+json', ...(opt.headers || {}),
    },
  });
}
async function ghJson(env, path) {
  const r = await gh(env, path);
  return r.ok ? r.json() : null;
}
function b64utf8(s) {
  const bytes = enc.encode(s); let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
// OpenAI JSON helper (uses env.OPENAI_KEY when configured on the Worker)
async function goiOpenAI(env, system, user) {
  if (!env.OPENAI_KEY) return { loi: 'Chưa cấu hình OPENAI_KEY' };
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${env.OPENAI_KEY}` },
    body: JSON.stringify({
      model: env.OPENAI_MODEL || 'gpt-4o-mini',
      temperature: 0.1,
      response_format: { type: 'json_object' },
      messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
    }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) return { loi: String(d.error?.message || r.status).slice(0, 160) };
  const t = String(d.choices?.[0]?.message?.content || '').normalize('NFC');
  return t ? { t } : { loi: 'OpenAI trả về rỗng' };
}
const ALLOW_CU_AI = new Set(['chỉ tay','che miệng','đưa tay','khoanh tay','chống nạnh','giơ tay','vẫy tay','ôm đầu','cúi chào','quỳ','ngồi','run','té ngửa','nhảy','gọi điện','xem điện thoại','bê bát','ăn','gật đầu','lắc đầu','nhảy mừng','suy nghĩ','lau nước mắt','lau mồ hôi','vỗ tay','làm việc','ôm','chắp tay','ném','ném lên','trèo','đạp','ngủ gật','tát','thở dài','quay lưng','đấm','đẩy','ngã','chạy','đi']);
const ALLOW_E_AI = new Set(['cuoi','gian','ngac','buon','khoc','het','vua','lanh','n','chong','tim','ngai','ngu','dien','uam']);
const ALLOW_GOC_AI = new Set(['rong','trung','can']);

// Validate the whole-script story plan strictly: only known cast / pets / catalog ids / poses / faces / line and scene indexes survive
const KH_MU_AI = [0, 4, 8, 16, 512, 1024];
function locKeHoach(raw, ctx) {
  let o = null;
  try { const c = String(raw || '').replace(/```json|```/gi, '').trim(), a = c.indexOf('{'), b = c.lastIndexOf('}'); o = JSON.parse(a >= 0 && b > a ? c.slice(a, b + 1) : c); } catch { return null; }
  if (!o || typeof o !== 'object') return null;
  const k = x => String(x || '').normalize('NFC').toLowerCase().trim(), arr = x => Array.isArray(x) ? x : [];
  const castMap = new Map(ctx.cast.map(n => [k(n), n])), ten = x => castMap.get(k(x)) || null;
  const mau = x => /^#[0-9a-f]{6}$/i.test(String(x || '')) ? String(x).toLowerCase() : undefined;
  const props = new Set(ctx.props), dung = new Set(ctx.dung), kh = { vai: {}, thu: [], do: [], canh: [], dong: [] };
  for (const [n0, v] of Object.entries(o.vai && typeof o.vai === 'object' ? o.vai : {})) {
    const n = ten(n0); if (!n || !v) continue; const q = {};
    if (v.mu !== undefined && KH_MU_AI.includes(+v.mu)) q.mu = +v.mu; if (mau(v.mau)) q.mau = mau(v.mau); if ([0, 1, 2].includes(+v.kinh) && v.kinh !== undefined) q.kinh = +v.kinh;
    if (Object.keys(q).length) kh.vai[n] = q;
  }
  for (const t of arr(o.thu).slice(0, 3)) { const nm = String(t?.ten || '').trim().slice(0, 30); if (nm && !ten(nm) && !kh.thu.some(x => k(x.ten) === k(nm))) kh.thu.push({ ten: nm, loai: t.loai === 'meo' ? 'meo' : 'cho', chu: ten(t.chu) }); }
  const petMap = new Map(kh.thu.map(t => [k(t.ten), t.ten])), ai = x => ten(x) || petMap.get(k(x)) || null;
  const ma = new Set();
  for (const d of arr(o.do).slice(0, 12)) {
    const m = String(d?.ma || '').trim().slice(0, 30); if (!m || ma.has(m)) continue; const q = { ma: m, ten: String(d.ten || m).slice(0, 40), chu: ai(d.chu) };
    if (+d.mu && KH_MU_AI.includes(+d.mu)) q.mu = +d.mu; else if (props.has(String(d.id))) q.id = String(d.id); else continue;
    if (mau(d.mau)) q.mau = mau(d.mau); ma.add(m); kh.do.push(q);
  }
  for (const c of arr(o.canh)) { const ci = Math.round(+c?.c); if (!(ci >= 0 && ci < ctx.nCanh)) continue; const dat = arr(c.dat).map(String).filter(id => dung.has(id)).slice(0, 4); if (dat.length) kh.canh.push({ c: ci, dat }); }
  for (const l of arr(o.dong)) {
    const i = Math.round(+l?.i); if (!(i >= 0 && i < ctx.nLoi)) continue; const q = { i };
    const khung = [...new Set(arr(l.khung).map(ten).filter(Boolean))].slice(0, 3); if (khung.length) q.khung = khung;
    const dien = arr(l.dien).map(d => ({ ai: ten(d?.ai), cu: ALLOW_CU_AI.has(d?.cu) ? d.cu : null, e: ALLOW_E_AI.has(d?.e) ? d.e : null })).filter(d => d.ai && (d.cu || d.e)); if (dien.length) q.dien = dien;
    if (['mua', 'gio', 'nang', 'khong'].includes(l.troi)) q.troi = l.troi; if (l.the === 0 || l.the === false) q.the = 0;
    const d2 = arr(l.do).map(x => ({ ma: String(x?.ma || ''), o: ['dau', 'tay', 'bay', 'dat'].includes(x?.o) ? x.o : null, ai: ai(x?.ai), ...(x?.tam ? { tam: 1 } : {}) })).filter(x => ma.has(x.ma) && x.o && (x.o === 'dat' || x.ai));
    if (d2.length) q.do = d2; if (Object.keys(q).length > 1) kh.dong.push(q);
  }
  return kh;
}
// Validate & filter LLM director/prop labels strictly against the available prop catalog, poses, expressions, and cast list
function locNhanAI(raw, propIds, cast) {
  let obj = null;
  try {
    const clean = String(raw || '').replace(/```json|```/gi, '').trim();
    const s = clean.indexOf('{'), e = clean.lastIndexOf('}');
    obj = JSON.parse(s >= 0 && e > s ? clean.slice(s, e + 1) : clean);
  } catch { return null; }
  const arr = Array.isArray(obj) ? obj : Array.isArray(obj?.nhan) ? obj.nhan : null;
  if (!arr) return null;
  const allow = new Set(propIds);
  const castMap = new Map(cast.map(n => [String(n).normalize('NFC').toLowerCase().trim(), n]));
  const matchAi = x => castMap.get(String(x || '').normalize('NFC').toLowerCase().trim()) || null;
  const out = [];
  for (const item of arr) {
    const idx = Number(item?.i);
    if (!Number.isInteger(idx) || idx < 0) continue;
    const cam = (Array.isArray(item.cam) ? item.cam : [])
      .map(c => ({ ai: matchAi(c?.ai), id: String(c?.id || '') }))
      .filter(c => c.ai && allow.has(c.id));
    const bay = (Array.isArray(item.bay) ? item.bay : [])
      .map(b => ({
        id: String(b?.id || ''),
        ai: matchAi(b?.ai),
        k: ['bay', 'roi', 'de'].includes(b?.k) ? b.k : 'bay',
        sz: Math.max(0.12, Math.min(6, Number(b?.sz) || 0.4)),
        so: Math.max(1, Math.min(4, Math.round(Number(b?.so) || 1))),
        tu: ['cuaso', 'duoi', 'ben'].includes(b?.tu) ? b.tu : 'ben',
        nem: matchAi(b?.nem),
      }))
      .filter(b => b.ai && allow.has(b.id));
    const dien = (Array.isArray(item.dien) ? item.dien : [])
      .map(d => {
        const ai = matchAi(d?.ai);
        const cu = String(d?.cu || '').normalize('NFC').toLowerCase().trim();
        const e = String(d?.e || '').trim();
        const nhin = matchAi(d?.nhin);
        return { ai, cu: ALLOW_CU_AI.has(cu) ? cu : null, e: ALLOW_E_AI.has(e) ? e : null, nhin };
      })
      .filter(d => d.ai && (d.cu || d.e || d.nhin));
    const goc = ALLOW_GOC_AI.has(String(item?.goc || '').trim()) ? String(item.goc).trim() : null;
    if (cam.length || bay.length || dien.length || goc) {
      const rec = { i: idx, cam, bay };
      if (dien.length) rec.dien = dien;
      if (goc) rec.goc = goc;
      out.push(rec);
    }
  }
  return out;
}
// AI miễn phí của Cloudflare: thử lần lượt từng mô hình, chỉ nhận câu trả lời đúng dạng
async function goiAI(env, lenh, dung) {
  let loi = '';
  for (const [m, o] of [['@cf/openai/gpt-oss-120b', { input: lenh, reasoning: { effort: 'medium' } }], ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', { messages: [{ role: 'user', content: lenh }], max_tokens: 3000 }]]) {
    try {
      const r = await env.AI.run(m, o);
      const t = String((typeof r === 'string' ? r : typeof r.response === 'string' ? r.response : r.output_text || r.choices?.[0]?.message?.content || (r.output || []).filter(x => x.type === 'message' || !x.type).flatMap(x => x.content || []).map(x => x.text || '').join('\n')) || '').normalize('NFC');
      if (dung(t)) return { t };
      loi = 'AI trả lời sai dạng';
    } catch (e) { loi = String(e && e.message || e).slice(0, 160); }
  }
  return { loi };
}
async function rawFile(env, path) {
  return gh(env, `/contents/${path}`, { headers: { accept: 'application/vnd.github.raw' } });
}

// ---------- Claude viết kịch bản (cần CLAUDE_KEY) ----------
// Claude không nhận yêu cầu từ vài nơi (vd máy chủ Hồng Kông gần Việt Nam) -> gọi qua Durable Object đặt ở Mỹ
export class AiProxy {
  constructor(state, env) { this.env = env; }
  async fetch(req) {
    const { body } = await req.json();
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST', body,
      headers: { 'content-type': 'application/json', 'x-api-key': this.env.CLAUDE_KEY, 'anthropic-version': '2023-06-01' },
    });
    return new Response(await r.text(), { status: r.status, headers: { 'content-type': 'application/json' } });
  }
}
function claudeFetch(env, body) {
  if (env.AIPROXY) {
    const stub = env.AIPROXY.get(env.AIPROXY.idFromName('ai-wnam'), { locationHint: 'wnam' });
    return stub.fetch('https://proxy/', { method: 'POST', body: JSON.stringify({ body: JSON.stringify(body) }) });
  }
  return fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST', body: JSON.stringify(body),
    headers: { 'content-type': 'application/json', 'x-api-key': env.CLAUDE_KEY, 'anthropic-version': '2023-06-01' },
  });
}
const OFFICIAL = ['roc-taiwan.org', 'studyintaiwan.org', 'edu.tw', 'gov.tw', 'go.kr', 'ac.kr', 'gov.vn', 'mofa.go.kr', 'studyinkorea.go.kr', 'hikorea.go.kr'];
async function claudeWrite(env, system, user) {
  const tool = { type: 'web_search_20250305', name: 'web_search', max_uses: 6 };
  let domains = true;
  const blocks = [];
  const call = async (messages, extra = {}) => {
    for (let k = 0; k < 2; k++) {
      const r = await claudeFetch(env, { model: 'claude-sonnet-5-5', max_tokens: 12000, system, messages,
        tools: [domains ? { ...tool, allowed_domains: OFFICIAL } : tool], ...extra });
      const d = await r.json().catch(() => ({}));
      if (r.ok) return d;
      const msg = (d.error && d.error.message) || ('Claude lỗi ' + r.status);
      if (r.status === 400 && domains && /domain/i.test(msg)) { domains = false; continue; }
      if (/credit|balance/i.test(msg)) throw new Error('Tài khoản Claude API đã hết tiền nạp (Claude Console → Billing).');
      if (/web search/i.test(msg)) throw new Error('Cần bật Web search trong Claude Console → Settings.');
      throw new Error(msg);
    }
    throw new Error('Claude từ chối danh sách trang chính thức');
  };
  for (let step = 0; step < 5; step++) {
    const msgs = blocks.length ? [{ role: 'user', content: user }, { role: 'assistant', content: blocks }] : [{ role: 'user', content: user }];
    const d = await call(msgs);
    blocks.push(...(d.content || []));
    if (d.stop_reason !== 'pause_turn') break;
  }
  const textOf = () => blocks.filter(b => b.type === 'text').map(b => b.text).join('');
  if (!/```/.test(textOf())) {
    const d = await call([{ role: 'user', content: user }, { role: 'assistant', content: blocks },
      { role: 'user', content: 'Bạn đã tra đủ. Viết NGAY kịch bản trong một khối ``` theo đúng định dạng, không tìm thêm.' }], { tool_choice: { type: 'none' } });
    blocks.push(...(d.content || []));
  }
  const text = textOf();
  const m = text.match(/```[a-z]*\n?([\s\S]*?)```/);
  const script = (m ? m[1] : text).trim();
  const sources = [];
  for (const b of blocks) if (b.type === 'text') for (const c of (b.citations || [])) if (c.url && !sources.includes(c.url)) sources.push(c.url);
  return { script, sources };
}

// ---------- danh sách video: chỉ hiện video làm trong 2 ngày gần đây, video cũ tự ẩn (không xoá). Thêm ?het=1 để xem hết. ----------
// Dùng published_at (lúc dựng xong). created_at của GitHub là ngày của bản mã nguồn, không phải ngày làm video.
const GIU_NGAY = 2;
async function dsPhim(env, url, dau, mon) {
  const het = url.searchParams.get('het') === '1', han = Date.now() - GIU_NGAY * 864e5, items = []; let an = 0;
  for (let trang = 1; trang <= (het ? 5 : 1); trang++) {
    const rels = await ghJson(env, `/releases?per_page=100&page=${trang}`) || [];
    for (const r of rels) {
      if (!r.tag_name.startsWith(dau)) continue;
      let info = {}; try { info = JSON.parse(r.body || '{}'); } catch (e) { /* bỏ qua */ }
      if (!info.ok) continue;
      const at = r.published_at || r.created_at;
      if (!het && Date.parse(at) < han) { an++; continue; }
      items.push({ id: r.tag_name.slice(dau.length), title: info.title, seconds: info.seconds, at, script: info.script || '', ...mon(info, r) });
    }
    if (rels.length < 100) break;
  }
  items.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  return { items, an };
}

// ---------- chép lời video (TikTok / Facebook / YouTube) qua Supadata (cần SUPADATA_KEY) ----------
// Video dài: Supadata trả mã việc, trang web tự hỏi lại vài giây một lần nên không bị giới hạn thời gian chờ của máy chủ.
const supadata = (env, path) => fetch('https://api.supadata.ai/v1/transcript' + path, { headers: { 'x-api-key': env.SUPADATA_KEY } });
function loiSupadata(ma, d) {
  if (ma === 404) return 'Không tìm thấy video (riêng tư hoặc đã xoá).';
  if (ma === 403) return 'Video bị giới hạn, cần đăng nhập mới xem được.';
  if (ma === 206) return 'Video này không có lời nói để lấy.';
  if (ma === 401) return 'Khoá Supadata sai.';
  if (ma === 402 || ma === 429) return 'Hết lượt lấy lời miễn phí tháng này, hoặc bấm quá nhanh (Supadata).';
  const m = d && (d.message || d.details || (d.error && d.error.message) || d.error);
  return 'Không lấy được lời video này' + (m ? ': ' + (typeof m === 'string' ? m : JSON.stringify(m)).slice(0, 200) : ' (lỗi ' + ma + ').');
}
function gonLoi(c) {
  const text = (Array.isArray(c) ? c.map(x => x.text).join(' ') : String(c || '')).replace(/\s+/g, ' ').trim();
  if (text.length < 20) throw new Error('Video này gần như không có lời nói.');
  return { text: text.slice(0, 60000) };
}
async function getTranscript(env, link) {
  const r = await supadata(env, '?text=true&mode=auto&lang=vi&url=' + encodeURIComponent(link));
  const d = await r.json().catch(() => ({}));
  if (r.status === 202 && d.jobId) return { job: String(d.jobId) };
  if (!r.ok || r.status === 206) throw new Error(loiSupadata(r.status, d));
  return gonLoi(d.content);
}
async function hoiTranscript(env, job) {
  const r = await supadata(env, '/' + encodeURIComponent(job));
  const d = await r.json().catch(() => ({}));
  if (r.status === 429 || r.status >= 500) return { job };          // bận tạm thời: lát hỏi lại
  if (!r.ok) throw new Error(loiSupadata(r.status, d));
  if (d.status === 'failed') throw new Error(loiSupadata(500, d));
  if (d.status && d.status !== 'completed') return { job };
  return gonLoi(d.content);
}

// ---------- dữ liệu cho trang: danh sách hình + từ khoá + từ điển phát âm ----------
let KHO_MEMO = null;
async function khoData(env) {
  if (KHO_MEMO && Date.now() - KHO_MEMO.t < 300000) return KHO_MEMO.d;
  const [list, kw] = await Promise.all([ghJson(env, '/contents/engine/assets/kho'), rawFile(env, 'engine/assets/kho/_tu_khoa.json')]);
  const names = (list || []).map(f => f.name).filter(n => n.endsWith('.png')).map(n => n.slice(0, -4));
  const dirs = (await ghJson(env, '/contents/engine/assets/truong') || []).filter(f => f.type === 'dir').map(f => f.name);
  const truong = {};
  await Promise.all(dirs.map(async id => {
    const files = await ghJson(env, `/contents/engine/assets/truong/${id}`) || [];
    truong[id] = files.map(f => f.name).filter(n => /\.(jpe?g|png|webp)$/i.test(n));
  }));
  const d = { names, meta: kw.ok ? await kw.json() : {}, truong };
  KHO_MEMO = { t: Date.now(), d };
  return d;
}
async function phatAm(env) {
  const r = await gh(env, '/contents/engine/phat_am.json');
  if (!r.ok) return { map: {}, sha: null };
  const j = await r.json();
  const txt = new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\n/g, '')), c => c.charCodeAt(0)));
  return { map: JSON.parse(txt), sha: j.sha };
}


// ---------- PHIM HAY (phim hoạt hình 2D) ----------
// Máy dựng, ảnh nhân vật có sẵn và bối cảnh nằm ở kho công khai kenhgt247/Phim-hay (thư mục phim3).
// Nhân vật anh tự thêm trên trang web lưu ở phim_hay/nhan_vat trong kho này.
const PH_POSES = ['bình thường', 'vẫy tay', 'chỉ tay', 'tức giận', 'lo lắng', 'ngạc nhiên', 'cười', 'điện thoại', 'suy nghĩ'];
const PH_MOTIONS = ['nhẹ nhàng', 'gật đầu', 'lắc đầu', 'nghiêng đầu', 'giật mình', 'nhún vai', 'cúi đầu', 'nhấn mạnh'];
const PH_SCENES = ['Sân bay B7', 'Sân nhà', 'Phòng khách', 'Bếp nhà', 'Phòng ngủ', 'Băng chuyền hành lý', 'Máy bay', 'Đại học', 'Lớp học',
  'Thư viện', 'Ký túc xá', 'Văn phòng du học', 'Căng tin', 'Chợ đêm', 'Nhà hàng', 'Bếp nhà hàng', 'Cửa hàng tiện lợi', 'Tàu điện',
  'Đường phố', 'Bệnh viện', 'Ngân hàng', 'Công viên', 'Đón taxi', 'Lễ tốt nghiệp', 'Chợ Tết'];
const PH_BRAND = 'BÙI VĂN BẮC / CHUYỆN DU HỌC';
const PH_USER = 'phim_hay/nhan_vat';
function phRaw(env, path) {
  return fetch(`https://raw.githubusercontent.com/kenhgt247/Phim-hay/${env.PH_REF || 'main'}/phim3/${path}`, { cf: { cacheTtl: 300 } });
}
function phSlug(name) {
  return String(name).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40) || 'nhan_vat';
}
async function phUserList(env) {
  const r = await gh(env, `/contents/${PH_USER}/nhan_vat.json`);
  if (!r.ok) return { list: [], sha: null };
  const j = await r.json();
  try {
    const txt = new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\n/g, '')), c => c.charCodeAt(0)));
    const list = JSON.parse(txt);
    return { list: Array.isArray(list) ? list : [], sha: j.sha };
  } catch (e) { return { list: [], sha: j.sha }; }
}
// Cùng thứ tự với kho.py: nhân vật có sẵn trước, rồi nhân vật tự thêm, bỏ tên trùng.
async function phCatalog(env) {
  const [r, user] = await Promise.all([phRaw(env, 'nhan_vat.json'), phUserList(env)]);
  if (!r.ok) throw new Error('Không đọc được nhan_vat.json từ kho Phim-hay (' + r.status + '). Hãy gộp yêu cầu Phim Hay 4.1 vào nhánh chính.');
  const base = await r.json();
  const voices = base.giong.map(g => g.vieneu), seen = new Set(), items = [];
  const vIndex = g => typeof g === 'string' ? Math.max(0, voices.findIndex(v => v.toLowerCase() === g.toLowerCase())) : Math.min(Math.max(+g || 0, 0), voices.length - 1);
  for (const nv of base.nhan_vat) items.push({ ...nv, tu_them: false });
  for (const nv of user.list) if (nv && nv.ten && nv.anh && Array.isArray(nv.mieng) && nv.mieng.length === 9) items.push({ ...nv, tu_them: true });
  const list = items.filter(nv => !seen.has(nv.ten) && seen.add(nv.ten)).map(nv => ({ ...nv, giong: vIndex(nv.giong) }));
  return { base, user, list, voices };
}
async function phSaveUser(env, list, sha, message) {
  const r = await gh(env, `/contents/${PH_USER}/nhan_vat.json`, { method: 'PUT', body: JSON.stringify({ message, content: b64utf8(JSON.stringify(list, null, 1)), sha: sha || undefined }) });
  if (!r.ok) throw new Error('Không lưu được danh sách nhân vật: ' + r.status);
}

// ---------- trạng thái một video ----------
async function status(env, id, loai = 'job', wf = WF) {
  const rel = await ghJson(env, `/releases/tags/${loai}-${id}`);
  if (rel) {
    let info = {};
    try { info = JSON.parse(rel.body || '{}'); } catch (e) { info = {}; }
    const mp4 = (rel.assets || []).find(a => a.name.endsWith('.mp4'));
    if (info.ok && mp4) return { state: 'xong', info, name: mp4.name };
    return { state: 'loi', error: info.error || 'Máy dựng báo lỗi.' };
  }
  const runs = await ghJson(env, `/actions/workflows/${wf}/runs?per_page=20`);
  const run = (runs && runs.workflow_runs || []).find(r => (r.display_title || '') === `${loai} ${id}`);
  if (!run) return { state: 'cho' };
  if (run.status === 'completed' && run.conclusion !== 'success') {
    // máy chưa chạy bước nào = GitHub chặn tài khoản (thường do thanh toán), không phải lỗi phần mềm
    const js = await ghJson(env, `/actions/runs/${run.id}/jobs`);
    if (js && js.jobs && js.jobs.length && js.jobs.every(j => j.conclusion === 'failure' && !(j.steps || []).length))
      return { state: 'loi', error: 'GitHub chưa cho máy dựng chạy, thường do thẻ thanh toán bị từ chối. Kịch bản của anh không sai. Mở mục Billing trên GitHub để xử lý rồi dựng lại.', url: 'https://github.com/settings/billing' };
    return { state: 'loi', error: run.conclusion === 'startup_failure' || run.conclusion === 'failure' && !run.run_started_at
      ? 'GitHub Actions không chạy được (kho riêng tư cần thanh toán, hãy đặt kho ở chế độ Public).'
      : 'Máy dựng gặp lỗi. Mở mục Actions trên GitHub để xem chi tiết.', url: run.html_url };
  }
  return { state: run.status === 'queued' ? 'cho' : 'dang', url: run.html_url, since: run.run_started_at || run.created_at };
}

// ---------- đăng YouTube / TikTok: kiểm tra bài đăng, gửi cho dang.yml, đọc kết quả ----------
const YT_PRIVACY = ['private', 'unlisted', 'public'];
const TT_PRIVACY = ['SELF_ONLY', 'MUTUAL_FOLLOW_FRIENDS', 'FOLLOWER_OF_CREATOR', 'PUBLIC_TO_EVERYONE'];
const chuoi = (v, n) => String(v ?? '').slice(0, n);
function kiemDang(d) {
  const loi = [], y = d.youtube || {}, t = d.tiktok || {};
  const nen = (Array.isArray(d.nen) ? d.nen : []).filter(x => x === 'youtube' || x === 'tiktok');
  if (!nen.length) loi.push('Chọn ít nhất một nơi đăng.');
  const kenh = String(d.kenh || KENH_YT[0].key).toUpperCase();
  if (!/^[A-Z0-9_]{1,30}$/.test(kenh)) loi.push('Kênh YouTube không hợp lệ.');
  const title = String(y.title || '').replace(/\s+/g, ' ').trim(), desc = String(y.description || '');
  if (nen.includes('youtube')) {
    if ([...title].length > 100) loi.push(`Tiêu đề YouTube dài ${[...title].length} ký tự, tối đa 100.`);
    if (enc.encode(desc).length > 5000) loi.push('Mô tả YouTube quá 5000 byte.');
  }
  const caption = String(t.caption || '');
  if (nen.includes('tiktok') && caption.length > 2200) loi.push(`Chú thích TikTok dài ${caption.length} ký tự, tối đa 2200.`);
  const yp = YT_PRIVACY.includes(y.privacy) ? y.privacy : 'private', tp = TT_PRIVACY.includes(t.privacy) ? t.privacy : 'SELF_ONLY';
  // posting publicly is never a default: the page asks first and sends cong_khai: true
  if (((nen.includes('youtube') && yp === 'public') || (nen.includes('tiktok') && tp === 'PUBLIC_TO_EVERYONE' && t.che_do === 'dang')) && d.cong_khai !== true && !d.thu)
    loi.push('Đăng công khai cần anh xác nhận.');
  let publishAt = '';
  // YouTube publishAt turns a private video public at that time, so it only goes with a confirmed public post
  if (y.publishAt && yp !== 'public') loi.push('Hẹn giờ nghĩa là tới giờ video tự công khai: chọn Hiển thị Công khai.');
  else if (y.publishAt) { const x = Date.parse(y.publishAt); if (!(x > Date.now() + 60e3)) loi.push('Giờ hẹn đăng phải ở tương lai.'); else publishAt = new Date(x).toISOString(); }
  const tags = (Array.isArray(y.tags) ? y.tags : String(y.tags || '').split(',')).map(x => chuoi(x, 100).replace(/[<>#]/g, '').trim()).filter(Boolean).slice(0, 40);
  return { loi, kenh, dang: { nen, youtube: { title, description: desc, tags, privacy: yp, ...(publishAt ? { publishAt } : {}) }, tiktok: { caption, che_do: t.che_do === 'dang' ? 'dang' : 'nhap', privacy: tp } } };
}
// auto-post after render: only where and how; the text is generated from the script in dang.yml. Never public.
function tuDang(x) {
  const nen = (Array.isArray(x.nen) ? x.nen : []).filter(v => v === 'youtube' || v === 'tiktok');
  const kenh = String(x.kenh || KENH_YT[0].key).toUpperCase().replace(/[^A-Z0-9_]/g, '').slice(0, 30) || KENH_YT[0].key;
  return { tu_dong: true, kenh, nen: nen.length ? nen : ['youtube'], youtube: { privacy: x.yt_privacy === 'unlisted' ? 'unlisted' : 'private' }, tiktok: { che_do: 'nhap' } };
}
async function cauHinhDang(env) {
  // secret names only (never values); needs a token allowed to read Actions secrets, otherwise "unknown"
  const s = await ghJson(env, '/actions/secrets?per_page=100');
  const ten = s && s.secrets ? new Set(s.secrets.map(x => x.name)) : null, co = n => ten ? ten.has(n) : null;
  return { kenh: KENH_YT.map(k => ({ ...k, co: co('YT_TOKEN_' + k.key) })), tiktok: ten ? co('TIKTOK_SECRET') && co('TIKTOK_TOKEN') : null };
}
async function docAsset(env, asset) {
  const r = await gh(env, `/releases/assets/${asset.id}`, { headers: { accept: 'application/octet-stream' }, redirect: 'manual' });
  const loc = r.headers.get('location');
  const src = loc ? await fetch(loc) : r;
  return src.ok ? src.text() : null;
}
async function trangThaiDang(env, id) {
  const [rel, runs] = await Promise.all([ghJson(env, `/releases/tags/am-${id}`), ghJson(env, `/actions/workflows/${DANG_WF}/runs?per_page=30`)]);
  const run = (runs && runs.workflow_runs || []).find(r => (r.display_title || '') === `dang ${id}`);
  const a = rel && (rel.assets || []).find(x => x.name === 'dang.json');
  let lan = [];
  if (a) { try { lan = JSON.parse(await docAsset(env, a) || '{}').lan || []; } catch (e) { lan = []; } }
  const moi = lan[0] || null;
  if (run && run.status !== 'completed') return { state: run.status === 'queued' ? 'cho' : 'dang', url: run.html_url, lan };
  if (run && run.conclusion !== 'success' && (!moi || Date.parse(moi.luc) < Date.parse(run.created_at)))
    return { state: 'loi', error: 'Máy đăng gặp lỗi. Mở mục Actions trên GitHub để xem chi tiết.', url: run.html_url, lan };
  return { state: moi ? 'xong' : 'chua', lan };
}

async function videoProxy(req, env, id, dl, loai = 'job') {
  const rel = await ghJson(env, `/releases/tags/${loai}-${id}`);
  const ngang = String(dl).startsWith('ngang'), la169 = a => a.name.endsWith('_ngang_16x9.mp4');
  const asset = rel && (rel.assets || []).find(a => dl === 'bia_ngang' ? a.name === 'bia_ngang.jpg' : dl === 'bia' ? a.name.endsWith('.jpg') : a.name.endsWith('.mp4') && la169(a) === ngang);
  if (!asset) return new Response('Chưa có video', { status: 404 });
  const r = await gh(env, `/releases/assets/${asset.id}`, { headers: { accept: 'application/octet-stream' }, redirect: 'manual' });
  const loc = r.headers.get('location');
  const range = req.headers.get('range');
  const src = loc ? await fetch(loc, { headers: range ? { range } : {} }) : r;
  const h = new Headers({ 'content-type': String(dl).startsWith('bia') ? 'image/jpeg' : 'video/mp4', 'accept-ranges': 'bytes', 'cache-control': 'private, max-age=86400' });
  for (const k of ['content-length', 'content-range', 'etag', 'last-modified']) { const v = src.headers.get(k); if (v) h.set(k, v); }
  if (dl === '1' || dl === 'ngang_tai') h.set('content-disposition', `attachment; filename="${asset.name.replace(/[^A-Za-z0-9_.-]/g, '_')}"`);
  return new Response(src.body, { status: src.status === 206 ? 206 : 200, headers: h });
}

const trang = h => new Response(h.replace(/(<\/body>\s*)?<\/html>\s*$/, () => CHUNG + SUA_CANH + '</body></html>'), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname;
    if (p === '/' || p === '/index.html') {
      return trang(PAGE);
    }
    if (p === '/phim-hay' || p === '/phim-hay/') {
      return trang(PH_PAGE);
    }
    if (p === '/anime' || p === '/anime/') {
      return trang(AM_PAGE);
    }
    if (p === '/mau-kb.js') {
      return new Response('window.MAU_KB=' + JSON.stringify(MAU_KB) + ';', { headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'public, max-age=300' } });
    }
    if (p === '/kich-tinh' || p === '/kich-tinh/') {
      return trang(KT_PAGE);
    }
    if (p === '/ke-chuyen/mot-nguoi' || p === '/ke-chuyen/mot-nguoi/') {   // chuyện du học, một người kể: dùng máy của Kịch tính, câu lệnh riêng
      return trang(KT_PAGE.replace('<style>', '<script>window.DH=1</script><style>'));
    }
    if (p === '/ke-chuyen' || p === '/ke-chuyen/') {
      return trang(KC_PAGE);
    }
    // ---------- biểu tượng ứng dụng (thêm vào màn hình chính) ----------
    if (p === '/apple-touch-icon.png' || p === '/apple-touch-icon-precomposed.png' || p === '/icon-180.png' || p === '/icon-512.png' || p === '/favicon.ico') {
      const r = await rawFile(env, `engine/assets/app_icon_${p === '/icon-512.png' ? 512 : 180}.png`);
      return new Response(r.body, { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400' } });
    }
    if (p === '/manifest.webmanifest') {
      return new Response(JSON.stringify({
        name: 'HD Vẽ Tay – Du Học Hải Dương', short_name: 'Vẽ Tay', start_url: '/', scope: '/', display: 'standalone',
        background_color: '#f7f3e9', theme_color: '#2046aa', lang: 'vi',
        icons: [{ src: '/icon-180.png', sizes: '180x180', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }],
      }), { headers: { 'content-type': 'application/manifest+json', 'cache-control': 'public, max-age=3600' } });
    }
    if (p === '/api/login' && req.method === 'POST') {
      const { pw } = await req.json().catch(() => ({}));
      if (!env.APP_PASSWORD || pw !== env.APP_PASSWORD) return err('Sai mật khẩu', 401);
      const v = await sha256(env.APP_PASSWORD + '|hdvetay');
      return json({ ok: true }, 200, { 'set-cookie': `hdvt=${v}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax` });
    }
    if (!await authed(req, env)) {
      if (p.startsWith('/api/') || p.startsWith('/img/')) return err('Cần đăng nhập', 401);
      return new Response('Không tìm thấy', { status: 404 });
    }
    try {
      // ---------- PHIM HAY ----------
      if (p === '/api/ph/catalog') {
        const { base, list, voices } = await phCatalog(env);
        const teller = Math.max(0, list.findIndex(nv => nv.nguoi_ke));
        return json({
          actor: list.map(nv => nv.ten), voices, piper: base.giong.map(g => g.piper), default_cast: list.map(nv => nv.giong),
          added: list.filter(nv => nv.tu_them).map(nv => nv.ten), teller, walker: list.map(nv => !!nv.di_bo),
          pose: PH_POSES, motion: PH_MOTIONS, scene: PH_SCENES, brand: PH_BRAND,
        });
      }
      let ph = p.match(/^\/ph\/nv\/(\d{1,3})\.png$/);
      if (ph) {
        const { list } = await phCatalog(env);
        const nv = list[+ph[1]];
        if (!nv) return new Response('Không có', { status: 404 });
        const r = nv.tu_them ? await rawFile(env, `${PH_USER}/${nv.anh}`) : await phRaw(env, 'assets/' + nv.anh);
        if (!r.ok) return new Response('Không có', { status: 404 });
        return new Response(r.body, { headers: { 'content-type': 'image/png', 'cache-control': 'private, max-age=600' } });
      }
      ph = p.match(/^\/ph\/canh\/(\d{1,2})\.jpg$/);
      if (ph && +ph[1] < PH_SCENES.length) {
        const r = await phRaw(env, `assets/canh/${+ph[1]}.jpg`);
        if (!r.ok) return new Response('Không có', { status: 404 });
        return new Response(r.body, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=604800' } });
      }
      if (p === '/ph/mau.txt') {
        const r = await phRaw(env, 'MAU.txt');
        return new Response(r.ok ? r.body : '', { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'private, max-age=300' } });
      }
      if (p === '/api/ph/tao' && req.method === 'POST') {
        const d = await req.json();
        const script = String(d.script || '');
        if (script.trim().length < 10) return err('Kịch bản quá ngắn.');
        if (script.length > 45000) return err('Kịch bản quá dài.');
        const giong = {};
        for (const [k, v] of Object.entries(d.giong || {}).slice(0, 60)) giong[String(k).slice(0, 30)] = String(v).slice(0, 40);
        const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const job = JSON.stringify({
          id, script, voice: d.voice === 'piper' ? 'piper' : 'vieneu', khung: ['doc', 'ngang', 'ca_hai'].includes(d.khung) ? d.khung : 'doc',
          hd: d.hd !== false, music: ['tắt', 'ấm áp', 'căng thẳng', 'bí ẩn', 'buồn'].includes(d.music) ? d.music : 'ấm áp',
          intro: !!d.intro, subs: d.subs !== false, kenh: String(d.kenh ?? '').slice(0, 60), giong,
        });
        if (job.length > 60000) return err('Kịch bản quá dài.');
        const r = await gh(env, `/actions/workflows/${PH_WF}/dispatches`, { method: 'POST', body: JSON.stringify({ ref: 'main', inputs: { job_id: id, job, ph_ref: env.PH_REF || 'main' } }) });
        if (!r.ok) return err('GitHub không nhận lệnh dựng (' + r.status + '): ' + (await r.text()).slice(0, 200), 502);
        return json({ ok: true, id });
      }
      ph = p.match(/^\/api\/ph\/trangthai\/([a-z0-9]+)$/);
      if (ph) return json(await status(env, ph[1], 'ph', PH_WF));
      ph = p.match(/^\/ph\/v\/([a-z0-9]+)(?:\/(tai|ngang|ngang_tai))?$/);
      if (ph) return videoProxy(req, env, ph[1], ph[2] === 'tai' ? '1' : ph[2] || '', 'ph');
      if (p === '/api/ph/ds') return json(await dsPhim(env, new URL(req.url), 'ph-', i => ({ ngang: !!i.file_ngang, khung: i.khung })));
      if (p === '/api/ph/xoa' && req.method === 'POST') {
        const id = String((await req.json()).id || '').replace(/[^a-z0-9]/g, '');
        const rel = id && await ghJson(env, `/releases/tags/ph-${id}`);
        if (rel) {
          await gh(env, `/releases/${rel.id}`, { method: 'DELETE' });
          await gh(env, `/git/refs/tags/ph-${id}`, { method: 'DELETE' });
        }
        return json({ ok: true });
      }
      if (p === '/api/ph/them-nv' && req.method === 'POST') {
        const d = await req.json();
        const ten = String(d.ten || '').split(/\s+/).join(' ').trim();
        if (!/^[\p{L}\p{N} ]{1,20}$/u.test(ten)) return err('Tên nhân vật 1–20 chữ, không dùng ký hiệu.');
        const { base, user, voices } = await phCatalog(env);
        const taken = base.nhan_vat.flatMap(nv => [nv.ten, ...(nv.goi_khac || [])]).map(n => n.toLowerCase());
        if (taken.includes(ten.toLowerCase())) return err('Tên này trùng nhân vật có sẵn.');
        if (!voices.includes(d.giong)) return err('Chọn giọng cho nhân vật.');
        const pts = (v, n) => Array.isArray(v) && v.length === n && v.every(q => Array.isArray(q) && q.length === 2 && q.every(x => typeof x === 'number' && x >= 0 && x <= 1))
          ? v.map(q => [Math.round(q[0] * 418), Math.round(q[1] * 418)]) : null;
        const mieng = pts(d.mieng, 9), mat = pts(d.mat, 2);
        if (!mieng || !mat) return err('Chưa bấm đủ điểm miệng và mắt.');
        const b64 = String(d.anh || '').split(',').pop();
        if (!/^[A-Za-z0-9+/=]+$/.test(b64) || b64.length < 1000 || b64.length > 9_000_000) return err('Ảnh không hợp lệ hoặc quá lớn.');
        const head = atob(b64.slice(0, 16));
        if (!head.startsWith('\x89PNG')) return err('Ảnh phải gửi dạng PNG.');
        const file = phSlug(ten) + '.png';
        const old = await ghJson(env, `/contents/${PH_USER}/${file}`);
        const up = await gh(env, `/contents/${PH_USER}/${file}`, { method: 'PUT', body: JSON.stringify({ message: 'Phim Hay: ảnh nhân vật ' + ten, content: b64, sha: old && old.sha }) });
        if (!up.ok) return err('Không lưu được ảnh: ' + up.status, 500);
        const gap = Math.abs(mat[1][0] - mat[0][0]);
        const entry = { ten, anh: file, giong: d.giong, mieng, mat: { 0: { diem: mat, co: [Math.max(6, Math.round(gap * 0.22)), Math.max(4, Math.round(gap * 0.14))] } } };
        const fresh = await phUserList(env);
        await phSaveUser(env, [...fresh.list.filter(nv => nv.ten !== ten), entry], fresh.sha, 'Phim Hay: thêm nhân vật ' + ten);
        return json({ ok: true });
      }
      if (p === '/api/ph/xoa-nv' && req.method === 'POST') {
        const ten = String((await req.json()).ten || '');
        const { list, sha } = await phUserList(env);
        const keep = list.filter(nv => nv.ten !== ten);
        if (keep.length === list.length) return err('Chỉ xóa được nhân vật anh tự thêm.');
        await phSaveUser(env, keep, sha, 'Phim Hay: xóa nhân vật ' + ten);
        return json({ ok: true });
      }
      // ---------- PHIM ANIME (vẽ bằng code) ----------
      let am = p.match(/^\/am\/(?:([a-z0-9_]+)\.js|mau\/([a-z_]+)\.txt)$/);
      if (am) {
        const r = await rawFile(env, am[1] ? `anime/${am[1]}.js` : `anime/mau/${am[2]}.txt`);
        if (!r.ok) return new Response('Không có', { status: 404 });
        return new Response(r.body, { headers: { 'content-type': (am[1] ? 'text/javascript' : 'text/plain') + '; charset=utf-8', 'cache-control': 'private, max-age=300' } });
      }
      if (p === '/api/am/tao' && req.method === 'POST') {
        const d = await req.json(), script = String(d.script || '');
        if (script.trim().length < 20) return err('Kịch bản quá ngắn.');
        if (script.length > 60000 || script.split(/^VẼ (?:ĐỒ|CẢNH|NGƯỜI)/m)[0].replace(/^\s*(?:KẾ HOẠCH|NHÃN ĐẠO CỤ)\s*:.*$/gm, '').length > 16000) return err('Kịch bản quá dài. Kiểu này dựng tối đa khoảng 8 phút, hãy chia thành nhiều phần.');
        const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const job = JSON.stringify({ id, script, che: ['ke', 'duhoc', 'cotich', 'khoi'].includes(d.che) ? d.che : 'ke', nhac: String(d.nhac || '').replace(/[^a-z0-9_]/g, '').slice(0, 50), nhac_vol: Math.max(0, Math.min(100, Number(d.nhac_vol ?? 50) || 0)), giong_ke: String(d.giong_ke || '').slice(0, 30), khung: d.khung === 'ngang' ? 'ngang' : 'doc', ...(d.tu_dang ? { dang: tuDang(d.tu_dang) } : {}) });
        const r = await gh(env, `/actions/workflows/${AM_WF}/dispatches`, { method: 'POST', body: JSON.stringify({ ref: 'main', inputs: { job_id: id, job } }) });
        if (!r.ok) return err('GitHub không nhận lệnh dựng (' + r.status + '): ' + (await r.text()).slice(0, 200), 502);
        return json({ ok: true, id });
      }
      // vẽ thử trên máy chủ, cho máy tính yếu
      if (p === '/api/am/xemthu' && req.method === 'POST') {
        const d = await req.json(), script = String(d.script || '');
        if (script.trim().length < 20 || script.length > 40000) return err('Kịch bản quá ngắn hoặc quá dài.');
        const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const job = JSON.stringify({ script, che: ['ke', 'duhoc', 'cotich', 'khoi'].includes(d.che) ? d.che : 'ke', khung: d.khung === 'ngang' ? 'ngang' : 'doc' });
        const r = await gh(env, '/actions/workflows/xem-thu.yml/dispatches', { method: 'POST', body: JSON.stringify({ ref: 'main', inputs: { job_id: id, job } }) });
        if (!r.ok) return err('GitHub không nhận lệnh vẽ thử (' + r.status + ').', 502);
        return json({ ok: true, id });
      }
      am = p.match(/^\/api\/am\/xemthu\/([a-z0-9]+)$/);
      if (am) {
        const rel = await ghJson(env, `/releases/tags/axt-${am[1]}`);
        if (!rel) { const s = await status(env, am[1], 'axt', 'xem-thu.yml'); return json(s); }
        let info = {}; try { info = JSON.parse(rel.body || '{}'); } catch (e) { /* bỏ qua */ }
        return json(info.ok ? { state: 'xong', info } : { state: 'loi', error: info.error || 'Máy chủ chưa vẽ được.' });
      }
      am = p.match(/^\/am\/x\/([a-z0-9]+)$/);
      if (am) return videoProxy(req, env, am[1], 'bia', 'axt');
      // Whole-script story plan for blocky mode: one OpenAI call reads the whole script; the web page shows it for editing before render
      if (p === '/api/am/kehoach' && req.method === 'POST') {
        const d = await req.json();
        const lines = (Array.isArray(d.lines) ? d.lines : []).slice(0, 160);
        const cast = (Array.isArray(d.cast) ? d.cast : []).slice(0, 20).map(x => ({ ten: String(x?.ten || '').trim().slice(0, 40), mo: String(x?.mo || '').slice(0, 160) })).filter(x => x.ten);
        const scenes = (Array.isArray(d.scenes) ? d.scenes : []).slice(0, 40).map(x => ({ c: +x.c, ten: String(x?.ten || '').slice(0, 60), ds: (Array.isArray(x?.ds) ? x.ds : []).slice(0, 8).map(String) }));
        const props = (Array.isArray(d.props) ? d.props : []).slice(0, 200).filter(x => x && x.id), dung = (Array.isArray(d.dung) ? d.dung : []).slice(0, 60).filter(x => x && x.id);
        if (!lines.length || !cast.length) return err('Kịch bản trống hoặc chưa có VAI.');
        if (!env.OPENAI_KEY) return err('Chưa cấu hình OPENAI_KEY nên chưa lập được kế hoạch.', 503);
        const sys = 'You are the director of a Vietnamese blocky-toy comedy cartoon. Read the WHOLE script and return ONLY JSON, a plan the renderer follows: '
          + '{"vai":{"<cast name>":{"mu":0|4|8|16|512|1024,"mau":"#rrggbb","kinh":0|1|2}},"thu":[{"ten":"<pet name>","loai":"cho"|"meo","chu":"<cast>"}],'
          + '"do":[{"ma":"<short key>","ten":"<Vietnamese name>","mu":<hat bit>,"mau":"#rrggbb","chu":"<owner>"} or {"ma":"...","ten":"...","id":"<catalog id>","chu":"<owner>"}],'
          + '"canh":[{"c":<scene index>,"dat":["<set-dressing id>"]}],'
          + '"dong":[{"i":<line index>,"khung":["<cast>"],"dien":[{"ai":"<cast>","cu":"<pose>","e":"<face>"}],"troi":"mua"|"gio"|"nang"|"khong","the":0,"do":[{"ma":"<prop key>","o":"dau"|"tay"|"bay"|"dat","ai":"<cast or pet>","tam":1}]}]}. '
          + 'Rules: 1) vai: each cast look from its description; hat bits: 0 none, 4 mũ lưỡi trai, 8 mũ len, 16 mũ phớt, 512 nón lá, 1024 mũ bảo hiểm; kinh 1 kính cận, 2 kính râm. '
          + '2) thu: animals that act in the story but are not in the cast (e.g. "chú chó Con Mực"). '
          + '3) do: the main story props that change hands or heads (hats as "mu" bits, other things only from the catalog), each with its owner. Declare every hat the story moves, and give each its own colour. '
          + '4) dong.do: the prop state FROM that line on: "dau" on the head of ai (a cast member or a pet), "tay" in the hand of ai, "bay" flies to ai and lands on the head, "dat" on the ground/off. Add "tam":1 when the line is a flashback or example ("Hôm trước...") so it lasts that line only. Imagined or planned actions ("nghĩ bụng", "định", "sẽ") do not change state. When everyone gets their own things back, say so for each prop. '
          + '5) dong.dien: poses only from: ' + [...ALLOW_CU_AI].join(', ') + '. Faces only from: ' + [...ALLOW_E_AI].join(', ') + '. "ngồi ngủ gật" = cu "ngủ gật". Give the pose to whoever does the action the line describes. '
          + '6) dong.khung: who must be on screen for the line: the speaker of a dialogue line; for narration the character doing the main action; for crowd lines ("cả làng", "cả lớp") the main reacting character. Never frame someone the line is not about. '
          + '7) dong.troi on lines where weather starts (rain, wind, sun); "khong" if a word sounds like weather but is not. dong.the:0 when the line has no paper/phone/notice/wallet to show as an inset card. '
          + '8) canh.dat: up to 4 set-dressing ids per scene, only from the set-dressing list, fitting the place (fruit trees in a garden, etc.). '
          + '9) Use names exactly as in the cast list and ids exactly as listed. Only include lines that need something.';
        const usr = 'Cast: ' + cast.map(c => c.ten + (c.mo ? ' = ' + c.mo : '')).join('; ')
          + '\nScenes: ' + scenes.map(s => `[${s.c}] ${s.ten} (${s.ds.join(', ')})`).join('; ')
          + '\nProp catalog (id:name): ' + props.map(x => `${x.id}:${x.ten}`).join(', ')
          + '\nSet-dressing (id:name): ' + dung.map(x => `${x.id}:${x.ten}`).join(', ')
          + '\nScript lines:\n' + lines.map(l => `[${+l.i}] (scene ${+l.c}) ${l.ai ? l.ai + ': ' : ''}${String(l.hien || '').slice(0, 300)}${l.nguoi ? ' | ' + String(l.nguoi).slice(0, 80) : ''}`).join('\n');
        const r = await goiOpenAI(env, sys, usr);
        if (!r.t) return err('Chưa lập được kế hoạch (' + (r.loi || 'OpenAI lỗi') + ').', 503);
        const kh = locKeHoach(r.t, { cast: cast.map(c => c.ten), props: props.map(x => String(x.id)), dung: dung.map(x => String(x.id)), nCanh: scenes.length, nLoi: lines.length });
        if (!kh) return err('AI trả về kế hoạch không đọc được, hãy bấm lại.', 502);
        return json({ ok: true, source: 'openai', kh });
      }
      // AI prop labeling for blocky mode: prefers OpenAI (OPENAI_KEY) and falls back to Cloudflare Workers AI (env.AI)
      if (p === '/api/am/nhan' && req.method === 'POST') {
        const d = await req.json();
        const lines = Array.isArray(d.lines) ? d.lines.slice(0, 120) : [];
        const cast = Array.isArray(d.cast) ? d.cast.slice(0, 20).map(x => String(x || '').trim()).filter(Boolean) : [];
        const props = Array.isArray(d.props) ? d.props.slice(0, 200).filter(x => x && x.id) : [];
        if (!lines.length || !props.length) return json({ ok: true, source: 'none', nhan: [] });
        const propIds = props.map(x => String(x.id));
        const catalogTxt = props.map(x => `${x.id}:${x.ten}`).join(', ');
        const scriptTxt = lines.map(l => `[${l.i}] ${l.ai ? l.ai + ': ' : ''}${l.hien}`).join('\n');
        const sys = 'You are an animation director tagging Vietnamese script lines with props, character actions, expressions, and camera framing. Return ONLY valid JSON: {"nhan":[{"i":number,"cam":[{"ai":string,"id":string}],"bay":[{"id":string,"ai":string,"k":"bay"|"roi"|"de","sz":number,"so":number,"tu":"ben"|"cuaso"|"duoi","nem":string|null}],"dien":[{"ai":string,"cu":string|null,"e":string|null,"nhin":string|null}],"goc":"rong"|"trung"|"can"|null}]}. Rules: 1) ONLY use prop ids from the catalog and names from cast. 2) Allowed cu (poses): chỉ tay, che miệng, đưa tay, khoanh tay, chống nạnh, giơ tay, vẫy tay, ôm đầu, cúi chào, quỳ, ngồi, run, té ngửa, nhảy, gọi điện, xem điện thoại, bê bát, ăn, gật đầu, lắc đầu, nhảy mừng, suy nghĩ, lau nước mắt, lau mồ hôi, vỗ tay, làm việc, ôm, chắp tay, ném, ném lên, trèo, đạp, ngủ gật, tát, thở dài, quay lưng, đấm, đẩy, ngã, chạy, đi. 3) Allowed e (faces): cuoi, gian, ngac, buon, khoc, het, vua, lanh, n, chong, tim, ngai, ngu, dien, uam. 4) Use goc="rong" for physical/group actions (climb, kick, run, crowd), "can" for strong emotion/punchlines, "trung" for normal dialogue. 5) Skip negated props ("không", "chưa", "chẳng"). 6) sz is meters (fruit/slipper ~0.25, durian/pot ~0.45, shark ~1.5, whale ~5.0).';
        const usr = `Cast: ${cast.join(', ')}\nCatalog (id:name): ${catalogTxt}\nScript lines:\n${scriptTxt}`;
        let nhan = null, source = 'none', loi = '';
        if (env.OPENAI_KEY) {
          const r = await goiOpenAI(env, sys, usr);
          if (r.t) { nhan = locNhanAI(r.t, propIds, cast); if (nhan) source = 'openai'; }
          else loi = r.loi || '';
        }
        if (!nhan && env.AI) {
          const r = await goiAI(env, sys + '\n\n' + usr, t => !!locNhanAI(t, propIds, cast));
          if (r.t) { nhan = locNhanAI(r.t, propIds, cast); if (nhan) source = 'cf_ai'; }
          else loi = r.loi || loi;
        }
        if (!nhan) return err('Chưa gắn được nhãn đạo cụ (' + (loi || 'không có AI khả dụng') + ').', 503);
        return json({ ok: true, source, nhan });
      }
      // máy tự vẽ thứ còn thiếu: AI chỉ trả về danh sách khối hình (dữ liệu), trang web kiểm tra rồi mới dùng
      if (p === '/api/am/ve' && req.method === 'POST') {
        const lenh = String((await req.json()).lenh || '');
        if (lenh.length < 200 || lenh.length > 9000) return err('Câu lệnh vẽ không hợp lệ.');
        if (!env.AI) return err('Chưa bật máy tự vẽ.', 503);
        const { t, loi } = await goiAI(env, lenh, x => /VẼ\s+(ĐỒ|CẢNH|NGƯỜI)/iu.test(x));
        if (t) return json({ ok: true, ve: t });
        return err('Máy tự vẽ đang bận hoặc hết lượt miễn phí hôm nay (' + loi + ').', 503);
      }
      am = p.match(/^\/api\/am\/trangthai\/([a-z0-9]+)$/);
      if (am) return json(await status(env, am[1], 'am', AM_WF));
      am = p.match(/^\/am\/v\/([a-z0-9]+)(?:\/(tai|bia))?$/);
      if (am) return videoProxy(req, env, am[1], am[2] === 'tai' ? '1' : am[2] || '', 'am');
      if (p === '/api/am/ds') return json(await dsPhim(env, new URL(req.url), 'am-', (i, r) => ({ che: i.che, khung: i.khung || 'doc', bai: i.bai || '', doc_chua_ro: i.doc_chua_ro || [], cau_mat_tieng: i.cau_mat_tieng || [], chua_kiem_giong: !!i.chua_kiem_giong, co_dang: (r.assets || []).some(a => a.name === 'dang.json') })));
      if (p === '/api/am/xoa' && req.method === 'POST') {
        const id = String((await req.json()).id || '').replace(/[^a-z0-9]/g, '');
        const rel = id && await ghJson(env, `/releases/tags/am-${id}`);
        if (rel) {
          await gh(env, `/releases/${rel.id}`, { method: 'DELETE' });
          await gh(env, `/git/refs/tags/am-${id}`, { method: 'DELETE' });
        }
        return json({ ok: true });
      }
      // ---------- ĐĂNG YOUTUBE / TIKTOK ----------
      if (p === '/api/am/dang/cau_hinh') return json(await cauHinhDang(env));
      if (p === '/api/am/dang' && req.method === 'POST') {
        const d = await req.json().catch(() => ({}));
        const id = String(d.id || '').replace(/[^a-z0-9]/g, '');
        const k = kiemDang(d);
        if (!id) return err('Thiếu mã phim.');
        if (k.loi.length) return err(k.loi.join(' '));
        const rel = await ghJson(env, `/releases/tags/am-${id}`);
        if (!rel || !(rel.assets || []).some(a => a.name.endsWith('.mp4'))) return err('Không thấy phim này, có thể đã bị xoá.', 404);
        const r = await gh(env, `/actions/workflows/${DANG_WF}/dispatches`, { method: 'POST', body: JSON.stringify({ ref: 'main', inputs: { job_id: id, kenh: k.kenh, dang: JSON.stringify(k.dang), thu: d.thu ? '1' : '0' } }) });
        if (!r.ok) return err('GitHub không nhận lệnh đăng (' + r.status + '): ' + (await r.text()).slice(0, 200), 502);
        return json({ ok: true, id, thu: !!d.thu });
      }
      am = p.match(/^\/api\/am\/dang\/([a-z0-9]+)$/);
      if (am) return json(await trangThaiDang(env, am[1]));
      // ---------- PHIM KỊCH TÍNH ----------
      let kt = p.match(/^\/kt\/(nhan_vat|kho|do_vat|ghep|may)\.js$/);
      if (kt || p === '/kt/mau.txt' || p === '/kt/mau_ke.txt' || p === '/kt/mau_du_hoc.txt') {
        const r = await rawFile(env, kt ? `tong_tai/${kt[1]}.js` : p === '/kt/mau_du_hoc.txt' ? 'tong_tai/phim/du_hoc_mot_nguoi_ke.txt' : p === '/kt/mau_ke.txt' ? 'tong_tai/phim/hon_le_mot_nguoi_ke.txt' : 'tong_tai/phim/trong_sinh_thu.txt');
        if (!r.ok) return new Response('Không có', { status: 404 });
        return new Response(r.body, { headers: { 'content-type': (kt ? 'text/javascript' : 'text/plain') + '; charset=utf-8', 'cache-control': 'private, max-age=60' } });
      }
      kt = p.match(/^\/kt\/nen\/(cu\/)?([a-z0-9_]+\.jpg)$/);
      if (kt) {
        const r = await rawFile(env, `${kt[1] ? 'ke_chuyen' : 'tong_tai'}/nen/${kt[2]}`);
        if (!r.ok) return new Response('Không có', { status: 404 });
        return new Response(r.body, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=604800' } });
      }
      if (p === '/api/kt/tao' && req.method === 'POST') {
        const d = await req.json(), script = String(d.script || '');
        if (script.trim().length < 20) return err('Kịch bản quá ngắn.');
        if (script.length > 45000) return err('Kịch bản quá dài (tối đa khoảng 20 phút). Hãy chia thành nhiều tập.');
        const id = (d.che === 'duhoc' ? 'dh' : '') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const job = JSON.stringify({ id, script, khung: ['doc', 'ngang'].includes(d.khung) ? d.khung : 'ca', nhac: String(d.nhac || 'tram_lang').replace(/[^a-z0-9_]/g, '').slice(0, 50), nhac_vol: 50 });
        const r = await gh(env, `/actions/workflows/${KT_WF}/dispatches`, { method: 'POST', body: JSON.stringify({ ref: 'main', inputs: { job_id: id, job } }) });
        if (!r.ok) return err('GitHub không nhận lệnh dựng (' + r.status + '): ' + (await r.text()).slice(0, 200), 502);
        return json({ ok: true, id });
      }
      kt = p.match(/^\/api\/kt\/trangthai\/([a-z0-9]+)$/);
      if (kt) return json(await status(env, kt[1], 'kt', KT_WF));
      kt = p.match(/^\/kt\/v\/([a-z0-9]+)(?:\/(tai|bia|bia_ngang|ngang|ngang_tai))?$/);
      if (kt) return videoProxy(req, env, kt[1], kt[2] === 'tai' ? '1' : kt[2] || '', 'kt');
      if (p === '/api/kt/ds') return json(await dsPhim(env, new URL(req.url), 'kt-', i => ({ file_ngang: i.file_ngang, co_doc: i.co_doc, bai: i.bai || '', doc_chua_ro: i.doc_chua_ro || [], cau_mat_tieng: i.cau_mat_tieng || [], chua_kiem_giong: !!i.chua_kiem_giong })));
      if (p === '/api/kt/xoa' && req.method === 'POST') {
        const id = String((await req.json()).id || '').replace(/[^a-z0-9]/g, '');
        const rel = id && await ghJson(env, `/releases/tags/kt-${id}`);
        if (rel) {
          await gh(env, `/releases/${rel.id}`, { method: 'DELETE' });
          await gh(env, `/git/refs/tags/kt-${id}`, { method: 'DELETE' });
        }
        return json({ ok: true });
      }
      // ---------- KỂ CHUYỆN (phim người que) ----------
      if (p === '/kc/may_dien.js' || p === '/kc/mau.txt' || p === '/kc/mau_yt.txt' || p === '/kc/mau_chuyen.txt' || p === '/kc/mau_phim.txt' || p === '/kc/mau_phim_han.txt' || p === '/kc/cau_lenh_nen.txt' || p === '/kc/tay.ttf' || p === '/kc/chu.ttf' || /^\/kc\/than-(500|700|800)\.otf$/.test(p)) {
        const [f, ct, age] = { '/kc/may_dien.js': ['ke_chuyen/may_dien.js', 'text/javascript; charset=utf-8', 300], '/kc/mau.txt': ['ke_chuyen/MAU_HU_RUOC.txt', 'text/plain; charset=utf-8', 300], '/kc/mau_yt.txt': ['ke_chuyen/LANG_TAP_1.txt', 'text/plain; charset=utf-8', 300], '/kc/mau_chuyen.txt': ['ke_chuyen/PHO_TAP_1.txt', 'text/plain; charset=utf-8', 300], '/kc/mau_phim_han.txt': ['ke_chuyen/MAU_PHIM_HAN.txt', 'text/plain; charset=utf-8', 300], '/kc/mau_phim.txt': ['ke_chuyen/MAU_PHIM.txt', 'text/plain; charset=utf-8', 300], '/kc/cau_lenh_nen.txt': ['ke_chuyen/CAU_LENH_NEN.txt', 'text/plain; charset=utf-8', 300], '/kc/tay.ttf': ['engine/assets/PatrickHand-Regular.ttf', 'font/ttf', 604800], '/kc/chu.ttf': ['engine/assets/fonts/Montserrat.ttf', 'font/ttf', 604800] }[p] || ['ke_chuyen/chu/' + p.slice(4), 'font/otf', 604800];
        const r = await rawFile(env, f);
        if (!r.ok) return new Response('Không có', { status: 404 });
        return new Response(r.body, { headers: { 'content-type': ct, 'cache-control': 'private, max-age=' + age } });
      }
      // kho nền của kiểu phim: xem đã có hình nào, tải hình lên, thêm nơi mới, xóa
      if (p === '/api/kc/nen' && req.method === 'GET') {
        const ds = await ghJson(env, '/contents/ke_chuyen/nen') || [];
        const r = await rawFile(env, 'ke_chuyen/nen/_them.json');
        return json({ co: ds.filter(f => /\.jpg$/.test(f.name)).map(f => f.name.slice(0, -4)), them: r.ok ? await r.json().catch(() => []) : [] });
      }
      if (p === '/api/kc/nen' && req.method === 'POST') {
        const b = await req.json();
        const id = String(b.id || '');
        if (!/^[a-z0-9_]{2,40}$/.test(id)) return err('Mã nơi không đúng.');
        const b64 = String(b.b64 || '').replace(/^data:image\/jpeg;base64,/, '');
        if (b64.length < 2000 || b64.length > 9e6 || !/^\/9j\//.test(b64)) return err('Ảnh không đúng dạng JPG hoặc quá nặng.');
        if (b.moi) { // nơi anh tự đặt tên
          const ten = String(b.moi.ten || '').trim().slice(0, 40), tu = String(b.moi.k || '').trim().slice(0, 200), amb = String(b.moi.amb || 'phong').replace(/[^a-z]/g, '');
          if (ten.length < 3) return err('Tên nơi quá ngắn.');
          const cu = await ghJson(env, '/contents/ke_chuyen/nen/_them.json');
          const ds = cu ? JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(cu.content.replace(/\n/g, '')), c => c.charCodeAt(0)))) : [];
          const r = await gh(env, '/contents/ke_chuyen/nen/_them.json', { method: 'PUT', body: JSON.stringify({ message: `Nền: thêm nơi ${ten}`, content: b64utf8(JSON.stringify([...ds.filter(x => x.id !== id), { id, ten, k: tu, amb }], null, 1)), sha: cu && cu.sha || undefined }) });
          if (!r.ok) return err('Không lưu được tên nơi: ' + r.status, 502);
        }
        const old = await ghJson(env, `/contents/ke_chuyen/nen/${id}.jpg`);
        const r = await gh(env, `/contents/ke_chuyen/nen/${id}.jpg`, { method: 'PUT', body: JSON.stringify({ message: `Nền: ${old ? 'thay' : 'thêm'} ${id}`, content: b64, sha: old && old.sha || undefined }) });
        if (!r.ok) return err('Không lưu được ảnh: ' + r.status, 502);
        return json({ ok: true });
      }
      let k = p.match(/^\/kc\/nen\/([a-z0-9_]+\.jpg)$/);
      if (k) {
        const r = await rawFile(env, `ke_chuyen/nen/${k[1]}`);
        if (!r.ok) return new Response('Không có', { status: 404 });
        return new Response(r.body, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=600' } });
      }
      if (p === '/api/kc/tao' && req.method === 'POST') {
        const { script, nhac, nhac_vol, kenh, ghichu, bia, che, khung } = await req.json();
        if (!script || script.trim().length < 20) return err('Kịch bản quá ngắn.');
        if (script.length > 45000) return err('Kịch bản quá dài (tối đa khoảng 20 phút).');
        const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const job = JSON.stringify({ id, script, nhac: String(nhac || '').replace(/[^a-z0-9_]/g, '').slice(0, 50), nhac_vol: Math.max(0, Math.min(100, Number(nhac_vol ?? 50) || 0)),
          kenh: String(kenh ?? '').slice(0, 60), ghichu: String(ghichu ?? '').slice(0, 80), che: ['yt','doi','sankhau','phim'].includes(che) ? che : 'duhoc', khung: ['doc', 'ngang', 'ca_hai'].includes(khung) ? khung : 'ca_hai',
          bia: bia ? { k: Number(bia.k) || 0, d1: String(bia.d1 ?? '').slice(0, 60), d2: String(bia.d2 ?? '').slice(0, 60) } : undefined });
        const r = await gh(env, `/actions/workflows/${KC_WF}/dispatches`, { method: 'POST', body: JSON.stringify({ ref: 'main', inputs: { job_id: id, job } }) });
        if (!r.ok) return err('GitHub không nhận lệnh dựng (' + r.status + '): ' + (await r.text()).slice(0, 200), 502);
        return json({ ok: true, id });
      }
      k = p.match(/^\/api\/kc\/trangthai\/([a-z0-9]+)$/);
      if (k) return json(await status(env, k[1], 'kc', KC_WF));
      k = p.match(/^\/kc\/v\/([a-z0-9]+)(?:\/(tai|bia|ngang|ngang_tai))?$/);
      if (k) return videoProxy(req, env, k[1], k[2] === 'tai' ? '1' : k[2] || '', 'kc');
      if (p === '/api/kc/ds') return json(await dsPhim(env, new URL(req.url), 'kc-', i => ({ ngang: !!i.file_ngang, khung: i.khung || (i.file_ngang ? 'ca_hai' : 'doc'), che: i.che || 'duhoc', chuong: i.chuong || [] })));
      if (p === '/api/kc/xoa' && req.method === 'POST') {
        const id = String((await req.json()).id || '').replace(/[^a-z0-9]/g, '');
        const rel = id && await ghJson(env, `/releases/tags/kc-${id}`);
        if (rel) {
          await gh(env, `/releases/${rel.id}`, { method: 'DELETE' });
          await gh(env, `/git/refs/tags/kc-${id}`, { method: 'DELETE' });
        }
        return json({ ok: true });
      }
      if (p === '/api/kho') return json({ ...(await khoData(env)), ai: !!env.CLAUDE_KEY, link: !!env.SUPADATA_KEY });
      let m = p.match(/^\/img\/a\/truong\/([a-z0-9_]+)\/([a-z0-9_]+\.(jpe?g|png|webp))$/i);
      if (m) {
        const r = await rawFile(env, `engine/assets/truong/${m[1]}/${m[2]}`);
        if (!r.ok) return new Response('Không có ảnh', { status: 404 });
        return new Response(r.body, { headers: { 'content-type': m[3].toLowerCase() === 'png' ? 'image/png' : 'image/jpeg', 'cache-control': 'private, max-age=604800' } });
      }
      m = p.match(/^\/api\/truong\/([a-z0-9_]+)$/);
      if (m && req.method === 'GET') {
        const r = await rawFile(env, `truong_data/${m[1]}.json`);
        return json(r.ok ? await r.json() : {});
      }
      if (p === '/api/truong-anh' && req.method === 'POST') {
        const { school, name, b64 } = await req.json();
        const sid = String(school || '').toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 40);
        const nm = String(name || '').toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 40);
        if (!sid || !nm || !b64) return err('Thiếu trường, tên ảnh hoặc ảnh.');
        const path = `engine/assets/truong/${sid}/${nm}.jpg`;
        const old = await ghJson(env, `/contents/${path}`);
        const r = await gh(env, `/contents/${path}`, { method: 'PUT', body: JSON.stringify({ message: `Ảnh trường ${sid}: ${nm}`, content: b64, sha: old && old.sha }) });
        if (!r.ok) return err('Không lưu được ảnh: ' + r.status, 500);
        KHO_MEMO = null;
        return json({ ok: true, file: `${nm}.jpg` });
      }
      // ---------- nhạc nền: danh sách, nghe thử, tải nhạc của mình lên ----------
      if (p === '/api/nhac' && req.method === 'GET') {
        const [dir, ds] = await Promise.all([ghJson(env, '/contents/engine/assets/nhac'), rawFile(env, 'engine/assets/nhac/_danh_sach.json')]);
        const meta = ds.ok ? await ds.json().catch(() => ({})) : {};
        const files = (dir || []).map(f => f.name).filter(n => /\.(m4a|mp3|aac|wav|ogg)$/i.test(n));
        const list = files.map(f => { const k = f.replace(/\.[^.]+$/, ''); const m = meta[k] || {}; return { key: k, file: f, ten: m.ten || k.replace(/_/g, ' '), mo_ta: m.mo_ta || 'Nhạc tải lên', tu_soan: !!m.tu_soan }; })
          .sort((a, b) => (b.tu_soan - a.tu_soan) || (a.key === 'nhe_nhang' ? -1 : 0));
        return json({ list });
      }
      m = p.match(/^\/a\/nhac\/([a-z0-9_]+\.(m4a|mp3|aac|wav|ogg))$/i);
      if (m) {
        const r = await rawFile(env, `engine/assets/nhac/${m[1]}`);
        if (!r.ok) return new Response('Không có', { status: 404 });
        const ct = { m4a: 'audio/mp4', mp3: 'audio/mpeg', aac: 'audio/aac', wav: 'audio/wav', ogg: 'audio/ogg' }[m[2].toLowerCase()];
        return new Response(r.body, { headers: { 'content-type': ct, 'cache-control': 'private, max-age=86400' } });
      }
      if (p === '/api/nhac' && req.method === 'POST') {
        const b = await req.json();
        const ext = String(b.ext || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        if (!['m4a', 'mp3', 'aac', 'wav', 'ogg'].includes(ext)) return err('Chỉ nhận file nhạc mp3, m4a, aac, wav, ogg.');
        const ten = String(b.ten || '').trim().slice(0, 50);
        const slug = ten.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 32);
        if (!slug) return err('Đặt tên cho bài nhạc.');
        const key = 'tl_' + slug + '_' + crypto.randomUUID().replace(/-/g, '').slice(0, 8);
        if (!b.b64 || b.b64.length > 20e6) return err('File trống hoặc quá lớn (tối đa khoảng 14 MB).');
        let r = await gh(env, `/contents/engine/assets/nhac/${key}.${ext}`, { method: 'PUT', body: JSON.stringify({ message: `Nhạc nền: thêm ${ten}`, content: b.b64 }) });
        if (!r.ok) return err('Không lưu được nhạc: ' + r.status, 500);
        const cur = await ghJson(env, '/contents/engine/assets/nhac/_danh_sach.json');
        const meta = cur ? JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(cur.content.replace(/\n/g, '')), c => c.charCodeAt(0)))) : {};
        meta[key] = { ten, mo_ta: String(b.nguon || 'Nhạc tải lên').slice(0, 120) };
        await gh(env, '/contents/engine/assets/nhac/_danh_sach.json', { method: 'PUT', body: JSON.stringify({ message: `Nhạc nền: ghi tên ${ten}`, content: b64utf8(JSON.stringify(meta, null, 1)), sha: cur && cur.sha }) });
        return json({ ok: true, key });
      }
      // ---------- kho hình: thêm ảnh (1 hình hoặc lưới 2x2), xoá ảnh, xem ảnh đang xử lý ----------
      if (p === '/api/kho-them' && req.method === 'POST') {
        const b = await req.json();
        const ext = String(b.ext || 'png').toLowerCase().replace(/[^a-z]/g, '');
        if (!['png', 'jpg', 'jpeg', 'webp'].includes(ext)) return err('Chỉ nhận ảnh png, jpg, webp.');
        const names = (Array.isArray(b.names) ? b.names : []).map(x => String(x || '').trim().slice(0, 60));
        if (!b.b64) return err('Chưa có ảnh.');
        if (b.b64.length > 14e6) return err('Ảnh quá lớn (tối đa khoảng 10 MB).');
        if (!names.some(x => x && x !== '-')) return err('Hãy đặt tên cho hình (VD: phỏng vấn visa).');
        const tu_khoa = (Array.isArray(b.tu_khoa) ? b.tu_khoa : []).map(a => (Array.isArray(a) ? a : String(a || '').split(',')).map(x => String(x).trim()).filter(Boolean).slice(0, 8));
        const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const meta = { names, grid: !!b.grid, tu_khoa };
        // ghi file mô tả trước, ảnh sau (ảnh lên mới chạy xử lý)
        let r = await gh(env, `/contents/engine/assets/kho_moi/${id}.json`, { method: 'PUT', body: JSON.stringify({ message: `Kho: mô tả ${id}`, content: b64utf8(JSON.stringify(meta)) }) });
        if (!r.ok) return err('Không lưu được: ' + r.status, 500);
        r = await gh(env, `/contents/engine/assets/kho_moi/${id}.${ext}`, { method: 'PUT', body: JSON.stringify({ message: `Kho: thêm ${names.filter(x => x && x !== '-').join(', ')}`, content: b.b64 }) });
        if (!r.ok) return err('Không lưu được ảnh: ' + r.status, 500);
        KHO_MEMO = null;
        return json({ ok: true, id });
      }
      // ---------- ô chưa có hình hợp: AI chọn trong kho hoặc chọn đồ vật để trang tự ghép; hình ghép lưu thẳng vào kho ----------
      if (p === '/api/kho-chon' && req.method === 'POST') {
        const lenh = String((await req.json()).lenh || '');
        if (lenh.length < 200 || lenh.length > 40000) return err('Câu lệnh chọn hình không hợp lệ.');
        if (!env.AI) return err('Chưa bật máy tự chọn hình.', 503);
        const { t, loi } = await goiAI(env, lenh, x => /^\W*Ô\s*\d+\s*[:=]/imu.test(x));
        return t ? json({ ok: true, chon: t }) : err('Máy chọn hình đang bận hoặc hết lượt miễn phí hôm nay (' + loi + ').', 503);
      }
      if (p === '/api/kho-ve' && req.method === 'POST') {
        const b = await req.json(), nm = String(b.name || '').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 60), im = String(b.b64 || '');
        if (!/^ve_[a-z0-9]/.test(nm) || !im.startsWith('iVBOR')) return err('Hình không hợp lệ.');
        if (im.length > 4e6) return err('Hình quá lớn.');
        const path = `/contents/engine/assets/kho/${nm}.png`, old = await ghJson(env, path);
        if (!old) {
          const r = await gh(env, path, { method: 'PUT', body: JSON.stringify({ message: `Kho: máy vẽ ${nm}`, content: im }) });
          if (!r.ok) return err('Không lưu được hình: ' + r.status, 500);
          for (let k = 0; k < 3; k++) {          // hai người cùng ghi thì đọc lại rồi ghi tiếp
            const mj = await ghJson(env, '/contents/engine/assets/kho/_tu_khoa.json'); if (!mj) break;
            const meta = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(mj.content.replace(/\n/g, '')), c => c.charCodeAt(0))));
            meta[nm] = { ten: String(b.ten || nm).slice(0, 80), tu_khoa: (Array.isArray(b.tu_khoa) ? b.tu_khoa : []).map(x => String(x).trim().slice(0, 40)).filter(Boolean).slice(0, 8), may_ve: 1 };
            if ((await gh(env, '/contents/engine/assets/kho/_tu_khoa.json', { method: 'PUT', body: JSON.stringify({ message: `Kho: từ khoá ${nm}`, content: b64utf8(JSON.stringify(meta, null, 1)), sha: mj.sha }) })).ok) break;
          }
        }
        KHO_MEMO = null;
        return json({ ok: true, name: nm });
      }
      if (p === '/api/kho-cho') {
        const list = await ghJson(env, '/contents/engine/assets/kho_moi') || [];
        return json({ n: list.filter(f => /\.(png|jpe?g|webp)$/i.test(f.name)).length });
      }
      if (p === '/api/kho-xoa' && req.method === 'POST') {
        const { name } = await req.json();
        const nm = String(name || '').replace(/[^a-z0-9_]/g, '');
        const cur = await ghJson(env, `/contents/engine/assets/kho/${nm}.png`);
        if (!cur) return err('Không thấy hình này.', 404);
        await gh(env, `/contents/engine/assets/kho/${nm}.png`, { method: 'DELETE', body: JSON.stringify({ message: `Kho: xoá ${nm}`, sha: cur.sha }) });
        const mj = await ghJson(env, '/contents/engine/assets/kho/_tu_khoa.json');
        if (mj) {
          const meta = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(mj.content.replace(/\n/g, '')), c => c.charCodeAt(0))));
          if (meta[nm]) {
            delete meta[nm];
            await gh(env, '/contents/engine/assets/kho/_tu_khoa.json', { method: 'PUT', body: JSON.stringify({ message: `Kho: xoá từ khoá ${nm}`, content: b64utf8(JSON.stringify(meta, null, 1)), sha: mj.sha }) });
          }
        }
        KHO_MEMO = null;
        return json({ ok: true });
      }
      m = p.match(/^\/img\/kho\/([a-z0-9_]+)\.png$/);
      if (m) {
        const r = await rawFile(env, `engine/assets/kho/${m[1]}.png`);
        if (!r.ok) return new Response('Không có hình', { status: 404 });
        return new Response(r.body, { headers: { 'content-type': 'image/png', 'cache-control': 'private, max-age=604800' } });
      }
      if (p === '/api/giong' && req.method === 'GET') {
        const [rels, dir] = await Promise.all([ghJson(env, '/releases?per_page=100'), ghJson(env, '/contents/engine/assets/giong')]);
        let voices = [];
        for (const r of rels || []) {
          let info = {}; try { info = JSON.parse(r.body || '{}'); } catch (e) { /* bỏ qua */ }
          if (Array.isArray(info.voices) && info.voices.length) { voices = info.voices; break; }
        }
        const clones = (dir || []).map(f => f.name).filter(n => /\.(wav|mp3|m4a|aac|ogg|webm|mp4)$/i.test(n));
        return json({ voices, clones });
      }
      if (p === '/api/giong' && req.method === 'POST') {
        const { name, b64, ext } = await req.json();
        const safe = String(name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
          .toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40);
        const e = String(ext || 'm4a').toLowerCase().replace(/[^a-z0-9]/g, '');
        if (!safe || !b64) return err('Thiếu tên hoặc file ghi âm.');
        if (b64.length > 6_000_000) return err('File quá lớn, hãy ghi âm 10–15 giây thôi.');
        const path = `engine/assets/giong/${safe}.${e}`;
        const old = await ghJson(env, `/contents/${path}`);
        const r = await gh(env, `/contents/${path}`, { method: 'PUT', body: JSON.stringify({ message: 'Giọng mẫu: ' + safe, content: b64, sha: old && old.sha }) });
        if (!r.ok) return err('Không lưu được giọng: ' + r.status, 500);
        return json({ ok: true, file: `${safe}.${e}` });
      }
      if (p === '/api/viet' && req.method === 'POST') {
        if (!env.CLAUDE_KEY) return err('Chưa có khoá Claude API (CLAUDE_KEY). Tạm thời anh nhắn chủ đề cho Claude trong khung chat, hoặc dùng nút "Chép câu lệnh" với ChatGPT/Gemini.', 400);
        const { system, user } = await req.json();
        if (!system || !user) return err('Thiếu nội dung.');
        const kho = await khoData(env);
        const list = kho.names.map(n => `${n}: ${(kho.meta[n] && kho.meta[n].ten) || n.replace(/_/g, ' ')}`).join('\n');
        const sys = system + `\n\nKHO HÌNH (chọn hình hợp nhất cho mỗi Ô, ghi "@tên_hình" ở cuối dòng chữ to | chữ nhỏ; không lặp hình; Ô cuối dùng @logo):\n` + list +
          '\n\nTrả kịch bản (kể cả phần KIỂM TRA) trong MỘT khối ``` duy nhất.';
        return json(await claudeWrite(env, sys, user));
      }
      if (p === '/api/nghethu' && req.method === 'GET') {
        const rel = await ghJson(env, '/releases/tags/giong-mau');
        if (!rel) {
          const runs = await ghJson(env, '/actions/workflows/nghe-thu.yml/runs?per_page=1');
          const run = runs && runs.workflow_runs && runs.workflow_runs[0];
          return json({ items: [], running: !!(run && run.status !== 'completed'), at: null });
        }
        const meta = (rel.assets || []).find(a => a.name === 'giong.json');
        let list = [];
        if (meta) {
          const r = await gh(env, `/releases/assets/${meta.id}`, { headers: { accept: 'application/octet-stream' } });
          try { list = await r.json(); } catch (e) { list = []; }
        }
        const ids = Object.fromEntries((rel.assets || []).map(a => [a.name, a.id]));
        const runs = await ghJson(env, '/actions/workflows/nghe-thu.yml/runs?per_page=1');
        const run = runs && runs.workflow_runs && runs.workflow_runs[0];
        return json({ items: list.filter(x => ids[x.file]).map(x => ({ label: x.label, id: ids[x.file] })), at: rel.created_at,
          running: !!(run && run.status !== 'completed') });
      }
      if (p === '/api/nghethu' && req.method === 'POST') {
        const r = await gh(env, '/actions/workflows/nghe-thu.yml/dispatches', { method: 'POST', body: JSON.stringify({ ref: 'main' }) });
        if (!r.ok) return err('GitHub không nhận lệnh (' + r.status + ')', 502);
        return json({ ok: true });
      }
      m = p.match(/^\/a\/giong\/(\d+)$/);
      if (m) {
        const r = await gh(env, `/releases/assets/${m[1]}`, { headers: { accept: 'application/octet-stream' }, redirect: 'manual' });
        const loc = r.headers.get('location');
        const range = req.headers.get('range');
        const src = loc ? await fetch(loc, { headers: range ? { range } : {} }) : r;
        const h = new Headers({ 'content-type': 'audio/mp4', 'accept-ranges': 'bytes', 'cache-control': 'private, max-age=86400' });
        for (const k of ['content-length', 'content-range']) { const v = src.headers.get(k); if (v) h.set(k, v); }
        return new Response(src.body, { status: src.status === 206 ? 206 : 200, headers: h });
      }
      if (p === '/api/chep-loi' && req.method === 'POST') {
        const { url } = await req.json();
        const link = String(url || '').trim();
        if (!/^https?:\/\/([a-z0-9-]+\.)*(tiktok\.com|facebook\.com|fb\.watch|youtube\.com|youtu\.be|instagram\.com)\//i.test(link))
          return err('Hãy dán link video TikTok, Facebook, YouTube hoặc Instagram.');
        if (!env.SUPADATA_KEY) return err('Chưa gắn khoá lấy lời video (SUPADATA_KEY). Tạm thời anh tự dán lời video vào ô bên dưới (hoặc nhờ Claude trong chat chép lời từ file video).');
        try { return json(await getTranscript(env, link)); } catch (e) { return err(String(e.message || e), 502); }
      }
      m = p.match(/^\/api\/chep-loi\/([A-Za-z0-9_-]{4,80})$/);
      if (m) {
        if (!env.SUPADATA_KEY) return err('Chưa gắn khoá lấy lời video.');
        try { return json(await hoiTranscript(env, m[1])); } catch (e) { return err(String(e.message || e), 422); }
      }
      if (p === '/api/mau-truong') {
        const r = await rawFile(env, 'KICH_BAN_TRUONG_MAU.txt');
        return new Response(r.ok ? await r.text() : '', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
      }
      if (p === '/api/phatam' && req.method === 'GET') return json((await phatAm(env)).map);
      if (p === '/api/phatam' && req.method === 'POST') {
        const body = await req.json();
        const { map, sha } = await phatAm(env);
        for (const [k, v] of Object.entries(body.add || {})) {
          const kk = String(k).trim(), vv = String(v).trim();
          if (kk && vv) map[kk] = vv;
        }
        for (const k of body.remove || []) delete map[k];
        const r = await gh(env, '/contents/engine/phat_am.json', {
          method: 'PUT',
          body: JSON.stringify({ message: 'Từ điển phát âm: cập nhật', content: b64utf8(JSON.stringify(map, null, 2) + '\n'), sha }),
        });
        if (!r.ok) return err('Không lưu được từ điển: ' + r.status, 500);
        return json({ ok: true, map });
      }
      if (p === '/api/tao' && req.method === 'POST') {
        const { script, voice, phone, cta, nhac, nhac_vol, mau } = await req.json();
        if (!script || script.trim().length < 20) return err('Kịch bản quá ngắn.');
        if (script.length > 60000) return err('Kịch bản quá dài (tối đa khoảng 15 phút).');
        const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const job = JSON.stringify({ id, script, voice: voice || 'auto:nam', phone: String(phone || '').slice(0, 60), cta: cta !== false,
          nhac: String(nhac ?? 'nhe_nhang').replace(/[^a-z0-9_]/g, '').slice(0, 50) || 'tat', nhac_vol: Math.max(0, Math.min(100, Number(nhac_vol ?? 50) || 0)),
          mau: mau === 'het' ? 'het' : 'it' });
        const r = await gh(env, `/actions/workflows/${WF}/dispatches`, {
          method: 'POST', body: JSON.stringify({ ref: 'main', inputs: { job_id: id, job } }),
        });
        if (!r.ok) return err('GitHub không nhận lệnh dựng (' + r.status + '): ' + (await r.text()).slice(0, 200), 502);
        return json({ ok: true, id });
      }
      m = p.match(/^\/api\/trangthai\/([a-z0-9]+)$/);
      if (m) return json(await status(env, m[1]));
      m = p.match(/^\/v\/([a-z0-9]+)(?:\/(tai|bia))?$/);
      if (m) return videoProxy(req, env, m[1], m[2] === 'tai' ? '1' : (m[2] === 'bia' ? 'bia' : ''));
      if (p === '/api/ds') return json(await dsPhim(env, new URL(req.url), 'job-', i => ({})));
      if (p === '/api/xoa' && req.method === 'POST') {
        const { id } = await req.json();
        const rel = await ghJson(env, `/releases/tags/job-${id}`);
        if (rel) {
          await gh(env, `/releases/${rel.id}`, { method: 'DELETE' });
          await gh(env, `/git/refs/tags/job-${id}`, { method: 'DELETE' });
        }
        return json({ ok: true });
      }
      return err('Không tìm thấy', 404);
    } catch (e) {
      return err('Lỗi máy chủ: ' + (e && e.message || e), 500);
    }
  },
};
