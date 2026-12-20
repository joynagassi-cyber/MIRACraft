import assert from 'node:assert/strict'
import test from 'node:test'
import { cropMarkSegments, hasPrintWork, markSegments, MAX_BLEED, printBoxes, printSpecOf } from './print-spec.ts'

const page = (print?: { bleed: number; margin: number; marks: boolean }) => ({ width: 200, height: 120, print })

test('le fond perdu agrandit la boîte, la marge de sécurité la rétrécit', () => {
  const boxes = printBoxes(page({ bleed: 20, margin: 10, marks: false }))
  assert.deepEqual(boxes.trim, { x: 0, y: 0, width: 200, height: 120 })
  assert.deepEqual(boxes.bleed, { x: -20, y: -20, width: 240, height: 160 })
  assert.deepEqual(boxes.safe, { x: 10, y: 10, width: 180, height: 100 })
})

test('un fond perdu absurde est borné au quart du plus petit côté', () => {
  const boxes = printBoxes(page({ bleed: 1000, margin: 0, marks: false }))
  assert.equal(boxes.bleed.x, -30)
  assert.equal(boxes.bleed.width, 260)
  assert.equal(printSpecOf(page({ bleed: MAX_BLEED + 10, margin: 0, marks: true })).bleed, MAX_BLEED)
})

test('une page sans réglage d’impression ne déclare ni marge ni repère', () => {
  assert.deepEqual(printSpecOf({ width: 10, height: 10 }), { bleed: 0, margin: 0, marks: false })
  assert.equal(hasPrintWork({ width: 10, height: 10 }), false)
  assert.deepEqual(cropMarkSegments({ width: 10, height: 10 }), [])
  assert.equal(hasPrintWork(page({ bleed: 3, margin: 0, marks: false })), true)
})

test('les repères de coupe vivent dans le fond perdu, jamais sur le visuel', () => {
  const segments = cropMarkSegments(page({ bleed: 20, margin: 0, marks: true }))
  assert.equal(segments.length, 8)
  for (const segment of segments) {
    for (const [x, y] of [[segment.x1, segment.y1], [segment.x2, segment.y2]]) {
      const outsideTrim = x < 0 || x > 200 || y < 0 || y > 120
      assert.ok(outsideTrim, `repère sur le visuel : (${x}, ${y})`)
      assert.ok(x >= -20 && x <= 220 && y >= -20 && y <= 140, `repère hors fond perdu : (${x}, ${y})`)
    }
  }
  // Deux traits par coin : un horizontal et un vertical.
  const corner = segments.filter((segment) => (segment.x1 <= 0 && segment.x2 <= 0 && segment.y1 <= 0 && segment.y2 <= 0))
  assert.equal(corner.length, 2)
})

test('sans fond perdu, aucun repère ne peut être dessiné', () => {
  assert.deepEqual(cropMarkSegments(page({ bleed: 0, margin: 10, marks: true })), [])
  assert.deepEqual(markSegments(200, 120, 0), [])
  assert.equal(cropMarkSegments(page({ bleed: 10, margin: 0, marks: false })).length, 0)
})
