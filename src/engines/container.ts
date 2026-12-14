import { zipSync, unzipSync } from 'fflate';
import { sha256Hex } from '../socle/hash.ts';

export { sha256Hex };
import {
  PROJECT_SCHEMA_VERSION,
  ProjectManifestSchema,
  validateProjectManifest,
  type ProjectManifest,
} from './project.ts';

/**
 * Conteneur .miracraft : archive ZIP décrite par docs/miracraft/integration/project-format.md.
 * Module pur (octets en entrée, octets en sortie) : le stockage et l'écriture atomique
 * appartiennent à la couche appelante.
 */

export const MANIFEST_ENTRY = 'manifest.json';

export const CONTAINER_LIMITS = {
  maxProjectBytes: 512 * 1024 * 1024,
  maxEntryBytes: 256 * 1024 * 1024,
  maxEntries: 10_000,
} as const;

/** Horodatage figé : deux sauvegardes identiques doivent produire les mêmes octets (PF-001). */
const FIXED_MTIME = new Date(Date.UTC(1980, 0, 1));

const ENTRY_NAME = /^[a-z0-9._-]+(\/[a-z0-9._-]+)*\/?$/;

export type ContainerFiles = Map<string, Uint8Array>;

export class ContainerError extends Error {
  readonly errors: string[];

  constructor(errors: string[]) {
    super(errors.join(' ; '));
    this.name = 'ContainerError';
    this.errors = errors;
  }
}

export type PackResult = { bytes: Uint8Array; entries: string[]; warnings: string[] };

export type UnpackResult =
  | { ok: true; manifest: ProjectManifest; files: ContainerFiles; entries: string[]; warnings: string[]; readOnly: boolean }
  | { ok: false; errors: string[] };

export type ManifestRead =
  | { ok: true; manifest: ProjectManifest; schemaVersion: number }
  | { ok: false; errors: string[] };

export type UnpackOptions = {
  maxProjectBytes?: number;
  maxEntryBytes?: number;
  maxEntries?: number;
};

/** Nom d'entrée sûr : relatif, ASCII minuscule, sans `..` ni séparateur inverse (PF-003, PF-010). */
export function isSafeEntryName(name: string): boolean {
  if (!name || name.startsWith('/') || name.includes('\\') || name.includes('..')) return false;
  if (name === MANIFEST_ENTRY) return true;
  return ENTRY_NAME.test(name);
}

/**
 * Sauvegarde un projet : manifeste en `deflate`, documents natifs en `store`,
 * entrées triées et horodatage figé pour un résultat reproductible.
 */
export function packProject(manifestInput: unknown, files: ContainerFiles): PackResult {
  const validation = validateProjectManifest(manifestInput);
  if (!validation.ok) {
    throw new ContainerError(validation.errors);
  }
  const manifest = validation.manifest;

  const errors: string[] = [];
  const warnings: string[] = [];
  const referenced = new Set<string>();

  const binaryRecords = [
    ...manifest.documents.map((doc) => ({ path: doc.path, sha256: doc.sha256, bytes: doc.bytes, what: `document ${doc.id}` })),
    ...manifest.assets.map((asset) => ({ path: asset.path, sha256: asset.sha256, bytes: asset.bytes, what: `asset ${asset.id}` })),
    ...manifest.previews.map((preview) => ({ path: preview.path, sha256: preview.sha256, bytes: 0, what: `aperçu ${preview.id}` })),
  ];

  for (const record of binaryRecords) {
    referenced.add(record.path);
    if (!isSafeEntryName(record.path)) {
      errors.push(`${record.what} : chemin d'entrée invalide ${record.path}`);
      continue;
    }
    const data = files.get(record.path);
    if (!data) {
      errors.push(`${record.what} : octets absents pour ${record.path}`);
      continue;
    }
    if (data.byteLength > CONTAINER_LIMITS.maxEntryBytes) {
      errors.push(`${record.what} : ${data.byteLength} octets au-delà de la limite`);
      continue;
    }
    if (record.bytes > 0 && data.byteLength !== record.bytes) {
      errors.push(`${record.what} : taille ${data.byteLength} différente du manifeste (${record.bytes})`);
      continue;
    }
    const actual = sha256Hex(data);
    if (actual !== record.sha256) {
      errors.push(`${record.what} : empreinte ${actual.slice(0, 12)}… différente du manifeste (${record.sha256.slice(0, 12)}…)`);
    }
  }

  for (const path of files.keys()) {
    if (!referenced.has(path)) warnings.push(`fichier non référencé ignoré : ${path}`);
  }

  if (errors.length > 0) {
    throw new ContainerError(errors);
  }

  const manifestBytes = new TextEncoder().encode(`${JSON.stringify(manifest, null, 2)}\n`);
  const entries: Record<string, [Uint8Array, { level: 0 | 6; mtime: Date }]> = {
    [MANIFEST_ENTRY]: [manifestBytes, { level: 6, mtime: FIXED_MTIME }],
  };
  for (const path of [...referenced].sort()) {
    const data = files.get(path);
    if (data) entries[path] = [data, { level: 0, mtime: FIXED_MTIME }];
  }

  const bytes = zipSync(entries, { level: 6 });
  return { bytes, entries: Object.keys(entries), warnings };
}

/**
 * Ouvre un conteneur : tailles et noms contrôlés avant décompression, manifeste validé
 * avant toute ouverture de moteur, empreintes vérifiées (PF-003, PF-004, PF-005).
 */
export function unpackProject(input: Uint8Array, options: UnpackOptions = {}): UnpackResult {
  const maxProjectBytes = options.maxProjectBytes ?? CONTAINER_LIMITS.maxProjectBytes;
  const maxEntryBytes = options.maxEntryBytes ?? CONTAINER_LIMITS.maxEntryBytes;
  const maxEntries = options.maxEntries ?? CONTAINER_LIMITS.maxEntries;

  if (input.byteLength > maxProjectBytes) {
    return { ok: false, errors: [`conteneur de ${input.byteLength} octets au-delà de la limite ${maxProjectBytes}`] };
  }

  const errors: string[] = [];
  const names: string[] = [];
  let archive: Record<string, Uint8Array>;
  try {
    archive = unzipSync(input, {
      filter: (file) => {
        if (!isSafeEntryName(file.name)) {
          errors.push(`entrée refusée : ${file.name}`);
          return false;
        }
        if (names.length >= maxEntries) {
          errors.push(`plus de ${maxEntries} entrées`);
          return false;
        }
        if (file.originalSize > maxEntryBytes) {
          errors.push(`entrée ${file.name} : ${file.originalSize} octets au-delà de la limite`);
          return false;
        }
        names.push(file.name);
        return true;
      },
    });
  } catch (error) {
    return { ok: false, errors: [`archive ZIP illisible : ${(error as Error).message}`] };
  }
  if (errors.length > 0) return { ok: false, errors };

  const manifestBytes = archive[MANIFEST_ENTRY];
  if (!manifestBytes) return { ok: false, errors: ['manifest.json absent du conteneur'] };

  let raw: unknown;
  try {
    raw = JSON.parse(new TextDecoder().decode(manifestBytes));
  } catch (error) {
    return { ok: false, errors: [`manifest.json illisible : ${(error as Error).message}`] };
  }

  const parsed = ProjectManifestSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.issues.map((issue) => `${issue.path.join('.') || '<racine>'}: ${issue.message}`) };
  }
  // Majeure inconnue : lecture au mieux, écriture refusée (PF-008).
  const readOnly = parsed.data.schemaVersion !== PROJECT_SCHEMA_VERSION;
  const validation = validateProjectManifest(raw);
  if (!validation.ok) {
    const blocking = readOnly
      ? validation.errors.filter((error) => !error.startsWith('schemaVersion'))
      : validation.errors;
    if (blocking.length > 0) return { ok: false, errors: blocking };
  }
  const manifest = parsed.data;
  const warnings = validation.ok ? [...validation.warnings] : [];

  const files: ContainerFiles = new Map();
  const records = [
    ...manifest.documents.map((doc) => ({ path: doc.path, sha256: doc.sha256, bytes: doc.bytes, what: `document ${doc.id}` })),
    ...manifest.assets.map((asset) => ({ path: asset.path, sha256: asset.sha256, bytes: asset.bytes, what: `asset ${asset.id}` })),
    ...manifest.previews.map((preview) => ({ path: preview.path, sha256: preview.sha256, bytes: 0, what: `aperçu ${preview.id}` })),
  ];
  for (const record of records) {
    const data = archive[record.path];
    if (!data) {
      errors.push(`${record.what} : entrée ${record.path} absente`);
      continue;
    }
    if (record.bytes > 0 && data.byteLength !== record.bytes) {
      errors.push(`${record.what} : taille ${data.byteLength} différente du manifeste (${record.bytes})`);
      continue;
    }
    const actual = sha256Hex(data);
    if (actual !== record.sha256) {
      errors.push(`${record.what} : empreinte ${actual.slice(0, 12)}… différente du manifeste`);
      continue;
    }
    files.set(record.path, data);
  }
  if (errors.length > 0) return { ok: false, errors };

  const referenced = new Set(records.map((record) => record.path));
  for (const name of names) {
    if (name === MANIFEST_ENTRY || referenced.has(name) || name.endsWith('/')) continue;
    warnings.push(`entrée non référencée par le manifeste : ${name}`);
  }

  return { ok: true, manifest, files, entries: names, warnings, readOnly };
}

/**
 * Lit le manifeste seul : lister des projets ne doit pas échouer parce qu'un aperçu
 * est corrompu, et ne doit pas gonfler les documents natifs en mémoire.
 */
export function readManifest(input: Uint8Array): ManifestRead {
  let archive: Record<string, Uint8Array>;
  try {
    archive = unzipSync(input, { filter: (file) => file.name === MANIFEST_ENTRY });
  } catch (error) {
    return { ok: false, errors: [`archive ZIP illisible : ${(error as Error).message}`] };
  }
  const bytes = archive[MANIFEST_ENTRY];
  if (!bytes) return { ok: false, errors: ['manifest.json absent du conteneur'] };
  let raw: unknown;
  try {
    raw = JSON.parse(new TextDecoder().decode(bytes));
  } catch (error) {
    return { ok: false, errors: [`manifest.json illisible : ${(error as Error).message}`] };
  }
  const parsed = ProjectManifestSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.map((issue) => `${issue.path.join('.') || '<racine>'}: ${issue.message}`),
    };
  }
  return { ok: true, manifest: parsed.data, schemaVersion: parsed.data.schemaVersion };
}

