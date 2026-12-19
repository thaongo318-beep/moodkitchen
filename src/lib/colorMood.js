import {
  COLORS_BY_ID,
  COLOR_WISHES,
  MOODS,
  TIME_OPTIONS,
  WEATHER,
} from "../data/index.js";
import { totalMinutes } from "./recipes.js";

export function hasColorChoice(e) {
  return e.colors.length > 0 || !!(e.mood || e.wish || e.weather || e.time);
}
function colorMatchScore(e, t) {
  let r = e.colors ?? [],
    i = 0;
  for (let e of t) {
    let t = r.indexOf(e);
    t === 0 ? (i += 3) : t > 0 && (i += 2);
  }
  return i;
}
export function suggestByColor(e, t) {
  if (!hasColorChoice(t)) return [];
  let n = t.wish ? COLOR_WISHES.find((e) => e.id === t.wish).colors : [],
    r = [];
  for (let o of e) {
    let e = o.colors ?? [],
      s = t.colors.filter((t) => e.includes(t));
    if ((t.colors.length && !s.length) || (t.time && totalMinutes(o) > t.time))
      continue;
    let c = colorMatchScore(o, t.colors) * 4 + colorMatchScore(o, n) * 2;
    (t.mood && (c += (o.moods[t.mood] ?? 0) * 3),
      t.weather && o.weather.includes(t.weather) && (c += 4),
      r.push({
        recipe: o,
        score: c,
        matched: s,
      }));
  }
  return r.sort(
    (e, t) =>
      t.score - e.score || totalMinutes(e.recipe) - totalMinutes(t.recipe),
  );
}
export const COLOR_PAGE_SIZE = 24;
export function paramsToColorChoice(e) {
  let a = (e.get("color") ?? "").split(",").filter((e) => e in COLORS_BY_ID),
    o = MOODS.find((t) => t.id === e.get("mood"))?.id,
    s = COLOR_WISHES.find((t) => t.id === e.get("wish"))?.id,
    c = WEATHER.find((t) => t.id === e.get("weather"))?.id,
    l = Number(e.get("time"));
  return {
    colors: [...new Set(a)],
    mood: o,
    wish: s,
    weather: c,
    time: TIME_OPTIONS.includes(l) ? l : undefined,
  };
}
export function colorChoiceToParams(e) {
  let t = new URLSearchParams();
  return (
    e.colors.length && t.set("color", e.colors.join(",")),
    e.mood && t.set("mood", e.mood),
    e.wish && t.set("wish", e.wish),
    e.weather && t.set("weather", e.weather),
    e.time && t.set("time", String(e.time)),
    t
  );
}
