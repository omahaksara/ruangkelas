const DB_NAME = "kelasku-workspace";
const DB_VERSION = 1;
const STORES = ["projects", "jobs", "activity"];

function requestResult(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Operasi database gagal."));
  });
}

let databasePromise;
export function openDatabase() {
  if (!("indexedDB" in globalThis)) return Promise.reject(new Error("Browser ini tidak mendukung IndexedDB."));
  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        for (const name of STORES) {
          if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath: "id" });
        }
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => db.close();
        resolve(db);
      };
      request.onerror = () => reject(request.error || new Error("Database tidak dapat dibuka."));
      request.onblocked = () => reject(new Error("Database sedang dipakai tab lain. Tutup tab Kelasku lain lalu coba lagi."));
    });
  }
  return databasePromise;
}

export async function getAll(storeName) {
  const db = await openDatabase();
  const tx = db.transaction(storeName, "readonly");
  return requestResult(tx.objectStore(storeName).getAll());
}

export async function putRecord(storeName, record) {
  const db = await openDatabase();
  const tx = db.transaction(storeName, "readwrite");
  const result = await requestResult(tx.objectStore(storeName).put(record));
  await new Promise((resolve, reject) => {
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error || new Error("Penyimpanan gagal."));
    tx.onabort = () => reject(tx.error || new Error("Penyimpanan dibatalkan."));
  });
  return result;
}

export async function replaceAll(data) {
  const db = await openDatabase();
  const tx = db.transaction(STORES, "readwrite");
  for (const storeName of STORES) {
    const store = tx.objectStore(storeName);
    store.clear();
    for (const record of data[storeName] || []) store.put(record);
  }
  return new Promise((resolve, reject) => {
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error || new Error("Pemulihan gagal."));
    tx.onabort = () => reject(tx.error || new Error("Pemulihan dibatalkan."));
  });
}

export async function addActivity(action, detail = "") {
  return putRecord("activity", {
    id: crypto.randomUUID(),
    action,
    detail,
    createdAt: new Date().toISOString()
  });
}

export const STORE_NAMES = STORES;