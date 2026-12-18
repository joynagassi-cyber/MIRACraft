import assert from 'node:assert/strict'
import test from 'node:test'
import { PARITY_THRESHOLD, PixelDiffError, diffPixels, meetsParity } from './pixel-diff.ts'

function image(width: number, height: number, rgba: [number, number, number, number]): { width: number; height: number; data: Uint8Array } {
  const data = new Uint8Array(width * height * 4)
  for (let index = 0; index < data.length; index += 4) {
    data[index] = rgba[0]
    data[index + 1] = rgba[1]
    data[index + 2] = rgba[2]
    data[index + 3] = rgba[3]
  }
  return { width, height, data }
}

test('deux images identiques donnent un écart nul', () => {
  const left = image(4, 3, [10, 20, 30, 255])
  const diff = diffPixels(left, image(4, 3, [10, 20, 30, 255]))
  assert.equal(diff.ratio, 0)
  assert.equal(diff.changed, 0)
  assert.equal(diff.total, 12)
  assert.equal(diff.maxChannelDelta, 0)
  assert.equal(meetsParity(diff), true)
})

test('un pixel différent sur douze donne un écart mesuré, pas un avis', () => {
  const left = image(4, 3, [10, 20, 30, 255])
  const right = image(4, 3, [10, 20, 30, 255])
  right.data[0] = 200
  const diff = diffPixels(left, right)
  assert.equal(diff.changed, 1)
  assert.equal(diff.ratio, 1 / 12)
  assert.equal(diff.maxChannelDelta, 190)
})

test('la tolérance absorbe l’anticrénelage mais pas une couleur différente', () => {
  const left = image(2, 1, [100, 100, 100, 255])
  const antialiased = image(2, 1, [102, 99, 101, 255])
  assert.equal(diffPixels(left, antialiased, 2).changed, 0)
  const different = image(2, 1, [100, 100, 120, 255])
  assert.equal(diffPixels(left, different, 2).changed, 2)
})

test('le seuil de parité d’ADR-039 est celui qui est appliqué', () => {
  assert.equal(PARITY_THRESHOLD.maxRatio, 0.02)
  const left = image(10, 10, [0, 0, 0, 255])
  const slightly = image(10, 10, [0, 0, 0, 255])
  for (let pixel = 0; pixel < 2; pixel += 1) slightly.data[pixel * 4] = 255
  // 2 pixels sur 100 = 2 % : à la limite, donc encore conforme.
  assert.equal(meetsParity(diffPixels(left, slightly)), true)
  for (let pixel = 2; pixel < 4; pixel += 1) slightly.data[pixel * 4] = 255
  assert.equal(meetsParity(diffPixels(left, slightly)), false)
})

test('des dimensions différentes sont une erreur, pas un écart de 100 %', () => {
  assert.throws(
    () => diffPixels(image(2, 2, [0, 0, 0, 255]), image(3, 2, [0, 0, 0, 255])),
    (error: unknown) => error instanceof PixelDiffError,
  )
  assert.throws(() => diffPixels({ width: 0, height: 0, data: new Uint8Array() }, { width: 0, height: 0, data: new Uint8Array() }), PixelDiffError)
})
