import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import test from 'node:test'
import { FontLibrary } from 'skia-canvas'
import { createDemoDocument } from '../../workspace/model.ts'
import type { CanvasObject } from '../../workspace/model.ts'
import { buildScene } from './build-scene.ts'
import { loadCanvasKit, renderSceneToRgba } from './render-canvaskit.ts'
import { renderSceneToPng } from './render-skia.server.ts'
import { checkTextRegions } from '../parity/parity-report.ts'
import { decodePngToRgba } from '../parity/decode-png.server.ts'
import { DejaVuPath } from '../parity/font-path.ts'
import { TypefaceError, loadTypefaceFromUrl, typefaceFromBytes } from './typeface.ts'

const require = createRequire(import.meta.url)
const wasmPath = join(require.resolve('canvaskit-wasm/package.json'), '..', 'bin', 'canvaskit.wasm')
const embeddedFontPath = join(import.meta.dirname, '../../../engines/mira-engine-figcraft-wasm/fonts/DejaVuSans-subset.ttf')

const FAMILY = 'EmbeddedSans'

/** Scène de démonstration dont la famille de police est épinglée des deux côtés. */
function demoScene() {
  const document = createDemoDocument()
  const page = document.pages[1]
  const objects: CanvasObject[] = page.objects.map((object) =>
    object.kind === 'text' ? { ...object, fontFamily: FAMILY } : object,
  )
  return buildScene({ ...document, pages: [{ ...page, objects }] })
}

function countInk(image: { width: number; height: number; data: Uint8Array | Uint8ClampedArray }, box: { x: number; y: number; width: number; height: number }): number {
  let ink = 0
  for (let y = Math.floor(box.y); y < Math.min(image.height, Math.ceil(box.y + box.height)); y += 1) {
    for (let x = Math.floor(box.x); x < Math.min(image.width, Math.ceil(box.x + box.width)); x += 1) {
      const index = (y * image.width + x) * 4
      if (Math.abs(image.data[index] - 251) + Math.abs(image.data[index + 1] - 252) + Math.abs(image.data[index + 2] - 255) > 60) ink += 1
    }
  }
  return ink
}

test('sans typeface, le texte est sauté et le rendu le déclare au lieu de le taire', async () => {
  const ck = await loadCanvasKit({ locateFile: () => wasmPath })
  const scene = demoScene()
  const rendered = renderSceneToRgba(ck, scene)

  assert.deepEqual(rendered.skippedText.sort(), ['graphic-caption', 'graphic-title'])
  const title = scene.page.nodes.find((node) => node.id === 'graphic-title')
  assert.ok(title, 'le titre de démonstration est absent de la scène')
  assert.equal(countInk(rendered, title), 0, 'un texte a été dessiné sans typeface : la mesure de ce test ne décrit plus le moteur')
})

test('la police embarquée du dépôt rend le texte de la démo, cadre d’encre identique au serveur', async () => {
  assert.ok(existsSync(embeddedFontPath), `police embarquée absente : ${embeddedFontPath}`)
  assert.ok(existsSync(DejaVuPath), `police de référence serveur absente : ${DejaVuPath}`)
  FontLibrary.use(FAMILY, DejaVuPath)

  const ck = await loadCanvasKit({ locateFile: () => wasmPath })
  const typeface = typefaceFromBytes(ck, new Uint8Array(readFileSync(embeddedFontPath)))
  const scene = demoScene()

  const browser = renderSceneToRgba(ck, scene, { typeface })
  assert.deepEqual(browser.skippedText, [], 'le texte a encore été sauté avec la police fournie')

  const server = decodePngToRgba((await renderSceneToPng(scene)).png)
  const regions = checkTextRegions(scene, server, { width: browser.width, height: browser.height, data: browser.data })
  assert.equal(regions.length, 2)
  for (const region of regions) {
    assert.equal(region.status, 'ok', `${region.nodeId} : serveur ${region.serverInk} px, navigateur ${region.browserInk} px`)
  }
})

test('une police illisible échoue explicitement, elle ne rend pas un aperçu vide', async () => {
  const ck = await loadCanvasKit({ locateFile: () => wasmPath })
  assert.throws(() => typefaceFromBytes(ck, new Uint8Array([0, 1, 2, 3])), TypefaceError)
  await assert.rejects(
    loadTypefaceFromUrl(ck, '/police-absente.ttf', async () => ({ ok: false, status: 404, arrayBuffer: async () => new ArrayBuffer(0) })),
    TypefaceError,
  )
})
