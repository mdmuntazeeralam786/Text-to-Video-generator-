import type { StoredVideo, VideoOptions } from '../types';

const DB_NAME = 'VideoGeneratorDB';
const STORE_NAME = 'videos';
const DB_VERSION = 1;

const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(new Error('Failed to open IndexedDB.'));
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
  });
};

export const saveLastVideo = async (data: { prompt: string; options: VideoOptions; videoBlob: Blob }): Promise<void> => {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const storedVideo: StoredVideo = {
            id: 'last',
            ...data
        };
        const request = store.put(storedVideo);
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(new Error('Failed to save video to DB.'));
    });
};

export const getLastVideo = async (): Promise<StoredVideo | null> => {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get('last');
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(new Error('Failed to retrieve video from DB.'));
    });
};
