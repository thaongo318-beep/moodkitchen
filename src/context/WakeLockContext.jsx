import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router";

const WakeLockContext = createContext(null);
const isWakeLockSupported = () => {
  return typeof navigator < "u" && "wakeLock" in navigator && typeof navigator.wakeLock?.request == "function";
};
export function WakeLockProvider({
  children
}) {
  let [t, n] = useState(() => isWakeLockSupported() ? "off" : "unsupported"),
    r = useRef(null),
    i = useRef(false),
    {
      pathname
    } = useLocation(),
    o = useCallback(async () => {
      if (!isWakeLockSupported()) return n("unsupported");
      n("pending");
      try {
        let e = await navigator.wakeLock.request("screen");
        if (!i.current) return await e.release().catch(() => {}), n("off");
        r.current = e, n("on"), e.addEventListener("release", () => {
          r.current === e && (r.current = null), n(i.current && document.visibilityState === "hidden" ? "pending" : "off"), document.visibilityState !== "hidden" && (i.current = false);
        });
      } catch {
        i.current = false, n("failed");
      }
    }, []),
    s = useCallback(() => {
      i.current = false;
      let e = r.current;
      r.current = null, e && e.release().catch(() => {}), n(e => e === "unsupported" ? e : "off");
    }, []);
  useEffect(() => {
    let e = () => {
      document.visibilityState === "visible" && i.current && !r.current && o();
    };
    return document.addEventListener("visibilitychange", e), () => document.removeEventListener("visibilitychange", e);
  }, [o]);
  let c = pathname.startsWith("/mon/");
  useEffect(() => {
    !c && i.current && s();
  }, [c, s]), useEffect(() => () => {
    var e;
    i.current = false, (e = r.current) == null || e.release().catch(() => {});
  }, []);
  let l = useMemo(() => ({
    state: t,
    toggle: () => {
      if (t === "on" || t === "pending") return s();
      i.current = true, o();
    }
  }), [t, s, o]);
  return <WakeLockContext.Provider value={l}>{children}</WakeLockContext.Provider>;
}
export function useWakeLock() {
  let e = useContext(WakeLockContext);
  if (!e) throw Error("useWakeLock must be used inside WakeLockProvider");
  return e;
}
