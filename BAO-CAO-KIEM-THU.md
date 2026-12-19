# BÁO CÁO KIỂM THỬ MOODKITCHEN – phiên bản 1.1.0 (19/12/2026)

Website: **https://moodkitchen-vi-zh.netlify.app** – bản xuất bản ngày 19/12/2026 (Netlify deploy `6b2628edc64c4f932d38b731`).

Báo cáo chia làm 3 phần:
- **A. Đã kiểm thử thật** – chạy tự động bằng trình duyệt Chromium (Playwright) và các lệnh kiểm tra, có kết quả cụ thể.
- **B. Danh sách bạn cần tự kiểm trên thiết bị thật** – những việc công cụ tự động **không thể** thay thế
  (bàn phím UniKey/EVKey thật, điện thoại thật, mạng Trung Quốc).
- **C. Hạn chế còn lại.**

Ghi chú trung thực: mọi kết quả “ĐẠT” dưới đây là chạy trên **trình duyệt giả lập trong máy chủ đám mây**
(Chromium trên Linux). Bộ gõ UniKey/EVKey/Pinyin được **mô phỏng** bằng chuỗi sự kiện bàn phím giống hệt
cách các bộ gõ đó gửi vào trình duyệt; chưa thử trên Windows/macOS/iPhone/Android thật.

---

## A. Đã kiểm thử thật

### A1. Xuất bản, HTTPS, thiết bị (chạy trên website thật)

| Hạng mục | Kết quả |
|---|---|
| Trang trả về HTTP/2 200, `content-type: text/html; charset=utf-8` | ĐẠT |
| HTTPS hợp lệ, có `strict-transport-security`, trình duyệt báo *secure context* | ĐẠT |
| Mã JS trên website trùng khớp từng byte với bản build từ mã nguồn bàn giao (SHA‑256 `4a5cbd41…a57d`) | ĐẠT |
| Không cần đăng nhập | ĐẠT |
| Giả lập iPhone 13, iPad, máy tính 1366×800: tải trang, không tràn ngang, không lỗi JavaScript | ĐẠT (3/3) |
| Chuyển 中文 ↔ Tiếng Việt trên cả 3 thiết bị | ĐẠT |
| Lưu món vào Sổ tay, tải lại trang, món vẫn còn | ĐẠT |
| Trang chỉnh sửa `#/chinh-sua` **không** có trên website công khai | ĐẠT |
| Tải 8 trang chính: **0 yêu cầu** tới máy chủ bên ngoài (không Google Fonts/CDN/API) | ĐẠT |

### A2. Giữ nguyên giao diện và chức năng cũ

So sánh bản cũ (đang chạy trước đây) với bản mới trên 11 đường dẫn × 2 ngôn ngữ × 2 kích thước màn hình
(trang chủ, gợi ý, tìm kiếm, sổ tay, màu sắc, so sánh, chi tiết món, nấu từng bước, trang 404…):
- **HTML giống hệt**, chỉ khác các thuộc tính mới thêm cho ô tìm kiếm (tắt tự sửa chữ, `enterkeyhint`).
- **Ảnh chụp màn hình trùng từng điểm ảnh.** (Riêng trang Gợi ý rất dài trên điện thoại lệch ở ảnh độ phân giải cao
  do giới hạn chụp ảnh; chụp lại ở tỉ lệ 1:1 thì trùng 100%, HTML giống hệt.)
- 149 món ăn, 296 nguyên liệu, toàn bộ 252 mục chữ vi/zh được giữ nguyên. Mục 5, mục 6 trang chủ và bộ lọc màu đã xoá **không** bị khôi phục.

### A3. Tìm kiếm – `npm test`: **33/33 ĐẠT**

| # | Trường hợp | Kết quả |
|---|---|---|
| 1–4 | “bánh mì”/“banh mi”, “đậu phụ”/“dau phu”, “phở gà”/“pho ga”, “trứng”/“trung” cho cùng món đầu tiên | ĐẠT |
| 5 | “banh mi”: các món Bánh mì đứng đầu | ĐẠT |
| 6–7 | “pho bo” / “phở bò”: có Phở gà trong kết quả đầu (dữ liệu chưa có món Phở bò) | ĐẠT |
| 8–10 | “dau phu”, “trứng”, “trung”: 5 món đầu đều chứa nguyên liệu đó | ĐẠT |
| 11–14 | CHỮ HOA, khoảng trắng thừa, Unicode tổ hợp (NFD), Đ hoa → d | ĐẠT |
| 15–22 | 西红柿炒鸡蛋, 越南河粉, 鸡肉, 蛋糕, 甜点, 土豆, 牛肉, 番茄 – món đầu/5 món đầu đúng | ĐẠT |
| 23 | 甜点 tìm được ≥ 20 món tráng miệng | ĐẠT |
| 24 | Giao diện 中文, gõ “pho ga” → 越南鸡肉河粉 | ĐẠT |
| 25 | Giao diện tiếng Việt, gõ “宫保鸡丁” → Gà xào Cung Bảo | ĐẠT |
| 26–27 | Tên quốc gia: “nhat ban” → món Nhật; “韩国” → món Hàn | ĐẠT |
| 28 | “trung” + bộ lọc Việt Nam + dưới 30 phút | ĐẠT |
| 29 | Ô trống trả về đủ 149 món | ĐẠT |
| 30 | Chữ vô nghĩa không ra kết quả | ĐẠT |
| 31–33 | Ô nguyên liệu: “trứng” → trứng gà; “西红柿”, “番茄” → cà chua; gõ dở “ca ch” → cà chua | ĐẠT |

Thứ tự kết quả: khớp đúng tên trước, rồi khớp cụm trong tên, khớp tên + nguyên liệu, cuối cùng là
khu vực **“Kết quả gần đúng / 相近的结果”** tách riêng.

### A4. Gõ tiếng Việt / tiếng Trung trong trình duyệt – **20/20 ĐẠT trên website thật**

(Bản cũ trước khi sửa chỉ đạt 7/20: “pho ga” thành “phoga”, Pinyin ra “xxixihxihongxihongshi西红柿”, con trỏ nhảy, chữ NFD không tìm được.)

| # | Trường hợp | Kết quả |
|---|---|---|
| 1 | Gõ từng phím “pho ga” có khoảng trắng – giữ nguyên chữ | ĐẠT |
| 2 | Telex kiểu UniKey (xoá lùi + chèn ký tự) ra đúng “phở bò”; con trỏ ở cuối; địa chỉ có `q=phở bò` | ĐẠT (3 mục) |
| 3 | Sửa chữ ở giữa câu – con trỏ không nhảy về cuối | ĐẠT |
| 4 | Pinyin: đang ghép chưa tìm, ô vẫn hiện chữ đang ghép; chọn xong ô = 西红柿, kết quả có cà chua | ĐẠT (4 mục) |
| 5 | Dán (Ctrl+V) “Bánh mì” | ĐẠT |
| 6 | Dán chữ Unicode tổ hợp (NFD) vẫn tìm được | ĐẠT |
| 7 | Tìm chéo ngôn ngữ cả hai chiều | ĐẠT (2 mục) |
| 8 | Bộ lọc vẫn chạy cùng ô tìm; bỏ lọc thì ô và địa chỉ cập nhật đúng | ĐẠT (2 mục) |
| 9 | Ô nguyên liệu: Enter khi đang ghép Pinyin không chọn nhầm; 番茄 gợi ý Cà chua; Enter sau khi chọn thêm Cà chua; Telex “trứng” | ĐẠT (5 mục) |

### A5. Dữ liệu và quy trình tự chỉnh sửa (thử trên bản sao của dự án)

| Thao tác | Kết quả |
|---|---|
| `npm run check` trên dữ liệu bàn giao | ĐẠT: 0 lỗi, 0 cảnh báo · 149 món |
| Sửa `home.title` trong `vi.json` và `zh-CN.json` → trang chủ đổi chữ | ĐẠT |
| Sửa `--primary` trong `theme.css` → nút đổi sang xanh | ĐẠT |
| Thêm món 150 từ `mau/mau-cong-thuc.json` → check ĐẠT 150 món, tìm “pho bo” ra món mới đứng đầu | ĐẠT |
| Thêm ảnh vào `public/photos` + trường `photo` → ảnh hiển thị trên thẻ món | ĐẠT |
| Cố tình làm sai cú pháp JSON → `npm run check` báo lỗi tiếng Việt, đúng tên tệp, dòng, cột; mã thoát 1 | ĐẠT |
| Công cụ trực quan `#/chinh-sua`: đổi màu xem trước ngay; “Lưu vào mã nguồn” ghi vào `theme.css`; sửa chữ vi ghi vào `vi.json`; trang chủ hiện chữ mới | ĐẠT |
| Công cụ chỉ ghi được 3 tệp cho phép; thử ghi `package.json` bị từ chối | ĐẠT |
| `npm run build`, `npm run offline` chạy thành công; tệp offline không cần mạng | ĐẠT |

---

## B. Danh sách bạn cần tự kiểm trên thiết bị thật

Đánh dấu ✔ khi xong. Địa chỉ: https://moodkitchen-vi-zh.netlify.app

**Máy tính Windows**
- [ ] Chrome/Edge: mở trang, có ổ khoá HTTPS, chuyển 中文/Tiếng Việt.
- [ ] Bật **UniKey** (Telex), vào Tìm món, gõ: `phowr gaf` → hiện “phở gà”, không mất dấu, không lặp chữ.
- [ ] Gõ `banhs mif`, `ddaauj phuj`, `truwngs` → bánh mì, đậu phụ, trứng; kết quả đúng.
- [ ] Lặp lại với **EVKey** và bộ gõ tiếng Việt có sẵn của Windows.
- [ ] Bộ gõ **Microsoft Pinyin**: gõ `xihongshi` chọn 西红柿; gõ 越南河粉, 鸡肉, 蛋糕, 甜点, 土豆, 牛肉.
- [ ] Gõ “pho bo” không dấu; gõ có dấu “phở bò”; dán chữ từ Word/Zalo/WeChat vào ô tìm.
- [ ] Ô “Nguyên liệu có sẵn” ở trang chủ: gõ “trứng”, “番茄”, bấm Enter.

**macOS (nếu có)**: lặp lại với bộ gõ Telex của macOS và 拼音 – 简体.

**Điện thoại (iPhone và Android)**
- [ ] Mở trang bằng Safari/Chrome, xoay ngang/dọc, không bị tràn.
- [ ] Bàn phím tiếng Việt (Telex/VNI) và bàn phím 简体拼音: gõ vào ô tìm như trên.
- [ ] Lưu một món vào Sổ tay, đóng trình duyệt, mở lại – món còn đó.
- [ ] Vào “Nấu từng bước”, bật hẹn giờ, bật “giữ màn hình sáng”.

**Máy tính bảng**: mở trang, thử trang chủ, tìm kiếm, chi tiết món.

**Trung Quốc đại lục** (nhờ người ở đó, **không dùng VPN**)
- [ ] Mở trang bằng mạng di động và Wi‑Fi; ghi lại tốc độ, có mở được không.
- [ ] Mở trong trình duyệt WeChat (dán link vào khung chat rồi bấm).
- [ ] Thử thêm bằng https://www.17ce.com hoặc https://boce.com.

**Bản offline**: nhấp đúp `MoodKitchen.html` khi đã tắt Wi‑Fi – trang chạy, tìm kiếm được.

Nếu một mục không đạt, ghi lại: thiết bị, trình duyệt, bộ gõ, chữ đã gõ, ảnh chụp màn hình.

---

## C. Hạn chế còn lại (trung thực)

1. **Chưa kiểm thử trên thiết bị thật và bộ gõ thật** (UniKey, EVKey, Pinyin trên Windows/macOS/điện thoại):
   chỉ mô phỏng trong trình duyệt tự động. Cần làm danh sách B.
2. **Chưa thử truy cập từ Trung Quốc đại lục.** Website không phụ thuộc dịch vụ nước ngoài nào khi chạy,
   nhưng bản thân tên miền `netlify.app` có thể chậm hoặc bị chặn – không thể đảm bảo với lưu trữ miễn phí ở nước ngoài.
   Dự phòng: bản offline. Phương án khác: xem HUONG-DAN-CAP-NHAT-WEBSITE.md (cần bạn đồng ý).
3. **Dữ liệu chưa có món “Phở bò”** – tìm “phở bò” sẽ ra Phở gà và các món gần giống trong khu “Kết quả gần đúng”.
   Có thể thêm món theo hướng dẫn mục 8.
4. Gõ **không dấu** đôi khi mơ hồ: “pho bo” cũng khớp chữ “phô”, “bơ” (ví dụ món có phô mai, bơ) –
   các món này xếp sau và nằm trong khu gần đúng. Gõ có dấu cho kết quả chính xác nhất.
5. Mã nguồn được khôi phục từ bản website đã đóng gói (bản gốc phiên trước không còn). Tên tệp, thành phần,
   dữ liệu, chữ, màu sắc đã được đặt tên rõ ràng; một số **biến nội bộ trong hàm vẫn là tên ngắn** (như `e`, `t`).
   Không ảnh hưởng người chỉnh sửa nội dung (chỉ sửa JSON/CSS), nhưng lập trình viên sẽ thấy khó đọc hơn mã viết tay.
6. Công cụ chỉnh sửa trực quan chỉ chạy trên máy (`npm run dev`), không chỉnh được trực tiếp trên website công khai
   (cố ý, để người lạ không sửa được). Công cụ sửa màu và chữ giao diện; món ăn vẫn sửa bằng tệp JSON.
7. **Kho GitHub cần bạn tạo** bằng tài khoản của bạn (Claude chỉ có thể mở biểu mẫu tạo kho để bạn xác nhận).
8. Ảnh món ăn: hiện chưa có ảnh chụp thật (dùng biểu tượng minh hoạ như trước).
9. Tệp JS khoảng 1,1 MB (350 KB sau nén) vì toàn bộ 149 công thức nằm trong mã – tải lần đầu trên mạng chậm có thể mất vài giây.
