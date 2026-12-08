const DB_NAME = "kelasku-workspace";
const DB_VERSION = 4;
const STORES = ["projects", "jobs", "activity", "memory", "artifacts", "approvals", "agentMessages", "agentTasks"];

function requestResult(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Operasi database gagal."));
  });
}

function transactionDone(tx, failureMessage) {
  return new Promise((resolve, reject) => {
    tx.addEventListener("complete", resolve, { once: true });
    tx.addEventListener("error", () => reject(tx.error || new Error(failureMessage)), { once: true });
    tx.addEventListener("abort", () => reject(tx.error || new Error(failureMessage)), { once: true });
  });
}

function assertStore(storeName) {
  if (!STORES.includes(storeName)) throw new Error("Jenis penyimpanan tidak dikenal.");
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
  assertStore(storeName);
  const db = await openDatabase();
  const tx = db.transaction(storeName, "readonly");
  const done = transactionDone(tx, "Pembacaan database gagal.");
  const result = await Promise.all([requestResult(tx.objectStore(storeName).getAll()), done]);
  return result[0];
}

export async function putRecord(storeName, record) {
  assertStore(storeName);
  const db = await openDatabase();
  const tx = db.transaction(storeName, "readwrite");
  const done = transactionDone(tx, "Penyimpanan gagal.");
  const result = await Promise.all([requestResult(tx.objectStore(storeName).put(record)), done]);
  return result[0];
}

export async function replaceAll(data) {
  if (!data || typeof data !== "object") throw new Error("Data pemulihan tidak valid.");
  for (const storeName of STORES) {
    if (!Array.isArray(data[storeName])) throw new Error("Data pemulihan tidak lengkap: " + storeName);
    const ids = new Set();
    for (const record of data[storeName]) {
      if (!record || typeof record !== "object" || typeof record.id !== "string" || !record.id.trim() || ids.has(record.id)) {
        throw new Error("Ada data atau ID ganda yang tidak valid pada " + storeName);
      }
      ids.add(record.id);
    }
  }

  const db = await openDatabase();
  const tx = db.transaction(STORES, "readwrite");
  const done = transactionDone(tx, "Pemulihan gagal.");
  for (const storeName of STORES) {
    const store = tx.objectStore(storeName);
    store.clear();
    for (const record of data[storeName]) store.put(record);
  }
  await done;
}

export async function deleteRecord(storeName, id) {
  assertStore(storeName);
  const db = await openDatabase();
  const tx = db.transaction(storeName, "readwrite");
  const done = transactionDone(tx, "Penghapusan gagal.");
  tx.objectStore(storeName).delete(id);
  await done;
}

export async function addActivity(action, detail = "", projectId = null) {
  return putRecord("activity", {
    id: crypto.randomUUID(),
    action,
    detail,
    projectId: typeof projectId === "string" && projectId ? projectId : null,
    createdAt: new Date().toISOString()
  });
}

export const STORE_NAMES = STORES;

export async function setCurrentProject(projectId) {
  const db = await openDatabase();
  const tx = db.transaction("projects", "readwrite");
  const done = transactionDone(tx, "Pemilihan proyek aktif gagal.");
  const store = tx.objectStore("projects");
  const request = store.getAll();
  request.onsuccess = () => {
    const projects = request.result;
    if (projectId && !projects.some(project => project.id === projectId)) {
      tx.abort();
      return;
    }
    const now = new Date().toISOString();
    for (const project of projects) {
      const isCurrent = project.id === projectId;
      store.put(isCurrent
        ? { ...project, isCurrent: true, updatedAt: now }
        : { ...project, isCurrent: false });
    }
  };
  await done;
}
