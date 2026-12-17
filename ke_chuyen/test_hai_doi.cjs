// Chạy với node ke_chuyen/test_hai_doi.cjs từ thư mục gốc.
const assert = require('node:assert/strict');
const fs = require('node:fs');
global.window = global;
require('./may_dien.js');
const web = fs.readFileSync('web/src/ke_chuyen.html', 'utf8');
const src = web.split('const MAU_DOI = `')[1].split('`;')[0];
const kb = KC.parse(src);
assert.deepEqual(kb.bao, []);
assert.equal(kb.canh.length, 3);
assert.ok(kb.canh.every(c=>c.doi && c.co.join() === 'Nam,Tuấn'));
const loi = KC.loiCua(kb);
assert.equal(loi.length,11);
assert.ok(loi.every(q=>!q.loi.includes(':')));
for (const lengths of [undefined,loi.map((_,i)=>1+i*.13)]) {
  const tl = KC.build(KC.parse(src),lengths);
  const ds = tl.shots.map(s=>s.hai);
  assert.deepEqual(ds.slice(6,9).map(d=>d.zoom),[0,1,-1]);
  assert.equal(ds[3].sau[0].tien,8000000);
  assert.equal(ds[4].sau[0].tien,0);
  assert.equal(ds[2].sau[1].no,80000000);
  assert.equal(ds[9].tong,'Sau 4 năm · Giả định');
  assert.deepEqual(ds[9].sau.map(a=>[a.tien,a.no,a.hoc]),[[0,200000000,100],[10000000,0,null]]);
}
for (const invalid of ['NỢ TRÁI: -200000001','HỌC TRÁI: 130%','TIỀN TRÁI: 5 triệu']) {
  assert.ok(KC.parse(src.replace('HỌC TRÁI: 50%',invalid)).bao.length);
}
const cu = KC.parse(fs.readFileSync('ke_chuyen/MAU_CA_XOM.txt','utf8'));
assert.ok(KC.build(cu).shots.every(s=>!s.hai));
console.log('Hai cuộc đời OK');
