import { useState } from "react";
import { Link } from "react-router";
import {
  NotebookPen as NotebookPenIcon,
  Pencil as PencilIcon,
  RotateCcw as RotateCcwIcon,
} from "lucide-react";
import { useNotebook } from "../context/NotebookContext.jsx";
import { useLang } from "../i18n/LanguageContext.jsx";
import { splitLines } from "../lib/notebook.js";
import { recipeToPlainText } from "../lib/recipes.js";

export function NotebookPanel({ recipe }) {
  let { t } = useLang(),
    n = useNotebook(),
    r = n.notebook.saved[recipe.id];
  return r ? (
    <NotebookEditor key={r.savedAt} recipe={recipe} />
  ) : n.notebook.kept[recipe.id] || n.notebook.copies[recipe.id] ? (
    <p className="hint nb-kept">{t("nb.keptHint")}</p>
  ) : null;
}
function NotebookEditor({ recipe }) {
  let { t: n, lang } = useLang(),
    i = useNotebook(),
    a = i.notebook.saved[recipe.id],
    o = i.notebook.copies[recipe.id],
    [s, c] = useState((a == null ? undefined : a.note) ?? ""),
    [l, u] = useState("idle"),
    [d, f] = useState(""),
    [p, m] = useState(null);
  if (!a) return null;
  let h = s !== a.note;
  return (
    <section className="panel notebook-panel" aria-labelledby="nb-panel-title">
      <h2 id="nb-panel-title">
        <NotebookPenIcon size={20} aria-hidden /> {n("nb.panelTitle")}
      </h2>
      {!i.storageOk && <p className="warn">{n("nb.storageOff")}</p>}
      <div className="nb-grid">
        <div>
          <label htmlFor="nb-note">
            <strong>{n("nb.note")}</strong>
          </label>
          <textarea
            id="nb-note"
            rows={3}
            value={s}
            placeholder={n("nb.notePlaceholder")}
            onChange={(e) => {
              (c(e.target.value), u("idle"));
            }}
          />
          <div className="row">
            <button
              type="button"
              className="btn ghost"
              disabled={!h}
              onClick={() => {
                (i.setNote(recipe.id, s), u("saved"));
              }}
            >
              {n("nb.saveNote")}
            </button>
            <span className="hint" aria-live="polite">
              {l === "saved" && !h ? n("nb.noteSaved") : ""}
            </span>
          </div>
        </div>
        <div>
          <fieldset className="nb-collections">
            <legend>
              <strong>{n("nb.collections")}</strong>
            </legend>
            {i.notebook.collections.length === 0 ? (
              <p className="hint">{n("nb.noCollections")}</p>
            ) : (
              i.notebook.collections.map((t) => (
                <label key={t.id} className="check-row">
                  <input
                    type="checkbox"
                    checked={a.collections.includes(t.id)}
                    onChange={(n) =>
                      i.setInCollection(recipe.id, t.id, n.target.checked)
                    }
                  />
                  <span>{t.name}</span>
                </label>
              ))
            )}
          </fieldset>
          <form
            className="row"
            onSubmit={(t) => {
              t.preventDefault();
              let n = i.addCollection(d);
              n && (i.setInCollection(recipe.id, n, true), f(""));
            }}
          >
            <label htmlFor="nb-new" className="visually-hidden">
              {n("nb.newCollection")}
            </label>
            <input
              id="nb-new"
              value={d}
              maxLength={40}
              placeholder={n("nb.newCollection")}
              onChange={(e) => f(e.target.value)}
            />
            <button type="submit" className="btn ghost" disabled={!d.trim()}>
              {n("nb.addCollection")}
            </button>
          </form>
        </div>
      </div>
      <h3>{n("nb.myCopy")}</h3>
      {p ? (
        <form
          className="copy-form"
          onSubmit={(t) => {
            (t.preventDefault(), p && (i.writeCopy(recipe.id, p), m(null)));
          }}
        >
          <label>
            {n("nb.copyTitle")}
            <input
              value={p.title}
              maxLength={200}
              onChange={(e) =>
                m({
                  ...p,
                  title: e.target.value,
                })
              }
            />
          </label>
          <label>
            {n("nb.copyIngredients")}
            <textarea
              rows={8}
              value={p.ingredients}
              onChange={(e) =>
                m({
                  ...p,
                  ingredients: e.target.value,
                })
              }
            />
          </label>
          <label>
            {n("nb.copySteps")}
            <textarea
              rows={10}
              value={p.steps}
              onChange={(e) =>
                m({
                  ...p,
                  steps: e.target.value,
                })
              }
            />
          </label>
          <div className="row">
            <button
              type="submit"
              className="btn primary"
              disabled={!p.title.trim()}
            >
              {n("nb.saveCopy")}
            </button>
            <button type="button" className="btn ghost" onClick={() => m(null)}>
              {n("nb.cancel")}
            </button>
          </div>
        </form>
      ) : o ? (
        <div className="my-copy">
          {o.lang !== lang && <p className="hint">{n("nb.copyOtherLang")}</p>}
          <div lang={o.lang === "zh" ? "zh-CN" : "vi"}>
            <h4>{o.title}</h4>
            <ul className="bullets">
              {splitLines(o.ingredients).map((e, t) => (
                <li key={t}>{e}</li>
              ))}
            </ul>
            <ol className="copy-steps">
              {splitLines(o.steps).map((e, t) => (
                <li key={t}>{e}</li>
              ))}
            </ol>
          </div>
          <div className="row">
            <button
              type="button"
              className="btn ghost"
              onClick={() =>
                m({
                  title: o.title,
                  ingredients: o.ingredients,
                  steps: o.steps,
                  lang: o.lang,
                })
              }
            >
              <PencilIcon size={16} aria-hidden /> {n("nb.edit")}
            </button>
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                window.confirm(n("nb.restoreConfirm")) &&
                  i.restoreOriginal(recipe.id);
              }}
            >
              <RotateCcwIcon size={16} aria-hidden /> {n("nb.restore")}
            </button>
          </div>
        </div>
      ) : (
        <div>
          <p className="hint">{n("nb.makeCopyHint")}</p>
          <button
            type="button"
            className="btn ghost"
            onClick={() => m(recipeToPlainText(recipe, lang, n))}
          >
            <PencilIcon size={16} aria-hidden /> {n("nb.makeCopy")}
          </button>
        </div>
      )}
      <p className="nb-link">
        <Link to="/so-tay">{n("nb.openNotebook")}</Link>
      </p>
    </section>
  );
}
