// =====================================================================
// Xử lý chữ cho phần tìm kiếm (tiếng Việt có/không dấu, tiếng Trung giản thể)
// Không phụ thuộc React, có thể chạy thử bằng `npm test`.
// =====================================================================

const MARKS = /[\u0300-\u036f]/g; // các dấu thanh/dấu mũ sau khi tách NFD
const NOT_WORD = /[^\p{L}\p{N}]+/gu; // dấu câu, ký hiệu, khoảng trắng
const HAN = /\p{Script=Han}/u;
const HAN_RUN = /(\p{Script=Han}+)/u;

/** Chữ thường, giữ dấu tiếng Việt, gộp khoảng trắng (dùng để ưu tiên khớp đúng dấu). */
export function normalizeStrict(text) {
  return String(text ?? "")
    .normalize("NFKC") // chữ/khoảng trắng toàn độ rộng -> thường
    .toLowerCase()
    .normalize("NFC") // gộp dấu dựng sẵn và dấu tổ hợp về một dạng
    .replace(NOT_WORD, " ")
    .trim();
}

/** Chữ thường, BỎ dấu (đ -> d), gộp khoảng trắng. "Phở Bò" -> "pho bo". */
export function normalizeText(text) {
  return normalizeStrict(text)
    .normalize("NFD")
    .replace(MARKS, "")
    .replace(/đ/g, "d")
    .normalize("NFC");
}

export const hasHan = (s) => HAN.test(s);
/** Câu tìm kiếm có dấu tiếng Việt không? */
export const hasVietMarks = (s) => normalizeStrict(s) !== normalizeText(s);

/** Tách câu tìm thành các từ; chữ Hán liền nhau được giữ thành một cụm. */
export function tokenize(normalized) {
  const out = [];
  for (const part of normalized.split(" ")) {
    if (!part) continue;
    for (const piece of part.split(HAN_RUN)) if (piece) out.push(piece);
  }
  return out;
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const reCache = new Map();
function wordRegex(token) {
  let re = reCache.get(token);
  if (!re) {
    // khớp từ đầu một từ; từ ngắn (≤ 3 ký tự) phải khớp trọn từ để "bo" không khớp "bot"
    const tail = [...token].length <= 3 ? "(?![\\p{L}\\p{N}])" : "";
    re = new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRe(token)}${tail}`, "u");
    reCache.set(token, re);
  }
  return re;
}

function isSubsequence(needle, hay) {
  let i = 0;
  for (const ch of hay)
    if (ch === needle[i] && ++i === needle.length) return true;
  return false;
}

/**
 * Mức khớp của một từ trong một đoạn chữ đã chuẩn hoá:
 * 1 = khớp đủ, 0.8 = chữ Hán đúng thứ tự nhưng cách nhau (越南河粉 ~ 越南鸡肉河粉),
 * 0 < x < 0.5 = gần đúng (một phần chữ Hán), 0 = không khớp.
 */
export function tokenMatch(token, text) {
  if (!text) return 0;
  if (hasHan(token)) {
    if (text.includes(token)) return 1;
    const chars = [...token];
    if (chars.length >= 2 && isSubsequence(chars, text)) return 0.8;
    if (chars.length >= 2) {
      const hit = chars.filter((c) => text.includes(c)).length / chars.length;
      if (hit >= 0.5) return hit * 0.45;
    }
    return 0;
  }
  return wordRegex(token).test(text) ? 1 : 0;
}

// ---------- Từ đồng nghĩa ----------
let synonymGroups = [];
/** Nạp danh sách nhóm từ đồng nghĩa (mảng các mảng). */
export function setSynonyms(groups) {
  synonymGroups = (groups || []).map((g) => ({
    strict: g.map(normalizeStrict).filter(Boolean),
    loose: g.map(normalizeText).filter(Boolean),
  }));
}

/**
 * Sinh các cách viết khác của câu tìm (thay từ đồng nghĩa). Luôn gồm câu gốc.
 * mode = "strict" (giữ dấu) hoặc "loose" (bỏ dấu); câu đưa vào phải đã chuẩn hoá đúng kiểu.
 */
export function expandQuery(text, mode = "loose") {
  const variants = new Set([text]);
  for (const g of synonymGroups) {
    const group = g[mode];
    for (const term of group) {
      const han = hasHan(term);
      const found = han
        ? text.includes(term)
        : ` ${text} `.includes(` ${term} `);
      if (!found) continue;
      for (const other of group) {
        if (other === term) continue;
        variants.add(
          han
            ? text.split(term).join(other)
            : ` ${text} `.replace(` ${term} `, ` ${other} `).trim(),
        );
      }
    }
    if (variants.size > 12) break;
  }
  return [...variants];
}
