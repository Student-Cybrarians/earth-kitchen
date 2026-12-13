import { useRef, useState } from 'react';
import { Clock, Flame, Heart, ImagePlus, MapPin, Sparkles } from 'lucide-react';
import type { Dish, MacroMode } from '../types/culinary';
import {
  ACCEPTED_IMAGE_INPUT,
  getMediaBadgeLabel,
  readImageFileAsDataUrl,
} from '../utils/mediaUpload';
import { getDishArtworkDataUri } from '../utils/dishArtwork';
import { adaptDish } from '../utils/recipeEngine';

interface DishCardProps {
  dish: Dish;
  customImageUrl?: string;
  realImageUrl?: string;
  macroMode: MacroMode;
  isFavorite: boolean;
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

  return (
    <article className="group relative flex flex-col justify-between rounded-2xl border border-stone-800/90 bg-stone-900/75 overflow-hidden transition hover:-translate-y-0.5 hover:border-orange-500/50 hover:bg-stone-900">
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

      {/* Dish Cover Image / GIF / Plated Final Dish */}
      <div
        onClick={() => onSelect(dish)}
        className="relative h-40 w-full overflow-hidden bg-stone-950 cursor-pointer border-b border-stone-800/80"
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
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute top-2 left-2 flex items-center gap-1.5">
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
          className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-lg bg-stone-950/85 px-2.5 py-1 text-[10px] font-semibold text-stone-200 backdrop-blur hover:bg-orange-500 hover:text-stone-950 cursor-pointer"
        >
          <ImagePlus className="h-3 w-3" />
          {hasCustomUpload ? 'Change GIF/PNG' : 'Add GIF/PNG'}
        </button>
      </div>

      <div className="p-4 flex flex-col flex-1 justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-stone-800 px-2.5 py-0.5 text-[11px] font-medium text-stone-300">
                <MapPin className="h-3 w-3 text-orange-400" />
                {dish.indiaZone
                  ? `${dish.indiaZone} India · ${dish.state}`
                  : `${dish.country} · ${dish.state}`}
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

            <div className="flex items-center gap-1">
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
          </div>

          {uploadErr && <p className="mt-1.5 text-[11px] text-rose-400">{uploadErr}</p>}

          <button
            type="button"
            onClick={() => onSelect(dish)}
            className="mt-3 block w-full text-left cursor-pointer"
          >
            <div className="flex items-baseline gap-2">
              <h3 className="text-base font-bold text-stone-100 group-hover:text-orange-400 transition">
                {dish.name}
              </h3>
              {dish.nativeName && (
                <span className="text-xs text-stone-500 truncate">{dish.nativeName}</span>
              )}
            </div>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-stone-400">
              {dish.tagline}
            </p>
          </button>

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
    </article>
  );
}
