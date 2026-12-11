/**
 * Assets adressés par contenu (ADR-034) côté navigateur : un objet stocké par
 * son SHA-256, avec provenance, déduplication et refus de suppression tant
 * qu'un document le référence.
 *
 * Le module ne touche ni au DOM ni à un stockage concret : `AssetStorage` est
 * injecté, ce qui rend les invariants testables sous Node.
 */
import { sha256Hex } from '../engines/container.ts';
import type { AssetRef, GraphicDocument } from './model';

export type AssetOrigin = 'user' | 'generated' | 'derived' | 'imported';

export type AssetProvenance = {
  origin: AssetOrigin;
  attribution?: string;
  /** `unknown` interdit la publication (ADR-034). */
  license: string;
  createdAt: string;
};

export type AssetRecord = AssetRef & {
  originalName?: string;
  provenance: AssetProvenance;
  /** Payload base64 sans préfixe `data:`. */
  data: string;
};

export interface KeyValueStorage {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
  keys(): Promise<string[]>;
}

/** Alias historique : le stockage d'assets est un magasin clé/valeur générique. */
export type AssetStorage = KeyValueStorage;

export type PutAssetInput = {
  bytes: Uint8Array;
  mimeType: string;
  originalName?: string;
  provenance?: Partial<AssetProvenance>;
};

export type AssetStoreErrorCode = 'INTEGRITY' | 'IN_USE' | 'INVALID';

export class AssetStoreError extends Error {
  readonly code: AssetStoreErrorCode;

  constructor(code: AssetStoreErrorCode, message: string) {
    super(message);
    this.name = 'AssetStoreError';
    this.code = code;
  }
}

const RECORD_PREFIX = 'asset/';

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunk) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(data: string): Uint8Array {
  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

export function parseDataUrl(value: string): { mimeType: string; bytes: Uint8Array } | null {
  const match = /^data:([^;,]+);base64,(.+)$/.exec(value);
  if (!match) return null;
  try {
    return { mimeType: match[1], bytes: base64ToBytes(match[2]) };
  } catch {
    return null;
  }
}

export function dataUrlFor(asset: Pick<AssetRecord, 'mimeType' | 'data'>): string {
  return `data:${asset.mimeType};base64,${asset.data}`;
}

export class AssetStore {
  private readonly storage: AssetStorage;

  constructor(storage: AssetStorage) {
    this.storage = storage;
  }

  async put(input: PutAssetInput): Promise<{ asset: AssetRecord; created: boolean }> {
    if (input.bytes.byteLength === 0) throw new AssetStoreError('INVALID', 'asset vide');
    const sha256 = sha256Hex(input.bytes);
    const key = RECORD_PREFIX + sha256;
    const existing = await this.storage.get(key);
    if (existing) {
      return { asset: this.parse(existing, sha256), created: false };
    }
    const record: AssetRecord = {
      sha256,
      mimeType: input.mimeType || 'application/octet-stream',
      bytes: input.bytes.byteLength,
      ...(input.originalName ? { originalName: input.originalName } : {}),
      provenance: {
        origin: input.provenance?.origin ?? 'user',
        ...(input.provenance?.attribution ?? input.originalName
          ? { attribution: input.provenance?.attribution ?? input.originalName }
          : {}),
        license: input.provenance?.license ?? 'unknown',
        createdAt: input.provenance?.createdAt ?? new Date().toISOString(),
      },
      data: bytesToBase64(input.bytes),
    };
    await this.storage.set(key, JSON.stringify(record));
    return { asset: record, created: true };
  }

  async putDataUrl(value: string, options: Omit<PutAssetInput, 'bytes' | 'mimeType'> = {}): Promise<{ asset: AssetRecord; created: boolean }> {
    const parsed = parseDataUrl(value);
    if (!parsed) throw new AssetStoreError('INVALID', 'data URL attendu');
    return this.put({ ...options, bytes: parsed.bytes, mimeType: parsed.mimeType });
  }

  async get(sha256: string): Promise<AssetRecord | null> {
    const raw = await this.storage.get(RECORD_PREFIX + sha256);
    return raw ? this.parse(raw, sha256) : null;
  }

  async getDataUrl(sha256: string): Promise<string | null> {
    const asset = await this.get(sha256);
    return asset ? dataUrlFor(asset) : null;
  }

  async list(): Promise<AssetRecord[]> {
    const keys = (await this.storage.keys()).filter((key) => key.startsWith(RECORD_PREFIX));
    const assets: AssetRecord[] = [];
    for (const key of keys.sort()) {
      const raw = await this.storage.get(key);
      if (!raw) continue;
      assets.push(this.parse(raw, key.slice(RECORD_PREFIX.length)));
    }
    return assets;
  }

  async remove(sha256: string, documents: Iterable<GraphicDocument> = []): Promise<void> {
    if (referencesIn(documents).has(sha256)) {
      throw new AssetStoreError('IN_USE', `asset ${sha256.slice(0, 12)}… encore référencé`);
    }
    await this.storage.remove(RECORD_PREFIX + sha256);
  }

  canPublish(asset: Pick<AssetRecord, 'provenance'>): boolean {
    const license = asset.provenance.license.trim().toLowerCase();
    return license.length > 0 && license !== 'unknown';
  }

  private parse(raw: string, expectedSha256: string): AssetRecord {
    let value: unknown;
    try {
      value = JSON.parse(raw);
    } catch {
      throw new AssetStoreError('INVALID', `asset ${expectedSha256.slice(0, 12)}… illisible`);
    }
    const record = value as Partial<AssetRecord>;
    if (
      record.sha256 !== expectedSha256
      || typeof record.mimeType !== 'string'
      || typeof record.data !== 'string'
      || !record.provenance
    ) {
      throw new AssetStoreError('INVALID', `asset ${expectedSha256.slice(0, 12)}… hors format`);
    }
    const bytes = base64ToBytes(record.data);
    const actual = sha256Hex(bytes);
    if (actual !== expectedSha256) {
      throw new AssetStoreError('INTEGRITY', `asset ${expectedSha256.slice(0, 12)}… corrompu`);
    }
    return { ...(record as AssetRecord), bytes: bytes.byteLength };
  }
}

/** Références d'assets portées par les objets image des documents. */
export function referencesIn(documents: Iterable<GraphicDocument>): Set<string> {
  const referenced = new Set<string>();
  for (const document of documents) {
    for (const page of document.pages) {
      for (const object of page.objects) {
        if (object.asset?.sha256) referenced.add(object.asset.sha256);
      }
    }
  }
  return referenced;
}

export function memoryAssetStorage(initial: Record<string, string> = {}): AssetStorage {
  const entries = new Map(Object.entries(initial));
  return {
    get: async (key) => entries.get(key) ?? null,
    set: async (key, value) => {
      entries.set(key, value);
    },
    remove: async (key) => {
      entries.delete(key);
    },
    keys: async () => [...entries.keys()],
  };
}

/** `null` si `localStorage` est absent ou inaccessible (mode privé, SSR). */
export function localStorageAssetStorage(prefix = 'miracraft.assets.v1.'): AssetStorage | null {
  try {
    const storage = globalThis.localStorage;
    if (!storage) return null;
    storage.getItem(prefix);
    return {
      get: async (key) => storage.getItem(prefix + key),
      set: async (key, value) => {
        storage.setItem(prefix + key, value);
      },
      remove: async (key) => {
        storage.removeItem(prefix + key);
      },
      keys: async () => {
        const keys: string[] = [];
        for (let index = 0; index < storage.length; index += 1) {
          const key = storage.key(index);
          if (key?.startsWith(prefix)) keys.push(key.slice(prefix.length));
        }
        return keys;
      },
    };
  } catch {
    return null;
  }
}
