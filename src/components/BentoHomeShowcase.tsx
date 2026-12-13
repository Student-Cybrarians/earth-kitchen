import { motion } from 'motion/react';
import {
  ArrowUpRight,
  Compass,
  Flame,
  Scale,
  Sparkles,
  Utensils,
} from 'lucide-react';
import type { Dish, IndiaZone, MacroMode, SpiceLevel } from '../types/culinary';
import { dishCoverKey } from '../utils/mediaStorage';
import { DishCard } from './DishCard';

interface BentoHomeShowcaseProps {
  dishes: Dish[];
  mediaMap: Record<string, string>;
  realDishPhotos: Record<string, string>;
  macroMode: MacroMode;
  spiceLevel: SpiceLevel;
  favorites: string[];
  pantryCount: number;
  selectedIndiaZone: IndiaZone | 'All';
  onToggleFavorite: (id: string) => void;
  onSelectDish: (dish: Dish) => void;
  onUploadDishMedia: (dishId: string, dataUrl: string) => void;
  onOpenPantry: () => void;
  onSelectIndiaZone: (zone: IndiaZone | 'All') => void;
  onOpenAiChef: () => void;
}

const ZONES: IndiaZone[] = ['South', 'North', 'East', 'West'];

export function BentoHomeShowcase({
  dishes,
  mediaMap,
  realDishPhotos,
  macroMode,
  spiceLevel,
  favorites,
  pantryCount,
  selectedIndiaZone,
  onToggleFavorite,
  onSelectDish,
  onUploadDishMedia,
  onOpenPantry,
  onSelectIndiaZone,
  onOpenAiChef,
}: BentoHomeShowcaseProps) {
  if (dishes.length === 0) return null;

  const [heroDish, ...restDishes] = dishes;

  return (
    <div className="space-y-5">
      {/* Top 12-Col Bento Hero Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-7">
          <DishCard
            dish={heroDish}
            customImageUrl={mediaMap[dishCoverKey(heroDish.id)]}
            realImageUrl={realDishPhotos[heroDish.id]}
            macroMode={macroMode}
            isFavorite={favorites.includes(heroDish.id)}
            variant="bento-hero"
            index={0}
            onToggleFavorite={onToggleFavorite}
            onSelect={onSelectDish}
            onUploadDishMedia={onUploadDishMedia}
          />
        </div>

        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Bento Tile 1: Pantry Studio Launcher */}
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            onClick={onOpenPantry}
            className="group rounded-3xl border border-emerald-500/35 bg-gradient-to-br from-emerald-500/15 via-stone-900 to-stone-950 p-4 text-left flex flex-col justify-between cursor-pointer hover:border-emerald-400/70 transition"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-300">
                <Utensils className="h-4 w-4" />
              </span>
              <ArrowUpRight className="h-4 w-4 text-emerald-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
            </div>
            <div className="mt-4">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                Menu Feature
              </div>
              <div className="font-display text-lg font-bold text-white leading-snug mt-0.5">
                Cook With My Ingredients
              </div>
              <p className="text-[11px] text-stone-300 mt-1">
                {pantryCount > 0
                  ? `${pantryCount} ingredients selected in basket`
                  : 'Pick veggies, fruits, nuts, dals, dairy & more'}
              </p>
            </div>
          </motion.button>

          {/* Bento Tile 2: AI Chef Custom Craft */}
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            onClick={onOpenAiChef}
            className="group rounded-3xl border border-orange-500/35 bg-gradient-to-br from-orange-500/15 via-stone-900 to-stone-950 p-4 text-left flex flex-col justify-between cursor-pointer hover:border-orange-400/70 transition"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-orange-500/20 text-orange-300">
                <Sparkles className="h-4 w-4" />
              </span>
              <ArrowUpRight className="h-4 w-4 text-orange-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
            </div>
            <div className="mt-4">
              <div className="text-[10px] font-bold uppercase tracking-wider text-orange-300">
                Gemini AI Studio
              </div>
              <div className="font-display text-lg font-bold text-white leading-snug mt-0.5">
                Any Dish on Earth
              </div>
              <p className="text-[11px] text-stone-300 mt-1">
                Craft step-by-step state & global cuisine live
              </p>
            </div>
          </motion.button>

          {/* Bento Tile 3: India Quadrants Quick Jump */}
          <div className="rounded-3xl border border-stone-800/90 bg-stone-900/70 p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-bold text-stone-200">
              <span className="inline-flex items-center gap-1.5">
                <Compass className="h-3.5 w-3.5 text-amber-400" />
                India Zones
              </span>
              <span className="text-[10px] text-stone-500">N · S · E · W</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 mt-3">
              {ZONES.map((z) => {
                const active = selectedIndiaZone === z;
                return (
                  <button
                    key={z}
                    type="button"
                    onClick={() => onSelectIndiaZone(active ? 'All' : z)}
                    className={`rounded-xl py-1.5 text-[11px] font-bold transition cursor-pointer ${
                      active
                        ? 'bg-orange-500 text-stone-950'
                        : 'bg-stone-950/90 text-stone-300 border border-stone-800 hover:border-orange-500/40'
                    }`}
                  >
                    {z}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bento Tile 4: Active Studio Mode Telemetry */}
          <div className="rounded-3xl border border-stone-800/90 bg-stone-900/70 p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-bold text-stone-200">
              <span className="inline-flex items-center gap-1.5">
                <Scale className="h-3.5 w-3.5 text-emerald-400" />
                Active Tuning
              </span>
              <Flame className="h-3.5 w-3.5 text-rose-400" />
            </div>
            <div className="mt-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-stone-400">Macro Mode</span>
                <span className="rounded-md bg-orange-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-orange-300">
                  {macroMode}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-stone-400">Spice Heat</span>
                <span className="rounded-md bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-300">
                  {spiceLevel}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Remaining Bento Grid Cards */}
      {restDishes.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {restDishes.map((dish, idx) => (
            <DishCard
              key={dish.id}
              dish={dish}
              customImageUrl={mediaMap[dishCoverKey(dish.id)]}
              realImageUrl={realDishPhotos[dish.id]}
              macroMode={macroMode}
              isFavorite={favorites.includes(dish.id)}
              variant="grid"
              index={idx + 1}
              onToggleFavorite={onToggleFavorite}
              onSelect={onSelectDish}
              onUploadDishMedia={onUploadDishMedia}
            />
          ))}
        </div>
      )}
    </div>
  );
}
