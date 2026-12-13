import { motion } from 'motion/react';
import {
  BookOpen,
  Columns3,
  LayoutGrid,
  LayoutPanelTop,
  List,
  Palette,
} from 'lucide-react';
import type { HomeLayoutMode, StudioPalette } from '../types/culinary';

interface HomeLayoutSwitcherProps {
  layout: HomeLayoutMode;
  onChangeLayout: (layout: HomeLayoutMode) => void;
  palette: StudioPalette;
  onChangePalette: (palette: StudioPalette) => void;
}

export const LAYOUT_OPTIONS: {
  id: HomeLayoutMode;
  label: string;
  desc: string;
  icon: typeof LayoutGrid;
}[] = [
  { id: 'bento', label: 'Bento', desc: 'Asymmetric spotlight showcase', icon: LayoutPanelTop },
  { id: 'editorial', label: 'Magazine', desc: 'Editorial spread & stories', icon: BookOpen },
  { id: 'grid', label: 'Grid', desc: 'Balanced 3-col cards', icon: LayoutGrid },
  { id: 'masonry', label: 'Masonry', desc: 'Staggered discovery wall', icon: Columns3 },
  { id: 'compact', label: 'Chef List', desc: 'Fast compact dish index', icon: List },
];

export const PALETTE_OPTIONS: { id: StudioPalette; label: string; dotClass: string }[] = [
  { id: 'saffron', label: 'Saffron Bistro', dotClass: 'bg-orange-500' },
  { id: 'emerald', label: 'Herb Garden', dotClass: 'bg-emerald-500' },
  { id: 'crimson', label: 'Tandoor Ember', dotClass: 'bg-rose-500' },
  { id: 'ivory', label: 'Midnight Gold', dotClass: 'bg-amber-400' },
];

export function HomeLayoutSwitcher({
  layout,
  onChangeLayout,
  palette,
  onChangePalette,
}: HomeLayoutSwitcherProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5">
      {/* 5 Home View Layouts */}
      <div
        role="tablist"
        aria-label="Home Screen Viewing Layout"
        className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-stone-800/90 bg-stone-900/80 p-1 backdrop-blur-md"
      >
        {LAYOUT_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const active = layout === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={active}
              title={opt.desc}
              onClick={() => onChangeLayout(opt.id)}
              className={`relative inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                active ? 'text-stone-950' : 'text-stone-400 hover:text-stone-100'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="home-layout-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-orange-400 to-amber-400 shadow-sm"
                />
              )}
              <Icon className="relative z-10 h-3.5 w-3.5" />
              <span className="relative z-10">{opt.label}</span>
            </button>
          );
        })}
      </div>

      {/* Studio Color Atmosphere */}
      <div
        className="inline-flex items-center gap-1.5 rounded-2xl border border-stone-800/80 bg-stone-900/70 px-2.5 py-1"
        title="Switch Culinary Studio Mood"
      >
        <Palette className="h-3.5 w-3.5 text-stone-400 mr-0.5" />
        {PALETTE_OPTIONS.map((p) => {
          const active = palette === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onChangePalette(p.id)}
              aria-label={`Studio theme: ${p.label}`}
              title={p.label}
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold transition cursor-pointer ${
                active
                  ? 'bg-stone-100 text-stone-950'
                  : 'text-stone-400 hover:bg-stone-800 hover:text-stone-200'
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${p.dotClass}`} />
              <span className="hidden xl:inline">{p.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
