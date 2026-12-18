import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import {
  ENGINE_DECISION,
  ENGINE_KEEPS,
  ENGINE_SUPERSEDES,
  GRAPHIC_ENGINES,
  engineById,
  recommendedEngine,
  wasmAllowed,
  wasmProhibitionReason,
} from './graphic-engine.ts'

test('aucun moteur n’est présenté comme complet', () => {
  assert.ok(GRAPHIC_ENGINES.length >= 6)
  for (const engine of GRAPHIC_ENGINES) {
    assert.ok(engine.provides.length > 0, `${engine.id} ne dit pas ce qu’il apporte`)
    // Un moteur sans limites déclarées est un argument commercial, pas une revue.
    assert.ok(engine.gaps.length > 0, `${engine.id} n’avoue aucune limite`)
    assert.match(engine.license, /\S/, `${engine.id} sans licence`)
    assert.match(engine.repository, /\S/, `${engine.id} sans dépôt de référence`)
    assert.match(engine.why.trim(), /\S.{20,}/, `${engine.id} sans justification`)
  }
  const ids = new Set(GRAPHIC_ENGINES.map((engine) => engine.id))
  assert.equal(ids.size, GRAPHIC_ENGINES.length)
})

test('un seul moteur est recommandé, et il est mesuré', () => {
  const recommended = GRAPHIC_ENGINES.filter((engine) => engine.verdict === 'recommended')
  assert.equal(recommended.length, 1)
  assert.equal(recommendedEngine()?.id, 'skia')
  // On ne recommande pas un moteur sur promesse : chaque avantage décisif est mesuré ici.
  const measured = recommended[0].measurements ?? []
  assert.ok(measured.length >= 6, `mesures insuffisantes : ${measured.length}`)
  for (const measurement of measured) {
    assert.match(measurement.method, /\S/, `${measurement.label} sans méthode reproductible`)
    assert.match(measurement.value, /\S/, `${measurement.label} sans valeur`)
  }
  const labels = measured.map((item) => item.label).join(' | ')
  for (const expected of ['WASM', 'PDF', 'Texte', 'Rendu']) {
    assert.ok(labels.includes(expected), `la mesure « ${expected} » manque`)
  }
})

test('les limites mesurées de Skia sont écrites, pas contournées', () => {
  const skia = engineById('skia')
  assert.ok(skia)
  const gaps = skia.gaps.join(' | ')
  // Les trois faits qui coûtent cher s’ils sont oubliés.
  assert.match(gaps, /WASM/)
  assert.match(gaps, /CMJN/)
  assert.match(gaps, /PDF\/X/)
  // Et le remplacement de la pile est explicite.
  assert.deepEqual([...ENGINE_SUPERSEDES].sort(), ['@resvg/resvg-js', 'fontkit', 'pdfkit', 'subset-font'])
  assert.ok(ENGINE_KEEPS.some((item) => item.startsWith('sharp')))
})

test('la décision moteur n’est pas prise par une dépendance', () => {
  if (ENGINE_DECISION.status === 'adopted') {
    // Adopter Skia exige un ADR écrit : le test refuse une bascule silencieuse.
    const adr = join(import.meta.dirname, '..', '..', 'docs', 'miracraft', 'architecture', 'v1.7', 'adr', `${ENGINE_DECISION.adr}.md`)
    assert.ok(existsSync(adr), `${ENGINE_DECISION.adr} doit exister avant toute adoption WASM`)
    assert.equal(wasmAllowed(), true)
  } else {
    assert.equal(wasmAllowed(), false, 'le WASM reste interdit tant que la décision est en attente')
  }
  // Le refus du WASM doit renvoyer à la décision, pas à une humeur.
  assert.match(wasmProhibitionReason(), /ADR-039/)
  console.log(
    `\nMoteur : ${recommendedEngine()?.name} recommandé · décision ${ENGINE_DECISION.status} (${ENGINE_DECISION.adr})\n` +
      `WASM autorisé : ${wasmAllowed()} · ${GRAPHIC_ENGINES.length} moteurs comparés ` +
      `(${GRAPHIC_ENGINES.filter((engine) => engine.verdict === 'viable').length} viables, ` +
      `${GRAPHIC_ENGINES.filter((engine) => engine.verdict === 'current').length} en place)\n`,
  )
})
