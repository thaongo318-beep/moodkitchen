import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import {
  ArrowRight as ArrowRightIcon,
  RotateCcw as RotateCcwIcon,
  Sparkles as SparklesIcon,
} from "lucide-react";
import { ALLERGENS, MOODS, RECIPES, SEASON_NAMES, TIME_OPTIONS, WEATHER } from "../data/index.js";
import { Chip } from "../components/Chip.jsx";
import { IngredientPicker } from "../components/IngredientPicker.jsx";
import { RecipeCard } from "../components/RecipeCard.jsx";
import { MOOD_ICONS, WEATHER_ICONS } from "../components/iconMaps.js";
import { useLang } from "../i18n/LanguageContext.jsx";
import { EMPTY_FRIDGE, homeChoiceToParams, paramsToHomeChoice, seasonOf } from "../lib/suggest.js";

const BAKING_RECIPES = RECIPES.filter(e => e.group === "baking");
const FEATURED_RECIPES = RECIPES.filter(e => e.tested && e.group !== "baking").slice(0, 6);
const FEATURED_BAKING = (() => {
  let e = new Set(),
    t = [];
  for (let n of BAKING_RECIPES) if (!e.has(n.cuisine) && (e.add(n.cuisine), t.push(n), t.length === 4)) break;
  return t;
})();
export function HomePage() {
  let {
      t: e,
      l
    } = useLang(),
    n = useNavigate(),
    [r] = useSearchParams(),
    [i, a] = useState(() => paramsToHomeChoice(r)),
    o = seasonOf(new Date()),
    s = e => a(t => ({
      ...t,
      ...e
    })),
    c = e => s({
      avoid: i.avoid.includes(e) ? i.avoid.filter(t => t !== e) : [...i.avoid, e]
    });
  return <div className="home"><section className="hero"><h1>{e("home.title")}</h1><p>{e("home.subtitle")}</p></section><form className="finder" onSubmit={e => {
      e.preventDefault(), n({
        pathname: "/goi-y",
        search: `?${homeChoiceToParams(i).toString()}`
      });
    }}><fieldset className="block" id="muc-1"><legend><span className="num">1</span>{e("home.mood")}<small>{e("common.optional")}</small></legend><div className="chips mood-grid">{MOODS.map(e => <Chip key={e.id} label={l(e.label)} icon={MOOD_ICONS[e.id]} selected={i.mood === e.id} onClick={() => s({
            mood: i.mood === e.id ? undefined : e.id
          })} />)}</div></fieldset><fieldset className="block" id="muc-2"><legend><span className="num">2</span>{e("home.weather")}<small>{e("common.optional")}</small></legend><div className="chips">{WEATHER.map(e => <Chip key={e.id} label={l(e.label)} icon={WEATHER_ICONS[e.id]} selected={i.weather === e.id} onClick={() => s({
            weather: i.weather === e.id ? undefined : e.id
          })} />)}</div><p className="hint">{e("home.seasonNow", {
            season: l(SEASON_NAMES[o])
          })}</p></fieldset><fieldset className="block" id="muc-3"><legend><span className="num">3</span>{e("home.time")}<small>{e("common.optional")}</small></legend><div className="chips">{TIME_OPTIONS.map(t => <Chip key={t} label={e("home.timeOption", {
            n: t
          })} selected={i.time === t} onClick={() => s({
            time: i.time === t ? undefined : t
          })} />)}</div><div className="chips easy-chip"><Chip label={e("home.easyOnly")} selected={!!i.easy} onClick={() => s({
            easy: !i.easy || undefined
          })} /></div></fieldset><fieldset className="block" id="muc-4"><legend><span className="num">4</span>{e("home.have")}<small>{e("common.optional")}</small></legend><IngredientPicker value={i.have} onChange={e => s({
          have: e
        })} /></fieldset><fieldset className="block sub-block"><legend>{e("home.avoid")}<small>{e("common.optional")}</small></legend><div className="chips">{Object.keys(ALLERGENS).map(e => <Chip key={e} label={l(ALLERGENS[e])} selected={i.avoid.includes(e)} onClick={() => c(e)} />)}</div><p className="hint">{e("home.avoidHint")}</p></fieldset><div className="actions"><button type="button" className="btn ghost" onClick={() => a(EMPTY_FRIDGE)}><RotateCcwIcon size={18} aria-hidden />{e("home.reset")}</button><button type="submit" className="btn primary"><SparklesIcon size={18} aria-hidden />{e("home.submit")}</button></div></form><section className="home-section featured" aria-labelledby="featured-title"><h2 id="featured-title">{e("home.featured")}</h2><p className="hint">{e("home.featuredHint")}</p><div className="card-grid">{FEATURED_RECIPES.map(e => <RecipeCard key={e.id} item={{
          recipe: e
        }} />)}</div><h3>{e("home.featuredBaking")}</h3><div className="card-grid">{FEATURED_BAKING.map(e => <RecipeCard key={e.id} item={{
          recipe: e
        }} />)}</div><p className="see-all"><Link to="/tim-kiem?group=baking" className="btn ghost">{e("home.allBaking", {
            n: BAKING_RECIPES.length
          })}{" "}<ArrowRightIcon size={18} aria-hidden /></Link></p></section></div>;
}
