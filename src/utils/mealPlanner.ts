import type {
  DietType,
  Dish,
  GroceryItem,
  MacroMode,
  MacroNutrition,
  SpiceLevel,
} from '../types/culinary';
import { adaptDish } from './recipeEngine';

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
export type WeekdayKey = (typeof WEEKDAYS)[number];

export const MEAL_SLOTS = ['breakfast', 'lunch', 'dinner'] as const;
export type MealSlotKey = (typeof MEAL_SLOTS)[number];

export type WeeklyMealPlan = Record<WeekdayKey, Partial<Record<MealSlotKey, string>>>;

export interface NutritionLogEntry {
  id: string;
  dateKey: string;
  dishId: string;
  dishName: string;
  servings: number;
  macroMode: MacroMode;
  macros: MacroNutrition;
  timestamp: number;
}

export const DEFAULT_DAILY_TARGETS: MacroNutrition = {
  calories: 2100,
  proteinG: 110,
  carbsG: 230,
  fatG: 65,
  fiberG: 32,
};

export function getTodayDateKey(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function createEmptyWeekPlan(): WeeklyMealPlan {
  return {
    Mon: {},
    Tue: {},
    Wed: {},
    Thu: {},
    Fri: {},
    Sat: {},
    Sun: {},
  };
}

export function readWeekPlan(userId: string): WeeklyMealPlan {
  try {
    const raw = localStorage.getItem(`ek_meal_plan_${userId}`);
    if (!raw) return createEmptyWeekPlan();
    const parsed = JSON.parse(raw) as Partial<WeeklyMealPlan>;
    return { ...createEmptyWeekPlan(), ...parsed };
  } catch {
    return createEmptyWeekPlan();
  }
}

export function saveWeekPlan(userId: string, plan: WeeklyMealPlan): void {
  try {
    localStorage.setItem(`ek_meal_plan_${userId}`, JSON.stringify(plan));
  } catch {
    // Ignore storage quota restrictions
  }
}

export function readNutritionTargets(userId: string): MacroNutrition {
  try {
    const raw = localStorage.getItem(`ek_nutrition_targets_${userId}`);
    if (!raw) return DEFAULT_DAILY_TARGETS;
    return { ...DEFAULT_DAILY_TARGETS, ...(JSON.parse(raw) as Partial<MacroNutrition>) };
  } catch {
    return DEFAULT_DAILY_TARGETS;
  }
}

export function saveNutritionTargets(userId: string, targets: MacroNutrition): void {
  try {
    localStorage.setItem(`ek_nutrition_targets_${userId}`, JSON.stringify(targets));
  } catch {
    // Ignore storage quota restrictions
  }
}

export function readNutritionLogs(userId: string): NutritionLogEntry[] {
  try {
    const raw = localStorage.getItem(`ek_nutrition_logs_${userId}`);
    return raw ? (JSON.parse(raw) as NutritionLogEntry[]) : [];
  } catch {
    return [];
  }
}

export function appendNutritionLog(
  userId: string,
  entry: Omit<NutritionLogEntry, 'id' | 'timestamp'>,
): NutritionLogEntry[] {
  const nextItem: NutritionLogEntry = {
    ...entry,
    id: `nl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: Date.now(),
  };
  const next = [nextItem, ...readNutritionLogs(userId)].slice(0, 200);
  try {
    localStorage.setItem(`ek_nutrition_logs_${userId}`, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
  return next;
}

export function removeNutritionLog(userId: string, logId: string): NutritionLogEntry[] {
  const next = readNutritionLogs(userId).filter((l) => l.id !== logId);
  try {
    localStorage.setItem(`ek_nutrition_logs_${userId}`, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
  return next;
}

export function sumMacros(items: MacroNutrition[]): MacroNutrition {
  return items.reduce<MacroNutrition>(
    (acc, m) => ({
      calories: acc.calories + (m.calories || 0),
      proteinG: acc.proteinG + (m.proteinG || 0),
      carbsG: acc.carbsG + (m.carbsG || 0),
      fatG: acc.fatG + (m.fatG || 0),
      fiberG: acc.fiberG + (m.fiberG || 0),
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0 },
  );
}

export function computeDayNutrition(params: {
  day: WeekdayKey;
  plan: WeeklyMealPlan;
  dishMap: Map<string, Dish>;
  macroMode: MacroMode;
  spiceLevel: SpiceLevel;
}): MacroNutrition {
  const dayPlan = params.plan[params.day] ?? {};
  const slotMacros: MacroNutrition[] = [];
  for (const slot of MEAL_SLOTS) {
    const id = dayPlan[slot];
    if (!id) continue;
    const dish = params.dishMap.get(id);
    if (!dish) continue;
    slotMacros.push(adaptDish(dish, params.macroMode, dish.baseServings, params.spiceLevel).macrosPerServing);
  }
  return sumMacros(slotMacros);
}

export function buildAutoBalancedWeek(
  dishes: Dish[],
  dietFilter: DietType | 'All' = 'All',
): WeeklyMealPlan {
  const pool =
    dietFilter === 'All' ? dishes : dishes.filter((d) => d.diet === dietFilter);
  const source = pool.length > 0 ? pool : dishes;
  const plan = createEmptyWeekPlan();
  if (source.length === 0) return plan;

  const breakfastPool = source.filter(
    (d) =>
      /dosa|dhokla|misal|bhakri|falafel|taco/i.test(d.name) || d.prepMinutes + d.cookMinutes <= 40,
  );
  const bList = breakfastPool.length > 0 ? breakfastPool : source;

  WEEKDAYS.forEach((day, dIdx) => {
    plan[day] = {
      breakfast: bList[dIdx % bList.length].id,
      lunch: source[(dIdx * 2 + 1) % source.length].id,
      dinner: source[(dIdx * 2 + 3) % source.length].id,
    };
  });
  return plan;
}

export function collectWeeklyGroceryItems(params: {
  plan: WeeklyMealPlan;
  dishMap: Map<string, Dish>;
  macroMode: MacroMode;
  spiceLevel: SpiceLevel;
}): Omit<GroceryItem, 'id' | 'checked'>[] {
  const items: Omit<GroceryItem, 'id' | 'checked'>[] = [];
  for (const day of WEEKDAYS) {
    const daySlots = params.plan[day] ?? {};
    for (const slot of MEAL_SLOTS) {
      const id = daySlots[slot];
      if (!id) continue;
      const dish = params.dishMap.get(id);
      if (!dish) continue;
      const adapted = adaptDish(dish, params.macroMode, dish.baseServings, params.spiceLevel);
      for (const ing of adapted.ingredients) {
        items.push({
          name: ing.name,
          amountText: ing.displayAmount,
          category: ing.category,
          dishName: `${day} · ${dish.name}`,
        });
      }
    }
  }
  return items;
}
