import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CanvasObject, GraphicDocument } from '../../workspace/model';
import { executeGraphicImport, importKey, planGraphicImport, resolveImportParams } from './graphic-import.ts';

const object = (overrides: Partial<CanvasObject>): CanvasObject => ({
  id: 'obj', name: 'Objet', kind: 'rect', x: 10, y: 20, width: 100, height: 50,
  fill: '#3366FF', stroke: '', strokeWidth: 0, visible: true, locked: false, ...overrides,
});

const document: GraphicDocument = {
  id: 'doc_ref', title: 'Référence', revision: 3, updatedAt: '2026-12-05T00:00:00.000Z',
  pages: [
    {
      id: 'page_1', name: 'Affiche', mode: 'graphic', width: 595, height: 842, unit: 'px', dpi: 300,
      background: '#F5F5F5',
      objects: [
        object({ id: 'o_rect', name: 'Bloc', kind: 'rect', stroke: '#000000', strokeWidth: 2 }),
        object({ id: 'o_ellipse', name: 'Pastille', kind: 'ellipse', locked: true }),
        object({ id: 'o_text', name: 'Titre', kind: 'text', text: 'MIRACraft', fontSize: 48 }),
        object({ id: 'o_hidden', name: 'Masqué', kind: 'rect', visible: false }),
        object({ id: 'o_path', name: 'Tracé', kind: 'path' }),
        object({ id: 'o_img', name: 'Photo', kind: 'image', imageData: 'data:image/png;base64,iVBORw0KGgo=' }),
        object({ id: 'o_img_broken', name: 'Photo vide', kind: 'image' }),
      ],
    },
    {
      id: 'page_2', name: 'Détail', mode: 'graphic', width: 300, height: 300, unit: 'px', dpi: 96,
      background: '#FFFFFF', objects: [object({ id: 'o_text_2', name: 'Note', kind: 'text', text: 'Annexe' })],
    },
  ],
  brand: {
    brief: 'brief', directions: [], palette: [], typography: [],
    releaseId: 'rel_1', releaseLabel: 'Aurora',
  },
};

test('le plan couvre les objets convertibles et rapporte chaque perte', () => {
  const plan = planGraphicImport(document);
  assert.equal(plan.source.key, 'doc_ref@3');
  assert.equal(importKey(document), plan.source.key);
  assert.deepEqual(plan.stats, { pages: 2, objects: 8, converted: 6, skipped: 2 });

  const codes = plan.losses.map((loss) => loss.code).sort();
  assert.deepEqual(codes, [
    'BRAND_METADATA_NOT_IMPORTED',
    'DPI_NOT_REPRESENTED',
    'IMAGE_DATA_MISSING',
    'PAGE_BACKGROUND_NOT_REPRESENTED',
    'PATH_GEOMETRY_MISSING',
    'TEXT_FONT_SIZE_DEFAULTED',
  ]);

  const ids = plan.commands.map((command) => command.commandId);
  assert.equal(ids.filter((id) => id === 'shape.rectangle').length, 2);
  assert.equal(ids.filter((id) => id === 'shape.ellipse').length, 1);
  assert.equal(ids.filter((id) => id === 'text.create').length, 2);
  assert.equal(ids.filter((id) => id === 'image.place').length, 1);
  assert.ok(ids.includes('page.add') && ids.includes('frame.create'));

  const secondPage = plan.commands.find((command) => command.commandId === 'page.add');
  assert.equal(secondPage?.capture, 'page_1');
  const frame = plan.commands.find((command) => command.commandId === 'frame.create');
  assert.equal(frame?.params.parent, '${page_1}');
  const annexe = plan.commands.find((command) => command.commandId === 'text.create' && command.params.text === 'Annexe');
  assert.equal(annexe?.params.parent, '${frame_1}');
});

test('verrouillage et visibilité deviennent des node.set explicites', () => {
  const plan = planGraphicImport(document);
  const locked = plan.commands.find((command) => command.commandId === 'node.set' && command.params.props && (command.params.props as Record<string, unknown>).locked === true);
  assert.ok(locked);
  const hidden = plan.commands.find((command) => command.commandId === 'node.set' && command.params.props && (command.params.props as Record<string, unknown>).visible === false);
  assert.ok(hidden);
});

test('les références sont résolues et une référence inconnue lève', () => {
  assert.deepEqual(
    resolveImportParams({ parent: '${root}', ids: ['${last}'], x: 1 }, { root: 'n2', last: 'n7' }),
    { parent: 'n2', ids: ['n7'], x: 1 },
  );
  assert.throws(() => resolveImportParams({ parent: '${absent}' }, {}), /référence de nœud inconnue/);
});

test("l'exécuteur capture les ids créés et transforme un échec en rapport", async () => {
  const plan = planGraphicImport(document);
  const seen: string[] = [];
  let counter = 0;
  let pageNode = '';
  const report = await executeGraphicImport(
    plan,
    async (commandId, params) => {
      const created = `n${++counter}`;
      if (commandId === 'page.add') pageNode = created;
      seen.push(`${commandId}:${String(params.parent ?? '')}`);
      const isStroke = commandId === 'node.set' && (params.props as { strokeWeight?: number } | undefined)?.strokeWeight !== undefined;
      if (isStroke) throw new Error('contour refusé');
      return { changedNodeIds: [created] };
    },
    { root: 'n2' },
  );
  assert.equal(report.failures.length, 1);
  assert.equal(report.failures[0].commandId, 'node.set');
  assert.match(report.failures[0].message, /contour refusé/);
  assert.ok(seen.includes('shape.rectangle:n2'));
  assert.ok(pageNode, 'page.add doit capturer un nœud');
  assert.ok(seen.includes(`frame.create:${pageNode}`), 'le cadre de la page 2 doit être créé sous la page capturée');
  assert.equal(report.variables.root, 'n2');
});

test('un asset adressé par contenu est résolu via le résolveur d’image', () => {
  const assetDocument: GraphicDocument = {
    ...document,
    pages: [{
      ...document.pages[0],
      objects: [object({
        id: 'o_asset', name: 'Asset', kind: 'image',
        asset: { sha256: 'a'.repeat(64), mimeType: 'image/png', bytes: 8 },
      })],
    }],
  };
  const dataUrl = 'data:image/png;base64,iVBORw0KGgo=';

  const withoutResolver = planGraphicImport(assetDocument);
  assert.equal(withoutResolver.commands.some((command) => command.commandId === 'image.place'), false);
  assert.ok(withoutResolver.losses.some((loss) => loss.code === 'IMAGE_DATA_MISSING'));

  const withResolver = planGraphicImport(assetDocument, {
    resolveImageData: (target) => (target.asset ? dataUrl : null),
  });
  const place = withResolver.commands.find((command) => command.commandId === 'image.place');
  assert.ok(place);
  assert.equal(place.params.data, 'iVBORw0KGgo=');
  assert.equal(withResolver.losses.some((loss) => loss.code === 'IMAGE_DATA_MISSING'), false);
});

test('un document sans page est refusé', () => {
  assert.throws(() => planGraphicImport({ ...document, pages: [] }), /sans page/);
});
