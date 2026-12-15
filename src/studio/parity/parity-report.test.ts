import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createRequire } from 'node:module'
import test from 'node:test'
import { loadCanvasKit } from '../scene/render-canvaskit.ts'
import { DejaVuPath } from './font-path.ts'
import {
  GATE_GEOMETRY,
  GATE_TEXT,
  PARITY_FORMATS,
  buildParityReport,
  formatParityMarkdown,
  loadComparisonTypeface,
  hasText,
  probeObjects,
  sceneForFormat,
  serverEngineVersion,
} from './parity-report.ts'

const require = createRequire(import.meta.url)
const wasmPath = join(require.resolve('canvaskit-wasm/package.json'), '..', 'bin', 'canvaskit.wasm')

test('le rapport couvre les trois formats du registre, en taille de livraison', async () => {
  const ck = await loadCanvasKit({ locateFile: () => wasmPath })
  const typeface = loadComparisonTypeface(ck)
  assert.ok(typeface, 'aucune police de comparaison disponible')
  const report = await buildParityReport(ck, { typeface: typeface ?? undefined, fontPath: DejaVuPath })
  assert.equal(report.formats.length, 3)
  assert.deepEqual(report.formats.map((entry) => entry.id), ['poster', 'square', 'banner'])
  for (const entry of report.formats) {
    // Le rendu est fait à la taille de livraison : 2480×3508 reste 2480×3508.
    assert.equal(entry.pixels, entry.width * entry.height)
    assert.notEqual(entry.ratio, null, `${entry.id} n’a pas été mesuré`)
  }
  console.log(formatParityMarkdown(report))
})

test('chaque format applique le seuil correspondant à son contenu', async () => {
  const ck = await loadCanvasKit({ locateFile: () => wasmPath })
  const typeface = loadComparisonTypeface(ck)
  const withText = sceneForFormat(PARITY_FORMATS[1])
  assert.equal(hasText(withText), true)
  const report = await buildParityReport(ck, { formats: [PARITY_FORMATS[1]], typeface: typeface ?? undefined, fontPath: DejaVuPath })
  assert.equal(report.formats[0].gate, GATE_TEXT)
  assert.match(report.formats[0].gateWhy, /texte présent/)

  // Sans texte, le seuil d'origine s'applique : la règle ne s'achète pas un laxisme.
  const shapesOnly = probeObjects(600, 450).filter((object) => object.kind !== 'text')
  const bare = await buildParityReport(ck, {
    formats: [{ id: 'bare', label: 'Sans texte', width: 600, height: 450, dpi: 96 }],
    objects: shapesOnly,
    fontPath: DejaVuPath,
  })
  assert.equal(bare.formats[0].gate, GATE_GEOMETRY)
  assert.equal(hasText(sceneForFormat({ id: 'bare', label: 'Sans texte', width: 600, height: 450, dpi: 96 }, shapesOnly)), false)
})

test('un texte absent côté navigateur est détecté, même si le ratio global reste bas', async () => {
  const ck = await loadCanvasKit({ locateFile: () => wasmPath })
  const format = PARITY_FORMATS[0]
  const withoutTypeface = await buildParityReport(ck, { formats: [format], fontPath: DejaVuPath })
  const entry = withoutTypeface.formats[0]
  // Sans typeface, CanvasKit saute le texte : le rapport doit refuser de conclure.
  assert.equal(entry.structural, 'non-mesuré')
  assert.equal(entry.verdict, 'non-mesuré')
  // Et le ratio seul aurait été trompeur : c'est exactement le défaut corrigé.
  assert.ok(entry.ratio !== null && entry.ratio < 0.02, `ratio ${entry.ratio} : le cas aveugle n’est plus reproduit`)

  const typeface = loadComparisonTypeface(ck)
  const withTypeface = await buildParityReport(ck, { formats: [format], typeface: typeface ?? undefined, fontPath: DejaVuPath })
  const measured = withTypeface.formats[0]
  assert.equal(measured.structural, 'ok', `zones de texte : ${JSON.stringify(measured.textRegions)}`)
  assert.equal(measured.verdict, 'conforme')
  for (const region of measured.textRegions) {
    assert.ok(region.browserInk > 0, `le texte ${region.nodeId} n’est pas rendu côté navigateur`)
    assert.ok((region.delta ?? 1) <= 0.1, `encre ${region.nodeId} : écart ${(region.delta ?? 1) * 100} %`)
  }
})

test('le rapport refuse de conclure quand une vérification manque', async () => {
  const ck = await loadCanvasKit({ locateFile: () => wasmPath })
  const typeface = loadComparisonTypeface(ck)

  // Sans typeface et avec du texte : non mesuré, quel que soit le ratio.
  const noFont = await buildParityReport(ck, { formats: [PARITY_FORMATS[2]], fontPath: DejaVuPath })
  assert.equal(noFont.formats[0].verdict, 'non-mesuré')
  assert.equal(noFont.overall, 'partiel')

  // Avec typeface : le verdict est calculé, pas supposé.
  const measured = (await buildParityReport(ck, { formats: [PARITY_FORMATS[2]], typeface: typeface ?? undefined, fontPath: DejaVuPath })).formats[0]
  assert.notEqual(measured.ratio, null)
  assert.equal(measured.verdict, measured.ratio !== null && measured.ratio <= measured.gate && measured.structural === 'ok' ? 'conforme' : 'hors-seuil')

  // Un format sans texte n'a pas besoin de typeface : il est mesuré quand même.
  const shapesOnly = probeObjects(400, 300).filter((object) => object.kind !== 'text')
  const bare = (await buildParityReport(ck, { formats: [{ id: 'bare', label: 'Sans texte', width: 400, height: 300, dpi: 96 }], objects: shapesOnly, fontPath: DejaVuPath })).formats[0]
  assert.equal(bare.gate, GATE_GEOMETRY)
  assert.notEqual(bare.ratio, null)
  assert.ok(['conforme', 'hors-seuil'].includes(bare.verdict))
})

test('les versions de moteur sont lues dans les paquets, pas recopiées', () => {
  const pkg = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8')) as {
    dependencies: Record<string, string>
  }
  const exact = (spec: string) => spec.replace(/^[^0-9]*/, '')
  const reported = serverEngineVersion()
  assert.ok(reported.includes(exact(pkg.dependencies['skia-canvas'])), `${reported} ne correspond pas à package.json`)
  const browser = buildParityReportVersion()
  assert.ok(browser.includes(exact(pkg.dependencies['canvaskit-wasm'])), `${browser} ne correspond pas à package.json`)
})

function buildParityReportVersion(): string {
  const requireLocal = createRequire(import.meta.url)
  const path = requireLocal.resolve('canvaskit-wasm/package.json')
  const version = (JSON.parse(readFileSync(path, 'utf8')) as { version: string }).version
  return `${version} (canvaskit-wasm)`
}
