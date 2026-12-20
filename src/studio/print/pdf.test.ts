import assert from 'node:assert/strict'
import test from 'node:test'
import { unzlibSync } from 'fflate'
import { Canvas } from 'skia-canvas'
import { createDemoDocument, type ArtboardPage, type CanvasObject } from '../../workspace/model.ts'
import { buildScene } from '../scene/build-scene.ts'
import { renderSceneToRaster } from '../scene/render-skia.server.ts'
import { pathFromPoints } from '../scene/path.ts'
import { pageToPdf, pointsPerUnit } from './pdf.ts'

async function halfMaskDataUrl(width: number, height: number): Promise<string> {
  const canvas = new Canvas(width, height)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, width / 2, height)
  return `data:image/png;base64,${(await canvas.toBuffer('png')).toString('base64')}`
}

async function printablePage(): Promise<ArtboardPage> {
  const document = createDemoDocument()
  const base = document.pages.find((candidate) => candidate.mode === 'graphic')!
  const objects: CanvasObject[] = [
    {
      id: 'degrade', name: 'Dégradé', kind: 'rect', x: 0, y: 0, width: 100, height: 100,
      fill: '#000000', stroke: 'none', strokeWidth: 0, visible: true, locked: false,
      gradient: { type: 'linear', angle: 90, stops: [{ offset: 0, color: '#0000FF' }, { offset: 1, color: '#FF0000' }] },
    },
    {
      id: 'bande', name: 'Bande masquée', kind: 'rect', x: 100, y: 0, width: 100, height: 100,
      fill: '#FF0000', stroke: 'none', strokeWidth: 0, visible: true, locked: false,
      alphaMask: { imageData: await halfMaskDataUrl(100, 100) },
    },
    {
      id: 'chemin', name: 'Chemin', kind: 'path', x: 20, y: 60, width: 40, height: 20,
      fill: '#00FF00', stroke: 'none', strokeWidth: 0, visible: true, locked: false,
      path: pathFromPoints([{ x: 0, y: 1 }, { x: 0.5, y: 0 }, { x: 1, y: 1 }]),
    },
  ]
  return { ...base, id: 'page-print', width: 200, height: 100, dpi: 72, background: '#FFFFFF', print: { bleed: 10, margin: 6, marks: true }, objects }
}

type PdfObject = { number: number; dict: string; data: Uint8Array | null }

/** Lecture séquentielle : on avance de `/Length` octets, jamais d'un `indexOf('endobj')` (le binaire peut en contenir). */
function readObjects(bytes: Uint8Array): PdfObject[] {
  const text = Buffer.from(bytes).toString('latin1')
  const objects: PdfObject[] = []
  const header = /(\d+) 0 obj\n/g
  let match: RegExpExecArray | null
  while ((match = header.exec(text))) {
    const number = Number(match[1])
    const start = match.index + match[0].length
    const streamAt = text.indexOf('stream\n', start)
    const endAt = text.indexOf('endobj', start)
    if (streamAt !== -1 && streamAt < endAt) {
      const dict = text.slice(start, streamAt)
      const length = Number(/\/Length (\d+)/.exec(dict)?.[1])
      const dataStart = streamAt + 'stream\n'.length
      objects.push({ number, dict, data: bytes.subarray(dataStart, dataStart + length) })
      header.lastIndex = dataStart + length
    } else {
      objects.push({ number, dict: text.slice(start, endAt), data: null })
      header.lastIndex = endAt
    }
  }
  return objects
}

async function pdfOf(page: ArtboardPage) {
  const scene = buildScene({ ...createDemoDocument(), pages: [page] })
  const raster = await renderSceneToRaster(scene, { bleed: 10 })
  const bytes = pageToPdf(page, { raster, title: page.name })
  return { bytes, raster }
}

const pixel = (rgba: Uint8ClampedArray | Uint8Array, width: number, x: number, y: number) => {
  const index = (y * width + x) * 4
  return [rgba[index], rgba[index + 1], rgba[index + 2], rgba[index + 3]]
}

test('les pixels du PDF sont ceux du rendu : masque, dégradé et chemin y survivent', async () => {
  const page = await printablePage()
  const { bytes, raster } = await pdfOf(page)
  const objects = readObjects(bytes)
  const image = objects.find((object) => object.dict.includes('/Subtype /Image') && object.dict.includes('/DeviceRGB'))
  const mask = objects.find((object) => object.dict.includes('/Subtype /Image') && object.dict.includes('/DeviceGray'))
  assert.ok(image?.data && mask?.data, 'flux image ou masque alpha absent du PDF')
  assert.match(image.dict, /\/Width 220 \/Height 120/)

  const rgb = unzlibSync(image.data)
  const alpha = unzlibSync(mask.data)
  assert.equal(rgb.length, 220 * 120 * 3)
  assert.equal(alpha.length, 220 * 120)

  const at = (x: number, y: number) => {
    const index = (y * 220 + x) * 3
    return [rgb[index], rgb[index + 1], rgb[index + 2]]
  }
  // Coordonnées : le raster inclut 10 px de fond perdu de chaque côté.
  const [topR, topG, topB] = at(10 + 50, 10 + 5)
  const [bottomR, bottomG, bottomB] = at(10 + 50, 10 + 95)
  assert.ok(topB > 200 && topR < 60, `haut du dégradé attendu bleu, obtenu ${topR},${topG},${topB}`)
  assert.ok(bottomR > 200 && bottomB < 60, `bas du dégradé attendu rouge, obtenu ${bottomR},${bottomG},${bottomB}`)

  const [maskR, maskG, maskB] = at(10 + 120, 10 + 50)
  const [cutR, cutG, cutB] = at(10 + 180, 10 + 50)
  assert.ok(maskR > 200 && maskG < 60, `zone masquée opaque attendue rouge, obtenue ${maskR},${maskG},${maskB}`)
  assert.ok(cutR > 200 && cutG > 200 && cutB > 200, `zone masquée transparente attendue blanche, obtenue ${cutR},${cutG},${cutB}`)

  const [pathR, pathG, pathB] = at(10 + 40, 10 + 75)
  assert.ok(pathG > 200 && pathR < 60, `intérieur du chemin attendu vert, obtenu ${pathR},${pathG},${pathB}`)

  // Le fond perdu est du fond de page, pas du blanc transparent.
  assert.deepEqual(Array.from(alpha.slice(0, 1)), [255])
  assert.deepEqual(pixel(raster.rgba, raster.width, 2, 2), [255, 255, 255, 255])
  assert.deepEqual(at(2, 2), [255, 255, 255])

  // Chaque pixel du PDF est celui du rendu : rien n'est ré-encodé ni décalé.
  for (let y = 0; y < 120; y += 7) {
    for (let x = 0; x < 220; x += 7) {
      const expected = pixel(raster.rgba, 220, x, y)
      assert.deepEqual(at(x, y), expected.slice(0, 3), `pixel (${x},${y}) différent`)
      assert.equal(alpha[y * 220 + x], expected[3])
    }
  }
})

test('les boîtes du PDF disent le format de coupe et le fond perdu, en points', async () => {
  const page = await printablePage()
  const { bytes } = await pdfOf(page)
  const text = Buffer.from(bytes).toString('latin1')
  assert.equal(pointsPerUnit(page), 1)
  assert.match(text, /\/MediaBox \[0 0 220 120\]/)
  assert.match(text, /\/TrimBox \[10 10 210 110\]/)
  assert.match(text, /\/BleedBox \[0 0 220 120\]/)

  // 300 dpi : un pixel vaut 72/300 point.
  const highDpi = { ...page, dpi: 300 }
  assert.equal(pointsPerUnit(highDpi), 72 / 300)
  const high = await pdfOf(highDpi)
  const highText = Buffer.from(high.bytes).toString('latin1')
  assert.match(highText, /\/MediaBox \[0 0 52\.8 28\.8\]/)
  assert.match(highText, /\/TrimBox \[2\.4 2\.4 50\.4 26\.4\]/)
})

test('les repères de coupe sont des traits vectoriels, pas des pixels', async () => {
  const page = await printablePage()
  const { bytes } = await pdfOf(page)
  const content = readObjects(bytes).find((object) => object.number === 4)
  const text = Buffer.from(bytes).toString('latin1')
  assert.ok(content, 'objet de contenu absent')
  const stream = text.slice(text.indexOf('4 0 obj'), text.indexOf('endstream', text.indexOf('4 0 obj')))
  assert.equal((stream.match(/ l S/g) ?? []).length, 8, `8 traits attendus, ${(stream.match(/ l S/g) ?? []).length} trouvés`)
  assert.match(stream, /0 0 0 RG/)
  assert.match(stream, /0\.25 w/)
})

test('le PDF est déterministe : mêmes octets pour la même page', async () => {
  const page = await printablePage()
  const first = await pdfOf(page)
  const second = await pdfOf(page)
  assert.deepEqual(Array.from(first.bytes), Array.from(second.bytes))
})

test('la table xref pointe sur les vrais débuts d’objet', async () => {
  const page = await printablePage()
  const { bytes } = await pdfOf(page)
  const text = Buffer.from(bytes).toString('latin1')
  assert.ok(text.startsWith('%PDF-1.4'))
  assert.ok(text.trimEnd().endsWith('%%EOF'))
  const xrefAt = Number(/startxref\n(\d+)/.exec(text)?.[1])
  assert.equal(text.slice(xrefAt, xrefAt + 4), 'xref')
  const rows = [...text.slice(xrefAt).matchAll(/^(\d{10}) 00000 n $/gm)].map((row) => Number(row[1]))
  assert.equal(rows.length, 7)
  rows.forEach((offset, index) => {
    assert.equal(text.slice(offset, offset + `${index + 1} 0 obj`.length), `${index + 1} 0 obj`, `xref ${index + 1} faux`)
  })
})

test('un raster incohérent est refusé, pas embarqué à moitié', async () => {
  const page = await printablePage()
  assert.throws(() => pageToPdf(page, { raster: { width: 10, height: 10, rgba: new Uint8Array(10) } }), /incohérent/i)
  assert.throws(() => pageToPdf(page, { raster: { width: 0, height: 0, rgba: new Uint8Array(0) } }), /vide/i)
})
