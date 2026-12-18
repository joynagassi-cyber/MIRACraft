import assert from 'node:assert/strict'
import test from 'node:test'
import { createDemoDocument, type ArtboardPage, type CanvasObject } from '../../workspace/model.ts'
import { countGroups, createGroup, layerObjectIds, layerTree, pageObjects, pruneLayers, removeFromLayers, remapLayerIds } from './layers.ts'

function object(id: string): CanvasObject {
  return { id, name: id, kind: 'rect', x: 0, y: 0, width: 10, height: 10, fill: '#000000', stroke: 'none', strokeWidth: 0, visible: true, locked: false }
}

function page(objects: CanvasObject[], layers?: ArtboardPage['layers']): ArtboardPage {
  return { id: 'p', name: 'Page', mode: 'graphic', width: 100, height: 100, unit: 'px', dpi: 96, background: '#ffffff', objects, layers }
}

test('un document sans arbre se lit comme un seul calque, dans l’ordre des objets', () => {
  const value = page([object('a'), object('b'), object('c')])
  assert.deepEqual(layerObjectIds(layerTree(value)), ['a', 'b', 'c'])
  assert.deepEqual(pageObjects(value).map((item) => item.id), ['a', 'b', 'c'])
  assert.equal(countGroups(layerTree(value)), 1)
})

test('l’ordre de peinture suit l’arbre, profondeur d’abord, pas l’ordre du tableau', () => {
  const value = page([object('a'), object('b'), object('c')], [
    { kind: 'object', id: 'c' },
    { kind: 'group', id: 'g', name: 'Groupe', visible: true, locked: false, children: [{ kind: 'object', id: 'a' }, { kind: 'object', id: 'b' }] },
  ])
  assert.deepEqual(pageObjects(value).map((item) => item.id), ['c', 'a', 'b'])
})

test('un groupe masqué retire tout son sous-arbre du rendu', () => {
  const value = page([object('a'), object('b')], [
    { kind: 'group', id: 'g', name: 'Masqué', visible: false, locked: false, children: [{ kind: 'object', id: 'a' }] },
    { kind: 'object', id: 'b' },
  ])
  assert.deepEqual(pageObjects(value).map((item) => item.id), ['b'])
})

test('un objet absent de l’arbre reste peint : une référence perdue n’efface pas un dessin', () => {
  const value = page([object('a'), object('orphelin')], [{ kind: 'object', id: 'a' }])
  assert.deepEqual(pageObjects(value).map((item) => item.id), ['a', 'orphelin'])
})

test('grouper prend la place du premier objet groupé et garde l’ordre relatif', () => {
  const value = page([object('a'), object('b'), object('c'), object('d')])
  const grouped = createGroup(value, { id: 'g1', name: 'Groupe 1', objectIds: ['b', 'c'] })
  assert.deepEqual(layerObjectIds(layerTree(grouped)), ['a', 'b', 'c', 'd'])
  const root = layerTree(grouped)[0]
  assert.equal(root.kind, 'group')
  if (root.kind !== 'group') return
  assert.deepEqual(root.children.map((node) => node.kind === 'group' ? node.id : node.id), ['a', 'g1', 'd'])
})

test('grouper des objets non contigus les rapproche, sans toucher aux autres', () => {
  const value = page([object('a'), object('b'), object('c'), object('d')])
  const grouped = createGroup(value, { id: 'g1', name: 'Groupe 1', objectIds: ['a', 'c'] })
  assert.deepEqual(layerObjectIds(layerTree(grouped)), ['a', 'c', 'b', 'd'])
})

test('grouper un identifiant inconnu ne change rien, grouper zéro objet non plus', () => {
  const value = page([object('a')])
  assert.equal(createGroup(value, { id: 'g', name: 'G', objectIds: [] }), value)
  assert.equal(createGroup(value, { id: 'g', name: 'G', objectIds: ['absent'] }), value)
})

test('retirer un objet de l’arbre laisse les autres groupes intacts', () => {
  const value = page([object('a'), object('b')], [
    { kind: 'group', id: 'g1', name: 'G1', visible: true, locked: false, children: [{ kind: 'object', id: 'a' }] },
    { kind: 'group', id: 'g2', name: 'G2', visible: true, locked: false, children: [{ kind: 'object', id: 'b' }] },
  ])
  const next = removeFromLayers(value, ['a'])
  assert.deepEqual(layerObjectIds(layerTree(next)), ['b'])
  assert.equal(next.layers?.length, 1)
})

test('élaguer supprime les références orphelines et le calque vide', () => {
  const value = page([object('a')], [
    { kind: 'group', id: 'g1', name: 'G1', visible: true, locked: false, children: [{ kind: 'object', id: 'a' }, { kind: 'object', id: 'disparu' }] },
    { kind: 'group', id: 'g2', name: 'G2', visible: true, locked: false, children: [{ kind: 'object', id: 'disparu2' }] },
  ])
  const next = pruneLayers(value)
  assert.deepEqual(layerObjectIds(layerTree(next)), ['a'])
  assert.equal(next.layers?.length, 1)
})

test('dupliquer une page réécrit les références vers les nouveaux identifiants', () => {
  const value = page([object('a'), object('b')], [
    { kind: 'group', id: 'g', name: 'G', visible: true, locked: false, children: [{ kind: 'object', id: 'a' }, { kind: 'object', id: 'b' }] },
  ])
  const mapping = new Map([['a', 'a2'], ['b', 'b2']])
  const remapped = remapLayerIds(value.layers ?? [], mapping)
  assert.deepEqual(layerObjectIds(remapped), ['a2', 'b2'])
  assert.equal(remapped[0].kind === 'group' ? remapped[0].id : '', 'g')
})

test('le document de démonstration garde son ordre de peinture une fois passé par l’arbre', () => {
  const demo = createDemoDocument()
  for (const item of demo.pages) {
    assert.deepEqual(pageObjects(item).map((entry) => entry.id), item.objects.map((entry) => entry.id))
  }
})
