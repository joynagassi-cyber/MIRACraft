import assert from 'node:assert/strict'
import test from 'node:test'
import { cropGeometry } from './crop.ts'

const image = { width: 2000, height: 1000 }
const box = { x: 10, y: 20, width: 400, height: 400 }

test('le recadrage est exprimé dans l’image source, pas dans le cadre', () => {
  const a = cropGeometry({ image, crop: { x: 0.25, y: 0, width: 0.5, height: 1 }, box })
  const b = cropGeometry({ image, crop: { x: 0.25, y: 0, width: 0.5, height: 1 }, box: { ...box, width: 900, height: 300 } })
  assert.equal(a.ok, true)
  assert.equal(b.ok, true)
  if (!a.ok || !b.ok) return
  assert.deepEqual(a.source, { x: 500, y: 0, width: 1000, height: 1000 })
  assert.deepEqual(b.source, a.source)
  assert.deepEqual(b.clip, { x: 10, y: 20, width: 900, height: 300 })
})

test('une image sans recadrage remplit la boîte en cover, sans déformation', () => {
  const geometry = cropGeometry({ image, box })
  assert.equal(geometry.ok, true)
  if (!geometry.ok) return
  assert.deepEqual(geometry.source, { x: 0, y: 0, width: 2000, height: 1000 })
  assert.equal(geometry.destination.width / geometry.destination.height, 2)
  assert.ok(geometry.destination.width >= box.width - 1e-9)
  assert.ok(geometry.destination.height >= box.height - 1e-9)
  assert.deepEqual(geometry.clip, box)
})

test('le cadrage demandé survit au changement de proportions de la boîte', () => {
  const portrait = cropGeometry({ image, crop: { x: 0, y: 0, width: 0.3, height: 1 }, box: { x: 0, y: 0, width: 300, height: 900 } })
  assert.equal(portrait.ok, true)
  if (!portrait.ok) return
  assert.deepEqual(portrait.source, { x: 0, y: 0, width: 600, height: 1000 })
  assert.equal(portrait.destination.width / portrait.destination.height, 0.6)
  const contain = cropGeometry({ image, crop: { x: 0, y: 0, width: 0.3, height: 1 }, box, fit: 'contain' })
  assert.equal(contain.ok, true)
  if (!contain.ok) return
  assert.ok(contain.destination.width <= box.width + 1e-9 && contain.destination.height <= box.height + 1e-9)
})

test('un recadrage hors de l’image est refusé avec ses bornes', () => {
  const outside = cropGeometry({ image, crop: { x: 0.8, y: 0, width: 0.4, height: 1 }, box })
  assert.equal(outside.ok, false)
  assert.equal(!outside.ok && outside.reason, 'EMPTY_REGION')
  assert.match(!outside.ok ? outside.message : '', /débordant/)
  const negative = cropGeometry({ image, crop: { x: -0.1, y: 0, width: 0.5, height: 1 }, box })
  assert.equal(!negative.ok && negative.reason, 'OUT_OF_BOUNDS')
})

test('le rendu serveur ne peint que la région gardée, pixel par pixel', async () => {
  const { Canvas, Image } = await import('skia-canvas')
  const { renderSceneToPng } = await import('../scene/render-skia.server.ts')
  const { buildScene } = await import('../scene/build-scene.ts')
  const { createDemoDocument } = await import('../../workspace/model.ts')

  // Image témoin 100 × 100 : moitié gauche rouge, moitié droite bleue.
  const source = new Canvas(100, 100)
  const ctx = source.getContext('2d')
  ctx.fillStyle = '#FF0000'
  ctx.fillRect(0, 0, 50, 100)
  ctx.fillStyle = '#0000FF'
  ctx.fillRect(50, 0, 50, 100)
  const dataUrl = `data:image/png;base64,${(await source.toBuffer('png')).toString('base64')}`

  const document = createDemoDocument()
  const page = document.pages.find((candidate) => candidate.mode === 'graphic') ?? document.pages[0]
  const scene = buildScene({
    ...document,
    pages: [{
      ...page, width: 200, height: 200, dpi: 72, background: '#FFFFFF',
      objects: [{
        id: 'photo', name: 'Photo', kind: 'image' as const, x: 0, y: 0, width: 200, height: 200,
        fill: '#000000', stroke: 'none', strokeWidth: 0, visible: true, locked: false,
        imageData: dataUrl, crop: { x: 0.5, y: 0, width: 0.5, height: 1 },
      }],
    }],
  })
  const rendered = await renderSceneToPng(scene, { scale: 1 })
  const image = new Image(rendered.png)
  await image.decode()
  const out = new Canvas(200, 200)
  const octx = out.getContext('2d')
  octx.drawImage(image, 0, 0)
  const pixels = octx.getImageData(0, 0, 200, 200).data
  const sample = (x: number, y: number) => {
    const index = (y * 200 + x) * 4
    return { r: pixels[index], g: pixels[index + 1], b: pixels[index + 2] }
  }
  const left = sample(40, 100)
  const right = sample(160, 100)
  assert.ok(right.b > 200 && right.r < 60, `droite attendue bleue, obtenue ${JSON.stringify(right)}`)
  assert.ok(left.b > 200 && left.r < 60, `gauche attendue bleue (recadrage), obtenue ${JSON.stringify(left)}`)
})
