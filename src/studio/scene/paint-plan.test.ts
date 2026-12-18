import assert from 'node:assert/strict'
import test from 'node:test'
import type { ArtboardPage, CanvasObject, LayerNode } from '../../workspace/model.ts'
import { paintPlan } from './paint-plan.ts'
import { clipGeometry } from './mask.ts'
import { serializePathData } from './path.ts'

function object(patch: Partial<CanvasObject> & { id: string }): CanvasObject {
  return { name: patch.id, kind: 'rect', x: 0, y: 0, width: 100, height: 100, fill: '#000000', stroke: 'none', strokeWidth: 0, visible: true, locked: false, ...patch }
}

function page(objects: CanvasObject[], layers?: LayerNode[]): ArtboardPage {
  return { id: 'p', name: 'P', mode: 'graphic', width: 200, height: 200, unit: 'px', dpi: 96, background: '#ffffff', objects, layers }
}

const group = (id: string, visible: boolean, children: LayerNode[]): LayerNode => ({ kind: 'group', id, name: id, visible, locked: false, children })
const ref = (id: string): LayerNode => ({ kind: 'object', id })

test('l’éditeur ne peint pas la forme d’écrêtage, et découpe la cible', () => {
  const target = object({ id: 'target', mask: { objectId: 'masker' } })
  const masker = object({ id: 'masker', x: 50, y: 50, width: 40, height: 40 })
  const plan = paintPlan(page([target, masker]))
  assert.deepEqual(plan.objects.map((item) => item.id), ['target'])
  assert.equal(plan.clips.get('target'), serializePathData(clipGeometry(masker).commands))
  assert.deepEqual(plan.errors, [])
})

test('un masque caché par son groupe ne découpe pas, dans l’éditeur aussi', () => {
  const target = object({ id: 'target', mask: { objectId: 'masker' } })
  const masker = object({ id: 'masker', x: 50, y: 50, width: 40, height: 40 })
  const plan = paintPlan(page([target, masker], [group('g', false, [ref('masker')]), ref('target')]))
  assert.equal(plan.clips.has('target'), false)
  assert.deepEqual(plan.objects.map((item) => item.id), ['target'])
})

test('une cible cachée par son groupe libère la forme, dans l’éditeur aussi', () => {
  const target = object({ id: 'target', mask: { objectId: 'masker' } })
  const masker = object({ id: 'masker', x: 50, y: 50, width: 40, height: 40 })
  const plan = paintPlan(page([target, masker], [group('g', false, [ref('target')]), ref('masker')]))
  assert.deepEqual(plan.objects.map((item) => item.id), ['masker'])
  assert.equal(plan.clips.size, 0)
})

test('un masque cassé ne fait pas tomber l’éditeur, mais il le dit', () => {
  const target = object({ id: 'target', mask: { objectId: 'absent' } })
  const plan = paintPlan(page([target]))
  assert.deepEqual(plan.objects.map((item) => item.id), ['target'])
  assert.equal(plan.clips.size, 0)
  assert.equal(plan.errors.length, 1)
  assert.match(plan.errors[0], /Masque introuvable/)
})
