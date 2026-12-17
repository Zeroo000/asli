import { useEffect, useRef, useState } from 'react';

const DB_NAME = 'studioklip_db';
const STORE_NAME = 'kv_store';

function openBoothDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB tidak tersedia'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function readIdbKey<T>(key: string): Promise<T | undefined> {
  const db = await openBoothDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

async function writeIdbKey<T>(key: string, val: T): Promise<void> {
  const db = await openBoothDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(val, key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

function readLocalFallback<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function usePersistentStore<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => readLocalFallback(key, initialValue));
  const hydratedRef = useRef(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const stored = await readIdbKey<T>(key);
        if (!active) return;

        if (stored !== undefined) {
          setValue(stored);
        } else {
          // One-time migration from localStorage if present
          const legacy = readLocalFallback<T>(key, initialValue);
          if (legacy !== initialValue) {
            await writeIdbKey(key, legacy);
          }
        }
      } catch {
        // Fallback already loaded from localStorage
      } finally {
        if (active) {
          hydratedRef.current = true;
        }
      }
    })();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    writeIdbKey(key, value).catch(() => {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // Ignore quota errors in fallback mode
      }
    });
  }, [key, value]);

  return [value, setValue] as const;
}
