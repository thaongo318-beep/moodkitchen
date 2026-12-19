# HƯỚNG DẪN CHỈNH SỬA MOODKITCHEN (cho người không biết lập trình)

Tài liệu này hướng dẫn từng bước. Mỗi mục ghi rõ: **tệp nào**, **vị trí trong tệp**,
**nội dung trước / sau khi sửa** và **cách kiểm tra**.

Quy tắc vàng:
1. **Sao lưu trước khi sửa** (mục 10) – nén cả thư mục thành ZIP là đủ.
2. Sửa xong luôn chạy `npm run check` – lệnh này báo lỗi bằng tiếng Việt, kèm tên tệp.
3. Xem lại bằng `npm run dev` trước khi đưa lên mạng (mục 11).
4. Chỉ sửa phần **giá trị** (bên phải dấu `:`), giữ nguyên dấu ngoặc kép `"`, dấu phẩy `,`
   và dấu ngoặc `{ } [ ]`.

Mục lục
1. Tải mã nguồn về máy
2. Mở dự án
3. Cài công cụ cần thiết
4. Chạy website trên máy
5. Thay đổi chữ tiếng Việt
6. Thay đổi chữ tiếng Trung
7. Thay đổi màu ô, nút, chữ, cỡ chữ (kèm công cụ chỉnh sửa trực quan)
8. Thêm, sửa, đổi tên, xoá món ăn
9. Thay hình ảnh món ăn
10. Lưu và sao lưu
11. Cập nhật website đã xuất bản
12. Khôi phục phiên bản cũ
13. (Thêm) Từ đồng nghĩa khi tìm kiếm, thêm nguyên liệu mới
14. (Thêm) Đọc thông báo lỗi của `npm run check`

---

## 1. Tải mã nguồn về máy

**Cách A – từ tệp ZIP** (`moodkitchen-ma-nguon.zip`)
1. Lưu tệp ZIP vào máy, ví dụ vào `Tài liệu` (Documents).
2. Nhấp chuột phải → **Extract All… / Giải nén tất cả** (Windows) hoặc nhấp đúp (Mac).
3. Bạn có thư mục `moodkitchen` chứa `package.json`, `README.md`, thư mục `src`...

**Cách B – từ GitHub** (khi đã có kho GitHub riêng của bạn)
1. Mở trang kho, ví dụ `https://github.com/<tên-tài-khoản>/moodkitchen`.
2. Bấm nút xanh **Code** → **Download ZIP**, rồi giải nén như cách A.
   (Người dùng Git: `git clone https://github.com/<tên-tài-khoản>/moodkitchen.git`.)

**Kiểm tra:** trong thư mục có tệp `package.json` và thư mục `src/data/recipes` với 149 tệp `.json`.

## 2. Mở dự án

1. Cài **Visual Studio Code** (miễn phí): https://code.visualstudio.com
   (ở Trung Quốc đại lục có thể tải từ trang chủ; nếu chậm, dùng bất kỳ trình soạn thảo văn bản nào
   hỗ trợ UTF-8, ví dụ Notepad++, Sublime Text. **Không dùng Word.**)
2. Mở VS Code → **File → Open Folder…** → chọn thư mục `moodkitchen`.
3. Cột bên trái hiện cây thư mục. Nhấp vào tệp để mở.
4. Mở cửa sổ lệnh ngay trong VS Code: menu **Terminal → New Terminal**.
   Cửa sổ lệnh tự đứng ở đúng thư mục dự án.

**Kiểm tra:** gõ `dir` (Windows) hoặc `ls` (Mac) trong Terminal, thấy `package.json`.

## 3. Cài công cụ cần thiết

1. Tải **Node.js bản LTS (22.x)** tại https://nodejs.org → cài như phần mềm bình thường (Next… Next…).
2. Đóng và mở lại VS Code. Trong Terminal gõ:
   ```
   node -v
   ```
   Thấy `v22....` là được.
3. Cài thư viện cho dự án (chỉ làm 1 lần, hoặc khi tải mã nguồn mới):
   ```
   npm install
   ```
   Chờ đến khi hiện `added ... packages`. Một thư mục `node_modules` xuất hiện – không cần đụng tới.

> **Ở Trung Quốc đại lục** nếu `npm install` quá chậm hoặc báo lỗi mạng, chạy trước lệnh sau
> (dùng kho thư viện trong nước) rồi chạy lại `npm install`:
> ```
> npm config set registry https://registry.npmmirror.com
> ```

**Kiểm tra:** `npm run check` in ra `ĐẠT: 0 lỗi, 0 cảnh báo · 149 món`.

## 4. Chạy website trên máy

1. Trong Terminal gõ:
   ```
   npm run dev
   ```
2. Màn hình hiện `Local: http://localhost:5173/`. Giữ Ctrl (Mac: Cmd) và nhấp vào link,
   hoặc gõ địa chỉ đó vào trình duyệt.
3. Khi đang chạy, **mỗi lần lưu tệp, trang tự cập nhật** – rất tiện để xem ngay kết quả sửa.
4. Dừng: bấm vào Terminal rồi nhấn **Ctrl + C**.

Xem trên điện thoại cùng mạng Wi‑Fi: chạy `npm run dev -- --host`, dùng địa chỉ `Network: http://192.168...:5173`.

**Kiểm tra:** trang chủ hiện “Hôm nay bạn muốn ăn gì?”, bấm 中文 thấy chữ tiếng Trung.

## 5. Thay đổi chữ tiếng Việt

- **Tệp:** `src/locales/vi.json`
- **Cấu trúc:** mỗi dòng là `"mã": "chữ hiển thị",`. **Chỉ sửa phần chữ bên phải.** Không sửa mã bên trái.
- **Tìm vị trí:** trong VS Code nhấn **Ctrl + F** (Mac: Cmd + F), gõ một đoạn chữ đang thấy trên website.

**Ví dụ – đổi tiêu đề trang chủ** (dòng 10):

Trước:
```json
  "home.title": "Hôm nay bạn muốn ăn gì?",
```
Sau:
```json
  "home.title": "Hôm nay mình nấu món gì nhỉ?",
```

Lưu ý:
- Phần trong ngoặc nhọn như `{n}`, `{q}`, `{count}` là chỗ website tự điền số/chữ – **giữ nguyên**.
  Ví dụ `"common.minutes": "{n} phút"` → có thể sửa thành `"{n} phút nấu"` nhưng phải còn `{n}`.
- Muốn dùng dấu ngoặc kép bên trong chữ, dùng ngoặc kép cong “ ” thay vì `"`.
- Dòng cuối cùng trước dấu `}` **không có** dấu phẩy ở cuối.
- Tên món ăn **không** nằm ở đây mà trong từng tệp món ăn (mục 8).

**Kiểm tra:** lưu tệp → chạy `npm run check` (phải ĐẠT) → xem trang chủ trong `npm run dev`.

## 6. Thay đổi chữ tiếng Trung

- **Tệp:** `src/locales/zh-CN.json` – cùng cấu trúc và **cùng các mã** với `vi.json`.
- Tìm theo mã: mở `vi.json`, xem mã của dòng cần sửa (ví dụ `home.title`), rồi Ctrl + F mã đó trong `zh-CN.json`.

**Ví dụ – tiêu đề trang chủ** (dòng 10):

Trước:
```json
  "home.title": "今天想吃点什么？",
```
Sau:
```json
  "home.title": "今天吃点啥？",
```

Lưu ý: dùng **chữ Hán giản thể**. Hai tệp phải có cùng danh sách mã – nếu bạn thêm/xoá mã ở một tệp,
`npm run check` sẽ báo “thiếu mã” ở tệp còn lại. Chữ tiếng Trung lẫn vào tệp tiếng Việt (hoặc ngược lại)
sẽ được cảnh báo.

**Kiểm tra:** `npm run check` → `npm run dev` → bấm nút **中文** ở góc trên.

> Cách nhanh hơn cho mục 5–6: chạy `npm run dev`, mở **http://localhost:5173/#/chinh-sua**,
> chọn thẻ **“Chữ tiếng Việt / tiếng Trung”**, gõ mã hoặc chữ vào ô lọc, sửa trong bảng rồi bấm
> **“Lưu vào mã nguồn”**. Công cụ ghi thẳng vào hai tệp trên.

## 7. Thay đổi màu ô, nút, chữ, cỡ chữ

- **Tệp:** `src/styles/theme.css` – “bảng điều khiển” giao diện, mỗi dòng có chú thích tiếng Việt.
- Màu viết dạng `#RRGGBB`. Lấy mã màu: tìm “color picker” trên mạng, hoặc dùng công cụ trực quan bên dưới.
- Các nhóm trong tệp: **1. Màu chính · 2. Nút bấm · 3. Ô lựa chọn · 4. Khung và thẻ món ·
  5. Màu theo nền ẩm thực · 6. Thông báo và nhãn · 7. Chữ**.

**Ví dụ 1 – đổi màu ô ĐÃ chọn (tâm trạng, bộ lọc) sang xanh lá** (nhóm 3):

Trước:
```css
  --chip-selected-bg: var(--primary);      /* Nền ô ĐÃ chọn */
  --chip-selected-border: var(--primary);  /* Viền ô ĐÃ chọn */
```
Sau:
```css
  --chip-selected-bg: #4f7a4e;      /* Nền ô ĐÃ chọn */
  --chip-selected-border: #4f7a4e;  /* Viền ô ĐÃ chọn */
```

**Ví dụ 2 – đổi màu nhấn chính toàn trang** (nút chính, ô đã chọn, viền khi rê chuột – nhóm 1):

Trước: `  --primary: #c2552e;` và `  --primary-dark: #a54624;`
Sau:   `  --primary: #2e6fc2;` và `  --primary-dark: #24589b;`

**Ví dụ 3 – chữ to hơn** (nhóm 7): `--font-size-base: 16px;` → `--font-size-base: 18px;`

**Ví dụ 4 – nút vuông góc hơn** (nhóm 2): `--btn-radius: 999px;` → `--btn-radius: 8px;`

Màu nền thẻ, khung: `--card-bg`, `--surface`. Màu chữ: `--text`, `--muted`. Viền: `--border`.
Biểu tượng: `--icon-color`. Khoảng cách: `--chip-gap`, `--card-gap`.

**Kiểm tra:** khi `npm run dev` đang chạy, lưu tệp là trang tự đổi màu. Xem trang chủ (ô tâm trạng, nút
“Gợi ý món”) và trang Tìm món.

**Quay về màu mặc định:** chép lại `src/styles/theme.css` từ bản sao lưu/ZIP gốc, hoặc trong công cụ trực quan
bấm **“Khôi phục mặc định”**.

### Công cụ chỉnh sửa trực quan (tuỳ chọn)

1. `npm run dev` → mở **http://localhost:5173/#/chinh-sua** (chỉ có trên máy bạn, website công khai không có trang này).
2. Thẻ **“Màu sắc và giao diện”**: mỗi biến có ô chọn màu và ô nhập; khung **Xem trước** đổi ngay.
3. Các nút:
   - **Lưu vào mã nguồn** – ghi vào `src/styles/theme.css`.
   - **Khôi phục mặc định** – bỏ mọi thay đổi chưa lưu.
   - **Xuất tệp cấu hình** / **Nhập tệp cấu hình** – lưu bộ màu ra tệp `.json` để dùng lại hoặc gửi cho người khác.
   - **Tải theme.css** – tải tệp đã sửa về (nếu không muốn ghi thẳng).
4. Sau khi lưu, làm theo mục 11 để đưa lên mạng.

## 8. Thêm, sửa, đổi tên, xoá món ăn

- **Thư mục:** `src/data/recipes/` – **mỗi món là một tệp**, ví dụ `090-pho-ga.json`.
- Số ở đầu tên tệp chỉ dùng để sắp thứ tự hiển thị; phần sau là `id` của món.
- **Mẫu đầy đủ:** `mau/mau-cong-thuc.json` (có mọi trường, kể cả ảnh, nguồn, tên gọi khác).

### 8.1 Thêm món mới
1. Sao chép `mau/mau-cong-thuc.json` vào `src/data/recipes/` và đổi tên, ví dụ `150-pho-bo.json`.
2. Mở tệp, sửa từng trường:

| Trường | Ý nghĩa | Giá trị hợp lệ |
|---|---|---|
| `id` | Mã món, **không dấu, không khoảng trắng**, không trùng | `pho-bo` |
| `name` | Tên `vi` và `zh` | `{ "vi": "Phở bò", "zh": "越南牛肉河粉" }` |
| `intlName` | Tên quốc tế (không bắt buộc) | `"Beef pho"` |
| `aliases` | Tên gọi khác – giúp tìm kiếm | `["phở tái", "牛肉粉"]` |
| `keywords` | Từ khoá tìm kiếm thêm | `["nước dùng", "汤粉"]` |
| `cuisine` | Nền ẩm thực | `vn th cn jp kr fr us it in mx other` |
| `dishType` | Loại món | `soup noodle rice stirfry salad egg snack dessert drink bread curry pasta porridge roll` |
| `group` | (không bắt buộc) đồ nướng bánh | `"baking"` hoặc bỏ trống |
| `description` | Giới thiệu vi/zh | |
| `prepMin`, `cookMin`, `restMin` | Phút sơ chế / nấu / chờ (`restMin` không bắt buộc) | số |
| `difficulty` | Độ khó | `easy medium hard` |
| `servings` | Số khẩu phần | số |
| `cost` | Chi phí | `1` (rẻ) `2` `3` (đắt) |
| `ingredients` | Nguyên liệu: `id`, `amount` (số lượng), `unit`, `note` (vi/zh), `optional`, `scale` | đơn vị: `g kg ml l piece tsp tbsp cup pinch to_taste`; `scale`: `linear fixed taste` |
| `tools` | Dụng cụ | `pot pan wok knife board bowl rice_cooker oven microwave kettle grater strainer mortar jar phin mixer steamer mold` |
| `steps` | Các bước: `text` (vi/zh), `timerSec` (giây hẹn giờ, không bắt buộc) | |
| `tips`, `mistakes` | Mẹo, lỗi hay gặp (danh sách vi/zh) | |
| `storage` | Bảo quản (vi/zh) | |
| `substitutions` | Thay thế nguyên liệu: `id` + `with` (vi/zh) | |
| `moods` | 1–3 tâm trạng, điểm 1–3 | `happy sad stressed tired no_appetite irritated lonely treat homesick no_motivation try_new` |
| `weather` | Thời tiết | `hot cold rainy cool humid` |
| `seasons` | Mùa | `spring summer autumn winter` |
| `traits` | Đặc điểm | `one_pot no_cook beginner solo student leftovers fridge_only air_fryer` |
| `colors` | Màu sắc món (trang Màu sắc) | `red orange yellow green blue purple pink white brown black` |
| `photo` | Ảnh (mục 9) – bỏ hẳn trường này nếu không có ảnh | |
| `source` | Nguồn tham khảo: `title`, `publisher`, `url`, `checkedOn` (YYYY-MM-DD) | |
| `verification` | Trạng thái kiểm chứng | `"checked"` |

3. `id` nguyên liệu phải có trong `src/data/ingredients.json` (ví dụ `egg`, `tomato`, `beef`...).
   Tìm bằng Ctrl + F trong tệp đó. Chưa có thì thêm (mục 13).
4. Lưu → `npm run check`.

**Kiểm tra:** `npm run check` báo `· 150 món` → `npm run dev` → trang Tìm món gõ “pho bo” hoặc “牛肉河粉”,
món mới xuất hiện; mở món xem đủ nguyên liệu, các bước, cả hai ngôn ngữ.

### 8.2 Sửa nội dung món
Mở tệp món, sửa giá trị. Ví dụ đổi lượng gừng trong `090-pho-ga.json`:

Trước:
```json
    { "id": "ginger", "amount": 20, "unit": "g" },
```
Sau:
```json
    { "id": "ginger", "amount": 30, "unit": "g" },
```
(Trong tệp thật mỗi thuộc tính có thể nằm trên một dòng riêng – sửa đúng số sau `"amount":`.)

Thêm một bước: chép nguyên một khối `{ "text": { "vi": "...", "zh": "..." } }`, dán sau khối trước, nhớ dấu phẩy giữa hai khối.

### 8.3 Đổi tên món
Sửa trường `name`, **giữ nguyên `id`** và tên tệp:

Trước: `"vi": "Phở gà",`   Sau: `"vi": "Phở gà Hà Nội",`

Muốn tên cũ vẫn tìm được, thêm vào `aliases`: `"aliases": ["phở gà"]`.

> Không đổi `id`: sổ tay, ghi chú của người dùng và liên kết `#/mon/pho-ga` dựa vào `id`.

### 8.4 Xoá món
Xoá tệp của món trong `src/data/recipes/` (hoặc chuyển ra ngoài thư mục dự án để giữ lại).
Món sẽ tự ẩn khỏi sổ tay của người dùng; ghi chú của họ không bị mất và sẽ hiện lại nếu bạn thêm lại món đó với cùng `id`.

**Kiểm tra:** `npm run check` báo số món giảm 1; tìm tên món không còn thấy.

## 9. Thay hình ảnh món ăn

Hiện các món dùng hình minh hoạ biểu tượng. Để thêm ảnh thật:
1. Chuẩn bị ảnh ngang tỉ lệ **4:3**, khoảng **800×600 px**, dưới **200 KB**, định dạng `.jpg` hoặc `.webp`.
   Tên tệp không dấu, không khoảng trắng: `pho-ga.jpg`.
2. Chép ảnh vào thư mục **`public/photos/`**.
3. Mở tệp món (ví dụ `src/data/recipes/090-pho-ga.json`), thêm trường `photo` – đặt ngay sau dòng `"colors": [...]`:

Trước (cuối tệp):
```json
  "colors": [
    "white",
    "green"
  ]
}
```
Sau (ảnh tự chụp – thêm dấu phẩy sau `]` và một dòng mới):
```json
  "colors": [
    "white",
    "green"
  ],
  "photo": { "file": "pho-ga.jpg" }
}
```
Ảnh của người khác (bắt buộc ghi nguồn đúng giấy phép):
```json
  "photo": { "file": "pho-ga.jpg", "author": "Tên tác giả", "license": "CC BY 4.0", "url": "https://link-trang-anh" },
```
Ảnh tạo bằng AI: thêm `"ai": true` – website sẽ ghi nhãn “ảnh minh hoạ AI”.

**Đổi ảnh:** chép ảnh mới đè lên tệp cũ cùng tên (hoặc đổi `file`). **Bỏ ảnh:** xoá dòng `"photo": ...`.

**Kiểm tra:** `npm run check` (báo lỗi nếu tên ảnh không có trong `public/photos`) → `npm run dev` → thẻ món và
trang chi tiết hiện ảnh, có dòng ghi nguồn.

## 10. Lưu và sao lưu

- **Lưu tệp:** Ctrl + S (Mac: Cmd + S). Trên tab VS Code, dấu chấm tròn = chưa lưu.
- **Sao lưu đơn giản (khuyên dùng):** trước mỗi lần sửa lớn, nhấp chuột phải thư mục `moodkitchen` →
  **Send to → Compressed (zipped) folder** (Mac: **Compress**). Đặt tên có ngày: `moodkitchen-2026-12-20.zip`.
  Có thể xoá thư mục `node_modules` trong bản ZIP cho nhẹ (cài lại bằng `npm install`).
- **Sao lưu bằng GitHub** (nếu đã có kho): dùng **GitHub Desktop** (https://desktop.github.com) → chọn kho →
  ghi một dòng mô tả ở ô **Summary** → **Commit to main** → **Push origin**. Mỗi lần commit là một bản lưu có thể quay lại.
- Dữ liệu sổ tay của người dùng nằm trong trình duyệt của họ, không nằm trong mã nguồn – không cần sao lưu.

## 11. Cập nhật website đã xuất bản

Xem chi tiết trong **HUONG-DAN-CAP-NHAT-WEBSITE.md**. Tóm tắt (cách kéo‑thả, không cần GitHub):
1. `npm run check` → phải **ĐẠT**.
2. `npm run build` → tạo thư mục `dist`.
3. Đăng nhập https://app.netlify.com → chọn dự án **moodkitchen-vi-zh** → thẻ **Deploys** →
   kéo thả **thư mục `dist`** vào ô “Drag and drop your project output folder here”.
4. Chờ trạng thái **Published**. Địa chỉ giữ nguyên: https://moodkitchen-vi-zh.netlify.app

**Kiểm tra:** mở địa chỉ trên (nhấn Ctrl + F5 để tải lại hẳn), thấy thay đổi mới. Thử trên điện thoại.

## 12. Khôi phục phiên bản cũ

**Website (nhanh nhất, không cần mã nguồn):** Netlify → dự án → **Deploys** → bấm vào một lần cập nhật cũ
(có ghi ngày giờ) → **Publish deploy**. Website quay về bản đó ngay, địa chỉ không đổi.

**Mã nguồn:**
- Từ ZIP sao lưu: giải nén bản ZIP có ngày mong muốn, mở thư mục đó, chạy `npm install` rồi làm tiếp như thường.
  Chỉ muốn lấy lại một tệp (ví dụ `theme.css`): mở ZIP, chép tệp đó đè vào dự án hiện tại.
- Từ GitHub: trên trang kho, mở tệp → **History** → chọn bản cũ → xem/chép nội dung;
  hoặc trong GitHub Desktop: thẻ **History** → nhấp chuột phải một commit → **Revert changes in commit**.

**Kiểm tra:** `npm run check` → `npm run dev` xem lại → cập nhật website (mục 11).

---

## 13. (Thêm) Từ đồng nghĩa khi tìm kiếm, thêm nguyên liệu mới

**Từ đồng nghĩa** – tệp `src/data/search-synonyms.json`, mảng `groups`. Mỗi nhóm là các từ có nghĩa như nhau:
khi người dùng gõ một từ, website tìm cả các từ còn lại.

Trước:
```json
    ["bắp", "ngô"],
```
Sau (thêm nhóm mới ngay bên dưới):
```json
    ["bắp", "ngô"],
    ["chè", "tráng miệng", "糖水"],
```
Tránh nhóm chỉ có **1 chữ Hán** (như 鸡) – sẽ ra quá nhiều kết quả sai.
**Kiểm tra:** `npm test` (phải ĐẠT) → `npm run dev` → tìm “chè”.

**Nguyên liệu mới** – tệp `src/data/ingredients.json`. Chép một khối có sẵn, dán vào trước dấu `]` cuối tệp
(thêm dấu phẩy sau khối trước), sửa:
```json
  {
    "id": "rau-ngot",
    "name": { "vi": "Rau ngót", "zh": "守宫木" },
    "aliases": ["rau ngot"],
    "category": "vegetable"
  }
```
`category` là một trong: `vegetable meat seafood egg_dairy tofu_bean grain fruit seasoning other`. `allergens` (nếu có): `gluten crustacean egg fish peanut soy milk tree_nut sesame mollusc`.
**Kiểm tra:** `npm run check`; ô “Nguyên liệu có sẵn” trên trang chủ gợi ý được “Rau ngót”.

## 14. (Thêm) Đọc thông báo lỗi của `npm run check`

| Thông báo | Nghĩa | Cách sửa |
|---|---|---|
| `sai cú pháp JSON (... line 3 column 3)` | Thiếu/thừa dấu phẩy, ngoặc kép, ngoặc | Mở tệp, tới dòng 3 cột 3, so với tệp mẫu |
| `không có nguyên liệu id "xxx" trong ingredients.json` | Sai `id` nguyên liệu | Sửa `id` hoặc thêm nguyên liệu (mục 13) |
| `"unit" phải là một trong: ...` | Sai đơn vị | Dùng một trong `g kg ml l piece tsp tbsp cup pinch to_taste` |
| `"name" thiếu nội dung tiếng Trung (zh)` | Thiếu một ngôn ngữ | Thêm phần còn thiếu |
| `"id" ... bị trùng với món khác` | Hai món cùng `id` | Đổi `id` của món mới |
| `không thấy ảnh public/photos/...` | Sai tên ảnh | Kiểm tra tên tệp ảnh, chữ hoa/thường |
| `thiếu mục "..." (có trong vi.json)` | Hai tệp chữ không khớp mã | Thêm dòng có mã đó vào tệp còn lại |
| `chỗ điền {…} ở hai ngôn ngữ khác nhau` | `{n}`, `{q}`… bị xoá/sai ở một bên | Giữ nguyên các chỗ trong ngoặc nhọn |
| `Cảnh báo ... có vẻ lẫn chữ tiếng Trung/Việt` | Có thể gõ nhầm ngôn ngữ | Xem lại; nếu đúng ý thì bỏ qua được |

`LỖI` = phải sửa trước khi cập nhật website. `Cảnh báo` = nên xem lại, website vẫn chạy.
