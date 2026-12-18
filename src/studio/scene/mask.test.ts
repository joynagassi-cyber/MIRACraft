import assert from 'node:assert/strict'
import test from 'node:test'
import { createDemoDocument, type ArtboardPage, type CanvasObject, type GraphicDocument } from '../../workspace/model.ts'
import { buildScene, mapObject } from './build-scene.ts'
import { clipContains, clipGeometry, resolveClip } from './mask.ts'
import { hitTest, hitsNode } from './hit-test.ts'
import { sceneToSvg } from './artboard-surface.ts'
import { pathFromPoints } from './path.ts'
import { renderSceneToPng } from './render-skia.server.ts'
import { decodePngToRgba } from '../parity/decode-png.server.ts'
import { SceneBuildError } from './scene.ts'

function object(overrides: Partial<CanvasObject> & { id: string }): CanvasObject {
  return {
    name: overrides.id,
    kind: 'rect',
    x: 0,
    y: 0,
    width: 100,
    height: 100,
    fill: '#000000',
    stroke: 'none',
    strokeWidth: 0,
    visible: true,
    locked: false,
    ...overrides,
  }
}

function documentWith(page: ArtboardPage): GraphicDocument {
  const demo = createDemoDocument()
  return { ...demo, pages: [page] }
}

function pageWith(objects: CanvasObject[]): ArtboardPage {
  return { id: 'p', name: 'Page', mode: 'graphic', width: 400, height: 400, unit: 'px', dpi: 96, background: '#ffffff', objects }
}

test('un objet sans masque ne produit aucun écrêtage', () => {
  assert.equal(resolveClip(object({ id: 'a' }), []), null)
})

test('un rectangle de masque devient un contour fermé en coordonnées document', () => {
  const clip = clipGeometry(object({ id: 'm', x: 10, y: 20, width: 30, height: 40 }))
  assert.deepEqual(clip.commands, [
    { kind: 'move', to: { x: 10, y: 20 } },
    { kind: 'line', to: { x: 40, y: 20 } },
    { kind: 'line', to: { x: 40, y: 60 } },
    { kind: 'line', to: { x: 10, y: 60 } },
    { kind: 'close' },
  ])
})

test('une ellipse de masque est approchée par quatre cubiques, kappa 0,5523', () => {
  const clip = clipGeometry(object({ id: 'm', kind: 'ellipse', x: 0, y: 0, width: 100, height: 100 }))
  const first = clip.commands[1]
  assert.equal(clip.commands.length, 6)
  assert.equal(first.kind, 'curve')
  if (first.kind !== 'curve') return
  assert.ok(Math.abs(first.c1.x - 77.6142) < 0.001)
})

test('la rotation du masque est appliquée aux commandes, pas au canevas', () => {
  const clip = clipGeometry(object({ id: 'm', x: 0, y: 0, width: 100, height: 100, rotation: 90 }))
  const move = clip.commands[0]
  assert.equal(move.kind, 'move')
  if (move.kind !== 'move') return
  // Rotation de 90° autour du centre (50, 50) : (0,0) devient (100, 0).
  assert.ok(Math.abs(move.to.x - 100) < 1e-9)
  assert.ok(Math.abs(move.to.y - 0) < 1e-9)
})

test('un masque de chemin reprend les commandes de l’objet, projetées dans sa boîte', () => {
  const mask = object({ id: 'm', kind: 'path', x: 0, y: 0, width: 100, height: 100, path: pathFromPoints([{ x: 0, y: 1 }, { x: 0.5, y: 0 }, { x: 1, y: 1 }]) })
  const clip = clipGeometry(mask)
  assert.deepEqual(clip.commands[0], { kind: 'move', to: { x: 0, y: 100 } })
})

test('un masque qui se référence lui-même est refusé', () => {
  const target = object({ id: 'a', mask: { objectId: 'a' } })
  assert.throws(() => resolveClip(target, [target]), (error: unknown) => error instanceof SceneBuildError && error.code === 'MASK_SELF')
})

test('un masque introuvable est refusé, jamais ignoré en silence', () => {
  const target = object({ id: 'a', mask: { objectId: 'absent' } })
  assert.throws(() => resolveClip(target, [target]), (error: unknown) => error instanceof SceneBuildError && error.code === 'MASK_MISSING')
})

test('un cycle de masques est refusé', () => {
  const a = object({ id: 'a', mask: { objectId: 'b' } })
  const b = object({ id: 'b', mask: { objectId: 'a' } })
  assert.throws(() => resolveClip(a, [a, b]), (error: unknown) => error instanceof SceneBuildError && error.code === 'MASK_CYCLE')
})

test('la scène porte l’écrêtage de l’objet masqué, et seulement de lui', () => {
  const target = object({ id: 'target', x: 0, y: 0, width: 200, height: 200, mask: { objectId: 'mask' } })
  const mask = object({ id: 'mask', kind: 'ellipse', x: 50, y: 50, width: 100, height: 100 })
  const other = object({ id: 'other' })
  const scene = buildScene(documentWith(pageWith([other, mask, target])))
  const nodes = scene.page.nodes
  const masked = nodes.find((node) => node.id === 'target')
  assert.ok(masked?.clip, 'l’objet masqué doit porter un clip')
  assert.equal(masked.clip?.commands.length, 6)
  assert.equal(nodes.find((node) => node.id === 'other')?.clip, undefined)
})

test('la forme d’écrêtage est consommée, donc jamais peinte', () => {
  const target = object({ id: 'target', x: 0, y: 0, width: 200, height: 200, fill: '#2255aa', mask: { objectId: 'mask' } })
  const mask = object({ id: 'mask', x: 50, y: 50, width: 100, height: 100, fill: '#000000' })
  const scene = buildScene(documentWith(pageWith([target, mask])))
  assert.deepEqual(scene.page.nodes.map((node) => node.id), ['target'])
})

test('la forme d’écrêtage ne capte pas le clic : c’est l’objet masqué qui se sélectionne', () => {
  const target = object({ id: 'target', x: 0, y: 0, width: 200, height: 200, mask: { objectId: 'mask' } })
  const mask = object({ id: 'mask', x: 50, y: 50, width: 100, height: 100 })
  const scene = buildScene(documentWith(pageWith([target, mask])))
  assert.equal(hitTest(scene, { x: 100, y: 100 })?.id, 'target')
  assert.equal(hitTest(scene, { x: 10, y: 10 }), null)
})

test('un masque caché par son calque ne découpe plus', () => {
  const target = object({ id: 'target', x: 20, y: 20, width: 160, height: 160, mask: { objectId: 'mask' } })
  const mask = object({ id: 'mask', x: 120, y: 120, width: 60, height: 60 })
  const page: ArtboardPage = {
    ...pageWith([target, mask]),
    layers: [
      { kind: 'group', id: 'g1', name: 'Cible', visible: true, locked: false, children: [{ kind: 'object', id: 'target' }] },
      { kind: 'group', id: 'g2', name: 'Forme', visible: false, locked: false, children: [{ kind: 'object', id: 'mask' }] },
    ],
  }
  const scene = buildScene(documentWith(page))
  assert.equal(scene.page.nodes.find((node) => node.id === 'target')?.clip, undefined)
})

test('une cible cachée par son calque libère la forme du masque', () => {
  const target = object({ id: 'target', x: 20, y: 20, width: 160, height: 160, mask: { objectId: 'mask' } })
  const mask = object({ id: 'mask', x: 120, y: 120, width: 60, height: 60 })
  const page: ArtboardPage = {
    ...pageWith([target, mask]),
    layers: [
      { kind: 'group', id: 'g1', name: 'Cible', visible: false, locked: false, children: [{ kind: 'object', id: 'target' }] },
      { kind: 'group', id: 'g2', name: 'Forme', visible: true, locked: false, children: [{ kind: 'object', id: 'mask' }] },
    ],
  }
  const scene = buildScene(documentWith(page))
  assert.deepEqual(scene.page.nodes.map((node) => node.id), ['mask'])
})

test('un masque qui se référence lui-même échoue au build au lieu de disparaître', () => {
  const target = object({ id: 'target', x: 0, y: 0, width: 200, height: 200, mask: { objectId: 'target' } })
  assert.throws(() => buildScene(documentWith(pageWith([target]))), SceneBuildError)
})

test('le hit-test refuse un point hors du masque', () => {
  const target = object({ id: 'target', x: 0, y: 0, width: 200, height: 200, mask: { objectId: 'mask' } })
  const mask = object({ id: 'mask', x: 50, y: 50, width: 100, height: 100 })
  const node = mapObject(target, [target, mask])
  assert.equal(hitsNode(node, { x: 100, y: 100 }), true)
  assert.equal(hitsNode(node, { x: 10, y: 10 }), false)
})

test('le SVG de l’artboard garde un clipPath, pas un bitmap aplati', () => {
  const target = object({ id: 'target', x: 0, y: 0, width: 200, height: 200, fill: '#112233', mask: { objectId: 'mask' } })
  const mask = object({ id: 'mask', x: 50, y: 50, width: 100, height: 100 })
  const svg = sceneToSvg(buildScene(documentWith(pageWith([mask, target]))))
  assert.match(svg, /<clipPath id="clip-target"><path d="M 50 50 L 150 50 L 150 150 L 50 150 Z"\/><\/clipPath>/)
  assert.match(svg, /<g clip-path="url\(#clip-target\)"><rect[^>]*fill="#112233"/)
})

test('le point dans un masque elliptique suit l’ellipse, pas sa boîte', () => {
  const clip = clipGeometry(object({ id: 'm', kind: 'ellipse', x: 0, y: 0, width: 100, height: 100 }))
  assert.equal(clipContains(clip, 50, 50), true)
  assert.equal(clipContains(clip, 2, 2), false)
  assert.equal(clipContains(clip, 50, 2), true)
})

test('un masque masqué ne découpe plus : la cible redevient entière', () => {
  const target = object({ id: 'target', x: 20, y: 20, width: 160, height: 160, mask: { objectId: 'mask' } })
  const mask = object({ id: 'mask', x: 60, y: 60, width: 60, height: 60, visible: false })
  const scene = buildScene(documentWith(pageWith([target, mask])))
  const node = scene.page.nodes.find((item) => item.id === 'target')
  assert.equal(node?.clip, undefined, 'masquer le masque est le seul moyen de désactiver l’écrêtage')
})

test('la forme d’écrêtage redevient peinte quand l’objet qu’elle masque est masqué', () => {
  const target = object({ id: 'target', x: 20, y: 20, width: 160, height: 160, visible: false, mask: { objectId: 'mask' } })
  const mask = object({ id: 'mask', x: 60, y: 60, width: 60, height: 60 })
  const scene = buildScene(documentWith(pageWith([target, mask])))
  assert.deepEqual(scene.page.nodes.map((node) => node.id), ['target', 'mask'])
})

test('le rendu montre l’objet masqué, pas la forme qui découpe', async () => {
  // La parité compare les moteurs entre eux : trois renderers d'accord sur une image fausse donnent
  // 0,000 %. Ce test compare l'image à l'intention, et il aurait attrapé le masque peint.
  const target = object({ id: 'target', x: 20, y: 20, width: 160, height: 160, fill: '#2255aa', mask: { objectId: 'mask' } })
  const mask = object({ id: 'mask', x: 60, y: 60, width: 60, height: 60, fill: '#000000' })
  const image = decodePngToRgba((await renderSceneToPng(buildScene(documentWith(pageWith([target, mask]))))).png)
  const pixel = (x: number, y: number) => {
    const index = (y * image.width + x) * 4
    return [image.data[index], image.data[index + 1], image.data[index + 2]]
  }
  assert.deepEqual(pixel(70, 70), [0x22, 0x55, 0xaa], 'dans le masque : la couleur de la cible, pas le noir du masque')
  assert.deepEqual(pixel(140, 140), [0xff, 0xff, 0xff], 'hors du masque mais dans la cible : le fond, la cible est découpée')
  assert.deepEqual(pixel(10, 10), [0xff, 0xff, 0xff], 'hors de la cible : le fond')
})
