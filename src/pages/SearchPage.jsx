import { useMemo } from "react";
import { useSearchParams } from "react-router";
import {
  RotateCcw as RotateCcwIcon,
  Search as SearchIcon,
  SlidersHorizontal as SlidersHorizontalIcon,
} from "lucide-react";
import {
  ALLERGENS,
  COST,
  CUISINES,
  DIFFICULTY,
  DISH_TYPES,
  RECIPES,
  TIME_OPTIONS,
  TOOLS,
  TRAITS,
} from "../data/index.js";
import { Chip } from "../components/Chip.jsx";
import { ImeSafeInput } from "../components/ImeSafeInput.jsx";
import { RecipeCard } from "../components/RecipeCard.jsx";
import { useLang } from "../i18n/LanguageContext.jsx";
import {
  EMPTY_FILTERS,
  TOOL_FILTERS,
  TRAIT_FILTERS,
  countActiveFilters,
  filtersToParams,
  paramsToFilters,
  searchRecipesGrouped,
} from "../lib/search.js";

function toggleInList(e, t) {
  return e.includes(t) ? e.filter((e) => e !== t) : [...e, t];
}
const CUISINE_OPTIONS = Object.keys(CUISINES).filter((e) =>
  RECIPES.some((t) => t.cuisine === e),
);
const DISH_TYPE_OPTIONS = Object.keys(DISH_TYPES).filter((e) =>
  RECIPES.some((t) => t.dishType === e),
);
export function SearchPage() {
  let { t: e, l, lang } = useLang(),
    [r, i] = useSearchParams(),
    a = useMemo(() => paramsToFilters(r), [r]),
    // cập nhật địa chỉ trang từ giá trị mới nhất (tránh ghi đè khi gõ nhanh)
    o = (e) =>
      i(
        (prev) =>
          filtersToParams({
            ...paramsToFilters(prev),
            ...e,
          }),
        {
          replace: true,
        },
      ),
    found = useMemo(
      () =>
        searchRecipesGrouped(
          RECIPES,
          a,
          (e) => l(e.name),
          lang === "zh" ? "zh-Hans-CN" : "vi",
        ),
      [a, l, lang],
    ),
    s = found.exact,
    approx = found.approximate,
    c = countActiveFilters(a);
  return (
    <div className="search-page">
      <h1>{e("search.title")}</h1>
      <form
        className="search-box"
        role="search"
        onSubmit={(e) => e.preventDefault()}
      >
        <label htmlFor="search-q" className="visually-hidden">
          {e("search.label")}
        </label>
        <SearchIcon size={20} aria-hidden />
        <ImeSafeInput
          id="search-q"
          type="search"
          value={a.q}
          placeholder={e("search.placeholder")}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="search"
          maxLength={60}
          onCommit={(q) =>
            o({
              q,
            })
          }
        />
      </form>
      <details className="filters" open={c > 0 || undefined}>
        <summary>
          <SlidersHorizontalIcon size={18} aria-hidden />
          {c
            ? e("search.filtersOn", {
                n: c,
              })
            : e("search.filters")}
        </summary>
        <fieldset className="block">
          <legend>{e("search.cuisine")}</legend>
          <div className="chips">
            {CUISINE_OPTIONS.map((e) => (
              <Chip
                key={e}
                label={l(CUISINES[e])}
                selected={a.cuisines.includes(e)}
                onClick={() =>
                  o({
                    cuisines: toggleInList(a.cuisines, e),
                  })
                }
              />
            ))}
          </div>
        </fieldset>
        <fieldset className="block">
          <legend>{e("search.group")}</legend>
          <div className="chips">
            <Chip
              label={e("group.baking")}
              selected={a.group === "baking"}
              onClick={() =>
                o({
                  group: a.group === "baking" ? undefined : "baking",
                })
              }
            />
          </div>
        </fieldset>
        <fieldset className="block">
          <legend>{e("search.type")}</legend>
          <div className="chips">
            {DISH_TYPE_OPTIONS.map((e) => (
              <Chip
                key={e}
                label={l(DISH_TYPES[e])}
                selected={a.types.includes(e)}
                onClick={() =>
                  o({
                    types: toggleInList(a.types, e),
                  })
                }
              />
            ))}
          </div>
        </fieldset>
        <fieldset className="block">
          <legend>{e("search.time")}</legend>
          <div className="chips">
            {TIME_OPTIONS.map((t) => (
              <Chip
                key={t}
                label={e("home.timeOption", {
                  n: t,
                })}
                selected={a.maxTime === t}
                onClick={() =>
                  o({
                    maxTime: a.maxTime === t ? undefined : t,
                  })
                }
              />
            ))}
          </div>
        </fieldset>
        <fieldset className="block">
          <legend>{e("search.difficulty")}</legend>
          <div className="chips">
            {Object.keys(DIFFICULTY).map((e) => (
              <Chip
                key={e}
                label={l(DIFFICULTY[e])}
                selected={a.difficulty === e}
                onClick={() =>
                  o({
                    difficulty: a.difficulty === e ? undefined : e,
                  })
                }
              />
            ))}
          </div>
        </fieldset>
        <fieldset className="block">
          <legend>{e("search.cost")}</legend>
          <div className="chips">
            <Chip
              label={l(COST[1])}
              selected={a.maxCost === 1}
              onClick={() =>
                o({
                  maxCost: a.maxCost === 1 ? undefined : 1,
                })
              }
            />
            <Chip
              label={e("search.cost2")}
              selected={a.maxCost === 2}
              onClick={() =>
                o({
                  maxCost: a.maxCost === 2 ? undefined : 2,
                })
              }
            />
          </div>
        </fieldset>
        <fieldset className="block">
          <legend>{e("search.traits")}</legend>
          <div className="chips">
            {TRAIT_FILTERS.map((e) => (
              <Chip
                key={e}
                label={l(TRAITS[e])}
                selected={a.traits.includes(e)}
                onClick={() =>
                  o({
                    traits: toggleInList(a.traits, e),
                  })
                }
              />
            ))}
            <Chip
              label={e("search.few", {
                n: 6,
              })}
              selected={a.fewOnly}
              onClick={() =>
                o({
                  fewOnly: !a.fewOnly,
                })
              }
            />
          </div>
        </fieldset>
        <fieldset className="block">
          <legend>{e("search.noTools")}</legend>
          <div className="chips">
            {TOOL_FILTERS.map((e) => (
              <Chip
                key={e}
                label={l(TOOLS[e])}
                selected={a.noTools.includes(e)}
                onClick={() =>
                  o({
                    noTools: toggleInList(a.noTools, e),
                  })
                }
              />
            ))}
          </div>
          <p className="hint">{e("search.noToolsHint")}</p>
        </fieldset>
        <fieldset className="block">
          <legend>{e("home.avoid")}</legend>
          <div className="chips">
            {Object.keys(ALLERGENS).map((e) => (
              <Chip
                key={e}
                label={l(ALLERGENS[e])}
                selected={a.avoid.includes(e)}
                onClick={() =>
                  o({
                    avoid: toggleInList(a.avoid, e),
                  })
                }
              />
            ))}
          </div>
          <p className="hint">{e("home.avoidHint")}</p>
        </fieldset>
        <label className="check-row">
          <input
            type="checkbox"
            checked={a.checkedOnly}
            onChange={(e) =>
              o({
                checkedOnly: e.target.checked,
              })
            }
          />
          {e("search.checkedOnly")}
        </label>
        {c > 0 && (
          <button
            type="button"
            className="btn ghost"
            onClick={() =>
              i(
                filtersToParams({
                  ...EMPTY_FILTERS,
                  q: a.q,
                  sort: a.sort,
                }),
                {
                  replace: true,
                },
              )
            }
          >
            <RotateCcwIcon size={18} aria-hidden />
            {e("search.clear")}
          </button>
        )}
      </details>
      <div className="search-bar">
        <p className="muted" aria-live="polite">
          {e("search.count", {
            n: s.length,
          })}
        </p>
        <label className="sort">
          {e("search.sort")}
          <select
            value={a.sort}
            onChange={(e) =>
              o({
                sort: e.target.value,
              })
            }
          >
            <option value="quick">{e("search.sortQuick")}</option>
            <option value="few">{e("search.sortFew")}</option>
            <option value="name">{e("search.sortName")}</option>
          </select>
        </label>
      </div>
      {s.length === 0 && approx.length === 0 ? (
        <p className="empty-state">{e("search.empty")}</p>
      ) : s.length === 0 ? null : (
        <div className="card-grid">
          {s.map((e) => (
            <RecipeCard
              key={e.id}
              item={{
                recipe: e,
              }}
            />
          ))}
        </div>
      )}
      {approx.length > 0 && (
        <section className="approx-results" aria-labelledby="approx-title">
          <h2 id="approx-title">{e("search.approxTitle")}</h2>
          <p className="hint">
            {e(s.length ? "search.approxHint" : "search.approxOnly", {
              q: a.q.trim(),
            })}
          </p>
          <div className="card-grid">
            {approx.map((e) => (
              <RecipeCard
                key={e.id}
                item={{
                  recipe: e,
                }}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
