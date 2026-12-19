import {
  Activity,
  CalendarDays,
  CheckCircle2,
  Flame,
  Plus,
  ShoppingCart,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type {
  DietType,
  Dish,
  GroceryItem,
  MacroMode,
  MacroNutrition,
  SpiceLevel,
} from '../types/culinary';
import {
  buildAutoBalancedWeek,
  collectWeeklyGroceryItems,
  computeDayNutrition,
  createEmptyWeekPlan,
  getTodayDateKey,
  MEAL_SLOTS,
  sumMacros,
  WEEKDAYS,
  type MealSlotKey,
  type NutritionLogEntry,
  type WeekdayKey,
  type WeeklyMealPlan,
} from '../utils/mealPlanner';
import { adaptDish } from '../utils/recipeEngine';
import { MacroToggleBar } from './MacroToggleBar';

interface MealPlannerViewProps {
  dishes: Dish[];
  plan: WeeklyMealPlan;
  onChangePlan: (next: WeeklyMealPlan) => void;
  dailyTargets: MacroNutrition;
  onChangeTargets: (next: MacroNutrition) => void;
  nutritionLogs: NutritionLogEntry[];
  onLogDishToday: (dish: Dish) => void;
  onRemoveLog: (id: string) => void;
  macroMode: MacroMode;
  onChangeMacro: (m: MacroMode) => void;
  spiceLevel: SpiceLevel;
  onChangeSpice: (s: SpiceLevel) => void;
  onSelectDish: (dish: Dish) => void;
  onAddToGrocery: (items: Omit<GroceryItem, 'id' | 'checked'>[]) => void;
}

const SLOT_LABELS: Record<MealSlotKey, string> = {
  breakfast: '☀️ Breakfast',
  lunch: '🍛 Lunch',
  dinner: '🌙 Dinner',
};

export function MealPlannerView({
  dishes,
  plan,
  onChangePlan,
  dailyTargets,
  onChangeTargets,
  nutritionLogs,
  onLogDishToday,
  onRemoveLog,
  macroMode,
  onChangeMacro,
  spiceLevel,
  onChangeSpice,
  onSelectDish,
  onAddToGrocery,
}: MealPlannerViewProps) {
  const [selectedDiet, setSelectedDiet] = useState<DietType | 'All'>('All');
  const [quickPickDishId, setQuickPickDishId] = useState<string>(dishes[0]?.id ?? '');
  const [exportedGrocery, setExportedGrocery] = useState(false);

  const dishMap = useMemo(() => new Map(dishes.map((d) => [d.id, d])), [dishes]);
  const todayKey = getTodayDateKey();

  const todayLogs = useMemo(
    () => nutritionLogs.filter((l) => l.dateKey === todayKey),
    [nutritionLogs, todayKey],
  );
  const todayTotals = useMemo(
    () => sumMacros(todayLogs.map((l) => l.macros)),
    [todayLogs],
  );

  const filteredPickerDishes = useMemo(
    () => (selectedDiet === 'All' ? dishes : dishes.filter((d) => d.diet === selectedDiet)),
    [dishes, selectedDiet],
  );

  const assignSlot = (day: WeekdayKey, slot: MealSlotKey, dishId: string) => {
    const next: WeeklyMealPlan = {
      ...plan,
      [day]: {
        ...(plan[day] ?? {}),
        [slot]: dishId || undefined,
      },
    };
    onChangePlan(next);
  };

  const handleExportWeekGrocery = () => {
    const items = collectWeeklyGroceryItems({ plan, dishMap, macroMode, spiceLevel });
    if (items.length === 0) return;
    onAddToGrocery(items);
    setExportedGrocery(true);
    window.setTimeout(() => setExportedGrocery(false), 2400);
  };

  const plannedMealsCount = WEEKDAYS.reduce(
    (sum, d) => sum + MEAL_SLOTS.filter((s) => Boolean(plan[d]?.[s])).length,
    0,
  );

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="rounded-3xl border border-stone-800/90 bg-gradient-to-br from-stone-900 via-stone-950 to-stone-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/30 bg-orange-500/15 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-orange-300">
              <CalendarDays className="h-3.5 w-3.5" />
              7-Day Meal Planner &amp; Nutrition Tracker
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-50">
              Plan Your Week, Track Daily Macros &amp; Export One Grocery List
            </h1>
            <p className="text-xs sm:text-sm text-stone-400">
              Auto-fill a balanced Indian &amp; Global week, switch Protein / Carbs / Mix macros live, log daily meals, and push all week ingredients to your Grocery Drawer in one click.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onChangePlan(buildAutoBalancedWeek(dishes, selectedDiet))}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-3.5 py-2 text-xs font-extrabold text-stone-950 hover:brightness-110 cursor-pointer"
            >
              <Wand2 className="h-3.5 w-3.5" />
              Auto-Fill Balanced Week
            </button>
            <button
              type="button"
              disabled={plannedMealsCount === 0}
              onClick={handleExportWeekGrocery}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-40 cursor-pointer"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              {exportedGrocery
                ? 'Exported Week to Grocery!'
                : `Export Week Grocery (${plannedMealsCount})`}
            </button>
            {plannedMealsCount > 0 && (
              <button
                type="button"
                onClick={() => onChangePlan(createEmptyWeekPlan())}
                className="inline-flex items-center gap-1 rounded-xl border border-stone-700 px-3 py-2 text-xs text-stone-300 hover:text-rose-300 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear Week
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-stone-800/80 pt-4">
          <MacroToggleBar
            macroMode={macroMode}
            onChangeMacro={onChangeMacro}
            spiceLevel={spiceLevel}
            onChangeSpice={onChangeSpice}
            compact
          />
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'Veg', 'Vegan', 'Non-Veg', 'Eggetarian'] as const).map((df) => (
              <button
                key={df}
                type="button"
                onClick={() => setSelectedDiet(df)}
                className={`rounded-xl px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                  selectedDiet === df
                    ? 'bg-orange-500 text-stone-950'
                    : 'border border-stone-800 bg-stone-950 text-stone-300 hover:bg-stone-800'
                }`}
              >
                {df}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Today's Live Nutrition Tracker */}
      <section className="rounded-3xl border border-stone-800/90 bg-stone-900/60 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-stone-100 flex items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-400" />
              Today&apos;s Nutrition Tracker ({todayKey})
            </h2>
            <p className="text-xs text-stone-400">
              Log any dish below or from inside its recipe view to track calories, protein, carbs, fat &amp; fiber.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={quickPickDishId}
              onChange={(e) => setQuickPickDishId(e.target.value)}
              aria-label="Choose dish to log today"
              className="rounded-xl border border-stone-700 bg-stone-950 px-3 py-1.5 text-xs text-stone-100 max-w-[220px]"
            >
              {filteredPickerDishes.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                const dish = dishMap.get(quickPickDishId);
                if (dish) onLogDishToday(dish);
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-bold text-stone-950 hover:bg-emerald-400 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Log Meal
            </button>
          </div>
        </div>

        {/* 5 Macro Progress Bars */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {(
            [
              ['Calories', todayTotals.calories, dailyTargets.calories, 'kcal', 'bg-orange-500', 'calories'],
              ['Protein', todayTotals.proteinG, dailyTargets.proteinG, 'g', 'bg-emerald-500', 'proteinG'],
              ['Carbs', todayTotals.carbsG, dailyTargets.carbsG, 'g', 'bg-amber-400', 'carbsG'],
              ['Fat', todayTotals.fatG, dailyTargets.fatG, 'g', 'bg-rose-400', 'fatG'],
              ['Fiber', todayTotals.fiberG, dailyTargets.fiberG, 'g', 'bg-sky-400', 'fiberG'],
            ] as const
          ).map(([label, val, target, unit, barClass, key]) => {
            const pct = target > 0 ? Math.min(100, Math.round((val / target) * 100)) : 0;
            return (
              <div
                key={label}
                className="rounded-2xl border border-stone-800 bg-stone-950/75 p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-stone-200">{label}</span>
                  <span className="text-stone-400">{pct}%</span>
                </div>
                <div className="text-sm font-extrabold text-stone-50">
                  {val}
                  <span className="text-[11px] font-normal text-stone-400">
                    {' '}
                    / {target}
                    {unit}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-stone-800 overflow-hidden">
                  <div className={`h-full rounded-full ${barClass}`} style={{ width: `${pct}%` }} />
                </div>
                <input
                  type="number"
                  min={1}
                  value={target}
                  onChange={(e) => {
                    const num = Math.max(1, Number(e.target.value) || 1);
                    onChangeTargets({ ...dailyTargets, [key]: num });
                  }}
                  aria-label={`${label} daily target`}
                  className="w-full rounded border border-stone-800 bg-stone-900 px-1.5 py-0.5 text-[10px] text-stone-400"
                />
              </div>
            );
          })}
        </div>

        {todayLogs.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {todayLogs.map((log) => (
              <span
                key={log.id}
                className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] text-emerald-200"
              >
                <CheckCircle2 className="h-3 w-3" />
                <strong>{log.dishName}</strong> ({log.macros.calories} kcal · {log.macros.proteinG}g P)
                <button
                  type="button"
                  onClick={() => onRemoveLog(log.id)}
                  aria-label={`Remove ${log.dishName}`}
                  className="text-stone-400 hover:text-rose-300 cursor-pointer"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </section>

      {/* 7-Day Meal Matrix */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
        {WEEKDAYS.map((day) => {
          const dayNutrition = computeDayNutrition({
            day,
            plan,
            dishMap,
            macroMode,
            spiceLevel,
          });
          return (
            <div
              key={day}
              className="rounded-2xl border border-stone-800/90 bg-stone-900/70 p-3 flex flex-col justify-between space-y-3"
            >
              <div className="flex items-center justify-between border-b border-stone-800 pb-2">
                <span className="font-display text-base font-bold text-stone-100">{day}</span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-orange-300">
                  <Flame className="h-3 w-3" />
                  {dayNutrition.calories} kcal
                </span>
              </div>

              <div className="space-y-2.5 flex-1">
                {MEAL_SLOTS.map((slot) => {
                  const chosenId = plan[day]?.[slot] ?? '';
                  const chosenDish = chosenId ? dishMap.get(chosenId) : undefined;
                  const adapted = chosenDish
                    ? adaptDish(chosenDish, macroMode, chosenDish.baseServings, spiceLevel)
                    : null;

                  return (
                    <div key={slot} className="space-y-1">
                      <label className="block text-[10px] font-bold text-stone-400">
                        {SLOT_LABELS[slot]}
                      </label>
                      <select
                        value={chosenId}
                        onChange={(e) => assignSlot(day, slot, e.target.value)}
                        className="w-full rounded-lg border border-stone-800 bg-stone-950 px-2 py-1.5 text-[11px] text-stone-100 focus:border-orange-500 focus:outline-none"
                      >
                        <option value="">— Select dish —</option>
                        {filteredPickerDishes.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name}
                          </option>
                        ))}
                      </select>
                      {chosenDish && adapted && (
                        <div className="flex items-center justify-between gap-1 text-[10px]">
                          <span className="text-emerald-300">
                            {adapted.macrosPerServing.proteinG}g P · {adapted.macrosPerServing.carbsG}g C
                          </span>
                          <button
                            type="button"
                            onClick={() => onSelectDish(chosenDish)}
                            className="inline-flex items-center gap-0.5 font-semibold text-orange-300 hover:underline cursor-pointer"
                          >
                            <Sparkles className="h-2.5 w-2.5" />
                            Cook
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-stone-800/80 pt-2 text-[10px] text-stone-400 flex justify-between">
                <span>P: {dayNutrition.proteinG}g</span>
                <span>C: {dayNutrition.carbsG}g</span>
                <span>F: {dayNutrition.fatG}g</span>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
