import assert from 'node:assert/strict'
import test from 'node:test'
import { applyGesture, beginGesture, gestureLabel } from './gesture.ts'
import type { SceneNode } from './scene.ts'

function node(patch: Partial<SceneNode> = {}): SceneNode {
  return { id: 'n1', kind: 'rect', x: 100, y: 100, width: 200, height: 100, rotation: 0, opacity: 1, visible: true, paint: { kind: 'solid', color: '#000000' }, ...patch } as SceneNode
}

test('un geste de déplacement translate sans tourner et sans toucher au nœud d’origine', () => {
  const origin = node()
  const gesture = beginGesture(origin, { x: 120, y: 130 }, null)
  const moved = applyGesture(gesture, { x: 170, y: 100 })

  assert.deepEqual({ x: moved.x, y: moved.y }, { x: 150, y: 70 })
  assert.equal(moved.rotation, 0)
  assert.deepEqual({ x: origin.x, y: origin.y }, { x: 100, y: 100 }, 'le nœud d’origine a bougé')
  assert.equal(gestureLabel(gesture), 'position')
})

test('un geste de poignée garde le coin opposé fixe et se recalcule depuis l’origine', () => {
  const origin = node()
  const gesture = beginGesture(origin, { x: 300, y: 200 }, 'se')

  const once = applyGesture(gesture, { x: 340, y: 260 })
  const twice = applyGesture(gesture, { x: 360, y: 280 })

  assert.deepEqual({ x: once.x, y: once.y, width: once.width, height: once.height }, { x: 100, y: 100, width: 240, height: 160 })
  // Recalcul depuis l'origine : deux applications ne s'additionnent pas.
  assert.deepEqual({ width: twice.width, height: twice.height }, { width: 260, height: 180 })
  assert.equal(gestureLabel(gesture), 'size')
})

test('le geste de rotation ne s’aligne sur le pas de 15° que si Maj est tenue', () => {
  const origin = node()
  const gesture = beginGesture(origin, { x: 200, y: 50 }, 'rotate')
  // Centre (200, 150) : la poignée de rotation est au-dessus (0°) ; un point à droite vaut 90°.
  const free = applyGesture(gesture, { x: 300, y: 150 })
  const snapped = applyGesture(gesture, { x: 253, y: 60 }, { constrain: true })

  assert.equal(free.rotation, 90)
  assert.equal(snapped.rotation % 15, 0)
  assert.equal(gestureLabel(gesture), 'rotation')
})

test('un geste de redimensionnement sous Maj conserve les proportions', () => {
  const origin = node()
  const gesture = beginGesture(origin, { x: 300, y: 200 }, 'se')
  const resized = applyGesture(gesture, { x: 500, y: 260 }, { constrain: true })

  assert.equal(resized.width / resized.height, origin.width / origin.height)
})
