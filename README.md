# MoodKitchen – Gợi ý món ăn theo tâm trạng (Tiếng Việt · 简体中文)

Website song ngữ gợi ý món ăn theo tâm trạng, thời tiết, nguyên liệu có sẵn,
có sổ tay cá nhân, so sánh 2 món, chế độ nấu từng bước và tìm kiếm
đa ngôn ngữ (gõ tiếng Việt có dấu/không dấu, tiếng Trung, tên quốc tế).

- **Địa chỉ chính thức:** https://moodkitchen-vi-zh.netlify.app
- **Bản chạy không cần mạng:** `offline/MoodKitchen.html` (tạo bằng `npm run offline`)
- Không cần đăng nhập, không có máy chủ riêng, không thu thập dữ liệu.
  Sổ tay, ghi chú và danh sách so sánh chỉ lưu trong trình duyệt của người dùng.

> Người không biết lập trình: đọc **[HUONG-DAN-CHINH-SUA.md](HUONG-DAN-CHINH-SUA.md)**
> (12 mục từng bước). Cách đưa bản mới lên mạng: **[HUONG-DAN-CAP-NHAT-WEBSITE.md](HUONG-DAN-CAP-NHAT-WEBSITE.md)**.
> Kết quả kiểm thử và hạn chế: **[BAO-CAO-KIEM-THU.md](BAO-CAO-KIEM-THU.md)**.

---

## 1. Lệnh thường dùng

Cần cài **Node.js 22 LTS** (https://nodejs.org). Mở cửa sổ lệnh trong thư mục dự án:

| Lệnh | Tác dụng |
|---|---|
| `npm install` | Cài thư viện (chỉ cần làm 1 lần sau khi tải mã nguồn) |
| `npm run dev` | Chạy thử trên máy: mở http://localhost:5173 |
| `npm run check` | Kiểm tra dữ liệu (món ăn, chữ vi/zh) sau khi sửa – báo lỗi bằng tiếng Việt |
| `npm test` | Kiểm tra chức năng tìm kiếm (33 trường hợp) |
| `npm run build` | Tạo bản website hoàn chỉnh vào thư mục `dist/` |
| `npm run offline` | Tạo tệp chạy không cần mạng `offline/MoodKitchen.html` |

Công cụ chỉnh sửa trực quan (chỉ chủ website, chỉ khi chạy `npm run dev`):
http://localhost:5173/#/chinh-sua – đổi màu, chữ vi/zh, xem trước, khôi phục mặc định,
xuất/nhập cấu hình. Trang này **không có** trên website công khai.

## 2. Cấu trúc thư mục – sửa gì ở đâu

```
moodkitchen/
├─ src/
│  ├─ data/                      ← DỮ LIỆU (sửa thoải mái, xong chạy npm run check)
│  │  ├─ recipes/                  mỗi món ăn = 1 tệp, ví dụ 090-pho-ga.json
│  │  ├─ ingredients.json          danh sách nguyên liệu (tên vi/zh, tên gọi khác)
│  │  ├─ similar-ingredients.json  nguyên liệu có thể thay thế nhau
│  │  ├─ categories.json           nền ẩm thực, loại món, độ khó, dụng cụ, dị ứng...
│  │  ├─ moods.json                tâm trạng
│  │  ├─ weather.json              thời tiết, mùa
│  │  ├─ colors.json               màu sắc món ăn (trang Màu sắc)
│  │  ├─ search-synonyms.json      từ đồng nghĩa khi tìm kiếm (番茄 = 西红柿 ...)
│  │  └─ index.js                  (mã – không cần sửa) nạp các tệp trên
│  ├─ locales/
│  │  ├─ vi.json                   ← mọi chữ tiếng Việt trên giao diện
│  │  └─ zh-CN.json                ← mọi chữ tiếng Trung giản thể
│  ├─ styles/
│  │  ├─ theme.css                 ← MÀU SẮC, phông, cỡ chữ, bo góc, khoảng cách
│  │  └─ globals.css               bố cục chi tiết (thường không cần sửa)
│  ├─ pages/  components/  context/  lib/  i18n/   (mã React – chỉ sửa khi biết lập trình)
│  ├─ dev/                         công cụ chỉnh sửa trực quan (chỉ chạy trên máy)
│  ├─ App.jsx  main.jsx
├─ public/
│  ├─ photos/                      ← ẢNH MÓN ĂN (đặt ảnh ở đây)
│  └─ favicon.svg                  biểu tượng website
├─ mau/mau-cong-thuc.json          ← MẪU CÔNG THỨC đầy đủ để sao chép
├─ scripts/                        lệnh kiểm tra dữ liệu, kiểm thử, tạo bản offline
├─ netlify.toml                    cấu hình đưa lên Netlify
├─ index.html  vite.config.js  package.json
└─ .env.example                    (dự án không dùng khoá bí mật nào)
```

## 3. Công nghệ sử dụng

| Thành phần | Công nghệ | Ghi chú |
|---|---|---|
| Giao diện | React 19, React Router 7 (HashRouter, đường dẫn dạng `#/mon/pho-ga`) | Chạy được cả khi mở tệp trực tiếp |
| Đóng gói | Vite 8 | `npm run build` |
| Biểu tượng | lucide-react | Nhúng sẵn trong mã, không tải từ mạng |
| Phông chữ | Be Vietnam Pro, Lora (qua @fontsource) | **Tự lưu trữ** trong website – không dùng Google Fonts |
| Song ngữ | Tệp JSON `src/locales/*.json` + `LanguageContext` | Lưu lựa chọn ngôn ngữ trong trình duyệt |
| Tìm kiếm | Tự viết: `src/lib/textSearch.js`, `src/lib/search.js` | Chuẩn hoá Unicode NFC/NFD, bỏ dấu, đ/d, Hán tự, đồng nghĩa |
| Ô nhập an toàn với bộ gõ | `src/components/ImeSafeInput.jsx` | Hỗ trợ Telex (UniKey/EVKey), bộ gõ Pinyin |
| Lưu trữ | `localStorage` của trình duyệt | Không có máy chủ, không cơ sở dữ liệu |
| Lưu trữ website | Netlify (gói miễn phí, HTTPS tự động) | |

Website **không gọi bất kỳ dịch vụ, API hay phông chữ bên ngoài nào** khi chạy
(đã kiểm tra: 0 yêu cầu ra ngoài). Liên kết ngoài duy nhất là đường dẫn
“nguồn công thức” mà người dùng tự bấm.

## 4. Nguồn hình ảnh và nội dung

- **Ảnh món ăn:** hiện tại website **chưa có ảnh chụp món ăn** nào; mỗi món hiển thị
  hình minh hoạ bằng biểu tượng và màu nền theo nền ẩm thực. Có thể thêm ảnh
  (xem HUONG-DAN-CHINH-SUA.md mục 9). Khi thêm ảnh của người khác, ghi tác giả,
  giấy phép và link vào trường `photo` của món – website sẽ hiển thị phần ghi nguồn.
- **Biểu tượng:** lucide (giấy phép ISC). **Phông chữ:** Be Vietnam Pro, Lora (SIL Open Font License).
- **Công thức:** mỗi món ghi nguồn tham khảo trong trường `source` (tên trang, link, ngày kiểm tra).

## 5. Dữ liệu người dùng

Sổ tay (`mk-notebook`), danh sách so sánh (`mk-compare`), ngôn ngữ (`mk-lang`)
được lưu trong `localStorage` của từng trình duyệt. Cập nhật website **không xoá**
các dữ liệu này. Nếu xoá một món khỏi `src/data/recipes`, món đó tự ẩn khỏi sổ tay
nhưng ghi chú vẫn còn trong trình duyệt và sẽ hiện lại nếu thêm lại món với **cùng `id`**.
Vì vậy **không đổi `id` của món đã có**.

## 6. Bảo mật

Dự án không chứa và không cần mật khẩu, API key hay thông tin xác thực.
Tệp `.env` (nếu sau này có) đã nằm trong `.gitignore` để không bị đưa lên GitHub.
