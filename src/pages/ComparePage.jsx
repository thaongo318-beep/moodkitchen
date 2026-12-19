import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import {
  ArrowLeftRight as ArrowLeftRightIcon,
  X as XIcon,
} from "lucide-react";
import { COST, DIFFICULTY, INGREDIENTS_BY_ID, RECIPES_BY_ID } from "../data/index.js";
import { CompareColumn } from "../components/CompareColumn.jsx";
import { RecipePicker } from "../components/RecipePicker.jsx";
import { useCompare } from "../context/CompareContext.jsx";
import { useLang } from "../i18n/LanguageContext.jsx";
import { compareTwoRecipes, totalMinutes } from "../lib/recipes.js";
import { countNonStaple } from "../lib/search.js";

export function ComparePage() {
  let {
      t: n,
      l: r,
      lang
    } = useLang(),
    a = useNavigate(),
    [o, s] = useSearchParams(),
    c = useCompare(),
    [l, u] = useState("a"),
    d = o.get("a") ?? "",
    f = o.get("b") ?? "",
    p = RECIPES_BY_ID[d] ? d : c.ids[0],
    m = RECIPES_BY_ID[f] && f !== p ? f : c.ids.find(e => e !== p),
    h = p ? RECIPES_BY_ID[p] : undefined,
    g = m ? RECIPES_BY_ID[m] : undefined,
    v = (e, t) => {
      let n = {
          a: e === "a" ? t : p == null ? "" : p,
          b: e === "b" ? t : m == null ? "" : m
        },
        r = new URLSearchParams();
      n.a && r.set("a", n.a), n.b && r.set("b", n.b), s(r, {
        replace: true
      }), c.clear(), n.a && c.toggle(n.a), n.b && c.toggle(n.b);
    },
    y = () => {
      return window.history.state?.idx > 0 ? a(-1) : a("/");
    },
    b = lang === "zh" ? "、" : ", ",
    x = e => e.length ? e.map(e => r(INGREDIENTS_BY_ID[e].name)).join(b) : n("cmp.none"),
    S = <div className="cmp-head"><h1><ArrowLeftRightIcon size={24} aria-hidden />{" "}{n("cmp.title")}</h1><button type="button" className="btn small ghost cmp-close" onClick={y}><XIcon size={16} aria-hidden />{" "}{n("cmp.close")}</button></div>;
  if (!h || !g) return <div className="compare">{S}<p className="lead">{n("cmp.needTwo")}</p>{h && <p>{n("cmp.picked", {
        name: r(h.name)
      })}</p>}<RecipePicker exclude={h == null ? undefined : h.id} onPick={e => v(h ? "b" : "a", e)} /></div>;
  let C = compareTwoRecipes(h, g),
    ee = (e, t, n, r, i) => <tr className={r ? "differs" : undefined}><th scope="row">{e}</th><td className={i === "a" ? "better" : undefined}>{t}</td><td className={i === "b" ? "better" : undefined}>{n}</td></tr>;
  return <div className="compare">{S}<p className="hint">{n("cmp.legend")}</p><div className="table-wrap"><table className="cmp-table"><thead><tr><th scope="col"><span className="visually-hidden">{n("cmp.criteria")}</span></th><th scope="col">{r(h.name)}</th><th scope="col">{r(g.name)}</th></tr></thead><tbody>{ee(n("cmp.activeTime"), n("common.minutes", {
            n: totalMinutes(h)
          }), n("common.minutes", {
            n: totalMinutes(g)
          }), C.diff.time, C.better.time)}{ee(n("cmp.count"), n("cmp.countN", {
            n: countNonStaple(h)
          }), n("cmp.countN", {
            n: countNonStaple(g)
          }), C.diff.count, C.better.count)}{ee(n("recipe.cost"), r(COST[h.cost]), r(COST[g.cost]), C.diff.cost, C.better.cost)}{ee(n("recipe.difficulty"), r(DIFFICULTY[h.difficulty]), r(DIFFICULTY[g.difficulty]), C.diff.difficulty, C.better.difficulty)}{ee(n("recipe.servings"), n("recipe.servingsUnit", {
            n: h.servings
          }), n("recipe.servingsUnit", {
            n: g.servings
          }), C.diff.servings, null)}</tbody></table></div><div className="panel cmp-ings"><p><strong>{n("cmp.shared")}</strong>{" "}{x(C.shared)}</p><p><strong>{n("cmp.onlyIn", {
            name: r(h.name)
          })}</strong>{" "}{x(C.onlyA)}</p><p><strong>{n("cmp.onlyIn", {
            name: r(g.name)
          })}</strong>{" "}{x(C.onlyB)}</p><p className="hint">{n("cmp.buyNote", {
          n: C.both.length
        })}</p></div><div className="cmp-switch" role="tablist" aria-label={n("cmp.title")}>{["a", "b"].map(e => <button key={e} type="button" role="tab" aria-selected={l === e} className={`chip${l === e ? " selected" : ""}`} onClick={() => u(e)}>{r((e === "a" ? h : g).name)}</button>)}</div><div className="cmp-cols" data-show={l}><CompareColumn key={h.id} recipe={h} side="a" other={g.id} onSwap={e => v("a", e)} /><CompareColumn key={g.id} recipe={g} side="b" other={h.id} onSwap={e => v("b", e)} /></div></div>;
}
