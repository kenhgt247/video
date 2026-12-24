# HD Vẽ Tay – Du Học Hải Dương

Phần mềm làm **video vẽ tay du học** (dọc 9:16, cho TikTok / Reels) chỉ từ một kịch bản.
Chỉ làm một việc, nhưng làm cho thật đẹp:

- Một tấm bảng lớn, máy quay lia theo lời đọc, cuối video lùi ra xem toàn cảnh.
- Nét đen là chính, chỉ tô màu ở hình mở đầu và hình chốt. Chữ quan trọng viết tay màu đỏ.
- Bàn tay cầm bút **Du Học Hải Dương** vẽ từng nét và viết từng chữ.
- Máy quay phóng nhanh vào chỗ quan trọng (con số, ngày tháng, từ khoá).
- Tự khoanh tròn con số, tự gạch chéo hình khi có chữ "miễn / không / bỏ", tự gạch chân từ khoá.
- Giọng đọc VieNeu-TTS (nam hoặc nữ), có **từ điển phát âm** cho từ tiếng Anh và tên trường.
- Độ dài 30 giây đến 3 phút (hoặc hơn): video dài tự chia thành nhiều bảng, mỗi bảng tối đa 8 ý.

## Kịch bản

Xem `KICH_BAN_MAU.txt`. Mỗi Ô cách nhau 1 dòng trống:

```
TIÊU ĐỀ: TOPIK 4 khỏi chứng minh tài chính?
NGUỒN: Bộ Tư pháp Hàn Quốc – thông báo về visa du học sinh

TOPIK 4 | khỏi chứng minh tiền?
Có TOPIK cấp bốn, sắp không cần chứng minh tài chính khi xin visa du học Hàn?

1. Miễn chứng minh | tài chính
Một: người có TOPIK cấp bốn được miễn chứng minh tài chính khi xin visa du học.

Bạn có TOPIK cấp mấy? | Comment hoặc inbox nhé! @logo
Bạn đang có TOPIK cấp mấy? Comment nhé, hoặc inbox Du Học Hải Dương để được tư vấn lộ trình.
```

- Dòng đầu của Ô: chữ viết lên bảng, `chữ to | chữ nhỏ`. Chữ to tối đa khoảng 18 ký tự.
- Các dòng sau: lời đọc.
- `1. ` `2. ` ở đầu: đánh số ý (vòng tròn cam).
- `@ten_hinh`: tự chọn hình trong kho (`engine/assets/kho`). Không ghi thì máy tự chọn theo nội dung.
- `@logo`: Ô kết (vẽ logo + lời kêu gọi). Không có thì máy tự thêm.
- Phần `KIỂM TRA` ở cuối (AI liệt kê nguồn để soát) không được đưa vào video.

**Nội dung chuẩn quyết định video đẹp.** Trên trang web có nút "Chép câu lệnh" để nhờ ChatGPT / Gemini viết kịch bản đúng định dạng, chỉ dùng thông tin chính thức và có ghi nguồn.

## Cài đặt (một lần)

1. **Bật GitHub Actions cho kho này.** Tài khoản đang bị chặn Actions ở kho riêng tư (vấn đề thanh toán), nên một trong hai cách:
   - Đặt kho ở chế độ **Public** (Settings → General → Danger Zone → Change visibility), hoặc
   - Sửa phần thanh toán của tài khoản GitHub.
2. Tạo mã GitHub: Settings (của tài khoản) → Developer settings → **Fine-grained tokens** → chỉ chọn kho `video`, quyền **Actions** và **Contents** = Read and write.
3. Vào kho `video` → Settings → Secrets and variables → Actions → thêm:

| Tên | Là gì |
|---|---|
| `GH_PAT` | Mã GitHub ở bước 2 |
| `CF_API_TOKEN` | Mã Cloudflare (dùng lại mã của HDVideos được) |
| `APP_PASSWORD` | Mật khẩu vào trang web (tự đặt) |
| `CLAUDE_KEY` | (Tuỳ chọn, tốn phí theo lượt) Khoá Claude API cho nút "Claude viết kịch bản". Cần bật Web search trong Claude Console. Thêm xong chạy lại "Dang trang web". |

4. Vào tab **Actions → Dang trang web → Run workflow**. Xong sẽ có trang `https://hdvetay.<tên-tài-khoản>.workers.dev`.

## Cách dùng

1. Mở trang web, nhập mật khẩu.
2. Bước 1: gõ chủ đề, chọn 30 giây / 1 phút / 3 phút, dán thông tin chính thức → **Chép câu lệnh** → dán vào ChatGPT hoặc Gemini.
3. Bước 2: dán kịch bản AI trả về. Trang hiện từng Ô kèm hình tự chọn (đổi được), thời lượng ước tính, cảnh báo, và **từ nước ngoài chưa có cách đọc** (bấm để thêm vào từ điển).
4. Bước 3: **Tạo video**. Khoảng 3–8 phút sau có video để xem và **Tải về máy**.

## Cấu trúc

```
engine/lam_video.py    dựng video (bảng, máy quay, bàn tay, phụ đề, giọng đọc)
engine/kichban.py      đọc kịch bản + tự chọn hình
engine/stroke.py       vẽ nét như người thật, tô màu theo vùng
engine/phat_am.json    từ điển phát âm
engine/assets/kho/     kho hình du học
web/                   trang web (Cloudflare Workers)
.github/workflows/     máy dựng video + đăng trang web
```

Chạy thử trên máy tính: `pip install -r requirements.txt vieneu` rồi
`python engine/lam_video.py job.json out` với `job.json` = `{"script": "<kịch bản>"}`.

## Kể chuyện – phim người que (kênh Bùi Văn Bắc · Chuyện du học)

Trang riêng: `/ke-chuyen`. Dán kịch bản, xem trước ngay trên máy, bấm **Tạo video có giọng đọc**.

```
ke_chuyen/may_dien.js    máy diễn: đọc kịch bản, nhân vật, hành động, bối cảnh, máy quay (dùng chung cho xem trước và dựng phim)
ke_chuyen/dung_phim.py   giọng VieNeu từng vai (đọc vài lượt, Whisper chọn lượt rõ nhất), tiếng động, xuất video
ke_chuyen/nen/           hình bối cảnh (lấy từ kho Phim-hay)
ke_chuyen/MAU_HU_RUOC.txt         kịch bản mẫu trên trang và trong câu lệnh ChatGPT (công thức 30% hài, 30% kiến thức, 40% tình người)
ke_chuyen/MAU_CA_XOM.txt          kịch bản mẫu kiểu nét que (mặc định), có khung giải thích và mảng miếng
ke_chuyen/MAU_DONG_TIEN_ME.txt   kịch bản mẫu kiểu tranh chi tiết (dòng `KIỂU: tranh`)
.github/workflows/ke-chuyen.yml  máy dựng trên GitHub
```

Thêm bối cảnh: bỏ ảnh ngang 2420×1351 vào `ke_chuyen/nen/` rồi thêm một dòng trong bảng `NEN` ở `may_dien.js`.
Cách kể chuyện và đổi cỡ cảnh học từ dự án mở stickman-video-director (MIT); mã và hình ở đây là tự làm, không chép.

Bước 4 trên trang: ảnh bìa dọc 1080×1920 và ngang 1920×1080 (vẽ bằng chính nhân vật của phim), bài đăng Facebook / TikTok / YouTube, bình luận ghim, tải trọn bộ .zip.
Có thể viết sẵn ở cuối kịch bản các mục `CHỮ BÌA:`, `BÀI FACEBOOK:`, `BÀI TIKTOK:`, `BÀI YOUTUBE:`, `BÌNH LUẬN GHIM:`.

Hai kiểu hình: **nét que** (mặc định: người que mảnh, nền phẳng vẽ bằng mã trong `NQ`, lời kể nằm dưới khung) và **tranh** (`KIỂU: tranh`).
Khung giải thích: `BẢNG`, `SO SÁNH`, `DANH SÁCH`, `BIỂU ĐỒ`, `MỐC`. Dòng bắt đầu bằng `+` hiện ra cùng câu `KỂ` ngay sau nó, `DẤU:` đóng dấu đỏ.
Mảng miếng: `NGHĨ (Tên)`, `ĐẾM`, `SỐ`, `THẺ`, `KẾT`, chia đôi màn hình bằng `CẢNH: nơi một + nơi hai | Người một, Người hai`.
Mỗi lần dựng ra hai video chung một giọng: dọc 1080×1920 và ngang 1920×1080 (`datKhung` trong `may_dien.js` đổi bố cục). Kiểu `tranh` chỉ có bản dọc.
Đồ vật chưa có: kịch bản kèm `HÌNH tên món: <svg …>…</svg>` (AI tự viết), máy đọc một phần nhỏ của SVG (`docSvg`) rồi vẽ bằng cọ của máy, không chạy mã, không tải gì từ ngoài.
Tờ hóa đơn: `HÓA ĐƠN: Tên | ghi chú: …` rồi các dòng `+ Khoản = -số` như BẢNG. Máy in đẩy giấy lên từng dòng, khoanh đỏ khoản trừ, tự tính tiền còn trong túi, và báo nếu dòng `Còn lại` không khớp phép tính. Mẫu: `ke_chuyen/MAU_HOA_DON.txt`.

Máy quay trong khung giải thích (`mocQuay`, `camKhung`): tự phóng vào dòng đang đọc, lia sang mặt nhân vật ở khoản trừ nặng nhất, lùi ra ở dòng chốt, rung nhẹ khi đóng dấu. Kịch bản không cần viết gì thêm.

Phụ đề từng chữ (`chiaTu`, `phuDe`): từ đang đọc nằm trong ô vàng. Giờ của từng từ tính theo chỗ có tiếng trong file giọng (`nhip_cau` trong `dung_phim.py`), giọng ngừng thì chữ ngừng.

Cảnh ẩn dụ (`ADU` trong `may_dien.js`): `ĐÁ RƠI` + `HẤT ĐÁ`, `LỊCH`, `NGÃ RẼ` + `CHỌN`, `BẬC THANG`. Nhân vật tự bước vào cảnh; `đi bộ`, `chạy`, `kéo vali đi` thì máy quay chạy theo.

### Kiểu phim (`KIỂU: phim`, chế độ "Phim nền tranh" trên trang)

- Hình nền tranh tràn màn hình (`ke_chuyen/nen/<mã>.jpg`, 2420×1351), nhân vật vẽ bằng `nguoiP`, máy quay `quayP` tự đổi toàn, trung, cận. Có cả khung dọc và ngang.
- **Hợp kịch bản** (`hopCanh`): lời kể nhắc việc gì thì nhân vật làm đúng việc đó; cảnh chưa giao việc thì làm việc hợp với nơi (`VIEC`); lời kể nhắc đồ vật thì tự quay cận món đó (`vatTrong`). `KC.khop` cho bảng soát từng câu đi với hình gì.
- **Nơi chưa có hình** thì máy vẽ tạm bằng `VE_TAM`. Tải hình lên ở mục "Kho nền cho phim" là tự thay. Nơi tự thêm ghi trong `nen/_them.json`.
- Câu lệnh nhờ ChatGPT vẽ nền: `ke_chuyen/CAU_LENH_NEN.txt`. Kịch bản mẫu: `ke_chuyen/MAU_PHIM.txt`.
- Thêm động tác: một dòng trong `HANH` (từ gọi) và một dòng trong `HD` (tư thế); đồ đạc đi kèm vẽ ở `doSau` hoặc `doSan`.

## Phim Hay – phim hoạt hình 2D (trang `/phim-hay`)

Dán kịch bản kiểu `Mẹ (cười): Con ăn cơm chưa?`, chọn giọng VieNeu miền Bắc cho từng vai, bấm **Dựng phim**. Máy dựng của GitHub chạy khoảng 3–10 phút rồi trả MP4 dọc, ngang hoặc cả hai.

- Máy dựng nằm ở kho `kenhgt247/Phim-hay` (thư mục `phim3`), nhánh ghi ở `PH_REF` trong `web/wrangler.toml`.
- `.github/workflows/phim-hay.yml` tải kho Phim-hay, dựng bằng `phim3/chay_web.py`, đưa video lên Releases với nhãn `ph-<mã>`.
- Nhân vật thêm trên trang (ảnh lưới 3×3 + điểm miệng, mắt) lưu ở `phim_hay/nhan_vat/` của kho này; nền trắng được xóa lúc dựng.
- Dùng chung mật khẩu, mã GitHub và Cloudflare với trang Vẽ Tay, không cần cài thêm gì.
