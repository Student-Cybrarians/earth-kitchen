import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Bookmark,
  Check,
  ChefHat,
  Clock,
  Heart,
  ImagePlus,
  Loader2,
  Mic,
  MicOff,
  ShoppingCart,
  Sparkles,
  Sun,
  Trash2,
  UtensilsCrossed,
  Volume2,
} from 'lucide-react';
import { translateDishWithGemini } from '../services/recipeTranslator';
import { resolveRealIngredientPhotos } from '../services/realImageService';
import type { ResolvedAiCredential } from '../types/auth';
import type {
  AppLanguageCode,
  Dish,
  GroceryItem,
  MacroMode,
  MacroNutrition,
  SpiceLevel,
} from '../types/culinary';
import { getUiStrings, type UiStrings } from '../utils/i18n';
import { dishCoverKey, dishStepKey, type MediaMap } from '../utils/mediaStorage';
import {
  ACCEPTED_IMAGE_INPUT,
  getMediaBadgeLabel,
  readImageFileAsDataUrl,
} from '../utils/mediaUpload';
import { getDishArtworkDataUri } from '../utils/dishArtwork';
import { getIngredientVisual } from '../utils/ingredientVisuals';
import { formatMultilingualProductLine } from '../utils/productNames';
import { adaptDish } from '../utils/recipeEngine';
import { storage } from '../utils/storage';
import { getStepSceneMeta, type StepSceneType } from '../utils/stepVisuals';
import { ChefLiveStudio } from './ChefLiveStudio';
import { MacroToggleBar } from './MacroToggleBar';
import { StepVisualScene } from './StepVisualScene';

interface DishDetailCookViewProps {
  dish: Dish;
  mediaMap: MediaMap;
  realDishImageUrl?: string;
  realScenePhotos?: Partial<Record<StepSceneType, string>>;
  macroMode: MacroMode;
  onChangeMacro: (m: MacroMode) => void;
  spiceLevel: SpiceLevel;
  onChangeSpice: (s: SpiceLevel) => void;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onBack: () => void;
  onAddToGrocery: (items: Omit<GroceryItem, 'id' | 'checked'>[]) => void;
  onStartTimer: (label: string, dishName: string, seconds: number) => void;
  onUploadDishMedia: (dishId: string, dataUrl: string) => void;
  onRemoveDishMedia: (dishId: string) => void;
  onUploadStepMedia: (dishId: string, stepNumber: number, dataUrl: string) => void;
  onRemoveStepMedia: (dishId: string, stepNumber: number) => void;
  credential: ResolvedAiCredential;
  textModel: string;
  liveModel: string;
  uiStrings?: UiStrings;
  recipeUiStrings?: UiStrings;
  recipeLanguage?: AppLanguageCode;
  onOpenSettings: () => void;
  onHistoryEvent?: (eventType: 'step_completed' | 'chef_question', detail?: string) => void;
  onLogNutrition?: (dish: Dish, macros: MacroNutrition, servings: number) => void;
}

export function DishDetailCookView({
  dish,
  mediaMap,
  realDishImageUrl,
  realScenePhotos,
  macroMode,
  onChangeMacro,
  spiceLevel,
  onChangeSpice,
  isFavorite,
  onToggleFavorite,
  onBack,
  onAddToGrocery,
  onStartTimer,
  onUploadDishMedia,
  onRemoveDishMedia,
  onUploadStepMedia,
  onRemoveStepMedia,
  credential,
  textModel,
  liveModel,
  uiStrings,
  recipeUiStrings,
  recipeLanguage = 'en',
  onOpenSettings,
  onHistoryEvent,
  onLogNutrition,
}: DishDetailCookViewProps) {
  const [loggedToday, setLoggedToday] = useState(false);
  const ui = uiStrings ?? getUiStrings('en');
  const rUi = recipeUiStrings ?? getUiStrings(recipeLanguage);
  const [translatedDish, setTranslatedDish] = useState<Dish | null>(null);
  const [translatingRecipe, setTranslatingRecipe] = useState(false);
  const activeDish = recipeLanguage !== 'en' && translatedDish ? translatedDish : dish;
  const [servings, setServings] = useState(dish.baseServings);
  const [checkedIngIds, setCheckedIngIds] = useState<string[]>([]);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [voiceCookOn, setVoiceCookOn] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [note, setNote] = useState(() => storage.getDishNote(dish.id));
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [mediaError, setMediaError] = useState('');
  const [brokenHeroUrl, setBrokenHeroUrl] = useState<string | null>(null);
  const [ingredientPhotos, setIngredientPhotos] = useState<Record<string, string>>({});
  const [brokenIngIds, setBrokenIngIds] = useState<Record<string, boolean>>({});

  const dishMediaInputRef = useRef<HTMLInputElement | null>(null);
  const stepMediaInputRef = useRef<HTMLInputElement | null>(null);
  const targetStepForUploadRef = useRef<number>(1);
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  const customDishCover = mediaMap[dishCoverKey(dish.id)];
  const validRealHero =
    realDishImageUrl && realDishImageUrl !== brokenHeroUrl ? realDishImageUrl : undefined;
  const dishHeroImage =
    customDishCover || dish.imageUrl || validRealHero || getDishArtworkDataUri(dish);
  const hasRealDishImage = Boolean(customDishCover || dish.imageUrl || validRealHero);
  const dishMediaBadge = customDishCover
    ? getMediaBadgeLabel(dishHeroImage)
    : hasRealDishImage
      ? 'REAL DISH PHOTO'
      : 'FINAL COOKED DISH';

  useEffect(() => {
    setServings(dish.baseServings);
    setCheckedIngIds([]);
    setCurrentStepIdx(0);
    setCompletedSteps([]);
    setNote(storage.getDishNote(dish.id));
    setTranslatedDish(null);
  }, [dish.id, dish.baseServings]);

  useEffect(() => {
    if (recipeLanguage === 'en') {
      setTranslatedDish(null);
      setTranslatingRecipe(false);
      return;
    }
    let cancelled = false;
    setTranslatingRecipe(true);
    void translateDishWithGemini({
      dish,
      targetLang: recipeLanguage,
      credential,
      model: textModel,
    })
      .then((res) => {
        if (!cancelled) setTranslatedDish(res);
      })
      .finally(() => {
        if (!cancelled) setTranslatingRecipe(false);
      });
    return () => {
      cancelled = true;
    };
  }, [dish, recipeLanguage, credential, textModel]);

  const adapted = useMemo(
    () => adaptDish(activeDish, macroMode, servings, spiceLevel),
    [activeDish, macroMode, servings, spiceLevel],
  );

  useEffect(() => {
    let active = true;
    setBrokenIngIds({});
    void resolveRealIngredientPhotos(adapted.ingredients).then((map) => {
      if (active) setIngredientPhotos(map);
    });
    return () => {
      active = false;
    };
  }, [dish.id, macroMode]);

  const activeStep = activeDish.steps[currentStepIdx] ?? activeDish.steps[0];

  const speakStep = (stepIndex: number) => {
    const st = activeDish.steps[stepIndex];
    if (!st || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(
      `Step ${st.stepNumber}: ${st.title}. ${st.instruction}. Cue: ${st.sensoryCue}`,
    );
    utter.rate = 0.98;
    window.speechSynthesis.speak(utter);
  };

  // Screen Wake Lock
  const toggleWakeLock = async () => {
    try {
      if (wakeLockActive) {
        await wakeLockRef.current?.release();
        wakeLockRef.current = null;
        setWakeLockActive(false);
      } else if ('wakeLock' in navigator) {
        const sentinel = await (
          navigator as unknown as {
            wakeLock: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
          }
        ).wakeLock.request('screen');
        wakeLockRef.current = sentinel;
        setWakeLockActive(true);
      }
    } catch {
      setWakeLockActive(false);
    }
  };

  // Hands-free voice recognition commands
  useEffect(() => {
    if (!voiceCookOn) {
      recognitionRef.current?.stop();
      recognitionRef.current = null;
      return;
    }

    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceTranscript('Voice commands unsupported in this browser; tap Read Step instead.');
      return;
    }

    const rec = new SpeechRec() as {
      continuous: boolean;
      interimResults: boolean;
      lang: string;
      onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      start: () => void;
      stop: () => void;
    };

    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = 'en-US';

    rec.onresult = (ev) => {
      const last = ev.results[ev.results.length - 1];
      const text = last?.[0]?.transcript?.toLowerCase().trim() ?? '';
      setVoiceTranscript(`Heard: "${text}"`);
      if (text.includes('next')) {
        setCurrentStepIdx((prev) => {
          const next = Math.min(dish.steps.length - 1, prev + 1);
          speakStep(next);
          return next;
        });
      } else if (text.includes('back') || text.includes('previous')) {
        setCurrentStepIdx((prev) => {
          const next = Math.max(0, prev - 1);
          speakStep(next);
          return next;
        });
      } else if (text.includes('repeat') || text.includes('read')) {
        speakStep(currentStepIdx);
      } else if (text.includes('timer') && activeStep?.durationSeconds) {
        onStartTimer(activeStep.title, dish.name, activeStep.durationSeconds);
      }
    };

    rec.onerror = () => {
      // Silently ignore intermittent mic stops
    };

    try {
      rec.start();
      recognitionRef.current = rec;
    } catch {
      // Ignore already started
    }

    return () => {
      rec.stop();
    };
  }, [voiceCookOn, dish.id, currentStepIdx]);

  useEffect(() => {
    return () => {
      void wakeLockRef.current?.release();
      recognitionRef.current?.stop();
    };
  }, []);

  const handleToggleIngredient = (id: string) => {
    setCheckedIngIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleAddMissingGrocery = () => {
    const missing = adapted.ingredients.filter((i) => !checkedIngIds.includes(i.id));
    onAddToGrocery(
      missing.map((i) => ({
        name: i.name,
        amountText: i.displayAmount,
        category: i.category,
        dishName: dish.name,
      })),
    );
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 2200);
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-stone-800 bg-stone-900 px-3.5 py-2 text-xs font-semibold text-stone-200 hover:bg-stone-800 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          {ui.backToRecipes}
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void toggleWakeLock()}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
              wakeLockActive
                ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                : 'border-stone-800 bg-stone-900 text-stone-300 hover:bg-stone-800'
            }`}
          >
            <Sun className="h-3.5 w-3.5" />
            {wakeLockActive ? 'Screen Awake ON' : 'Keep Screen Awake'}
          </button>

          <button
            type="button"
            onClick={() => setVoiceCookOn((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
              voiceCookOn
                ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                : 'border-stone-800 bg-stone-900 text-stone-300 hover:bg-stone-800'
            }`}
          >
            {voiceCookOn ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
            {voiceCookOn ? 'Voice Cook ON' : 'Hands-Free Voice'}
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(dish.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
              isFavorite
                ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                : 'border-stone-800 bg-stone-900 text-stone-300 hover:bg-stone-800'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
            {isFavorite ? 'Saved' : 'Save'}
          </button>

          {onLogNutrition && (
            <button
              type="button"
              onClick={() => {
                onLogNutrition(activeDish, adapted.macrosPerServing, servings);
                setLoggedToday(true);
                window.setTimeout(() => setLoggedToday(false), 2200);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 cursor-pointer"
            >
              <Activity className="h-3.5 w-3.5" />
              {loggedToday ? 'Logged Today ✓' : 'Log Meal Nutrition'}
            </button>
          )}
        </div>
      </div>

      {voiceCookOn && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-200">
          <strong>Hands-Free Voice Commands:</strong> Say <em>"Next"</em>, <em>"Back"</em>,{' '}
          <em>"Repeat"</em>, or <em>"Timer"</em>. {voiceTranscript && `· ${voiceTranscript}`}
        </div>
      )}

      {/* Dish Hero */}
      <section className="rounded-2xl border border-stone-800 bg-gradient-to-br from-stone-900 via-stone-900 to-orange-950/20 p-5 sm:p-6 space-y-4">
        <input
          ref={dishMediaInputRef}
          type="file"
          accept={ACCEPTED_IMAGE_INPUT}
          className="hidden"
          aria-label="Upload dish cover GIF or PNG"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file) return;
            setMediaError('');
            void readImageFileAsDataUrl(file)
              .then((url) => onUploadDishMedia(dish.id, url))
              .catch((err) => setMediaError(err instanceof Error ? err.message : 'Upload failed'));
          }}
        />
        <input
          ref={stepMediaInputRef}
          type="file"
          accept={ACCEPTED_IMAGE_INPUT}
          className="hidden"
          aria-label="Upload recipe step GIF or PNG"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file) return;
            const stepNum = targetStepForUploadRef.current;
            setMediaError('');
            void readImageFileAsDataUrl(file)
              .then((url) => onUploadStepMedia(dish.id, stepNum, url))
              .catch((err) => setMediaError(err instanceof Error ? err.message : 'Upload failed'));
          }}
        />

        <div className="relative max-h-72 w-full overflow-hidden rounded-xl border border-stone-800 bg-stone-950">
          <img
            src={dishHeroImage}
            alt={dish.name}
            onError={() => {
              if (realDishImageUrl && dishHeroImage === realDishImageUrl) {
                setBrokenHeroUrl(realDishImageUrl);
              }
            }}
            className="max-h-72 w-full object-cover"
          />
          {dishMediaBadge && (
            <span className="absolute top-2.5 left-2.5 rounded-md bg-stone-950/85 px-2.5 py-0.5 text-[11px] font-bold text-orange-300 border border-orange-500/30 backdrop-blur">
              {dishMediaBadge}
            </span>
          )}
          <div className="absolute bottom-2.5 right-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => dishMediaInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-stone-950/85 px-3 py-1.5 text-xs font-semibold text-stone-100 hover:bg-orange-500 hover:text-stone-950 cursor-pointer backdrop-blur"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              {hasRealDishImage ? 'Replace GIF/PNG' : 'Upload Real GIF/PNG'}
            </button>
            {customDishCover && (
              <button
                type="button"
                onClick={() => onRemoveDishMedia(dish.id)}
                className="inline-flex items-center gap-1 rounded-lg bg-rose-950/90 px-2.5 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-800 cursor-pointer backdrop-blur"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-orange-400">
              <span>{dish.continent}</span>
              <span>·</span>
              <span>{dish.country}</span>
              <span>·</span>
              <span>{dish.state}</span>
              {dish.indiaZone && (
                <span className="rounded-full bg-orange-500/20 px-2.5 py-0.5 text-[11px] text-orange-300">
                  {dish.indiaZone} India
                </span>
              )}
            </div>
            <h1 className="text-2xl font-extrabold text-stone-50 sm:text-3xl">
              {activeDish.name}{' '}
              {activeDish.nativeName && (
                <span className="text-lg font-normal text-stone-400">({activeDish.nativeName})</span>
              )}
            </h1>
            <p className="text-sm text-stone-300">{activeDish.tagline}</p>
            <p className="text-xs leading-relaxed text-stone-400 pt-1">{activeDish.culturalStory}</p>
            {translatingRecipe && (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-orange-500/30 bg-orange-500/10 px-2.5 py-1 text-[11px] text-orange-200">
                <Loader2 className="h-3 w-3 animate-spin" />
                {rUi.translatingBanner}
              </div>
            )}
            {mediaError && <p className="text-xs text-rose-400 pt-1">{mediaError}</p>}
          </div>

          {/* Flavor DNA */}
          <div className="w-full sm:w-64 rounded-xl border border-stone-800 bg-stone-950/70 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-stone-200">
              <span>Regional Flavor DNA</span>
              <span className="inline-flex items-center gap-1 text-stone-400 font-normal">
                <Clock className="h-3.5 w-3.5" />
                {dish.prepMinutes + dish.cookMinutes} min
              </span>
            </div>
            {(
              [
                ['Heat', dish.flavorProfile.heat, 'bg-rose-500'],
                ['Tang', dish.flavorProfile.tang, 'bg-amber-400'],
                ['Richness', dish.flavorProfile.richness, 'bg-orange-500'],
                ['Aroma', dish.flavorProfile.aroma, 'bg-emerald-400'],
                ['Umami', dish.flavorProfile.umami, 'bg-sky-400'],
              ] as const
            ).map(([label, val, color]) => (
              <div key={label} className="flex items-center gap-2 text-[11px]">
                <span className="w-14 text-stone-400">{label}</span>
                <div className="flex-1 h-1.5 rounded-full bg-stone-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${color}`}
                    style={{ width: `${Math.min(100, val * 20)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Ways to Cook + Equipment */}
        <div className="grid grid-cols-1 gap-3 border-t border-stone-800/80 pt-4 sm:grid-cols-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">
              <ChefHat className="h-3.5 w-3.5 text-orange-400" />
              {rUi.waysToCookHeading}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {activeDish.cookingMethods.map((m) => (
                <span
                  key={m}
                  className="rounded-lg border border-orange-500/25 bg-orange-500/10 px-2.5 py-1 text-xs font-medium text-orange-200"
                >
                  {m}
                </span>
              ))}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">
              <UtensilsCrossed className="h-3.5 w-3.5 text-amber-400" />
              Equipment Needed
            </div>
            <div className="flex flex-wrap gap-1.5">
              {dish.equipment.map((eq) => (
                <span
                  key={eq}
                  className="rounded-lg border border-stone-800 bg-stone-950 px-2.5 py-1 text-xs text-stone-300"
                >
                  {eq}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Macro Toggle + Scaler */}
        <div className="border-t border-stone-800/80 pt-4 space-y-3">
          <MacroToggleBar
            macroMode={macroMode}
            onChangeMacro={onChangeMacro}
            spiceLevel={spiceLevel}
            onChangeSpice={onChangeSpice}
            servings={servings}
            onChangeServings={setServings}
          />

          {/* Live Macro Summary Banner */}
          <div className="rounded-xl border border-stone-800 bg-stone-950/80 p-3.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-orange-400" />
                <span className="text-sm font-bold text-stone-100">{adapted.macroLabel}</span>
              </div>
              <p className="text-xs text-stone-400">{adapted.macroSummary}</p>
              {adapted.swaps.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {adapted.swaps.map((s, idx) => (
                    <span
                      key={idx}
                      className="rounded-md bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[11px] text-emerald-300"
                    >
                      {s.replace ? `${s.replace} → ` : ''}
                      <strong>{s.with}</strong> ({s.note})
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="text-center">
                <div className="text-[10px] text-stone-500">KCAL</div>
                <div className="text-base font-extrabold text-stone-100">
                  {adapted.macrosPerServing.calories}
                </div>
              </div>
              <div className="text-center">
                <div className="text-[10px] text-emerald-400">PROTEIN</div>
                <div className="text-base font-extrabold text-emerald-300">
                  {adapted.macrosPerServing.proteinG}g
                </div>
              </div>
              <div className="text-center">
                <div className="text-[10px] text-amber-400">CARBS</div>
                <div className="text-base font-extrabold text-amber-300">
                  {adapted.macrosPerServing.carbsG}g
                </div>
              </div>
              <div className="text-center">
                <div className="text-[10px] text-stone-400">FAT</div>
                <div className="text-base font-extrabold text-stone-200">
                  {adapted.macrosPerServing.fatG}g
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Split Workspace: Steps + Ingredients on Left, Live Chef Studio on Right */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 7 cols: Ingredients + Step-by-Step Guided Cooking */}
        <div className="space-y-6 lg:col-span-7">
          {/* Ingredients Card */}
          <section className="rounded-2xl border border-stone-800 bg-stone-900/70 p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-stone-100">
                  {rUi.ingredientsHeading} ({adapted.servings})
                </h2>
                <p className="text-xs text-stone-400">
                  Check off what you already have in your kitchen
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddMissingGrocery}
                className="inline-flex items-center gap-1.5 rounded-xl bg-stone-800 px-3 py-1.5 text-xs font-semibold text-stone-200 hover:bg-orange-500 hover:text-stone-950 transition cursor-pointer"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                {addedFeedback ? '✓' : rUi.addAllGrocery}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {adapted.ingredients.map((ing) => {
                const checked = checkedIngIds.includes(ing.id);
                const visual = getIngredientVisual(ing.name, ing.category);
                const realIngUrl = !brokenIngIds[ing.id] ? ingredientPhotos[ing.id] : undefined;
                return (
                  <button
                    key={ing.id}
                    type="button"
                    onClick={() => handleToggleIngredient(ing.id)}
                    className={`flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition cursor-pointer ${
                      checked
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-stone-400 line-through'
                        : ing.isBonus
                          ? 'border-orange-500/30 bg-orange-500/10 text-stone-100'
                          : 'border-stone-800 bg-stone-950/60 text-stone-200 hover:border-stone-700'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          checked
                            ? 'border-emerald-400 bg-emerald-500 text-stone-950'
                            : 'border-stone-600'
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" />}
                      </span>
                      <span
                        title={visual.label}
                        className={`flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border text-base ${visual.bgClass} ${visual.borderClass}`}
                      >
                        {realIngUrl ? (
                          <img
                            src={realIngUrl}
                            alt={ing.name}
                            loading="lazy"
                            onError={() =>
                              setBrokenIngIds((prev) => ({ ...prev, [ing.id]: true }))
                            }
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          visual.emoji
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-medium">
                          {ing.name}
                          {ing.isBonus && (
                            <span className="ml-1.5 rounded bg-orange-500/20 px-1 text-[10px] text-orange-300">
                              {macroMode}
                            </span>
                          )}
                        </span>
                        <span className="block truncate text-[10px] text-stone-400">
                          {formatMultilingualProductLine(ing.name)}
                        </span>
                        <span className="block text-[9px] text-stone-500">{visual.label}</span>
                      </span>
                    </span>
                    <span className="shrink-0 font-bold text-orange-300">{ing.displayAmount}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step-by-Step Guided Cooking */}
          <section className="rounded-2xl border border-stone-800 bg-stone-900/70 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-stone-100">
                  {rUi.stepsHeading}
                </h2>
                <p className="text-xs text-stone-400">
                  {rUi.stepsSubheading}
                </p>
              </div>
              <button
                type="button"
                onClick={() => speakStep(currentStepIdx)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-stone-800 px-3 py-1.5 text-xs font-semibold text-stone-200 hover:bg-stone-700 cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5 text-orange-400" />
                {rUi.readStepAloud}
              </button>
            </div>

            {adapted.stepTips.length > 0 && (
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                <strong>{adapted.macroLabel}:</strong> {adapted.stepTips.join(' ')}
              </div>
            )}

            <div className="space-y-3">
              {activeDish.steps.map((st, idx) => {
                const isActive = idx === currentStepIdx;
                const isDone = completedSteps.includes(st.stepNumber);
                const customStepImg = mediaMap[dishStepKey(dish.id, st.stepNumber)];
                const stepImg = customStepImg || st.mediaUrl;
                const stepBadge = getMediaBadgeLabel(stepImg);
                const stepMeta = getStepSceneMeta(st);
                return (
                  <div
                    key={st.stepNumber}
                    onClick={() => setCurrentStepIdx(idx)}
                    className={`rounded-2xl border p-4 transition cursor-pointer ${
                      isActive
                        ? 'border-orange-500 bg-stone-950/90 ring-1 ring-orange-500/30'
                        : isDone
                          ? 'border-emerald-500/25 bg-stone-950/40 opacity-80'
                          : 'border-stone-800 bg-stone-950/50 hover:border-stone-700'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const isAdding = !completedSteps.includes(st.stepNumber);
                            setCompletedSteps((prev) =>
                              isAdding
                                ? [...prev, st.stepNumber]
                                : prev.filter((n) => n !== st.stepNumber),
                            );
                            if (isAdding) {
                              onHistoryEvent?.(
                                'step_completed',
                                `Completed Step ${st.stepNumber}: ${st.title}`,
                              );
                            }
                          }}
                          className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold cursor-pointer ${
                            isDone
                              ? 'bg-emerald-500 text-stone-950'
                              : isActive
                                ? 'bg-orange-500 text-stone-950'
                                : 'bg-stone-800 text-stone-300'
                          }`}
                        >
                          {isDone ? <Check className="h-4 w-4" /> : st.stepNumber}
                        </button>
                        <div>
                          <h3 className="text-sm font-bold text-stone-100">
                            <span className="mr-1.5" aria-hidden="true">
                              {stepMeta.emoji}
                            </span>
                            {st.title}
                          </h3>
                          <span className="text-[11px] text-stone-400">{st.technique}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-stone-800 px-2.5 py-0.5 text-[11px] font-medium text-rose-300">
                          <span>{stepMeta.heatEmoji}</span>
                          {st.heat} Heat
                        </span>
                        {st.durationSeconds && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onStartTimer(st.title, dish.name, st.durationSeconds!);
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-orange-500/20 border border-orange-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-orange-300 hover:bg-orange-500 hover:text-stone-950 cursor-pointer"
                          >
                            <span>⏱️</span>
                            {Math.max(1, Math.round(st.durationSeconds / 60))}m Timer
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            targetStepForUploadRef.current = st.stepNumber;
                            stepMediaInputRef.current?.click();
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-stone-700 bg-stone-900 px-2.5 py-0.5 text-[11px] font-semibold text-stone-300 hover:border-orange-400 hover:text-orange-200 cursor-pointer"
                        >
                          <ImagePlus className="h-3 w-3" />
                          {stepImg ? 'Replace GIF/PNG' : 'Add Step GIF/PNG'}
                        </button>
                      </div>
                    </div>

                    <div className="mt-2.5">
                      <StepVisualScene
                        step={st}
                        realSceneUrl={realScenePhotos?.[getStepSceneMeta(st).scene]}
                      />
                    </div>

                    <p className="mt-2.5 text-sm leading-relaxed text-stone-200">
                      {st.instruction}
                    </p>

                    {stepImg && (
                      <div className="relative mt-3 overflow-hidden rounded-xl border border-stone-800 bg-stone-900">
                        <img
                          src={stepImg}
                          alt={`Step ${st.stepNumber}: ${st.title}`}
                          className="max-h-64 w-full object-contain bg-stone-950"
                        />
                        {stepBadge && (
                          <span className="absolute top-2 left-2 rounded bg-stone-950/85 px-2 py-0.5 text-[10px] font-bold text-orange-300 border border-orange-500/30">
                            {stepBadge}
                          </span>
                        )}
                        {customStepImg && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onRemoveStepMedia(dish.id, st.stepNumber);
                            }}
                            className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-lg bg-rose-950/90 px-2 py-1 text-[10px] font-semibold text-rose-200 hover:bg-rose-800 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                            Remove
                          </button>
                        )}
                      </div>
                    )}

                    <div className="mt-3 rounded-xl bg-stone-900/90 border border-stone-800/80 px-3 py-2 text-xs text-amber-200">
                      <strong>👀 {rUi.sensoryCueLabel}:</strong> {st.sensoryCue}
                    </div>
                    {st.tip && (
                      <p className="mt-2 text-xs text-stone-400">
                        <strong>💡 {rUi.proTipLabel}:</strong> {st.tip}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Step Nav */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={currentStepIdx === 0}
                onClick={() => setCurrentStepIdx((i) => Math.max(0, i - 1))}
                className="rounded-xl border border-stone-800 bg-stone-950 px-4 py-2 text-xs font-semibold text-stone-200 disabled:opacity-40 cursor-pointer"
              >
                {rUi.previousStep}
              </button>
              <button
                type="button"
                disabled={currentStepIdx >= activeDish.steps.length - 1}
                onClick={() => {
                  const currStep = activeDish.steps[currentStepIdx];
                  if (currStep && !completedSteps.includes(currStep.stepNumber)) {
                    setCompletedSteps((p) => [...p, currStep.stepNumber]);
                    onHistoryEvent?.(
                      'step_completed',
                      `Completed Step ${currStep.stepNumber}: ${currStep.title}`,
                    );
                  }
                  setCurrentStepIdx((i) => Math.min(activeDish.steps.length - 1, i + 1));
                }}
                className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-stone-950 hover:bg-orange-400 disabled:opacity-40 cursor-pointer"
              >
                {rUi.nextStep}
              </button>
            </div>
          </section>

          {/* Personal Notes (Saved Offline) */}
          <section className="rounded-2xl border border-stone-800 bg-stone-900/60 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-stone-300">
              <Bookmark className="h-3.5 w-3.5 text-amber-400" />
              {rUi.notesHeading}
            </div>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                storage.setDishNote(dish.id, e.target.value);
              }}
              placeholder="Write your tweaks (e.g., extra curry leaves, 2 mins less pressure)..."
              className="w-full rounded-xl border border-stone-800 bg-stone-950 px-3 py-2 text-xs text-stone-200 placeholder:text-stone-500 focus:border-orange-500 focus:outline-none"
            />
          </section>
        </div>

        {/* Right 5 cols: Sticky Gemini Dish Chat + Live Camera */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <ChefLiveStudio
              dish={activeDish}
              macroMode={macroMode}
              servings={servings}
              spiceLevel={spiceLevel}
              currentStepIndex={currentStepIdx}
              credential={credential}
              textModel={textModel}
              liveModel={liveModel}
              recipeLanguage={recipeLanguage}
              onOpenSettings={onOpenSettings}
              onChefQuestion={(q) => onHistoryEvent?.('chef_question', q)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
