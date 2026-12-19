import {
  BadgeCheck as BadgeCheckIcon,
  CircleQuestionMark as CircleQuestionMarkIcon,
} from "lucide-react";
import { useLang } from "../i18n/LanguageContext.jsx";

export function VerifiedBadge({ recipe }) {
  let { t } = useLang();
  return recipe.verification === "checked" ? (
    <span className="badge ok">
      <BadgeCheckIcon size={14} aria-hidden />
      {t("recipe.checked")}
    </span>
  ) : (
    <span className="badge pending">
      <CircleQuestionMarkIcon size={14} aria-hidden />
      {t("recipe.unchecked")}
    </span>
  );
}
