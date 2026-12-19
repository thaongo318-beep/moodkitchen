import { useId, useMemo, useState } from "react";
import { X as XIcon } from "lucide-react";
import { INGREDIENTS, INGREDIENTS_BY_ID } from "../data/index.js";
import { useLang } from "../i18n/LanguageContext.jsx";
import { ImeSafeInput } from "./ImeSafeInput.jsx";
import { ingredientMatchScore } from "../lib/search.js";

export function IngredientPicker({ value, onChange }) {
  let { t: n, l: r } = useLang(),
    [i, a] = useState(""),
    [o, s] = useState(0),
    c = useId(),
    // Gợi ý nguyên liệu: tìm được bằng tiếng Việt (có/không dấu) hoặc tiếng Trung
    l = useMemo(() => {
      if (!i.trim()) return [];
      return INGREDIENTS.filter((n) => !n.staple && !value.includes(n.id))
        .map((n) => [n, ingredientMatchScore(n, i)])
        .filter(([, score]) => score > 0)
        .sort((x, y) => y[1] - x[1])
        .slice(0, 8)
        .map(([n]) => n);
    }, [i, value]);
  function u(n) {
    (onChange([...value, n]), a(""), s(0));
  }
  return (
    <div className="picker">
      {value.length > 0 && (
        <ul className="picked" aria-label={n("home.selected")}>
          {value.map((i) => {
            let a = r(INGREDIENTS_BY_ID[i].name);
            return (
              <li key={i}>
                <span>{a}</span>
                <button
                  type="button"
                  aria-label={n("home.remove", {
                    name: a,
                  })}
                  onClick={() => onChange(value.filter((e) => e !== i))}
                >
                  <XIcon size={14} aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="combo">
        <ImeSafeInput
          type="text"
          value={i}
          delay={0}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder={n("home.havePlaceholder")}
          role="combobox"
          aria-expanded={l.length > 0}
          aria-controls={c}
          aria-autocomplete="list"
          aria-activedescendant={l[o] ? `${c}-${l[o].id}` : undefined}
          onCommit={(v) => {
            (a(v), s(0));
          }}
          onKeyDown={(e) => {
            e.key === "ArrowDown"
              ? (e.preventDefault(), s((e) => Math.min(e + 1, l.length - 1)))
              : e.key === "ArrowUp"
                ? (e.preventDefault(), s((e) => Math.max(e - 1, 0)))
                : e.key === "Enter" && l[o]
                  ? (e.preventDefault(), u(l[o].id))
                  : e.key === "Escape" && a("");
          }}
        />
        {i.trim() && (
          <ul className="options" id={c} role="listbox">
            {l.length === 0 ? (
              <li className="empty">{n("home.noMatch")}</li>
            ) : (
              l.map((e, t) => (
                <li
                  key={e.id}
                  id={`${c}-${e.id}`}
                  role="option"
                  aria-selected={t === o}
                  className={t === o ? "active" : ""}
                  onMouseDown={(t) => {
                    (t.preventDefault(), u(e.id));
                  }}
                >
                  {r(e.name)}
                </li>
              ))
            )}
          </ul>
        )}
      </div>
      <p className="hint">{n("home.haveHint")}</p>
    </div>
  );
}
