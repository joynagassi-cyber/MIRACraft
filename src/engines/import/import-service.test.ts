import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { EngineDescriptor, GatewayRequest, GatewayResponse } from '../contract.ts';
import { createDemoDocument, type GraphicDocument } from '../../workspace/model.ts';
import { openProjectContainer } from '../project-file.ts';
import { ImportRegistry, memoryStore } from './import-registry.ts';
import { FIGCRAFT_CRAFT_LIBS_REV, engineIdentity, runGraphicImport } from './import-service.ts';

const descriptor: EngineDescriptor = {
  engine: 'figcraft',
  engineVersion: '0.19.0',
  commit: '113ad665e38b',
  contractVersion: '1.0.0',
  documentTypes: ['figcraft'],
  formats: { import: ['figcraft'], export: ['figcraft', 'svg', 'png', 'pdf'] },
  capabilities: [{ id: 'document.create', version: 1, risk: 'low', undoable: true }],
  limits: { maxDocumentBytes: 1_000_000, maxPreviewEdge: 4096, maxCommandsPerBatch: 64 },
};

const document: GraphicDocument = {
  id: 'doc_ui', title: 'Projet UI', revision: 2, updatedAt: '2026-12-08T00:00:00.000Z',
  pages: [
    {
      id: 'page_1', name: 'Affiche', mode: 'graphic', width: 595, height: 842, unit: 'px', dpi: 300,
      background: '#F5F5F5',
      objects: [
        { id: 'o_rect', name: 'Bloc', kind: 'rect', x: 10, y: 20, width: 100, height: 50, fill: '#3366FF', stroke: '#111827', strokeWidth: 3, visible: true, locked: false },
        { id: 'o_text', name: 'Titre', kind: 'text', x: 10, y: 90, width: 200, height: 40, fill: '#111827', stroke: '', strokeWidth: 0, text: 'MIRACraft', fontSize: 32, visible: true, locked: false },
      ],
    },
    {
      id: 'page_2', name: 'Détail', mode: 'graphic', width: 300, height: 300, unit: 'px', dpi: 96,
      background: '#FFFFFF', objects: [],
    },
  ],
  brand: { brief: '', directions: [], palette: [], typography: [], releaseId: 'r', releaseLabel: 'Aurora' },
};

function ok(request: GatewayRequest, result: Record<string, unknown>): GatewayResponse {
  return {
    contractVersion: '1.0.0', requestId: request.requestId, engine: 'figcraft',
    operation: request.operation, warnings: [], status: 'ok', result,
  };
}

class FakeEngine {
  readonly calls: GatewayRequest['operation'][] = [];
  describeError: Error | null = null;

  async describe(): Promise<EngineDescriptor> {
    if (this.describeError) throw this.describeError;
    return descriptor;
  }

  async request(body: GatewayRequest): Promise<GatewayResponse> {
    this.calls.push(body.operation);
    switch (body.operation) {
      case 'create_document':
        return ok(body, { documentRef: { rootFrameId: 'root' } });
      case 'execute_command':
        return ok(body, { changedNodeIds: ['node_1'], documentRevision: 1 });
      case 'export_asset':
        return ok(body, { blob: { data: btoa('figcraft-binaire') }, documentRevision: 1 });
      case 'render_preview':
        return ok(body, { blob: { data: btoa('png') }, width: 64, height: 90 });
      default:
        return ok(body, {});
    }
  }
}

test('l’identité moteur reprend le descripteur et épingle craft-libs', () => {
  assert.deepEqual(engineIdentity(descriptor), {
    version: '0.19.0',
    commit: '113ad665e38b',
    craftLibsRev: FIGCRAFT_CRAFT_LIBS_REV,
  });
  assert.equal(FIGCRAFT_CRAFT_LIBS_REV, 'd45308b704a4c60e3538c38294b911ba6fa514f0');
});

test('l’import complet produit un conteneur ouvrable avec l’identité du moteur', async () => {
  const engine = new FakeEngine();
  const result = await runGraphicImport({
    document,
    client: engine,
    registry: new ImportRegistry(memoryStore()),
    now: '2026-12-08T00:00:00Z',
  });

  assert.equal(result.status, 'imported');
  if (result.status !== 'imported') return;

  assert.equal(result.plan.stats.pages, 2);
  assert.equal(result.plan.stats.converted, 2);
  assert.ok(result.losses.some((loss) => loss.code === 'DPI_NOT_REPRESENTED'));

  const reopened = openProjectContainer(result.project.bytes);
  assert.equal(reopened.ok, true);
  if (!reopened.ok) return;

  assert.deepEqual(reopened.project.manifest.engines, [{
    id: 'figcraft',
    version: '0.19.0',
    commit: '113ad665e38b',
    craftLibsRev: FIGCRAFT_CRAFT_LIBS_REV,
  }]);
  assert.equal(reopened.project.manifest.previews.length, 1);
  assert.equal(reopened.project.files.get('composition/main.figcraft')?.byteLength, 'figcraft-binaire'.length);
});

test('réimporter la même source est ignoré et ne rappelle pas create_document', async () => {
  const engine = new FakeEngine();
  const registry = new ImportRegistry(memoryStore());

  const first = await runGraphicImport({ document, client: engine, registry, now: '2026-12-08T00:00:00Z' });
  const second = await runGraphicImport({ document, client: engine, registry });

  assert.equal(first.status, 'imported');
  assert.equal(second.status, 'skipped');
  if (first.status !== 'imported' || second.status !== 'skipped') return;

  assert.equal(second.projectId, first.projectId);
  assert.equal(engine.calls.filter((operation) => operation === 'create_document').length, 1);
});

test('un moteur indisponible remonte l’erreur sans toucher au gateway', async () => {
  const engine = new FakeEngine();
  engine.describeError = new Error('module wasm absent');

  await assert.rejects(
    runGraphicImport({ document, client: engine, registry: new ImportRegistry(memoryStore()) }),
    /module wasm absent/,
  );
  assert.deepEqual(engine.calls, []);
});

test('le document de démonstration de l’atelier Graphic s’importe', async () => {
  const result = await runGraphicImport({ document: createDemoDocument(), client: new FakeEngine() });
  assert.equal(result.status, 'imported');
  if (result.status !== 'imported') return;
  assert.equal(result.plan.stats.pages, 2);
  assert.equal(result.plan.stats.objects, 6);
  assert.equal(result.plan.stats.converted, 6);
  assert.ok(result.losses.some((loss) => loss.code === 'BRAND_METADATA_NOT_IMPORTED'));
});

test('un asset adressé par contenu traverse le service jusqu’au moteur', async () => {
  const engine = new FakeEngine();
  const withImage: GraphicDocument = {
    ...document,
    pages: [{
      ...document.pages[0],
      objects: [{
        id: 'o_img', name: 'Photo', kind: 'image', x: 0, y: 0, width: 32, height: 32,
        fill: '', stroke: '', strokeWidth: 0, visible: true, locked: false,
        asset: { sha256: 'a'.repeat(64), mimeType: 'image/png', bytes: 8 },
      }],
    }],
  };
  const result = await runGraphicImport({
    document: withImage,
    client: engine,
    now: '2026-12-10T00:00:00Z',
    resolveImageData: () => 'data:image/png;base64,iVBORw0KGgo=',
  });

  assert.equal(result.status, 'imported');
  if (result.status !== 'imported') return;
  assert.equal(result.losses.some((loss) => loss.code === 'IMAGE_DATA_MISSING'), false);
  assert.ok(result.plan.commands.some((command) => command.commandId === 'image.place'));
});

test('l’import ne mute jamais le document source', async () => {
  const before = structuredClone(document);
  await runGraphicImport({ document, client: new FakeEngine() });
  assert.deepEqual(document, before);
});
