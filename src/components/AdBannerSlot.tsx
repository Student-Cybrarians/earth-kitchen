import { EyeOff, Megaphone, Sparkles } from 'lucide-react';
import { KITCHEN_SPONSORS, type AdSettings } from '../utils/adConfig';

interface AdBannerSlotProps {
  adSettings: AdSettings;
  slotIndex?: number;
  onDisableAds: () => void;
  onOpenPantry: () => void;
  onOpenSettings: () => void;
}

export function AdBannerSlot({
  adSettings,
  slotIndex = 0,
  onDisableAds,
  onOpenPantry,
  onOpenSettings,
}: AdBannerSlotProps) {
  if (!adSettings.adsEnabled) return null;

  const item = KITCHEN_SPONSORS[slotIndex % KITCHEN_SPONSORS.length];
  const hasConfiguredAdNetwork = Boolean(
    adSettings.admobBannerUnitId || adSettings.adsenseClientId,
  );

  const handleAction = () => {
    if (item.actionType === 'pantry') onOpenPantry();
    else onOpenSettings();
  };

  return (
    <aside
      aria-label="Sponsored Kitchen Banner"
      className={`rounded-2xl border bg-gradient-to-r p-3.5 sm:px-5 sm:py-3.5 flex flex-wrap items-center justify-between gap-3 no-print ${item.accentClass}`}
    >
      <div className="space-y-0.5 max-w-2xl">
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-amber-300">
          <span className="inline-flex items-center gap-1 rounded-full bg-stone-950/75 px-2 py-0.5 border border-amber-500/30">
            <Megaphone className="h-3 w-3" />
            {item.tag}
          </span>
          {hasConfiguredAdNetwork && (
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
              Ad Unit Linked ({adSettings.admobBannerUnitId || adSettings.adsenseClientId})
            </span>
          )}
        </div>
        <div className="text-xs sm:text-sm font-bold text-stone-100">{item.title}</div>
        <p className="text-[11px] text-stone-400">{item.description}</p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={handleAction}
          className="inline-flex items-center gap-1 rounded-xl bg-stone-100 px-3 py-1.5 text-[11px] font-bold text-stone-950 hover:bg-orange-400 transition cursor-pointer"
        >
          <Sparkles className="h-3 w-3" />
          {item.ctaLabel}
        </button>
        <button
          type="button"
          onClick={onDisableAds}
          title="Turn off sponsor banners (Ad-Free Mode)"
          className="inline-flex items-center gap-1 rounded-xl border border-stone-700/80 bg-stone-950/70 px-2.5 py-1.5 text-[11px] text-stone-400 hover:text-stone-200 cursor-pointer"
        >
          <EyeOff className="h-3 w-3" />
          Ad-Free
        </button>
      </div>
    </aside>
  );
}
