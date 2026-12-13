import type { AuthPreference, GoogleAuthSession } from '../types/auth';
import type {
  AppLanguageCode,
  Dish,
  GroceryItem,
  HomeLayoutMode,
  LanguageScopeMode,
  MacroMode,
  SpiceLevel,
  StudioPalette,
} from '../types/culinary';
import { sealSecret, unsealSecret } from './secureStorage';

const KEYS = {
  apiKey: 'ek_gemini_api_key',
  sealedApiKey: 'ek_sealed_gemini_api_key',
  googleClientId: 'ek_google_oauth_client_id',
  googleSession: 'ek_google_auth_session',
  sealedGoogleSession: 'ek_sealed_google_session',
  authPref: 'ek_auth_preference',
  textModel: 'ek_gemini_text_model',
  liveModel: 'ek_gemini_live_model',
  savedDishes: 'ek_saved_dishes',
  favorites: 'ek_favorite_ids',
  grocery: 'ek_grocery_list',
  macroMode: 'ek_macro_mode',
  spiceLevel: 'ek_spice_level',
  notes: 'ek_dish_notes',
  autoCheckUpdates: 'ek_auto_check_updates',
  autoInstallUpdates: 'ek_auto_install_updates',
  lastUpdateCheck: 'ek_last_update_check',
  homeLayout: 'ek_home_layout_v2',
  studioPalette: 'ek_studio_palette_v2',
  pantryIds: 'ek_pantry_selected_ids',
  pantryCustom: 'ek_pantry_custom_items',
  languageCode: 'ek_language_code_v1',
  languageScope: 'ek_language_scope_v1',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export const storage = {
  getApiKey: (): string => localStorage.getItem(KEYS.apiKey) ?? '',
  setApiKey: (key: string) => {
    const clean = key.trim();
    if (!clean) {
      localStorage.removeItem(KEYS.apiKey);
      localStorage.removeItem(KEYS.sealedApiKey);
      return;
    }
    // Store encrypted with device AES-GCM key and remove plaintext fallback if sealing succeeds
    void sealSecret(clean).then((sealed) => {
      if (sealed) {
        localStorage.setItem(KEYS.sealedApiKey, sealed);
        localStorage.removeItem(KEYS.apiKey);
      } else {
        localStorage.setItem(KEYS.apiKey, clean);
      }
    });
  },
  loadApiKeySecure: async (): Promise<string> => {
    const sealed = localStorage.getItem(KEYS.sealedApiKey);
    if (sealed) {
      const plain = await unsealSecret(sealed);
      if (plain) return plain;
    }
    const legacy = localStorage.getItem(KEYS.apiKey) ?? '';
    if (legacy) {
      storage.setApiKey(legacy);
    }
    return legacy;
  },

  getGoogleClientId: (): string => localStorage.getItem(KEYS.googleClientId) ?? '',
  setGoogleClientId: (id: string) => localStorage.setItem(KEYS.googleClientId, id.trim()),

  getGoogleSession: (): GoogleAuthSession | null => {
    const sess = safeRead<GoogleAuthSession | null>(KEYS.googleSession, null);
    if (!sess || !sess.accessToken || sess.expiresAt <= Date.now()) return null;
    return sess;
  },
  setGoogleSession: (sess: GoogleAuthSession | null) => {
    if (!sess) {
      localStorage.removeItem(KEYS.googleSession);
      localStorage.removeItem(KEYS.sealedGoogleSession);
      return;
    }
    void sealSecret(JSON.stringify(sess)).then((sealed) => {
      if (sealed) {
        localStorage.setItem(KEYS.sealedGoogleSession, sealed);
        localStorage.removeItem(KEYS.googleSession);
      } else {
        safeWrite(KEYS.googleSession, sess);
      }
    });
  },
  loadGoogleSessionSecure: async (): Promise<GoogleAuthSession | null> => {
    const sealed = localStorage.getItem(KEYS.sealedGoogleSession);
    if (sealed) {
      const raw = await unsealSecret(sealed);
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as GoogleAuthSession;
          if (parsed.accessToken && parsed.expiresAt > Date.now()) return parsed;
        } catch {
          // Ignore corrupt vault entry
        }
      }
    }
    const legacy = storage.getGoogleSession();
    if (legacy) {
      storage.setGoogleSession(legacy);
    }
    return legacy;
  },

  getAuthPreference: (): AuthPreference =>
    (localStorage.getItem(KEYS.authPref) as AuthPreference) || 'auto',
  setAuthPreference: (pref: AuthPreference) => localStorage.setItem(KEYS.authPref, pref),

  getTextModel: (): string => {
    const m = localStorage.getItem(KEYS.textModel);
    if (!m || m.startsWith('gemini-2.')) return 'gemini-4-hydrogen';
    return m;
  },
  setTextModel: (m: string) => localStorage.setItem(KEYS.textModel, m.trim() || 'gemini-4-hydrogen'),

  getLiveModel: (): string => {
    const m = localStorage.getItem(KEYS.liveModel);
    if (!m || m.includes('gemini-2.')) return 'gemini-4-live';
    return m;
  },
  setLiveModel: (m: string) =>
    localStorage.setItem(KEYS.liveModel, m.trim() || 'gemini-4-live'),

  getSavedDishes: (): Dish[] => safeRead<Dish[]>(KEYS.savedDishes, []),
  saveDish: (dish: Dish): Dish[] => {
    const existing = safeRead<Dish[]>(KEYS.savedDishes, []);
    const next = [dish, ...existing.filter((d) => d.id !== dish.id)];
    safeWrite(KEYS.savedDishes, next);
    return next;
  },
  removeSavedDish: (id: string): Dish[] => {
    const next = safeRead<Dish[]>(KEYS.savedDishes, []).filter((d) => d.id !== id);
    safeWrite(KEYS.savedDishes, next);
    return next;
  },

  getFavorites: (): string[] => safeRead<string[]>(KEYS.favorites, []),
  toggleFavorite: (id: string): string[] => {
    const current = safeRead<string[]>(KEYS.favorites, []);
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [...current, id];
    safeWrite(KEYS.favorites, next);
    return next;
  },

  getGroceryList: (): GroceryItem[] => safeRead<GroceryItem[]>(KEYS.grocery, []),
  setGroceryList: (items: GroceryItem[]) => safeWrite(KEYS.grocery, items),

  getMacroMode: (): MacroMode => (localStorage.getItem(KEYS.macroMode) as MacroMode) || 'none',
  setMacroMode: (mode: MacroMode) => localStorage.setItem(KEYS.macroMode, mode),

  getSpiceLevel: (): SpiceLevel =>
    (localStorage.getItem(KEYS.spiceLevel) as SpiceLevel) || 'authentic',
  setSpiceLevel: (s: SpiceLevel) => localStorage.setItem(KEYS.spiceLevel, s),

  getDishNote: (dishId: string): string => {
    const map = safeRead<Record<string, string>>(KEYS.notes, {});
    return map[dishId] ?? '';
  },
  setDishNote: (dishId: string, note: string) => {
    const map = safeRead<Record<string, string>>(KEYS.notes, {});
    map[dishId] = note;
    safeWrite(KEYS.notes, map);
  },

  getAutoCheckUpdates: (): boolean => localStorage.getItem(KEYS.autoCheckUpdates) !== 'false',
  setAutoCheckUpdates: (v: boolean) => localStorage.setItem(KEYS.autoCheckUpdates, String(v)),

  getAutoInstallUpdates: (): boolean => localStorage.getItem(KEYS.autoInstallUpdates) !== 'false',
  setAutoInstallUpdates: (v: boolean) => localStorage.setItem(KEYS.autoInstallUpdates, String(v)),

  getLastUpdateCheck: (): number => {
    const raw = localStorage.getItem(KEYS.lastUpdateCheck);
    return raw ? Number(raw) || 0 : 0;
  },
  setLastUpdateCheck: (ts: number) => localStorage.setItem(KEYS.lastUpdateCheck, String(ts)),

  getHomeLayout: (): HomeLayoutMode => {
    const val = localStorage.getItem(KEYS.homeLayout) as HomeLayoutMode | null;
    if (val && ['bento', 'editorial', 'grid', 'masonry', 'compact'].includes(val)) {
      return val;
    }
    return 'bento';
  },
  setHomeLayout: (layout: HomeLayoutMode) => localStorage.setItem(KEYS.homeLayout, layout),

  getStudioPalette: (): StudioPalette => {
    const val = localStorage.getItem(KEYS.studioPalette) as StudioPalette | null;
    if (val && ['saffron', 'emerald', 'crimson', 'ivory'].includes(val)) {
      return val;
    }
    return 'saffron';
  },
  setStudioPalette: (palette: StudioPalette) => localStorage.setItem(KEYS.studioPalette, palette),

  getPantryIds: (): string[] => safeRead<string[]>(KEYS.pantryIds, []),
  setPantryIds: (ids: string[]) => safeWrite(KEYS.pantryIds, ids),

  getPantryCustomItems: (): string[] => safeRead<string[]>(KEYS.pantryCustom, []),
  setPantryCustomItems: (items: string[]) => safeWrite(KEYS.pantryCustom, items),

  getLanguageCode: (): AppLanguageCode => {
    const val = localStorage.getItem(KEYS.languageCode) as AppLanguageCode | null;
    if (
      val &&
      ['en', 'kn', 'kanglish', 'hi', 'hinglish', 'ta', 'te', 'ml', 'es', 'fr', 'ja'].includes(val)
    ) {
      return val;
    }
    return 'en';
  },
  setLanguageCode: (code: AppLanguageCode) => localStorage.setItem(KEYS.languageCode, code),

  getLanguageScope: (): LanguageScopeMode => {
    const val = localStorage.getItem(KEYS.languageScope) as LanguageScopeMode | null;
    if (val && ['both', 'app-only', 'recipe-only'].includes(val)) {
      return val;
    }
    return 'both';
  },
  setLanguageScope: (scope: LanguageScopeMode) => localStorage.setItem(KEYS.languageScope, scope),
};
