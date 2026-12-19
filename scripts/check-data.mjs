// Kiểm tra dữ liệu sau khi chỉnh sửa: chạy bằng lệnh  npm run check
// Báo lỗi (phải sửa) và cảnh báo (nên xem lại) bằng tiếng Việt, kèm tên tệp.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createServer } from "vite";

const errors = [];
const warns = [];
let D = null; // dữ liệu món ăn (nạp ở bước 2)
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warns.push(`${where}: ${msg}`);

// 1. Mỗi tệp JSON phải đọc được (đúng cú pháp)
const jsonFiles = [
  ...readdirSync("src/data/recipes").map((f) => `src/data/recipes/${f}`),
  ...readdirSync("src/data").filter((f) => f.endsWith(".json")).map((f) => `src/data/${f}`),
  "src/locales/vi.json",
  "src/locales/zh-CN.json",
];
let syntaxOk = true;
for (const f of jsonFiles) {
  if (!f.endsWith(".json")) {
    warn(f, "tệp không có đuôi .json nên sẽ bị bỏ qua");
    continue;
  }
  try {
    JSON.parse(readFileSync(f, "utf8"));
  } catch (e) {
    syntaxOk = false;
    err(f, `sai cú pháp JSON (${e.message}). Thường do thiếu/thừa dấu phẩy, thiếu dấu ngoặc kép hoặc ngoặc.`);
  }
}
if (!syntaxOk) finish();

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
D = await server.ssrLoadModule("/src/data/index.js");
await server.close();

const HAN = /\p{Script=Han}/u;
const VIET = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;
function bilingual(where, obj, label, required = true) {
  if (obj == null) {
    if (required) err(where, `thiếu "${label}"`);
    return;
  }
  if (typeof obj !== "object") return err(where, `"${label}" phải có dạng { "vi": "...", "zh": "..." }`);
  for (const lang of ["vi", "zh"]) {
    if (typeof obj[lang] !== "string" || !obj[lang].trim()) err(where, `"${label}" thiếu nội dung tiếng ${lang === "vi" ? "Việt (vi)" : "Trung (zh)"}`);
  }
  if (typeof obj.vi === "string" && HAN.test(obj.vi)) warn(where, `"${label}.vi" có chữ Hán – kiểm tra xem có nhầm ngôn ngữ không`);
  if (typeof obj.zh === "string" && VIET.test(obj.zh)) warn(where, `"${label}.zh" có chữ tiếng Việt có dấu – kiểm tra xem có nhầm ngôn ngữ không`);
}

// 2. Công thức
const fileOf = {};
for (const f of readdirSync("src/data/recipes")) {
  try {
    fileOf[JSON.parse(readFileSync(`src/data/recipes/${f}`, "utf8")).id] = f;
  } catch {}
}
const UNITS = ["g", "kg", "ml", "l", "piece", "tsp", "tbsp", "cup", "pinch", "to_taste"];
const seen = new Set();
const moodIds = new Set(D.MOODS.map((m) => m.id));
const weatherIds = new Set(D.WEATHER.map((w) => w.id));
const colorIds = new Set(D.COLORS.map((c) => c.id));
for (const r of D.RECIPES) {
  const where = `recipes/${fileOf[r.id] ?? "?"}`;
  if (!r.id || !/^[a-z0-9-]+$/.test(r.id)) err(where, `"id" chỉ được gồm chữ thường không dấu, số và dấu gạch ngang (đang là "${r.id}")`);
  if (seen.has(r.id)) err(where, `"id" "${r.id}" bị trùng với món khác`);
  seen.add(r.id);
  if (fileOf[r.id] && !fileOf[r.id].includes(r.id)) warn(where, `tên tệp nên chứa id của món ("${r.id}") cho dễ tìm`);
  bilingual(where, r.name, "name");
  bilingual(where, r.description, "description");
  if (!(r.cuisine in D.CUISINES)) err(where, `"cuisine" phải là một trong: ${Object.keys(D.CUISINES).join(", ")}`);
  if (!(r.dishType in D.DISH_TYPES)) err(where, `"dishType" phải là một trong: ${Object.keys(D.DISH_TYPES).join(", ")}`);
  if (!(r.difficulty in D.DIFFICULTY)) err(where, `"difficulty" phải là: easy, medium hoặc hard`);
  if (!(String(r.cost) in D.COST)) err(where, `"cost" phải là 1, 2 hoặc 3`);
  for (const k of ["prepMin", "cookMin"]) if (typeof r[k] !== "number" || r[k] < 0) err(where, `"${k}" phải là số phút (ví dụ 10)`);
  if (r.restMin != null && (typeof r.restMin !== "number" || r.restMin < 0)) err(where, `"restMin" phải là số phút`);
  if (typeof r.servings !== "number" || r.servings < 1) err(where, `"servings" (số người ăn) phải là số ≥ 1`);
  if (!Array.isArray(r.ingredients) || !r.ingredients.length) err(where, "cần ít nhất 1 nguyên liệu");
  (r.ingredients ?? []).forEach((it, i) => {
    const w = `${where} > nguyên liệu thứ ${i + 1}`;
    if (!D.INGREDIENTS_BY_ID[it.id]) err(w, `không có nguyên liệu id "${it.id}" trong ingredients.json (thêm nguyên liệu mới vào đó trước)`);
    if (!UNITS.includes(it.unit)) err(w, `"unit" phải là một trong: ${UNITS.join(", ")}`);
    if (it.amount != null && (typeof it.amount !== "number" || it.amount <= 0)) err(w, `"amount" phải là số lớn hơn 0 (ví dụ 200 hoặc 0.5), hoặc bỏ hẳn dòng này nếu không cần lượng cụ thể`);
    if (it.scale != null && !["linear", "fixed", "taste"].includes(it.scale)) err(w, `"scale" phải là linear, fixed hoặc taste`);
    if (it.note) bilingual(w, it.note, "note");
  });
  for (const tool of r.tools ?? []) if (!(tool in D.TOOLS)) err(where, `dụng cụ "${tool}" không có trong categories.json > tools`);
  for (const tr of r.traits ?? []) if (!(tr in D.TRAITS)) err(where, `nhãn "${tr}" không có trong categories.json > traits`);
  if (!Array.isArray(r.steps) || !r.steps.length) err(where, "cần ít nhất 1 bước làm");
  (r.steps ?? []).forEach((s, i) => {
    bilingual(`${where} > bước ${i + 1}`, s.text, "text");
    if (s.timerSec != null && (typeof s.timerSec !== "number" || s.timerSec <= 0)) err(`${where} > bước ${i + 1}`, `"timerSec" phải là số giây > 0`);
  });
  (r.tips ?? []).forEach((t, i) => bilingual(`${where} > mẹo ${i + 1}`, t, "tips"));
  (r.mistakes ?? []).forEach((t, i) => bilingual(`${where} > lỗi hay gặp ${i + 1}`, t, "mistakes"));
  if (r.storage) bilingual(where, r.storage, "storage");
  (r.substitutions ?? []).forEach((s, i) => {
    if (!D.INGREDIENTS_BY_ID[s.id]) err(`${where} > thay thế ${i + 1}`, `không có nguyên liệu id "${s.id}"`);
    bilingual(`${where} > thay thế ${i + 1}`, s.with, "with");
  });
  for (const [m, v] of Object.entries(r.moods ?? {})) {
    if (!moodIds.has(m)) err(where, `tâm trạng "${m}" không có trong moods.json`);
    if (![1, 2, 3].includes(v)) err(where, `mức hợp tâm trạng "${m}" phải là 1, 2 hoặc 3`);
  }
  for (const w of r.weather ?? []) if (!weatherIds.has(w)) err(where, `thời tiết "${w}" không có trong weather.json`);
  for (const s of r.seasons ?? []) if (!(s in D.SEASON_NAMES)) err(where, `mùa "${s}" phải là spring, summer, autumn hoặc winter`);
  for (const c of r.colors ?? []) if (!colorIds.has(c)) err(where, `màu "${c}" không có trong colors.json`);
  if (r.group != null && r.group !== "baking") err(where, `"group" chỉ có thể là "baking" hoặc bỏ trống`);
  if (!r.source || !/^https?:\/\//.test(r.source.url ?? "")) warn(where, `chưa có link nguồn ("source.url")`);
  if (r.photo) {
    if (!r.photo.file) err(where, `"photo.file" thiếu tên tệp ảnh`);
    else if (!existsSync(`public/photos/${r.photo.file}`)) err(where, `không thấy ảnh public/photos/${r.photo.file}`);
  }
  for (const a of r.aliases ?? []) if (typeof a !== "string") err(where, `"aliases" phải là danh sách chữ`);
  for (const k of r.keywords ?? []) if (typeof k !== "string") err(where, `"keywords" phải là danh sách chữ`);
}

// 3. Nguyên liệu
const ingSeen = new Set();
D.INGREDIENTS.forEach((ing, i) => {
  const where = `ingredients.json > mục ${i + 1} (${ing.id})`;
  if (ingSeen.has(ing.id)) err(where, "id bị trùng");
  ingSeen.add(ing.id);
  bilingual(where, ing.name, "name");
});

// 4. Chữ giao diện: hai ngôn ngữ phải có cùng các mục
const vi = D.DICTIONARIES.vi;
const zh = D.DICTIONARIES.zh;
for (const k of Object.keys(vi)) if (!(k in zh)) err("locales/zh-CN.json", `thiếu mục "${k}" (có trong vi.json)`);
for (const k of Object.keys(zh)) if (!(k in vi)) err("locales/vi.json", `thiếu mục "${k}" (có trong zh-CN.json)`);
for (const [k, v] of Object.entries(vi)) {
  if (typeof v !== "string" || !v.trim()) err("locales/vi.json", `mục "${k}" đang trống`);
  else if (HAN.test(v) && !/^(app\.|lang\.)/.test(k)) warn("locales/vi.json", `mục "${k}" có chữ Hán`);
  const ph = (s) => (String(s).match(/\{\w+\}/g) ?? []).sort().join();
  if (k in zh && ph(v) !== ph(zh[k])) err("locales", `mục "${k}": chỗ điền {…} ở hai ngôn ngữ khác nhau (${ph(v)} / ${ph(zh[k])})`);
}
for (const [k, v] of Object.entries(zh)) if (typeof v !== "string" || !v.trim()) err("locales/zh-CN.json", `mục "${k}" đang trống`);

finish();
function finish() {
  for (const w of warns) console.log("Cảnh báo  " + w);
  for (const e of errors) console.log("LỖI      " + e);
  console.log(
    `\n${errors.length ? "CÓ LỖI" : "ĐẠT"}: ${errors.length} lỗi, ${warns.length} cảnh báo` +
      (D_COUNT() ? ` · ${D_COUNT()} món` : ""),
  );
  process.exit(errors.length ? 1 : 0);
}
function D_COUNT() {
  return D ? D.RECIPES.length : 0;
}
