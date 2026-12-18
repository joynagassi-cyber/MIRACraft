import assert from 'node:assert/strict'
import test from 'node:test'
import type { PathCommand } from '../../workspace/model.ts'
import {
  PathParseError,
  flattenPath,
  mapPath,
  parsePathData,
  pathBounds,
  pathFromPoints,
  pathIsClosed,
  pathSubpaths,
  pathToBox,
  pathToUnit,
  scalePath,
  serializePathData,
  translatePath,
} from './path.ts'

const round = (value: number) => Math.round(value * 1e9) / 1e9

test('un chemin SVG se relit à l’identique, absolu, relatif et implicite compris', () => {
  const samples = [
    'M 0 0 L 100 0 L 100 100 Z',
    'M10,10 l80,0 0,80 -80,0 z',
    'M 0 0 C 0 50 50 100 100 100 S 200 50 200 0',
    'M 0 0 Q 50 100 100 0 T 200 0',
    'M 0 0 H 100 V 100 h -50 v -50',
    'M 0 0 10 10 20 20',
  ]
  for (const data of samples) {
    const parsed = parsePathData(data)
    const serialized = serializePathData(parsed)
    assert.deepEqual(parsePathData(serialized), parsed, `aller-retour instable pour « ${data} »`)
    assert.equal(serializePathData(parsePathData(serialized)), serialized, 'la sérialisation doit être stable')
  }
})

test('les raccourcis S et T reflètent la poignée précédente', () => {
  const smooth = parsePathData('M 0 0 C 0 50 50 100 100 100 S 200 50 200 0')
  const curve = smooth[2]
  assert.equal(curve.kind, 'curve')
  if (curve.kind !== 'curve') return
  // Le second point de contrôle est explicite, le premier est le reflet du précédent.
  assert.deepEqual(curve.c2, { x: 200, y: 50 })
  assert.deepEqual(curve.c1, { x: 150, y: 100 })
  assert.deepEqual(curve.to, { x: 200, y: 0 })

  const quadratic = parsePathData('M 0 0 Q 50 100 100 0 T 200 0')
  const second = quadratic[2]
  assert.equal(second.kind, 'quad')
  if (second.kind !== 'quad') return
  assert.deepEqual(second.c, { x: 150, y: -100 })
})

test('les arcs sont refusés explicitement, avec leur position', () => {
  assert.throws(
    () => parsePathData('M 0 0 A 10 10 0 0 1 20 20'),
    (error: unknown) => error instanceof PathParseError && error.position === 6,
  )
  assert.throws(() => parsePathData('M 0 0 X 1 1'), PathParseError)
  assert.throws(() => parsePathData('L 0 0'), PathParseError, 'un chemin doit commencer par M')
})

test('la boîte d’un chemin est exacte, pas l’enveloppe des poignées', () => {
  const commands = parsePathData('M 0 0 C 0 200 100 200 100 0')
  const bounds = pathBounds(commands)
  assert.equal(bounds.x, 0)
  assert.equal(bounds.width, 100)
  // Le sommet réel d'une telle courbe est à 3/4 de la hauteur des poignées, pas à 200.
  assert.ok(Math.abs(bounds.height - 150) < 1e-9, `hauteur ${bounds.height}`)
  assert.deepEqual(pathBounds([]), { x: 0, y: 0, width: 0, height: 0 })
})

test('une quadratique convertie en cubique décrit la même courbe', () => {
  const quad = parsePathData('M 0 0 Q 50 100 100 0')
  const [subpath] = pathSubpaths(quad)
  const segment = subpath.segments[0]
  for (const t of [0.1, 0.25, 0.5, 0.75, 0.9]) {
    const quadPoint = {
      x: (1 - t) * (1 - t) * 0 + 2 * (1 - t) * t * 50 + t * t * 100,
      y: (1 - t) * (1 - t) * 0 + 2 * (1 - t) * t * 100 + t * t * 0,
    }
    const cubicPoint = {
      x: cubicAt(0, segment.c1.x, segment.c2.x, segment.to.x, t),
      y: cubicAt(0, segment.c1.y, segment.c2.y, segment.to.y, t),
    }
    assert.ok(Math.hypot(quadPoint.x - cubicPoint.x, quadPoint.y - cubicPoint.y) < 1e-9, `t=${t}`)
  }
})

test('l’aplatissement reste sur la courbe, et la fermeture est un segment réel', () => {
  const commands = parsePathData('M 0 0 C 0 100 100 100 100 0 Z')
  const [polyline] = flattenPath(commands, 8)
  for (const point of polyline) {
    assert.ok(point.y >= -1e-9 && point.y <= 75 + 1e-9, `point hors de la courbe : ${point.y}`)
  }
  const [subpath] = pathSubpaths(commands)
  assert.equal(subpath.closed, true)
  assert.equal(subpath.segments.length, 2, 'le retour au départ est un segment explicite')
  assert.deepEqual(subpath.segments[1].to, { x: 0, y: 0 })
})

test('un chemin importé, normalisé puis reprojeté, retrouve ses coordonnées', () => {
  const imported = parsePathData('M 120 80 C 160 20 240 20 280 80 Q 200 160 120 80 Z')
  const { path, box } = pathToUnit(imported)
  assert.deepEqual(box, pathBounds(imported))
  const projected = pathToBox(path, box)
  const flattenA = flattenPath(imported, 32)[0]
  const flattenB = flattenPath(projected, 32)[0]
  assert.equal(flattenA.length, flattenB.length)
  flattenA.forEach((point, index) => {
    assert.ok(Math.abs(point.x - flattenB[index].x) < 1e-9, `x ${point.x} vs ${flattenB[index].x}`)
    assert.ok(Math.abs(point.y - flattenB[index].y) < 1e-9, `y ${point.y} vs ${flattenB[index].y}`)
  })
})

test('les transformations sont exactes et ne dépendent pas de l’ordre', () => {
  const commands = parsePathData('M 0 0 L 10 0 L 10 10 Z')
  const moved = translatePath(commands, 5, -5)
  assert.deepEqual(moved[1], { kind: 'line', to: { x: 15, y: -5 } })
  const scaled = scalePath(commands, 2, 3)
  assert.deepEqual(scaled[2], { kind: 'line', to: { x: 20, y: 30 } })
  const mapped = mapPath(commands, (point) => ({ x: point.y, y: point.x }))
  assert.deepEqual(mapped[1], { kind: 'line', to: { x: 0, y: 10 } })
})

test('la sérialisation est canonique : ni -0, ni exposant, ni précision flottante', () => {
  const commands: PathCommand[] = [
    { kind: 'move', to: { x: -0, y: 0.1 + 0.2 } },
    { kind: 'line', to: { x: 1e-7, y: 1000000 } },
  ]
  const serialized = serializePathData(commands)
  assert.equal(serialized, 'M 0 0.3 L 0 1000000')
  assert.equal(pathIsClosed(commands), false)
  assert.equal(pathIsClosed(pathFromPoints([{ x: 0, y: 0 }, { x: 1, y: 1 }])), true)
  assert.equal(round(Number.parseFloat('0.3')), 0.3)
})

function cubicAt(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const mt = 1 - t
  return mt * mt * mt * p0 + 3 * mt * mt * t * p1 + 3 * mt * t * t * p2 + t * t * t * p3
}
