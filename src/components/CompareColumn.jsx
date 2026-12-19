import { useState } from "react";
import { Link } from "react-router";
import { Clock as ClockIcon, Replace as ReplaceIcon } from "lucide-react";
import {
  COST,
  CUISINES,
  DIFFICULTY,
  INGREDIENTS_BY_ID,
} from "../data/index.js";
import { RecipePicker } from "./RecipePicker.jsx";
import { VerifiedBadge } from "./VerifiedBadge.jsx";
import { DISH_TYPE_ICONS } from "./iconMaps.js";
import { useLang } from "../i18n/LanguageContext.jsx";
import { formatIngredientAmount } from "../lib/recipes.js";

export function CompareColumn({ recipe, side, other, onSwap }) {
  let { t: i, l, lang } = useLang(),
    [s, c] = useState(false),
    Icon = DISH_TYPE_ICONS[recipe.dishType],
    u = recipe.prepMin + recipe.cookMin;
  return (
    <section className={`cmp-col cmp-${side}`} aria-label={l(recipe.name)}>
      <div className="cmp-col-head">
        <span className="cmp-tag">
          {i(side === "a" ? "cmp.dishA" : "cmp.dishB")}
        </span>
        <button
          type="button"
          className="btn small ghost"
          onClick={() => c((e) => !e)}
          aria-expanded={s}
        >
          <ReplaceIcon size={16} aria-hidden /> {i("cmp.swap")}
        </button>
      </div>
      {s && (
        <RecipePicker
          exclude={other}
          onPick={(e) => {
            (c(false), onSwap(e));
          }}
          onCancel={() => c(false)}
        />
      )}
      <div className={`cmp-art cuisine-${recipe.cuisine}`} aria-hidden>
        <Icon size={56} strokeWidth={1.25} />
      </div>
      <h2>
        <Link to={`/mon/${recipe.id}`}>{l(recipe.name)}</Link>
      </h2>
      <VerifiedBadge recipe={recipe} />
      <dl className="cmp-facts">
        <div>
          <dt>{i("recipe.cuisine")}</dt>
          <dd>{l(CUISINES[recipe.cuisine])}</dd>
        </div>
        <div>
          <dt>{i("recipe.total")}</dt>
          <dd>
            <ClockIcon size={14} aria-hidden />{" "}
            {i("common.minutes", {
              n: u,
            })}
            {recipe.restMin
              ? ` ${i("cmp.plusRest", {
                  n: recipe.restMin,
                })}`
              : ""}
          </dd>
        </div>
        <div>
          <dt>{i("recipe.difficulty")}</dt>
          <dd>{l(DIFFICULTY[recipe.difficulty])}</dd>
        </div>
        <div>
          <dt>{i("recipe.servings")}</dt>
          <dd>
            {i("recipe.servingsUnit", {
              n: recipe.servings,
            })}
          </dd>
        </div>
        <div>
          <dt>{i("recipe.cost")}</dt>
          <dd>{l(COST[recipe.cost])}</dd>
        </div>
      </dl>
      <h3>{i("recipe.ingredients")}</h3>
      <ul className="ingredients">
        {recipe.ingredients.map((e) => (
          <li key={e.id}>
            <span className="amount">
              {formatIngredientAmount(e, 1, lang, i)}
            </span>
            <span>
              {l(INGREDIENTS_BY_ID[e.id].name)}
              {e.optional && (
                <span className="note">
                  {" · "}
                  {i("recipe.optional")}
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
      <h3>{i("recipe.steps")}</h3>
      <ol className="cmp-steps">
        {recipe.steps.map((e, t) => (
          <li key={t}>{l(e.text)}</li>
        ))}
      </ol>
      {recipe.tips.length > 0 && (
        <>
          <h3>{i("recipe.tips")}</h3>
          <ul className="bullets">
            {recipe.tips.map((e, t) => (
              <li key={t}>{l(e)}</li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
