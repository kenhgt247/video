// Engine integration tests without browser, GPU or third-party packages.
// Canvas is stubbed ONLY for loading. No claim of visual rendering.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const root = path.resolve(__dirname,'..');
function context() {
  const c={console,performance,document:{createElement(tag){assert.equal(tag,'canvas');return {width:0,height:0,getContext(){return {};}};}}};
  c.window=c;return vm.createContext(c);
}
const sandbox=context(),run=s=>vm.runInContext(s,sandbox);
const html=fs.readFileSync(path.join(root,'anime/phim.html'),'utf8');
for(const [,file] of html.matchAll(/<script src="([^"]+)"><\/script>/g))run(fs.readFileSync(path.join(root,'anime',file),'utf8'));
sandbox.script=fs.readFileSync(path.join(root,'anime/mau/boong_what_if.txt'),'utf8');
const info=run(`(()=>{
 const actors=Object.values(VAI).filter(a=>a.boongAsset);
 const scenes=Object.entries(KHO).filter(([,a])=>a.boongAsset);
 const props=Object.values(VAT).filter(a=>a.boongAsset);
 const checks=[];
 for(const a of actors) {if(timVai(a.ten)!==a.id)throw Error('Actor alias: '+a.id);checks.push(a.id);}
 for(const [id,s] of scenes){if(timNoi(s.ten)?.id!==id)throw Error('Scene alias: '+id);
   const l=new Luoi();s.dung(l,s.buoi[0]);if(!l.v.length||l.v.length%36||l.v.some(n=>!Number.isFinite(n)))throw Error('Scene mesh: '+id);checks.push(id);}
 for(const a of props){if(timDo(a.ten)!==a.id)throw Error('Prop alias: '+a.id);const l=new Luoi();a.ve(l);if(!l.v.length||l.v.length%36||l.v.some(n=>!Number.isFinite(n)))throw Error('Prop mesh: '+a.id);checks.push(a.id);}
 for(const pose of ['quan sát boong','giật mình boong','giải thích boong']){if(timCu(pose)!==pose)throw Error('Gesture '+pose);for(const t of [0,1,3])if(JSON.stringify(CUCHI[pose](t)).includes('null'))throw Error('Invalid pose');}
 const kb=docKB(script);if(kb.bao.length||kb.thieu.length)throw Error(JSON.stringify({warn:kb.bao,missing:kb.thieu}));
 if(kb.vai.Boong!=='boong'||kb.canh.length!==3)throw Error('Parsed script '+JSON.stringify(kb.vai));
 return {actors:actors.length,scenes:scenes.length,props:props.length,gestures:3,scriptScenes:kb.canh.map(c=>c.id),checks};
})()`);
assert.equal(info.actors,5);assert.equal(info.scenes,4);assert.equal(info.props,4);
const shared=context();vm.runInContext(fs.readFileSync(path.join(root,'anime/hinh_chung.js'),'utf8'),shared);
assert.equal(vm.runInContext("Object.keys(HP.KHO).filter(k=>k.startsWith('boong_')).length",shared),4);
assert.equal(vm.runInContext("Object.keys(HP.VAT).filter(k=>k.startsWith('boong_')).length",shared),4);
// UI and headless script order must both load the pack before parser.
const web=fs.readFileSync(path.join(root,'web/src/anime.html'),'utf8');
assert(web.indexOf('/am/boong_assets.js')>=0&&web.indexOf('/am/boong_assets.js')<web.indexOf('/am/may.js'));
console.log(JSON.stringify(info,null,2));
console.log('PASS: runtime catalog, geometry, aliases, gestures, script parser and shared-bundle registration (no WebGL).');
