import { useEffect } from "react";
import { useNotebook } from "../context/NotebookContext.jsx";
import { useLang } from "../i18n/LanguageContext.jsx";

export function UnsavedToast() {
  let { t: e } = useLang(),
    t = useNotebook(),
    n = t.justUnsaved,
    { dismissUnsaved } = t;
  return (
    useEffect(() => {
      if (!n) return;
      let e = window.setTimeout(dismissUnsaved, 6e3);
      return () => window.clearTimeout(e);
    }, [n, dismissUnsaved]),
    (
      <div className="toast-area" role="status" aria-live="polite">
        {n && (
          <div className="toast">
            <span>{e("nb.unsavedMsg")}</span>
            <button
              type="button"
              className="btn small"
              onClick={() => {
                (t.save(n), t.dismissUnsaved());
              }}
            >
              {e("nb.saveAgain")}
            </button>
            <button
              type="button"
              className="linklike"
              aria-label={e("nb.closeMsg")}
              onClick={t.dismissUnsaved}
            >
              ✕
            </button>
          </div>
        )}
      </div>
    )
  );
}
