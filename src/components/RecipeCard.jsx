import { Link } from "react-router";
import { Clock as ClockIcon } from "lucide-react";
import {
  CUISINES,
  DIFFICULTY,
  INGREDIENTS_BY_ID,
  MOODS,
  SEASON_NAMES,
  WEATHER,
} from "../data/index.js";
import { VerifiedBadge } from "./VerifiedBadge.jsx";
import { DISH_TYPE_ICONS } from "./iconMaps.js";
import { useLang } from "../i18n/LanguageContext.jsx";
import { photoUrl, totalMinutes } from "../lib/recipes.js";

function useReasonText() {
  let { t: e, l } = useLang();
  return (n) => {
    switch (n.kind) {
      case "mood":
        return e("reason.mood", {
          mood: l(MOODS.find((e) => e.id === n.mood).when),
        });
      case "time":
        return e("reason.time", {
          n: n.minutes,
        });
      case "timeOver":
        return e("reason.timeOver", {
          n: n.minutes,
        });
      case "weather":
        return l(WEATHER.find((e) => e.id === n.weather).reason);
      case "season":
        return e("reason.season", {
          season: l(SEASON_NAMES[n.season]),
        });
      case "ingredients":
        return e("reason.ingredients", {
          a: n.have,
          b: n.total,
        });
      case "easy":
        return e("reason.easy");
      case "cheap":
        return e("reason.cheap");
      case "onePot":
        return e("reason.onePot");
      case "noCook":
        return e("reason.noCook");
    }
  };
}
export function RecipeCard({ item, showHave: t = false }) {
  let { t: i, l, lang } = useLang(),
    s = useReasonText(),
    { recipe } = item,
    Icon = DISH_TYPE_ICONS[recipe.dishType],
    u = lang === "zh" ? "、" : ", ";
  return (
    <article className="recipe-card">
      <Link to={`/mon/${recipe.id}`} className="card-link">
        <div
          className={`card-art cuisine-${recipe.cuisine}${recipe.photo ? " has-photo" : ""}`}
        >
          {recipe.photo ? (
            <img
              src={photoUrl(recipe.photo)}
              alt=""
              loading="lazy"
              width={320}
              height={240}
            />
          ) : (
            <Icon size={44} strokeWidth={1.5} aria-hidden />
          )}
          {recipe.photo?.ai && (
            <span className="ai-tag">{i("recipe.aiPhoto")}</span>
          )}
          {item.score !== undefined && (
            <span className="score">
              {i("results.match", {
                n: item.score,
              })}
            </span>
          )}
        </div>
        <div className="card-body">
          <h3>{l(recipe.name)}</h3>
          <p className="meta">
            {l(CUISINES[recipe.cuisine])}
            {" · "}
            <ClockIcon size={14} aria-hidden />{" "}
            {i("common.minutes", {
              n: totalMinutes(recipe),
            })}
            {" ·"} {l(DIFFICULTY[recipe.difficulty])}
          </p>
          <VerifiedBadge recipe={recipe} />
          {item.reasons && item.reasons.length > 0 && (
            <ul className="reasons">
              {(item.reasons ?? []).slice(0, 3).map((e, t) => (
                <li key={t}>{s(e)}</li>
              ))}
            </ul>
          )}
          {t && item.missing && (
            <p className={item.missing.length ? "missing" : "have-all"}>
              {item.missing.length
                ? i("results.missing", {
                    list: item.missing
                      .map((e) => l(INGREDIENTS_BY_ID[e].name))
                      .join(u),
                  })
                : i("results.haveAll")}
            </p>
          )}
        </div>
      </Link>
    </article>
  );
}
