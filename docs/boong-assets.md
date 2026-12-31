# Boong Video — Thư viện tài nguyên, giai đoạn 2

Bộ tài nguyên Boong v1 được tạo bằng hình học procedural, không tải tài nguyên bên ngoài. Tích hợp vào engine Anime và kho cảnh/đạo cụ dùng chung, giữ nguyên catalogue cũ.

- 5 vai: Boong (đầu tròn, mũ đỏ), NPC nam/nữ, nhà khoa học, trẻ em.
- 4 cảnh: phố Boong, phòng thí nghiệm Boong, đảo hoang Boong, bề mặt mặt trăng Boong.
- 4 đạo cụ: la bàn, đèn tín hiệu, mẫu đá, máy đo.
- 3 cử chỉ: quan sát Boong, giật mình Boong, giải thích Boong.
- Kịch bản thử: anime/mau/boong_what_if.txt (3 cảnh, không nhạc).

## Cách sử dụng
Chọn nhóm **BỐI CẢNH BOONG / WHAT IF** và **NHÂN VẬT BOONG** trong thư viện Anime. Có thể dùng tên tài nguyên trực tiếp trong kịch bản. Các đạo cụ nằm trong nhóm đồ cầm tay / đặt cảnh tương ứng. Không thay đổi các vai và cảnh cũ.

## Bảo trì và kiểm thử
Sửa catalogue trong anime/boong_assets.js, không sửa tay anime/hinh_chung.js.
Sau khi cập nhật:
```sh
python anime/gop_hinh.py
node tests/boong_assets_static.cjs
python -m pip install playwright
python -m playwright install chromium
python tests/boong_assets_smoke.py
```
Workflow Verify Boong assets thực hiện kiểm tra và xuất ảnh 3 cảnh khi có Chromium/WebGL. Đây là nền tảng đầu tiên, chưa phải bản nâng cấp toàn bộ diễn xuất, ánh sáng, giao diện hay pipeline video. Không hợp nhất vào main trước khi kiểm tra ảnh.
