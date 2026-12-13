import { motion } from 'motion/react';
import {
  ArrowUpRight,
  Clock,
  Flame,
  Heart,
  ImagePlus,
  MapPin,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { Dish, HomeLayoutMode, MacroMode } from '../types/culinary';
import { getDishArtworkDataUri } from '../utils/dishArtwork';
import {
  ACCEPTED_IMAGE_INPUT,
  getMediaBadgeLabel,
  readImageFileAsDataUrl,
} from '../utils/mediaUpload';
import { adaptDish } from '../utils/recipeEngine';

interface DishCardProps {
  dish: Dish;
  customImageUrl?: string;
  realImageUrl?: string;
  macroMode: MacroMode;
  isFavorite: boolean;
  variant?: HomeLayoutMode | 'bento-hero';
  index?: number;
  onToggleFavorite: (id: string) => void;
  onSelect: (dish: Dish) => void;
  onUploadDishMedia: (dishId: string, dataUrl: string) => void;
}

export function DishCard({
  dish,
  customImageUrl,
  realImageUrl,
  macroMode,
  isFavorite,
  variant = 'grid',
  index = 0,
  onToggleFavorite,
  onSelect,
  onUploadDishMedia,
}: DishCardProps) {
  const adapted = adaptDish(dish, macroMode, dish.baseServings, 'authentic');
  const m = adapted.macrosPerServing;
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadErr, setUploadErr] = useState('');
  const [brokenRemoteUrl, setBrokenRemoteUrl] = useState<string | null>(null);

  const validRealUrl = realImageUrl && realImageUrl !== brokenRemoteUrl ? realImageUrl : undefined;
  const displayImage =
    customImageUrl || dish.imageUrl || validRealUrl || getDishArtworkDataUri(dish);
  const hasCustomUpload = Boolean(customImageUrl);
  const hasRealPhoto = Boolean(dish.imageUrl || validRealUrl);
  const mediaBadge = hasCustomUpload
    ? getMediaBadgeLabel(displayImage)
    : hasRealPhoto
      ? 'REAL PHOTO'
      : 'PLATED';

  const regionLabel = dish.indiaZone
    ? `${dish.indiaZone} India · ${dish.state}`
    : `${dish.country} · ${dish.state}`;

  const dietBadgeColor =
    dish.diet === 'Vegan'
      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
      : dish.diet === 'Veg' || dish.diet === 'Eggetarian'
        ? 'bg-green-500/15 text-green-300 border-green-500/30'
        : 'bg-rose-500/15 text-rose-300 border-rose-500/30';

  const handleFileChange = async (file?: File) => {
    if (!file) return;
    setUploadErr('');
    try {
      const dataUrl = await readImageFileAsDataUrl(file);
      onUploadDishMedia(dish.id, dataUrl);
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : 'Failed to upload image.');
    }
  };

  const hiddenUploadInput = (
    <input
      ref={fileInputRef}
      type="file"
      accept={ACCEPTED_IMAGE_INPUT}
      className="hidden"
      aria-label={`Upload GIF or PNG for ${dish.name}`}
      onChange={(e) => {
        void handleFileChange(e.target.files?.[0]);
        e.target.value = '';
      }}
    />
  );

  // ================= 1. COMPACT / CHEF LIST VIEW =================
  if (variant === 'compact') {
    return (
      <motion.article
        layout
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, delay: Math.min(index * 0.02, 0.25) }}
        onClick={() => onSelect(dish)}
        className="group flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 rounded-2xl border border-stone-800/80 bg-stone-900/65 p-3 hover:border-orange-500/50 hover:bg-stone-900 cursor-pointer transition"
      >
        {hiddenUploadInput}
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-stone-800 bg-stone-950">
            <img
              src={displayImage}
              alt={dish.name}
              loading="lazy"
              onError={() => {
                if (realImageUrl && displayImage === realImageUrl) {
                  setBrokenRemoteUrl(realImageUrl);
                }
              }}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-semibold text-orange-300">{regionLabel}</span>
              <span className={`rounded-full border px-1.5 py-0.2 text-[9px] font-bold ${dietBadgeColor}`}>
                {dish.diet}
              </span>
            </div>
            <h3 className="font-display text-base font-bold text-stone-100 truncate group-hover:text-orange-400">
              {dish.name}
              {dish.nativeName && (
                <span className="ml-2 font-sans text-xs font-normal text-stone-500">
                  {dish.nativeName}
                </span>
              )}
            </h3>
            <p className="text-xs text-stone-400 truncate">{dish.tagline}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 ml-auto">
          <div className="hidden md:flex items-center gap-2 text-[11px]">
            <span className="rounded-lg bg-stone-950 px-2 py-1 text-stone-300 font-semibold">
              {m.calories} kcal
            </span>
            <span className="rounded-lg bg-emerald-500/10 px-2 py-1 text-emerald-300 font-semibold">
              {m.proteinG}g P
            </span>
            <span className="rounded-lg bg-amber-500/10 px-2 py-1 text-amber-300 font-semibold">
              {m.carbsG}g C
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs text-stone-400">
            <Clock className="h-3.5 w-3.5" />
            {dish.prepMinutes + dish.cookMinutes}m
          </span>
          <button
            type="button"
            aria-label={isFavorite ? 'Remove favorite' : 'Add favorite'}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(dish.id);
            }}
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-800 cursor-pointer"
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
          </button>
          <span className="inline-flex items-center gap-1 rounded-xl bg-orange-500/15 px-3 py-1.5 text-xs font-bold text-orange-300 group-hover:bg-orange-500 group-hover:text-stone-950 transition">
            Cook
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </motion.article>
    );
  }

  // ================= 2. BENTO HERO SPOTLIGHT CARD =================
  if (variant === 'bento-hero') {
    return (
      <motion.article
        layout
        initial={{ opacity: 0, scale: 0.985 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 280, damping: 24 }}
        onClick={() => onSelect(dish)}
        className="group relative min-h-[340px] flex flex-col justify-end overflow-hidden rounded-3xl border border-stone-800/90 bg-stone-900 p-6 sm:p-8 shadow-2xl cursor-pointer"
      >
        {hiddenUploadInput}
        <div className="absolute inset-0 z-0">
          <img
            src={displayImage}
            alt={dish.name}
            onError={() => {
              if (realImageUrl && displayImage === realImageUrl) {
                setBrokenRemoteUrl(realImageUrl);
              }
            }}
            className="h-full w-full object-cover opacity-65 transition duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/65 to-stone-950/15" />
        </div>

        <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-orange-500 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-stone-950 shadow">
              Chef Spotlight
            </span>
            <span className="rounded-full bg-stone-950/75 px-3 py-1 text-[11px] font-semibold text-stone-200 backdrop-blur border border-white/10">
              {regionLabel}
            </span>
            <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold backdrop-blur ${dietBadgeColor}`}>
              {dish.diet}
            </span>
          </div>
          <button
            type="button"
            aria-label={isFavorite ? 'Remove favorite' : 'Add favorite'}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(dish.id);
            }}
            className="rounded-full bg-stone-950/70 p-2 text-stone-200 backdrop-blur hover:text-rose-400 cursor-pointer"
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
          </button>
        </div>

        <div className="relative z-10 space-y-3">
          <div>
            <h3 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
              {dish.name}
            </h3>
            {dish.nativeName && (
              <span className="text-xs font-medium text-amber-300/90">{dish.nativeName}</span>
            )}
            <p className="mt-1.5 max-w-2xl text-xs sm:text-sm text-stone-200 line-clamp-2">
              {dish.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-200">
              <span className="rounded-lg bg-stone-950/80 px-2.5 py-1 font-semibold">
                {m.calories} kcal
              </span>
              <span className="rounded-lg bg-emerald-500/20 px-2.5 py-1 font-semibold text-emerald-200">
                {m.proteinG}g Protein
              </span>
              <span className="rounded-lg bg-amber-500/20 px-2.5 py-1 font-semibold text-amber-200">
                {m.carbsG}g Carbs
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-stone-950/80 px-2.5 py-1">
                <Clock className="h-3.5 w-3.5 text-orange-400" />
                {dish.prepMinutes + dish.cookMinutes}m
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 text-xs font-extrabold text-stone-950 shadow-lg group-hover:brightness-110 transition">
              Cook Step-by-Step
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
        </div>
      </motion.article>
    );
  }

  // ================= 3. EDITORIAL MAGAZINE SPREAD =================
  if (variant === 'editorial') {
    const issueNum = String(index + 1).padStart(2, '0');
    return (
      <motion.article
        layout
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, delay: Math.min(index * 0.03, 0.25) }}
        className="group grid grid-cols-1 md:grid-cols-12 overflow-hidden rounded-3xl border border-stone-800/90 bg-stone-900/70 hover:border-orange-500/50 transition"
      >
        {hiddenUploadInput}
        <div
          onClick={() => onSelect(dish)}
          className="relative md:col-span-5 min-h-[220px] overflow-hidden bg-stone-950 cursor-pointer"
        >
          <img
            src={displayImage}
            alt={dish.name}
            loading="lazy"
            onError={() => {
              if (realImageUrl && displayImage === realImageUrl) {
                setBrokenRemoteUrl(realImageUrl);
              }
            }}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <span className="absolute top-3 left-3 rounded-full bg-stone-950/80 px-2.5 py-1 text-[10px] font-bold tracking-widest text-orange-300 backdrop-blur border border-orange-500/30">
            NO. {issueNum} · {mediaBadge}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-xl bg-stone-950/85 px-2.5 py-1 text-[10px] font-semibold text-stone-200 backdrop-blur hover:bg-orange-500 hover:text-stone-950 cursor-pointer"
          >
            <ImagePlus className="h-3 w-3" />
            {hasCustomUpload ? 'Change GIF/PNG' : 'Add GIF/PNG'}
          </button>
        </div>

        <div className="md:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider font-semibold text-orange-400">
                  <MapPin className="h-3 w-3" />
                  {regionLabel}
                </span>
                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${dietBadgeColor}`}>
                  {dish.diet}
                </span>
              </div>
              <button
                type="button"
                aria-label={isFavorite ? 'Remove favorite' : 'Add favorite'}
                onClick={() => onToggleFavorite(dish.id)}
                className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-800 hover:text-rose-400 cursor-pointer"
              >
                <Heart className={`h-4 w-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onSelect(dish)}
              className="block w-full text-left cursor-pointer"
            >
              <h3 className="font-display text-xl sm:text-2xl font-bold text-stone-50 group-hover:text-orange-400 transition">
                {dish.name}
                {dish.nativeName && (
                  <span className="ml-2 font-sans text-xs font-normal text-stone-400">
                    ({dish.nativeName})
                  </span>
                )}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-stone-300 leading-relaxed">
                {dish.tagline}
              </p>
            </button>

            <blockquote className="border-l-2 border-orange-500/50 pl-3 text-xs italic text-stone-400 line-clamp-2">
              "{dish.culturalStory}"
            </blockquote>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {dish.cookingMethods.map((method) => (
                <span
                  key={method}
                  className="rounded-lg border border-stone-800 bg-stone-950/80 px-2.5 py-0.5 text-[10px] text-stone-300"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-800/80 pt-3">
            <div className="flex items-center gap-3 text-xs">
              <span className="font-bold text-stone-100">{m.calories} kcal</span>
              <span className="text-emerald-300 font-semibold">{m.proteinG}g Protein</span>
              <span className="text-amber-300 font-semibold">{m.carbsG}g Carbs</span>
              <span className="inline-flex items-center gap-1 text-stone-400">
                <Clock className="h-3.5 w-3.5" />
                {dish.prepMinutes + dish.cookMinutes}m · {dish.steps.length} steps
              </span>
            </div>

            <button
              type="button"
              onClick={() => onSelect(dish)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-stone-950 hover:bg-orange-400 transition cursor-pointer"
            >
              <UtensilsCrossed className="h-3.5 w-3.5" />
              Open Recipe Studio
            </button>
          </div>
        </div>
      </motion.article>
    );
  }

  // ================= 4 & 5. MASONRY / GRID / BENTO STANDARD =================
  const isMasonry = variant === 'masonry';
  const coverHeightClass = isMasonry
    ? index % 3 === 0
      ? 'h-56'
      : index % 2 === 0
        ? 'h-48'
        : 'h-36'
    : 'h-44';

  return (
    <motion.article
      layout
      whileHover={{ y: -3 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      className={`group relative flex flex-col justify-between rounded-2xl border border-stone-800/90 bg-stone-900/75 overflow-hidden hover:border-orange-500/50 hover:bg-stone-900 ${
        isMasonry ? 'break-inside-avoid mb-4' : ''
      }`}
    >
      {hiddenUploadInput}

      {/* Dish Cover Image / GIF / Plated Final Dish */}
      <div
        onClick={() => onSelect(dish)}
        className={`relative ${coverHeightClass} w-full overflow-hidden bg-stone-950 cursor-pointer border-b border-stone-800/80`}
      >
        <img
          src={displayImage}
          alt={dish.name}
          loading="lazy"
          onError={() => {
            if (realImageUrl && displayImage === realImageUrl) {
              setBrokenRemoteUrl(realImageUrl);
            }
          }}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/60 via-transparent to-transparent" />
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          {mediaBadge && (
            <span className="rounded-md bg-stone-950/80 px-2 py-0.5 text-[10px] font-bold text-orange-300 backdrop-blur border border-orange-500/30">
              {mediaBadge}
            </span>
          )}
        </div>
        <button
          type="button"
          aria-label={`Add GIF or PNG for ${dish.name}`}
          onClick={(e) => {
            e.stopPropagation();
            fileInputRef.current?.click();
          }}
          className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg bg-stone-950/85 px-2.5 py-1 text-[10px] font-semibold text-stone-200 backdrop-blur hover:bg-orange-500 hover:text-stone-950 cursor-pointer"
        >
          <ImagePlus className="h-3 w-3" />
          {hasCustomUpload ? 'Change GIF/PNG' : 'Add GIF/PNG'}
        </button>
      </div>

      <div className="p-4 flex flex-col flex-1 justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-stone-800/90 px-2.5 py-0.5 text-[11px] font-medium text-stone-300">
                <MapPin className="h-3 w-3 text-orange-400" />
                {regionLabel}
              </span>
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${dietBadgeColor}`}
              >
                {dish.diet}
              </span>
              {dish.source !== 'curated' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                  <Sparkles className="h-2.5 w-2.5" />
                  {dish.source === 'ai-generated' ? 'AI Chef' : 'TheMealDB'}
                </span>
              )}
            </div>

            <button
              type="button"
              aria-label={isFavorite ? 'Remove favorite' : 'Add favorite'}
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(dish.id);
              }}
              className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-800 hover:text-rose-400 cursor-pointer"
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>
          </div>

          {uploadErr && <p className="mt-1.5 text-[11px] text-rose-400">{uploadErr}</p>}

          <button
            type="button"
            onClick={() => onSelect(dish)}
            className="mt-3 block w-full text-left cursor-pointer"
          >
            <div className="flex items-baseline gap-2">
              <h3 className="font-display text-lg font-bold text-stone-100 group-hover:text-orange-400 transition leading-snug">
                {dish.name}
              </h3>
              {dish.nativeName && (
                <span className="text-xs text-stone-500 truncate">{dish.nativeName}</span>
              )}
            </div>
            <p className={`mt-1 text-xs leading-relaxed text-stone-400 ${isMasonry ? 'line-clamp-3' : 'line-clamp-2'}`}>
              {dish.tagline}
            </p>
          </button>

          {isMasonry && (
            <p className="mt-2 rounded-xl border border-stone-800/70 bg-stone-950/60 p-2.5 text-[11px] italic text-stone-400 line-clamp-3">
              "{dish.culturalStory}"
            </p>
          )}

          {/* Ways to cook tags */}
          <div className="mt-3 flex flex-wrap gap-1">
            {dish.cookingMethods.slice(0, 2).map((method) => (
              <span
                key={method}
                className="rounded-md bg-stone-950/80 px-2 py-0.5 text-[10px] text-stone-400 border border-stone-800/80"
              >
                {method}
              </span>
            ))}
          </div>
        </div>

        {/* Live Macros & Footer */}
        <div className="mt-4 space-y-3 border-t border-stone-800/80 pt-3">
          <div className="grid grid-cols-4 gap-1.5 text-center">
            <div className="rounded-lg bg-stone-950/80 py-1.5">
              <div className="text-[10px] text-stone-500">Kcal</div>
              <div className="text-xs font-bold text-stone-100">{m.calories}</div>
            </div>
            <div
              className={`rounded-lg py-1.5 ${
                macroMode === 'protein' || macroMode === 'mix'
                  ? 'bg-emerald-500/15 ring-1 ring-emerald-500/30'
                  : 'bg-stone-950/80'
              }`}
            >
              <div className="text-[10px] text-emerald-400">Protein</div>
              <div className="text-xs font-bold text-emerald-300">{m.proteinG}g</div>
            </div>
            <div
              className={`rounded-lg py-1.5 ${
                macroMode === 'carbs' || macroMode === 'mix'
                  ? 'bg-amber-500/15 ring-1 ring-amber-500/30'
                  : 'bg-stone-950/80'
              }`}
            >
              <div className="text-[10px] text-amber-400">Carbs</div>
              <div className="text-xs font-bold text-amber-300">{m.carbsG}g</div>
            </div>
            <div className="rounded-lg bg-stone-950/80 py-1.5">
              <div className="text-[10px] text-stone-400">Fat</div>
              <div className="text-xs font-bold text-stone-200">{m.fatG}g</div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-stone-400">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-stone-500" />
                {dish.prepMinutes + dish.cookMinutes}m
              </span>
              <span className="inline-flex items-center gap-1">
                <Flame className="h-3.5 w-3.5 text-orange-400" />
                {dish.difficulty}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onSelect(dish)}
              className="rounded-lg bg-orange-500/15 px-3 py-1 text-xs font-semibold text-orange-300 hover:bg-orange-500 hover:text-stone-950 transition cursor-pointer"
            >
              Cook Guide →
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
