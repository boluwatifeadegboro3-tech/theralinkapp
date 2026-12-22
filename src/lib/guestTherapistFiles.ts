/**
 * The ID and profile photo a therapist picks before their account exists.
 * They stay on this device (the browser's own database, never the server)
 * for at most a day, and are uploaded under the account once it is created.
 */
import { GUEST_THERAPIST_DRAFT_TTL_MS } from './guestTherapistOnboarding';

export type GuestTherapistFileKind = 'govId' | 'photo';
interface StoredFile { blob: Blob; name: string; type: string; savedAt: number }

const DB_NAME = 'theralink_guest_therapist_files';
const STORE = 'files';

function openDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') { resolve(null); return; }
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => { request.result.createObjectStore(STORE); };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch { resolve(null); }
  });
}

function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T | null> {
  return openDb().then((db) => new Promise<T | null>((resolve) => {
    if (!db) { resolve(null); return; }
    try {
      const tx = db.transaction(STORE, mode);
      const request = work(tx.objectStore(STORE));
      tx.oncomplete = () => { db.close(); resolve(request.result ?? null); };
      tx.onerror = () => { db.close(); resolve(null); };
      tx.onabort = () => { db.close(); resolve(null); };
    } catch { db.close(); resolve(null); }
  }));
}

/** True when the file was kept; false when this browser cannot keep it. */
export async function saveGuestTherapistFile(kind: GuestTherapistFileKind, file: File, now = Date.now()): Promise<boolean> {
  const stored: StoredFile = { blob: file, name: file.name, type: file.type, savedAt: now };
  const key = await run<IDBValidKey>('readwrite', (store) => store.put(stored, kind));
  return key !== null;
}

/** The kept file, or null when there is none or it is older than a day (then it is deleted). */
export async function readGuestTherapistFile(kind: GuestTherapistFileKind, now = Date.now()): Promise<File | null> {
  const stored = await run<StoredFile | undefined>('readonly', (store) => store.get(kind));
  if (!stored || !(stored.blob instanceof Blob)) return null;
  if (!Number.isFinite(stored.savedAt) || now - stored.savedAt >= GUEST_THERAPIST_DRAFT_TTL_MS) {
    await run('readwrite', (store) => store.delete(kind));
    return null;
  }
  return new File([stored.blob], stored.name || kind, { type: stored.type || stored.blob.type });
}

export async function clearGuestTherapistFiles(): Promise<void> {
  await run('readwrite', (store) => store.clear());
}

/** Deletes kept files older than a day. Runs when the app starts, so an abandoned sign-up never leaves an ID behind. */
export async function purgeExpiredGuestTherapistFiles(now = Date.now()): Promise<void> {
  await Promise.all((['govId', 'photo'] as const).map((kind) => readGuestTherapistFile(kind, now)));
}
