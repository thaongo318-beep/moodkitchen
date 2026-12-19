import {
  ALLERGENS,
  INGREDIENTS_BY_ID,
  MOODS,
  TIME_OPTIONS,
  WEATHER,
} from "../data/index.js";
import {
  expandSimilarIngredients,
  mainIngredientIds,
  recipeAllergens,
  totalMinutes,
} from "./recipes.js";

const SCORE_WEIGHTS = {
  ingredients: 30,
  mood: 25,
  time: 20,
  weather: 15,
  base: 10,
};
export function suggestRecipes(e, t, n) {
  let r = e.filter((e) => recipeAllergens(e).some((e) => t.avoid.includes(e))),
    i = e
      .filter((e) => !r.includes(e) && (!t.easy || e.difficulty === "easy"))
      .map((e) => {
        let r = [],
          i = 0,
          a = 0,
          o = true,
          s = mainIngredientIds(e),
          c = expandSimilarIngredients(t.have),
          l = s.filter((e) => c.has(e)).length,
          u = s.filter((e) => !c.has(e));
        if (t.have.length) {
          a += SCORE_WEIGHTS.ingredients;
          let n = (e) => {
              return INGREDIENTS_BY_ID[e]?.category === "seasoning" ? 0.3 : 1;
            },
            u = s.reduce((e, t) => e + n(t), 0),
            d = s.filter((e) => c.has(e)).reduce((e, t) => e + n(t), 0),
            f = u ? d / u : 0,
            p = e.ingredients.filter((e) => c.has(e.id)).length,
            m = Math.min(1, p / t.have.length),
            h = s.length ? l / s.length : 0;
          ((i += SCORE_WEIGHTS.ingredients * (0.5 * f + 0.5 * m)),
            l > 0 &&
              r.push({
                kind: "ingredients",
                have: l,
                total: s.length,
              }),
            h < 1 && (o = false));
        }
        if (t.mood) {
          a += SCORE_WEIGHTS.mood;
          let n = e.moods[t.mood] ?? 0;
          ((i += (SCORE_WEIGHTS.mood * n) / 3),
            n >= 2 &&
              r.push({
                kind: "mood",
                mood: t.mood,
              }),
            n === 0 && (o = false));
        }
        let f = totalMinutes(e);
        return (
          t.time &&
            ((a += SCORE_WEIGHTS.time),
            f <= t.time
              ? ((i += SCORE_WEIGHTS.time),
                r.push({
                  kind: "time",
                  minutes: f,
                }))
              : (f <= t.time + 10 &&
                  ((i += SCORE_WEIGHTS.time / 2),
                  r.push({
                    kind: "timeOver",
                    minutes: f - t.time,
                  })),
                (o = false))),
          (a += SCORE_WEIGHTS.weather),
          t.weather
            ? (e.weather.includes(t.weather)
                ? ((i += SCORE_WEIGHTS.weather * 0.7),
                  r.push({
                    kind: "weather",
                    weather: t.weather,
                  }))
                : (o = false),
              e.seasons.includes(n) && (i += SCORE_WEIGHTS.weather * 0.3))
            : e.seasons.includes(n) &&
              ((i += SCORE_WEIGHTS.weather),
              e.seasons.length < 4 &&
                r.push({
                  kind: "season",
                  season: n,
                })),
          (a += SCORE_WEIGHTS.base),
          e.difficulty === "easy" &&
            ((i += 4),
            r.push({
              kind: "easy",
            })),
          e.cost === 1 &&
            ((i += 3),
            r.push({
              kind: "cheap",
            })),
          e.traits.includes("no_cook")
            ? ((i += 3),
              r.push({
                kind: "noCook",
              }))
            : e.traits.includes("one_pot") &&
              ((i += 3),
              r.push({
                kind: "onePot",
              })),
          {
            recipe: e,
            score: Math.round((i / a) * 100),
            reasons: r,
            missing: u,
            haveCount: l,
            mainCount: s.length,
            fullMatch: o,
          }
        );
      });
  return (
    i.sort(
      (e, t) =>
        t.score - e.score || totalMinutes(e.recipe) - totalMinutes(t.recipe),
    ),
    {
      results: spreadCuisines(i),
      excludedCount: r.length,
    }
  );
}
function spreadCuisines(e) {
  let t = [],
    n = [],
    r = new Map();
  for (let a of e) {
    let e = r.get(a.recipe.cuisine) ?? 0;
    t.length < 5 && e < 2
      ? (t.push(a), r.set(a.recipe.cuisine, e + 1))
      : n.push(a);
  }
  return [...t, ...n.sort((e, t) => t.score - e.score)];
}
export function seasonOf(e) {
  let t = e.getMonth() + 1;
  return t >= 2 && t <= 4
    ? "spring"
    : t >= 5 && t <= 7
      ? "summer"
      : t >= 8 && t <= 10
        ? "autumn"
        : "winter";
}
export const EMPTY_FRIDGE = {
  have: [],
  avoid: [],
};
const MOOD_IDS = new Set(MOODS.map((e) => e.id));
const WEATHER_IDS = new Set(WEATHER.map((e) => e.id));
const ALLERGEN_IDS = new Set(Object.keys(ALLERGENS));
export function homeChoiceToParams(e) {
  let t = new URLSearchParams();
  return (
    e.mood && t.set("mood", e.mood),
    e.time && t.set("time", String(e.time)),
    e.weather && t.set("weather", e.weather),
    e.easy && t.set("easy", "1"),
    e.have.length && t.set("have", e.have.join(",")),
    e.avoid.length && t.set("avoid", e.avoid.join(",")),
    t
  );
}
export function paramsToHomeChoice(e) {
  let r = e.get("mood"),
    i = e.get("weather"),
    a = Number(e.get("time"));
  return {
    mood: r && MOOD_IDS.has(r) ? r : undefined,
    weather: i && WEATHER_IDS.has(i) ? i : undefined,
    time: TIME_OPTIONS.includes(a) ? a : undefined,
    easy: e.get("easy") === "1" || undefined,
    have: (e.get("have") ?? "")
      .split(",")
      .filter((e) => e in INGREDIENTS_BY_ID),
    avoid: (e.get("avoid") ?? "").split(",").filter((e) => ALLERGEN_IDS.has(e)),
  };
}
