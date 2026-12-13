import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  ChefHat,
  Flame,
  Plus,
  Search,
  ShoppingCart,
  Sparkles,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  PANTRY_CATALOG,
  PANTRY_CATEGORIES,
  PANTRY_PRESETS,
} from '../data/pantryCatalog';
import type {
  DietType,
  Dish,
  GroceryItem,
  MacroMode,
  PantryCategoryId,
  SpiceLevel,
} from '../types/culinary';
import { getDishArtworkDataUri } from '../utils/dishArtwork';
import { matchDishesWithPantry, type ReadinessTier } from '../utils/pantryMatcher';
import { adaptDish } from '../utils/recipeEngine';
import { MacroToggleBar } from './MacroToggleBar';

interface PantryExplorerViewProps {
  dishes: Dish[];
  selectedIds: string[];
  customItems: string[];
  onToggleId: (id: string) => void;
  onSetPreset: (ids: string[]) => void;
  onAddCustomItem: (name: string) => void;
  onRemoveCustomItem: (name: string) => void;
  onClearAll: () => void;
  macroMode: MacroMode;
  onChangeMacro: (m: MacroMode) => void;
  spiceLevel: SpiceLevel;
  onChangeSpice: (s: SpiceLevel) => void;
  realDishPhotos: Record<string, string>;
  onSelectDish: (dish: Dish) => void;
  onAddToGrocery: (items: Omit<GroceryItem, 'id' | 'checked'>[]) => void;
  onInventRecipeFromPantry: (ingredientLabels: string[], diet: DietType | 'All') => void;
  inventLoading: boolean;
}

export function PantryExplorerView({
  dishes,
  selectedIds,
  customItems,
  onToggleId,
  onSetPreset,
  onAddCustomItem,
  onRemoveCustomItem,
  onClearAll,
  macroMode,
  onChangeMacro,
  spiceLevel,
  onChangeSpice,
  realDishPhotos,
  onSelectDish,
  onAddToGrocery,
  onInventRecipeFromPantry,
  inventLoading,
}: PantryExplorerViewProps) {
  const [activeCategory, setActiveCategory] = useState<PantryCategoryId | 'all'>('all');
  const [ingredientSearch, setIngredientSearch] = useState('');
  const [customDraft, setCustomDraft] = useState('');
  const [dietFilter, setDietFilter] = useState<DietType | 'All'>('All');
  const [readinessTab, setReadinessTab] = useState<'all' | ReadinessTier>('all');
  const [addedGroceryDishId, setAddedGroceryDishId] = useState<string | null>(null);

  const visibleCatalog = useMemo(() => {
    const q = ingredientSearch.trim().toLowerCase();
    return PANTRY_CATALOG.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.kanglish.toLowerCase().includes(q) ||
        item.kannada.includes(q) ||
        item.hindi.includes(q) ||
        item.aliases.some((a) => a.includes(q))
      );
    });
  }, [activeCategory, ingredientSearch]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of PANTRY_CATALOG) {
      if (selectedIds.includes(item.id)) {
        counts[item.category] = (counts[item.category] ?? 0) + 1;
      }
    }
    return counts;
  }, [selectedIds]);

  const selectedLabels = useMemo(() => {
    const map = new Map(PANTRY_CATALOG.map((i) => [i.id, i]));
    const names = selectedIds
      .map((id) => map.get(id)?.name)
      .filter((n): n is string => Boolean(n));
    return [...names, ...customItems];
  }, [selectedIds, customItems]);

  const matches = useMemo(
    () =>
      matchDishesWithPantry({
        dishes,
        selectedIds,
        customItems,
        macroMode,
        dietFilter,
      }),
    [dishes, selectedIds, customItems, macroMode, dietFilter],
  );

  const filteredMatches = useMemo(() => {
    if (readinessTab === 'all') return matches;
    return matches.filter((m) => m.tier === readinessTab);
  }, [matches, readinessTab]);

  const readyCount = useMemo(() => matches.filter((m) => m.tier === 'ready').length, [matches]);
  const almostCount = useMemo(() => matches.filter((m) => m.tier === 'almost').length, [matches]);

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = customDraft.trim();
    if (!clean) return;
    onAddCustomItem(clean);
    setCustomDraft('');
  };

  return (
    <div className="space-y-6">
      {/* Pantry Hero Studio Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-stone-800/90 bg-gradient-to-br from-stone-900 via-stone-950 to-stone-900 p-5 sm:p-7 shadow-2xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              <Utensils className="h-3.5 w-3.5" />
              Pantry Chef Studio · Cook What You Have
            </span>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-stone-50 tracking-tight">
              Pick Your Available Eatables & Reveal Instant Recipes
            </h1>
            <p className="text-xs sm:text-sm text-stone-400 leading-relaxed">
              Select vegetables, fruits, nuts, dals, dairy & milk products, non-veg items, vegan proteins, spices, or add any custom eatable—then cook every matching dish with step-by-step visuals, macro toggles, and Gemini Live Chef.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-2xl border border-stone-800 bg-stone-900/90 px-4 py-2.5 text-center">
              <div className="text-lg font-extrabold text-orange-400">{selectedLabels.length}</div>
              <div className="text-[10px] uppercase tracking-wider text-stone-400">Selected</div>
            </div>
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-center">
              <div className="text-lg font-extrabold text-emerald-300">{matches.length}</div>
              <div className="text-[10px] uppercase tracking-wider text-emerald-300/80">Dishes Found</div>
            </div>
          </div>
        </div>

        {/* Quick Kitchen Presets */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-stone-800/80 pt-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 mr-1">
            Quick Baskets:
          </span>
          {PANTRY_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSetPreset(preset.itemIds)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-700/80 bg-stone-900/90 px-3 py-1.5 text-xs font-semibold text-stone-200 hover:border-orange-500/60 hover:text-orange-200 transition cursor-pointer"
            >
              <span>{preset.emoji}</span>
              {preset.label}
            </button>
          ))}
          {selectedLabels.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 cursor-pointer ml-auto"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear All ({selectedLabels.length})
            </button>
          )}
        </div>
      </section>

      {/* Main Split Workspace: Left/Top Ingredient Picker Menu + Right/Bottom Live Selected & Matched Dishes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Ingredient Menu Picker (7 cols) */}
        <section className="lg:col-span-7 rounded-3xl border border-stone-800/90 bg-stone-900/55 p-4 sm:p-5 space-y-4">
          {/* Search + Custom Eatable Adder */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-stone-500" />
              <input
                type="search"
                value={ingredientSearch}
                onChange={(e) => setIngredientSearch(e.target.value)}
                placeholder="Filter onion, ಟೊಮೇಟೊ, dal, paneer, chicken..."
                className="w-full rounded-xl border border-stone-800 bg-stone-950 pl-9 pr-3 py-2.5 text-xs text-stone-100 placeholder:text-stone-500 focus:border-orange-500 focus:outline-none"
              />
            </div>

            <form onSubmit={handleAddCustom} className="flex gap-2">
              <input
                type="text"
                value={customDraft}
                onChange={(e) => setCustomDraft(e.target.value)}
                placeholder="Add any custom eatable (e.g. avocado, idli batter)..."
                className="flex-1 rounded-xl border border-stone-800 bg-stone-950 px-3 py-2 text-xs text-stone-100 placeholder:text-stone-500 focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-bold text-stone-950 hover:bg-emerald-400 cursor-pointer shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </form>
          </div>

          {/* 10 Category Menu Buttons */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                activeCategory === 'all'
                  ? 'bg-orange-500 text-stone-950'
                  : 'border border-stone-800 bg-stone-950 text-stone-300 hover:bg-stone-800'
              }`}
            >
              🌍 All Eatables ({PANTRY_CATALOG.length})
            </button>
            {PANTRY_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              const pickedInCat = categoryCounts[cat.id] ?? 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-orange-500 text-stone-950 shadow-sm'
                      : 'border border-stone-800 bg-stone-950 text-stone-300 hover:bg-stone-800'
                  }`}
                >
                  <span>{cat.emoji}</span>
                  <span>{cat.label}</span>
                  {pickedInCat > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] font-extrabold ${
                        active ? 'bg-stone-950 text-orange-400' : 'bg-orange-500/20 text-orange-300'
                      }`}
                    >
                      {pickedInCat}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Interactive Ingredient Chip Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[540px] overflow-y-auto pr-1">
            {visibleCatalog.map((item) => {
              const selected = selectedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleId(item.id)}
                  className={`group flex items-start justify-between gap-2 rounded-2xl border p-2.5 text-left transition cursor-pointer ${
                    selected
                      ? 'border-emerald-400/70 bg-emerald-500/15 ring-1 ring-emerald-500/30'
                      : 'border-stone-800/90 bg-stone-950/75 hover:border-stone-700 hover:bg-stone-900'
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-base leading-none">{item.emoji}</span>
                      <span
                        className={`text-xs font-bold leading-tight truncate ${
                          selected ? 'text-emerald-200' : 'text-stone-100'
                        }`}
                      >
                        {item.name}
                      </span>
                    </div>
                    <div className="text-[10px] text-stone-400 truncate">
                      {item.kannada} · {item.kanglish}
                    </div>
                    <div className="text-[9px] text-stone-500 truncate">{item.hindi}</div>
                  </div>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] ${
                      selected
                        ? 'border-emerald-400 bg-emerald-500 text-stone-950'
                        : 'border-stone-700 text-stone-500 group-hover:border-stone-500'
                    }`}
                  >
                    {selected ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right Column: Selected Basket + Macro/Diet + Matched Final Recipes (5 cols) */}
        <section className="lg:col-span-5 space-y-4">
          {/* Active Pantry Basket Tray */}
          <div className="rounded-3xl border border-stone-800/90 bg-stone-900/65 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-stone-100 flex items-center gap-2">
                <ChefHat className="h-4 w-4 text-orange-400" />
                Your Selected Kitchen Basket ({selectedLabels.length})
              </h2>
            </div>

            {selectedLabels.length === 0 ? (
              <p className="text-xs text-stone-400">
                Select any vegetables, fruits, nuts, dals, dairy, non-veg, vegan items, or spices on the left to unlock matching recipes instantly.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                {selectedIds.map((id) => {
                  const item = PANTRY_CATALOG.find((x) => x.id === id);
                  if (!item) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onToggleId(id)}
                      className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-rose-500/20 hover:text-rose-200 cursor-pointer"
                    >
                      <span>{item.emoji}</span>
                      {item.name}
                      <X className="h-3 w-3" />
                    </button>
                  );
                })}
                {customItems.map((custom) => (
                  <button
                    key={custom}
                    type="button"
                    onClick={() => onRemoveCustomItem(custom)}
                    className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-rose-500/20 cursor-pointer"
                  >
                    {custom}
                    <X className="h-3 w-3" />
                  </button>
                ))}
              </div>
            )}

            {/* AI Chef Custom Recipe Inventor */}
            {selectedLabels.length > 0 && (
              <button
                type="button"
                disabled={inventLoading}
                onClick={() => onInventRecipeFromPantry(selectedLabels, dietFilter)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2.5 text-xs font-extrabold text-stone-950 shadow-lg hover:brightness-110 disabled:opacity-60 cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                {inventLoading
                  ? 'Gemini AI Chef Crafting From Your Basket...'
                  : 'Invent Bespoke Recipe With Selected Ingredients (AI Chef)'}
              </button>
            )}
          </div>

          {/* Integrated Macro Toggle + Diet Filter */}
          <div className="rounded-3xl border border-stone-800/90 bg-stone-900/55 p-4 space-y-3">
            <MacroToggleBar
              macroMode={macroMode}
              onChangeMacro={onChangeMacro}
              spiceLevel={spiceLevel}
              onChangeSpice={onChangeSpice}
              compact
            />
            <div className="flex flex-wrap items-center gap-1.5 border-t border-stone-800/80 pt-3">
              {(['All', 'Veg', 'Vegan', 'Non-Veg', 'Eggetarian'] as const).map((df) => (
                <button
                  key={df}
                  type="button"
                  onClick={() => setDietFilter(df)}
                  className={`rounded-xl px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                    dietFilter === df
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
      </div>

      {/* Final Products & Makeable Recipes Results */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-stone-50">
              Final Dishes & Recipes You Can Make ({filteredMatches.length})
            </h2>
            <p className="text-xs text-stone-400">
              Open any matched recipe to cook with step-by-step guides, emojis, real photos, Protein/Carbs/Mix scaling, and Gemini Live Camera + Chat.
            </p>
          </div>

          {matches.length > 0 && (
            <div className="inline-flex rounded-xl border border-stone-800 bg-stone-900 p-1 text-xs">
              <button
                type="button"
                onClick={() => setReadinessTab('all')}
                className={`rounded-lg px-3 py-1 font-semibold cursor-pointer ${
                  readinessTab === 'all' ? 'bg-orange-500 text-stone-950' : 'text-stone-400'
                }`}
              >
                All ({matches.length})
              </button>
              <button
                type="button"
                onClick={() => setReadinessTab('ready')}
                className={`rounded-lg px-3 py-1 font-semibold cursor-pointer ${
                  readinessTab === 'ready' ? 'bg-emerald-500 text-stone-950' : 'text-stone-400'
                }`}
              >
                Ready Now ({readyCount})
              </button>
              <button
                type="button"
                onClick={() => setReadinessTab('almost')}
                className={`rounded-lg px-3 py-1 font-semibold cursor-pointer ${
                  readinessTab === 'almost' ? 'bg-amber-400 text-stone-950' : 'text-stone-400'
                }`}
              >
                Missing 1-3 ({almostCount})
              </button>
            </div>
          )}
        </div>

        {selectedLabels.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-stone-800 bg-stone-900/40 p-10 text-center space-y-2">
            <p className="font-display text-lg font-bold text-stone-200">
              Start Picking Ingredients Above or Tap a Quick Kitchen Basket
            </p>
            <p className="text-xs text-stone-400">
              We’ll rank global & Indian state dishes by how ready your kitchen is, list any missing items for 1-tap grocery export, or let Gemini AI invent a brand-new recipe.
            </p>
          </div>
        ) : filteredMatches.length === 0 ? (
          <div className="rounded-3xl border border-stone-800 bg-stone-900/50 p-8 text-center space-y-3">
            <p className="text-sm font-semibold text-stone-200">
              No offline dish matched those exact filters yet—use Gemini AI Chef to invent one using your exact basket!
            </p>
            <button
              type="button"
              disabled={inventLoading}
              onClick={() => onInventRecipeFromPantry(selectedLabels, dietFilter)}
              className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-stone-950 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              Invent Recipe Now
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMatches.map((m) => {
              const adapted = adaptDish(m.dish, macroMode, m.dish.baseServings, spiceLevel);
              const cover =
                m.dish.imageUrl || realDishPhotos[m.dish.id] || getDishArtworkDataUri(m.dish);
              const tierBadge =
                m.tier === 'ready'
                  ? 'bg-emerald-500 text-stone-950'
                  : m.tier === 'almost'
                    ? 'bg-amber-400 text-stone-950'
                    : 'bg-stone-800 text-stone-200';

              return (
                <motion.article
                  key={m.dish.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col justify-between rounded-3xl border border-stone-800/90 bg-stone-900/80 overflow-hidden hover:border-orange-500/50 transition"
                >
                  <div
                    onClick={() => onSelectDish(m.dish)}
                    className="relative h-40 w-full overflow-hidden bg-stone-950 cursor-pointer"
                  >
                    <img
                      src={cover}
                      alt={m.dish.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/20 to-transparent" />
                    <span
                      className={`absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold shadow ${tierBadge}`}
                    >
                      {m.matchPercent}% Match · {m.tier === 'ready' ? 'Ready to Cook' : `${m.missingIngredients.length} Missing`}
                    </span>
                    <span className="absolute top-3 right-3 rounded-full bg-stone-950/80 px-2.5 py-0.5 text-[10px] font-semibold text-stone-200 backdrop-blur">
                      {m.dish.diet}
                    </span>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => onSelectDish(m.dish)}
                        className="block w-full text-left cursor-pointer"
                      >
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-orange-400">
                          {m.dish.indiaZone
                            ? `${m.dish.indiaZone} India · ${m.dish.state}`
                            : `${m.dish.country} · ${m.dish.state}`}
                        </div>
                        <h3 className="font-display text-lg font-bold text-stone-100 hover:text-orange-400">
                          {m.dish.name}
                        </h3>
                      </button>

                      <div className="flex flex-wrap gap-1.5 text-[11px] text-stone-300">
                        <span className="rounded-md bg-stone-950 px-2 py-0.5">
                          {adapted.macrosPerServing.calories} kcal
                        </span>
                        <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-emerald-300">
                          {adapted.macrosPerServing.proteinG}g Protein
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md bg-stone-950 px-2 py-0.5">
                          <Flame className="h-3 w-3 text-orange-400" />
                          {m.dish.prepMinutes + m.dish.cookMinutes}m
                        </span>
                      </div>

                      {/* Matched Ingredients */}
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 mb-1">
                          You Have ({m.matchedIngredients.length})
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {m.matchedIngredients.slice(0, 4).map((name) => (
                            <span
                              key={name}
                              className="rounded-md border border-emerald-500/25 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] text-emerald-200"
                            >
                              ✓ {name}
                            </span>
                          ))}
                          {m.matchedIngredients.length > 4 && (
                            <span className="text-[10px] text-stone-400">
                              +{m.matchedIngredients.length - 4} more
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Missing Ingredients */}
                      {m.missingIngredients.length > 0 && (
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400 mb-1">
                            Missing ({m.missingIngredients.length})
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {m.missingIngredients.slice(0, 3).map((name) => (
                              <span
                                key={name}
                                className="rounded-md border border-amber-500/25 bg-amber-500/10 px-1.5 py-0.5 text-[10px] text-amber-200"
                              >
                                • {name}
                              </span>
                            ))}
                            {m.missingIngredients.length > 3 && (
                              <span className="text-[10px] text-stone-400">
                                +{m.missingIngredients.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 border-t border-stone-800/80 pt-3">
                      {m.missingIngredients.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            onAddToGrocery(
                              m.missingIngredients.map((name) => ({
                                name,
                                amountText: 'As needed',
                                category: 'pantry',
                                dishName: m.dish.name,
                              })),
                            );
                            setAddedGroceryDishId(m.dish.id);
                          }}
                          className="inline-flex items-center gap-1 rounded-xl border border-stone-700 bg-stone-950 px-2.5 py-1.5 text-[11px] font-semibold text-stone-200 hover:border-orange-400 cursor-pointer"
                        >
                          <ShoppingCart className="h-3 w-3 text-orange-400" />
                          {addedGroceryDishId === m.dish.id ? 'Added!' : '+ Missing'}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onSelectDish(m.dish)}
                        className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-3.5 py-1.5 text-xs font-bold text-stone-950 hover:bg-orange-400 cursor-pointer"
                      >
                        Cook Full Guide
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
