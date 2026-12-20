import assert from 'node:assert/strict'
import test from 'node:test'
import { Canvas, Image } from 'skia-canvas'
import { createDemoDocument, type CanvasObject } from '../../workspace/model.ts'
import { parseGraphicDocument } from '../graphic-document.ts'
import { buildScene } from '../scene/build-scene.ts'
import { renderSceneToPng } from '../scene/render-skia.server.ts'
import { MAX_ADJUSTMENTS, applyAdjustments, validateAdjustments } from './adjustments.ts'

function pixels(values: Array<[number, number, number, number]>): Uint8ClampedArray {
  return Uint8ClampedArray.from(values.flat())
}

function sceneWith(objects: CanvasObject[]) {
  const document = createDemoDocument()
  const page = document.pages.find((candidate) => candidate.mode === 'graphic') ?? document.pages[0]
  return buildScene({
    ...document,
    pages: [{ ...page, width: 200, height: 100, dpi: 72, background: '#FFFFFF', objects }],
  })
}

const rect = (id: string, extra: Partial<CanvasObject> = {}): CanvasObject => ({
  id, name: id, kind: 'rect' as const, x: 0, y: 0, width: 200, height: 100,
  fill: '#FF0000', stroke: 'none', strokeWidth: 0, visible: true, locked: false, ...extra,
})

async function halfMaskDataUrl(width: number, height: number): Promise<string> {
  const canvas = new Canvas(width, height)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, width / 2, height)
  return `data:image/png;base64,${(await canvas.toBuffer('png')).toString('base64')}`
}

async function pixel(png: Buffer, x: number, y: number) {
  const image = new Image(png)
  await image.decode()
  const canvas = new Canvas(200, 100)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(image, 0, 0)
  const data = ctx.getImageData(x, y, 1, 1).data
  return { r: data[0], g: data[1], b: data[2], a: data[3] }
}

test('l’exposition éclaircit en lumière linéaire, pas en sRGB', () => {
  const data = pixels([[128, 128, 128, 255]])
  applyAdjustments(data, [{ kind: 'exposure', stops: 1 }])
  // 128 sRGB vaut 0,216 en linéaire ; ×2 donne 0,432, soit ≈ 176 sRGB. Un ×2 en sRGB saturerait à 255.
  assert.ok(data[0] > 165 && data[0] < 190, `attendu ≈ 176, obtenu ${data[0]}`)
})

test('la saturation à −1 ramène chaque canal à la luminance', () => {
  const data = pixels([[255, 0, 0, 255]])
  applyAdjustments(data, [{ kind: 'saturation', amount: -1 }])
  assert.equal(data[0], data[1])
  assert.equal(data[1], data[2])
  assert.ok(Math.abs(data[0] - 54) <= 1, `luminance Rec. 709 attendue ≈ 54, obtenue ${data[0]}`)
})

test('les niveaux ramènent le point noir à zéro et le point blanc à 255', () => {
  const data = pixels([[64, 128, 200, 255]])
  applyAdjustments(data, [{ kind: 'levels', black: 0.3, white: 0.5, gamma: 1 }])
  assert.equal(data[0], 0, `64 est sous le point noir, obtenu ${data[0]}`)
  assert.equal(data[2], 255, `200 est au-dessus du point blanc, obtenu ${data[2]}`)
})

test('la pile de réglages est une liste ordonnée : contraste puis niveaux ≠ niveaux puis contraste', () => {
  const contrastThenLevels = pixels([[100, 100, 100, 255]])
  applyAdjustments(contrastThenLevels, [
    { kind: 'contrast', amount: 0.5 },
    { kind: 'levels', black: 0.2, white: 1, gamma: 1 },
  ])
  const levelsThenContrast = pixels([[100, 100, 100, 255]])
  applyAdjustments(levelsThenContrast, [
    { kind: 'levels', black: 0.2, white: 1, gamma: 1 },
    { kind: 'contrast', amount: 0.5 },
  ])
  assert.notEqual(contrastThenLevels[0], levelsThenContrast[0], 'l’ordre de la pile n’a pas d’effet')
})

test('un réglage ne touche pas l’alpha : un pixel transparent reste transparent', () => {
  const data = pixels([[255, 0, 0, 0]])
  applyAdjustments(data, [{ kind: 'saturation', amount: -1 }, { kind: 'exposure', stops: 2 }])
  assert.equal(data[3], 0)
})

test('une courbe tonale interpole entre ses points, plate au-delà', () => {
  const data = pixels([[0, 64, 128, 255]])
  applyAdjustments(data, [
    { kind: 'curve', points: [{ x: 0, y: 0 }, { x: 0.5, y: 0.75 }, { x: 1, y: 1 }] },
  ])
  assert.equal(data[0], 0)
  assert.ok(Math.abs(data[1] - 96) <= 1, `64 attendu ≈ 96, obtenu ${data[1]}`)
  assert.ok(Math.abs(data[2] - 192) <= 1, `128 attendu ≈ 192, obtenu ${data[2]}`)
  assert.equal(data[3], 255)
})

test('un réglage invalide est refusé avec ses valeurs', () => {
  const exposure = validateAdjustments([{ kind: 'exposure', stops: 42 }])
  assert.equal(!exposure.ok && exposure.reason, 'OUT_OF_RANGE')
  assert.match(!exposure.ok ? exposure.message : '', /42/)

  const levels = validateAdjustments([{ kind: 'levels', black: 0.6, white: 0.4, gamma: 1 }])
  assert.equal(!levels.ok && levels.reason, 'OUT_OF_RANGE')

  const curve = validateAdjustments([{ kind: 'curve', points: [{ x: 0, y: 0 }, { x: 0, y: 1 }] }])
  assert.equal(!curve.ok && curve.reason, 'INVALID_CURVE')

  const brokenPoint = validateAdjustments([{ kind: 'curve', points: [null, { x: 1, y: 1 }] }])
  assert.equal(!brokenPoint.ok && brokenPoint.reason, 'OUT_OF_RANGE')

  assert.equal(validateAdjustments('nope').ok, false)
  const tooMany = Array.from({ length: MAX_ADJUSTMENTS + 1 }, () => ({ kind: 'contrast', amount: 0 }))
  assert.equal(validateAdjustments(tooMany).ok, false)
})

test('les réglages ne touchent que leur calque, pas le fond', async () => {
  const rendered = await renderSceneToPng(
    sceneWith([
      { ...rect('fond'), fill: '#0000FF' },
      rect('bande', { width: 100, adjust: [{ kind: 'saturation', amount: -1 }] }),
    ]),
    { scale: 1 },
  )
  const left = await pixel(rendered.png, 40, 50)
  const right = await pixel(rendered.png, 160, 50)
  assert.ok(left.r === left.g && left.g === left.b && left.r < 120, `gauche attendue grise, obtenue ${JSON.stringify(left)}`)
  assert.ok(right.b > 200 && right.r < 60, `droite attendue bleue (fond intact), obtenue ${JSON.stringify(right)}`)
})

test('un réglage et un masque se composent dans le même calque, sans déborder', async () => {
  const rendered = await renderSceneToPng(
    sceneWith([
      rect('bande', {
        alphaMask: { imageData: await halfMaskDataUrl(200, 100) },
        adjust: [{ kind: 'saturation', amount: -1 }],
      }),
    ]),
    { scale: 1 },
  )
  const left = await pixel(rendered.png, 40, 50)
  const right = await pixel(rendered.png, 160, 50)
  assert.ok(
    Math.abs(left.r - left.g) <= 1 && Math.abs(left.g - left.b) <= 1 && left.r < 120,
    `gauche attendue grise (réglée puis masquée), obtenue ${JSON.stringify(left)}`,
  )
  assert.ok(right.r > 200 && right.g > 200 && right.b > 200, `droite attendue blanche (masquée), obtenue ${JSON.stringify(right)}`)
})

test('rouvrir le document après sauvegarde redonne exactement le même rendu', async () => {
  const document = createDemoDocument()
  const page = document.pages.find((candidate) => candidate.mode === 'graphic') ?? document.pages[0]
  const saved = {
    ...document,
    pages: [
      {
        ...page,
        width: 120,
        height: 80,
        dpi: 72,
        background: '#FFFFFF',
        objects: [
          rect('photo', {
            width: 120,
            height: 80,
            adjust: [
              { kind: 'exposure', stops: 0.5 },
              { kind: 'contrast', amount: 0.2 },
              { kind: 'levels', black: 0.1, white: 0.95, gamma: 1.1 },
              { kind: 'curve', points: [{ x: 0, y: 0.05 }, { x: 0.5, y: 0.55 }, { x: 1, y: 0.95 }] },
              { kind: 'saturation', amount: -0.4 },
            ],
          }),
        ],
      },
    ],
  }
  const before = JSON.stringify(saved.pages[0].objects[0])
  const reopened = parseGraphicDocument(JSON.parse(JSON.stringify(saved)), 'projet-reglages')
  assert.ok(reopened, 'le document réglé doit rester dans le schéma')
  assert.deepEqual(reopened.pages[0].objects[0].adjust, saved.pages[0].objects[0].adjust)

  const first = await renderSceneToPng(buildScene(saved), { scale: 1 })
  const second = await renderSceneToPng(buildScene(reopened), { scale: 1 })
  assert.ok(first.png.equals(second.png), 'les octets du rendu diffèrent après réouverture')
  assert.equal(JSON.stringify(saved.pages[0].objects[0]), before, 'le rendu a réécrit le document')
})
