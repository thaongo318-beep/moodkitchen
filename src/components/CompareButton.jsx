import { ArrowLeftRight as ArrowLeftRightIcon } from "lucide-react";
import { useCompare } from "../context/CompareContext.jsx";
import { useLang } from "../i18n/LanguageContext.jsx";

export function CompareButton({ recipe }) {
  let { t } = useLang(),
    n = useCompare(),
    r = n.has(recipe.id);
  return (
    <button
      type="button"
      className={`btn cmp-btn ${r ? "is-on" : "ghost"}`}
      aria-pressed={r}
      onClick={() => n.toggle(recipe.id)}
    >
      <ArrowLeftRightIcon size={18} aria-hidden />{" "}
      {t(r ? "cmp.added" : "cmp.add")}
    </button>
  );
}
