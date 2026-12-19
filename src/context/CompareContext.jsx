import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { RECIPES_BY_ID } from "../data/index.js";

const COMPARE_STORAGE_KEY = "mk-compare";
function parseCompareIds(e) {
  try {
    let t = JSON.parse(e == null ? "[]" : e);
    return Array.isArray(t) ? [...new Set(t.filter(e => typeof e == "string" && !!RECIPES_BY_ID[e]))].slice(0, 2) : [];
  } catch {
    return [];
  }
}
function addCompareId(e, t) {
  return e.includes(t) ? e : [...e, t].slice(-2);
}
const CompareContext = createContext(null);
export function CompareProvider({
  children
}) {
  let [t, n] = useState(() => {
    try {
      return parseCompareIds(localStorage.getItem(COMPARE_STORAGE_KEY));
    } catch {
      return [];
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(t));
    } catch {}
  }, [t]);
  let r = useMemo(() => ({
    ids: t,
    has: e => t.includes(e),
    toggle: e => n(t => t.includes(e) ? t.filter(t => t !== e) : addCompareId(t, e)),
    remove: e => n(t => t.filter(t => t !== e)),
    clear: () => n([])
  }), [t]);
  return <CompareContext.Provider value={r}>{children}</CompareContext.Provider>;
}
export function useCompare() {
  let e = useContext(CompareContext);
  if (!e) throw Error("useCompare must be used inside CompareProvider");
  return e;
}
