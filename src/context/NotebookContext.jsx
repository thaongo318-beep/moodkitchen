import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { KNOWN_RECIPE_IDS, addCollection, deleteCollection, deleteMyCopy, ensureSaved, loadNotebook, newCollectionId, removeSaved, renameCollection, saveMyCopy, setNote, setRecipeInCollection, storeNotebook } from "../lib/notebook.js";

const NotebookContext = createContext(null);
export function NotebookProvider({
  children
}) {
  let [t, n] = useState(() => loadNotebook(KNOWN_RECIPE_IDS)),
    {
      notebook
    } = t,
    i = useRef(true),
    [a, o] = useState(null),
    s = useCallback(() => o(null), []);
  useEffect(() => {
    if (i.current) {
      i.current = false;
      return;
    }
    let e = storeNotebook(notebook);
    n(t => t.storageOk === e ? t : {
      ...t,
      storageOk: e
    });
  }, [notebook]), useEffect(() => {
    let e = e => {
      e.key === "mk-notebook" && (n(loadNotebook(KNOWN_RECIPE_IDS)), i.current = true);
    };
    return window.addEventListener("storage", e), () => window.removeEventListener("storage", e);
  }, []);
  let c = useCallback(e => {
      n(t => {
        let n = e(t.notebook, new Date().toISOString());
        return n === t.notebook ? t : {
          ...t,
          notebook: n
        };
      });
    }, []),
    l = useMemo(() => ({
      notebook: notebook,
      storageOk: t.storageOk,
      recipeIds: KNOWN_RECIPE_IDS,
      isSaved: e => !!notebook.saved[e],
      save: e => c((t, n) => ensureSaved(t, e, n)),
      unsave: e => {
        notebook.saved[e] && (c(t => removeSaved(t, e)), o(e));
      },
      justUnsaved: a,
      dismissUnsaved: s,
      setNote: (e, t) => c((n, r) => setNote(n, e, t, r)),
      addCollection: e => {
        let t = addCollection(notebook, e, newCollectionId());
        return t.id && c(n => addCollection(n, e, t.id).notebook), t.id;
      },
      renameCollection: (e, t) => c(n => renameCollection(n, e, t)),
      deleteCollection: e => c(t => deleteCollection(t, e)),
      setInCollection: (e, t, n) => c((r, i) => setRecipeInCollection(r, e, t, n, i)),
      writeCopy: (e, t) => c((n, r) => saveMyCopy(n, e, t, r)),
      restoreOriginal: e => c(t => deleteMyCopy(t, e)),
      replaceAll: e => c(() => e)
    }), [notebook, t.storageOk, c, a, s]);
  return <NotebookContext.Provider value={l}>{children}</NotebookContext.Provider>;
}
export function useNotebook() {
  let e = useContext(NotebookContext);
  if (!e) throw Error("useNotebook must be used inside NotebookProvider");
  return e;
}
