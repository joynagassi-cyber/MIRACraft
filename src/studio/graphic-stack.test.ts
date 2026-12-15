import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import { GRAPHIC_CAPABILITIES } from './graphic-capability.ts'
import { ENGINE_PACKAGES } from './graphic-engine.ts'
import {
  ALLOWED_LICENSES,
  FORBIDDEN_PACKAGES,
  GRAPHIC_STACK,
  RUNTIME_DEPENDENCIES,
  STACK_BUDGET,
  adoptedPackages,
  stackFor,
  summarizeStack,
} from './graphic-stack.ts'

const packageJson = JSON.parse(readFileSync(join(import.meta.dirname, '..', '..', 'package.json'), 'utf8')) as {
  dependencies: Record<string, string>
}

const capabilityById = new Map(GRAPHIC_CAPABILITIES.map((capability) => [capability.id, capability]))

test('toute capacité P0 a une décision technologique, et chaque entrée vise une capacité existante', () => {
  const decided = new Set(GRAPHIC_STACK.map((entry) => entry.capability))
  for (const entry of GRAPHIC_STACK) {
    assert.ok(capabilityById.has(entry.capability), `${entry.capability} n’existe pas dans le contrat de capacité`)
  }
  const missing = GRAPHIC_CAPABILITIES.filter((capability) => capability.priority === 'P0' && !decided.has(capability.id))
  assert.deepEqual(missing.map((capability) => capability.id), [], 'des capacités P0 n’ont aucune décision technologique')
})

test('une brique adoptée nomme sa version, sa licence, et reste dans le budget', () => {
  for (const entry of adoptedPackages()) {
    assert.ok(entry.package, `${entry.capability} adoptée sans paquet nommé`)
    assert.match(entry.version ?? '', /^\d+\.\d+\.\d+/, `${entry.package} adopté sans version épinglable`)
    assert.ok(ALLOWED_LICENSES.includes(entry.license as (typeof ALLOWED_LICENSES)[number]), `${entry.package} : licence ${entry.license} hors politique`)
    assert.equal(FORBIDDEN_PACKAGES[entry.package!], undefined, `${entry.package} est pourtant dans la liste interdite`)
    assert.ok(entry.why.trim().length > 40, `${entry.package} adopté sans justification utilisable`)
  }
  const summary = summarizeStack()
  assert.ok(
    summary.browserAdoptions <= STACK_BUDGET.browserAdoptions,
    `${summary.browserAdoptions} dépendances navigateur : budget de ${STACK_BUDGET.browserAdoptions}`,
  )
  // Un seul moteur WASM entre dans le runtime, et il est nommé par ADR-039.
  const enginePackages = new Set(ENGINE_PACKAGES.map((item) => item.package))
  const wasm = adoptedPackages().filter((entry) => /wasm|canvaskit/i.test(entry.package ?? ''))
  const notDeclared = wasm.map((entry) => entry.package!).filter((name) => !enginePackages.has(name))
  assert.deepEqual(notDeclared, [], 'bundle WASM hors décision moteur')
})

test('aucune dépendance d’exécution n’existe sans décision écrite', () => {
  const declared = Object.keys(packageJson.dependencies)
  const documented = Object.keys(RUNTIME_DEPENDENCIES)
  const undocumented = declared.filter((name) => !documented.includes(name))
  assert.deepEqual(undocumented, [], 'dépendances installées sans verdict : elles doivent passer par RUNTIME_DEPENDENCIES')
  const ghosts = documented.filter((name) => !declared.includes(name))
  assert.deepEqual(ghosts, [], 'verdicts documentés pour des paquets qui ne sont plus installés')
  for (const [name, value] of Object.entries(RUNTIME_DEPENDENCIES)) {
    assert.ok(['keep', 'watch', 'remove'].includes(value.verdict), `${name} sans verdict valide`)
    assert.ok(value.why.trim().length > 20, `${name} sans justification`)
  }
})

test('les refus technologiques sont écrits et motivés', () => {
  for (const entry of GRAPHIC_STACK) {
    for (const alternative of entry.alternatives ?? []) {
      assert.ok(alternative.why.trim().length > 20, `${alternative.name} écarté sans raison`)
    }
  }
  // Trois refus structurent la pile : ils ne doivent pas disparaître en silence.
  const rejected = GRAPHIC_STACK.flatMap((entry) => entry.alternatives ?? []).filter((item) => item.verdict === 'rejected')
  for (const name of ['fabric', 'ghostscript', 'pdf-lib', 'pdfkit', '@resvg/resvg-js']) {
    assert.ok(rejected.some((item) => item.name === name), `${name} devrait figurer parmi les refus motivés`)
  }
})

test('le résumé de pile reste lisible et n’oublie aucune capacité', () => {
  const summary = summarizeStack()
  assert.deepEqual(summary.undocumentedCapabilities, [])
  assert.equal(summary.decided, GRAPHIC_CAPABILITIES.length)
  assert.ok(summary.adopted > 0 && summary.adopted <= 6, `adoptions : ${summary.adopted}`)
  assert.deepEqual(summary.dependenciesToRemove.sort(), ['@grida/canvas-wasm', 'three'])
  assert.equal(stackFor('out.raster')[0]?.package, 'skia-canvas')
  // Les capacités fournies par le moteur ne doivent pas réclamer un second paquet.
  const engineEntries = GRAPHIC_STACK.filter((entry) => entry.decision === 'engine')
  assert.ok(engineEntries.length >= 4, `capacités moteur : ${engineEntries.length}`)
  for (const entry of engineEntries) {
    assert.ok(entry.package && ENGINE_PACKAGES.some((item) => item.package === entry.package), `${entry.capability} sans paquet moteur`)
  }
  console.log(
    `\nPile Graphic : ${summary.decided}/${summary.capabilities} capacités tranchées · ` +
      `${summary.inHouse} maison · ${summary.adopted} briques adoptées ` +
      `(${summary.browserAdoptions} navigateur, ${summary.nodeAdoptions} serveur, ${summary.sidecarAdoptions} sidecar) · ` +
      `${summary.deferred} reportées\nÀ retirer : ${summary.dependenciesToRemove.join(', ')}\n`,
  )
})
