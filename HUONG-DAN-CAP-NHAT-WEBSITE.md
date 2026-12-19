# HƯỚNG DẪN XUẤT BẢN VÀ CẬP NHẬT WEBSITE MOODKITCHEN

## Thông tin website

| Mục | Giá trị |
|---|---|
| Địa chỉ chính thức | **https://moodkitchen-vi-zh.netlify.app** |
| Dịch vụ lưu trữ | Netlify – gói **miễn phí** (Free/Starter), trong tài khoản Netlify của bạn |
| Tên dự án trên Netlify | `moodkitchen-vi-zh` |
| HTTPS / SSL | Netlify cấp chứng chỉ tự động, miễn phí, tự gia hạn |
| Đăng nhập để xem | Không cần |
| Chi phí | 0 đồng. Không mua tên miền, không dùng dịch vụ trả phí |

Mỗi lần cập nhật, **địa chỉ giữ nguyên**. Dữ liệu sổ tay của người dùng (lưu trong trình duyệt) không bị xoá.

> Trong tài khoản Netlify còn một dự án trống tên `moodkitchen-vi-zh-trong` (tạo thừa trong lúc thiết lập).
> Có thể xoá: Netlify → dự án đó → **Project configuration → Delete project**. Đừng xoá nhầm `moodkitchen-vi-zh`.

---

## Cách 1 – Kéo thả thư mục (đơn giản nhất, không cần GitHub)

1. Sửa xong, mở Terminal trong thư mục dự án (xem HUONG-DAN-CHINH-SUA.md mục 2).
2. Kiểm tra dữ liệu:
   ```
   npm run check
   ```
   Phải thấy `ĐẠT: 0 lỗi`. Có `LỖI` thì sửa trước (mục 14 của hướng dẫn chỉnh sửa).
3. (Nên làm) kiểm tra tìm kiếm: `npm test` → `ĐẠT 33/33`.
4. Tạo bản website:
   ```
   npm run build
   ```
   Thấy `✓ built in ...` là xong. Thư mục **`dist`** vừa được tạo/cập nhật.
5. Vào https://app.netlify.com, đăng nhập → bấm dự án **moodkitchen-vi-zh** → thẻ **Deploys**.
6. Kéo **thư mục `dist`** (cả thư mục, không phải các tệp bên trong) thả vào khung kéo‑thả
   ở trang Deploys (dòng chữ kiểu “Drag and drop your project output folder here”).
   Nếu không thấy khung: bấm **Add new deploy / Deploy manually** (tên nút có thể thay đổi theo giao diện Netlify).
7. Chờ đến khi lần cập nhật mới ở đầu danh sách có nhãn **Published** (thường dưới 1 phút).

**Kiểm tra sau khi cập nhật**
- Mở https://moodkitchen-vi-zh.netlify.app, nhấn **Ctrl + F5** (Mac: Cmd + Shift + R) để tải bản mới.
- Thấy đúng thay đổi; bấm **中文** kiểm tra tiếng Trung; thử tìm “pho ga” và “鸡肉”.
- Mở trên điện thoại (nếu vẫn thấy bản cũ: đóng hẳn tab và mở lại).
- Ổ khoá ở thanh địa chỉ = HTTPS hoạt động.

## Cách 2 – Tự động cập nhật từ GitHub (tuỳ chọn)

Khi đã có kho GitHub riêng chứa mã nguồn:
1. Netlify → dự án **moodkitchen-vi-zh** → **Project configuration → Build & deploy → Continuous deployment**
   → **Link repository** → chọn GitHub → chọn kho `moodkitchen`.
2. Netlify tự đọc tệp `netlify.toml` (lệnh `npm run build`, thư mục `dist`) – không cần điền gì thêm.
3. Từ đó, mỗi lần bạn **Push** lên nhánh `main` (ví dụ bằng GitHub Desktop), Netlify tự xây và xuất bản.
   Lỗi dữ liệu nặng làm việc xây thất bại → website **giữ nguyên bản cũ**, không bị hỏng.

## Cách 3 – Bản chạy không cần mạng

```
npm run offline
```
Tạo `offline/MoodKitchen.html` – một tệp duy nhất, nhấp đúp là chạy (Chrome, Edge, Firefox, Safari),
không cần Internet. Dùng làm bản dự phòng, gửi qua USB, WeChat (gửi dạng tệp), email.
Nếu có ảnh món ăn, giữ thư mục `offline/photos` đặt cạnh tệp HTML.

## Khôi phục bản cũ trên Netlify

Netlify → **Deploys** → bấm vào lần cập nhật cũ (có ngày giờ) → **Publish deploy**.
Website trở về bản đó ngay lập tức. Muốn quay lại bản mới nhất: làm tương tự với bản mới nhất.
Netlify lưu toàn bộ lịch sử các lần cập nhật.

## Truy cập từ Trung Quốc đại lục – điều đã làm và điều chưa kiểm chứng

Đã làm:
- Không dùng Google Fonts, Google Analytics, CDN nước ngoài, bản đồ, video, API bên ngoài.
  Phông chữ, biểu tượng, dữ liệu đều nằm trong website. Đã kiểm tra bằng trình duyệt tự động:
  tải 8 trang chính phát sinh **0 yêu cầu tới máy chủ khác**.
- Toàn bộ website chỉ gồm tệp tĩnh (khoảng 350 KB mã sau nén, cộng phông chữ dưới 200 KB), không cần máy chủ riêng.

Chưa kiểm chứng (giới hạn thực tế):
- **Chưa thể thử truy cập từ mạng Trung Quốc đại lục.** Tên miền `*.netlify.app` thường mở được nhưng
  tốc độ không ổn định và có thể bị chặn bất cứ lúc nào – không ai đảm bảo được điều này với dịch vụ miễn phí ở nước ngoài.
- Cách tự kiểm tra: nhờ người ở Trung Quốc mở địa chỉ bằng mạng di động và Wi‑Fi (không dùng VPN),
  hoặc dùng công cụ kiểm tra như https://www.17ce.com, https://boce.com (nhập địa chỉ website, xem các điểm đo trong nước).
- Nếu không truy cập được, các phương án **miễn phí** (cần bạn đồng ý trước khi thực hiện):
  1. Gửi bản offline `MoodKitchen.html` (chạy hoàn toàn không cần mạng).
  2. Đăng thêm bản sao lên một dịch vụ tĩnh miễn phí khác (ví dụ Cloudflare Pages `*.pages.dev`,
     GitHub Pages) – mức truy cập ở Trung Quốc cũng không được đảm bảo, cần thử thực tế.
  3. Lưu trữ trong Trung Quốc (Gitee Pages, Alibaba/Tencent Cloud) thường cần **chứng thực danh tính hoặc
     tên miền đã đăng ký ICP** – có thể phát sinh chi phí, chỉ làm khi bạn đồng ý.

## Khi gặp sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| `npm run build` báo lỗi | Chạy `npm run check`, sửa các dòng `LỖI`; nếu do sửa mã React, lấy lại tệp từ bản sao lưu |
| Website trắng trang sau khi cập nhật | Netlify → Deploys → Publish lại bản trước đó (khôi phục ngay), rồi tìm lỗi trên máy bằng `npm run dev` |
| Kéo thả xong nhưng vẫn thấy bản cũ | Ctrl + F5; trên điện thoại đóng tab mở lại; chờ 1–2 phút |
| Kéo nhầm thư mục `src` hoặc cả dự án | Website sẽ lỗi – kéo lại đúng thư mục **`dist`** |
| Quên mật khẩu Netlify | Dùng “Forgot password” trên trang đăng nhập Netlify |
