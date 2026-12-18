import assert from 'node:assert/strict'
import test from 'node:test'
import { flattenPath, parsePathData } from './path.ts'
import { deleteAnchor, insertAnchor, moveAnchor, moveHandle, pathAnchors } from './path-editor.ts'

test('les points d’ancrage exposent leurs poignées entrantes et sortantes', () => {
  const anchors = pathAnchors(parsePathData('M 0 0 C 0 50 50 100 100 100 L 200 100'))
  assert.equal(anchors.length, 3)
  assert.deepEqual(anchors[0].point, { x: 0, y: 0 })
  assert.equal(anchors[0].handleIn, null, 'le départ n’a pas de poignée entrante')
  assert.deepEqual(anchors[0].handleOut, { x: 0, y: 50 }, 'la première poignée est sortante')
  assert.deepEqual(anchors[1].point, { x: 100, y: 100 })
  assert.deepEqual(anchors[1].handleIn, { x: 50, y: 100 })
  assert.equal(anchors[1].handleOut, null, 'une droite n’a pas de poignée')
})

test('déplacer un point emporte ses deux poignées, sans toucher aux autres', () => {
  const commands = parsePathData('M 0 0 C 0 50 50 100 100 100 C 150 100 200 50 200 0')
  const moved = moveAnchor(commands, 1, { x: 10, y: -5 })
  assert.deepEqual(moved[1], { kind: 'curve', c1: { x: 0, y: 50 }, c2: { x: 60, y: 95 }, to: { x: 110, y: 95 } })
  assert.deepEqual(moved[2], { kind: 'curve', c1: { x: 160, y: 95 }, c2: { x: 200, y: 50 }, to: { x: 200, y: 0 } }, 'la poignée sortante suit')
  assert.deepEqual(commands[1], { kind: 'curve', c1: { x: 0, y: 50 }, c2: { x: 50, y: 100 }, to: { x: 100, y: 100 } }, 'l’original est intact')
})

test('déplacer une poignée ne déplace pas le point', () => {
  const commands = parsePathData('M 0 0 C 0 50 50 100 100 100')
  const out = moveHandle(commands, 0, 'out', { x: 20, y: 60 })
  assert.deepEqual(out[1], { kind: 'curve', c1: { x: 20, y: 60 }, c2: { x: 50, y: 100 }, to: { x: 100, y: 100 } })
  const inbound = moveHandle(commands, 1, 'in', { x: 40, y: 90 })
  assert.deepEqual(inbound[1], { kind: 'curve', c1: { x: 0, y: 50 }, c2: { x: 40, y: 90 }, to: { x: 100, y: 100 } })
  assert.deepEqual(moveHandle(commands, 1, 'out', { x: 0, y: 0 }), commands, 'pas de poignée sortante : rien ne bouge')
})

test('insérer un point sur une cubique ne change pas la courbe', () => {
  const commands = parsePathData('M 0 0 C 0 100 100 100 100 0')
  const before = flattenPath(commands, 64)[0]
  const { commands: after, anchorIndex } = insertAnchor(commands, 1, 0.5)
  assert.equal(after.length, 3)
  assert.equal(anchorIndex, 1)
  assert.equal(after[1].kind, 'curve')
  const points = flattenPath(after, 32)[0]
  // Le point inséré est sur la courbe d'origine : c'est exactement le milieu de l'échantillon.
  const middle = before[32]
  const inserted = points[32]
  assert.ok(Math.abs(middle.x - inserted.x) < 1e-9 && Math.abs(middle.y - inserted.y) < 1e-9, `${inserted.x},${inserted.y}`)
  // Et la courbe reste la même : chaque extrémité est conservée.
  assert.deepEqual(points[0], before[0])
  assert.ok(Math.abs(points[points.length - 1].x - before[before.length - 1].x) < 1e-9)
})

test('insérer un point sur une ligne garde les extrémités', () => {
  const commands = parsePathData('M 0 0 L 100 0')
  const { commands: after } = insertAnchor(commands, 1, 0.25)
  assert.deepEqual(after, [
    { kind: 'move', to: { x: 0, y: 0 } },
    { kind: 'line', to: { x: 25, y: 0 } },
    { kind: 'line', to: { x: 100, y: 0 } },
  ])
})

test('supprimer un point reconnecte la chaîne', () => {
  const commands = parsePathData('M 0 0 L 50 0 L 100 0 L 150 0')
  const after = deleteAnchor(commands, 2)
  assert.deepEqual(after, [
    { kind: 'move', to: { x: 0, y: 0 } },
    { kind: 'line', to: { x: 50, y: 0 } },
    { kind: 'line', to: { x: 150, y: 0 } },
  ])
  // Une courbe après un moveto : la retirer ne laisse aucune poignée orpheline côté départ.
  const curves = parsePathData('M 0 0 C 0 50 50 100 100 100 C 150 100 200 50 200 0')
  assert.deepEqual(deleteAnchor(curves, 1), [
    { kind: 'move', to: { x: 0, y: 0 } },
    { kind: 'curve', c1: { x: 150, y: 100 }, c2: { x: 200, y: 50 }, to: { x: 200, y: 0 } },
  ])
  // Supprimer le dernier point d'un chemin ouvert le termine au point précédent.
  assert.deepEqual(deleteAnchor(curves, 2), [
    { kind: 'move', to: { x: 0, y: 0 } },
    { kind: 'curve', c1: { x: 0, y: 50 }, c2: { x: 50, y: 100 }, to: { x: 100, y: 100 } },
  ])
  // Supprimer un point dont le prédécesseur est une courbe la remplace par une droite.
  const middle = parsePathData('M 0 0 C 0 50 50 100 100 100 C 150 100 200 50 200 0 C 250 0 250 0 250 0')
  assert.deepEqual(deleteAnchor(middle, 2), [
    { kind: 'move', to: { x: 0, y: 0 } },
    { kind: 'line', to: { x: 250, y: 0 } },
  ], 'les deux voisins se rejoignent par une droite')
})

test('un indice invalide ne modifie rien', () => {
  const commands = parsePathData('M 0 0 L 10 10')
  assert.deepEqual(moveAnchor(commands, 99, { x: 1, y: 1 }), commands)
  assert.deepEqual(moveHandle(commands, 99, 'in', { x: 1, y: 1 }), commands)
  assert.deepEqual(deleteAnchor(commands, 99), commands)
  assert.deepEqual(insertAnchor(commands, 0, 0.5).commands, commands, 'un moveto n’est pas un segment')
  assert.deepEqual(insertAnchor(commands, 5, 0.5).commands, commands)
})
