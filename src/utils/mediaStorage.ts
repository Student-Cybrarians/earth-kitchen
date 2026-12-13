/**
 * Offline media store for dish cover GIF/PNGs and step-by-step GIF/PNG demos.
 * Uses IndexedDB so animated GIFs and high-res PNGs persist reliably without
 * hitting localStorage's ~5 MB cap, with a graceful localStorage fallback.
 */

const DB_NAME = 'earthkitchen_media_v1';
const STORE_NAME = 'media';
const FALLBACK_KEY = 'ek_media_fallback_map';

export type MediaMap = Record<string, string>;

export function dishCoverKey(dishId: string): string {
  return `dish:${dishId}`;
}

export function dishStepKey(dishId: string, stepNumber: number): string {
  return `step:${dishId}:${stepNumber}`;
}

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open media DB'));
  });
}

function readFallbackMap(): MediaMap {
  try {
    const raw = localStorage.getItem(FALLBACK_KEY);
    return raw ? (JSON.parse(raw) as MediaMap) : {};
  } catch {
    return {};
  }
}

function writeFallbackMap(map: MediaMap): void {
  try {
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(map));
  } catch {
    // Ignore quota errors on fallback
  }
}

export const mediaStorage = {
  async getAll(): Promise<MediaMap> {
    try {
      const db = await openMediaDb();
      return await new Promise<MediaMap>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const result: MediaMap = {};
        const req = store.openCursor();
        req.onsuccess = () => {
          const cursor = req.result;
          if (cursor) {
            if (typeof cursor.key === 'string' && typeof cursor.value === 'string') {
              result[cursor.key] = cursor.value;
            }
            cursor.continue();
          } else {
            resolve(result);
          }
        };
        req.onerror = () => reject(req.error);
      });
    } catch {
      return readFallbackMap();
    }
  },

  async setItem(key: string, dataUrl: string): Promise<void> {
    try {
      const db = await openMediaDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(dataUrl, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      const map = readFallbackMap();
      map[key] = dataUrl;
      writeFallbackMap(map);
    }
  },

  async removeItem(key: string): Promise<void> {
    try {
      const db = await openMediaDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      const map = readFallbackMap();
      delete map[key];
      writeFallbackMap(map);
    }
  },
};
