"""Gộp kho hình của Anime thành một tệp dùng chung cho Kể chuyện, Vẽ tay, Kịch tính: anime/hinh_chung.js (biến HP).
Sửa đồ vật, bối cảnh trong thư mục này xong thì chạy lại: python anime/gop_hinh.py"""
import os, re
O = os.path.dirname(os.path.abspath(__file__)); doc = lambda f: open(os.path.join(O, f), encoding='utf-8').read()
may = doc('may.js'); a = may.index('const NOI_={'); b = may.index('const timBuoi='); noi = may[a:b]
bo = re.search(r'^const bo=.*$', may, re.M).group(0)
T = ['canh.js', 'phong.js', 'do_vat.js', 'kho.js', 'canh_duhoc.js', 'canh_cotich.js', 'canh_them.js', 'cam_tay.js', 'khuon.js', 'cam_tay2.js', 'boong_assets.js', 'canh_khuon.js', 've_them.js', 've_phang.js']
gv = doc('ghep_vai.js'); mu = ''.join(f"MU_['{m[0]}']={{id:'{m[0]}',ten:'{m[1]}',goi:['{m[1]}',{m[2]}],mau:'{m[3]}'}};" for m in re.findall(r"mu_\('(\w+)','([^']+)',\[([^\]]*)\],'(#[0-9a-f]+)'", gv))   # mũ: chỉ lấy tên và màu
ta = gv[gv.index('const MAU_TEN='):gv.index('// mô tả trong dòng VAI')]   # bảng nghề và bộ đọc lời tả người
s = '// TỆP TỰ SINH bởi anime/gop_hinh.py, đừng sửa tay\nconst HP=(()=>{' + bo + '\nconst VAI={},MU_={},ghepVai=()=>({id:null}),VO=()=>{};\n'
for f in T:
    if f == 've_them.js': s += mu + '\n' + ta + '\n' + noi + '\nfor(const k in NOI_)if(!KHO[k])delete NOI_[k];\n'
    s += doc(f) + '\n'
s += 'return{VAT,KHO,KHUON,MON,NOI_,timDo,timNoi,docVe,nhanVe,veMau,lenhVe,xoaVe,hinhVat,hinhCanh,LENH_KHUON,docTa,timNghe};})();\nif(typeof window!=="undefined")window.HP=HP;\n'
s = s.replace("url(../engine/assets/fonts/Montserrat.ttf)", "")
open(os.path.join(O, 'hinh_chung.js'), 'w', encoding='utf-8').write(s); print('hinh_chung.js', len(s) // 1000, 'nghìn ký tự')
