import { Link, useLocation } from "react-router";
import { Columns2 as Columns2Icon, X as XIcon } from "lucide-react";
import { RECIPES_BY_ID } from "../data/index.js";
import { useCompare } from "../context/CompareContext.jsx";
import { useLang } from "../i18n/LanguageContext.jsx";

export function CompareTray() {
  let { t: e, l } = useLang(),
    { pathname } = useLocation(),
    r = useCompare();
  if (!r.ids.length || pathname === "/so-sanh") return null;
  let [i, a] = r.ids;
  return (
    <div className="compare-bar" role="region" aria-label={e("cmp.barLabel")}>
      <div className="container compare-bar-inner">
        <ul>
          {r.ids.map((n) => (
            <li key={n}>
              <span>{l(RECIPES_BY_ID[n].name)}</span>
              <button
                type="button"
                className="linklike"
                aria-label={e("cmp.remove", {
                  name: l(RECIPES_BY_ID[n].name),
                })}
                onClick={() => r.remove(n)}
              >
                <XIcon size={16} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
        {a ? (
          <Link to={`/so-sanh?a=${i}&b=${a}`} className="btn primary small">
            <Columns2Icon size={16} aria-hidden /> {e("cmp.split")}
          </Link>
        ) : (
          <span className="hint">{e("cmp.pickOne")}</span>
        )}
      </div>
    </div>
  );
}
