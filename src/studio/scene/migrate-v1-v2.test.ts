import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import test from 'node:test'
import { createDemoDocument, type GraphicDocument } from '../../workspace/model.ts'
import { graphicDocumentVersion, parseGraphicDocument } from '../graphic-document.ts'
import { buildScene } from './build-scene.ts'
import { layerObjectIds, layerTree } from './layers.ts'
import { migrateV1ToV2 } from './migrate-v1-v2.ts'
import { renderSceneToPng } from './render-skia.server.ts'

function demoV1(): GraphicDocument {
  return createDemoDocument()
}

test('la migration v1 → v2 conserve identifiants, ordre et géométrie', () => {
  const source = demoV1()
  const { document, report } = migrateV1ToV2(source)
  assert.equal(document.schema, 'miracraft.graphic/2')
  assert.equal(report.migrated, true)
  assert.equal(report.from, 'miracraft.graphic/1')
  assert.equal(report.idsPreserved, true)
  assert.equal(report.orderPreserved, true)
  assert.equal(report.objects, source.pages.reduce((total, page) => total + page.objects.length, 0))
  assert.equal(report.groups, source.pages.length)

  for (const [index, page] of document.pages.entries()) {
    const original = source.pages[index]
    assert.equal(page.layers?.length, 1)
    assert.deepEqual(layerObjectIds(layerTree(page)), original.objects.map((object) => object.id))
    assert.deepEqual(page.objects, original.objects)
    assert.equal(JSON.stringify({ ...page, layers: undefined }), JSON.stringify(original))
  }
})

test('la migration ne réécrit pas un document déjà v2', () => {
  const { document } = migrateV1ToV2(demoV1())
  const again = migrateV1ToV2(document)
  assert.equal(again.report.migrated, false)
  assert.equal(again.report.from, 'miracraft.graphic/2')
  assert.deepEqual(again.document, document)
})

test('la migration ne change pas un pixel du rendu de référence', async () => {
  const source = demoV1()
  const { document } = migrateV1ToV2(source)
  const pageIndex = 1
  const before = createHash('sha256').update((await renderSceneToPng(buildScene(source, { pageId: source.pages[pageIndex].id }))).png).digest('hex')
  const after = createHash('sha256').update((await renderSceneToPng(buildScene(document, { pageId: document.pages[pageIndex].id }))).png).digest('hex')
  assert.equal(after, before, 'le rendu d’un document migré doit être identique au bit près')
})

test('un document v1 chargé reste v1 : aucune réécriture silencieuse', () => {
  const source = demoV1()
  const loaded = parseGraphicDocument(JSON.parse(JSON.stringify(source)), source.id)
  assert.ok(loaded)
  assert.equal(loaded.schema, 'miracraft.graphic/1')
  assert.equal(loaded.pages.every((page) => page.layers === undefined), true)
  assert.equal(graphicDocumentVersion(source), 'miracraft.graphic/1')
})

test('un document v2 se relit à l’identique, calques compris', () => {
  const { document } = migrateV1ToV2(demoV1())
  const loaded = parseGraphicDocument(JSON.parse(JSON.stringify(document)), document.id)
  assert.ok(loaded)
  assert.equal(loaded.schema, 'miracraft.graphic/2')
  assert.deepEqual(loaded.pages.map((page) => page.layers), document.pages.map((page) => page.layers))
  assert.equal(graphicDocumentVersion(document), 'miracraft.graphic/2')
})

test('un document v2 dont l’arbre référence un objet absent reste lisible', () => {
  const { document } = migrateV1ToV2(demoV1())
  const broken = JSON.parse(JSON.stringify(document)) as GraphicDocument
  const page = broken.pages[1]
  if (page.layers?.[0].kind === 'group') page.layers[0].children.push({ kind: 'object', id: 'fantôme' })
  const loaded = parseGraphicDocument(broken, broken.id)
  assert.ok(loaded, 'un arbre qui référence un objet absent ne doit pas rendre le document illisible')
})

test('un document sans schéma déclaré se lit comme v1', () => {
  const source = JSON.parse(JSON.stringify(demoV1())) as Record<string, unknown>
  delete source.schema
  const loaded = parseGraphicDocument(source, String(source.id))
  assert.ok(loaded)
  assert.equal(loaded.schema, 'miracraft.graphic/1')
})
