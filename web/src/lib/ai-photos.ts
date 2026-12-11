// AI pictures she has made, kept in this browser's IndexedDB (they are too big for localStorage).
// Keyed by her report, so a new report starts with an empty album.

export type AiPhotoRecord = { id: string; report: string; kind: "glam" | "outfit"; subject: string; image: string; createdAt: number };

const DB = "archelle";
const STORE = "ai-photos";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => {
      const store = req.result.createObjectStore(STORE, { keyPath: "id" });
      store.createIndex("report", "report");
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = fn(tx.objectStore(STORE));
    tx.oncomplete = () => {
      db.close();
      resolve(req.result);
    };
    tx.onerror = tx.onabort = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function saveAiPhoto(rec: Omit<AiPhotoRecord, "id" | "createdAt">): Promise<AiPhotoRecord | null> {
  const full = { ...rec, id: `${rec.report}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, createdAt: Date.now() };
  try {
    await run("readwrite", (s) => s.put(full));
    return full;
  } catch {
    return null; // private mode or storage full: the picture still shows on the page
  }
}

export async function listAiPhotos(report: string): Promise<AiPhotoRecord[]> {
  try {
    const all = await run<AiPhotoRecord[]>("readonly", (s) => s.index("report").getAll(report));
    return all.sort((a, b) => a.createdAt - b.createdAt);
  } catch {
    return [];
  }
}

export async function clearAiPhotos(): Promise<void> {
  try {
    await run("readwrite", (s) => s.clear());
  } catch {
    /* nothing stored */
  }
}
