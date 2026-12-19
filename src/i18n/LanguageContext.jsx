import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DICTIONARIES } from "../data/index.js";

const LANG_STORAGE_KEY = "mk-lang";
function readInitialLang() {
  try {
    let e = localStorage.getItem(LANG_STORAGE_KEY);
    if (e === "vi" || e === "zh") return e;
  } catch {}
  return (typeof navigator < "u" ? navigator.language.toLowerCase() : "").startsWith("zh") ? "zh" : "vi";
}
const LanguageContext = createContext(null);
function fillTemplate(e, t) {
  return t ? e.replace(/\{(\w+)\}/g, (e, n) => {
    return String(t[n] ?? `{${n}}`);
  }) : e;
}
export function LanguageProvider({
  children
}) {
  let [t, n] = useState(readInitialLang);
  useEffect(() => {
    document.documentElement.lang = t === "zh" ? "zh-CN" : "vi", document.title = t === "zh" ? "MoodKitchen · 今天吃什么" : "MoodKitchen · Hôm nay ăn gì";
  }, [t]);
  let r = useCallback(e => {
      n(e);
      try {
        localStorage.setItem(LANG_STORAGE_KEY, e);
      } catch {}
    }, []),
    i = useMemo(() => ({
      lang: t,
      setLang: r,
      t: (e, n) => fillTemplate(DICTIONARIES[t][e], n),
      l: e => e[t]
    }), [t, r]);
  return <LanguageContext.Provider value={i}>{children}</LanguageContext.Provider>;
}
export function useLang() {
  let e = useContext(LanguageContext);
  if (!e) throw Error("useLang must be used inside LanguageProvider");
  return e;
}
