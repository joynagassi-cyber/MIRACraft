import assert from 'node:assert/strict'
import test from 'node:test'
import { createDemoDocument } from '../../workspace/model.ts'
import type { CanvasObject, GraphicDocument } from '../../workspace/model.ts'
import { decodePngToRgba } from '../parity/decode-png.server.ts'
import { diffPixels } from '../parity/pixel-diff.ts'
import { buildScene } from './build-scene.ts'
import type { Scene } from './scene.ts'
import { renderSceneAtPageDpi, renderSceneToPng } from './render-skia.server.ts'

function sceneWith(objects: CanvasObject[], background = '#ffffff'): Scene {
  const document = createDemoDocument()
  const graphic = document.pages[1]
  return buildScene({
    ...document,
    pages: [{ ...graphic, id: 'page-render', mode: 'graphic', width: 200, height: 120, dpi: 96, background, objects }],
  })
}

function pixelAt(png: Uint8Array, x: number, y: number): number[] {
  const image = decodePngToRgba(png)
  const index = (y * image.width + x) * 4
  return Array.from(image.data.slice(index, index + 4))
}

test('le rendu serveur produit un PNG à la taille de la page, sans navigateur', async () => {
  const scene = sceneWith([])
  const rendered = await renderSceneToPng(scene)
  assert.equal(rendered.width, 200)
  assert.equal(rendered.height, 120)
  assert.ok(rendered.png.length > 100, `PNG trop petit : ${rendered.png.length} octets`)
  const image = decodePngToRgba(rendered.png)
  assert.equal(image.width, 200)
  assert.equal(image.height, 120)
})

test('le rendu serveur respecte le DPI de la page', async () => {
  const scene: Scene = { ...sceneWith([]), page: { ...sceneWith([]).page, dpi: 300 } }
  const rendered = await renderSceneAtPageDpi(scene)
  // 300/96 = 3,125 : la page 200×120 sort en 625×375.
  assert.equal(rendered.width, 625)
  assert.equal(rendered.height, 375)
  assert.equal(rendered.scale, 300 / 96)
})

test('le fond, les formes et l’opacité changent réellement les pixels', async () => {
  const empty = await renderSceneToPng(sceneWith([], '#ffffff'))
  assert.deepEqual(pixelAt(empty.png, 5, 5), [255, 255, 255, 255])

  const filled = await renderSceneToPng(
    sceneWith([
      { id: 'bg', name: 'Fond', kind: 'rect', x: 0, y: 0, width: 200, height: 120, fill: '#ff0000', stroke: 'none', strokeWidth: 0, visible: true, locked: false },
    ]),
  )
  assert.deepEqual(pixelAt(filled.png, 5, 5), [255, 0, 0, 255])

  const half = await renderSceneToPng(
    sceneWith([
      { id: 'bg', name: 'Fond', kind: 'rect', x: 0, y: 0, width: 200, height: 120, fill: '#000000', stroke: 'none', strokeWidth: 0, visible: true, locked: false, opacity: 0.5 },
    ]),
  )
  const [r] = pixelAt(half.png, 5, 5)
  assert.ok(r > 110 && r < 145, `opacité 0,5 mal appliquée : composante rouge ${r}`)

  // Un objet invisible ne doit rien changer.
  const hidden = await renderSceneToPng(
    sceneWith([
      { id: 'bg', name: 'Fond', kind: 'rect', x: 0, y: 0, width: 200, height: 120, fill: '#ff0000', stroke: 'none', strokeWidth: 0, visible: false, locked: false },
    ]),
  )
  assert.equal(diffPixels(decodePngToRgba(empty.png), decodePngToRgba(hidden.png)).changed, 0)
})

test('deux rendus de la même scène sont identiques : la sortie est déterministe', async () => {
  const scene = sceneWith([
    { id: 'a', name: 'Forme', kind: 'ellipse', x: 20, y: 20, width: 80, height: 60, fill: '#3366ff', stroke: '#000000', strokeWidth: 3, visible: true, locked: false, rotation: 15 },
  ])
  const first = await renderSceneToPng(scene)
  const second = await renderSceneToPng(scene)
  assert.equal(first.png.length, second.png.length)
  assert.equal(diffPixels(decodePngToRgba(first.png), decodePngToRgba(second.png)).changed, 0)
  // Octet pour octet : aucune métadonnée volatile dans le PNG produit.
  assert.ok(first.png.equals(second.png), 'les deux rendus diffèrent au niveau des octets')
})

test('un dégradé linéaire est interpolé, pas remplacé par une couleur unie', async () => {
  const scene = sceneWith([
    {
      id: 'g', name: 'Dégradé', kind: 'rect', x: 0, y: 0, width: 200, height: 120, fill: '#000000', stroke: 'none', strokeWidth: 0, visible: true, locked: false,
      gradient: { type: 'linear', angle: 0, stops: [{ offset: 0, color: '#000000' }, { offset: 1, color: '#ffffff' }] },
    },
  ])
  const rendered = await renderSceneToPng(scene)
  const [left] = pixelAt(rendered.png, 2, 60)
  const [right] = pixelAt(rendered.png, 197, 60)
  assert.ok(left < 40, `bord gauche trop clair : ${left}`)
  assert.ok(right > 215, `bord droit trop sombre : ${right}`)
})

test('un document sans page est refusé avant tout appel au moteur', () => {
  const document: GraphicDocument = { ...createDemoDocument(), pages: [] }
  assert.throws(() => buildScene(document), /aucune page/i)
})

test('le fond perdu agrandit la toile et prolonge le fond, les repères restent dans la marge', async () => {
  const scene = sceneWith([], '#3366ff')
  const plain = await renderSceneToPng(scene, { bleed: 20 })
  assert.equal(plain.width, 240)
  assert.equal(plain.height, 160)
  const plainImage = decodePngToRgba(plain.png)
  const plainPixel = (x: number, y: number) => Array.from(plainImage.data.slice((y * plainImage.width + x) * 4, (y * plainImage.width + x) * 4 + 4))
  // Le fond perdu est du fond de page, pas du blanc : une coupe à 3 mm ne révèle rien.
  assert.deepEqual(plainPixel(2, 2), [51, 102, 255, 255])
  assert.deepEqual(plainPixel(239, 159), [51, 102, 255, 255])

  const marked = await renderSceneToPng(scene, { bleed: 20, marks: true })
  const markedImage = decodePngToRgba(marked.png)
  const markedPixel = (x: number, y: number) => Array.from(markedImage.data.slice((y * markedImage.width + x) * 4, (y * markedImage.width + x) * 4 + 4))
  const onMark = markedPixel(2, 20)
  assert.ok(onMark[0] < 128 && onMark[1] < 128 && onMark[2] < 128, `repère attendu sombre, obtenu ${onMark}`)
  // Le visuel n'est pas touché par les repères.
  assert.deepEqual(markedPixel(120, 80), [51, 102, 255, 255])
})
