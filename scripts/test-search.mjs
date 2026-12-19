// Kiểm thử phần tìm kiếm: chạy bằng lệnh  npm test
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const { searchRecipesGrouped, EMPTY_FILTERS, ingredientMatchScore } = await server.ssrLoadModule("/src/lib/search.js");
const { RECIPES, INGREDIENTS } = await server.ssrLoadModule("/src/data/index.js");

const vi = (r) => r.name.vi;
const zh = (r) => r.name.zh;
function search(q, extra = {}, lang = "vi") {
  return searchRecipesGrouped(RECIPES, { ...EMPTY_FILTERS, q, ...extra }, lang === "vi" ? vi : zh, lang === "vi" ? "vi" : "zh-Hans-CN");
}
let fail = 0;
let pass = 0;
function check(label, cond, info = "") {
  if (cond) pass++;
  else fail++;
  console.log(`${cond ? "ĐẠT " : "LỖI "} ${label}${cond ? "" : "  -> " + info}`);
}
const ids = (list, n = 5) => list.slice(0, n).map((r) => r.id);
const hasIng = (r, id) => r.ingredients.some((i) => i.id === id);
const show = (res) => `đúng: [${res.exact.slice(0, 6).map(vi).join("; ")}] gần đúng: [${res.approximate.slice(0, 4).map(vi).join("; ")}]`;

// 1. Tiếng Việt có dấu / không dấu cho cùng kết quả
// (Không so "phở bò"/"pho bo": khi bỏ dấu, "pho bo" cũng có thể là "phô bơ" - xem kiểm tra riêng bên dưới)
for (const [a, b] of [["bánh mì", "banh mi"], ["đậu phụ", "dau phu"], ["phở gà", "pho ga"], ["trứng", "trung"]]) {
  const A = search(a), B = search(b);
  const first = [...A.exact, ...A.approximate][0];
  check(`"${a}" và "${b}" cho cùng món đầu tiên`, first && first.id === [...B.exact, ...B.approximate][0]?.id, show(A) + " / " + show(B));
}
const banhMi = search("banh mi");
check(`"banh mi": các món Bánh mì đứng đầu`, banhMi.exact.slice(0, 5).every((r) => /^Bánh mì/.test(r.name.vi)), show(banhMi));
const phoBoNoMarks = search("pho bo");
check(`"pho bo": có Phở gà trong kết quả`, [...phoBoNoMarks.exact, ...phoBoNoMarks.approximate].some((r) => r.id === "pho-ga"), show(phoBoNoMarks));
const phoBo = search("phở bò");
check(`"phở bò": Phở gà trong 5 kết quả đầu (dữ liệu chưa có món Phở bò)`, [...phoBo.exact, ...phoBo.approximate].slice(0, 5).some((r) => r.id === "pho-ga"), show(phoBo));
const dauPhu = search("dau phu");
check(`"dau phu": 5 món đầu đều có đậu phụ`, dauPhu.exact.slice(0, 5).every((r) => /đậu (phụ|hũ|hủ)/i.test(r.name.vi) || r.ingredients.some((i) => /tofu/.test(i.id))), show(dauPhu));
for (const q of ["trứng", "trung"]) {
  const res = search(q);
  check(`"${q}": 5 món đầu đều có trứng`, res.exact.slice(0, 5).every((r) => r.ingredients.some((i) => /egg/.test(i.id))), show(res));
}
// 2. Hoa/thường, khoảng trắng thừa, Unicode dựng sẵn và tổ hợp (NFC/NFD)
const base = ids(search("phở gà").exact);
check("CHỮ HOA cho cùng kết quả", JSON.stringify(ids(search("PHỞ GÀ").exact)) === JSON.stringify(base));
check("khoảng trắng thừa", JSON.stringify(ids(search("   phở    gà  ").exact)) === JSON.stringify(base));
check("Unicode tổ hợp (NFD)", JSON.stringify(ids(search("phở gà".normalize("NFD")).exact)) === JSON.stringify(base));
check("Đ hoa -> d", search("ĐẬU PHỤ").exact.length === search("dau phu").exact.length);
// 3. Tiếng Trung giản thể
const zhCases = [
  ["西红柿炒鸡蛋", (r) => r.id === "tomato-egg-stirfry", "first"],
  ["越南河粉", (r) => r.id === "pho-ga", "first"],
  ["鸡肉", (r) => r.ingredients.some((i) => /chicken/.test(i.id)), "top5"],
  ["蛋糕", (r) => /蛋糕/.test(r.name.zh), "top5"],
  ["甜点", (r) => r.group === "baking" || r.dishType === "dessert", "top5"],
  ["土豆", (r) => hasIng(r, "potato"), "first"],
  ["牛肉", (r) => r.ingredients.some((i) => /beef/.test(i.id)), "top5"],
  ["番茄", (r) => hasIng(r, "tomato"), "top5"],
];
for (const [q, ok, mode] of zhCases) {
  const res = search(q, {}, "zh");
  const list = res.exact.length ? res.exact : res.approximate;
  const cond = mode === "first" ? list[0] && ok(list[0]) : list.length >= 1 && list.slice(0, 5).every(ok);
  check(`"${q}" (${mode === "first" ? "món đầu" : "5 món đầu"} đúng)`, cond, `[${list.slice(0, 5).map(zh).join("; ")}]`);
}
check(`"甜点" tìm được nhiều món tráng miệng (≥ 20)`, search("甜点", {}, "zh").exact.length >= 20, search("甜点", {}, "zh").exact.length);
// 4. Xuyên ngôn ngữ: giao diện tiếng Trung, gõ tiếng Việt và ngược lại
check(`giao diện zh, gõ "pho ga" -> 越南鸡肉河粉`, search("pho ga", {}, "zh").exact[0]?.name.zh === "越南鸡肉河粉");
check(`giao diện vi, gõ "宫保鸡丁" -> Gà xào Cung Bảo`, search("宫保鸡丁").exact[0]?.name.vi === "Gà xào Cung Bảo");
check(`gõ tên quốc gia "nhat ban" ra món Nhật`, search("nhat ban").exact.length > 5 && search("nhat ban").exact.every((r) => r.cuisine === "jp"));
check(`gõ "韩国" ra món Hàn`, search("韩国", {}, "zh").exact.length > 3 && search("韩国", {}, "zh").exact.every((r) => r.cuisine === "kr"));
// 5. Kết hợp với bộ lọc
const combo = search("trung", { cuisines: ["vn"], maxTime: 30 });
check(`"trung" + Việt Nam + dưới 30 phút`, combo.exact.length > 0 && combo.exact.every((r) => r.cuisine === "vn" && r.prepMin + r.cookMin <= 30), show(combo));
check("ô tìm trống trả về đủ 149 món", search("").exact.length === RECIPES.length);
check("chữ vô nghĩa không ra kết quả đúng", search("xyzxyz").exact.length === 0);
// 6. Ô nguyên liệu
const ing = (q) => INGREDIENTS.filter((i) => !i.staple && ingredientMatchScore(i, q) > 0).map((i) => i.id);
check(`nguyên liệu "trứng" -> egg`, ing("trứng").includes("egg"));
check(`nguyên liệu "西红柿" và "番茄" -> tomato`, ing("西红柿").includes("tomato") && ing("番茄").includes("tomato"));
check(`nguyên liệu gõ dở "ca ch" -> cà chua`, ing("ca ch").includes("tomato"));

console.log(`\nKết quả: ${pass} đạt, ${fail} lỗi`);
await server.close();
process.exit(fail ? 1 : 0);
