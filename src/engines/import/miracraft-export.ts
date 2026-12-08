/**
 * Assemblage d'un conteneur `.miracraft` à partir d'un document natif exporté
 * par le gateway (ADR-036 : l'import produit un projet ouvrable, pas seulement
 * un document en mémoire).
 */
import { packProject, type ContainerFiles } from '../container.ts';
import type { ProjectManifest } from '../project.ts';
import { projectDownloadName } from '../project-file.ts';

export type EngineIdentity = { version: string; commit: string; craftLibsRev: string };

export type ImportedProjectInput = {
  title: string;
  canvas: { width: number; height: number; unit: 'px' | 'mm'; colorProfile: string };
  documentBytes: Uint8Array;
  engine: EngineIdentity;
  /** Clé d'idempotence de la source : détermine le projectId. */
  sourceKey: string;
  now?: string;
  preview?: { bytes: Uint8Array; width: number; height: number };
};

export type ImportedProject = { fileName: string; bytes: Uint8Array; manifest: ProjectManifest };

const COMPOSITION_PATH = 'composition/main.figcraft';
const PREVIEW_PATH = 'previews/composition-001.png';

export function sha256Hex(bytes: Uint8Array): Promise<string> {
  return crypto.subtle.digest('SHA-256', bytes as unknown as ArrayBuffer).then((digest) =>
    [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join(''),
  );
}

/** Identifiant stable : réimporter la même source produit le même projet. */
export function projectIdFor(sourceKey: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < sourceKey.length; index += 1) {
    hash ^= sourceKey.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return `prj_import-${hash.toString(16).padStart(8, "0")}`;
}

export async function buildImportedProject(input: ImportedProjectInput): Promise<ImportedProject> {
  const now = input.now ?? new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
  const projectId = projectIdFor(input.sourceKey);
  const documentSha = await sha256Hex(input.documentBytes);

  const files: ContainerFiles = new Map();
  files.set(COMPOSITION_PATH, input.documentBytes);

  const manifest: ProjectManifest = {
    schemaVersion: 1,
    projectId,
    title: input.title,
    createdAt: now,
    updatedAt: now,
    canvas: input.canvas,
    engines: [{ id: 'figcraft', ...input.engine }],
    documents: [
      {
        id: 'doc_composition',
        engine: 'figcraft',
        role: 'composition',
        path: COMPOSITION_PATH,
        schemaVersion: '1',
        sha256: documentSha,
        bytes: input.documentBytes.byteLength,
      },
    ],
    links: [],
    assets: [],
    previews: [],
  };

  if (input.preview) {
    const previewSha = await sha256Hex(input.preview.bytes);
    files.set(PREVIEW_PATH, input.preview.bytes);
    manifest.previews.push({
      id: 'prv_composition',
      path: PREVIEW_PATH,
      sha256: previewSha,
      width: input.preview.width,
      height: input.preview.height,
      format: 'png',
    });
  }

  const packed = packProject(manifest, files);
  return { fileName: projectDownloadName(manifest), bytes: packed.bytes, manifest };
}
