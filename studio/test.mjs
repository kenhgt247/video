import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
const source=readFileSync(new URL('../web/src/studio.js',import.meta.url),'utf8')
 .replace(/^import PAGE.*$/m,"const PAGE='<html><head></head><body>Private page</body></html>';")
 .replace(/^import KC_PAGE.*$/m,"const KC_PAGE=PAGE;")
 .replace(/^import PH_PAGE.*$/m,"const PH_PAGE=PAGE;")
 .replace(/^import legacy.*$/m,"const legacy={fetch:()=>new Response('public shared asset')};")
 .replace(/^export \{ AiProxy \}.*$/m,'')
 .replace(/^import ACCOUNT_PAGE.*$/m,"const ACCOUNT_PAGE='Account page';");
const studio=(await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))).default;
const sql=new DatabaseSync(':memory:');
sql.exec(readFileSync(new URL('../web/studio-schema.sql',import.meta.url),'utf8'));
const objects=new Map();
const env={DB:{prepare(q){return {bind(...p){return {async first(){return sql.prepare(q).get(...p)||null},async all(){return {results:sql.prepare(q).all(...p)}},async run(){return sql.prepare(q).run(...p)}}}}}},
 VIDEOS:{async head(k){const b=objects.get(k);return b?{size:b.length,httpEtag:'"etag"'}:null},async get(k,opt){const b=objects.get(k);if(!b)return null;const r=opt?.range;return {body:r?b.slice(r.offset,r.offset+r.length):b}},async delete(keys){for(const k of keys)objects.delete(k)}},
 STUDIO_AUTH_SECRET:'s'.repeat(64),BOOTSTRAP_TOKEN:'b'.repeat(64),RENDER_TOKEN:'r'.repeat(64),RENDER_ENABLED:'true'};
const origin='https://video.lamchoi.app';
async function req(path,{data,cookie,token,headers={},method}={}){
 const h=new Headers(headers);if(cookie)h.set('cookie',cookie);if(token)h.set('authorization','Bearer '+token);
 if(data!==undefined)h.set('content-type','application/json');
 if(!h.has('origin'))h.set('origin',origin);
 return studio.fetch(new Request(origin+path,{method:method||(data===undefined?'GET':'POST'),headers:h,body:data===undefined?undefined:JSON.stringify(data)}),env);
}
const ck=r=>r.headers.get('set-cookie').split(';')[0];
const pw='long-test-password';
let res=await req('/');assert.equal(res.status,302);
res=await req('/api/account/bootstrap',{data:{email:'admin@example.com',password:pw,token:env.BOOTSTRAP_TOKEN}});assert.equal(res.status,200);const admin=ck(res);
assert.equal((await req('/api/account/bootstrap',{data:{email:'evil@example.com',password:pw,token:env.BOOTSTRAP_TOKEN}})).status,409);
res=await req('/api/account/invite',{cookie:admin,data:{email:'a@example.com'}});const aInvite=await res.json();assert(aInvite.token);
res=await req('/api/account/activate',{data:{email:'a@example.com',password:pw,token:aInvite.token}});assert.equal(res.status,200);const a=ck(res);
assert.equal((await req('/api/account/activate',{data:{email:'a@example.com',password:pw,token:aInvite.token}})).status,403);
assert.equal((await req('/api/account/invite',{cookie:a,data:{email:'b@example.com'}})).status,403);
res=await req('/api/account/invite',{cookie:admin,data:{email:'b@example.com'}});const bInvite=await res.json();
res=await req('/api/account/activate',{data:{email:'b@example.com',password:pw,token:bInvite.token}});const b=ck(res);
assert.equal((await req('/api/account/draft',{cookie:a,data:{name:'hdvt_script',value:'SECRET_DRAFT_A'}})).status,200);
assert.equal((await req('/api/account/draft',{cookie:a,data:{name:'hdvt_script',value:'bad'},headers:{origin:'https://evil.example'}})).status,403);
assert.match(await (await req('/',{cookie:a})).text(),/SECRET_DRAFT_A/);
assert.doesNotMatch(await (await req('/',{cookie:b})).text(),/SECRET_DRAFT_A/);
res=await req('/api/tao',{cookie:a,data:{script:'Private script only belonging to account A'}});assert.equal(res.status,200);const id=(await res.json()).id;
assert.equal((await req('/api/tao',{cookie:a,data:{script:'Another private script while first in queue'}})).status,429);
assert.equal((await req('/api/trangthai/'+id,{cookie:b})).status,404);
assert.equal((await req('/api/render/claim',{data:{},token:'wrong'})).status,403);
res=await req('/api/render/claim',{data:{},token:env.RENDER_TOKEN});const job=(await res.json()).job;assert.equal(job.id,id);
assert.equal((await req('/api/xoa',{cookie:a,data:{id}})).status,409);
objects.set(job.prefix+'video.mp4',new Uint8Array([1,2,3,4,5]));
res=await req('/api/render/'+id+'/complete',{data:{lease:job.lease,info:{title:'Private A',seconds:3}},token:env.RENDER_TOKEN});assert.equal(res.status,200);
assert.equal((await (await req('/api/ds',{cookie:b})).json()).items.length,0);
assert.equal((await (await req('/api/ds',{cookie:a})).json()).items.length,1);
assert.equal((await req('/v/'+id,{cookie:b})).status,404);
assert.equal((await req('/v/'+id,{cookie:a,headers:{range:'bytes=1-2'}})).status,206);
assert.equal((await req('/api/xoa',{cookie:b,data:{id}})).status,404);
assert.equal((await req('/api/phatam',{cookie:a,data:{add:{x:'x'}}})).status,403);
assert.equal((await req('/a/giong/123',{cookie:a})).status,403);
assert.equal((await req('/api/xoa',{cookie:a,data:{id}})).status,200);
assert.equal((await req('/v/'+id,{cookie:a})).status,404);
assert.equal((await req('/api/account/logout',{cookie:a,method:'POST'})).status,200);
assert.equal((await req('/api/account/me',{cookie:a})).status,401);
console.log('PASS: bootstrap, invites, roles, CSRF, draft isolation, queue, owner checks, Range, deletion, logout');
