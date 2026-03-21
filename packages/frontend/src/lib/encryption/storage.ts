import type {
  StoredIdentityKey,
  StoredPreKey,
  StoredSignedPreKey,
} from './types';

const DB_NAME = 'nexus-encryption';
const DB_VERSION = 1;

class EncryptionStorage {
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        if (!db.objectStoreNames.contains('identityKeys')) {
          db.createObjectStore('identityKeys', { keyPath: 'deviceId' });
        }
        if (!db.objectStoreNames.contains('preKeys')) {
          const preKeyStore = db.createObjectStore('preKeys', { keyPath: 'keyId' });
          preKeyStore.createIndex('used', 'used', { unique: false });
        }
        if (!db.objectStoreNames.contains('signedPreKeys')) {
          db.createObjectStore('signedPreKeys', { keyPath: 'keyId' });
        }
        if (!db.objectStoreNames.contains('sessions')) {
          db.createObjectStore('sessions', { keyPath: 'address' });
        }
      };
    });
  }

  async storeIdentityKey(deviceId: string, key: StoredIdentityKey): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['identityKeys'], 'readwrite');
      const store = transaction.objectStore('identityKeys');
      const request = store.put({ deviceId, ...key });

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async getIdentityKey(deviceId: string): Promise<StoredIdentityKey | null> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['identityKeys'], 'readonly');
      const store = transaction.objectStore('identityKeys');
      const request = store.get(deviceId);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const result = request.result;
        if (result) {
          const { deviceId: _, ...key } = result;
          resolve(key as StoredIdentityKey);
        } else {
          resolve(null);
        }
      };
    });
  }

  async storePreKeys(preKeys: StoredPreKey[]): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['preKeys'], 'readwrite');
      const store = transaction.objectStore('preKeys');

      let completed = 0;
      preKeys.forEach((key) => {
        const request = store.put({ ...key, used: false });
        request.onsuccess = () => {
          completed++;
          if (completed === preKeys.length) resolve();
        };
        request.onerror = () => reject(request.error);
      });
    });
  }

  async getPreKey(keyId: number): Promise<StoredPreKey | null> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['preKeys'], 'readonly');
      const store = transaction.objectStore('preKeys');
      const request = store.get(keyId);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || null);
    });
  }

  async storeSignedPreKey(key: StoredSignedPreKey): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['signedPreKeys'], 'readwrite');
      const store = transaction.objectStore('signedPreKeys');
      const request = store.put(key);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async getSignedPreKey(keyId: number): Promise<StoredSignedPreKey | null> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['signedPreKeys'], 'readonly');
      const store = transaction.objectStore('signedPreKeys');
      const request = store.get(keyId);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || null);
    });
  }

  async storeSession(address: string, sessionData: any): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['sessions'], 'readwrite');
      const store = transaction.objectStore('sessions');
      const request = store.put({ address, data: sessionData });

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async getSession(address: string): Promise<any | null> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['sessions'], 'readonly');
      const store = transaction.objectStore('sessions');
      const request = store.get(address);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const result = request.result;
        resolve(result ? result.data : null);
      };
    });
  }

  async clearAll(): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(
        ['identityKeys', 'preKeys', 'signedPreKeys', 'sessions'],
        'readwrite'
      );

      transaction.onerror = () => reject(transaction.error);
      transaction.oncomplete = () => resolve();

      transaction.objectStore('identityKeys').clear();
      transaction.objectStore('preKeys').clear();
      transaction.objectStore('signedPreKeys').clear();
      transaction.objectStore('sessions').clear();
    });
  }
}

export const encryptionStorage = new EncryptionStorage();
