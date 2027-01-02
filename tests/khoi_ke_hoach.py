"""Blocky mode: whole-script story plan ("KẾ HOẠCH") drives looks, props, set dressing, weather, acting and framing (timeline only).
Uses the hat script out/thu_web/kb_doi_mu_nguoi_khac.txt with a hand-written plan standing in for the AI answer.
Run: PYTHONIOENCODING=utf-8 python tests/khoi_ke_hoach.py   (needs playwright + Chromium)"""
from pathlib import Path
import json, sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
SCRIPT = (root / 'out/thu_web/kb_doi_mu_nguoi_khac.txt').read_text(encoding='utf-8')
PLAN = {
    'vai': {'Cô Lan': {'mu': 0}, 'Thằng Bự': {'mu': 4, 'mau': '#e53935'}, 'Người Lạ': {'mu': 16}},
    'thu': [{'ten': 'Con Mực', 'loai': 'cho', 'chu': 'Boong'}],
    'do': [{'ma': 'mu_ong', 'mu': 8, 'chu': 'Ông Nội'}, {'ma': 'mu_tu', 'mu': 16, 'chu': 'Chú Tư'}, {'ma': 'mu_bu', 'mu': 4, 'chu': 'Thằng Bự'},
           {'ma': 'mu_na', 'mu': 4, 'mau': '#ff6f9e', 'chu': 'Bé Na'}, {'ma': 'gia', 'id': 'khong_co_id', 'chu': 'Boong'}],
    'canh': [{'c': 3, 'dat': ['xe_may', 'tuong_gach_vo', 'khong_co']}, {'c': 4, 'dat': ['cay_dua']}],
    'dong': [
        {'i': 2, 'dien': [{'ai': 'Bé Na', 'cu': 'ngủ gật', 'e': 'ngu'}], 'do': [{'ma': 'mu_ong', 'o': 'dau', 'ai': 'Bé Na', 'tam': 1}]},
        {'i': 3, 'khung': ['Boong'], 'do': [{'ma': 'mu_tu', 'o': 'dau', 'ai': 'Con Mực', 'tam': 1}]},
        {'i': 5, 'khung': ['Người Lạ'], 'dien': [{'ai': 'Boong', 'cu': 'bay lượn'}]},
        {'i': 10, 'do': [{'ma': 'mu_tu', 'o': 'dau', 'ai': 'Thằng Bự'}]},
        {'i': 13, 'khung': ['Thằng Bự']},
        {'i': 16, 'do': [{'ma': 'mu_tu', 'o': 'bay', 'ai': 'Cô Lan'}]},
        {'i': 18, 'khung': ['Chú Tư'], 'the': 0},
        {'i': 20, 'do': [{'ma': 'mu_ong', 'o': 'dau', 'ai': 'Thằng Bự'}]},
        {'i': 24, 'troi': 'mua'},
        {'i': 25, 'do': [{'ma': 'mu_tu', 'o': 'dat'}, {'ma': 'mu_ong', 'o': 'dat'}]},
        {'i': 29, 'do': [{'ma': 'mu_na', 'o': 'dau', 'ai': 'Boong'}]},
        {'i': 30, 'do': [{'ma': 'mu_ong', 'o': 'dau', 'ai': 'Ông Nội'}, {'ma': 'mu_tu', 'o': 'dau', 'ai': 'Chú Tư'},
                         {'ma': 'mu_bu', 'o': 'dau', 'ai': 'Thằng Bự'}, {'ma': 'mu_na', 'o': 'dau', 'ai': 'Bé Na'}]},
        {'i': 99, 'khung': ['Boong']},
    ],
}
# an AI prop label that tries to make Bé Na run on her dozing line (the script says "(buồn ngủ, ngủ gật)")
LABEL = 'NHÃN ĐẠO CỤ: [{"i":2,"dien":[{"ai":"Bé Na","cu":"chạy"}]}]'

JS = r"""([s,plan,label])=>{const H=28|512|1024,O={kieu:'khoi',khoi:true};
 const run=src=>{const kb=docKB(src,O);thuGia(src,O);return {kb,tl:TL_};};
 const win=(tl,i)=>{const N=[...tl.noi].sort((a,b)=>a.t-b.t),k=N.findIndex(n=>n.i===i);return [N[k].t,k+1<N.length?N[k+1].t:tl.T];};
 const hat=(tl,ci,n,t)=>{const p=tl.canh[ci].P[n];let id=p.vai;for(const q of p.muT||[])if(q[0]<=t)id=q[1];return VAI[id].pk&H;};
 const pet=(tl,ci,t)=>{const o=tl.dan.find(q=>q.ci===ci&&q.pet);if(!o)return 'none';let h=null;for(const q of o.mu||[])if(q[0]<=t)h=q[1];return h?h.bit:0;};
 const seated=(tl,ci,n,i)=>{const[a,b]=win(tl,i),p=tl.canh[ci].P[n],r=[];for(let t=a+.5;t<b;t+=.4){const q=dien_(p,t);r.push(dien(x=>tuThe(q,x),t).gh?1:0);}return r;};
 const inLine=(tl,i)=>{const[a,b]=win(tl,i);return tl.shots.filter(s=>!['ket','dung'].includes(s.k)&&!s.vb&&Math.min(s.t1,b)-Math.max(s.t0,a)>(s.t1-s.t0)*.5);};
 const mid=(tl,i)=>{const[a,b]=win(tl,i);return (a+b)/2;};
 // 1) keyword fallback only (no plan), with the conflicting AI label
 const A=run(s+'\n'+label);
 // 2) with the plan (and the same label)
 const Bs=s+'\nKẾ HOẠCH: '+JSON.stringify(plan)+'\n'+label,B=run(Bs),kh=B.kb.kh,c=B.tl.canh,e=(ci)=>c[ci].t1-.05;
 return {
  fbPet:pet(A.tl,0,mid(A.tl,3)),fbSeat:seated(A.tl,0,'Bé Na',2),
  petL3:pet(B.tl,0,mid(B.tl,3)),petL4:pet(B.tl,0,mid(B.tl,4)),seat:seated(B.tl,0,'Bé Na',2),
  na2:hat(B.tl,0,'Bé Na',mid(B.tl,2)),ong2:hat(B.tl,0,'Ông Nội',mid(B.tl,2)),ong4:hat(B.tl,0,'Ông Nội',mid(B.tl,4)),
  l13:inLine(B.tl,13).map(s=>s.ai||[]),l18:inLine(B.tl,18).map(s=>s.ai||[]),
  card18:(B.tl.the||[]).some(q=>{const[a,b]=win(B.tl,18);return q.t0>=a-.1&&q.t0<b;}),
  fbL18:inLine(A.tl,18).map(s=>s.ai||[]),
  bu2:hat(B.tl,2,'Thằng Bự',e(2)),tu2:hat(B.tl,2,'Chú Tư',e(2)),
  lan3:hat(B.tl,3,'Cô Lan',e(3)),bu3:hat(B.tl,3,'Thằng Bự',e(3)),tu3:hat(B.tl,3,'Chú Tư',e(3)),
  fly:(B.tl.bay||[]).filter(b=>String(b.id).startsWith('mu_bay_')).map(b=>[b.id,b.ai,!!b.kh]),
  bu4:hat(B.tl,4,'Thằng Bự',e(4)),boong4:hat(B.tl,4,'Boong',e(4)),
  sang:['Ông Nội','Thằng Bự','Boong','Bé Na'].map(n=>hat(B.tl,5,n,e(5))),
  rain:(B.tl.tt||[]).some(q=>q.ci===4&&q.k==='mua_troi'&&q.t0<=win(B.tl,24)[0]+.1),
  dat3:B.kb.canh[3].dat||[],dat4:B.kb.canh[4].dat||[],
  lanLook:VAI[B.kb.vai['Cô Lan']].pk&H,buLook:(VAI[B.kb.vai['Thằng Bự']].pkA||[])[0],
  dropped:{vai:Object.keys(kh.vai),do:kh.do.map(d=>d.ma),l5:!!kh.dong[5],l99:!!kh.dong[99]},
  dungCanh:dsDungCanhAI().map(x=>x.id),
 };}"""

with sync_playwright() as p:
    b = p.chromium.launch(args=['--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto((root / 'anime/phim.html').as_uri()); pg.evaluate('san()'); r = pg.evaluate(JS, [SCRIPT, PLAN, LABEL]); b.close()
print(json.dumps(r, ensure_ascii=False))
ok = [
    ('no page errors', not err),
    ('fallback: "úp thử cái mũ của Chú Tư lên đầu" puts the fedora on Con Mực', r['fbPet'] == 16),
    ('fallback: "Bé Na (ngủ gật)" stays seated though an AI label says run', len(r['fbSeat']) > 3 and all(r['fbSeat'])),
    ('plan: Con Mực wears the fedora on its line only', r['petL3'] == 16 and r['petL4'] == 0),
    ('plan: Bé Na sits dozing for the whole line', len(r['seat']) > 3 and all(r['seat'])),
    ('plan: flashback line, Bé Na in Ông Nội\'s knit hat, back to him next line', r['na2'] == 8 and r['ong2'] == 0 and r['ong4'] == 8),
    ('plan: "Hôm nay tớ bao hết" is framed on Thằng Bự only', r['l13'] and all('Thằng Bự' in a for a in r['l13'])),
    ('plan: "cả làng reo hò" has no empty set shot and no inset card', r['l18'] and all(a for a in r['l18']) and not r['card18']),
    ('plan: Bự wears Chú Tư\'s fedora at the start line, Chú Tư bareheaded', r['bu2'] == 16 and r['tu2'] == 0),
    ('plan: the fedora flies to Cô Lan and stays on her; Bự picks up the knit hat', r['lan3'] == 16 and r['bu3'] == 8 and r['tu3'] == 0
     and any(i.startswith('mu_bay_16') and a == 'Cô Lan' and k for i, a, k in r['fly'])),
    ('plan replaces the keyword hat tracker (no duplicate flights)', all(k for _, _, k in r['fly'])),
    ('plan: rain takes the hats off, then Boong wears Bé Na\'s hat', r['bu4'] == 0 and r['boong4'] == 4),
    ('plan: next morning everyone has their own hat back', r['sang'] == [8, 4, 0, 4]),
    ('plan: rain weather on its line', r['rain']),
    ('plan: set dressing keeps only valid ids', 'xe_may' in r['dat3'] and 'tuong_gach_vo' not in r['dat3'] and 'cay_dua' in r['dat4']),
    ('plan: cast looks applied (Cô Lan no hat, Bự red cap)', r['lanLook'] == 0 and r['buLook'] == '#e53935'),
    ('plan: unknown names, ids, poses and lines are dropped', 'Người Lạ' not in r['dropped']['vai'] and 'gia' not in r['dropped']['do']
     and not r['dropped']['l5'] and not r['dropped']['l99']),
    ('set-dressing list has trees and no internal meshes', 'cay_dua' in r['dungCanh'] and not any(x.endswith('_vo') or x.startswith('tuong_') for x in r['dungCanh'])),
]
bad = [n for n, v in ok if not v]
for n, v in ok: print('ok  ' if v else 'FAIL', n)
print('ERR', err) if err else None
sys.exit(1 if bad else 0)
