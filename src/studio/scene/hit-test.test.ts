import assert from 'node:assert/strict'
import test from 'node:test'
import { createDemoDocument } from '../../workspace/model.ts'
import type { CanvasObject } from '../../workspace/model.ts'
import { buildScene } from './build-scene.ts'
import { boundsOf, hitTest, hitsNode, hitsPage, pointInPolygon, toLocalPoint } from './hit-test.ts'

function sceneWith(objects: CanvasObject[]) {
  const document = createDemoDocument()
  return buildScene({
    ...document,
    pages: [{ ...document.pages[1], id: 'hit', mode: 'graphic', width: 400, height: 300, dpi: 96, background: '#ffffff', objects }],
  })
}

function base(patch: Partial<CanvasObject>): CanvasObject {
  return { id: 'o', name: 'Objet', kind: 'rect', x: 10, y: 10, width: 100, height: 50, fill: '#000000', stroke: 'none', strokeWidth: 0, visible: true, locked: false, ...patch }
}

test('un rectangle est touché dedans, pas dehors', () => {
  const scene = sceneWith([base({ id: 'r', x: 10, y: 10, width: 100, height: 50 })])
  const node = scene.page.nodes[0]
  assert.equal(hitsNode(node, { x: 50, y: 30 }), true)
  assert.equal(hitsNode(node, { x: 5, y: 30 }), false)
  assert.equal(hitsNode(node, { x: 10, y: 10 }), true)
  assert.equal(hitsNode(node, { x: 110.5, y: 30 }), false)
  // Tolérance = pour attraper un filet de 1 px sans viser au pixel près.
  assert.equal(hitsNode(node, { x: 113, y: 30 }, 4), true)
})

test('une ellipse ne se prend pas dans ses coins', () => {
  const scene = sceneWith([base({ id: 'e', kind: 'ellipse', x: 0, y: 0, width: 100, height: 100 })])
  const node = scene.page.nodes[0]
  assert.equal(hitsNode(node, { x: 50, y: 50 }), true)
  assert.equal(hitsNode(node, { x: 3, y: 3 }), false, 'le coin du cadre ne fait pas partie de l’ellipse')
  assert.equal(hitsNode(node, { x: 50, y: 99 }), true)
})

test('un polygone se prend dans son contour, pas dans sa boîte', () => {
  const scene = sceneWith([base({ id: 'p', kind: 'path', x: 0, y: 0, width: 100, height: 100, stroke: '#000000', strokeWidth: 2 })])
  const node = scene.page.nodes[0]
  assert.equal(pointInPolygon({ x: 50, y: 80 }, [[0, 100], [50, 0], [100, 100]]), true)
  assert.equal(pointInPolygon({ x: 5, y: 5 }, [[0, 100], [50, 0], [100, 100]]), false)
  assert.equal(hitsNode(node, { x: 50, y: 80 }), true)
  assert.equal(hitsNode(node, { x: 4, y: 4 }), false)
})

test('la rotation est défaite avant le test : on clique l’objet tourné, pas sa boîte', () => {
  const scene = sceneWith([base({ id: 'r', x: 100, y: 100, width: 100, height: 40, rotation: 90 })])
  const node = scene.page.nodes[0]
  // Après rotation de 90°, l'objet occupe une bande verticale de ±50 autour du centre (150, 120).
  assert.equal(hitsNode(node, { x: 150, y: 75 }), true, 'à 45 px au-dessus du centre, dans la bande')
  assert.equal(hitsNode(node, { x: 150, y: 65 }), false, 'à 55 px, au-delà de la demi-largeur de 50')
  assert.equal(hitsNode(node, { x: 105, y: 105 }), false, 'le coin de la boîte non tournée ne doit plus être touché')
  const local = toLocalPoint(node, { x: 150, y: 75 })
  assert.ok(Math.abs(local.x - 105) < 1e-9, `x local ${local.x}`)
  assert.ok(Math.abs(local.y - 120) < 1e-9, `y local ${local.y}`)
})

test('l’objet le plus haut gagne, et un objet masqué ne se sélectionne pas', () => {
  const scene = sceneWith([
    base({ id: 'dessous', x: 0, y: 0, width: 200, height: 200, fill: '#ff0000' }),
    base({ id: 'dessus', x: 50, y: 50, width: 100, height: 100, fill: '#00ff00' }),
    base({ id: 'cache', x: 60, y: 60, width: 40, height: 40, visible: false }),
  ])
  assert.equal(hitTest(scene, { x: 100, y: 100 })?.id, 'dessus')
  assert.equal(hitTest(scene, { x: 10, y: 10 })?.id, 'dessous')
  assert.equal(hitTest(scene, { x: 390, y: 290 }), null)
})

test('le hit-test ne sort pas de la page et la borne est incluse', () => {
  const scene = sceneWith([])
  assert.equal(hitsPage(scene, { x: 0, y: 0 }), true)
  assert.equal(hitsPage(scene, { x: 400, y: 300 }), true)
  assert.equal(hitsPage(scene, { x: 400.1, y: 300 }), false)
  assert.equal(hitsPage(scene, { x: -1, y: 10 }), false)
})

test('le cadre englobant d’un objet tourné contient ses quatre coins', () => {
  const scene = sceneWith([base({ id: 'r', x: 100, y: 100, width: 100, height: 40, rotation: 45 })])
  const bounds = boundsOf(scene.page.nodes[0])
  const halfDiagonal = Math.hypot(100, 40) / 2
  assert.ok(bounds.width >= halfDiagonal, `largeur ${bounds.width} < diagonale ${halfDiagonal}`)
  assert.ok(bounds.height >= 40)
  // Le centre reste au centre.
  assert.ok(Math.abs(bounds.x + bounds.width / 2 - 150) < 1e-9)
  assert.ok(Math.abs(bounds.y + bounds.height / 2 - 120) < 1e-9)
})
