import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import {
  Bell as BellIcon,
  Check as CheckIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Pause as PauseIcon,
  Play as PlayIcon,
  RotateCcw as RotateCcwIcon,
  Timer as TimerIcon,
  X as XIcon,
} from "lucide-react";
import { INGREDIENTS_BY_ID, RECIPES_BY_ID } from "../data/index.js";
import { WakeLockToggle } from "../components/WakeLockToggle.jsx";
import { useNotebook } from "../context/NotebookContext.jsx";
import { useLang } from "../i18n/LanguageContext.jsx";
import { EMPTY_COOK_STATE, cookStorageKey, formatClock, loadCookState, newTimer, pauseTimer, playBeep, resetTimer, secondsLeft, startTimer, tickTimers, toggleIndex } from "../lib/cookMode.js";
import { splitLines } from "../lib/notebook.js";
import { formatIngredientAmount } from "../lib/recipes.js";

export function CookPage() {
  let {
      id: n = ""
    } = useParams(),
    r = RECIPES_BY_ID[n],
    [i] = useSearchParams(),
    {
      t: a,
      l: o,
      lang
    } = useLang(),
    c = useNotebook(),
    l = r ? c.notebook.copies[r.id] : undefined,
    u = r ? Math.max(r.steps.length, l ? splitLines(l.steps).length : 0) : 0,
    [d, f] = useState(() => r ? loadCookState(r.id, u) : EMPTY_COOK_STATE),
    p = useRef(d);
  useEffect(() => {
    p.current = d;
  }, [d]);
  let [m, h] = useState(() => Date.now()),
    [g, v] = useState([]),
    y = useRef(null),
    b = d.version === "mine" && !!l,
    x = r ? b ? splitLines(l.steps).map(e => ({
      text: e
    })) : r.steps.map(e => ({
      text: o(e.text),
      timerSec: e.timerSec
    })) : [],
    S = Number(i.get("phan")),
    C = r && Number.isInteger(S) && S >= 1 && S <= 12 ? S : (r == null ? undefined : r.servings) ?? 1,
    ee = r ? C / r.servings : 1,
    w = r ? b ? splitLines(l.ingredients) : r.ingredients.map(e => {
      let t = formatIngredientAmount(e, ee, lang, a),
        n = o(INGREDIENTS_BY_ID[e.id].name);
      return t ? lang === "zh" ? `${n} ${t}` : `${t} ${n}` : n;
    }) : [],
    T = Math.min(d.current, Math.max(0, x.length - 1)),
    E = x[T];
  useEffect(() => {
    if (r) try {
      sessionStorage.setItem(cookStorageKey(r.id), JSON.stringify(d));
    } catch {}
  }, [r, d]);
  let te = d.timers.some(e => e.endAt !== null);
  useEffect(() => {
    if (!te) return;
    let e = () => {
      let e = Date.now();
      h(e);
      let {
        timers,
        finished
      } = tickTimers(p.current.timers, e);
      if (finished.length) {
        p.current = {
          ...p.current,
          timers: timers
        }, f(p.current), playBeep(y.current);
        try {
          var r, i;
          (r = (i = navigator).vibrate) == null || r.call(i, [300, 150, 300]);
        } catch {}
        v(e => [...e, ...finished.map(e => e.step).filter(t => !e.includes(t))]);
      }
    };
    e();
    let t = window.setInterval(e, 250);
    return () => window.clearInterval(t);
  }, [te]);
  let ne = x.length,
    re = e => f(t => ({
      ...t,
      current: Math.min(Math.max(0, t.current + e), ne - 1)
    }));
  if (useEffect(() => {
    let e = e => {
      let n = e.target?.tagName;
      if (n === "INPUT" || n === "TEXTAREA" || n === "SELECT") return;
      let r = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      r && f(e => ({
        ...e,
        current: Math.min(Math.max(0, e.current + r), ne - 1)
      }));
    };
    return window.addEventListener("keydown", e), () => window.removeEventListener("keydown", e);
  }, [ne]), !r) return <div className="empty-state"><p>{a("recipe.notFound")}</p><Link to="/" className="btn primary">{a("notFound.home")}</Link></div>;
  let ie = () => {
      if (!y.current) try {
        let t = window.AudioContext ?? window.webkitAudioContext;
        t && (y.current = new t());
      } catch {}
    },
    ae = e => d.timers.find(t => t.step === e),
    oe = (e, t) => f(n => {
      let a = t(n.timers.find(t => t.step === e) ?? newTimer(e, x[e].timerSec ?? 60));
      return {
        ...n,
        timers: [...n.timers.filter(t => t.step !== e), ...(a ? [a] : [])].sort((e, t) => e.step - t.step)
      };
    }),
    se = e => {
      ie(), v(t => t.filter(t => t !== e)), oe(e, e => startTimer(e, Date.now()));
    },
    ce = e => {
      v(t => t.filter(t => t !== e)), oe(e, () => null);
    },
    le = e => d.doneSteps.includes(e),
    ue = x.length > 0 && x.every((e, t) => le(t)),
    de = e => {
      e !== d.version && (v([]), f({
        ...EMPTY_COOK_STATE,
        version: e
      }));
    },
    D = E ? ae(T) : undefined,
    fe = D ? secondsLeft(D, m) : (E == null ? undefined : E.timerSec) ?? 0,
    pe = b ? l.lang === "zh" ? "zh-CN" : "vi" : undefined;
  return <div className="cook"><div className="cook-top"><Link to={`/mon/${r.id}`} className="btn ghost small"><XIcon size={16} aria-hidden />{" "}{a("cook.exit")}</Link><WakeLockToggle compact /></div><h1><span className="muted cook-kicker">{a("cook.title")}</span>{b ? <span lang={pe}>{l.title}</span> : o(r.name)}</h1>{l && <div className="chips" role="group" aria-label={a("cook.version")}><button type="button" className={`chip${b ? "" : " selected"}`} aria-pressed={!b} onClick={() => de("original")}>{a("cook.original")}</button><button type="button" className={`chip${b ? " selected" : ""}`} aria-pressed={b} onClick={() => de("mine")}>{a("cook.mine")}</button></div>}{g.length > 0 && <div className="cook-alerts" role="alert">{g.map(e => <div key={e} className="cook-alert"><BellIcon size={20} aria-hidden /><span>{a("cook.timerDone", {
            step: a("cook.stepLabel", {
              n: e + 1
            })
          })}</span><button type="button" className="btn small primary" onClick={() => ce(e)}>{a("cook.ok")}</button></div>)}</div>}<details className="panel cook-ingredients"><summary>{a("cook.ingredients")}{" · "}{b ? a("cook.mine") : a("cook.servings", {
          n: C
        })}{" ("}{d.readyIngredients.filter(e => e < w.length).length}/{w.length})</summary><p className="hint">{a("cook.ingredientsHint")}</p><ul className="cook-checklist" lang={pe}>{w.map((e, t) => <li key={t}><label className="check-row"><input type="checkbox" checked={d.readyIngredients.includes(t)} onChange={() => f(e => ({
              ...e,
              readyIngredients: toggleIndex(e.readyIngredients, t)
            }))} /><span>{e}</span></label></li>)}</ul></details>{E && <section className="panel cook-step" aria-live="polite"><p className="cook-count">{a("cook.stepOf", {
          n: T + 1,
          total: x.length
        })}</p><p className={`cook-text${le(T) ? " done" : ""}`} lang={pe}>{E.text}</p>{E.timerSec ? <div className={`cook-timer${D != null && D.done ? " ring" : ""}`}><TimerIcon size={22} aria-hidden /><span className="cook-clock" role="timer">{formatClock(fe)}</span>{!D || D.endAt === null && !D.done && D.leftSec === D.durationSec ? <button type="button" className="btn primary" onClick={() => se(T)}><PlayIcon size={16} aria-hidden />{" "}{a("cook.timerStart", {
            time: formatClock(E.timerSec)
          })}</button> : D.endAt === null ? <button type="button" className="btn primary" onClick={() => se(T)}><PlayIcon size={16} aria-hidden />{" "}{D.done ? a("cook.timerAgain") : a("cook.timerResume")}</button> : <button type="button" className="btn ghost" onClick={() => oe(T, e => pauseTimer(e, Date.now()))}><PauseIcon size={16} aria-hidden />{" "}{a("cook.timerPause")}</button>}{D && (D.endAt !== null || D.leftSec !== D.durationSec || D.done) && <button type="button" className="btn ghost" onClick={() => oe(T, e => resetTimer(e))}><RotateCcwIcon size={16} aria-hidden />{" "}{a("cook.timerReset")}</button>}</div> : null}<label className="check-row cook-done"><input type="checkbox" checked={le(T)} onChange={() => f(e => ({
          ...e,
          doneSteps: toggleIndex(e.doneSteps, T)
        }))} /><span>{a("cook.markDone")}</span></label><div className="cook-nav"><button type="button" className="btn ghost" disabled={T === 0} onClick={() => re(-1)}><ChevronLeftIcon size={18} aria-hidden />{" "}{a("cook.prev")}</button>{T < x.length - 1 ? <button type="button" className="btn primary" onClick={() => f(e => ({
          ...e,
          doneSteps: e.doneSteps.includes(T) ? e.doneSteps : toggleIndex(e.doneSteps, T),
          current: T + 1
        }))}>{a("cook.next")}{" "}<ChevronRightIcon size={18} aria-hidden /></button> : <button type="button" className="btn primary" disabled={ue} onClick={() => f(e => ({
          ...e,
          doneSteps: x.map((e, t) => t)
        }))}><CheckIcon size={18} aria-hidden />{" "}{a("cook.finish")}</button>}</div></section>}{ue && <div className="cook-finished"><p>{a("cook.finished")}</p><div className="row"><Link to={`/mon/${r.id}`} className="btn primary">{a("cook.backToRecipe")}</Link><button type="button" className="btn ghost" onClick={() => f({
          ...EMPTY_COOK_STATE,
          version: d.version
        })}>{a("cook.restart")}</button></div></div>}{d.timers.some(e => e.step !== T && (e.endAt !== null || e.done)) && <section className="panel cook-tray"><h2>{a("cook.timers")}</h2><ul>{d.timers.filter(e => e.step !== T && (e.endAt !== null || e.done)).map(e => <li key={e.step} className="row"><button type="button" className="linklike" onClick={() => f(t => ({
            ...t,
            current: e.step
          }))}>{a("cook.stepLabel", {
              n: e.step + 1
            })}</button><span className="cook-clock small" role="timer">{formatClock(secondsLeft(e, m))}</span></li>)}</ul></section>}<section className="panel cook-all"><h2>{a("cook.allSteps")}</h2><ol>{x.map((e, t) => <li key={t} className={`${t === T ? "current " : ""}${le(t) ? "done" : ""}`}><input type="checkbox" aria-label={a("cook.stepLabel", {
            n: t + 1
          })} checked={le(t)} onChange={() => f(e => ({
            ...e,
            doneSteps: toggleIndex(e.doneSteps, t)
          }))} /><button type="button" className="linklike" onClick={() => f(e => ({
            ...e,
            current: t
          }))} lang={pe}>{e.text}</button></li>)}</ol><p className="hint">{a("cook.soundNote")}</p><p className="hint">{a("cook.keysHint")}</p></section></div>;
}
