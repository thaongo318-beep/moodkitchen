import { Sun as SunIcon } from "lucide-react";
import { useWakeLock } from "../context/WakeLockContext.jsx";
import { useLang } from "../i18n/LanguageContext.jsx";

export function WakeLockToggle({ compact: e = false }) {
  let { t } = useLang(),
    { state, toggle } = useWakeLock(),
    i = state === "on",
    a =
      state === "on"
        ? t("wake.on")
        : state === "pending"
          ? t("wake.pending")
          : state === "failed"
            ? t("wake.failed")
            : state === "unsupported"
              ? t("wake.unsupported")
              : "";
  return (
    <div className={`wake${e ? " compact" : ""}`}>
      <button
        type="button"
        role="switch"
        aria-checked={i}
        className={`btn small wake-btn ${i ? "primary" : "ghost"}`}
        disabled={state === "unsupported"}
        onClick={toggle}
      >
        <SunIcon size={16} aria-hidden /> {t("wake.label")}
        <span className="wake-state">
          {t(i ? "wake.stateOn" : "wake.stateOff")}
        </span>
      </button>
      <p className={`wake-msg ${state}`} role="status" aria-live="polite">
        {a}
      </p>
    </div>
  );
}
