import type { GoogleAuthSession } from '../types/auth';
import type {
  AppLanguageCode,
  DietType,
  LanguageScopeMode,
  MacroMode,
  SpiceLevel,
} from '../types/culinary';
import type { UserHistoryEntry } from './historyDb';
import { sanitizeUserText } from './security';

export type FeedbackCategory = 'bug' | 'feature' | 'recipe' | 'ui' | 'praise';

export interface FeedbackEntry {
  id: string;
  userId: string;
  userName: string;
  category: FeedbackCategory;
  rating: number;
  message: string;
  appVersion: string;
  platform: 'android' | 'web';
  createdAt: number;
}

export interface UserProfile {
  userId: string;
  displayName: string;
  nickname: string;
  email?: string;
  avatarUrl?: string;
  homeState: string;
  bio: string;
  preferredDiet: DietType | 'All';
  defaultMacroMode: MacroMode;
  defaultSpiceLevel: SpiceLevel;
  preferredLanguage?: AppLanguageCode;
  languageScope?: LanguageScopeMode;
  favorites: string[];
  pantryIds: string[];
  pantryCustomItems: string[];
  createdAt: number;
  lastLoginAt: number;
  loginCount: number;
}

const PROFILES_KEY = 'ek_user_profiles_v1';
const FEEDBACK_KEY = 'ek_user_feedback_v1';
const LAST_GOOGLE_PROFILE_KEY = 'ek_last_google_profile_id';

function readMap(): Record<string, UserProfile> {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    return raw ? (JSON.parse(raw) as Record<string, UserProfile>) : {};
  } catch {
    return {};
  }
}

function writeMap(map: Record<string, UserProfile>): void {
  try {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota restrictions cleanly
  }
}

function defaultProfile(userId: string): UserProfile {
  const now = Date.now();
  return {
    userId,
    displayName: userId === 'guest' ? 'Guest Cook' : 'EarthKitchen Chef',
    nickname: '',
    homeState: '',
    bio: '',
    preferredDiet: 'All',
    defaultMacroMode: 'none',
    defaultSpiceLevel: 'authentic',
    preferredLanguage: 'en',
    languageScope: 'both',
    favorites: [],
    pantryIds: [],
    pantryCustomItems: [],
    createdAt: now,
    lastLoginAt: now,
    loginCount: 1,
  };
}

export const profileStore = {
  getProfile(userId: string): UserProfile {
    const map = readMap();
    return map[userId] ?? defaultProfile(userId);
  },

  listProfiles(): UserProfile[] {
    const map = readMap();
    return Object.values(map).sort((a, b) => b.lastLoginAt - a.lastLoginAt);
  },

  getLastGoogleProfile(): UserProfile | null {
    const id = localStorage.getItem(LAST_GOOGLE_PROFILE_KEY);
    if (!id) return null;
    const map = readMap();
    return map[id] ?? null;
  },

  /**
   * Preserves existing profile edits, favorites, pantry selections, and preferences
   * whenever the user logs back in with their Google Account.
   */
  upsertOnLogin(session: GoogleAuthSession): UserProfile {
    const userId = `google:${session.user.sub}`;
    const map = readMap();
    const existing = map[userId];
    const now = Date.now();

    const updated: UserProfile = existing
      ? {
          ...existing,
          displayName: sanitizeUserText(session.user.name || existing.displayName, 80),
          email: session.user.email || existing.email,
          avatarUrl: session.user.picture || existing.avatarUrl,
          lastLoginAt: now,
          loginCount: (existing.loginCount || 0) + 1,
        }
      : {
          ...defaultProfile(userId),
          displayName: sanitizeUserText(session.user.name || session.user.email || 'Chef', 80),
          email: session.user.email,
          avatarUrl: session.user.picture,
          createdAt: now,
          lastLoginAt: now,
          loginCount: 1,
        };

    map[userId] = updated;
    writeMap(map);
    try {
      localStorage.setItem(LAST_GOOGLE_PROFILE_KEY, userId);
    } catch {
      // Ignore storage error
    }
    return updated;
  },

  updateProfile(
    userId: string,
    patch: Partial<
      Pick<
        UserProfile,
        | 'nickname'
        | 'homeState'
        | 'bio'
        | 'preferredDiet'
        | 'defaultMacroMode'
        | 'defaultSpiceLevel'
      >
    >,
  ): UserProfile {
    const map = readMap();
    const cur = map[userId] ?? defaultProfile(userId);
    const next: UserProfile = {
      ...cur,
      ...patch,
      nickname:
        patch.nickname !== undefined ? sanitizeUserText(patch.nickname, 60) : cur.nickname,
      homeState:
        patch.homeState !== undefined ? sanitizeUserText(patch.homeState, 80) : cur.homeState,
      bio: patch.bio !== undefined ? sanitizeUserText(patch.bio, 260) : cur.bio,
    };
    map[userId] = next;
    writeMap(map);
    return next;
  },

  syncWorkspaceState(
    userId: string,
    state: {
      defaultMacroMode?: MacroMode;
      defaultSpiceLevel?: SpiceLevel;
      favorites?: string[];
      pantryIds?: string[];
      pantryCustomItems?: string[];
      preferredLanguage?: AppLanguageCode;
      languageScope?: LanguageScopeMode;
    },
  ): UserProfile {
    const map = readMap();
    const cur = map[userId] ?? defaultProfile(userId);
    const next: UserProfile = {
      ...cur,
      ...(state.defaultMacroMode !== undefined
        ? { defaultMacroMode: state.defaultMacroMode }
        : {}),
      ...(state.defaultSpiceLevel !== undefined
        ? { defaultSpiceLevel: state.defaultSpiceLevel }
        : {}),
      ...(state.favorites !== undefined ? { favorites: [...state.favorites] } : {}),
      ...(state.pantryIds !== undefined ? { pantryIds: [...state.pantryIds] } : {}),
      ...(state.pantryCustomItems !== undefined
        ? { pantryCustomItems: [...state.pantryCustomItems] }
        : {}),
      ...(state.preferredLanguage !== undefined
        ? { preferredLanguage: state.preferredLanguage }
        : {}),
      ...(state.languageScope !== undefined ? { languageScope: state.languageScope } : {}),
    };
    map[userId] = next;
    writeMap(map);
    return next;
  },

  listFeedback(userId?: string): FeedbackEntry[] {
    try {
      const raw = localStorage.getItem(FEEDBACK_KEY);
      const all = raw ? (JSON.parse(raw) as FeedbackEntry[]) : [];
      if (!userId) return all;
      return all.filter((f) => f.userId === userId);
    } catch {
      return [];
    }
  },

  saveFeedback(input: Omit<FeedbackEntry, 'id' | 'createdAt'>): FeedbackEntry {
    const cleanMessage = sanitizeUserText(input.message, 1500);
    const entry: FeedbackEntry = {
      ...input,
      message: cleanMessage,
      rating: Math.min(5, Math.max(1, Math.round(input.rating))),
      id: `fb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: Date.now(),
    };
    const existing = profileStore.listFeedback();
    const next = [entry, ...existing].slice(0, 100);
    try {
      localStorage.setItem(FEEDBACK_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
    return entry;
  },

  buildBackupJson(profile: UserProfile, historyEntries: UserHistoryEntry[]): string {
    return JSON.stringify(
      {
        schema: 'earthkitchen-profile-backup-v1',
        exportedAt: new Date().toISOString(),
        profile,
        historyEntries,
      },
      null,
      2,
    );
  },

  parseBackupJson(
    rawJson: string,
  ): { profile: Partial<UserProfile>; historyEntries: UserHistoryEntry[] } | null {
    try {
      const parsed = JSON.parse(rawJson) as {
        schema?: string;
        profile?: Partial<UserProfile>;
        historyEntries?: UserHistoryEntry[];
      };
      if (!parsed || typeof parsed !== 'object') return null;
      return {
        profile: parsed.profile ?? {},
        historyEntries: Array.isArray(parsed.historyEntries) ? parsed.historyEntries : [],
      };
    } catch {
      return null;
    }
  },
};
