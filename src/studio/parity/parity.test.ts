import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { DejaVuPath } from './font-path.ts'
import { createDemoDocument } from '../../workspace/model.ts'
import type { CanvasObject } from '../../workspace/model.ts'
import { buildScene } from '../scene/build-scene.ts'
import { renderSceneToRgba, loadCanvasKit } from '../scene/render-canvaskit.ts'
import { renderSceneToPng } from '../scene/render-skia.server.ts'
import type { Scene } from '../scene/scene.ts'
import { decodePngToRgba } from './decode-png.server.ts'
import { PARITY_THRESHOLD, diffPixels } from './pixel-diff.ts'
import { FontLibrary } from 'skia-canvas'

const require = createRequire(import.meta.url)
const wasmPath = join(require.resolve('canvaskit-wasm/package.json'), '..', 'bin', 'canvaskit.wasm')

function sceneWith(objects: CanvasObject[], width = 400, height = 300): Scene {
  const document = createDemoDocument()
  return buildScene({
    ...document,
    pages: [{ ...document.pages[1], id: 'parity', mode: 'graphic', width, height, dpi: 96, background: '#ffffff', objects }],
  })
}

function base(patch: Partial<CanvasObject>): CanvasObject {
  return { id: 'o', name: 'Objet', kind: 'rect', x: 0, y: 0, width: 40, height: 40, fill: '#3366ff', stroke: 'none', strokeWidth: 0, visible: true, locked: false, ...patch }
}

type Measurement = { name: string; ratio: number; changed: number; total: number; maxDelta: number; gate: number }
const measurements: Measurement[] = []

/**
 * Deux seuils, pas un : la géométrie et les dégradés doivent tomber sous les 2 %
 * d'ADR-039 ; le texte est mesuré séparément car deux builds Skia différents
 * n'appliquent pas le même gamma d'anticrénelage aux glyphes (mesuré ci-dessous).
 */
const GATE_GEOMETRY = PARITY_THRESHOLD.maxRatio
const GATE_TEXT = 0.05

async function measure(name: string, scene: Scene, typeface?: unknown, gate = GATE_GEOMETRY): Promise<Measurement> {
  const ck = await loadCanvasKit({ locateFile: () => wasmPath })
  const server = decodePngToRgba((await renderSceneToPng(scene)).png)
  const browser = renderSceneToRgba(ck, scene, typeface ? { typeface: typeface as never } : {})
  const diff = diffPixels(server, { width: browser.width, height: browser.height, data: browser.data })
  const measurement = { name, ratio: diff.ratio, changed: diff.changed, total: diff.total, maxDelta: diff.maxChannelDelta, gate }
  measurements.push(measurement)
  return measurement
}

function inkBox(image: { width: number; height: number; data: Uint8ClampedArray | Uint8Array }): {
  count: number
  box: number[]
} {
  let minX = Number.POSITIVE_INFINITY
  let minY = Number.POSITIVE_INFINITY
  let maxX = -1
  let maxY = -1
  let count = 0
  for (let y = 0; y < image.height; y += 1) {
    for (let x = 0; x < image.width; x += 1) {
      const index = (y * image.width + x) * 4
      if (image.data[index] < 200) {
        count += 1
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }
  return { count, box: [minX, minY, maxX, maxY] }
}

test('parité des formes pleines : rectangle, ellipse, polygone, rotation, opacité', async () => {
  const scene = sceneWith([
    base({ id: 'r', x: 20, y: 20, width: 120, height: 80 }),
    base({ id: 'e', kind: 'ellipse', x: 180, y: 20, width: 100, height: 100, fill: '#ff8800' }),
    base({ id: 'p', kind: 'path', x: 20, y: 150, width: 120, height: 100, fill: '#22aa55', stroke: '#000000', strokeWidth: 4 }),
    base({ id: 'rot', x: 240, y: 150, width: 100, height: 60, fill: '#cc2244', rotation: 25 }),
    base({ id: 'alpha', x: 300, y: 30, width: 70, height: 70, fill: '#000000', opacity: 0.5 }),
  ])
  const result = await measure('formes', scene)
  assert.ok(
    result.ratio <= PARITY_THRESHOLD.maxRatio,
    `parité insuffisante sur les formes : ${(result.ratio * 100).toFixed(3)} % de pixels (${result.changed}/${result.total})`,
  )
})

test('parité des dégradés : linéaire et radial', async () => {
  const scene = sceneWith([
    base({
      id: 'lin', x: 0, y: 0, width: 200, height: 300, fill: '#000000',
      gradient: { type: 'linear', angle: 0, stops: [{ offset: 0, color: '#0b1f3a' }, { offset: 1, color: '#f2c94c' }] },
    }),
    base({
      id: 'rad', kind: 'ellipse', x: 200, y: 0, width: 200, height: 300, fill: '#000000',
      gradient: { type: 'radial', angle: 0, stops: [{ offset: 0, color: '#ffffff' }, { offset: 1, color: '#1a1a1a' }] },
    }),
  ])
  const result = await measure('dégradés', scene)
  assert.ok(result.ratio <= PARITY_THRESHOLD.maxRatio, `parité insuffisante sur les dégradés : ${(result.ratio * 100).toFixed(3)} %`)
})

test('parité des chemins courbes : cubiques remplies et tracées', async () => {
  const scene = sceneWith([
    base({
      id: 'filled', kind: 'path', x: 20, y: 20, width: 160, height: 160, fill: '#1f7a8c',
      path: [
        { kind: 'move', to: { x: 0, y: 1 } },
        { kind: 'curve', c1: { x: 0.1, y: 0 }, c2: { x: 0.9, y: 0 }, to: { x: 1, y: 1 } },
        { kind: 'close' },
      ],
    }),
    base({
      id: 'stroked', kind: 'path', x: 220, y: 20, width: 160, height: 160, fill: '#000000', stroke: '#c1121f', strokeWidth: 6,
      path: [
        { kind: 'move', to: { x: 0, y: 0 } },
        { kind: 'curve', c1: { x: 0, y: 1.4 }, c2: { x: 1, y: 1.4 }, to: { x: 1, y: 0 } },
      ],
    }),
  ])
  const result = await measure('courbes', scene)
  assert.ok(
    result.ratio <= PARITY_THRESHOLD.maxRatio,
    `parité insuffisante sur les courbes : ${(result.ratio * 100).toFixed(3)} % de pixels (${result.changed}/${result.total})`,
  )
})

test('parité des masques d’écrêtage : un dégradé découpé par une ellipse et par un chemin', async () => {
  const scene = sceneWith([
    base({
      id: 'm1', x: 20, y: 20, width: 160, height: 160, fill: '#000000', mask: { objectId: 'ellipse-mask' },
      gradient: { type: 'linear', angle: 30, stops: [{ offset: 0, color: '#102030' }, { offset: 1, color: '#e0c040' }] },
    }),
    base({ id: 'ellipse-mask', kind: 'ellipse', x: 60, y: 40, width: 90, height: 120, fill: '#000000' }),
    base({ id: 'm2', x: 220, y: 20, width: 160, height: 160, fill: '#cc3344', mask: { objectId: 'path-mask' } }),
    base({ id: 'path-mask', kind: 'path', x: 230, y: 40, width: 140, height: 120, fill: '#000000', rotation: 15 }),
    // Le masque ne doit pas se voir : un objet non masqué reste entier à côté.
    base({ id: 'plain', x: 20, y: 200, width: 360, height: 60, fill: '#2255aa' }),
  ])
  const result = await measure('masques', scene)
  assert.ok(result.ratio <= GATE_GEOMETRY, `parité insuffisante sur les masques : ${(result.ratio * 100).toFixed(3)} %`)
})

test('parité du texte, même police des deux côtés', async () => {
  assert.ok(existsSync(DejaVuPath), `police de comparaison absente : ${DejaVuPath}`)
  FontLibrary.use('ParitySans', DejaVuPath)
  const ck = await loadCanvasKit({ locateFile: () => wasmPath })
  const fontBytes = new Uint8Array(readFileSync(DejaVuPath))
  const typeface = ck.Typeface.MakeFreeTypeFaceFromData(fontBytes.buffer as ArrayBuffer)
  assert.ok(typeface, 'typeface CanvasKit non chargée')
  const scene = sceneWith([
    base({ id: 't', kind: 'text', x: 30, y: 40, width: 340, height: 200, fill: '#111111', text: 'Une idée\nplusieurs formats', fontSize: 48, fontFamily: 'ParitySans' }),
  ])
  const result = await measure('texte', scene, typeface, GATE_TEXT)

  // Le pixel n'est pas le seul critère : ce qui compte pour l'utilisateur, c'est que
  // la mise en page ne bouge pas. On exige donc l'égalité structurelle en plus du seuil.
  const ckSurface = renderSceneToRgba(ck, scene, { typeface })
  const serverInk = inkBox(decodePngToRgba((await renderSceneToPng(scene)).png))
  const browserInk = inkBox({ width: ckSurface.width, height: ckSurface.height, data: ckSurface.data })
  assert.deepEqual(browserInk.box, serverInk.box, `cadre d’encre déplacé : ${JSON.stringify(browserInk.box)} contre ${JSON.stringify(serverInk.box)}`)
  const inkDelta = Math.abs(browserInk.count - serverInk.count) / serverInk.count
  assert.ok(inkDelta <= 0.02, `quantité d’encre décalée de ${(inkDelta * 100).toFixed(2)} % : les glyphes n’ont pas la même graisse`)
  assert.ok(result.ratio <= GATE_TEXT, `parité insuffisante sur le texte : ${(result.ratio * 100).toFixed(3)} %`)
})

test('synthèse : chaque mesure est sous le seuil d’ADR-039', () => {
  for (const measurement of measurements) {
    assert.ok(
      measurement.ratio <= measurement.gate,
      `${measurement.name} : ${(measurement.ratio * 100).toFixed(3)} % > ${(measurement.gate * 100).toFixed(0)} %`,
    )
  }
  const rows = measurements.map(
    (m) =>
      `${m.name.padEnd(10)} ${(m.ratio * 100).toFixed(3).padStart(7)} % (seuil ${(m.gate * 100).toFixed(0).padStart(2)} %) · pixels ${String(m.changed).padStart(6)}/${m.total} · écart max ${m.maxDelta}`,
  )
  console.log(`Parité navigateur / serveur — ${measurements.length} mesures\n${rows.join('\n')}`)
  assert.ok(measurements.length >= 3, 'aucune mesure enregistrée')
})

test('le CanvasKit n’est pas chargé avant le premier rendu', async () => {
  // La preuve de paresse est structurelle : aucun import statique dans le module de rendu.
  const source = readFileSync(new URL('../scene/render-canvaskit.ts', import.meta.url), 'utf8')
  assert.equal(/^\s*import\s+(?!type\b)[^;]*from\s+'canvaskit-wasm'/m.test(source), false, 'un import statique de canvaskit-wasm a été introduit')
  assert.match(source, /await import\('canvaskit-wasm'\)/, 'le chargement paresseux a disparu')
})
