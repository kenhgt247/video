// Independent multi-user edition. No private scripts or output are sent to GitHub.
import PAGE from './page.html';
import KC_PAGE from './ke_chuyen.html';
import PH_PAGE from './phim_hay.html';
import legacy from './worker.js';
export { AiProxy } from './worker.js';
import ACCOUNT_PAGE from './studio-account.html';

const encoder = new TextEncoder();
const cookie = '__Host-studio';
const json = (d,s=200,h={}) => new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff',...h}});
const err = (message,status=400) => json({error:message},status);
const html = s => new Response(s,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'same-origin','x-frame-options':'DENY'}});
const now = () => Math.floor(Date.now()/1000);
const hex = b => [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const random = (n=32) => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha = async s => hex(await crypto.subtle.digest('SHA-256',encoder.encode(s)));
const same = (a,b) => { if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let x=0;for(let i=0;i<a.length;i++)x|=a.charCodeAt(i)^b.charCodeAt(i);return x===0; };
const emailOf = v => String(v||'').trim().toLowerCase();
const validEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)&&s.length<=254;
const validPassword = p => typeof p==='string'&&p.length>=12&&p.length<=128;
const idOK = s => typeof s==='string'&&/^[a-f0-9]{32}$/.test(s);
const keyOK = s => typeof s==='string'&&/^(hdvt_[a-z0-9_]{1,32}|kc_[a-z0-9_]{1,32}|phweb|phjob)$/.test(s);
const files = ['video.mp4','video_ngang.mp4','bia.jpg'];
const keyFor = (job,name) => 'jobs/'+job.id+'/'+job.lease+'/'+name;
const safeJson = v => JSON.stringify(v).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
const text = (v,n) => String(v??'').slice(0,n);
const number = (v,d=50) => Number.isFinite(Number(v))?Math.max(0,Math.min(100,Number(v))):d;
const pick = (v,values,d) => values.includes(v)?v:d;
const readCookie = req => (req.headers.get('cookie')||'').match(/(?:^|;\s*)__Host-studio=([a-f0-9]{64})(?:;|$)/)?.[1];
const setCookie = (v,age) => cookie+'='+v+'; Path=/; Max-Age='+age+'; Secure; HttpOnly; SameSite=Strict';
async function passwordHash(p,salt,secret) {
 const k = await crypto.subtle.importKey('raw',encoder.encode(p+'\0'+secret),'PBKDF2',false,['deriveBits']);
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:encoder.encode(salt),iterations:100000},k,256));
}
const db = (env,q,...args) => env.DB.prepare(q).bind(...args);
const first = (env,q,...args) => db(env,q,...args).first();
const all = async (env,q,...args) => (await db(env,q,...args).all()).results;
const run = (env,q,...args) => db(env,q,...args).run();
async function session(req,env) {
 const token=readCookie(req);
 if(!token)return null;
 return first(env,'SELECT u.id,u.email,u.role FROM sessions s JOIN users u ON s.user_id=u.id WHERE s.token_hash=? AND s.expires_at>? AND u.disabled=0',await sha(token),now());
}
async function newSession(env,userId) {
 const t=random(),expiry=now()+7*86400;
 await run(env,'INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)',await sha(t),userId,expiry);
 return json({ok:true},200,{'set-cookie':setCookie(t,7*86400)});
}
async function body(req,limit=300000) {
 if(!req.headers.get('content-type')?.includes('application/json'))throw new Error('Yêu cầu JSON.');
 const n=Number(req.headers.get('content-length')||0);
 if(n>limit)throw new Error('Dữ liệu quá lớn.');
 const reader=req.body?.getReader(); if(!reader)throw new Error('Thiếu dữ liệu.');
 let size=0;const parts=[];for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>limit){await reader.cancel();throw new Error('Dữ liệu quá lớn.');}parts.push(value);}
 const bytes=new Uint8Array(size);let offset=0;for(const p of parts){bytes.set(p,offset);offset+=p.length;}
 return JSON.parse(new TextDecoder().decode(bytes));
}
async function throttle(req,env,group,max=15) {
 const ip=req.headers.get('CF-Connecting-IP')||'local';
 const t=now(),key=group+':'+await sha(ip+':'+env.STUDIO_AUTH_SECRET);
 const row=await db(env,'INSERT INTO rate_limits(key,hits,expires_at) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET hits=CASE WHEN expires_at<=? THEN 1 ELSE hits+1 END,expires_at=CASE WHEN expires_at<=? THEN excluded.expires_at ELSE expires_at END RETURNING hits',key,t+600,t,t).first();
 return row.hits<=max;
}
function outputStatus(row) {
 if(!row)return err('Không tìm thấy video.',404);
 if(row.state==='xong') { const info=JSON.parse(row.info||'{}');return json({state:'xong',info,name:info.file||'video.mp4'}); }
 return json({state:row.state,error:row.error||undefined});
}
async function expire(env) {
 await run(env,"UPDATE jobs SET state='loi',error='Máy dựng mất kết nối. Hãy tạo lại video.',updated_at=? WHERE state='dang' AND lease_until<?",now(),now());
}
async function own(env,user,id,kind) {
 if(!idOK(id))return null;
 return first(env,"SELECT * FROM jobs WHERE id=? AND user_id=? AND kind=? AND state<>'deleted'",id,user.id,kind);
}
function normalized(kind,d,id) {
 const script=typeof d.script==='string'?d.script:'';
 if(script.trim().length<20||script.length>(kind==='job'?60000:45000))throw new Error('Kịch bản quá ngắn hoặc quá dài.');
 const nhac=text(d.nhac,50).replace(/[^a-z0-9_]/g,'');
 const base={id,script,nhac,nhac_vol:number(d.nhac_vol)};
 if(kind==='job')return {...base,voice:pick(d.voice,['auto:nam','auto:nu'],'auto:nam'),phone:text(d.phone,60),cta:d.cta!==false,mau:d.mau==='het'?'het':'it'};
 if(kind==='kc')return {...base,kenh:text(d.kenh,60),ghichu:text(d.ghichu,80),che:pick(d.che,['yt','doi','sankhau'],'duhoc'),khung:pick(d.khung,['doc','ngang','ca_hai'],'ca_hai'),bia:d.bia?{k:Number(d.bia.k)||0,d1:text(d.bia.d1,60),d2:text(d.bia.d2,60)}:undefined};
 const giong=Object.create(null); for(const [k,v] of Object.entries(d.giong||{}).slice(0,60))giong[text(k,30)]=text(v,40);
 return {id,script,voice:pick(d.voice,['piper','vieneu'],'vieneu'),khung:pick(d.khung,['doc','ngang','ca_hai'],'doc'),hd:d.hd!==false,music:pick(d.music,['tắt','ấm áp','căng thẳng','bí ẩn','buồn'],'ấm áp'),intro:!!d.intro,subs:d.subs!==false,kenh:text(d.kenh,60),giong};
}
async function createJob(env,user,kind,d) {
 if(env.RENDER_ENABLED!=='true')return err('Máy dựng riêng chưa được bật. Vui lòng liên hệ quản trị.',503);
 await expire(env);
 const id=random(16),t=now();let payload;try{payload=JSON.stringify(normalized(kind,d,id));}catch(e){return err(e.message);}
 const daily=Math.max(1,Math.min(20,Number(env.DAILY_LIMIT)||3));
 const limit=Math.max(1,Math.min(100,Number(env.QUEUE_LIMIT)||20));
 const row=await db(env,"INSERT INTO jobs(id,user_id,kind,payload,state,created_at,updated_at) SELECT ?,?,?,?,'cho',?,? WHERE (SELECT count(*) FROM jobs WHERE user_id=? AND created_at>=?)<? AND NOT EXISTS(SELECT 1 FROM jobs WHERE user_id=? AND state IN ('cho','dang')) AND (SELECT count(*) FROM jobs WHERE state IN ('cho','dang'))<? RETURNING id",id,user.id,kind,payload,t,t,user.id,t-86400,daily,user.id,limit).first();
 return row?json({ok:true,id}):err('Bạn đã đạt giới hạn lượt trong 24 giờ, có video đang dựng hoặc hàng đợi đang đầy.',429);
}
async function privateVideo(req,env,user,kind,id,mode) {
 const row=await own(env,user,id,kind);
 if(!row||row.state!=='xong')return err('Không tìm thấy video.',404);
 const file=mode==='bia'?'bia.jpg':mode.startsWith('ngang')?'video_ngang.mp4':'video.mp4';
 const key=keyFor(row,file),meta=await env.VIDEOS.head(key);
 if(!meta)return err('Không tìm thấy tệp.',404);
 const h=new Headers({'content-type':file.endsWith('.jpg')?'image/jpeg':'video/mp4','accept-ranges':'bytes','cache-control':'private, no-store','x-content-type-options':'nosniff','etag':meta.httpEtag});
 if(mode==='tai'||mode==='ngang_tai')h.set('content-disposition','attachment; filename="'+file+'"');
 let range,code=200,n=meta.size; const r=req.headers.get('range');
 if(r){const m=r.match(/^bytes=(\d*)-(\d*)$/);if(!m||(!m[1]&&!m[2]))return new Response(null,{status:416,headers:{'content-range':'bytes */'+n}});
 let start=m[1]?Number(m[1]):Math.max(0,n-Number(m[2])),end=m[1]&&m[2]?Math.min(n-1,Number(m[2])):n-1;
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=n||end<start)return new Response(null,{status:416,headers:{'content-range':'bytes */'+n}});
 range={offset:start,length:end-start+1};h.set('content-range','bytes '+start+'-'+end+'/'+n);n=range.length;code=206;}
 h.set('content-length',String(n));if(req.method==='HEAD')return new Response(null,{status:code,headers:h});
 const obj=await env.VIDEOS.get(key,range?{range}:undefined);return obj?new Response(obj.body,{status:code,headers:h}):err('Không tìm thấy tệp.',404);
}
async function renderAPI(req,env,p) {
 const secret=env.RENDER_TOKEN;if(!secret||secret.length<32||!same(req.headers.get('authorization'),'Bearer '+secret))return err('Không có quyền.',403);
 if(req.method!=='POST')return err('Sai phương thức.',405);
 if(p==='/api/render/claim'){
  await expire(env);
  const lease=random(16),t=now();
  const j=await db(env,"UPDATE jobs SET state='dang',lease=?,lease_until=?,updated_at=? WHERE id=(SELECT id FROM jobs WHERE state='cho' ORDER BY created_at LIMIT 1) AND state='cho' RETURNING id,kind,payload,lease",lease,t+10800,t).first();
  return json({job:j?{id:j.id,kind:j.kind,lease:j.lease,payload:JSON.parse(j.payload),prefix:'jobs/'+j.id+'/'+j.lease+'/'}:null});
 }
 const m=p.match(/^\/api\/render\/([a-f0-9]{32})\/(complete|fail)$/);
 if(!m)return err('Không tìm thấy.',404);
 const d=await body(req,200000),j=await first(env,"SELECT * FROM jobs WHERE id=? AND state='dang' AND lease=? AND lease_until>?",m[1],String(d.lease||''),now());
 if(!j)return err('Công việc đã hết hạn.',409);
 if(m[2]==='fail'){
  await run(env,"UPDATE jobs SET state='loi',error=?,updated_at=? WHERE id=? AND state='dang' AND lease=?",text(d.error||'Máy dựng báo lỗi.',400),now(),j.id,j.lease);
  return json({ok:true});
 }
 if(!await env.VIDEOS.head(keyFor(j,'video.mp4')))return err('Chưa có tệp video.',409);
 const info=d.info&&typeof d.info==='object'&&!Array.isArray(d.info)?d.info:{};
 info.ok=true; info.file='video.mp4';info.file_ngang=await env.VIDEOS.head(keyFor(j,'video_ngang.mp4'))?'video_ngang.mp4':null;
 info.script=JSON.parse(j.payload).script; const encoded=JSON.stringify(info);
 if(encoded.length>160000)return err('Thông tin video quá lớn.');
 const saved=await db(env,"UPDATE jobs SET state='xong',info=?,updated_at=? WHERE id=? AND state='dang' AND lease=? RETURNING id",encoded,now(),j.id,j.lease).first();
 return saved?json({ok:true}):err('Công việc đã hết hạn.',409);
}
function decorate(page,user,drafts) {
 const init='<script>const accountData='+safeJson({email:user.email,role:user.role,drafts})+';const studioStorage=(()=>{const data=Object.assign(Object.create(null),accountData.drafts);const timers=new Map();function save(name,value){clearTimeout(timers.get(name));timers.set(name,setTimeout(()=>fetch("/api/account/draft",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({name,value}),keepalive:JSON.stringify(value).length<30000}).catch(()=>{}),200));}return {getItem:k=>Object.hasOwn(data,k)?data[k]:null,setItem(k,v){data[k]=String(v);save(k,data[k]);},removeItem(k){delete data[k];save(k,null);}}})();const oldFetch=window.fetch.bind(window);window.fetch=async(...args)=>{const r=await oldFetch(...args);if(r.status===401&&String(args[0]).startsWith("/"))location.reload();return r;};document.addEventListener("DOMContentLoaded",()=>{const nav=document.createElement("div");nav.style.cssText="position:fixed;bottom:12px;right:12px;z-index:9999;background:#fff;padding:8px 10px;border-radius:12px;box-shadow:0 2px 14px #0003;font:14px Arial;color:#333;display:flex;gap:8px;align-items:center";const a=document.createElement("a");a.href="/account";a.textContent="Tài khoản";const b=document.createElement("button");b.textContent="Đăng xuất";b.onclick=async()=>{await oldFetch("/api/account/logout",{method:"POST"});location.href="/account";};nav.append(a,b);document.body.append(nav);});</script>';
 const markup=page.replace(/\blocalStorage\b/g,'studioStorage').replace(/Dựng trên máy chủ GitHub/g,'Dựng trên máy chủ riêng');
 return /<head(?:\s[^>]*)?>/i.test(markup)?markup.replace(/<head(?:\s[^>]*)?>/i,m=>m+init):markup.replace(/<html(?:\s[^>]*)?>/i,m=>m+init);
}
async function shared(req,env,p) {
 // Only public, shared library resources can reach legacy handlers. No legacy job, user write, paid API, or arbitrary release asset route is reachable.
 const allowed=/^\/(?:api\/(?:ph\/catalog|kho|phatam|truong\/[a-z0-9_]+|nhac|mau-truong)|ph\/(?:nv\/\d{1,3}\.png|canh\/\d{1,2}\.jpg|mau\.txt)|kc\/(?:may_dien\.js|mau\.txt|mau_yt\.txt|mau_chuyen\.txt|chu\.ttf|than-(?:500|700|800)\.otf|nen\/[a-z0-9_]+\.jpg)|img\/(?:kho\/[a-z0-9_]+\.png|a\/truong\/[a-z0-9_]+\/[a-z0-9_]+\.(?:jpe?g|png|webp))|a\/nhac\/[a-z0-9_]+\.(?:m4a|mp3|aac|wav|ogg))$/i;
 if(req.method!=='GET'||!allowed.test(p)) return null;
 const pass=random();const h=new Headers(req.headers);h.set('cookie','hdvt='+await sha(pass+'|hdvetay'));
 const bindings={...env,APP_PASSWORD:pass,CLAUDE_KEY:undefined,SUPADATA_KEY:undefined};
 if(p==='/api/ph/catalog'||p.startsWith('/ph/nv/')){
  const catalogResponse=await legacy.fetch(new Request(new URL('/api/ph/catalog',req.url),{headers:h}),bindings);if(!catalogResponse.ok)return catalogResponse;
  const catalog=await catalogResponse.json();const n=catalog.actor.length-catalog.added.length;
  if(p==='/api/ph/catalog'){for(const k of ['actor','default_cast','walker'])catalog[k]=catalog[k].slice(0,n);catalog.added=[];return json(catalog);}
  if(Number(p.split('/').pop().split('.')[0])>=n)return err('Không tìm thấy nhân vật.',404);
 }
 return legacy.fetch(new Request(req,{headers:h}),bindings);
}
export default {async fetch(req,env){
 const u=new URL(req.url),p=u.pathname,method=req.method;
 if(!env.DB||!env.VIDEOS||!env.STUDIO_AUTH_SECRET||env.STUDIO_AUTH_SECRET.length<32)return err('Studio chưa được cấu hình đầy đủ.',503);
 try{
  if(p.startsWith('/api/render/'))return await renderAPI(req,env,p);
  if(!['GET','HEAD','OPTIONS'].includes(method)&&req.headers.get('origin')!==u.origin)return err('Nguồn yêu cầu không hợp lệ.',403);
  const user=await session(req,env);
  if(p==='/account'&&method==='GET')return html(ACCOUNT_PAGE);
  if(p==='/api/account/setup-needed'&&method==='GET')return json({setup:!await first(env,'SELECT id FROM users LIMIT 1')});
  if(p==='/api/account/bootstrap'&&method==='POST'){
   if(!await throttle(req,env,'bootstrap',5))return err('Thử lại sau.',429);
   const d=await body(req,4096),email=emailOf(d.email);
   if(!env.BOOTSTRAP_TOKEN||env.BOOTSTRAP_TOKEN.length<32||!same(d.token,env.BOOTSTRAP_TOKEN))return err('Không có quyền.',403);
   if(!validEmail(email)||!validPassword(d.password))return err('Email không hợp lệ hoặc mật khẩu phải từ 12 đến 128 ký tự.');
   const id=random(16),salt=random(16),hash=await passwordHash(d.password,salt,env.STUDIO_AUTH_SECRET);
   const created=await db(env,"INSERT INTO users(id,email,role,password_hash,salt,created_at) SELECT ?,?,'admin',?,?,? WHERE NOT EXISTS(SELECT 1 FROM users) RETURNING id",id,email,hash,salt,now()).first();
   return created?await newSession(env,id):err('Studio đã được khởi tạo.',409);
  }
  if(p==='/api/account/login'&&method==='POST'){
   if(!await throttle(req,env,'login'))return err('Quá nhiều lần đăng nhập. Thử lại sau 10 phút.',429);
   const d=await body(req,4096),email=emailOf(d.email);
   if(!validEmail(email)||!validPassword(d.password))return err('Email hoặc mật khẩu không đúng.',401);
   const account=await first(env,'SELECT * FROM users WHERE email=? AND disabled=0',email);
   const hash=await passwordHash(d.password,account?.salt||'dummy-salt',env.STUDIO_AUTH_SECRET);
   if(!account||!account.password_hash||!same(account.password_hash,hash))return err('Email hoặc mật khẩu không đúng.',401);
   if(user){const t=readCookie(req);await run(env,'DELETE FROM sessions WHERE token_hash=?',await sha(t));}
   return await newSession(env,account.id);
  }
  if(p==='/api/account/activate'&&method==='POST'){
   if(!await throttle(req,env,'activate',10))return err('Thử lại sau.',429);
   const d=await body(req,4096),email=emailOf(d.email);
   if(!validEmail(email)||!validPassword(d.password)||typeof d.token!=='string'||!/^[a-f0-9]{64}$/.test(d.token))return err('Email, mã mời hoặc mật khẩu không hợp lệ.');
   const salt=random(16),hash=await passwordHash(d.password,salt,env.STUDIO_AUTH_SECRET);
   const a=await db(env,"UPDATE users SET password_hash=?,salt=?,invite_hash=NULL,invite_until=NULL WHERE email=? AND invite_hash=? AND invite_until>? AND password_hash IS NULL AND disabled=0 RETURNING id",hash,salt,email,await sha(d.token),now()).first();
   return a?await newSession(env,a.id):err('Mã mời không đúng, đã dùng hoặc hết hạn.',403);
  }
  if(p==='/api/account/logout'&&method==='POST'){
   if(user)await run(env,'DELETE FROM sessions WHERE token_hash=?',await sha(readCookie(req)));
   return json({ok:true},200,{'set-cookie':setCookie('',0)});
  }
  if(!user){if(['GET','HEAD'].includes(method)&&['/','/index.html','/ke-chuyen','/ke-chuyen/','/phim-hay','/phim-hay/'].includes(p))return Response.redirect(u.origin+'/account',302);return err('Cần đăng nhập.',401);}
  if(p==='/api/account/me'&&method==='GET')return json({user});
  if(p==='/api/account/invite'&&method==='POST'){
   if(user.role!=='admin')return err('Chỉ quản trị được mời tài khoản.',403);
   const d=await body(req,4096),email=emailOf(d.email),token=random();
   if(!validEmail(email))return err('Email không hợp lệ.');
   const a=await db(env,"INSERT INTO users(id,email,role,invite_hash,invite_until,created_at) VALUES(?,?,'member',?,?,?) ON CONFLICT(email) DO UPDATE SET invite_hash=excluded.invite_hash,invite_until=excluded.invite_until WHERE users.role='member' AND users.password_hash IS NULL AND users.disabled=0 RETURNING id",random(16),email,await sha(token),now()+7*86400,now()).first();
   return a?json({ok:true,email,token,expires:7}):err('Tài khoản đã tồn tại hoặc bị khóa.',409);
  }
  if(p==='/api/account/users'&&method==='GET'){
   if(user.role!=='admin')return err('Không có quyền.',403);
   return json({users:await all(env,"SELECT id,email,role,disabled,created_at,password_hash IS NOT NULL AS active FROM users ORDER BY created_at DESC LIMIT 200")});
  }
  if(p==='/api/account/disable'&&method==='POST'){
   if(user.role!=='admin')return err('Không có quyền.',403);
   const d=await body(req,4096);if(!idOK(d.id)||d.id===user.id)return err('Tài khoản không hợp lệ.');
   await run(env,"UPDATE users SET disabled=? WHERE id=? AND role='member'",d.disabled?1:0,d.id);
   if(d.disabled)await run(env,'DELETE FROM sessions WHERE user_id=?',d.id);
   return json({ok:true});
  }
  if(p==='/api/account/draft'&&method==='POST'){
   const d=await body(req,300000);if(!keyOK(d.name))return err('Tên bản nháp không hợp lệ.');
   if(d.value===null){await run(env,'DELETE FROM drafts WHERE user_id=? AND name=?',user.id,d.name);return json({ok:true});}
   if(typeof d.value!=='string'||d.value.length>70000)return err('Bản nháp quá lớn.');
   const row=await db(env,'INSERT INTO drafts(user_id,name,value) SELECT ?,?,? WHERE (SELECT count(*) FROM drafts WHERE user_id=?)<60 OR EXISTS(SELECT 1 FROM drafts WHERE user_id=? AND name=?) ON CONFLICT(user_id,name) DO UPDATE SET value=excluded.value RETURNING name',user.id,d.name,d.value,user.id,user.id,d.name).first();
   return row?json({ok:true}):err('Quá nhiều bản nháp.',429);
  }
  if(method==='GET'&&['/','/index.html','/ke-chuyen','/ke-chuyen/','/phim-hay','/phim-hay/'].includes(p)){
   const drafts=Object.fromEntries((await all(env,'SELECT name,value FROM drafts WHERE user_id=?',user.id)).map(x=>[x.name,x.value]));
   const page=p.startsWith('/ke-chuyen')?KC_PAGE:p.startsWith('/phim-hay')?PH_PAGE:PAGE;
   return html(decorate(page,user,drafts));
  }
  let m=p.match(/^\/api\/(?:(kc|ph)\/)?(tao|ds|xoa|trangthai\/([a-f0-9]{32}))$/);
  if(m){
   const kind=m[1]||'job',op=m[2];
   if(op==='tao'&&method==='POST')return await createJob(env,user,kind,await body(req));
   if(op==='ds'&&method==='GET'){
    await expire(env);const rows=await all(env,"SELECT * FROM jobs WHERE user_id=? AND kind=? AND state='xong' ORDER BY created_at DESC LIMIT 100",user.id,kind);
    return json({items:rows.map(j=>{const i=JSON.parse(j.info||'{}');return {id:j.id,title:i.title,seconds:i.seconds,at:new Date(j.created_at*1000).toISOString(),script:i.script||'',ngang:!!i.file_ngang,khung:i.khung,che:i.che||'duhoc',chuong:i.chuong||[]};})});
   }
   if(op==='xoa'&&method==='POST'){
    const d=await body(req,4096),j=await own(env,user,d.id,kind);if(!j)return err('Không tìm thấy video.',404);
    if(j.state==='dang')return err('Video đang dựng; hãy chờ máy dựng kết thúc.',409);
    const deleted=await db(env,"UPDATE jobs SET state='deleted',payload='{}',info=NULL,error=NULL,updated_at=? WHERE id=? AND user_id=? AND state<>'dang' RETURNING id",now(),j.id,user.id).first();
    if(!deleted)return err('Video đang dựng hoặc không còn tồn tại.',409);
    if(j.lease)await env.VIDEOS.delete(files.map(f=>keyFor(j,f)));
    return json({ok:true});
   }
   if(m[3]&&method==='GET'){await expire(env);return outputStatus(await own(env,user,m[3],kind));}
   return err('Sai phương thức.',405);
  }
  m=p.match(/^\/(?:(kc|ph)\/)?v\/([a-f0-9]{32})(?:\/(tai|bia|ngang|ngang_tai))?$/);
  if(m&&['GET','HEAD'].includes(method))return await privateVideo(req,env,user,m[1]||'job',m[2],m[3]||'');
  if(p==='/api/giong'&&method==='GET')return json({voices:[],clones:[]});
  if(p==='/api/nghethu'&&method==='GET')return json({items:[],running:false,at:null});
  if(p==='/api/kho-cho'&&method==='GET')return json({pending:false});
  if(p==='/manifest.webmanifest'&&method==='GET')return json({name:'Làm Chơi Video Studio',short_name:'Video Studio',start_url:'/',display:'standalone'});
  const sharedResponse=await shared(req,env,p);if(sharedResponse)return sharedResponse;
  return err('Chức năng chưa mở trong bản nhiều tài khoản.',403);
 }catch(e){console.error('Studio request failed',p,e?.name);return err(e instanceof SyntaxError?'Dữ liệu không hợp lệ.':'Không xử lý được yêu cầu. Kiểm tra cấu hình hoặc dữ liệu.',500);}
}};
