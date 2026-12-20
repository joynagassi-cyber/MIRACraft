import assert from 'node:assert/strict'
import test from 'node:test'
import { Canvas, Image } from 'skia-canvas'
import { createDemoDocument, type CanvasObject } from '../../workspace/model.ts'
import { buildScene } from '../scene/build-scene.ts'
import { renderSceneToPng } from '../scene/render-skia.server.ts'

/** Image de masque : moitié gauche opaque, moitié droite transparente. */
async function halfMaskDataUrl(width: number, height: number): Promise<string> {
  const canvas = new Canvas(width, height)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, width / 2, height)
  return `data:image/png;base64,${(await canvas.toBuffer('png')).toString('base64')}`
}

function sceneWith(objects: CanvasObject[]) {
  const document = createDemoDocument()
  const page = document.pages.find((candidate) => candidate.mode === 'graphic') ?? document.pages[0]
  return buildScene({
    ...document,
    pages: [{ ...page, width: 200, height: 100, dpi: 72, background: '#FFFFFF', objects }],
  })
}

const rect = (id: string, x: number, extra: Partial<CanvasObject> = {}): CanvasObject => ({
  id, name: id, kind: 'rect' as const, x, y: 0, width: 200, height: 100,
  fill: '#FF0000', stroke: 'none', strokeWidth: 0, visible: true, locked: false, ...extra,
})

async function pixel(png: Buffer, x: number, y: number) {
  const image = new Image(png)
  await image.decode()
  const canvas = new Canvas(200, 100)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(image, 0, 0)
  const data = ctx.getImageData(x, y, 1, 1).data
  return { r: data[0], g: data[1], b: data[2], a: data[3] }
}

test('un masque alpha découpe le calque, il ne teinte pas la page', async () => {
  const alphaMask = { imageData: await halfMaskDataUrl(200, 100) }
  const rendered = await renderSceneToPng(sceneWith([rect('bande', 0, { alphaMask })]), { scale: 1 })
  const left = await pixel(rendered.png, 40, 50)
  const right = await pixel(rendered.png, 160, 50)
  assert.ok(left.r > 200 && left.g < 60 && left.b < 60, `gauche attendue rouge, obtenue ${JSON.stringify(left)}`)
  assert.ok(right.r > 200 && right.g > 200 && right.b > 200, `droite attendue blanche (masquée), obtenue ${JSON.stringify(right)}`)
})

test('le masque ne touche pas les autres calques', async () => {
  const alphaMask = { imageData: await halfMaskDataUrl(200, 100) }
  const rendered = await renderSceneToPng(
    sceneWith([
      { ...rect('fond', 0), fill: '#0000FF' },
      rect('bande', 0, { alphaMask }),
    ]),
    { scale: 1 },
  )
  const right = await pixel(rendered.png, 160, 50)
  assert.ok(right.b > 200 && right.r < 60, `droite attendue bleue (fond intact), obtenue ${JSON.stringify(right)}`)
})

test('sans masque, le calque est peint en entier', async () => {
  const rendered = await renderSceneToPng(sceneWith([rect('bande', 0)]), { scale: 1 })
  const right = await pixel(rendered.png, 160, 50)
  assert.ok(right.r > 200 && right.g < 60, `droite attendue rouge, obtenue ${JSON.stringify(right)}`)
})
