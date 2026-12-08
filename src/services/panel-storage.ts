// IndexedDB keeps multi-megabyte partner banners out of synchronous settings storage.
// Each record is a confirmed display snapshot. The oldest records leave first.
const database = "delight-panel-snapshots-v1";
const limit = 64;
let opening: Promise<IDBDatabase | undefined> | undefined;

function open() {
  if (!opening) opening = new Promise<IDBDatabase | undefined>(resolve => {
    try {
      const request = indexedDB.open(database, 1);
      request.onupgradeneeded = () => {
        const store = request.result.createObjectStore("panels", { keyPath: ["scope", "key"] });
        store.createIndex("written", "written");
        store.createIndex("owner", "owner");
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => { db.close(); opening = undefined; };
        resolve(db);
      };
      request.onerror = request.onblocked = () => resolve(undefined);
    } catch { resolve(undefined); }
  });
  return opening;
}

async function change(run: (store: IDBObjectStore) => void) {
  try {
    const db = await open();
    if (!db) return;
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("panels", "readwrite");
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error);
      run(tx.objectStore("panels"));
    });
  } catch { /* A failed cache write leaves the live panel usable. */ }
}

export function panelStorage(scope: string, owner = "") {
  return {
    async read<T>(key: string): Promise<T | undefined> {
      try {
        const db = await open();
        if (!db) return;
        return await new Promise<T | undefined>((resolve, reject) => {
          const req = db.transaction("panels").objectStore("panels").get([scope, key]);
          req.onsuccess = () => resolve(req.result?.value);
          req.onerror = () => reject(req.error);
        });
      } catch { return undefined; }
    },
    write(key: string, value: unknown, player = owner) {
      return change(store => {
        store.put({ scope, key, owner: player, value, written: Date.now() });
        const count = store.count();
        count.onsuccess = () => {
          let excess = count.result - limit;
          if (excess <= 0) return;
          const oldest = store.index("written").openKeyCursor();
          oldest.onsuccess = () => {
            const cursor = oldest.result;
            if (!cursor) return;
            store.delete(cursor.primaryKey);
            if (--excess > 0) cursor.continue();
          };
        };
      });
    },
    remove: (key: string) => change(store => { store.delete([scope, key]); }),
  };
}

export function clearPlayerPanels(player: string) {
  return change(store => {
    const keys = store.index("owner").openKeyCursor(IDBKeyRange.only(player));
    keys.onsuccess = () => {
      const cursor = keys.result;
      if (cursor) { store.delete(cursor.primaryKey); cursor.continue(); }
    };
  });
}

window.addEventListener("bloom-clear-transient-caches", () => { void change(store => { store.clear(); }); });
