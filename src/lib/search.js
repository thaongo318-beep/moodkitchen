import {
  ALLERGENS,
  CUISINES,
  DICTIONARIES,
  DIFFICULTY,
  DISH_TYPES,
  INGREDIENTS_BY_ID,
  TIME_OPTIONS,
} from "../data/index.js";
import synonyms from "../data/search-synonyms.json";
import { recipeAllergens, totalMinutes } from "./recipes.js";
import {
  expandQuery,
  hasHan,
  hasVietMarks,
  normalizeStrict,
  normalizeText,
  setSynonyms,
  tokenize,
  tokenMatch,
} from "./textSearch.js";

export { normalizeText };
setSynonyms(synonyms.groups);

export const TRAIT_FILTERS = [
  "one_pot",
  "no_cook",
  "beginner",
  "solo",
  "student",
  "fridge_only",
  "air_fryer",
];
export const TOOL_FILTERS = [
  "oven",
  "microwave",
  "rice_cooker",
  "wok",
  "mortar",
  "grater",
  "phin",
];
const SORT_OPTIONS = ["quick", "few", "name"];
export const EMPTY_FILTERS = {
  q: "",
  cuisines: [],
  types: [],
  traits: [],
  noTools: [],
  avoid: [],
  checkedOnly: false,
  fewOnly: false,
  sort: "quick",
};
function readListParam(e, t, n) {
  return (e.get(t) ?? "").split(",").filter((e) => n.includes(e));
}
export function paramsToFilters(e) {
  let i = Number(e.get("time")),
    a = Number(e.get("cost")),
    o = e.get("diff") ?? "",
    s = e.get("sort") ?? "";
  return {
    q: (e.get("q") ?? "").slice(0, 60),
    cuisines: readListParam(e, "cuisine", Object.keys(CUISINES)),
    types: readListParam(e, "type", Object.keys(DISH_TYPES)),
    maxTime: TIME_OPTIONS.includes(i) ? i : undefined,
    difficulty: o in DIFFICULTY ? o : undefined,
    maxCost: a === 1 || a === 2 ? a : undefined,
    traits: readListParam(e, "trait", TRAIT_FILTERS),
    noTools: readListParam(e, "notool", TOOL_FILTERS),
    avoid: readListParam(e, "avoid", Object.keys(ALLERGENS)),
    checkedOnly: e.get("checked") === "1",
    group: e.get("group") === "baking" ? "baking" : undefined,
    fewOnly: e.get("few") === "1",
    sort: SORT_OPTIONS.includes(s) ? s : "quick",
  };
}
export function filtersToParams(e) {
  let t = new URLSearchParams();
  return (
    e.q.trim() && t.set("q", e.q.trim()),
    e.cuisines.length && t.set("cuisine", e.cuisines.join(",")),
    e.types.length && t.set("type", e.types.join(",")),
    e.maxTime && t.set("time", String(e.maxTime)),
    e.difficulty && t.set("diff", e.difficulty),
    e.maxCost && t.set("cost", String(e.maxCost)),
    e.traits.length && t.set("trait", e.traits.join(",")),
    e.noTools.length && t.set("notool", e.noTools.join(",")),
    e.avoid.length && t.set("avoid", e.avoid.join(",")),
    e.checkedOnly && t.set("checked", "1"),
    e.group && t.set("group", e.group),
    e.fewOnly && t.set("few", "1"),
    e.sort !== "quick" && t.set("sort", e.sort),
    t
  );
}
export function countActiveFilters(e) {
  return (
    e.cuisines.length +
    e.types.length +
    e.traits.length +
    e.noTools.length +
    e.avoid.length +
    +!!e.maxTime +
    +!!e.difficulty +
    +!!e.maxCost +
    +!!e.checkedOnly +
    +!!e.group +
    +!!e.fewOnly
  );
}
export function countNonStaple(e) {
  return e.ingredients.filter((e) => {
    return !INGREDIENTS_BY_ID[e.id]?.staple;
  }).length;
}
// ---------------------------------------------------------------------
// Chỉ mục tìm kiếm: mỗi món được tìm theo tên (Việt, Trung, quốc tế, tên
// khác), nguyên liệu, quốc gia, loại món, nhóm món và từ khoá. Không phụ
// thuộc ngôn ngữ giao diện: gõ tiếng Việt hay tiếng Trung đều tìm được.
// ---------------------------------------------------------------------
const NAME = 3; // khớp ở tên món
const INGREDIENT = 2; // khớp ở nguyên liệu
const META = 1; // khớp ở quốc gia, loại món, nhóm, từ khoá

const indexCache = new WeakMap();
function field(weight, ...texts) {
  const raw = texts.filter(Boolean).join(" | ");
  return { weight, strict: normalizeStrict(raw), loose: normalizeText(raw) };
}
function buildIndex(recipe) {
  let idx = indexCache.get(recipe);
  if (idx) return idx;
  const names = [
    recipe.name.vi,
    recipe.name.zh,
    recipe.intlName,
    recipe.name.vi.replace(/\s*\(.*?\)\s*/g, " "), // "Phở gà (Hà Nội)" -> "Phở gà"
    ...(recipe.aliases ?? []),
  ];
  const ingredientTexts = [];
  for (const item of recipe.ingredients) {
    const ing = INGREDIENTS_BY_ID[item.id];
    if (ing && !ing.staple)
      ingredientTexts.push(ing.name.vi, ing.name.zh, ...(ing.aliases ?? []));
  }
  const group = recipe.group
    ? [
        DICTIONARIES.vi[`group.${recipe.group}`],
        DICTIONARIES.zh[`group.${recipe.group}`],
      ]
    : [];
  idx = {
    exactNames: names.filter(Boolean).map((n) => normalizeText(n)),
    fields: [
      field(NAME, ...names, recipe.id.replace(/-/g, " ")),
      field(INGREDIENT, ...ingredientTexts),
      field(
        META,
        CUISINES[recipe.cuisine]?.vi,
        CUISINES[recipe.cuisine]?.zh,
        DISH_TYPES[recipe.dishType]?.vi,
        DISH_TYPES[recipe.dishType]?.zh,
        ...group,
        ...(recipe.keywords ?? []),
      ),
    ],
  };
  indexCache.set(recipe, idx);
  return idx;
}

// Bậc kết quả: số càng lớn càng được xếp trước
const TIER_EXACT_NAME = 6; // gõ đúng tên món
const TIER_NAME_PHRASE = 5; // tên món chứa nguyên cụm từ
const TIER_ALL_IN_NAME = 4; // mọi từ đều có trong tên món
const TIER_ALL = 3; // mọi từ đều tìm thấy (tên, nguyên liệu, danh mục...)
const TIER_APPROX = 1; // gần đúng: chỉ khớp một phần

function scoreVariant(idx, phrase, tokens, strict) {
  // strict = người dùng gõ có dấu: chỉ tính là "tìm thấy" khi khớp đúng dấu
  const key = strict ? "strict" : "loose";
  let total = 0;
  let allFound = true;
  let allInName = true;
  let anyFound = false;
  let hanPartial = false;
  let partial = 0;
  tokens.forEach((tok, i) => {
    // từ đứng trước thường là tên chính của món ("phở" trong "phở bò") -> nặng hơn một chút
    const order = 1 + 0.2 * (tokens.length - 1 - i);
    let best = 0;
    let bestWeight = 0;
    for (const f of idx.fields) {
      let m = tokenMatch(tok, f[key]);
      // gõ có dấu nhưng chỉ khớp khi bỏ dấu (phở ~ phô): coi là gần đúng
      if (!m && strict) m = tokenMatch(normalizeText(tok), f.loose) * 0.4;
      if (m * f.weight > best * bestWeight) {
        best = m;
        bestWeight = f.weight;
      }
    }
    if (best >= 0.8) anyFound = true;
    else {
      allFound = false;
      if (best > 0 && hasHan(tok)) hanPartial = true;
    }
    if (best < 0.8 || bestWeight !== NAME) allInName = false;
    partial += best;
    total += best * bestWeight * order;
  });
  const loosePhrase = normalizeText(phrase);
  let tier = 0;
  if (idx.exactNames.includes(loosePhrase) && allFound) tier = TIER_EXACT_NAME;
  else if (tokenMatch(phrase, idx.fields[0][key]) === 1)
    tier = TIER_NAME_PHRASE;
  else if (allFound && allInName) tier = TIER_ALL_IN_NAME;
  else if (allFound) tier = TIER_ALL;
  else if (
    (anyFound && partial / tokens.length >= 0.5) ||
    (!anyFound && hanPartial)
  )
    tier = TIER_APPROX;
  return { tier, points: total };
}

/** Chấm điểm một món với câu tìm. Trả về null nếu không liên quan. */
export function scoreRecipe(recipe, query) {
  const loose = normalizeText(query);
  if (!loose) return { tier: TIER_ALL, points: 0, exact: true };
  const idx = buildIndex(recipe);
  const strict = hasVietMarks(query);
  const base = strict ? normalizeStrict(query) : loose;
  let best = { tier: 0, points: 0 };
  for (const variant of expandQuery(base, strict ? "strict" : "loose")) {
    const s = scoreVariant(idx, variant, tokenize(variant), strict);
    if (s.tier > best.tier || (s.tier === best.tier && s.points > best.points))
      best = s;
  }
  if (!best.tier) return null;
  return { ...best, exact: best.tier >= TIER_ALL };
}

function passesFilters(e, t) {
  return (
    (!t.cuisines.length || t.cuisines.includes(e.cuisine)) &&
    (!t.types.length || t.types.includes(e.dishType)) &&
    (!t.maxTime || totalMinutes(e) <= t.maxTime) &&
    (!t.difficulty || e.difficulty === t.difficulty) &&
    (!t.maxCost || e.cost <= t.maxCost) &&
    t.traits.every((tr) => e.traits.includes(tr)) &&
    !t.noTools.some((tool) => e.tools.includes(tool)) &&
    !recipeAllergens(e).some((a) => t.avoid.includes(a)) &&
    (!t.checkedOnly || e.verification === "checked") &&
    (!t.group || e.group === t.group) &&
    (!t.fewOnly || countNonStaple(e) <= 6)
  );
}

/**
 * Tìm món: trả về { exact, approximate }.
 * - exact: mọi từ gõ vào đều tìm thấy; xếp theo độ khớp rồi theo cách sắp xếp đã chọn.
 * - approximate: món chỉ khớp một phần (hiện sau, dưới tiêu đề “Kết quả gần đúng”).
 * nameOf(recipe) trả về tên theo ngôn ngữ giao diện (để sắp xếp theo tên).
 */
export function searchRecipesGrouped(recipes, filters, nameOf, locale) {
  const byName = (a, b) => nameOf(a).localeCompare(nameOf(b), locale);
  const sorters = {
    quick: (a, b) => totalMinutes(a) - totalMinutes(b) || byName(a, b),
    few: (a, b) => a.ingredients.length - b.ingredients.length || byName(a, b),
    name: byName,
  };
  const sortBy = sorters[filters.sort] ?? sorters.quick;
  const q = filters.q ?? "";
  const scored = [];
  for (const r of recipes) {
    if (!passesFilters(r, filters)) continue;
    const s = scoreRecipe(r, q);
    if (s) scored.push({ r, s });
  }
  const hasQuery = normalizeText(q) !== "";
  scored.sort((a, b) => {
    if (hasQuery) {
      if (b.s.tier !== a.s.tier) return b.s.tier - a.s.tier;
      // trong cùng một bậc: món khớp đúng dấu / khớp ở tên trước
      const pa = Math.round(a.s.points * 10);
      const pb = Math.round(b.s.points * 10);
      if (a.s.tier <= TIER_ALL && pb !== pa) return pb - pa;
    }
    return sortBy(a.r, b.r);
  });
  return {
    exact: scored.filter((x) => x.s.exact).map((x) => x.r),
    approximate: scored.filter((x) => !x.s.exact).map((x) => x.r),
  };
}

/** Như searchRecipesGrouped nhưng gộp thành một danh sách (kết quả đúng trước). */
export function searchRecipes(recipes, filters, nameOf, locale) {
  const { exact, approximate } = searchRecipesGrouped(
    recipes,
    filters,
    nameOf,
    locale,
  );
  return [...exact, ...approximate];
}

/** Nguyên liệu có khớp với chữ đang gõ không (dùng ở ô “Trong tủ lạnh có gì?”). */
export function ingredientMatchScore(ing, query) {
  const loose = normalizeText(query);
  if (!loose) return 0;
  const text = normalizeText(
    [ing.name.vi, ing.name.zh, ...(ing.aliases ?? [])].join(" | "),
  );
  let best = 0;
  for (const variant of expandQuery(loose)) {
    const toks = tokenize(variant);
    // cho phép gõ dở: từ cuối khớp phần đầu của một từ ("ca ch" -> "cà chua")
    const ok = toks.every((tok, i) =>
      i === toks.length - 1
        ? new RegExp(
            `(^|[^\\p{L}\\p{N}])${tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`,
            "u",
          ).test(text) || tokenMatch(tok, text) >= 0.8
        : tokenMatch(tok, text) >= 0.8,
    );
    if (ok)
      best = Math.max(
        best,
        normalizeText(ing.name.vi) === variant ||
          normalizeText(ing.name.zh) === variant
          ? 2
          : 1,
      );
  }
  return best;
}
