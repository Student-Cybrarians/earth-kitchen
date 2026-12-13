/**
 * AES-GCM Web Crypto vault for sensitive locally persisted credentials
 * (Gemini API key and Google OAuth access token).
 * The encryption key is kept as a non-extractable CryptoKey in IndexedDB
 * so raw plaintext tokens are never stored directly in localStorage.
 */

const VAULT_DB = 'earthkitchen_vault_v1';
const KEY_STORE = 'keys';
const MASTER_KEY_ID = 'device_aes_key';

let memoryKeyPromise: Promise<CryptoKey | null> | null = null;

function openVaultDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(VAULT_DB, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(KEY_STORE)) {
        req.result.createObjectStore(KEY_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Vault DB open failed'));
  });
}

async function getDeviceAesKey(): Promise<CryptoKey | null> {
  if (typeof crypto === 'undefined' || !crypto.subtle) return null;
  if (memoryKeyPromise) return memoryKeyPromise;

  memoryKeyPromise = (async () => {
    try {
      const db = await openVaultDb();
      const existing = await new Promise<CryptoKey | undefined>((resolve, reject) => {
        const tx = db.transaction(KEY_STORE, 'readonly');
        const req = tx.objectStore(KEY_STORE).get(MASTER_KEY_ID);
        req.onsuccess = () => resolve(req.result as CryptoKey | undefined);
        req.onerror = () => reject(req.error);
      });
      if (existing) return existing;

      const freshKey = await crypto.subtle.generateKey(
        { name: 'AES-GCM', length: 256 },
        false, // non-extractable
        ['encrypt', 'decrypt'],
      );
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(KEY_STORE, 'readwrite');
        tx.objectStore(KEY_STORE).put(freshKey, MASTER_KEY_ID);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      return freshKey;
    } catch {
      return null;
    }
  })();

  return memoryKeyPromise;
}

function bytesToBase64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function sealSecret(plaintext: string): Promise<string> {
  if (!plaintext) return '';
  const key = await getDeviceAesKey();
  if (!key) return '';
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(plaintext);
  const cipherBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);
  return `v1:${bytesToBase64(iv)}:${bytesToBase64(new Uint8Array(cipherBuf))}`;
}

export async function unsealSecret(sealed: string): Promise<string> {
  if (!sealed || !sealed.startsWith('v1:')) return '';
  const parts = sealed.split(':');
  if (parts.length !== 3) return '';
  const key = await getDeviceAesKey();
  if (!key) return '';
  try {
    const iv = base64ToBytes(parts[1]);
    const cipherBytes = base64ToBytes(parts[2]);
    const plainBuf = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv as Uint8Array<ArrayBuffer> },
      key,
      cipherBytes as Uint8Array<ArrayBuffer>,
    );
    return new TextDecoder().decode(plainBuf);
  } catch {
    return '';
  }
}
