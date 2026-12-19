import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  Camera,
  ChefHat,
  Globe2,
  Heart,
  History,
  Info,
  Loader2,
  MessageSquareHeart,
  RefreshCw,
  Search,
  Settings,
  ShoppingCart,
  Sparkles,
  UserCircle2,
  Utensils,
} from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { AdBannerSlot } from './components/AdBannerSlot';
import { AiDishGeneratorModal } from './components/AiDishGeneratorModal';
import { AtlasExplorer } from './components/AtlasExplorer';
import { BentoHomeShowcase } from './components/BentoHomeShowcase';
import { CommunityHubModal, type HubTab } from './components/CommunityHubModal';
import { DishCard } from './components/DishCard';
import { DishDetailCookView } from './components/DishDetailCookView';
import { FridgeScannerModal } from './components/FridgeScannerModal';
import { GroceryDrawer } from './components/GroceryDrawer';
import { HistoryModal } from './components/HistoryModal';
import { HomeLayoutSwitcher } from './components/HomeLayoutSwitcher';
import { LanguageControls } from './components/LanguageControls';
import { MacroToggleBar } from './components/MacroToggleBar';
import { MealPlannerView } from './components/MealPlannerView';
import { PantryExplorerView } from './components/PantryExplorerView';
import { SettingsModal } from './components/SettingsModal';
import { TimerDock } from './components/TimerDock';
import { UpdateCenterModal } from './components/UpdateCenterModal';
import { APP_SUBTITLE, APP_VERSION, UPDATE_CHECK_INTERVAL_MS } from './config/appMeta';
import { CURATED_DISHES } from './data/dishes';
import { generateRegionalDish } from './services/geminiService';
import { resolveAiCredential } from './services/googleAuthService';
import { searchTheMealDb } from './services/mealDbService';
import {
  loadCuratedRealDishAndScenePhotos,
  resolveRealPhotoForDish,
} from './services/realImageService';
import {
  AppUpdater,
  checkGitHubReleaseUpdate,
  isNativeAndroid,
  type UpdateCheckResult,
} from './services/updateService';
import type { AuthPreference, GoogleAuthSession } from './types/auth';
import type {
  ActiveTimer,
  AppLanguageCode,
  AppSection,
  ContinentId,
  DietType,
  Dish,
  GroceryItem,
  HomeLayoutMode,
  IndiaZone,
  LanguageScopeMode,
  MacroMode,
  SpiceLevel,
  StudioPalette,
} from './types/culinary';
import { adConfig, type AdSettings } from './utils/adConfig';
import { getUiStrings, resolveEffectiveLanguages } from './utils/i18n';
import {
  getActiveUserIdentity,
  historyDb,
  type HistoryEventType,
  type UserHistoryEntry,
} from './utils/historyDb';
import {
  appendNutritionLog,
  getTodayDateKey,
  readNutritionLogs,
  readNutritionTargets,
  readWeekPlan,
  removeNutritionLog,
  saveNutritionTargets,
  saveWeekPlan,
  type NutritionLogEntry,
  type WeeklyMealPlan,
} from './utils/mealPlanner';
import { adaptDish } from './utils/recipeEngine';
import { profileStore, type UserProfile } from './utils/profileStore';
import {
  dishCoverKey,
  dishStepKey,
  mediaStorage,
  type MediaMap,
} from './utils/mediaStorage';
import { storage } from './utils/storage';
import type { StepSceneType } from './utils/stepVisuals';

function playTimerChime() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.7);
  } catch {
    // Ignore audio context restrictions
  }
}

export function App() {
  // User config & persisted state
  const [apiKey, setApiKey] = useState(() => storage.getApiKey());
  const [googleClientId, setGoogleClientId] = useState(() => storage.getGoogleClientId());
  const [googleSession, setGoogleSession] = useState<GoogleAuthSession | null>(() =>
    storage.getGoogleSession(),
  );
  const [authPreference, setAuthPreference] = useState<AuthPreference>(() =>
    storage.getAuthPreference(),
  );
  const resolvedCredential = useMemo(
    () => resolveAiCredential({ apiKey, googleSession, preference: authPreference }),
    [apiKey, googleSession, authPreference],
  );
  const [textModel, setTextModel] = useState(() => storage.getTextModel());
  const [liveModel, setLiveModel] = useState(() => storage.getLiveModel());
  const [savedDishes, setSavedDishes] = useState<Dish[]>(() => storage.getSavedDishes());
  const [favorites, setFavorites] = useState<string[]>(() => storage.getFavorites());
  const [groceryItems, setGroceryItems] = useState<GroceryItem[]>(() => storage.getGroceryList());
  const [mediaMap, setMediaMap] = useState<MediaMap>({});
  const [realDishPhotos, setRealDishPhotos] = useState<Record<string, string>>({});
  const [realScenePhotos, setRealScenePhotos] = useState<Partial<Record<StepSceneType, string>>>({});
  const [macroMode, setMacroMode] = useState<MacroMode>(() => storage.getMacroMode());
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>(() => storage.getSpiceLevel());

  // Navigation & layout studio filters
  const [activeSection, setActiveSection] = useState<AppSection>('atlas');
  const [homeLayout, setHomeLayout] = useState<HomeLayoutMode>(() => storage.getHomeLayout());
  const [studioPalette, setStudioPalette] = useState<StudioPalette>(() => storage.getStudioPalette());
  const [languageCode, setLanguageCode] = useState<AppLanguageCode>(() => storage.getLanguageCode());
  const [languageScope, setLanguageScope] = useState<LanguageScopeMode>(() =>
    storage.getLanguageScope(),
  );
  const { appLang, recipeLang } = useMemo(
    () => resolveEffectiveLanguages(languageCode, languageScope),
    [languageCode, languageScope],
  );
  const ui = useMemo(() => getUiStrings(appLang), [appLang]);
  const recipeUi = useMemo(() => getUiStrings(recipeLang), [recipeLang]);
  const [pantryIds, setPantryIds] = useState<string[]>(() => storage.getPantryIds());
  const [pantryCustom, setPantryCustom] = useState<string[]>(() => storage.getPantryCustomItems());
  const [pantryInventLoading, setPantryInventLoading] = useState(false);

  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedContinent, setSelectedContinent] = useState<ContinentId | 'All'>('All');
  const [selectedCountry, setSelectedCountry] = useState<string | 'All'>('All');
  const [selectedState, setSelectedState] = useState<string | 'All'>('All');
  const [selectedIndiaZone, setSelectedIndiaZone] = useState<IndiaZone | 'All'>('All');
  const [dietFilter, setDietFilter] = useState<DietType | 'All' | 'Saved'>('All');

  // External search results & modals
  const [mealDbResults, setMealDbResults] = useState<Dish[]>([]);
  const [mealDbLoading, setMealDbLoading] = useState(false);
  const [aiQuickLoading, setAiQuickLoading] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiPrefill, setAiPrefill] = useState<{
    continent?: ContinentId;
    country?: string;
    state?: string;
    indiaZone?: IndiaZone;
    query?: string;
  }>();
  const [fridgeOpen, setFridgeOpen] = useState(false);
  const [groceryOpen, setGroceryOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [hubOpen, setHubOpen] = useState(false);
  const [hubTab, setHubTab] = useState<HubTab>('profile');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [updatesOpen, setUpdatesOpen] = useState(false);

  const openHub = useCallback((tab: HubTab) => {
    setHubTab(tab);
    setHubOpen(true);
  }, []);

  // Per-user profile & history state
  const activeIdentity = useMemo(
    () => getActiveUserIdentity(googleSession),
    [googleSession],
  );
  const [activeProfile, setActiveProfile] = useState<UserProfile>(() =>
    profileStore.getProfile(getActiveUserIdentity(storage.getGoogleSession()).userId),
  );
  const [historyEntries, setHistoryEntries] = useState<UserHistoryEntry[]>([]);
  const [guestHistoryCount, setGuestHistoryCount] = useState(0);
  const [allHistoryUsers, setAllHistoryUsers] = useState<
    { userId: string; userName: string; count: number }[]
  >([]);
  const [adSettings, setAdSettings] = useState<AdSettings>(() => adConfig.get());
  const [mealPlan, setMealPlan] = useState<WeeklyMealPlan>(() =>
    readWeekPlan(getActiveUserIdentity(storage.getGoogleSession()).userId),
  );
  const [dailyTargets, setDailyTargets] = useState(() =>
    readNutritionTargets(getActiveUserIdentity(storage.getGoogleSession()).userId),
  );
  const [nutritionLogs, setNutritionLogs] = useState<NutritionLogEntry[]>(() =>
    readNutritionLogs(getActiveUserIdentity(storage.getGoogleSession()).userId),
  );

  // Auto + Manual Update State
  const [autoCheckUpdates, setAutoCheckUpdates] = useState(() => storage.getAutoCheckUpdates());
  const [autoInstallUpdates, setAutoInstallUpdates] = useState(() => storage.getAutoInstallUpdates());
  const [checkingUpdates, setCheckingUpdates] = useState(false);
  const [lastCheckedAt, setLastCheckedAt] = useState(() => storage.getLastUpdateCheck());
  const [releaseCheck, setReleaseCheck] = useState<UpdateCheckResult | null>(null);
  const releaseCheckRef = useRef<UpdateCheckResult | null>(null);
  const checkingUpdatesRef = useRef(false);
  const [installProgress, setInstallProgress] = useState<number | null>(null);
  const [installStatus, setInstallStatus] = useState('');
  const [needsUnknownPerm, setNeedsUnknownPerm] = useState(false);
  const swRegRef = useRef<ServiceWorkerRegistration | null>(null);
  const didLaunchCheckRef = useRef(false);
  const nativeAndroid = useMemo(() => isNativeAndroid(), []);

  const {
    needRefresh: [pwaNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, r) {
      if (nativeAndroid) {
        void r?.unregister();
        return;
      }
      swRegRef.current = r ?? null;
    },
  });

  // Multi-timer engine
  const [timers, setTimers] = useState<ActiveTimer[]>([]);

  const applyRestoredProfile = useCallback((restored: UserProfile, isReturningOrGuest: boolean) => {
    setActiveProfile(restored);
    if (isReturningOrGuest || restored.favorites.length > 0) {
      setFavorites(restored.favorites);
    }
    if (isReturningOrGuest || restored.pantryIds.length > 0) {
      setPantryIds(restored.pantryIds);
    }
    if (isReturningOrGuest || restored.pantryCustomItems.length > 0) {
      setPantryCustom(restored.pantryCustomItems);
    }
    setMacroMode(restored.defaultMacroMode);
    setSpiceLevel(restored.defaultSpiceLevel);
    if (restored.preferredLanguage) setLanguageCode(restored.preferredLanguage);
    if (restored.languageScope) setLanguageScope(restored.languageScope);
  }, []);

  useEffect(() => {
    void storage.loadApiKeySecure().then((key) => {
      if (key) setApiKey(key);
    });
    void storage.loadGoogleSessionSecure().then((sess) => {
      if (sess) {
        setGoogleSession(sess);
        const restored = profileStore.upsertOnLogin(sess);
        applyRestoredProfile(restored, restored.loginCount > 1);
      }
    });
    void mediaStorage.getAll().then(setMediaMap);
    void loadCuratedRealDishAndScenePhotos().then(({ dishes, scenes }) => {
      setRealDishPhotos((prev) => ({ ...dishes, ...prev }));
      setRealScenePhotos(scenes);
    });
  }, []);

  const refreshHistory = useCallback(async () => {
    const [entries, users, guestRows] = await Promise.all([
      historyDb.listByUser(activeIdentity.userId),
      historyDb.listAllUsersSummary(),
      activeIdentity.userId !== 'guest'
        ? historyDb.listByUser('guest')
        : Promise.resolve([] as UserHistoryEntry[]),
    ]);
    setHistoryEntries(entries);
    setAllHistoryUsers(users);
    setGuestHistoryCount(guestRows.length);
  }, [activeIdentity.userId]);

  useEffect(() => {
    setActiveProfile(profileStore.getProfile(activeIdentity.userId));
    setMealPlan(readWeekPlan(activeIdentity.userId));
    setDailyTargets(readNutritionTargets(activeIdentity.userId));
    setNutritionLogs(readNutritionLogs(activeIdentity.userId));
    void refreshHistory();
  }, [activeIdentity.userId, refreshHistory]);

  // Keep user's active cooking preferences, favorites & pantry preserved under their profile
  useEffect(() => {
    const synced = profileStore.syncWorkspaceState(activeIdentity.userId, {
      defaultMacroMode: macroMode,
      defaultSpiceLevel: spiceLevel,
      favorites,
      pantryIds,
      pantryCustomItems: pantryCustom,
      preferredLanguage: languageCode,
      languageScope,
    });
    setActiveProfile(synced);
  }, [
    activeIdentity.userId,
    macroMode,
    spiceLevel,
    favorites,
    pantryIds,
    pantryCustom,
    languageCode,
    languageScope,
  ]);

  const logUserHistory = useCallback(
    (eventType: HistoryEventType, opts?: { dish?: Dish; detail?: string }) => {
      void historyDb
        .recordEvent({
          userId: activeIdentity.userId,
          userName: activeIdentity.userName,
          userEmail: activeIdentity.userEmail,
          eventType,
          dishId: opts?.dish?.id,
          dishName: opts?.dish?.name,
          region: opts?.dish ? `${opts.dish.state}, ${opts.dish.country}` : undefined,
          macroMode,
          spiceLevel,
          detail: opts?.detail,
        })
        .then(() => refreshHistory());
    },
    [activeIdentity, macroMode, spiceLevel, refreshHistory],
  );

  const openDish = useCallback(
    (dish: Dish) => {
      setSelectedDish(dish);
      logUserHistory('dish_opened', {
        dish,
        detail: `Opened ${dish.name} (${macroMode.toUpperCase()} · ${spiceLevel})`,
      });
    },
    [logUserHistory, macroMode, spiceLevel],
  );

  useEffect(() => {
    if (!selectedDish) return;
    if (selectedDish.imageUrl || realDishPhotos[selectedDish.id]) return;
    void resolveRealPhotoForDish(selectedDish).then((url) => {
      if (url) {
        setRealDishPhotos((prev) => ({ ...prev, [selectedDish.id]: url }));
      }
    });
  }, [selectedDish, realDishPhotos]);

  const handleUploadDishMedia = (dishId: string, dataUrl: string) => {
    const key = dishCoverKey(dishId);
    setMediaMap((prev) => ({ ...prev, [key]: dataUrl }));
    void mediaStorage.setItem(key, dataUrl);
  };

  const handleRemoveDishMedia = (dishId: string) => {
    const key = dishCoverKey(dishId);
    setMediaMap((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    void mediaStorage.removeItem(key);
  };

  const handleUploadStepMedia = (dishId: string, stepNumber: number, dataUrl: string) => {
    const key = dishStepKey(dishId, stepNumber);
    setMediaMap((prev) => ({ ...prev, [key]: dataUrl }));
    void mediaStorage.setItem(key, dataUrl);
  };

  const handleRemoveStepMedia = (dishId: string, stepNumber: number) => {
    const key = dishStepKey(dishId, stepNumber);
    setMediaMap((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    void mediaStorage.removeItem(key);
  };

  const handleInstallApkUpdate = useCallback(async (overrideResult?: UpdateCheckResult) => {
    const target = overrideResult ?? releaseCheckRef.current;
    if (!target) return;

    // Silent OTA self-update first on native Android when a verified OTA manifest is newer
    if (nativeAndroid && target.otaAvailable && target.otaManifest) {
      setInstallProgress(15);
      setInstallStatus(`Streaming silent self-update v${target.otaManifest.version}...`);
      setNeedsUnknownPerm(false);
      try {
        const otaRes = await AppUpdater.applyOtaBundle({
          version: target.otaManifest.version,
          baseUrl: target.otaManifest.baseUrl,
          files: target.otaManifest.files,
        });
        if (otaRes.applied) {
          logUserHistory('app_updated', {
            detail: `Applied silent OTA bundle v${target.otaManifest.version}`,
          });
          setInstallProgress(100);
          setInstallStatus(
            otaRes.message || `Silently self-updated to v${target.otaManifest.version}`,
          );
          return;
        }
      } catch (err) {
        setInstallStatus(
          err instanceof Error
            ? `OTA fallback (${err.message}); checking native APK...`
            : 'OTA fallback; checking native APK...',
        );
      }
    }

    if (!target.apkDownloadUrl) return;

    if (!nativeAndroid) {
      window.open(target.apkDownloadUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    setInstallProgress(0);
    setInstallStatus('Starting verified APK download...');
    setNeedsUnknownPerm(false);
    try {
      const res = await AppUpdater.downloadAndInstallApk({
        url: target.apkDownloadUrl,
        fileName: target.apkFileName || `EarthKitchen-v${target.latestVersion}.apk`,
        sha256: target.sha256Expected,
      });
      if (res.needsPermission) {
        setNeedsUnknownPerm(true);
        setInstallProgress(null);
        setInstallStatus(res.message || 'Permission required');
      }
    } catch (err) {
      setInstallProgress(null);
      setInstallStatus(err instanceof Error ? err.message : 'APK update failed');
    }
  }, [logUserHistory, nativeAndroid]);

  const handleCheckUpdates = useCallback(async (isAutoTrigger = false) => {
    if (checkingUpdatesRef.current) return;
    checkingUpdatesRef.current = true;
    setCheckingUpdates(true);
    try {
      await swRegRef.current?.update().catch(() => {});
      const ghResult = await checkGitHubReleaseUpdate();
      releaseCheckRef.current = ghResult;
      setReleaseCheck(ghResult);
      const now = Date.now();
      setLastCheckedAt(now);
      storage.setLastUpdateCheck(now);

      if (
        isAutoTrigger &&
        autoInstallUpdates &&
        nativeAndroid &&
        ((ghResult.otaAvailable && ghResult.otaManifest) ||
          (ghResult.status === 'update-available' && ghResult.apkDownloadUrl))
      ) {
        await handleInstallApkUpdate(ghResult);
      }
    } finally {
      checkingUpdatesRef.current = false;
      setCheckingUpdates(false);
    }
  }, [autoInstallUpdates, handleInstallApkUpdate, nativeAndroid]);

  // Listen to native APK download progress
  useEffect(() => {
    if (!nativeAndroid) return;
    let removeFn: (() => Promise<void>) | undefined;
    void AppUpdater.addListener('updateProgress', (ev) => {
      setInstallProgress(ev.progress);
      setInstallStatus(ev.status);
    }).then((handle) => {
      removeFn = handle.remove;
    });
    return () => {
      void removeFn?.();
    };
  }, [nativeAndroid]);

  // Auto-apply PWA update when autoInstallUpdates is ON (browser/PWA only)
  useEffect(() => {
    if (!nativeAndroid && pwaNeedRefresh && autoInstallUpdates) {
      void updateServiceWorker(true);
    }
  }, [nativeAndroid, pwaNeedRefresh, autoInstallUpdates, updateServiceWorker]);

  // Frequent background check (always check once on fresh launch + every 15 mins + tab focus)
  useEffect(() => {
    if (!autoCheckUpdates) return;
    if (!didLaunchCheckRef.current) {
      didLaunchCheckRef.current = true;
      void handleCheckUpdates(true);
    }

    const intervalId = window.setInterval(() => {
      void handleCheckUpdates(true);
    }, UPDATE_CHECK_INTERVAL_MS);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        const age = Date.now() - storage.getLastUpdateCheck();
        if (age >= UPDATE_CHECK_INTERVAL_MS) {
          void handleCheckUpdates(true);
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [autoCheckUpdates, handleCheckUpdates]);

  useEffect(() => {
    if (timers.every((t) => !t.running)) return;
    const id = window.setInterval(() => {
      setTimers((prev) =>
        prev.map((t) => {
          if (!t.running) return t;
          if (t.remainingSeconds <= 1) {
            playTimerChime();
            return { ...t, remainingSeconds: 0, running: false };
          }
          return { ...t, remainingSeconds: t.remainingSeconds - 1 };
        }),
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, [timers]);

  const handleChangeMacro = (m: MacroMode) => {
    setMacroMode(m);
    storage.setMacroMode(m);
  };

  const handleChangeSpice = (s: SpiceLevel) => {
    setSpiceLevel(s);
    storage.setSpiceLevel(s);
  };

  const handleToggleFavorite = (id: string) => {
    setFavorites(storage.toggleFavorite(id));
  };

  const handleAddToGrocery = (items: Omit<GroceryItem, 'id' | 'checked'>[]) => {
    setGroceryItems((prev) => {
      const additions: GroceryItem[] = items.map((it) => ({
        ...it,
        id: `gr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        checked: false,
      }));
      const next = [...prev, ...additions];
      storage.setGroceryList(next);
      return next;
    });
  };

  const handleToggleGrocery = (id: string) => {
    setGroceryItems((prev) => {
      const next = prev.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i));
      storage.setGroceryList(next);
      return next;
    });
  };

  const handleRemoveGrocery = (id: string) => {
    setGroceryItems((prev) => {
      const next = prev.filter((i) => i.id !== id);
      storage.setGroceryList(next);
      return next;
    });
  };

  const handleClearGrocery = () => {
    setGroceryItems([]);
    storage.setGroceryList([]);
  };

  const handleStartTimer = (label: string, dishName: string, seconds: number) => {
    setTimers((prev) => [
      ...prev,
      {
        id: `tm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label,
        dishName,
        totalSeconds: seconds,
        remainingSeconds: seconds,
        running: true,
      },
    ]);
  };

  const allLocalDishes = useMemo(() => {
    const map = new Map<string, Dish>();
    for (const d of savedDishes) map.set(d.id, d);
    for (const d of CURATED_DISHES) if (!map.has(d.id)) map.set(d.id, d);
    for (const d of mealDbResults) if (!map.has(d.id)) map.set(d.id, d);
    return Array.from(map.values());
  }, [savedDishes, mealDbResults]);

  const filteredDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allLocalDishes.filter((d) => {
      if (selectedContinent !== 'All' && d.continent !== selectedContinent) return false;
      if (selectedCountry !== 'All' && d.country !== selectedCountry) return false;
      if (selectedState !== 'All' && d.state !== selectedState) return false;
      if (selectedIndiaZone !== 'All' && d.indiaZone !== selectedIndiaZone) return false;

      if (dietFilter === 'Saved') {
        if (!favorites.includes(d.id) && d.source !== 'ai-generated') return false;
      } else if (dietFilter !== 'All' && d.diet !== dietFilter) {
        return false;
      }

      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        (d.nativeName?.toLowerCase().includes(q) ?? false) ||
        d.country.toLowerCase().includes(q) ||
        d.state.toLowerCase().includes(q) ||
        (d.indiaZone?.toLowerCase().includes(q) ?? false) ||
        d.tagline.toLowerCase().includes(q) ||
        d.ingredients.some((i) => i.name.toLowerCase().includes(q))
      );
    });
  }, [
    allLocalDishes,
    selectedContinent,
    selectedCountry,
    selectedState,
    selectedIndiaZone,
    dietFilter,
    favorites,
    searchQuery,
  ]);

  const handleMealDbLookup = async () => {
    if (!searchQuery.trim()) return;
    setMealDbLoading(true);
    try {
      const results = await searchTheMealDb(searchQuery);
      setMealDbResults(results);
    } finally {
      setMealDbLoading(false);
    }
  };

  const handleGenerateFromScan = async (dishName: string, region: string) => {
    if (resolvedCredential.mode === 'none') {
      setSettingsOpen(true);
      return;
    }
    setAiQuickLoading(true);
    try {
      const dish = await generateRegionalDish({
        query: `${dishName} (${region})`,
        credential: resolvedCredential,
        model: textModel,
      });
      const updated = storage.saveDish(dish);
      setSavedDishes(updated);
      logUserHistory('fridge_scan', {
        dish,
        detail: `Scanned & generated ${dishName} (${region})`,
      });
      openDish(dish);
    } catch {
      setAiPrefill({ query: dishName });
      setAiModalOpen(true);
    } finally {
      setAiQuickLoading(false);
    }
  };

  const handleTogglePantryId = (id: string) => {
    setPantryIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      storage.setPantryIds(next);
      return next;
    });
  };

  const handleSetPantryPreset = (ids: string[]) => {
    setPantryIds(ids);
    storage.setPantryIds(ids);
  };

  const handleAddCustomPantryItem = (name: string) => {
    setPantryCustom((prev) => {
      if (prev.some((x) => x.toLowerCase() === name.toLowerCase())) return prev;
      const next = [...prev, name];
      storage.setPantryCustomItems(next);
      return next;
    });
  };

  const handleRemoveCustomPantryItem = (name: string) => {
    setPantryCustom((prev) => {
      const next = prev.filter((x) => x !== name);
      storage.setPantryCustomItems(next);
      return next;
    });
  };

  const handleClearPantry = () => {
    setPantryIds([]);
    setPantryCustom([]);
    storage.setPantryIds([]);
    storage.setPantryCustomItems([]);
  };

  const handleInventRecipeFromPantry = async (
    ingredientLabels: string[],
    diet: DietType | 'All',
  ) => {
    if (resolvedCredential.mode === 'none') {
      setSettingsOpen(true);
      return;
    }
    if (ingredientLabels.length === 0) return;
    setPantryInventLoading(true);
    try {
      const dish = await generateRegionalDish({
        query: `Chef Signature Recipe made with ${ingredientLabels.slice(0, 6).join(', ')}`,
        dietPreference: diet === 'All' ? 'Any' : diet,
        pantryIngredients: ingredientLabels,
        macroMode,
        recipeLanguage: recipeLang,
        credential: resolvedCredential,
        model: textModel,
      });
      setSavedDishes(storage.saveDish(dish));
      logUserHistory('ai_dish_generated', {
        dish,
        detail: `Invented from Pantry Basket (${ingredientLabels.length} ingredients)`,
      });
      openDish(dish);
    } catch {
      setAiPrefill({ query: `Recipe using ${ingredientLabels.slice(0, 5).join(', ')}` });
      setAiModalOpen(true);
    } finally {
      setPantryInventLoading(false);
    }
  };

  const activeGroceryCount = groceryItems.filter((i) => !i.checked).length;
  const totalPantryCount = pantryIds.length + pantryCustom.length;

  return (
    <div
      data-studio-palette={studioPalette}
      className="ek-studio-bg min-h-screen text-stone-100 flex flex-col pb-20 md:pb-0"
    >
      {/* Glassmorphic Studio Header */}
      <header className="sticky top-0 z-30 border-b border-stone-800/80 ek-glass no-print">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedDish(null);
                setActiveSection('atlas');
              }}
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-stone-950 shadow-md shadow-orange-500/20">
                <ChefHat className="h-5 w-5" />
              </div>
              <div>
                <div className="font-display text-base font-extrabold tracking-tight text-stone-50">
                  {ui.brandTitle}
                </div>
                <div className="text-[10px] text-stone-400 leading-tight">
                  {APP_SUBTITLE}
                </div>
              </div>
            </button>

            {/* Primary Menu Switcher (Atlas Home vs Dedicated Pantry Page) */}
            <nav
              aria-label="Primary App Navigation"
              className="hidden md:inline-flex items-center gap-1 rounded-2xl border border-stone-800/90 bg-stone-900/90 p-1"
            >
              <button
                type="button"
                onClick={() => {
                  setSelectedDish(null);
                  setActiveSection('atlas');
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  activeSection === 'atlas' && !selectedDish
                    ? 'bg-orange-500 text-stone-950 shadow-sm'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                <Globe2 className="h-3.5 w-3.5" />
                {ui.atlasTab}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedDish(null);
                  setActiveSection('pantry');
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  activeSection === 'pantry' && !selectedDish
                    ? 'bg-emerald-500 text-stone-950 shadow-sm'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                <Utensils className="h-3.5 w-3.5" />
                {ui.pantryTab}
                  {totalPantryCount > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] font-extrabold ${
                        activeSection === 'pantry' && !selectedDish
                          ? 'bg-stone-950 text-emerald-300'
                          : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {totalPantryCount}
                    </span>
                  )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedDish(null);
                  setActiveSection('planner');
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  activeSection === 'planner' && !selectedDish
                    ? 'bg-amber-400 text-stone-950 shadow-sm'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                <CalendarDays className="h-3.5 w-3.5" />
                Meal Planner
              </button>
            </nav>
          </div>

          {/* Search input on atlas view */}
          {!selectedDish && activeSection === 'atlas' && (
            <div className="order-3 w-full md:order-2 md:w-auto md:flex-1 md:max-w-sm">
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3 h-4 w-4 text-stone-500" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={ui.searchPlaceholder}
                  className="w-full rounded-xl border border-stone-800 bg-stone-900 pl-9 pr-3 py-2 text-xs text-stone-100 placeholder:text-stone-500 focus:border-orange-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Header Actions */}
          <div className="order-2 flex items-center gap-2 md:order-3">
            <button
              type="button"
              onClick={() => setFridgeOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
            >
              <Camera className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{ui.fridgeScan}</span>
            </button>

            <button
              type="button"
              onClick={() => setGroceryOpen(true)}
              className="relative inline-flex items-center gap-1.5 rounded-xl border border-stone-800 bg-stone-900 px-3 py-2 text-xs font-semibold text-stone-200 hover:bg-stone-800 cursor-pointer"
            >
              <ShoppingCart className="h-3.5 w-3.5 text-orange-400" />
              <span className="hidden sm:inline">{ui.grocery}</span>
              {activeGroceryCount > 0 && (
                <span className="rounded-full bg-orange-500 px-1.5 py-0.2 text-[10px] font-bold text-stone-950">
                  {activeGroceryCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="relative inline-flex items-center gap-1.5 rounded-xl border border-stone-800 bg-stone-900 px-3 py-2 text-xs font-semibold text-stone-200 hover:bg-stone-800 cursor-pointer"
              title={`Cooking history for ${activeIdentity.userName}`}
            >
              <History className="h-3.5 w-3.5 text-amber-400" />
              <span className="hidden sm:inline">{ui.history}</span>
              {historyEntries.length > 0 && (
                <span className="rounded-full bg-stone-800 px-1.5 py-0.2 text-[10px] font-bold text-amber-300">
                  {historyEntries.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setUpdatesOpen(true)}
              className={`relative inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                pwaNeedRefresh || releaseCheck?.status === 'update-available' || releaseCheck?.otaAvailable
                  ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                  : 'border-stone-800 bg-stone-900 text-stone-300 hover:bg-stone-800'
              }`}
              title={`Earth's Kitchen (Bhumiya Adugemane) v${APP_VERSION}`}
            >
              <RefreshCw className={`h-3.5 w-3.5 ${checkingUpdates ? 'animate-spin text-orange-400' : ''}`} />
              <span className="hidden lg:inline">
                {pwaNeedRefresh || releaseCheck?.status === 'update-available' || releaseCheck?.otaAvailable
                  ? 'Update Ready'
                  : `v${APP_VERSION}`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => openHub('profile')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-800 bg-stone-900 px-3 py-2 text-xs font-semibold text-stone-200 hover:bg-stone-800 cursor-pointer"
              title="Chef Profile, Preserved History & Backup"
            >
              {googleSession?.user.picture ? (
                <img
                  src={googleSession.user.picture}
                  alt={googleSession.user.name}
                  className="h-4 w-4 rounded-full"
                />
              ) : (
                <UserCircle2 className="h-3.5 w-3.5 text-sky-400" />
              )}
              <span className="hidden sm:inline">
                {activeProfile.nickname ||
                  (googleSession ? googleSession.user.name.split(' ')[0] : ui.profile)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => openHub('about')}
              className="hidden xl:inline-flex items-center gap-1.5 rounded-xl border border-stone-800 bg-stone-900 px-2.5 py-2 text-xs font-semibold text-stone-300 hover:bg-stone-800 cursor-pointer"
              title="About Earth's Kitchen"
            >
              <Info className="h-3.5 w-3.5 text-orange-400" />
              {ui.about}
            </button>

            <button
              type="button"
              onClick={() => openHub('feedback')}
              className="hidden xl:inline-flex items-center gap-1.5 rounded-xl border border-stone-800 bg-stone-900 px-2.5 py-2 text-xs font-semibold text-stone-300 hover:bg-stone-800 cursor-pointer"
              title="Send Feedback & Ideas"
            >
              <MessageSquareHeart className="h-3.5 w-3.5 text-rose-400" />
              {ui.feedback}
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                resolvedCredential.mode !== 'none'
                  ? 'border-stone-800 bg-stone-900 text-stone-200 hover:bg-stone-800'
                  : 'border-amber-500/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">
                {googleSession
                  ? 'Google Active'
                  : resolvedCredential.mode === 'api-key'
                    ? 'API Key Active'
                    : 'Login / Key'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
        {aiQuickLoading && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-orange-500/30 bg-orange-500/10 px-4 py-3 text-xs text-orange-200">
            <Loader2 className="h-4 w-4 animate-spin" />
            Crafting regional step-by-step recipe with Gemini AI Chef...
          </div>
        )}

        {selectedDish ? (
          <DishDetailCookView
            dish={selectedDish}
            mediaMap={mediaMap}
            realDishImageUrl={realDishPhotos[selectedDish.id]}
            realScenePhotos={realScenePhotos}
            macroMode={macroMode}
            onChangeMacro={handleChangeMacro}
            spiceLevel={spiceLevel}
            onChangeSpice={handleChangeSpice}
            isFavorite={favorites.includes(selectedDish.id)}
            onToggleFavorite={handleToggleFavorite}
            onBack={() => setSelectedDish(null)}
            onAddToGrocery={handleAddToGrocery}
            onStartTimer={handleStartTimer}
            onUploadDishMedia={handleUploadDishMedia}
            onRemoveDishMedia={handleRemoveDishMedia}
            onUploadStepMedia={handleUploadStepMedia}
            onRemoveStepMedia={handleRemoveStepMedia}
            credential={resolvedCredential}
            textModel={textModel}
            liveModel={liveModel}
            uiStrings={ui}
            recipeUiStrings={recipeUi}
            recipeLanguage={recipeLang}
            onOpenSettings={() => setSettingsOpen(true)}
            onHistoryEvent={(eventType, detail) =>
              logUserHistory(eventType, { dish: selectedDish, detail })
            }
            onLogNutrition={(dishLogged, macros, servingsLogged) => {
              const updated = appendNutritionLog(activeIdentity.userId, {
                dateKey: getTodayDateKey(),
                dishId: dishLogged.id,
                dishName: dishLogged.name,
                servings: servingsLogged,
                macroMode,
                macros,
              });
              setNutritionLogs(updated);
            }}
          />
        ) : activeSection === 'planner' ? (
          <MealPlannerView
            dishes={allLocalDishes}
            plan={mealPlan}
            onChangePlan={(next) => {
              setMealPlan(next);
              saveWeekPlan(activeIdentity.userId, next);
            }}
            dailyTargets={dailyTargets}
            onChangeTargets={(next) => {
              setDailyTargets(next);
              saveNutritionTargets(activeIdentity.userId, next);
            }}
            nutritionLogs={nutritionLogs}
            onLogDishToday={(dishToLog) => {
              const adapted = adaptDish(dishToLog, macroMode, dishToLog.baseServings, spiceLevel);
              const updated = appendNutritionLog(activeIdentity.userId, {
                dateKey: getTodayDateKey(),
                dishId: dishToLog.id,
                dishName: dishToLog.name,
                servings: dishToLog.baseServings,
                macroMode,
                macros: adapted.macrosPerServing,
              });
              setNutritionLogs(updated);
            }}
            onRemoveLog={(id) => {
              setNutritionLogs(removeNutritionLog(activeIdentity.userId, id));
            }}
            macroMode={macroMode}
            onChangeMacro={handleChangeMacro}
            spiceLevel={spiceLevel}
            onChangeSpice={handleChangeSpice}
            onSelectDish={openDish}
            onAddToGrocery={handleAddToGrocery}
          />
        ) : activeSection === 'pantry' ? (
          <PantryExplorerView
            dishes={allLocalDishes}
            selectedIds={pantryIds}
            customItems={pantryCustom}
            onToggleId={handleTogglePantryId}
            onSetPreset={handleSetPantryPreset}
            onAddCustomItem={handleAddCustomPantryItem}
            onRemoveCustomItem={handleRemoveCustomPantryItem}
            onClearAll={handleClearPantry}
            macroMode={macroMode}
            onChangeMacro={handleChangeMacro}
            spiceLevel={spiceLevel}
            onChangeSpice={handleChangeSpice}
            realDishPhotos={realDishPhotos}
            onSelectDish={openDish}
            onAddToGrocery={handleAddToGrocery}
            onInventRecipeFromPantry={(items, diet) =>
              void handleInventRecipeFromPantry(items, diet)
            }
            inventLoading={pantryInventLoading}
          />
        ) : (
          <div className="space-y-6">
            {/* Editorial Studio Masthead & Layout Switcher */}
            <section className="rounded-3xl border border-stone-800/80 bg-stone-900/45 p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1 max-w-2xl">
                  <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-orange-400">
                    {ui.mastheadEyebrow} · v{APP_VERSION}
                  </div>
                  <h1 className="font-display text-2xl sm:text-4xl font-bold text-stone-50 tracking-tight">
                    {ui.mastheadHeadline}
                  </h1>
                  <p className="text-xs sm:text-sm text-stone-400">
                    {ui.mastheadSubtext}{' '}
                    <button
                      type="button"
                      onClick={() => setActiveSection('pantry')}
                      className="font-bold text-emerald-300 underline decoration-emerald-500/40 underline-offset-4 hover:text-emerald-200 cursor-pointer"
                    >
                      {ui.pantryTab}
                    </button>
                    .
                  </p>
                </div>

                {/* Whole-App / Recipe-Only / Both Language Controls on Home Page */}
                <LanguageControls
                  languageCode={languageCode}
                  languageScope={languageScope}
                  languageLabel={ui.languageLabel}
                  scopeLabel={ui.scopeLabel}
                  onChangeLanguage={(code) => {
                    setLanguageCode(code);
                    storage.setLanguageCode(code);
                  }}
                  onChangeScope={(scope) => {
                    setLanguageScope(scope);
                    storage.setLanguageScope(scope);
                  }}
                />
              </div>

              <HomeLayoutSwitcher
                layout={homeLayout}
                onChangeLayout={(next) => {
                  setHomeLayout(next);
                  storage.setHomeLayout(next);
                }}
                palette={studioPalette}
                onChangePalette={(next) => {
                  setStudioPalette(next);
                  storage.setStudioPalette(next);
                }}
              />
            </section>

            {/* Global Macro Bar & Diet Pills */}
            <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-stone-800/80 bg-stone-900/40 p-4">
              <MacroToggleBar
                macroMode={macroMode}
                onChangeMacro={handleChangeMacro}
                spiceLevel={spiceLevel}
                onChangeSpice={handleChangeSpice}
              />

              <div className="flex flex-wrap items-center gap-1.5">
                {(['All', 'Veg', 'Vegan', 'Non-Veg', 'Saved'] as const).map((df) => (
                  <button
                    key={df}
                    type="button"
                    onClick={() => setDietFilter(df)}
                    className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      dietFilter === df
                        ? 'bg-orange-500 text-stone-950'
                        : 'bg-stone-900 text-stone-300 border border-stone-800 hover:bg-stone-800'
                    }`}
                  >
                    {df === 'Saved' && <Heart className="h-3 w-3" />}
                    {df}
                  </button>
                ))}
              </div>
            </div>

            {/* Geography Explorer */}
            <AtlasExplorer
              selectedContinent={selectedContinent}
              selectedCountry={selectedCountry}
              selectedState={selectedState}
              selectedIndiaZone={selectedIndiaZone}
              onSelectContinent={setSelectedContinent}
              onSelectCountry={setSelectedCountry}
              onSelectState={setSelectedState}
              onSelectIndiaZone={setSelectedIndiaZone}
              onOpenAiGenerator={(prefill) => {
                setAiPrefill(prefill);
                setAiModalOpen(true);
              }}
            />

            {/* Results Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Globe2 className="h-4 w-4 text-orange-400" />
                <h2 className="text-sm font-bold text-stone-100 sm:text-base">
                  Showing {filteredDishes.length} Dish{filteredDishes.length === 1 ? '' : 'es'}
                  {selectedState !== 'All'
                    ? ` · ${selectedState}`
                    : selectedIndiaZone !== 'All'
                      ? ` · ${selectedIndiaZone} India`
                      : selectedCountry !== 'All'
                        ? ` · ${selectedCountry}`
                        : selectedContinent !== 'All'
                          ? ` · ${selectedContinent}`
                          : ' Across Earth'}
                </h2>
              </div>

              {searchQuery.trim() && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={mealDbLoading}
                    onClick={() => void handleMealDbLookup()}
                    className="rounded-xl border border-stone-700 bg-stone-900 px-3 py-1.5 text-xs font-semibold text-stone-200 hover:bg-stone-800 cursor-pointer"
                  >
                    {mealDbLoading ? 'Searching TheMealDB...' : `Search TheMealDB for "${searchQuery}"`}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAiPrefill({
                        continent: selectedContinent === 'All' ? undefined : selectedContinent,
                        country: selectedCountry === 'All' ? undefined : selectedCountry,
                        state: selectedState === 'All' ? undefined : selectedState,
                        indiaZone: selectedIndiaZone === 'All' ? undefined : selectedIndiaZone,
                        query: searchQuery,
                      });
                      setAiModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-3 py-1.5 text-xs font-bold text-stone-950 hover:bg-orange-400 cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    AI Craft "{searchQuery}"
                  </button>
                </div>
              )}
            </div>

            {/* Dynamic Home Dish Showcase Across 5 Distinct Layouts */}
            {filteredDishes.length === 0 ? (
              <div className="rounded-2xl border border-stone-800 bg-stone-900/50 p-8 text-center space-y-3">
                <p className="text-sm font-semibold text-stone-200">
                  No pre-loaded offline dish matched that exact filter yet.
                </p>
                <p className="text-xs text-stone-400">
                  Use Gemini AI Chef to generate an authentic step-by-step guide for any state, country, or dish on Earth and save it offline!
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setAiPrefill({
                      continent: selectedContinent === 'All' ? undefined : selectedContinent,
                      country: selectedCountry === 'All' ? undefined : selectedCountry,
                      state: selectedState === 'All' ? undefined : selectedState,
                      indiaZone: selectedIndiaZone === 'All' ? undefined : selectedIndiaZone,
                      query: searchQuery || (selectedState !== 'All' ? `Signature dish from ${selectedState}` : ''),
                    });
                    setAiModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 text-xs font-bold text-stone-950 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  Generate Dish with AI Chef
                </button>
              </div>
            ) : homeLayout === 'bento' ? (
              <BentoHomeShowcase
                dishes={filteredDishes}
                mediaMap={mediaMap}
                realDishPhotos={realDishPhotos}
                macroMode={macroMode}
                spiceLevel={spiceLevel}
                favorites={favorites}
                pantryCount={totalPantryCount}
                selectedIndiaZone={selectedIndiaZone}
                onToggleFavorite={handleToggleFavorite}
                onSelectDish={openDish}
                onUploadDishMedia={handleUploadDishMedia}
                onOpenPantry={() => setActiveSection('pantry')}
                onSelectIndiaZone={(zone) => {
                  setSelectedContinent('Asia');
                  setSelectedCountry('India');
                  setSelectedState('All');
                  setSelectedIndiaZone(zone);
                }}
                onOpenAiChef={() => {
                  setAiPrefill(undefined);
                  setAiModalOpen(true);
                }}
              />
            ) : homeLayout === 'editorial' ? (
              <div className="space-y-4">
                {filteredDishes.map((dish, idx) => (
                  <DishCard
                    key={dish.id}
                    dish={dish}
                    customImageUrl={mediaMap[dishCoverKey(dish.id)]}
                    realImageUrl={realDishPhotos[dish.id]}
                    macroMode={macroMode}
                    isFavorite={favorites.includes(dish.id)}
                    variant="editorial"
                    index={idx}
                    onToggleFavorite={handleToggleFavorite}
                    onSelect={openDish}
                    onUploadDishMedia={handleUploadDishMedia}
                  />
                ))}
              </div>
            ) : homeLayout === 'masonry' ? (
              <div className="columns-1 sm:columns-2 lg:columns-3 gap-4">
                {filteredDishes.map((dish, idx) => (
                  <DishCard
                    key={dish.id}
                    dish={dish}
                    customImageUrl={mediaMap[dishCoverKey(dish.id)]}
                    realImageUrl={realDishPhotos[dish.id]}
                    macroMode={macroMode}
                    isFavorite={favorites.includes(dish.id)}
                    variant="masonry"
                    index={idx}
                    onToggleFavorite={handleToggleFavorite}
                    onSelect={openDish}
                    onUploadDishMedia={handleUploadDishMedia}
                  />
                ))}
              </div>
            ) : homeLayout === 'compact' ? (
              <div className="space-y-2.5">
                {filteredDishes.map((dish, idx) => (
                  <DishCard
                    key={dish.id}
                    dish={dish}
                    customImageUrl={mediaMap[dishCoverKey(dish.id)]}
                    realImageUrl={realDishPhotos[dish.id]}
                    macroMode={macroMode}
                    isFavorite={favorites.includes(dish.id)}
                    variant="compact"
                    index={idx}
                    onToggleFavorite={handleToggleFavorite}
                    onSelect={openDish}
                    onUploadDishMedia={handleUploadDishMedia}
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredDishes.map((dish, idx) => (
                  <DishCard
                    key={dish.id}
                    dish={dish}
                    customImageUrl={mediaMap[dishCoverKey(dish.id)]}
                    realImageUrl={realDishPhotos[dish.id]}
                    macroMode={macroMode}
                    isFavorite={favorites.includes(dish.id)}
                    variant="grid"
                    index={idx}
                    onToggleFavorite={handleToggleFavorite}
                    onSelect={openDish}
                    onUploadDishMedia={handleUploadDishMedia}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {!selectedDish && (
          <div className="mt-6">
            <AdBannerSlot
              adSettings={adSettings}
              slotIndex={activeSection === 'pantry' ? 0 : activeSection === 'planner' ? 2 : 1}
              onDisableAds={() => setAdSettings(adConfig.set({ ...adSettings, adsEnabled: false }))}
              onOpenPantry={() => setActiveSection('pantry')}
              onOpenSettings={() => setSettingsOpen(true)}
            />
          </div>
        )}
      </main>

      {/* Editorial Studio Footer (Direct access to Profile, About, Feedback & License) */}
      <footer className="border-t border-stone-800/70 bg-stone-950/60 px-4 py-5 text-xs text-stone-400 no-print">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-display font-bold text-stone-200">
              Earth's Kitchen (Bhumiya Adugemane)
            </span>{' '}
            v{APP_VERSION} · <span>{APP_SUBTITLE}</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => openHub('profile')}
              className="hover:text-orange-300 cursor-pointer"
            >
              My Profile
            </button>
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="hover:text-orange-300 cursor-pointer"
            >
              History ({historyEntries.length})
            </button>
            <button
              type="button"
              onClick={() => openHub('about')}
              className="hover:text-orange-300 cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => openHub('feedback')}
              className="hover:text-orange-300 cursor-pointer"
            >
              Feedback
            </button>
            <button
              type="button"
              onClick={() => setUpdatesOpen(true)}
              className="hover:text-orange-300 cursor-pointer"
            >
              Updates &amp; MIT License
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Floating Menu Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-2.5 inset-x-3 z-30 ek-glass rounded-2xl border border-stone-800/90 p-1.5 flex items-center justify-around shadow-2xl no-print"
      >
        <button
          type="button"
          onClick={() => {
            setSelectedDish(null);
            setActiveSection('atlas');
          }}
          className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[10px] font-bold cursor-pointer ${
            activeSection === 'atlas' && !selectedDish
              ? 'bg-orange-500 text-stone-950'
              : 'text-stone-300'
          }`}
        >
          <Globe2 className="h-4 w-4" />
          Atlas
        </button>
        <button
          type="button"
          onClick={() => {
            setSelectedDish(null);
            setActiveSection('pantry');
          }}
          className={`relative flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[10px] font-bold cursor-pointer ${
            activeSection === 'pantry' && !selectedDish
              ? 'bg-emerald-500 text-stone-950'
              : 'text-stone-300'
          }`}
        >
          <Utensils className="h-4 w-4" />
          Pantry{totalPantryCount > 0 ? ` (${totalPantryCount})` : ''}
        </button>
        <button
          type="button"
          onClick={() => {
            setSelectedDish(null);
            setActiveSection('planner');
          }}
          className={`flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[10px] font-bold cursor-pointer ${
            activeSection === 'planner' && !selectedDish
              ? 'bg-amber-400 text-stone-950'
              : 'text-stone-300'
          }`}
        >
          <CalendarDays className="h-4 w-4" />
          Planner
        </button>
        <button
          type="button"
          onClick={() => {
            setAiPrefill(undefined);
            setAiModalOpen(true);
          }}
          className="flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[10px] font-bold text-amber-300 cursor-pointer"
        >
          <Sparkles className="h-4 w-4" />
          AI Chef
        </button>
        <button
          type="button"
          onClick={() => openHub('profile')}
          className="flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[10px] font-bold text-stone-300 cursor-pointer"
        >
          <UserCircle2 className="h-4 w-4 text-sky-400" />
          Profile
        </button>
        <button
          type="button"
          onClick={() => openHub('feedback')}
          className="flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[10px] font-bold text-stone-300 cursor-pointer"
        >
          <MessageSquareHeart className="h-4 w-4 text-rose-400" />
          Feedback
        </button>
      </nav>

      {/* Modals & Floating Docks */}
      <TimerDock
        timers={timers}
        onToggleTimer={(id) =>
          setTimers((p) => p.map((t) => (t.id === id ? { ...t, running: !t.running } : t)))
        }
        onResetTimer={(id) =>
          setTimers((p) =>
            p.map((t) => (t.id === id ? { ...t, remainingSeconds: t.totalSeconds, running: false } : t)),
          )
        }
        onRemoveTimer={(id) => setTimers((p) => p.filter((t) => t.id !== id))}
      />

      <AiDishGeneratorModal
        open={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        prefill={aiPrefill}
        credential={resolvedCredential}
        textModel={textModel}
        recipeLanguage={recipeLang}
        onOpenSettings={() => setSettingsOpen(true)}
        onDishGenerated={(dish) => {
          setSavedDishes(storage.saveDish(dish));
          logUserHistory('ai_dish_generated', {
            dish,
            detail: `AI Crafted ${dish.name} (${dish.state}, ${dish.country})`,
          });
          openDish(dish);
        }}
      />

      <FridgeScannerModal
        open={fridgeOpen}
        onClose={() => setFridgeOpen(false)}
        macroMode={macroMode}
        credential={resolvedCredential}
        textModel={textModel}
        onOpenSettings={() => setSettingsOpen(true)}
        onGenerateDishFromScan={(name, region) => void handleGenerateFromScan(name, region)}
      />

      <GroceryDrawer
        open={groceryOpen}
        onClose={() => setGroceryOpen(false)}
        items={groceryItems}
        onToggleItem={handleToggleGrocery}
        onRemoveItem={handleRemoveGrocery}
        onClearAll={handleClearGrocery}
      />

      <HistoryModal
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        userName={activeProfile.nickname || activeIdentity.userName}
        userEmail={activeIdentity.userEmail}
        userId={activeIdentity.userId}
        entries={historyEntries}
        allUsers={allHistoryUsers}
        guestHistoryCount={guestHistoryCount}
        onMergeGuestHistory={() => {
          void historyDb
            .mergeGuestIntoUser(
              activeIdentity.userId,
              activeIdentity.userName,
              activeIdentity.userEmail,
            )
            .then(() => refreshHistory());
        }}
        onOpenDishById={(dishId) => {
          const found = allLocalDishes.find((d) => d.id === dishId);
          if (found) openDish(found);
        }}
        onClearHistory={() => {
          void historyDb.clearForUser(activeIdentity.userId).then(() => refreshHistory());
        }}
      />

      <CommunityHubModal
        open={hubOpen}
        initialTab={hubTab}
        onClose={() => setHubOpen(false)}
        googleSession={googleSession}
        profile={activeProfile}
        lastGoogleProfile={profileStore.getLastGoogleProfile()}
        savedProfilesCount={profileStore.listProfiles().length}
        historyEntries={historyEntries}
        guestHistoryCount={guestHistoryCount}
        isNativeAndroid={nativeAndroid}
        onUpdateProfile={(patch) => {
          const updated = profileStore.updateProfile(activeIdentity.userId, patch);
          setActiveProfile(updated);
        }}
        onMergeGuestHistory={() => {
          void historyDb
            .mergeGuestIntoUser(
              activeIdentity.userId,
              activeIdentity.userName,
              activeIdentity.userEmail,
            )
            .then(() => refreshHistory());
        }}
        onImportBackup={async (rawJson) => {
          const parsed = profileStore.parseBackupJson(rawJson);
          if (!parsed) throw new Error('Could not parse backup JSON file.');
          if (parsed.profile) {
            const updated = profileStore.updateProfile(activeIdentity.userId, {
              nickname: parsed.profile.nickname,
              homeState: parsed.profile.homeState,
              bio: parsed.profile.bio,
              preferredDiet: parsed.profile.preferredDiet,
            });
            setActiveProfile(updated);
          }
          if (parsed.historyEntries.length > 0) {
            await historyDb.importEntries(activeIdentity.userId, parsed.historyEntries);
            await refreshHistory();
          }
        }}
        onOpenHistory={() => setHistoryOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenUpdates={() => setUpdatesOpen(true)}
        onSubmitFeedback={(fb) => {
          logUserHistory('chef_question', {
            detail: `Submitted ${fb.category} feedback (${fb.rating}/5)`,
          });
        }}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        apiKey={apiKey}
        googleClientId={googleClientId}
        googleSession={googleSession}
        authPreference={authPreference}
        resolvedCredential={resolvedCredential}
        textModel={textModel}
        liveModel={liveModel}
        savedCount={savedDishes.length}
        adSettings={adSettings}
        onSaveAds={(nextAds) => setAdSettings(adConfig.set(nextAds))}
        onGoogleSessionChange={(sess) => {
          setGoogleSession(sess);
          storage.setGoogleSession(sess);
          if (sess) {
            const restored = profileStore.upsertOnLogin(sess);
            applyRestoredProfile(restored, restored.loginCount > 1);
          } else {
            applyRestoredProfile(profileStore.getProfile('guest'), true);
          }
        }}
        onOpenUpdates={() => setUpdatesOpen(true)}
        onSave={({ apiKey: key, googleClientId: cid, authPreference: pref, textModel: tm, liveModel: lm }) => {
          storage.setApiKey(key);
          storage.setGoogleClientId(cid);
          storage.setAuthPreference(pref);
          storage.setTextModel(tm);
          storage.setLiveModel(lm);
          setApiKey(key.trim());
          setGoogleClientId(cid.trim());
          setAuthPreference(pref);
          setTextModel(tm);
          setLiveModel(lm);
        }}
      />

      <UpdateCenterModal
        open={updatesOpen}
        onClose={() => setUpdatesOpen(false)}
        isNativeAndroid={nativeAndroid}
        pwaNeedRefresh={pwaNeedRefresh}
        autoCheckUpdates={autoCheckUpdates}
        autoInstallUpdates={autoInstallUpdates}
        onToggleAutoCheck={(v) => {
          setAutoCheckUpdates(v);
          storage.setAutoCheckUpdates(v);
        }}
        onToggleAutoInstall={(v) => {
          setAutoInstallUpdates(v);
          storage.setAutoInstallUpdates(v);
        }}
        checking={checkingUpdates}
        lastCheckedAt={lastCheckedAt}
        releaseCheck={releaseCheck}
        installProgress={installProgress}
        installStatus={installStatus}
        needsUnknownSourcePermission={needsUnknownPerm}
        onCheckNow={() => void handleCheckUpdates(false)}
        onInstallPwaUpdate={() => void updateServiceWorker(true)}
        onInstallApkUpdate={() => void handleInstallApkUpdate()}
        onOpenInstallPermission={() => void AppUpdater.openInstallPermissionSettings()}
      />
    </div>
  );
}

export default App;
