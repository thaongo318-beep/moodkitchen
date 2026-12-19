import { INGREDIENTS_BY_ID, SIMILAR_INGREDIENTS } from "../data/index.js";
import { countNonStaple } from "./search.js";

export function expandSimilarIngredients(e) {
  let t = new Set(e);
  for (let e of SIMILAR_INGREDIENTS)
    e.some((e) => t.has(e)) && e.forEach((e) => t.add(e));
  return t;
}
export function recipeAllergens(e) {
  let t = new Set();
  for (let i of e.ingredients) {
    if (!i.optional)
      for (let e of INGREDIENTS_BY_ID[i.id]?.allergens ?? []) t.add(e);
  }
  return [...t];
}
export function mainIngredientIds(e) {
  return e.ingredients
    .filter((e) => {
      return !e.optional && !INGREDIENTS_BY_ID[e.id]?.staple;
    })
    .map((e) => e.id);
}
export function totalMinutes(e) {
  return e.prepMin + e.cookMin;
}
const DIFFICULTY_RANK = {
  easy: 1,
  medium: 2,
  hard: 3,
};
const nonStapleIngredientIds = (e) =>
  e.ingredients
    .map((e) => e.id)
    .filter((e) => {
      return !INGREDIENTS_BY_ID[e]?.staple;
    });
const smallerSide = (e, t) => (e < t ? "a" : t < e ? "b" : null);
export function compareTwoRecipes(e, t) {
  let n = nonStapleIngredientIds(e),
    r = nonStapleIngredientIds(t),
    i = n.filter((e) => r.includes(e)),
    a = n.filter((e) => !r.includes(e)),
    o = r.filter((e) => !n.includes(e)),
    [s, c] = [totalMinutes(e), totalMinutes(t)],
    [l, u] = [countNonStaple(e), countNonStaple(t)],
    [d, f] = [DIFFICULTY_RANK[e.difficulty], DIFFICULTY_RANK[t.difficulty]];
  return {
    shared: i,
    onlyA: a,
    onlyB: o,
    both: [...i, ...a, ...o],
    diff: {
      time: s !== c,
      count: l !== u,
      cost: e.cost !== t.cost,
      difficulty: d !== f,
      servings: e.servings !== t.servings,
    },
    better: {
      time: smallerSide(s, c),
      count: smallerSide(l, u),
      cost: smallerSide(e.cost, t.cost),
      difficulty: smallerSide(d, f),
    },
  };
}
const FRACTIONS = [
  [0.25, "¼"],
  [0.33, "⅓"],
  [0.5, "½"],
  [0.67, "⅔"],
  [0.75, "¾"],
];
function formatQuantity(e, t) {
  let n = Math.floor(e),
    r = e - n;
  if (r > 0.05) {
    let e = FRACTIONS.find(([e]) => Math.abs(e - r) < 0.06);
    if (e) return n ? `${n}${e[1]}` : e[1];
  }
  let i = e >= 10 ? Math.round(e) : Math.round(e * 10) / 10;
  return t === "vi" ? String(i).replace(".", ",") : String(i);
}
export function formatIngredientAmount(e, t, n, r) {
  let a = INGREDIENTS_BY_ID[e.id];
  if (e.unit === "to_taste") return r("unit.toTaste");
  if (e.unit === "pinch") return r("unit.pinch");
  if (e.amount == null) return "";
  let o = formatQuantity(
      (e.scale ?? "linear") === "fixed" ? e.amount : e.amount * t,
      n,
    ),
    s = n === "zh" ? "" : " ";
  switch (e.unit) {
    case "g":
      return `${o}${s}${r("unit.g")}`;
    case "ml":
      return `${o}${s}${r("unit.ml")}`;
    case "tbsp":
      return `${o}${s}${r("unit.tbsp")}`;
    case "tsp":
      return `${o}${s}${r("unit.tsp")}`;
    case "piece":
      var l;
      return `${o}${s}${(a == null || (l = a.count) == null ? undefined : l[n]) ?? ""}`.trim();
  }
}
export function recipeToPlainText(e, t, n) {
  let r = e.ingredients.map((e) => {
    let r = formatIngredientAmount(e, 1, t, n),
      i = INGREDIENTS_BY_ID[e.id].name[t],
      a = e.note ? (t === "zh" ? `（${e.note.zh}）` : ` (${e.note.vi})`) : "";
    return t === "zh"
      ? `${i}${r ? " " + r : ""}${a}`
      : `${r ? r + " " : ""}${i}${a}`;
  });
  return {
    title: e.name[t],
    ingredients: r.join("\n"),
    steps: e.steps.map((e) => e.text[t]).join("\n"),
    lang: t,
  };
}
export function photoUrl(e) {
  return `./photos/${e.file}`;
}
