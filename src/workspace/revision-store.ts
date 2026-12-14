/**
 * Journal local de snapshots et sauvegarde CAS côté navigateur (préfigure ADR-033).
 *
 * Chaque commit écrit un snapshot adressé par le SHA-256 canonique du document,
 * puis ajoute une entrée au journal du projet. Le commit n'accepte que si
 * l'empreinte attendue correspond à l'empreinte courante : une écriture
 * concurrente produit un conflit explicite au lieu d'un écrasement silencieux.
 *
 * Ce module couvre la persistance locale de l'éditeur, pas le journal de
 * commandes du conteneur `.miracraft` ni l'undo par moteur du gateway.
 *
 * localStorage ne fournit pas de compare-and-swap atomique : la détection est
 * coopérative (relire puis comparer juste avant l'écriture). Le backend
 * Supabase, lui, porte un CAS réel ; ce module couvre le mode local.
 */
import { sha256Hex } from '../engines/container.ts';
import type { KeyValueStorage } from './asset-store';
import type { GraphicDocument } from './model';

export type JournalEntry = {
  sha256: string;
  revision: number;
  at: string;
  label: string;
  previousSha256: string | null;
  engine?: string;
  operation?: string;
  commandId?: string;
  expectedRevision?: number;
  obtainedRevision?: number;
};

export type ProjectIndex = {
  projectId: string;
  currentSha256: string;
  currentRevision: number;
  entries: JournalEntry[];
};

export type CommitInput = {
  projectId: string;
  document: GraphicDocument;
  expectedSha256: string | null;
  label: string;
  at?: string;
  meta?: Pick<JournalEntry, 'engine' | 'operation' | 'commandId' | 'expectedRevision' | 'obtainedRevision'>;
};

export type CommitResult =
  | { status: 'committed'; sha256: string; revision: number; entry: JournalEntry }
  | { status: 'unchanged'; sha256: string; revision: number }
  | { status: 'conflict'; expectedSha256: string | null; currentSha256: string | null; currentRevision: number };

export type RevisionStoreErrorCode = 'CORRUPT_INDEX' | 'CORRUPT_SNAPSHOT' | 'INTEGRITY';

export class RevisionStoreError extends Error {
  readonly code: RevisionStoreErrorCode;

  constructor(code: RevisionStoreErrorCode, message: string) {
    super(message);
    this.name = 'RevisionStoreError';
    this.code = code;
  }
}

const SNAPSHOT_PREFIX = 'snapshot/';
const INDEX_PREFIX = 'project/';
const MAX_ENTRIES = 80;
const KEEP_ENTRIES = 50;

/** JSON canonique : clés triées, `undefined` omis des objets. */
export function canonicalJson(value: unknown): string {
  if (value === null) return 'null';
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'undefined') return 'null';
  if (Array.isArray(value)) return `[${value.map((item) => canonicalJson(item)).join(',')}]`;
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).filter((key) => record[key] !== undefined).sort();
  return `{${keys.map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`).join(',')}}`;
}

export function documentHash(document: GraphicDocument): string {
  return sha256Hex(new TextEncoder().encode(canonicalJson(document)));
}

function indexKey(projectId: string): string {
  return INDEX_PREFIX + encodeURIComponent(projectId);
}

function snapshotKey(sha256: string): string {
  return SNAPSHOT_PREFIX + sha256;
}

function isIndex(value: unknown): value is ProjectIndex {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  return typeof record.projectId === 'string'
    && typeof record.currentSha256 === 'string'
    && typeof record.currentRevision === 'number'
    && Array.isArray(record.entries)
    && record.entries.every((entry) => entry && typeof entry === 'object'
      && typeof (entry as JournalEntry).sha256 === 'string'
      && typeof (entry as JournalEntry).revision === 'number'
      && typeof (entry as JournalEntry).label === 'string');
}

export class RevisionStore {
  private readonly storage: KeyValueStorage;

  constructor(storage: KeyValueStorage) {
    this.storage = storage;
  }

  private async readIndex(projectId: string): Promise<ProjectIndex | null> {
    const raw = await this.storage.get(indexKey(projectId));
    if (raw === null) return null;
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new RevisionStoreError('CORRUPT_INDEX', `index illisible pour ${projectId}`);
    }
    if (!isIndex(parsed)) throw new RevisionStoreError('CORRUPT_INDEX', `index invalide pour ${projectId}`);
    return parsed;
  }

  private async writeIndex(index: ProjectIndex): Promise<void> {
    await this.storage.set(indexKey(index.projectId), JSON.stringify(index));
  }

  async loadSnapshot(sha256: string): Promise<GraphicDocument | null> {
    const raw = await this.storage.get(snapshotKey(sha256));
    if (raw === null) return null;
    let document: GraphicDocument;
    try {
      document = JSON.parse(raw) as GraphicDocument;
    } catch {
      throw new RevisionStoreError('CORRUPT_SNAPSHOT', `snapshot illisible : ${sha256}`);
    }
    if (documentHash(document) !== sha256) {
      throw new RevisionStoreError('INTEGRITY', `empreinte invalide pour le snapshot ${sha256}`);
    }
    return document;
  }

  async currentSha(projectId: string): Promise<string | null> {
    return (await this.readIndex(projectId))?.currentSha256 ?? null;
  }

  async history(projectId: string): Promise<JournalEntry[]> {
    return (await this.readIndex(projectId))?.entries ?? [];
  }

  async load(projectId: string): Promise<GraphicDocument | null> {
    const index = await this.readIndex(projectId);
    if (!index) return null;
    const document = await this.loadSnapshot(index.currentSha256);
    if (!document) throw new RevisionStoreError('CORRUPT_SNAPSHOT', `snapshot courant absent : ${index.currentSha256}`);
    return document;
  }

  async restore(sha256: string): Promise<GraphicDocument | null> {
    return this.loadSnapshot(sha256);
  }

  /**
   * Crée l'index à partir du document courant s'il n'existe pas. Permet à
   * l'éditeur de démarrer avec un projet déjà présent dans le stockage local.
   */
  async ensure(projectId: string, document: GraphicDocument): Promise<{ sha256: string; revision: number; seeded: boolean; matches: boolean }> {
    const index = await this.readIndex(projectId);
    if (index) {
      return {
        sha256: index.currentSha256,
        revision: index.currentRevision,
        seeded: false,
        matches: documentHash(document) === index.currentSha256,
      };
    }
    const result = await this.commit({ projectId, document, expectedSha256: null, label: 'initial' });
    if (result.status === 'committed') return { sha256: result.sha256, revision: result.revision, seeded: true, matches: true };
    if (result.status === 'unchanged') return { sha256: result.sha256, revision: result.revision, seeded: true, matches: true };
    throw new RevisionStoreError('CORRUPT_INDEX', `initialisation impossible pour ${projectId}`);
  }

  async commit(input: CommitInput): Promise<CommitResult> {
    const { projectId, document, expectedSha256, label } = input;
    const sha256 = documentHash(document);
    const index = await this.readIndex(projectId);

    if (index) {
      if (sha256 === index.currentSha256) {
        return { status: 'unchanged', sha256, revision: index.currentRevision };
      }
      if (index.currentSha256 !== expectedSha256) {
        return {
          status: 'conflict',
          expectedSha256,
          currentSha256: index.currentSha256,
          currentRevision: index.currentRevision,
        };
      }
    } else if (expectedSha256 !== null) {
      return { status: 'conflict', expectedSha256, currentSha256: null, currentRevision: 0 };
    }

    await this.storage.set(snapshotKey(sha256), JSON.stringify(document));
    const entry: JournalEntry = {
      sha256,
      revision: document.revision,
      at: input.at ?? new Date().toISOString(),
      label,
      previousSha256: index?.currentSha256 ?? null,
      ...input.meta,
    };
    const entries = index ? [...index.entries, entry] : [entry];
    const nextIndex: ProjectIndex = {
      projectId,
      currentSha256: sha256,
      currentRevision: document.revision,
      entries,
    };
    await this.writeIndex(nextIndex);
    if (entries.length > MAX_ENTRIES) await this.prune(projectId, KEEP_ENTRIES);
    return { status: 'committed', sha256, revision: document.revision, entry };
  }

  /** Rétention : garde les derniers snapshots et réécrit le début de chaîne. */
  async prune(projectId: string, keep = KEEP_ENTRIES): Promise<number> {
    const index = await this.readIndex(projectId);
    if (!index || index.entries.length <= keep || keep < 1) return 0;
    const kept = index.entries.slice(-keep).map((entry, position) => position === 0 ? { ...entry, previousSha256: null } : entry);
    await this.writeIndex({ ...index, entries: kept });
    const referenced = new Set(kept.map((entry) => entry.sha256));
    const keys = await this.storage.keys();
    // Les snapshots sont adressés par contenu et partagés entre projets :
    // ne supprimer que ceux qui ne sont référencés par aucun index.
    for (const key of keys) {
      if (!key.startsWith(INDEX_PREFIX)) continue;
      const raw = await this.storage.get(key);
      if (!raw) continue;
      try {
        const other = JSON.parse(raw) as unknown;
        if (isIndex(other)) for (const entry of other.entries) referenced.add(entry.sha256);
      } catch {
        // Un index illisible est signalé par verify/load ; prune ne doit pas
        // supprimer de snapshot sur cette base.
        continue;
      }
    }
    let removed = 0;
    for (const key of keys) {
      if (!key.startsWith(SNAPSHOT_PREFIX)) continue;
      if (!referenced.has(key.slice(SNAPSHOT_PREFIX.length))) {
        await this.storage.remove(key);
        removed += 1;
      }
    }
    return removed;
  }

  async verify(projectId: string): Promise<{ ok: boolean; issues: string[] }> {
    const issues: string[] = [];
    let index: ProjectIndex | null;
    try {
      index = await this.readIndex(projectId);
    } catch (error) {
      return { ok: false, issues: [error instanceof Error ? error.message : String(error)] };
    }
    if (!index) return { ok: false, issues: ['index absent'] };

    let previous: string | null = null;
    for (const [position, entry] of index.entries.entries()) {
      if (entry.previousSha256 !== previous) issues.push(`entrée ${position} : previousSha256 incohérent`);
      if (position > 0 && entry.revision <= index.entries[position - 1].revision) {
        issues.push(`entrée ${position} : révision non croissante`);
      }
      const raw = await this.storage.get(snapshotKey(entry.sha256));
      if (raw === null) {
        issues.push(`entrée ${position} : snapshot absent`);
      } else {
        try {
          if (documentHash(JSON.parse(raw) as GraphicDocument) !== entry.sha256) {
            issues.push(`entrée ${position} : empreinte invalide`);
          }
        } catch {
          issues.push(`entrée ${position} : snapshot illisible`);
        }
      }
      previous = entry.sha256;
    }
    const last = index.entries[index.entries.length - 1];
    if (last && (index.currentSha256 !== last.sha256 || index.currentRevision !== last.revision)) {
      issues.push('index courant désynchronisé du journal');
    }
    return { ok: issues.length === 0, issues };
  }
}
