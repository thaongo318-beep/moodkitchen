import { useLang } from "../i18n/LanguageContext.jsx";

const LANGUAGES = [
  {
    lang: "vi",
    short: "VI",
  },
  {
    lang: "zh",
    short: "中文",
  },
];
export function LanguageSwitch() {
  let { lang, setLang, t } = useLang();
  return (
    <div className="lang-switch" role="group" aria-label={t("lang.label")}>
      {LANGUAGES.map((n) => (
        <button
          key={n.lang}
          type="button"
          className={n.lang === lang ? "active" : ""}
          aria-pressed={n.lang === lang}
          lang={n.lang === "zh" ? "zh-CN" : "vi"}
          title={n.lang === "vi" ? "Tiếng Việt" : "简体中文"}
          onClick={() => setLang(n.lang)}
        >
          {n.short}
        </button>
      ))}
    </div>
  );
}
