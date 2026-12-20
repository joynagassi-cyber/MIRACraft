import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createDemoDocument } from '../workspace/model.ts';
import { MAX_PAGE_OBJECTS, brandSystemIdForProject, isGraphicDocumentV1, parseGraphicDocument } from './graphic-document.ts';

test('le document de démonstration respecte GraphicDocumentV1', () => {
  const document = createDemoDocument();
  assert.equal(isGraphicDocumentV1(document), true);
});

test('un document antérieur reçoit des brandRef épinglées sans perdre ses pages', () => {
  const document = createDemoDocument();
  const legacy = structuredClone(document) as Record<string, unknown>;
  delete legacy.schema;
  for (const page of legacy.pages as Array<Record<string, unknown>>) delete page.brandRef;
  const parsed = parseGraphicDocument(legacy, 'projet-historique');
  assert.ok(parsed);
  assert.equal(parsed.schema, 'miracraft.graphic/1');
  assert.equal(parsed.pages.length, 2);
  assert.equal(parsed.pages[0].brandRef?.brandSystemId, brandSystemIdForProject('projet-historique'));
  assert.equal(parsed.pages[0].brandRef?.mode, 'pinned');
  assert.equal(parsed.pages[0].brandRef?.brandReleaseId, parsed.pages[0].releaseId);
});

test('un document hors contrat est refusé', () => {
  assert.equal(parseGraphicDocument({ id: 'x', pages: [] }, 'p'), null);
  assert.equal(isGraphicDocumentV1({ schema: 'miracraft.graphic/1' }), false);
});

test('un réglage hors bornes rend le document illisible, un réglage valide le laisse passer', () => {
  const document = createDemoDocument()
  const page = document.pages.find((candidate) => candidate.mode === 'graphic')!
  const withAdjust = (adjust: unknown) => ({
    ...document,
    pages: [{ ...page, objects: [{ ...page.objects[0], adjust }] }],
  })
  assert.ok(parseGraphicDocument(withAdjust([{ kind: 'contrast', amount: 0.5 }]), 'reglages'))
  assert.equal(parseGraphicDocument(withAdjust([{ kind: 'exposure', stops: 42 }]), 'reglages'), null)
})

test('un ancrage hors bornes rend le document illisible, un ancrage valide le laisse passer', () => {
  const document = createDemoDocument()
  const page = document.pages.find((candidate) => candidate.mode === 'graphic')!
  const withAnchor = (anchor: unknown) => ({
    ...document,
    pages: [{ ...page, objects: [{ ...page.objects[0], anchor }] }],
  })
  const valid = parseGraphicDocument(withAnchor({ horizontal: 'end', vertical: 'start', right: 0.08, top: 0.05, scale: 'page' }), 'ancrage')
  assert.ok(valid)
  assert.deepEqual(valid?.pages[0].objects[0].anchor, { horizontal: 'end', vertical: 'start', right: 0.08, top: 0.05, scale: 'page' })
  assert.equal(parseGraphicDocument(withAnchor({ left: 1.5 }), 'ancrage'), null)
  assert.equal(parseGraphicDocument(withAnchor({ horizontal: 'middle' }), 'ancrage'), null)
  assert.equal(parseGraphicDocument(withAnchor({ scale: 'stretch' }), 'ancrage'), null)
})

test('un fond perdu hors bornes rend le document illisible, un réglage d’impression valide le laisse passer', () => {
  const document = createDemoDocument()
  const page = document.pages.find((candidate) => candidate.mode === 'graphic')!
  const withPrint = (print: unknown) => ({ ...document, pages: [{ ...page, print }] })
  const valid = parseGraphicDocument(withPrint({ bleed: 12, margin: 40, marks: true }), 'impression')
  assert.ok(valid)
  assert.deepEqual(valid?.pages[0].print, { bleed: 12, margin: 40, marks: true })
  assert.equal(parseGraphicDocument(withPrint({ bleed: 500, margin: 0, marks: true }), 'impression'), null)
  assert.equal(parseGraphicDocument(withPrint({ bleed: 0, margin: -1, marks: false }), 'impression'), null)
  assert.equal(parseGraphicDocument(withPrint({ bleed: 0, margin: 0, marks: 'oui' }), 'impression'), null)
})

test('le plafond d’objets par page est celui du format : 2000 relus, 2001 refusés', () => {
  const document = createDemoDocument()
  const page = document.pages.find((candidate) => candidate.mode === 'graphic')!
  const template = page.objects[0]
  const withObjects = (count: number) => ({
    ...document,
    id: 'plafond',
    pages: [{ ...page, objects: Array.from({ length: count }, (_, index) => ({ ...template, id: `bulk-${index}` })) }],
  })
  assert.ok(parseGraphicDocument(withObjects(MAX_PAGE_OBJECTS), 'plafond'))
  assert.equal(parseGraphicDocument(withObjects(MAX_PAGE_OBJECTS + 1), 'plafond'), null)
})
