import type { GoogleAuthSession } from '../types/auth';
import type { MacroMode, SpiceLevel } from '../types/culinary';

export type HistoryEventType =
  | 'dish_opened'
  | 'step_completed'
  | 'ai_dish_generated'
  | 'chef_question'
  | 'fridge_scan'
  | 'app_updated';

export interface UserHistoryEntry {
  id: string;
  userId: string;
  userEmail?: string;
  userName: string;
  eventType: HistoryEventType;
  dishId?: string;
  dishName?: string;
  region?: string;
  macroMode?: MacroMode;
  servings?: number;
  spiceLevel?: SpiceLevel;
  detail?: string;
  timestamp: number;
}

const DB_NAME = 'earthkitchen_history_v1';
const STORE_NAME = 'user_history';
const FALLBACK_KEY = 'ek_history_fallback_v1';
const MAX_ENTRIES_PER_USER = 500;

export function getActiveUserIdentity(googleSession: GoogleAuthSession | null): {
  userId: string;
  userName: string;
  userEmail?: string;
} {
  if (googleSession?.user?.sub) {
    return {
      userId: `google:${googleSession.user.sub}`,
      userName: googleSession.user.name || googleSession.user.email,
      userEmail: googleSession.user.email,
    };
  }
  return {
    userId: 'guest',
    userName: 'Guest Cook',
  };
}

function openHistoryDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('by_user', 'userId', { unique: false });
        store.createIndex('by_timestamp', 'timestamp', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('History DB open failed'));
  });
}

function readFallback(): UserHistoryEntry[] {
  try {
    const raw = localStorage.getItem(FALLBACK_KEY);
    return raw ? (JSON.parse(raw) as UserHistoryEntry[]) : [];
  } catch {
    return [];
  }
}

function writeFallback(entries: UserHistoryEntry[]): void {
  try {
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(entries.slice(0, MAX_ENTRIES_PER_USER)));
  } catch {
    // Ignore storage quota errors
  }
}

export const historyDb = {
  async recordEvent(
    entry: Omit<UserHistoryEntry, 'id' | 'timestamp'>,
  ): Promise<UserHistoryEntry> {
    const record: UserHistoryEntry = {
      ...entry,
      id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
    };

    try {
      const db = await openHistoryDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(record);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      const all = readFallback();
      writeFallback([record, ...all]);
    }
    return record;
  },

  async listByUser(userId: string): Promise<UserHistoryEntry[]> {
    try {
      const db = await openHistoryDb();
      const rows = await new Promise<UserHistoryEntry[]>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const index = tx.objectStore(STORE_NAME).index('by_user');
        const req = index.getAll(IDBKeyRange.only(userId));
        req.onsuccess = () => resolve((req.result as UserHistoryEntry[]) ?? []);
        req.onerror = () => reject(req.error);
      });
      return rows.sort((a, b) => b.timestamp - a.timestamp).slice(0, MAX_ENTRIES_PER_USER);
    } catch {
      return readFallback()
        .filter((e) => e.userId === userId)
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, MAX_ENTRIES_PER_USER);
    }
  },

  async listAllUsersSummary(): Promise<{ userId: string; userName: string; count: number }[]> {
    try {
      const db = await openHistoryDb();
      const rows = await new Promise<UserHistoryEntry[]>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).getAll();
        req.onsuccess = () => resolve((req.result as UserHistoryEntry[]) ?? []);
        req.onerror = () => reject(req.error);
      });
      const map = new Map<string, { userId: string; userName: string; count: number }>();
      for (const r of rows) {
        const cur = map.get(r.userId);
        if (cur) {
          cur.count += 1;
        } else {
          map.set(r.userId, { userId: r.userId, userName: r.userName, count: 1 });
        }
      }
      return Array.from(map.values());
    } catch {
      const rows = readFallback();
      const map = new Map<string, { userId: string; userName: string; count: number }>();
      for (const r of rows) {
        const cur = map.get(r.userId);
        if (cur) {
          cur.count += 1;
        } else {
          map.set(r.userId, { userId: r.userId, userName: r.userName, count: 1 });
        }
      }
      return Array.from(map.values());
    }
  },

  async clearForUser(userId: string): Promise<void> {
    try {
      const db = await openHistoryDb();
      const existing = await historyDb.listByUser(userId);
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        for (const item of existing) {
          store.delete(item.id);
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      writeFallback(readFallback().filter((e) => e.userId !== userId));
    }
  },

  async mergeGuestIntoUser(
    targetUserId: string,
    targetUserName: string,
    targetUserEmail?: string,
  ): Promise<number> {
    if (!targetUserId || targetUserId === 'guest') return 0;
    const guestEntries = await historyDb.listByUser('guest');
    if (guestEntries.length === 0) return 0;

    const updated = guestEntries.map((entry) => ({
      ...entry,
      userId: targetUserId,
      userName: targetUserName,
      userEmail: targetUserEmail ?? entry.userEmail,
    }));

    try {
      const db = await openHistoryDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        for (const item of updated) {
          store.put(item);
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      const others = readFallback().filter((e) => e.userId !== 'guest');
      writeFallback([...updated, ...others]);
    }
    return updated.length;
  },

  async importEntries(
    targetUserId: string,
    entries: UserHistoryEntry[],
  ): Promise<number> {
    if (!Array.isArray(entries) || entries.length === 0) return 0;
    const normalized = entries
      .filter((e) => e && typeof e.id === 'string' && typeof e.eventType === 'string')
      .map((e) => ({
        ...e,
        userId: targetUserId,
      }))
      .slice(0, MAX_ENTRIES_PER_USER);

    if (normalized.length === 0) return 0;

    try {
      const db = await openHistoryDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        for (const item of normalized) {
          store.put(item);
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      const existing = readFallback();
      const map = new Map<string, UserHistoryEntry>(existing.map((x) => [x.id, x]));
      for (const item of normalized) {
        map.set(item.id, item);
      }
      writeFallback(Array.from(map.values()).sort((a, b) => b.timestamp - a.timestamp));
    }
    return normalized.length;
  },
};
