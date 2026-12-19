import { Heart as HeartIcon, HeartOff as HeartOffIcon } from "lucide-react";
import { useNotebook } from "../context/NotebookContext.jsx";
import { useLang } from "../i18n/LanguageContext.jsx";

export function SaveButton({ recipe }) {
  let { t, l } = useLang(),
    r = useNotebook(),
    i = r.isSaved(recipe.id);
  return (
    <button
      type="button"
      className={`btn save-btn${i ? " is-saved" : " ghost"}`}
      aria-pressed={i}
      aria-label={
        i
          ? t("nb.savedAria", {
              name: l(recipe.name),
            })
          : undefined
      }
      onClick={() => (i ? r.unsave(recipe.id) : r.save(recipe.id))}
    >
      <HeartIcon size={18} aria-hidden fill={i ? "currentColor" : "none"} />
      {t(i ? "nb.saved" : "nb.save")}
    </button>
  );
}
export function UnsaveButton({ recipe }) {
  let { t, l } = useLang(),
    r = useNotebook();
  return (
    <button
      type="button"
      className="btn small ghost unsave-btn"
      aria-label={t("nb.unsaveAria", {
        name: l(recipe.name),
      })}
      onClick={() => r.unsave(recipe.id)}
    >
      <HeartOffIcon size={16} aria-hidden /> {t("nb.unsave")}
    </button>
  );
}
