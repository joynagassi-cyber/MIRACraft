import assert from 'node:assert/strict'
import test from 'node:test'
import { createDemoDocument } from '../../workspace/model.ts'
import { buildScene } from './build-scene.ts'
import { applyNodeTransform, restoreObject } from './apply-transform.ts'
import { moveNode, resizeNode, rotateNode } from './handles.ts'

test('un geste ne touche qu’un objet et ne modifie pas le document d’origine', () => {
  const document = createDemoDocument()
  const snapshot = structuredClone(document)
  const scene = buildScene(document, { pageId: 'page-graphic' })
  const target = scene.page.nodes[0]

  const moved = applyNodeTransform(document, 'page-graphic', moveNode(target, 25, -10))
  assert.deepEqual(document, snapshot, 'le document d’origine a été modifié')
  assert.equal(moved.changed?.id, target.id)
  assert.equal(moved.document.pages[1].objects[0].x, target.x + 25)

  const untouched = moved.document.pages[1].objects.slice(1)
  assert.deepEqual(untouched, snapshot.pages[1].objects.slice(1), 'un autre objet a bougé')
  // Les métadonnées du document ne sont pas écrasées par la scène.
  assert.equal(moved.document.pages[1].objects[0].name, snapshot.pages[1].objects[0].name)
  assert.equal(moved.document.pages[1].objects[0].locked, snapshot.pages[1].objects[0].locked)
})

test('annuler un geste rend un document identique à l’origine', () => {
  const document = createDemoDocument()
  const scene = buildScene(document, { pageId: 'page-graphic' })
  const original = document.pages[1].objects[0]

  for (const gesture of [
    (node: typeof scene.page.nodes[0]) => moveNode(node, 40, 12),
    (node: typeof scene.page.nodes[0]) => resizeNode(node, 'se', { x: 900, y: 900 }),
    (node: typeof scene.page.nodes[0]) => rotateNode(node, { x: 0, y: 0 }, 15),
  ]) {
    const applied = applyNodeTransform(document, 'page-graphic', gesture(scene.page.nodes[0]))
    assert.notDeepEqual(applied.changed, original)
    const restored = restoreObject(applied.document, 'page-graphic', original)
    assert.deepEqual(restored.pages[1].objects, document.pages[1].objects, 'l’annulation ne restaure pas l’état exact')
    assert.equal(restored.pages[0], document.pages[0], 'les autres pages ont changé')
  }
})

test('une cible inconnue laisse le document intact', () => {
  const document = createDemoDocument()
  const scene = buildScene(document, { pageId: 'page-graphic' })
  const result = applyNodeTransform(document, 'page-absente', scene.page.nodes[0])
  assert.equal(result.changed, null)
  assert.equal(result.document, document, 'le document a été cloné pour rien')
  assert.equal(applyNodeTransform(document, 'page-graphic', { ...scene.page.nodes[0], id: 'fantôme' }).changed, null)
})

test('la révision avance d’un cran par geste, l’horodatage n’est pas inventé', () => {
  const document = createDemoDocument()
  const scene = buildScene(document, { pageId: 'page-graphic' })
  const first = applyNodeTransform(document, 'page-graphic', moveNode(scene.page.nodes[0], 1, 1))
  assert.equal(first.document.revision, document.revision + 1)
  assert.equal(first.document.updatedAt, document.updatedAt)
  const second = applyNodeTransform(first.document, 'page-graphic', moveNode(scene.page.nodes[0], 2, 2))
  assert.equal(second.document.revision, document.revision + 2)
})
