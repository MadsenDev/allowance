// IndexedDB database layer with ledger-based model
// All balances are computed from ledger entries

const DB_NAME = 'allowance_db';
const DB_VERSION = 1;

export interface LedgerEntry {
  id: string;
  timestamp: number;
  type: 'allowance' | 'spend' | 'transfer';
  amount: number;
  bucket: 'spend' | 'save' | 'give';
  description: string;
  kidId?: string;
}

export interface SavingsGoal {
  id: string;
  kidId?: string;
  bucket: 'save';
  targetAmount: number;
  description: string;
  createdAt: number;
}

export interface Settings {
  currency: string;
  locale: string;
  currencyCode: string;
}

let db: IDBDatabase | null = null;

export async function initDB(): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      resolve();
    };

    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result;

      // Ledger entries store
      if (!database.objectStoreNames.contains('ledger')) {
        const ledgerStore = database.createObjectStore('ledger', {
          keyPath: 'id',
        });
        ledgerStore.createIndex('timestamp', 'timestamp', { unique: false });
        ledgerStore.createIndex('kidId', 'kidId', { unique: false });
      }

      // Savings goals store
      if (!database.objectStoreNames.contains('goals')) {
        const goalsStore = database.createObjectStore('goals', {
          keyPath: 'id',
        });
        goalsStore.createIndex('kidId', 'kidId', { unique: false });
      }

      // Settings store (singleton)
      if (!database.objectStoreNames.contains('settings')) {
        database.createObjectStore('settings', { keyPath: 'key' });
      }
    };
  });
}

export async function getDB(): Promise<IDBDatabase> {
  if (!db) {
    await initDB();
  }
  if (!db) {
    throw new Error('Database not initialized');
  }
  return db;
}

// Ledger operations
export async function addLedgerEntry(entry: Omit<LedgerEntry, 'id'>): Promise<string> {
  const database = await getDB();
  const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const fullEntry: LedgerEntry = { ...entry, id };

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(['ledger'], 'readwrite');
    const store = transaction.objectStore('ledger');
    const request = store.add(fullEntry);

    request.onsuccess = () => resolve(id);
    request.onerror = () => reject(request.error);
  });
}

export async function getLedgerEntries(kidId?: string): Promise<LedgerEntry[]> {
  const database = await getDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(['ledger'], 'readonly');
    const store = transaction.objectStore('ledger');
    const index = store.index('timestamp');
    const request = index.getAll();

    request.onsuccess = () => {
      let entries = request.result as LedgerEntry[];
      if (kidId) {
        entries = entries.filter((e) => e.kidId === kidId);
      }
      // Sort by timestamp descending (newest first)
      entries.sort((a, b) => b.timestamp - a.timestamp);
      resolve(entries);
    };
    request.onerror = () => reject(request.error);
  });
}

// Compute bucket balances from ledger
export async function getBucketBalances(kidId?: string): Promise<{
  spend: number;
  save: number;
  give: number;
}> {
  const entries = await getLedgerEntries(kidId);
  const balances = { spend: 0, save: 0, give: 0 };

  for (const entry of entries) {
    if (entry.type === 'allowance') {
      balances[entry.bucket] += entry.amount;
    } else if (entry.type === 'spend') {
      balances[entry.bucket] -= entry.amount;
    } else if (entry.type === 'transfer') {
      // Transfer from one bucket to another
      balances[entry.bucket] += entry.amount;
    }
  }

  return balances;
}

// Savings goals
export async function addSavingsGoal(
  goal: Omit<SavingsGoal, 'id' | 'createdAt'>
): Promise<string> {
  const database = await getDB();
  const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const fullGoal: SavingsGoal = { ...goal, id, createdAt: Date.now() };

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(['goals'], 'readwrite');
    const store = transaction.objectStore('goals');
    const request = store.add(fullGoal);

    request.onsuccess = () => resolve(id);
    request.onerror = () => reject(request.error);
  });
}

export async function getSavingsGoals(kidId?: string): Promise<SavingsGoal[]> {
  const database = await getDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(['goals'], 'readonly');
    const store = transaction.objectStore('goals');
    const request = store.getAll();

    request.onsuccess = () => {
      let goals = request.result as SavingsGoal[];
      if (kidId) {
        goals = goals.filter((g) => g.kidId === kidId);
      }
      resolve(goals);
    };
    request.onerror = () => reject(request.error);
  });
}

export async function updateSavingsGoal(goal: SavingsGoal): Promise<void> {
  const database = await getDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(['goals'], 'readwrite');
    const store = transaction.objectStore('goals');
    const request = store.put(goal);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function deleteSavingsGoal(id: string): Promise<void> {
  const database = await getDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(['goals'], 'readwrite');
    const store = transaction.objectStore('goals');
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// Settings
export async function getSettings(): Promise<Settings> {
  const database = await getDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(['settings'], 'readonly');
    const store = transaction.objectStore('settings');
    const request = store.get('main');

    request.onsuccess = () => {
      const result = request.result;
      if (result) {
        resolve(result.value);
      } else {
        // Default settings
        resolve({
          currency: 'NOK',
          locale: 'nb-NO',
          currencyCode: 'NOK',
        });
      }
    };
    request.onerror = () => reject(request.error);
  });
}

export async function saveSettings(settings: Settings): Promise<void> {
  const database = await getDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(['settings'], 'readwrite');
    const store = transaction.objectStore('settings');
    const request = store.put({ key: 'main', value: settings });

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// Export/Import
export async function exportData(): Promise<string> {
  const [entries, goals, settings] = await Promise.all([
    getLedgerEntries(),
    getSavingsGoals(),
    getSettings(),
  ]);

  return JSON.stringify(
    {
      version: 1,
      exportedAt: Date.now(),
      ledger: entries,
      goals,
      settings,
    },
    null,
    2
  );
}

export async function importData(json: string): Promise<void> {
  const data = JSON.parse(json);
  const database = await getDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(
      ['ledger', 'goals', 'settings'],
      'readwrite'
    );

    // Clear existing data
    transaction.objectStore('ledger').clear();
    transaction.objectStore('goals').clear();
    transaction.objectStore('settings').clear();

    // Import ledger
    const ledgerStore = transaction.objectStore('ledger');
    if (data.ledger) {
      for (const entry of data.ledger) {
        ledgerStore.add(entry);
      }
    }

    // Import goals
    const goalsStore = transaction.objectStore('goals');
    if (data.goals) {
      for (const goal of data.goals) {
        goalsStore.add(goal);
      }
    }

    // Import settings
    if (data.settings) {
      transaction.objectStore('settings').put({
        key: 'main',
        value: data.settings,
      });
    }

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

