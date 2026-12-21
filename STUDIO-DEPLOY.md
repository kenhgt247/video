# Làm Chơi Video Studio — bản nhiều tài khoản (beta mời thử)

**Không ghi đè bản HD Vẽ Tay của anh Bắc.** Nhánh studio-multiuser và cấu hình
web/wrangler.studio.toml tạo Worker mới tên lamchoi-video-studio. Bản cũ vẫn chạy
bằng web/wrangler.toml. Không hợp nhất hoặc chạy workflow deploy cũ để đưa Studio lên.

## Phạm vi

- Tạo quản trị viên lần đầu bằng mã khởi tạo bí mật; quản trị tạo mã mời một lần, 7 ngày, theo email. Không mở đăng ký tự do ở beta.
- Email/mật khẩu riêng, PBKDF2 + salt riêng + secret phía máy chủ, phiên HttpOnly/Secure và khóa tài khoản.
- Cloudflare D1: tài khoản, phiên, bản nháp, hàng đợi, lịch sử. Truy vấn video theo user_id ở mọi API (kể cả xem/tải/xóa).
- R2 riêng tư: video, bản ngang, ảnh bìa; không gửi kịch bản, video hoặc log khách hàng lên GitHub Actions/Releases.
- Ba giao diện cũ được dùng lại, lưu bản nháp theo account thay vì localStorage chung; autosave bất đồng bộ, nên chờ khoảng 1 giây trước khi đổi trang.
- Mặc định 3 lượt/24h/tài khoản, 1 job đang chờ/chạy, tối đa 20 job trong hàng đợi. Có thể chỉnh trong wrangler.studio.toml.
- Tạm tắt sửa kho chung, thêm giọng clone, thêm nhân vật, từ điển phát âm, upload nhạc/ảnh, Claude API/Supadata, các chức năng có thể ảnh hưởng tài khoản khác hoặc phát sinh phí. Tài nguyên đã công khai trong repo (hình, nhạc, từ điển), không phải kho riêng của khách. Nhân vật tự thêm của bản cũ không được đưa sang.
- Bản cũ và Releases đã tồn tại không được nhập tự động; cần rà soát riêng vì kho video cũ public. Không hứa tính riêng tư đối với dữ liệu đã public trước đây.
- Chưa có email gửi tự động, quên mật khẩu, thanh toán, 2FA, MFA, hệ thống kiểm duyệt hay đánh giá bảo mật độc lập; beta chỉ dành cho người được mời. Không sử dụng với dữ liệu nhạy cảm trước khi thử nghiệm thực tế.

## 1. Chuẩn bị (trên Windows PowerShell hoặc terminal)
Cài Git, Node.js 22 trở lên. Đăng nhập đúng tài khoản Cloudflare đang sở hữu lamchoi.app.

    git clone -b studio-multiuser https://github.com/kenhgt247/video.git studio-video
    cd studio-video/web
    npx --yes wrangler@4 login
    npx --yes wrangler@4 d1 create lamchoi-video-studio
    npx --yes wrangler@4 r2 bucket create lamchoi-video-private

Nếu đã có DB/bucket trùng tên, dùng ID DB/bucket đã tạo riêng cho Studio, không xóa dữ liệu. Bật dịch vụ R2 trong dashboard nếu được yêu cầu; R2 có thể phát sinh chi phí. **Không bật Public Access, r2.dev URL hoặc custom domain cho bucket.** Video chỉ đi qua Worker xác thực tài khoản.

Mở web/wrangler.studio.toml, thay REPLACE_WITH_D1_DATABASE_ID bằng database_id từ lệnh d1 create. Giữ RENDER_ENABLED="false" trong lúc cài đặt.

    npx --yes wrangler@4 d1 execute lamchoi-video-studio --remote --file=studio-schema.sql --config=wrangler.studio.toml
    npx --yes wrangler@4 deploy --config=wrangler.studio.toml

## 2. Đặt secret cho Worker mới
Tạo 3 mã ngẫu nhiên dài ít nhất 32 ký tự, không dùng chung mã. Ví dụ dùng Node:

    node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

Chạy từng lệnh dưới đây; CLI yêu cầu dán giá trị tại prompt (không commit vào repo):

    npx --yes wrangler@4 secret put STUDIO_AUTH_SECRET --config=wrangler.studio.toml
    npx --yes wrangler@4 secret put BOOTSTRAP_TOKEN --config=wrangler.studio.toml
    npx --yes wrangler@4 secret put RENDER_TOKEN --config=wrangler.studio.toml
    npx --yes wrangler@4 secret put GH_TOKEN --config=wrangler.studio.toml

GH_TOKEN: fine-grained token chỉ kho video, Contents Read-only (không cấp Contents Write hoặc Actions Write). Dùng để đọc kho tài nguyên công khai, tránh giới hạn GitHub API. Không đưa token cho khách.

Lưu STUDIO_AUTH_SECRET trong quản lý mật khẩu; không đổi tùy tiện vì nó là thành phần băm mật khẩu. RENDER_TOKEN là bí mật giữa máy dựng và Worker, không dùng cho đăng nhập.

Mở URL workers.dev mà lệnh deploy trả về, thêm /account. Chọn khởi tạo quản trị viên, nhập email, BOOTSTRAP_TOKEN, mật khẩu từ 12 ký tự. Sau khi đăng nhập thành công:

    npx --yes wrangler@4 secret delete BOOTSTRAP_TOKEN --config=wrangler.studio.toml

Kiểm tra /account > Quản lý tài khoản > Tạo mã mời. Gửi email và mã mời riêng cho người được mời; họ mở /account > Tôi có mã mời, đặt mật khẩu. Không gửi mã mời công khai.

## 3. Tên miền video.lamchoi.app
Cloudflare dashboard > Workers & Pages > lamchoi-video-studio > Domains
(hoặc Settings > Domains & Routes) > Add > Custom Domain > video.lamchoi.app.
Tên miền gốc lamchoi.app phải được quản lý trên cùng tài khoản Cloudflare.
Nếu hostname đang có DNS record hoặc thuộc một Worker khác, kiểm tra trước khi sửa;
không thay đổi website lamchoi.app/lamchoi.com đang chạy. Cloudflare quản lý DNS/TLS.
Có thể khai báo [[routes]] trong wrangler.studio.toml thay thao tác dashboard.
Sau khi domain hoạt động, mở https://video.lamchoi.app/account.
Không tạo video.lamchoi.com nếu mục tiêu là video.lamchoi.app.

## 4. Kết nối máy dựng riêng (Ubuntu/VPS/máy tính Ubuntu)
Không dùng GitHub-hosted Actions để làm dịch vụ dựng phim công cộng.
Máy dựng mới đọc hàng đợi D1 qua API khóa riêng, dựng trên máy riêng, lưu R2 private.
Để thử nghiệm, có thể dùng một máy Ubuntu của mình bật khi cần. Để phục vụ liên tục,
dùng máy chủ chạy thường trực; tùy tải, CPU/RAM, dung lượng, chi phí khác nhau.
Chạy bằng user hệ điều hành chuyên biệt không có sudo; cô lập máy dựng khỏi dữ liệu
và mạng nội bộ. Chỉ cho người đáng tin dùng beta; trước khi mở công cộng cần sandbox
render theo job (container non-root, giới hạn RAM/CPU, filesystem và mạng, không có
secret upload trong container), rà soát định dạng kịch bản/engine, và kiểm thử tải.

Ví dụ cài đặt môi trường riêng Python 3.12 trên Ubuntu (cần Git, FFmpeg, font):

    sudo apt-get update
    sudo apt-get install -y git ffmpeg fonts-noto-cjk python3-venv
    git clone -b studio-multiuser https://github.com/kenhgt247/video.git video
    git clone https://github.com/kenhgt247/Phim-hay.git Phim-hay
    cd video
    python3 -m venv .venv-wb
    .venv-wb/bin/pip install -r requirements.txt
    .venv-wb/bin/pip install vieneu --extra-index-url https://download.pytorch.org/whl/cpu
    python3 -m venv .venv-kc
    .venv-kc/bin/pip install -r ke_chuyen/requirements.txt
    .venv-kc/bin/pip install vieneu --extra-index-url https://download.pytorch.org/whl/cpu
    .venv-kc/bin/playwright install --with-deps chromium-headless-shell
    python3 -m venv .venv-ph
    .venv-ph/bin/pip install -r ../Phim-hay/phim3/requirements.txt
    .venv-ph/bin/pip install vieneu==3.8.7 tokenizers==0.22.2 huggingface-hub==1.33.0 --extra-index-url https://download.pytorch.org/whl/cpu
    python3 -m venv .venv-studio
    .venv-studio/bin/pip install boto3

R2 dashboard > Manage API Tokens > tạo token Object Read & Write, chỉ bucket lamchoi-video-private.
Lấy Access Key ID, Secret Access Key, S3 endpoint. Cấu hình qua secret manager hoặc
file môi trường riêng nằm ngoài repo và giới hạn quyền 600; không dán thông tin vào chat.
Biến cần khai báo:

    STUDIO_URL=https://video.lamchoi.app
    RENDER_TOKEN=[giá trị giống secret Worker]
    R2_BUCKET=lamchoi-video-private
    R2_ENDPOINT=[S3 endpoint trong dashboard]
    AWS_ACCESS_KEY_ID=[R2 Access Key ID]
    AWS_SECRET_ACCESS_KEY=[R2 Secret Access Key]
    VIDEO_REPO=[đường dẫn tuyệt đối thư mục video]
    PHIM_HAY_REPO=[đường dẫn tuyệt đối thư mục Phim-hay]
    WB_PYTHON=[đường dẫn tuyệt đối video/.venv-wb/bin/python]
    KC_PYTHON=[đường dẫn tuyệt đối video/.venv-kc/bin/python]
    PH_PYTHON=[đường dẫn tuyệt đối video/.venv-ph/bin/python]

Nạp biến môi trường an toàn, thử chạy foreground:

    .venv-studio/bin/python studio/renderer.py

Máy dựng chỉ nhận job qua RENDER_TOKEN; không mở cổng inbound trên máy dựng.
Khi thấy Private Studio renderer ready, bật RENDER_ENABLED="true" trong
web/wrangler.studio.toml, deploy lại bằng --config=wrangler.studio.toml. Tạo video
ngắn ở từng chế độ, kiểm tra giọng đọc, hình, MP4 và xem/tải. Thiết lập systemd
hoặc supervisor chỉ sau khi tất cả chế độ chạy thành công.

## 5. Kiểm tra trước khi mời khách
- Kiểm tra chạy test tự động: node --experimental-sqlite studio/test.mjs.
- Admin mời 2 tài khoản A/B; A lưu bản nháp và tạo video, B không được thấy bản nháp
  hay video của A; thử URL MP4, API trạng thái và xóa video A bằng tài khoản B đều 404.
- Xóa video A và kiểm tra R2 object đã xóa; tắt máy dựng và không nhận thêm video.
- B kiểm tra không thể mời tài khoản, không thể sửa kho dùng chung.
- Kiểm tra phiên bị vô hiệu sau đăng xuất hoặc khi quản trị khóa tài khoản.
- Kiểm tra R2 bucket private. Bật cảnh báo chi phí, đặt chính sách lưu giữ/xóa tệp hết hạn nếu phù hợp, backups D1.
- Kiểm tra tài nguyên cũ trước khi chia sẻ và điều khoản giấy phép giọng đọc/hình ảnh/âm nhạc.
- Nếu không hoạt động, đặt RENDER_ENABLED=false và giữ bản cũ không thay đổi.

Tài liệu chính thức: https://developers.cloudflare.com/d1/ ;
https://developers.cloudflare.com/r2/get-started/s3/ ;
https://developers.cloudflare.com/workers/configuration/routing/custom-domains/

