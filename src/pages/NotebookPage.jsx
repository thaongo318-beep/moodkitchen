import { useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
  Download as DownloadIcon,
  Pencil as PencilIcon,
  Trash as TrashIcon,
  Upload as UploadIcon,
} from "lucide-react";
import { RECIPES_BY_ID } from "../data/index.js";
import { Chip } from "../components/Chip.jsx";
import { RecipeCard } from "../components/RecipeCard.jsx";
import { UnsaveButton } from "../components/SaveButton.jsx";
import { useNotebook } from "../context/NotebookContext.jsx";
import { useLang } from "../i18n/LanguageContext.jsx";
import { exportNotebookJson, importNotebookJson } from "../lib/notebook.js";

export function NotebookPage() {
  let {
      t: e
    } = useLang(),
    t = useNotebook(),
    [n, r] = useSearchParams(),
    [i, a] = useState(null),
    [o, s] = useState(""),
    c = useRef(null),
    {
      saved,
      collections,
      copies
    } = t.notebook,
    f = collections.some(e => e.id === n.get("bo")) ? n.get("bo") : null,
    p = Object.keys(saved).filter(e => RECIPES_BY_ID[e]).sort((e, t) => saved[t].savedAt.localeCompare(saved[e].savedAt)),
    m = f ? p.filter(e => saved[e].collections.includes(f)) : p,
    h = e => p.filter(t => saved[t].collections.includes(e)).length,
    g = e => {
      let t = new URLSearchParams(n);
      e ? t.set("bo", e) : t.delete("bo"), r(t, {
        replace: true
      });
    };
  return <div className="notebook-page"><h1>{e("nb.title")}</h1><p className="lead">{e("nb.intro")}</p>{!t.storageOk && <p className="warn">{e("nb.storageOff")}</p>}{p.length === 0 ? <div className="empty-state"><p>{e("nb.empty")}</p><Link to="/tim-kiem" className="btn primary">{e("nb.findDishes")}</Link></div> : <><p className="muted">{e("nb.count", {
          n: p.length
        })}</p>{collections.length > 0 && <div className="chips" role="group" aria-label={e("nb.filterBy")}><Chip label={e("nb.all", {
          n: p.length
        })} selected={!f} onClick={() => g(null)} />{collections.map(e => <Chip key={e.id} label={`${e.name} (${h(e.id)})`} selected={f === e.id} onClick={() => g(f === e.id ? null : e.id)} />)}</div>}{m.length === 0 ? <p className="muted">{e("nb.emptyCollection")}</p> : <div className="card-grid">{m.map(t => {
          let n = saved[t],
            r = collections.filter(e => n.collections.includes(e.id)).map(e => e.name);
          return <div key={t} className="nb-item"><RecipeCard item={{
              recipe: RECIPES_BY_ID[t]
            }} /><UnsaveButton recipe={RECIPES_BY_ID[t]} />{(copies[t] || n.note || r.length > 0) && <div className="nb-extra">{copies[t] && <span className="badge">{e("nb.hasCopy")}</span>}{r.length > 0 && <p className="hint">{r.join(" · ")}</p>}{n.note && <p className="nb-note-preview">{n.note}</p>}</div>}</div>;
        })}</div>}</>}{collections.length > 0 && <section className="panel nb-manage"><h2>{e("nb.manage")}</h2><ul>{collections.map(n => <li key={n.id}>{(i == null ? undefined : i.id) === n.id ? <form className="row" onSubmit={e => {
            e.preventDefault(), t.renameCollection(n.id, i.name), a(null);
          }}><label htmlFor={`rn-${n.id}`} className="visually-hidden">{e("nb.rename")}</label><input id={`rn-${n.id}`} value={i.name} maxLength={40} onChange={e => a({
              id: n.id,
              name: e.target.value
            })} autoFocus /><button type="submit" className="btn primary" disabled={!i.name.trim()}>{e("nb.renameSave")}</button><button type="button" className="btn ghost" onClick={() => a(null)}>{e("nb.cancel")}</button></form> : <div className="row"><span className="nb-coll-name">{n.name}{" ("}{h(n.id)})</span><button type="button" className="btn ghost small" onClick={() => a({
              id: n.id,
              name: n.name
            })}><PencilIcon size={14} aria-hidden />{" "}{e("nb.rename")}</button><button type="button" className="btn ghost small" onClick={() => {
              window.confirm(e("nb.deleteConfirm", {
                name: n.name
              })) && (t.deleteCollection(n.id), f === n.id && g(null));
            }}><TrashIcon size={14} aria-hidden />{" "}{e("nb.delete")}</button></div>}</li>)}</ul></section>}<section className="panel nb-backup"><h2>{e("nb.backup")}</h2><p className="hint">{e("nb.backupHint")}</p><div className="row"><button type="button" className="btn ghost" onClick={() => {
          let e = new Blob([exportNotebookJson(t.notebook)], {
              type: "application/json"
            }),
            n = URL.createObjectURL(e),
            r = document.createElement("a");
          r.href = n, r.download = `moodkitchen-so-tay-${new Date().toISOString().slice(0, 10)}.json`, document.body.appendChild(r), r.click(), r.remove(), setTimeout(() => URL.revokeObjectURL(n), 1e3);
        }} disabled={p.length === 0}><DownloadIcon size={16} aria-hidden />{" "}{e("nb.export")}</button><button type="button" className="btn ghost" onClick={() => {
          return c.current?.click();
        }}><UploadIcon size={16} aria-hidden />{" "}{e("nb.import")}</button><input ref={c} type="file" accept="application/json,.json" hidden onChange={async n => {
          let i = n.target.files?.[0];
          if (n.target.value = "", !i) return;
          let a = i.size < 2e6 ? importNotebookJson(await i.text(), t.recipeIds) : null;
          if (!a) return s(e("nb.importBad"));
          p.length > 0 && !window.confirm(e("nb.importConfirm")) || (t.replaceAll(a), g(null), s(e("nb.importDone", {
            n: Object.keys(a.saved).length
          })));
        }} /></div><p className="hint" aria-live="polite">{o}</p></section></div>;
}
