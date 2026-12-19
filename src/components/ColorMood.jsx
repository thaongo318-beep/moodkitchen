import { useMemo, useState } from "react";
import { Check as CheckIcon } from "lucide-react";
import { COLORS, COLORS_BY_ID, RECIPES } from "../data/index.js";
import { RecipeCard } from "./RecipeCard.jsx";
import { useLang } from "../i18n/LanguageContext.jsx";
import {
  COLOR_PAGE_SIZE,
  hasColorChoice,
  suggestByColor,
} from "../lib/colorMood.js";

export function ColorCircles({ value, onChange }) {
  let { l } = useLang();
  return (
    <div className="color-circles">
      {COLORS.map((r) => {
        let i = value.includes(r.id);
        return (
          <button
            key={r.id}
            type="button"
            className={`color-circle${i ? " selected" : ""}`}
            aria-pressed={i}
            onClick={() =>
              onChange(i ? value.filter((e) => e !== r.id) : [...value, r.id])
            }
          >
            <span
              className="swatch"
              style={{
                background: r.hex,
                color: r.ink,
              }}
              aria-hidden
            >
              {i && <CheckIcon size={22} strokeWidth={3} />}
            </span>
            <span className="color-name">{l(r.name)}</span>
          </button>
        );
      })}
    </div>
  );
}
export function ColorMeanings({ colors }) {
  let { t, l } = useLang();
  return colors.length ? (
    <ul className="color-meanings">
      {colors.map((e) => (
        <li key={e}>
          <span
            className="dot"
            style={{
              background: COLORS_BY_ID[e].hex,
            }}
            aria-hidden
          />
          {t("color.meaningLine", {
            name: l(COLORS_BY_ID[e].name),
            meaning: l(COLORS_BY_ID[e].meaning),
            mood: l(COLORS_BY_ID[e].mood),
          })}
        </li>
      ))}
    </ul>
  ) : null;
}
export function ColorResults({ choice }) {
  let { t, l } = useLang(),
    r = useMemo(() => suggestByColor(RECIPES, choice), [choice]),
    [i, a] = useState(COLOR_PAGE_SIZE),
    o = hasColorChoice(choice);
  return (
    <section aria-live="polite" className="color-results">
      {o ? (
        r.length === 0 ? (
          <p className="empty-state">{t("color.none")}</p>
        ) : (
          <>
            <h2>
              {t("color.count", {
                n: r.length,
              })}
            </h2>
            <div className="card-grid">
              {r.slice(0, i).map(({ recipe, matched }) => {
                return (
                  <div key={recipe.id} className="nb-item">
                    <RecipeCard
                      item={{
                        recipe: recipe,
                      }}
                    />
                    <p className="dish-colors">
                      <span className="visually-hidden">
                        {t("color.dishColors")}
                      </span>
                      {(recipe.colors ?? []).map((e) => (
                        <span
                          key={e}
                          className={`dish-color${matched.includes(e) ? " hit" : ""}`}
                        >
                          <span
                            className="dot"
                            style={{
                              background: COLORS_BY_ID[e].hex,
                            }}
                            aria-hidden
                          />
                          {l(COLORS_BY_ID[e].name)}
                        </span>
                      ))}
                    </p>
                  </div>
                );
              })}
            </div>
            {r.length > i && (
              <button
                type="button"
                className="btn ghost more-btn"
                onClick={() => a((e) => e + COLOR_PAGE_SIZE)}
              >
                {t("color.more", {
                  n: r.length - i,
                })}
              </button>
            )}
          </>
        )
      ) : (
        <p className="muted">{t("color.start")}</p>
      )}
    </section>
  );
}
export function ColorReference() {
  let { t } = useLang();
  return (
    <p className="hint color-ref">
      {t("color.ref")}{" "}
      <a
        href="https://cypresstextiles.net/2014/01/01/color-and-your-mood/"
        target="_blank"
        rel="noopener noreferrer"
      >
        <cite lang="en">Color and Your Mood</cite>
      </a>{" "}
      (<cite lang="en">cypress|textiles</cite>, 2014).
    </p>
  );
}
