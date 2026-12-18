import assert from 'node:assert/strict'
import test from 'node:test'
import { createDemoDocument } from '../../workspace/model.ts'
import type { CanvasObject, GraphicDocument } from '../../workspace/model.ts'
import { indexObjects } from './mask.ts'
import { buildScene, mapObject, selectPage } from './build-scene.ts'
import { SceneBuildError, renderScaleFor } from './scene.ts'

function objectWith(patch: Partial<CanvasObject>): CanvasObject {
  return {
    id: 'obj-1',
    name: 'Objet',
    kind: 'rect',
    x: 10,
    y: 20,
    width: 100,
    height: 50,
    fill: '#111111',
    stroke: 'none',
    strokeWidth: 0,
    visible: true,
    locked: false,
    ...patch,
  }
}

function documentWith(objects: CanvasObject[]): GraphicDocument {
  const document = createDemoDocument()
  return {
    ...document,
    pages: [{ ...document.pages[1], id: 'page-test', mode: 'graphic', objects }],
  }
}

test('buildScene est pure : deux appels donnent la même scène et le document reste intact', () => {
  const document = createDemoDocument()
  const snapshot = structuredClone(document)
  const first = buildScene(document)
  const second = buildScene(document)
  assert.deepEqual(first, second)
  // La pureté se prouve : le document d'entrée n'a pas bougé d'un octet.
  assert.deepEqual(document, snapshot)
  // Et rien de ce qui est retourné ne partage de référence avec l'entrée.
  first.page.nodes[0].name = 'modifié'
  assert.equal(document.pages[1].objects[0].name, snapshot.pages[1].objects[0].name)
})

test('buildScene est déterministe : même document, même empreinte, même JSON', () => {
  const document = createDemoDocument()
  const a = JSON.stringify(buildScene(document))
  const b = JSON.stringify(buildScene(document))
  assert.equal(a, b)
  assert.match(buildScene(document).sourceHash, /^[0-9a-f]{64}$/)
})

test('la page Graphic est choisie par défaut, et une page inconnue est refusée', () => {
  const document = createDemoDocument()
  assert.equal(buildScene(document).page.id, 'page-graphic')
  assert.equal(selectPage(document, 'page-brand').id, 'page-brand')
  assert.throws(
    () => buildScene(document, { pageId: 'absente' }),
    (error: unknown) => error instanceof SceneBuildError && error.code === 'PAGE_NOT_FOUND',
  )
  const empty: GraphicDocument = { ...document, pages: [] }
  assert.throws(
    () => buildScene(empty),
    (error: unknown) => error instanceof SceneBuildError && error.code === 'EMPTY_DOCUMENT',
  )
})

test('les attributs du document survivent à la scène : rotation, opacité, dégradé, texte', () => {
  const rotated = mapObject(objectWith({ rotation: 30, opacity: 0.4 }))
  assert.equal(rotated.rotation, 30)
  assert.equal(rotated.opacity, 0.4)

  const gradient = mapObject(
    objectWith({
      gradient: {
        type: 'linear',
        angle: 45,
        stops: [
          { offset: 1, color: '#ffffff' },
          { offset: 0, color: '#000000' },
        ],
      },
    }),
  )
  assert.equal(gradient.paint.kind, 'linear-gradient')
  if (gradient.paint.kind === 'linear-gradient') {
    assert.equal(gradient.paint.angle, 45)
    // Les arrêts sont ordonnés : un dégradé ne dépend pas de l'ordre de saisie.
    assert.deepEqual(gradient.paint.stops.map((stop) => stop.offset), [0, 1])
  }

  const text = mapObject(objectWith({ kind: 'text', text: 'Une idée\nplusieurs formats', fontSize: 64 }))
  assert.equal(text.kind, 'text')
  if (text.kind === 'text') {
    assert.deepEqual(text.lines, ['Une idée', 'plusieurs formats'])
    assert.equal(text.style.fontSize, 64)
  }
})

test('les valeurs hors bornes sont ramenées, pas propagées au moteur', () => {
  const node = mapObject(objectWith({ opacity: 4, rotation: Number.NaN }))
  assert.equal(node.opacity, 1)
  assert.equal(node.rotation, 0)
  // Un objet masqué le reste : la scène ne décide pas de l'afficher quand même.
  assert.equal(mapObject(objectWith({ visible: false })).visible, false)
  // Un rectangle devient un rectangle ; un chemin sans commandes garde son repli triangulaire,
  // désormais sous forme de vrai chemin (donc éditable et exporté en `<path>`).
  const legacyPath = mapObject(objectWith({ kind: 'path' }))
  assert.equal(legacyPath.kind, 'path')
  if (legacyPath.kind === 'path') {
    assert.equal(legacyPath.commands.length, 4)
    assert.equal(legacyPath.closed, true)
  }
  // Un chemin porteur de commandes les projette dans la boîte de l'objet, sans les réécrire.
  const realPath = mapObject(objectWith({
    kind: 'path',
    path: [
      { kind: 'move', to: { x: 0, y: 0 } },
      { kind: 'curve', c1: { x: 0.25, y: 1 }, c2: { x: 0.75, y: 1 }, to: { x: 1, y: 0 } },
    ],
  }))
  assert.equal(realPath.kind, 'path')
  if (realPath.kind === 'path') {
    assert.equal(realPath.closed, false)
    const curve = realPath.commands[1]
    assert.equal(curve.kind, 'curve')
    if (curve.kind === 'curve') {
      assert.equal(curve.to.x, realPath.x + realPath.width)
      assert.equal(curve.c1.y, realPath.y + realPath.height)
    }
  }
})

test('l’échelle de rendu suit le DPI et reste bornée', () => {
  assert.equal(renderScaleFor({ dpi: 96 }), 1)
  assert.equal(renderScaleFor({ dpi: 300 }), 300 / 96)
  assert.equal(renderScaleFor({ dpi: 2400 }), 4)
  assert.equal(renderScaleFor({ dpi: 12 }), 0.5)
  assert.equal(renderScaleFor({ dpi: 0 }), 1)
})

test('la scène de démonstration couvre les cinq primitives du document', () => {
  const scene = buildScene(documentWith([
    objectWith({ id: 'r', kind: 'rect' }),
    objectWith({ id: 'e', kind: 'ellipse' }),
    objectWith({ id: 'p', kind: 'path' }),
    objectWith({ id: 't', kind: 'text', text: 'Titre' }),
    objectWith({ id: 'i', kind: 'image' }),
  ]))
  assert.deepEqual(scene.page.nodes.map((node) => node.kind), ['rect', 'ellipse', 'path', 'text', 'image'])
})

test('un index de page donne le même nœud que la liste d’objets', () => {
  const target = { id: 'target', name: 'target', kind: 'rect', x: 0, y: 0, width: 100, height: 100, fill: '#000000', stroke: 'none', strokeWidth: 0, visible: true, locked: false, rotation: 0, opacity: 1, mask: { objectId: 'mask' } } as const
  const mask = { ...target, id: 'mask', mask: undefined }
  assert.deepEqual(mapObject(target, [target, mask]), mapObject(target, indexObjects([target, mask])))
})
