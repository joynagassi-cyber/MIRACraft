import assert from 'node:assert/strict'
import test from 'node:test'
import { createDemoDocument } from '../../workspace/model.ts'
import type { CanvasObject } from '../../workspace/model.ts'
import { buildScene } from './build-scene.ts'
import {
  handlePositions,
  hitHandle,
  hitRotatedHandle,
  moveNode,
  resizeNode,
  resizeRotatedNode,
  rotateNode,
  rotatedHandlePositions,
} from './handles.ts'

function nodeWith(patch: Partial<CanvasObject>) {
  const document = createDemoDocument()
  const scene = buildScene({
    ...document,
    pages: [{ ...document.pages[1], id: 'h', mode: 'graphic', width: 400, height: 300, dpi: 96,
      objects: [{ id: 'o', name: 'Objet', kind: 'rect', x: 100, y: 100, width: 100, height: 50, fill: '#000000', stroke: 'none', strokeWidth: 0, visible: true, locked: false, ...patch }] }],
  })
  return scene.page.nodes[0]
}

test('les neuf poignées sont là, la rotation au-dessus du cadre', () => {
  const handles = handlePositions(nodeWith({}), 24)
  assert.deepEqual(handles.map((handle) => handle.id), ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w', 'rotate'])
  const rotate = handles.find((handle) => handle.id === 'rotate')
  assert.deepEqual(rotate, { id: 'rotate', x: 150, y: 76 })
})

test('on attrape la poignée la plus proche dans la tolérance, pas au-delà', () => {
  const node = nodeWith({})
  assert.equal(hitHandle(node, { x: 100, y: 100 }, 6), 'nw')
  assert.equal(hitHandle(node, { x: 202, y: 126 }, 6), 'e')
  assert.equal(hitHandle(node, { x: 150, y: 125 }, 6), null, 'le centre (150, 125) n’est pas une poignée')
  assert.equal(hitHandle(node, { x: 108, y: 108 }, 6), null)
})

test('redimensionner garde le coin opposé fixe', () => {
  const node = nodeWith({})
  const resized = resizeNode(node, 'se', { x: 260, y: 200 })
  assert.equal(resized.x, 100)
  assert.equal(resized.y, 100)
  assert.equal(resized.width, 160)
  assert.equal(resized.height, 100)

  const fromNorthWest = resizeNode(node, 'nw', { x: 50, y: 60 })
  assert.equal(fromNorthWest.x, 50)
  assert.equal(fromNorthWest.y, 60)
  assert.equal(fromNorthWest.x + fromNorthWest.width, 200, 'le bord droit n’a pas bougé')
  assert.equal(fromNorthWest.y + fromNorthWest.height, 150, 'le bord bas n’a pas bougé')
})

test('le redimensionnement ne descend jamais sous la taille minimale', () => {
  const node = nodeWith({})
  const collapsed = resizeNode(node, 'se', { x: 0, y: 0 })
  assert.ok(collapsed.width >= 1 && collapsed.height >= 1, `${collapsed.width}×${collapsed.height}`)
  const withMinimum = resizeNode(node, 'e', { x: 101, y: 125 }, { minSize: 10 })
  assert.equal(withMinimum.width, 10)
})

test('le redimensionnement proportionnel conserve le rapport', () => {
  const node = nodeWith({})
  const resized = resizeNode(node, 'se', { x: 400, y: 160 }, { keepAspect: true })
  const ratio = 100 / 50
  assert.ok(Math.abs(resized.width / resized.height - ratio) < 1e-9, `${resized.width}×${resized.height}`)
  assert.equal(resized.x, 100)
  assert.equal(resized.y, 100)
})

test('la rotation vise, s’aligne sur le pas, et reste dans [0, 360)', () => {
  const node = nodeWith({})
  // Point à droite du centre (150, 125) → 90°.
  assert.equal(rotateNode(node, { x: 400, y: 125 }).rotation, 90)
  // Point au-dessus → 0°.
  assert.equal(rotateNode(node, { x: 150, y: 0 }).rotation, 0)
  // Point à gauche → 270°, jamais -90.
  assert.equal(rotateNode(node, { x: 0, y: 125 }).rotation, 270)
  // Pas de 15° : on ne tombe pas sur des angles bâtards.
  const snapped = rotateNode(node, { x: 300, y: 40 }, 15).rotation
  assert.equal(snapped % 15, 0)
})

test('les gestes sont purs : le nœud d’origine ne bouge pas', () => {
  const node = nodeWith({ rotation: 12, opacity: 0.8 })
  const snapshot = structuredClone(node)
  moveNode(node, 10, 20)
  resizeNode(node, 'se', { x: 500, y: 500 })
  rotateNode(node, { x: 0, y: 0 })
  assert.deepEqual(node, snapshot)
  const moved = moveNode(node, 10, 20)
  assert.equal(moved.x, 110)
  assert.equal(moved.rotation, 12, 'un déplacement ne change pas la rotation')
  assert.equal(node.x, 100)
})

test('les poignées d’un objet tourné suivent sa rotation, pas sa boîte englobante', () => {
  const base = nodeWith({ x: 100, y: 100, width: 200, height: 100, rotation: 0 })
  const turned = { ...base, rotation: 90 }
  const flat = rotatedHandlePositions(base)
  const rotated = rotatedHandlePositions(turned)

  // À 90°, la poignée « n » (haut) passe à droite du centre.
  const center = { x: 200, y: 150 }
  const north = rotated.find((handle) => handle.id === 'n')!
  assert.ok(Math.abs(north.x - (center.x + 50)) < 1e-9, `n.x = ${north.x}`)
  assert.ok(Math.abs(north.y - center.y) < 1e-9, `n.y = ${north.y}`)
  assert.notDeepEqual(rotated, flat)
})

test('redimensionner un objet tourné garde le coin opposé fixe dans le repère de la page', () => {
  const turned = nodeWith({ x: 100, y: 100, width: 200, height: 100, rotation: 30 })
  const corner = (item: typeof turned, id: 'nw' | 'se') =>
    rotatedHandlePositions(item).find((handle) => handle.id === id)!

  const fixedBefore = corner(turned, 'nw')
  const grabbed = corner(turned, 'se')
  const resized = resizeRotatedNode(turned, 'se', { x: grabbed.x + 60, y: grabbed.y + 40 })
  const fixedAfter = corner(resized, 'nw')

  assert.ok(Math.abs(fixedAfter.x - fixedBefore.x) < 1e-9, `nw.x : ${fixedAfter.x} ≠ ${fixedBefore.x}`)
  assert.ok(Math.abs(fixedAfter.y - fixedBefore.y) < 1e-9, `nw.y : ${fixedAfter.y} ≠ ${fixedBefore.y}`)
  assert.equal(resized.rotation, 30)
  assert.ok(resized.width > turned.width && resized.height > turned.height)
})

test('le hit-test des poignées tournées retrouve la poignée saisie', () => {
  const turned = nodeWith({ x: 100, y: 100, width: 200, height: 100, rotation: 45 })
  const se = rotatedHandlePositions(turned).find((handle) => handle.id === 'se')!
  assert.equal(hitRotatedHandle(turned, { x: se.x + 2, y: se.y - 2 }), 'se')
  assert.equal(hitRotatedHandle(turned, { x: 200, y: 150 }), null)
})
