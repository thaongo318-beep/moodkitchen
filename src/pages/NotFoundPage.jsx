import { Link } from "react-router";
import { useLang } from "../i18n/LanguageContext.jsx";

export function NotFoundPage() {
  let {
    t
  } = useLang();
  return <div className="empty-state"><h1>{t("notFound.title")}</h1><Link to="/" className="btn primary">{t("notFound.home")}</Link></div>;
}
