// Tạo bản chạy không cần mạng: chạy bằng lệnh  npm run offline
// Kết quả: thư mục offline/ gồm MoodKitchen.html (một tệp duy nhất) và ảnh món (nếu có).
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";

const dist = "dist";
const out = "offline";
const mime = { ".woff2": "font/woff2", ".woff": "font/woff", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp" };
const dataUri = (file) => `data:${mime[extname(file)]};base64,${readFileSync(file).toString("base64")}`;

let html = readFileSync(join(dist, "index.html"), "utf8");
const cssTag = html.match(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/);
const jsTag = html.match(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/);
let css = readFileSync(join(dist, cssTag[1]), "utf8");
css = css.replace(/url\((?:\.\/)?([^)"']+\.(?:woff2?|svg))\)/g, (_, f) => `url(${dataUri(join(dist, "assets", f.split("/").pop()))})`);
let js = readFileSync(join(dist, jsTag[1]), "utf8");
js = js.split('"./favicon.svg"').join(JSON.stringify(dataUri(join(dist, "favicon.svg"))));
js = js.split("`./favicon.svg`").join(JSON.stringify(dataUri(join(dist, "favicon.svg"))));
js = js.replace(/<\/script/g, "<\\/script").replace(/<!--/g, "<\\!--");

html = html.replace(cssTag[0], "").replace(jsTag[0], "");
html = html.replace('href="./favicon.svg"', `href="${dataUri(join(dist, "favicon.svg"))}"`);
html = html.replace("</head>", () => `<style>${css}</style>\n  </head>`);
html = html.replace("</body>", () => `<script type="module">${js}</script>\n  </body>`);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "MoodKitchen.html"), html);
if (existsSync(join(dist, "photos")) && readdirSync(join(dist, "photos")).length) cpSync(join(dist, "photos"), join(out, "photos"), { recursive: true });
writeFileSync(
  join(out, "DOC-TRUOC-读我.txt"),
  `MoodKitchen - bản chạy không cần mạng
1. Giải nén tệp zip (giữ nguyên thư mục photos nếu có).
2. Nhấp đúp vào MoodKitchen.html để mở bằng trình duyệt (Chrome, Edge, Firefox, Safari). Không cần mạng.
3. Món đã lưu và ghi chú nằm trong trình duyệt của máy này. Muốn chuyển sang máy khác: Sổ tay > Sao lưu, rồi Nhập lại ở máy kia.
Lưu ý: "Giữ màn hình sáng" có thể không bật được khi mở thẳng từ máy (trang sẽ báo rõ). Link nguồn công thức cần có mạng.

MoodKitchen 离线版
1. 解压 zip 文件（如有 photos 文件夹请一起保留）。
2. 双击 MoodKitchen.html，用浏览器打开，不需要联网。
3. 收藏和笔记保存在这台电脑的浏览器里。换电脑时，请在“菜谱本”里“备份”，再到另一台电脑“导入”。
注意：直接从电脑打开时，“屏幕常亮”可能无法开启，页面会提示。菜谱原文链接需要联网。
`,
);
console.log(`Đã tạo ${out}/MoodKitchen.html (${Math.round(html.length / 1024)} KB)`);
