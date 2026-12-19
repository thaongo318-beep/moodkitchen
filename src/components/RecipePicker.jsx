import { useMemo, useState } from "react";
import { Search as SearchIcon } from "lucide-react";
import { RECIPES } from "../data/index.js";
import { useLang } from "../i18n/LanguageContext.jsx";
import { EMPTY_FILTERS, searchRecipes } from "../lib/search.js";
import { ImeSafeInput } from "./ImeSafeInput.jsx";

export function RecipePicker({ exclude, onPick, onCancel }) {
  let { t: r, l, lang } = useLang(),
    [o, s] = useState(""),
    c = useMemo(
      () =>
        o.trim()
          ? searchRecipes(
              RECIPES,
              {
                ...EMPTY_FILTERS,
                q: o,
              },
              (e) => l(e.name),
              lang === "zh" ? "zh-Hans-CN" : "vi",
            )
              .filter((t) => t.id !== exclude)
              .slice(0, 8)
          : [],
      [o, exclude, l, lang],
    );
  return (
    <div className="cmp-picker">
      <label className="search-box">
        <SearchIcon size={18} aria-hidden />
        <span className="visually-hidden">{r("cmp.pickLabel")}</span>
        <ImeSafeInput
          type="search"
          value={o}
          delay={150}
          placeholder={r("cmp.pickPlaceholder")}
          onCommit={s}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
        />
      </label>
      {o.trim() && c.length === 0 && (
        <p className="hint">{r("search.empty")}</p>
      )}
      <ul className="cmp-pick-list">
        {c.map((e) => (
          <li key={e.id}>
            <button
              type="button"
              className="linklike"
              onClick={() => onPick(e.id)}
            >
              {l(e.name)}
            </button>
          </li>
        ))}
      </ul>
      {onCancel && (
        <button type="button" className="btn small ghost" onClick={onCancel}>
          {r("nb.cancel")}
        </button>
      )}
    </div>
  );
}
