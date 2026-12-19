import { useState } from "react";
import { Link, useParams } from "react-router";
import {
  ChefHat as ChefHatIcon,
  Clock as ClockIcon,
  ExternalLink as ExternalLinkIcon,
  Minus as MinusIcon,
  Plus as PlusIcon,
  Timer as TimerIcon,
} from "lucide-react";
import { ALLERGENS, COST, CUISINES, DIFFICULTY, INGREDIENTS_BY_ID, RECIPES_BY_ID, TOOLS } from "../data/index.js";
import { CompareButton } from "../components/CompareButton.jsx";
import { NotebookPanel } from "../components/NotebookPanel.jsx";
import { SaveButton } from "../components/SaveButton.jsx";
import { VerifiedBadge } from "../components/VerifiedBadge.jsx";
import { DISH_TYPE_ICONS } from "../components/iconMaps.js";
import { useLang } from "../i18n/LanguageContext.jsx";
import { secondsToMinutesText } from "../lib/cookMode.js";
import { formatIngredientAmount, photoUrl, recipeAllergens } from "../lib/recipes.js";

export function RecipePage() {
  let {
      id: t = ""
    } = useParams(),
    n = RECIPES_BY_ID[t],
    {
      t: r,
      l,
      lang
    } = useLang(),
    [o, s] = useState((n == null ? undefined : n.servings) ?? 1);
  if (!n) return <div className="empty-state"><p>{r("recipe.notFound")}</p><Link to="/" className="btn primary">{r("notFound.home")}</Link></div>;
  let c = o / n.servings,
    Icon = DISH_TYPE_ICONS[n.dishType],
    u = recipeAllergens(n),
    d = lang === "zh" ? "、" : ", ",
    f = n.prepMin + n.cookMin;
  return <article className="detail"><header className={`detail-head${n.photo ? " with-photo" : ""}`}>{n.photo ? <figure className="detail-photo"><img src={photoUrl(n.photo)} alt={l(n.name)} width={480} height={360} /><figcaption>{n.photo.ai ? <span className="ai-label">{r("recipe.aiPhoto")}</span> : n.photo.url ? <a href={n.photo.url} target="_blank" rel="noopener noreferrer">{r("recipe.photoCredit")}{lang === "zh" ? "" : " "}<cite>{n.photo.author}</cite>{" · "}{n.photo.license}</a> : r("recipe.ownPhoto")}</figcaption></figure> : <div className={`detail-art cuisine-${n.cuisine}`} aria-hidden><Icon size={72} strokeWidth={1.25} /></div>}<div><VerifiedBadge recipe={n} /><h1>{l(n.name)}</h1>{(n.intlName || lang === "zh" && n.cuisine === "vn") && <p className="intl-name">{lang === "zh" && n.cuisine === "vn" && <span lang="vi">{n.name.vi}</span>}{lang === "zh" && n.cuisine === "vn" && n.intlName && " · "}{n.intlName && <span lang="en">{n.intlName}</span>}</p>}<p className="lead">{l(n.description)}</p><div className="row detail-actions"><Link to={`/mon/${n.id}/nau?phan=${o}`} className="btn primary"><ChefHatIcon size={18} aria-hidden />{" "}{r("cook.start")}</Link><SaveButton recipe={n} /><CompareButton recipe={n} /></div></div></header><dl className="facts"><div><dt>{r("recipe.cuisine")}</dt><dd>{l(CUISINES[n.cuisine])}</dd></div><div><dt>{r("recipe.prep")}</dt><dd>{r("common.minutes", {
            n: n.prepMin
          })}</dd></div><div><dt>{r("recipe.cook")}</dt><dd>{r("common.minutes", {
            n: n.cookMin
          })}</dd></div><div><dt>{r("recipe.total")}</dt><dd><ClockIcon size={14} aria-hidden />{" "}{r("common.minutes", {
            n: f
          })}</dd></div><div><dt>{r("recipe.difficulty")}</dt><dd>{l(DIFFICULTY[n.difficulty])}</dd></div><div><dt>{r("recipe.cost")}</dt><dd>{l(COST[n.cost])}</dd></div></dl><p className={`verify-note ${n.verification}`}>{n.verification === "checked" ? r("recipe.checkedNote") : r("recipe.uncheckedNote")}{lang === "zh" ? "" : " "}{n.tested ? r("recipe.testedNote") : r("recipe.untestedNote")}</p><NotebookPanel key={n.id} recipe={n} /><div className="detail-cols"><section className="panel"><div className="panel-head"><h2>{r("recipe.ingredients")}</h2><div className="stepper" role="group" aria-label={r("recipe.servings")}><button type="button" aria-label={r("recipe.minus")} disabled={o <= 1} onClick={() => s(e => e - 1)}><MinusIcon size={16} aria-hidden /></button><span aria-live="polite">{r("recipe.servingsUnit", {
                n: o
              })}</span><button type="button" aria-label={r("recipe.plus")} disabled={o >= 12} onClick={() => s(e => e + 1)}><PlusIcon size={16} aria-hidden /></button></div></div><ul className="ingredients">{n.ingredients.map(e => {
            let t = INGREDIENTS_BY_ID[e.id];
            return <li key={e.id}><span className="amount">{formatIngredientAmount(e, c, lang, r)}</span><span>{l(t.name)}{e.note && <span className="note">{" ("}{l(e.note)})</span>}{e.optional && <span className="note">{" · "}{r("recipe.optional")}</span>}{e.scale === "taste" && c !== 1 && <span className="note">{" · "}{r("recipe.tasteAdjust")}</span>}</span></li>;
          })}</ul>{c !== 1 && <p className="hint">{r("recipe.scaleNote")}</p>}<h3>{r("recipe.tools")}</h3><p>{n.tools.map(e => l(TOOLS[e])).join(d)}</p><h3>{r("recipe.allergens")}</h3><p>{u.length ? r("recipe.allergenNote", {
            list: u.map(e => l(ALLERGENS[e])).join(d)
          }) : r("recipe.noAllergens")}</p></section><section className="panel"><h2>{r("recipe.steps")}</h2><ol className="steps">{n.steps.map((e, t) => <li key={t}><span className="step-num" aria-hidden>{t + 1}</span><div><p>{l(e.text)}</p>{e.timerSec && <p className="step-time"><TimerIcon size={14} aria-hidden />{" "}{secondsToMinutesText(e.timerSec, r)}</p>}</div></li>)}</ol>{n.tips.length > 0 && <><h3>{r("recipe.tips")}</h3><ul className="bullets">{n.tips.map((e, t) => <li key={t}>{l(e)}</li>)}</ul></>}{n.mistakes.length > 0 && <><h3>{r("recipe.mistakes")}</h3><ul className="bullets">{n.mistakes.map((e, t) => <li key={t}>{l(e)}</li>)}</ul></>}{n.substitutions.length > 0 && <><h3>{r("recipe.substitutes")}</h3><ul className="bullets">{n.substitutions.map(e => <li key={e.id}><strong>{l(INGREDIENTS_BY_ID[e.id].name)}:</strong>{" "}{l(e.with)}</li>)}</ul></>}<h3>{r("recipe.storage")}</h3><p>{l(n.storage)}</p><h3>{r("recipe.source")}</h3>{n.source ? <p><a href={n.source.url} target="_blank" rel="noopener noreferrer"><cite>{n.source.title}</cite>{" · "}<cite>{n.source.publisher}</cite>{" "}<ExternalLinkIcon size={14} aria-hidden /></a></p> : <p className="muted">{r("recipe.noSource")}</p>}</section></div></article>;
}
