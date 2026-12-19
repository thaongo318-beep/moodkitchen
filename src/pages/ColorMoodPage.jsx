import { useMemo } from "react";
import { useSearchParams } from "react-router";
import {
  RotateCcw as RotateCcwIcon,
} from "lucide-react";
import { COLORS_BY_ID, COLOR_WISHES, MOODS, TIME_OPTIONS, WEATHER } from "../data/index.js";
import { Chip } from "../components/Chip.jsx";
import { ColorCircles, ColorMeanings, ColorReference, ColorResults } from "../components/ColorMood.jsx";
import { MOOD_ICONS, WEATHER_ICONS } from "../components/iconMaps.js";
import { useLang } from "../i18n/LanguageContext.jsx";
import { colorChoiceToParams, hasColorChoice, paramsToColorChoice } from "../lib/colorMood.js";

export function ColorMoodPage() {
  let {
      t: e,
      l
    } = useLang(),
    [n, r] = useSearchParams(),
    i = useMemo(() => paramsToColorChoice(n), [n]),
    a = e => r(colorChoiceToParams({
      ...i,
      ...e
    }), {
      replace: true
    });
  return <div className="color-page"><h1>{e("color.title")}</h1><p className="lead">{e("color.intro")}</p><fieldset className="block"><legend>{e("color.pick")}</legend><ColorCircles value={i.colors} onChange={e => a({
        colors: e
      })} /><ColorMeanings colors={i.colors} /></fieldset><fieldset className="block"><legend>{e("color.moodNow")}{" "}<small>{e("common.optional")}</small></legend><div className="chips">{MOODS.map(e => <Chip key={e.id} label={l(e.label)} icon={MOOD_ICONS[e.id]} selected={i.mood === e.id} onClick={() => a({
          mood: i.mood === e.id ? undefined : e.id
        })} />)}</div></fieldset><fieldset className="block"><legend>{e("color.wish")}{" "}<small>{e("common.optional")}</small></legend><div className="chips">{COLOR_WISHES.map(e => <Chip key={e.id} label={l(e.label)} selected={i.wish === e.id} onClick={() => a({
          wish: i.wish === e.id ? undefined : e.id
        })} />)}</div>{i.wish && <p className="hint">{e("color.wishColors", {
          list: COLOR_WISHES.find(e => e.id === i.wish).colors.map(e => l(COLORS_BY_ID[e].name)).join(e("color.sep"))
        })}</p>}</fieldset><div className="two-blocks"><fieldset className="block"><legend>{e("home.weather")}{" "}<small>{e("common.optional")}</small></legend><div className="chips">{WEATHER.map(e => <Chip key={e.id} label={l(e.label)} icon={WEATHER_ICONS[e.id]} selected={i.weather === e.id} onClick={() => a({
            weather: i.weather === e.id ? undefined : e.id
          })} />)}</div></fieldset><fieldset className="block"><legend>{e("search.time")}{" "}<small>{e("common.optional")}</small></legend><div className="chips">{TIME_OPTIONS.map(t => <Chip key={t} label={e("home.timeOption", {
            n: t
          })} selected={i.time === t} onClick={() => a({
            time: i.time === t ? undefined : t
          })} />)}</div></fieldset></div><div className="actions">{hasColorChoice(i) && <button type="button" className="btn ghost" onClick={() => r(new URLSearchParams(), {
        replace: true
      })}><RotateCcwIcon size={18} aria-hidden />{" "}{e("color.clear")}</button>}</div><p className="disclaimer">{e("color.disclaimer")}</p><ColorResults choice={i} /><ColorReference /></div>;
}
