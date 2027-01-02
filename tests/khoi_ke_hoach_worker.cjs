// Server-side story-plan validator (web/src/worker.js locKeHoach): unknown names / ids / poses / indexes never reach the renderer.
// Run: node tests/khoi_ke_hoach_worker.cjs
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../web/src/worker.js'), 'utf8');
const a = src.indexOf('const ALLOW_CU_AI'), f = src.indexOf('function locKeHoach'), m = /\r?\n}\r?\n/.exec(src.slice(f)), b = f + m.index + m[0].length;
const { locKeHoach } = new Function(src.slice(a, b) + '\nreturn { locKeHoach };')();
const ctx = { cast: ['Boong', 'Bé Na', 'Chú Tư'], props: ['cup'], dung: ['cay_xoai'], nCanh: 2, nLoi: 5 };
const raw = '```json\n' + JSON.stringify({
  vai: { 'bé na': { mu: 8, mau: '#FF00AA', kinh: 1 }, 'Người Lạ': { mu: 16 }, Boong: { mu: 3 } },
  thu: [{ ten: 'Con Mực', loai: 'cho', chu: 'Boong' }, { ten: 'Boong', loai: 'meo' }],
  do: [{ ma: 'mu_tu', mu: 16, chu: 'Chú Tư' }, { ma: 'cup', id: 'cup', chu: 'Boong' }, { ma: 'x', id: 'sung_laser' }, { ma: 'y', mu: 7 }],
  canh: [{ c: 0, dat: ['cay_xoai', 'tuong_gach_vo'] }, { c: 9, dat: ['cay_xoai'] }],
  dong: [
    { i: 1, khung: ['Bé Na', 'Ai Đó'], dien: [{ ai: 'Bé Na', cu: 'ngủ gật', e: 'ngu' }, { ai: 'Boong', cu: 'bay lượn' }], troi: 'bao', the: 0,
      do: [{ ma: 'mu_tu', o: 'dau', ai: 'con mực', tam: 1 }, { ma: 'x', o: 'tay', ai: 'Boong' }, { ma: 'mu_tu', o: 'bay' }] },
    { i: 7, khung: ['Boong'] }, { i: 2, troi: 'mua' }, { i: 3 },
  ],
}) + '\n```';
const k = locKeHoach(raw, ctx), bad = [];
const ok = (n, v) => { console.log((v ? 'ok   ' : 'FAIL ') + n); if (!v) bad.push(n); };
console.log(JSON.stringify(k));
ok('parses fenced JSON', !!k);
ok('cast names matched case-insensitively, unknown and bad hat bits dropped', k.vai['Bé Na'] && k.vai['Bé Na'].mu === 8 && k.vai['Bé Na'].mau === '#ff00aa' && !k.vai['Người Lạ'] && !('mu' in (k.vai.Boong || {})));
ok('pets: cast names cannot be pets', k.thu.length === 1 && k.thu[0].ten === 'Con Mực');
ok('props: hats by bit, others only from the catalog', k.do.map(d => d.ma).join() === 'mu_tu,cup');
ok('set dressing: only listed ids and real scenes', k.canh.length === 1 && k.canh[0].dat.join() === 'cay_xoai');
const l1 = k.dong.find(l => l.i === 1);
ok('line: frame, pose, face, card kept; unknown name / pose / weather dropped', l1 && l1.khung.join() === 'Bé Na' && l1.dien.length === 1 && l1.dien[0].cu === 'ngủ gật' && !l1.troi && l1.the === 0);
ok('line props: pet target kept with tam, unknown prop and target-less flight dropped', l1.do.length === 1 && l1.do[0].ai === 'Con Mực' && l1.do[0].tam === 1);
ok('out-of-range and empty lines dropped', !k.dong.some(l => l.i === 7 || l.i === 3) && k.dong.some(l => l.i === 2 && l.troi === 'mua'));
ok('garbage returns null', locKeHoach('not json', ctx) === null);
process.exit(bad.length ? 1 : 0);
