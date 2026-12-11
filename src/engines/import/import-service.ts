/**
 * Orchestration de l'import Graphic → `.miracraft` côté application.
 *
 * Le module ne connaît ni le worker ni le DOM : il prend un client minimal, lit
 * l'identité du moteur puis délègue à `importGraphicProject`. Il est donc
 * testable avec un faux gateway, sans WebAssembly.
 */
import type { EngineDescriptor, GatewayRequest, GatewayResponse } from '../contract.ts';
import type { GraphicDocument } from '../../workspace/model';
import type { ImportRegistry } from './import-registry.ts';
import { importGraphicProject, type ImportProjectResult } from './import-project.ts';
import type { ImageResolver } from './graphic-import.ts';
import type { EngineIdentity } from './miracraft-export.ts';

/** Révision craft-libs épinglée par les crates FigCraft (`Cargo.toml`). */
export const FIGCRAFT_CRAFT_LIBS_REV = 'd45308b704a4c60e3538c38294b911ba6fa514f0';

export interface ImportEngineClient {
  describe(): Promise<EngineDescriptor>;
  request(body: GatewayRequest): Promise<GatewayResponse>;
}

export function engineIdentity(descriptor: EngineDescriptor): EngineIdentity {
  return {
    version: descriptor.engineVersion,
    commit: descriptor.commit,
    craftLibsRev: FIGCRAFT_CRAFT_LIBS_REV,
  };
}

export type RunGraphicImportOptions = {
  document: GraphicDocument;
  client: ImportEngineClient;
  registry?: ImportRegistry;
  documentId?: string;
  now?: string;
  preview?: boolean;
  resolveImageData?: ImageResolver;
};

export async function runGraphicImport(options: RunGraphicImportOptions): Promise<ImportProjectResult> {
  const descriptor = await options.client.describe();
  return importGraphicProject(options.document, (request) => options.client.request(request), {
    registry: options.registry,
    engine: engineIdentity(descriptor),
    documentId: options.documentId,
    now: options.now,
    preview: options.preview,
    resolveImageData: options.resolveImageData,
  });
}
