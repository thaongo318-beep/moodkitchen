import { RECIPES } from "../data/index.js";

const NOTEBOOK_STORAGE_KEY = "mk-notebook";
const EMPTY_NOTEBOOK = {
  version: 1,
  saved: {},
  collections: [],
  copies: {},
  kept: {},
};
const isPlainObject = (e) => typeof e == "object" && !!e && !Array.isArray(e);
const cleanText = (e, t = 5e3) => (typeof e == "string" ? e.slice(0, t) : "");
function sanitizeNotebook(e, t) {
  if (!isPlainObject(e) || e.version !== 1 || !isPlainObject(e.saved))
    return null;
  let n = [],
    r = new Set();
  if (Array.isArray(e.collections))
    for (let t of e.collections) {
      if (!isPlainObject(t)) continue;
      let e = cleanText(t.id, 40),
        i = cleanText(t.name, 40).trim();
      e &&
        i &&
        !r.has(e) &&
        (r.add(e),
        n.push({
          id: e,
          name: i,
        }));
    }
  let i = {};
  for (let [n, a] of Object.entries(e.saved))
    t.has(n) &&
      isPlainObject(a) &&
      (i[n] = {
        savedAt: cleanText(a.savedAt, 40) || new Date(0).toISOString(),
        note: cleanText(a.note),
        collections: Array.isArray(a.collections)
          ? [
              ...new Set(
                a.collections.filter((e) => typeof e == "string" && r.has(e)),
              ),
            ]
          : [],
      });
  let a = {};
  if (isPlainObject(e.kept))
    for (let [n, o] of Object.entries(e.kept)) {
      if (!t.has(n) || i[n] || !isPlainObject(o)) continue;
      let e = {
        note: cleanText(o.note),
        collections: Array.isArray(o.collections)
          ? [
              ...new Set(
                o.collections.filter((e) => typeof e == "string" && r.has(e)),
              ),
            ]
          : [],
      };
      (e.note.trim() || e.collections.length) && (a[n] = e);
    }
  let o = {};
  if (isPlainObject(e.copies))
    for (let [n, r] of Object.entries(e.copies))
      t.has(n) &&
        isPlainObject(r) &&
        (o[n] = {
          title: cleanText(r.title, 200),
          ingredients: cleanText(r.ingredients),
          steps: cleanText(r.steps, 2e4),
          lang: r.lang === "zh" ? "zh" : "vi",
          updatedAt: cleanText(r.updatedAt, 40),
        });
  return {
    version: 1,
    saved: i,
    collections: n,
    copies: o,
    kept: a,
  };
}
export function loadNotebook(e) {
  try {
    let n = localStorage.getItem(NOTEBOOK_STORAGE_KEY);
    return n
      ? {
          notebook: sanitizeNotebook(JSON.parse(n), e) ?? EMPTY_NOTEBOOK,
          storageOk: true,
        }
      : {
          notebook: EMPTY_NOTEBOOK,
          storageOk: true,
        };
  } catch {
    return {
      notebook: EMPTY_NOTEBOOK,
      storageOk: false,
    };
  }
}
export function storeNotebook(e) {
  try {
    return (
      localStorage.setItem(NOTEBOOK_STORAGE_KEY, JSON.stringify(e)),
      true
    );
  } catch {
    return false;
  }
}
export function ensureSaved(e, t, n) {
  if (e.saved[t]) return e;
  let a = e.kept[t],
    o = new Set(e.collections.map((e) => e.id)),
    s = {
      ...e.kept,
    };
  return (
    delete s[t],
    {
      ...e,
      kept: s,
      saved: {
        ...e.saved,
        [t]: {
          savedAt: n,
          note: (a == null ? undefined : a.note) ?? "",
          collections: ((a == null ? undefined : a.collections) ?? []).filter(
            (e) => o.has(e),
          ),
        },
      },
    }
  );
}
export function removeSaved(e, t) {
  let n = e.saved[t];
  if (!n) return e;
  let r = {
    ...e.saved,
  };
  delete r[t];
  let i = {
    ...e.kept,
  };
  return (
    (n.note.trim() || n.collections.length) &&
      (i[t] = {
        note: n.note,
        collections: n.collections,
      }),
    {
      ...e,
      saved: r,
      kept: i,
    }
  );
}
export function setNote(e, t, n, r) {
  let i = ensureSaved(e, t, r);
  return {
    ...i,
    saved: {
      ...i.saved,
      [t]: {
        ...i.saved[t],
        note: n.slice(0, 5e3),
      },
    },
  };
}
function cleanCollectionName(e) {
  return e.replace(/\s+/g, " ").trim().slice(0, 40);
}
function findCollectionByName(e, t) {
  let n = cleanCollectionName(t).toLocaleLowerCase();
  return e.collections.find((e) => e.name.toLocaleLowerCase() === n);
}
export function addCollection(e, t, n) {
  let r = cleanCollectionName(t);
  if (!r)
    return {
      notebook: e,
      id: null,
    };
  let i = findCollectionByName(e, r);
  return i
    ? {
        notebook: e,
        id: i.id,
      }
    : {
        notebook: {
          ...e,
          collections: [
            ...e.collections,
            {
              id: n,
              name: r,
            },
          ],
        },
        id: n,
      };
}
export function renameCollection(e, t, n) {
  let r = cleanCollectionName(n),
    i = findCollectionByName(e, r);
  return !r || (i && i.id !== t)
    ? e
    : {
        ...e,
        collections: e.collections.map((e) =>
          e.id === t
            ? {
                ...e,
                name: r,
              }
            : e,
        ),
      };
}
export function deleteCollection(e, t) {
  let n = {};
  for (let [r, i] of Object.entries(e.saved))
    n[r] = {
      ...i,
      collections: i.collections.filter((e) => e !== t),
    };
  let r = {};
  for (let [n, i] of Object.entries(e.kept))
    r[n] = {
      ...i,
      collections: i.collections.filter((e) => e !== t),
    };
  return {
    ...e,
    saved: n,
    kept: r,
    collections: e.collections.filter((e) => e.id !== t),
  };
}
export function setRecipeInCollection(e, t, n, r, i) {
  if (!e.collections.some((e) => e.id === n)) return e;
  let a = ensureSaved(e, t, i),
    o = a.saved[t],
    s = r
      ? o.collections.includes(n)
        ? o.collections
        : [...o.collections, n]
      : o.collections.filter((e) => e !== n);
  return {
    ...a,
    saved: {
      ...a.saved,
      [t]: {
        ...o,
        collections: s,
      },
    },
  };
}
export function saveMyCopy(e, t, n, r) {
  let i = ensureSaved(e, t, r);
  return {
    ...i,
    copies: {
      ...i.copies,
      [t]: {
        title: n.title.slice(0, 200),
        ingredients: n.ingredients.slice(0, 5e3),
        steps: n.steps.slice(0, 2e4),
        lang: n.lang,
        updatedAt: r,
      },
    },
  };
}
export function deleteMyCopy(e, t) {
  if (!e.copies[t]) return e;
  let n = {
    ...e.copies,
  };
  return (
    delete n[t],
    {
      ...e,
      copies: n,
    }
  );
}
export function splitLines(e) {
  return e
    .split(/\r?\n/)
    .map((e) => e.trim())
    .filter(Boolean);
}
export function exportNotebookJson(e) {
  return JSON.stringify(
    {
      app: "MoodKitchen",
      exportedAt: new Date().toISOString(),
      ...e,
    },
    null,
    2,
  );
}
export function importNotebookJson(e, t) {
  try {
    let n = JSON.parse(e);
    return !isPlainObject(n) || n.app !== "MoodKitchen"
      ? null
      : sanitizeNotebook(n, t);
  } catch {
    return null;
  }
}
export function newCollectionId() {
  return "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}
export const KNOWN_RECIPE_IDS = new Set(RECIPES.map((e) => e.id));
