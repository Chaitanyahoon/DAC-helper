// IndexedDB - Local Database for Study App
// Data persists locally even after browser closes

const DB_NAME = 'StudyNotesDB';
const DB_VERSION = 1;

// Database stores
const STORES = {
    notes: 'notes',
    materials: 'materials',
    stickyNotes: 'stickyNotes',
    quizHistory: 'quizHistory',
    settings: 'settings',
};

let db: IDBDatabase | null = null;

// Initialize the database
export const initDB = (): Promise<IDBDatabase> => {
    return new Promise((resolve, reject) => {
        if (db) {
            resolve(db);
            return;
        }

        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => reject(request.error);

        request.onsuccess = () => {
            db = request.result;
            resolve(db);
        };

        request.onupgradeneeded = (event) => {
            const database = (event.target as IDBOpenDBRequest).result;

            // Notes store
            if (!database.objectStoreNames.contains(STORES.notes)) {
                const notesStore = database.createObjectStore(STORES.notes, { keyPath: 'id' });
                notesStore.createIndex('createdAt', 'createdAt');
                notesStore.createIndex('tags', 'tags', { multiEntry: true });
            }

            // Materials store
            if (!database.objectStoreNames.contains(STORES.materials)) {
                const materialsStore = database.createObjectStore(STORES.materials, { keyPath: 'id' });
                materialsStore.createIndex('subject', 'subject');
                materialsStore.createIndex('uploadedAt', 'uploadedAt');
            }

            // Sticky notes store
            if (!database.objectStoreNames.contains(STORES.stickyNotes)) {
                database.createObjectStore(STORES.stickyNotes, { keyPath: 'id' });
            }

            // Quiz history store
            if (!database.objectStoreNames.contains(STORES.quizHistory)) {
                const quizStore = database.createObjectStore(STORES.quizHistory, { keyPath: 'id' });
                quizStore.createIndex('date', 'date');
                quizStore.createIndex('subject', 'subject');
            }

            // Settings store
            if (!database.objectStoreNames.contains(STORES.settings)) {
                database.createObjectStore(STORES.settings, { keyPath: 'key' });
            }
        };
    });
};

// Generic CRUD operations
const getStore = async (storeName: string, mode: IDBTransactionMode = 'readonly') => {
    const database = await initDB();
    const transaction = database.transaction(storeName, mode);
    return transaction.objectStore(storeName);
};

// CREATE
export const add = async <T>(storeName: string, data: T): Promise<T> => {
    const store = await getStore(storeName, 'readwrite');
    return new Promise((resolve, reject) => {
        const request = store.add(data);
        request.onsuccess = () => resolve(data);
        request.onerror = () => reject(request.error);
    });
};

// READ ALL
export const getAll = async <T>(storeName: string): Promise<T[]> => {
    const store = await getStore(storeName, 'readonly');
    return new Promise((resolve, reject) => {
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
};

// READ ONE
export const get = async <T>(storeName: string, id: string): Promise<T | undefined> => {
    const store = await getStore(storeName, 'readonly');
    return new Promise((resolve, reject) => {
        const request = store.get(id);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
};

// UPDATE
export const update = async <T>(storeName: string, data: T): Promise<T> => {
    const store = await getStore(storeName, 'readwrite');
    return new Promise((resolve, reject) => {
        const request = store.put(data);
        request.onsuccess = () => resolve(data);
        request.onerror = () => reject(request.error);
    });
};

// DELETE
export const remove = async (storeName: string, id: string): Promise<void> => {
    const store = await getStore(storeName, 'readwrite');
    return new Promise((resolve, reject) => {
        const request = store.delete(id);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
};

// CLEAR ALL
export const clear = async (storeName: string): Promise<void> => {
    const store = await getStore(storeName, 'readwrite');
    return new Promise((resolve, reject) => {
        const request = store.clear();
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
};

// ===== NOTES =====
export const notesDB = {
    add: (note: any) => add(STORES.notes, note),
    getAll: () => getAll(STORES.notes),
    get: (id: string) => get(STORES.notes, id),
    update: (note: any) => update(STORES.notes, note),
    delete: (id: string) => remove(STORES.notes, id),
    clear: () => clear(STORES.notes),
};

// ===== MATERIALS =====
export const materialsDB = {
    add: (material: any) => add(STORES.materials, material),
    getAll: () => getAll(STORES.materials),
    get: (id: string) => get(STORES.materials, id),
    update: (material: any) => update(STORES.materials, material),
    delete: (id: string) => remove(STORES.materials, id),
    clear: () => clear(STORES.materials),
};

// ===== STICKY NOTES =====
export const stickyNotesDB = {
    add: (note: any) => add(STORES.stickyNotes, note),
    getAll: () => getAll(STORES.stickyNotes),
    update: (note: any) => update(STORES.stickyNotes, note),
    delete: (id: string) => remove(STORES.stickyNotes, id),
    clear: () => clear(STORES.stickyNotes),
};

// ===== QUIZ HISTORY =====
export const quizHistoryDB = {
    add: (quiz: any) => add(STORES.quizHistory, quiz),
    getAll: () => getAll(STORES.quizHistory),
    clear: () => clear(STORES.quizHistory),
};

// ===== SETTINGS =====
export const settingsDB = {
    get: async (key: string) => {
        const result = await get<{ key: string; value: any }>(STORES.settings, key);
        return result?.value;
    },
    set: (key: string, value: any) => update(STORES.settings, { key, value }),
};

// Export/Import database
export const exportDB = async () => {
    const data = {
        notes: await notesDB.getAll(),
        materials: await materialsDB.getAll(),
        stickyNotes: await stickyNotesDB.getAll(),
        quizHistory: await quizHistoryDB.getAll(),
        exportedAt: new Date().toISOString(),
    };
    return JSON.stringify(data, null, 2);
};

export const importDB = async (jsonString: string) => {
    const data = JSON.parse(jsonString);

    // Import notes
    if (data.notes) {
        for (const note of data.notes) {
            await notesDB.update(note);
        }
    }

    // Import materials
    if (data.materials) {
        for (const material of data.materials) {
            await materialsDB.update(material);
        }
    }

    // Import sticky notes
    if (data.stickyNotes) {
        for (const note of data.stickyNotes) {
            await stickyNotesDB.update(note);
        }
    }
};

export default {
    init: initDB,
    notes: notesDB,
    materials: materialsDB,
    stickyNotes: stickyNotesDB,
    quizHistory: quizHistoryDB,
    settings: settingsDB,
    export: exportDB,
    import: importDB,
};
