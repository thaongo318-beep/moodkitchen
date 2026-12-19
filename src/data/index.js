// Nơi gom toàn bộ dữ liệu của website. Thường KHÔNG cần sửa tệp này:
// hãy sửa các tệp .json nằm cạnh nó (xem HUONG-DAN-CHINH-SUA.md).
import vi from "../locales/vi.json";
import zhCN from "../locales/zh-CN.json";
import ingredients from "./ingredients.json";
import similarIngredients from "./similar-ingredients.json";
import moods from "./moods.json";
import weather from "./weather.json";
import categories from "./categories.json";
import colors from "./colors.json";

// Mỗi món là một tệp trong thư mục recipes/. Thứ tự món = thứ tự tên tệp (001-, 002-, ...).
const recipeFiles = import.meta.glob("./recipes/*.json", { eager: true, import: "default" });

export const RECIPES = Object.keys(recipeFiles)
  .sort()
  .map((file) => recipeFiles[file]);
export const RECIPES_BY_ID = Object.fromEntries(RECIPES.map((r) => [r.id, r]));

export const INGREDIENTS = ingredients;
export const INGREDIENTS_BY_ID = Object.fromEntries(ingredients.map((i) => [i.id, i]));
export const SIMILAR_INGREDIENTS = similarIngredients;

export const MOODS = moods;
export const WEATHER = weather.weather;
export const SEASON_NAMES = weather.seasons;

export const CUISINES = categories.cuisines;
export const DISH_TYPES = categories.dishTypes;
export const DIFFICULTY = categories.difficulty;
export const COST = categories.cost;
export const TOOLS = categories.tools;
export const TRAITS = categories.traits;
export const ALLERGENS = categories.allergens;
export const TIME_OPTIONS = categories.timeOptions;

export const COLORS = colors.colors;
export const COLORS_BY_ID = Object.fromEntries(colors.colors.map((c) => [c.id, c]));
export const COLOR_WISHES = colors.wishes;

export const DICTIONARIES = { vi, zh: zhCN };
