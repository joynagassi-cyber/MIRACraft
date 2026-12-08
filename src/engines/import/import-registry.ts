/** Registre des imports déjà effectués : clé `sourceDocumentId@sourceRevision`. */
export interface ImportRegistryStore {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
}

export class ImportRegistry {
  private readonly store: ImportRegistryStore;

  constructor(store: ImportRegistryStore) {
    this.store = store;
  }

  async projectFor(key: string): Promise<string | null> {
    return this.store.get(key);
  }

  async remember(key: string, projectId: string): Promise<void> {
    await this.store.set(key, projectId);
  }
}

export function memoryStore(initial: Record<string, string> = {}): ImportRegistryStore {
  const entries = new Map(Object.entries(initial));
  return {
    get: async (key) => entries.get(key) ?? null,
    set: async (key, value) => {
      entries.set(key, value);
    },
  };
}

/** `null` si `localStorage` est absent ou inaccessible (mode privé, worker). */
export function localStorageStore(prefix = 'miracraft.import.'): ImportRegistryStore | null {
  try {
    const storage = globalThis.localStorage;
    if (!storage) return null;
    storage.getItem(prefix);
    return {
      get: async (key) => storage.getItem(prefix + key),
      set: async (key, value) => {
        storage.setItem(prefix + key, value);
      },
    };
  } catch {
    return null;
  }
}
