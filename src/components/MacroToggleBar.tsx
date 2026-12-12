import { Flame, Scale, Sparkles, Utensils } from 'lucide-react';
import type { MacroMode, SpiceLevel } from '../types/culinary';

interface MacroToggleBarProps {
  macroMode: MacroMode;
  onChangeMacro: (mode: MacroMode) => void;
  spiceLevel?: SpiceLevel;
  onChangeSpice?: (spice: SpiceLevel) => void;
  servings?: number;
  onChangeServings?: (servings: number) => void;
  compact?: boolean;
}

const MACRO_OPTIONS: {
  id: MacroMode;
  label: string;
  sub: string;
  activeClass: string;
}[] = [
  {
    id: 'none',
    label: 'None',
    sub: 'Authentic',
    activeClass: 'bg-stone-200 text-stone-950 shadow-sm',
  },
  {
    id: 'protein',
    label: 'Protein',
    sub: 'High-Protein',
    activeClass: 'bg-emerald-500 text-stone-950 shadow-sm shadow-emerald-500/20',
  },
  {
    id: 'carbs',
    label: 'Carbs',
    sub: 'Energy Fuel',
    activeClass: 'bg-amber-400 text-stone-950 shadow-sm shadow-amber-400/20',
  },
  {
    id: 'mix',
    label: 'Mix',
    sub: 'Balanced P+C',
    activeClass: 'bg-orange-500 text-stone-950 shadow-sm shadow-orange-500/20',
  },
];

const SPICE_OPTIONS: { id: SpiceLevel; label: string }[] = [
  { id: 'mild', label: 'Mild' },
  { id: 'authentic', label: 'Authentic' },
  { id: 'fiery', label: 'Fiery' },
];

export function MacroToggleBar({
  macroMode,
  onChangeMacro,
  spiceLevel,
  onChangeSpice,
  servings,
  onChangeServings,
  compact = false,
}: MacroToggleBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex flex-col gap-1">
        {!compact && (
          <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
            <Scale className="h-3.5 w-3.5 text-orange-400" />
            Nutrition Mode Toggle
          </span>
        )}
        <div
          role="radiogroup"
          aria-label="Macro Mode Toggle"
          className="inline-flex rounded-xl border border-stone-800 bg-stone-900/90 p-1"
        >
          {MACRO_OPTIONS.map((opt) => {
            const active = macroMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onChangeMacro(opt.id)}
                className={`flex flex-col items-center rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? opt.activeClass
                    : 'text-stone-400 hover:bg-stone-800/70 hover:text-stone-100'
                }`}
              >
                <span>{opt.label}</span>
                {!compact && (
                  <span
                    className={`text-[10px] font-normal ${
                      active ? 'text-stone-900/80' : 'text-stone-500'
                    }`}
                  >
                    {opt.sub}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {spiceLevel && onChangeSpice && (
        <div className="flex flex-col gap-1">
          {!compact && (
            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
              <Flame className="h-3.5 w-3.5 text-rose-400" />
              Spice Tolerance
            </span>
          )}
          <div className="inline-flex rounded-xl border border-stone-800 bg-stone-900/90 p-1">
            {SPICE_OPTIONS.map((s) => {
              const active = spiceLevel === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onChangeSpice(s.id)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'bg-rose-500/90 text-white'
                      : 'text-stone-400 hover:bg-stone-800 hover:text-stone-100'
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {typeof servings === 'number' && onChangeServings && (
        <div className="flex flex-col gap-1">
          {!compact && (
            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
              <Utensils className="h-3.5 w-3.5 text-amber-400" />
              Servings
            </span>
          )}
          <div className="inline-flex items-center gap-2 rounded-xl border border-stone-800 bg-stone-900/90 px-2.5 py-1.5">
            <button
              type="button"
              aria-label="Decrease servings"
              onClick={() => onChangeServings(Math.max(1, servings - 1))}
              className="flex h-6 w-6 items-center justify-center rounded-md bg-stone-800 text-sm font-bold text-stone-200 hover:bg-stone-700 cursor-pointer"
            >
              -
            </button>
            <span className="min-w-[2ch] text-center text-sm font-bold text-stone-100">
              {servings}
            </span>
            <button
              type="button"
              aria-label="Increase servings"
              onClick={() => onChangeServings(Math.min(20, servings + 1))}
              className="flex h-6 w-6 items-center justify-center rounded-md bg-stone-800 text-sm font-bold text-stone-200 hover:bg-stone-700 cursor-pointer"
            >
              +
            </button>
          </div>
        </div>
      )}

      {!compact && macroMode !== 'none' && (
        <div className="hidden xl:flex items-center gap-1.5 rounded-full border border-orange-500/20 bg-orange-500/10 px-3 py-1.5 text-xs text-orange-200">
          <Sparkles className="h-3.5 w-3.5 text-orange-400" />
          Recipes dynamically swap ingredients & recalculate macros
        </div>
      )}
    </div>
  );
}
