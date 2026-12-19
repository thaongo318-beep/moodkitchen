import { useMemo } from "react";
import { Link, useSearchParams } from "react-router";
import {
  SlidersHorizontal as SlidersHorizontalIcon,
} from "lucide-react";
import { ALLERGENS, INGREDIENTS_BY_ID, MOODS, RECIPES, WEATHER } from "../data/index.js";
import { RecipeCard } from "../components/RecipeCard.jsx";
import { useLang } from "../i18n/LanguageContext.jsx";
import { homeChoiceToParams, paramsToHomeChoice, seasonOf, suggestRecipes } from "../lib/suggest.js";

export function SuggestPage() {
  let {
      t: e,
      l
    } = useLang(),
    [n] = useSearchParams(),
    r = useMemo(() => paramsToHomeChoice(n), [n]),
    {
      results,
      excludedCount
    } = useMemo(() => suggestRecipes(RECIPES, r, seasonOf(new Date())), [r]),
    o = [];
  r.mood && o.push(l(MOODS.find(e => e.id === r.mood).label)), r.time && o.push(e("home.timeOption", {
    n: r.time
  })), r.easy && o.push(e("home.easyOnly")), r.weather && o.push(l(WEATHER.find(e => e.id === r.weather).label)), r.have.forEach(e => o.push(l(INGREDIENTS_BY_ID[e].name))), r.avoid.forEach(e => o.push(`− ${l(ALLERGENS[e])}`));
  let s = results.some(e => e.fullMatch);
  return <div className="results"><div className="results-head"><div><h1>{e("results.title")}</h1><p className="muted">{e("results.count", {
            n: results.length
          })}</p></div><Link className="btn ghost" to={{
        pathname: "/",
        search: `?${homeChoiceToParams(r).toString()}`
      }}><SlidersHorizontalIcon size={18} aria-hidden />{e("results.change")}</Link></div>{o.length > 0 && <ul className="criteria" aria-label={e("results.criteria")}>{o.map(e => <li key={e}>{e}</li>)}</ul>}{excludedCount > 0 && <p className="notice">{e("results.excluded", {
        n: excludedCount
      })}</p>}{results.length > 0 && !s && o.length > 0 && <p className="notice">{e("results.relaxed")}</p>}{results.length === 0 ? <p className="empty-state">{e("results.empty")}</p> : <div className="card-grid">{results.map(e => <RecipeCard key={e.recipe.id} item={e} showHave={r.have.length > 0} />)}</div>}</div>;
}
