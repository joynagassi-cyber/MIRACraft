/**
 * Import complet ADR-036 : GraphicDocument → document FigCraft → conteneur
 * `.miracraft`, avec registre d'idempotence et rapport de pertes.
 */
import type { GatewayRequest, GatewayResponse } from '../contract.ts';
import type { GraphicDocument } from '../../workspace/model';
import { executeGraphicImport, planGraphicImport, type GraphicImportPlan, type ImageResolver, type ImportLoss } from './graphic-import.ts';
import { ImportRegistry } from './import-registry.ts';
import { buildImportedProject, type EngineIdentity, type ImportedProject } from './miracraft-export.ts';

export type GatewayCall = (request: GatewayRequest) => Promise<GatewayResponse>;

export type ImportProjectOptions = {
  documentId?: string;
  registry?: ImportRegistry;
  engine: EngineIdentity;
  now?: string;
  preview?: boolean;
  resolveImageData?: ImageResolver;
};

export type ImportProjectResult =
  | { status: 'skipped'; projectId: string; key: string }
  | {
      status: 'imported';
      projectId: string;
      key: string;
      project: ImportedProject;
      plan: GraphicImportPlan;
      losses: ImportLoss[];
      failures: Array<{ commandId: string; message: string }>;
      revision: number;
      preview?: { bytes: Uint8Array; width: number; height: number };
    };

function base64ToBytes(data: string): Uint8Array {
  return Uint8Array.from(atob(data), (char) => char.charCodeAt(0));
}

export async function importGraphicProject(
  graphic: GraphicDocument,
  call: GatewayCall,
  options: ImportProjectOptions,
): Promise<ImportProjectResult> {
  const plan = planGraphicImport(graphic, { resolveImageData: options.resolveImageData });
  const key = plan.source.key;
  const documentId = options.documentId ?? `doc_import_${plan.source.documentId}`;

  const known = await options.registry?.projectFor(key);
  if (known) return { status: 'skipped', projectId: known, key };

  let sequence = 0;
  const request = (operation: GatewayRequest['operation'], payload: unknown, extra: Record<string, unknown> = {}): GatewayRequest =>
    ({ contractVersion: '1.0.0', requestId: `imp_${String(++sequence).padStart(4, '0')}`, engine: 'figcraft', operation, payload, ...extra }) as GatewayRequest;

  const created = await call(request('create_document', plan.createDocument, { documentId }));
  if (created.status !== 'ok') throw new Error(`create_document : ${created.error.message}`);
  const rootFrameId = (created.result as { documentRef?: { rootFrameId?: string } }).documentRef?.rootFrameId ?? '';

  const report = await executeGraphicImport(
    plan,
    async (commandId, params) => {
      const response = await call(request('execute_command', { commandId, params }, { documentId }));
      if (response.status !== 'ok') throw new Error(`${commandId} : ${response.error.message}`);
      return { changedNodeIds: (response.result as { changedNodeIds?: string[] }).changedNodeIds };
    },
    { root: rootFrameId },
  );

  const exported = await call(request('export_asset', { format: 'figcraft' }, { documentId }));
  if (exported.status !== 'ok') throw new Error(`export_asset : ${exported.error.message}`);
  const result = exported.result as { blob: { data: string }; documentRevision: number };

  let preview: { bytes: Uint8Array; width: number; height: number } | undefined;
  if (options.preview !== false) {
    const rendered = await call(request('render_preview', { maxWidth: 512, maxHeight: 512, format: 'png', background: '#FFFFFF' }, { documentId }));
    if (rendered.status === 'ok') {
      const payload = rendered.result as { blob: { data: string }; width: number; height: number };
      preview = { bytes: base64ToBytes(payload.blob.data), width: payload.width, height: payload.height };
    }
  }

  const project = await buildImportedProject({
    title: graphic.title,
    canvas: {
      width: plan.createDocument.width,
      height: plan.createDocument.height,
      unit: plan.createDocument.unit === 'mm' ? 'mm' : 'px',
      colorProfile: 'srgb',
    },
    documentBytes: base64ToBytes(result.blob.data),
    engine: options.engine,
    sourceKey: key,
    now: options.now,
    preview,
  });

  await options.registry?.remember(key, project.manifest.projectId);

  return {
    status: 'imported',
    projectId: project.manifest.projectId,
    key,
    project,
    plan,
    losses: plan.losses,
    failures: report.failures,
    revision: result.documentRevision,
    preview,
  };
}
