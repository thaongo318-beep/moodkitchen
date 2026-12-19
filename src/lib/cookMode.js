export function secondsToMinutesText(e, t) {
  return t("common.minutes", {
    n: Math.max(1, Math.round(e / 60)),
  });
}
export function newTimer(e, t) {
  return {
    step: e,
    durationSec: t,
    endAt: null,
    leftSec: t,
    done: false,
  };
}
export function secondsLeft(e, t) {
  return e.endAt === null
    ? e.leftSec
    : Math.max(0, Math.ceil((e.endAt - t) / 1e3));
}
export function startTimer(e, t) {
  if (e.endAt !== null) return e;
  let n = e.done || e.leftSec <= 0 ? e.durationSec : e.leftSec;
  return {
    ...e,
    endAt: t + n * 1e3,
    leftSec: n,
    done: false,
  };
}
export function pauseTimer(e, t) {
  return e.endAt === null
    ? e
    : {
        ...e,
        endAt: null,
        leftSec: secondsLeft(e, t),
      };
}
export function resetTimer(e) {
  return {
    ...e,
    endAt: null,
    leftSec: e.durationSec,
    done: false,
  };
}
export function tickTimers(e, t) {
  let n = [],
    r = e.map((e) => {
      if (e.endAt !== null && e.endAt <= t) {
        let t = {
          ...e,
          endAt: null,
          leftSec: 0,
          done: true,
        };
        return (n.push(t), t);
      }
      return e;
    });
  return {
    timers: n.length ? r : e,
    finished: n,
  };
}
export function formatClock(e) {
  let t = Math.max(0, Math.round(e)),
    n = Math.floor(t / 3600),
    r = Math.floor((t % 3600) / 60),
    i = t % 60,
    a = (e) => String(e).padStart(2, "0");
  return n ? `${n}:${a(r)}:${a(i)}` : `${r}:${a(i)}`;
}
export const EMPTY_COOK_STATE = {
  version: "original",
  current: 0,
  doneSteps: [],
  readyIngredients: [],
  timers: [],
};
const cleanIndexList = (e) =>
  Array.isArray(e) ? e.filter((e) => Number.isInteger(e) && e >= 0) : [];
function sanitizeCookState(e, t) {
  if (typeof e != "object" || !e) return EMPTY_COOK_STATE;
  let n = e,
    r = Array.isArray(n.timers)
      ? n.timers.filter(
          (e) =>
            typeof e == "object" &&
            !!e &&
            Number.isInteger(e.step) &&
            typeof e.durationSec == "number" &&
            typeof e.leftSec == "number",
        )
      : [];
  return {
    version: n.version === "mine" ? "mine" : "original",
    current: Number.isInteger(n.current)
      ? Math.min(Math.max(0, n.current), Math.max(0, t - 1))
      : 0,
    doneSteps: cleanIndexList(n.doneSteps).filter((e) => e < t),
    readyIngredients: cleanIndexList(n.readyIngredients),
    timers: r.map((e) => ({
      step: e.step,
      durationSec: e.durationSec,
      endAt: typeof e.endAt == "number" ? e.endAt : null,
      leftSec: e.leftSec,
      done: !!e.done,
    })),
  };
}
export function toggleIndex(e, t) {
  return e.includes(t)
    ? e.filter((e) => e !== t)
    : [...e, t].sort((e, t) => e - t);
}
export const cookStorageKey = (e) => `mk-cook-${e}`;
export function loadCookState(e, t) {
  try {
    let n = sessionStorage.getItem(cookStorageKey(e));
    return n ? sanitizeCookState(JSON.parse(n), t) : EMPTY_COOK_STATE;
  } catch {
    return EMPTY_COOK_STATE;
  }
}
export function playBeep(e) {
  if (e)
    try {
      for (let t = 0; t < 3; t++) {
        let n = e.createOscillator(),
          r = e.createGain();
        ((n.frequency.value = 880),
          (r.gain.value = 0.25),
          n.connect(r).connect(e.destination));
        let i = e.currentTime + t * 0.35;
        (n.start(i), n.stop(i + 0.2));
      }
    } catch {}
}
