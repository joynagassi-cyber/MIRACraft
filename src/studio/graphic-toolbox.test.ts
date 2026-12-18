import assert from 'node:assert/strict'
import test from 'node:test'
import { GRAPHIC_CAPABILITIES } from './graphic-capability.ts'
import { ENGINE_DECISION } from './graphic-engine.ts'
import { PIPELINE, TOOLBOX, blockingStages, sidecarTools, summarizeToolbox, toolsByStage } from './graphic-toolbox.ts'

const stageIds = new Set(PIPELINE.map((stage) => stage.stage))
const capabilityById = new Map(GRAPHIC_CAPABILITIES.map((capability) => [capability.id, capability]))

test('la chaîne du designer est complète : chaque étape a un contrat et un contrôle', () => {
  assert.equal(PIPELINE.length, 10)
  for (const stage of PIPELINE) {
    assert.match(stage.purpose.trim(), /\S.{10,}/, `${stage.stage} sans but`)
    assert.match(stage.input.trim(), /\S/, `${stage.stage} sans contrat d’entrée`)
    assert.match(stage.output.trim(), /\S/, `${stage.stage} sans contrat de sortie`)
    assert.match(stage.gate.trim(), /\S/, `${stage.stage} sans critère de sortie`)
    // Une étape de la chaîne ne peut pas être vide : sinon ce n'est pas une chaîne.
    assert.ok(toolsByStage(stage.stage).length > 0, `${stage.stage} n’a aucun outil`)
  }
  // L'ordre des étapes est celui du travail réel, pas celui du hasard.
  assert.deepEqual(
    PIPELINE.map((stage) => stage.stage),
    ['intention', 'direction', 'assets', 'composition', 'typography', 'image', 'effects', 'color', 'finish', 'export'],
  )
})

test('aucun outil lent ne bloque le rendu', () => {
  const blocking = new Set(blockingStages())
  for (const tool of TOOLBOX) {
    if (blocking.has(tool.stage)) {
      assert.ok(
        tool.mode !== 'sidecar' && tool.mode !== 'external',
        `${tool.id} est ${tool.mode} dans une étape bloquante (${tool.stage})`,
      )
    }
  }
  // Les outils lourds existent, mais uniquement hors boucle de rendu.
  const heavy = sidecarTools().map((tool) => tool.id)
  assert.ok(heavy.length >= 4, `outils hors boucle attendus : ${heavy.join(', ')}`)
  for (const tool of sidecarTools()) {
    assert.ok(['assets', 'export'].includes(tool.stage), `${tool.id} hors boucle mais placé en ${tool.stage}`)
    assert.match(tool.cost, /ms|s\b|Mo|Go/, `${tool.id} n’annonce pas son coût`)
  }
})

test('aucun outil n’existe sans contrôle qualité', () => {
  for (const tool of TOOLBOX) {
    assert.ok(stageIds.has(tool.stage), `${tool.id} dans une étape inconnue`)
    assert.match(tool.gate.trim(), /\S.{15,}/, `${tool.id} sans contrôle vérifiable`)
    assert.match(tool.tech.trim(), /\S/, `${tool.id} sans technologie nommée`)
    assert.match(tool.license.trim(), /\S/, `${tool.id} sans licence`)
    assert.match(tool.need.trim(), /\S/, `${tool.id} sans besoin designer`)
  }
  const ids = new Set(TOOLBOX.map((tool) => tool.id))
  assert.equal(ids.size, TOOLBOX.length)
})

test('chaque capacité P0 est servie par au moins un outil', () => {
  const served = new Set(TOOLBOX.flatMap((tool) => tool.serves))
  const uncovered = GRAPHIC_CAPABILITIES.filter(
    (capability) => capability.priority === 'P0' && !served.has(capability.id),
  ).map((capability) => capability.id)
  assert.deepEqual(uncovered, [], 'des capacités P0 n’ont aucun outil dans la boîte')
})

test('les outils servent des capacités qui existent, et le moteur est bien celui d’ADR-039', () => {
  for (const tool of TOOLBOX) {
    for (const id of tool.serves) {
      assert.ok(capabilityById.has(id), `${tool.id} sert une capacité inconnue : ${id}`)
    }
  }
  assert.equal(ENGINE_DECISION.status, 'adopted')
  const engineTools = TOOLBOX.filter((tool) => tool.mode === 'engine')
  // Le cœur du rendu tourne dans le moteur, pas dans des services externes.
  assert.ok(engineTools.length >= 15, `outils moteur : ${engineTools.length}`)
  assert.ok(engineTools.some((tool) => tool.id === 'image.adjust'))
  assert.ok(engineTools.some((tool) => tool.id === 'type.paragraph'))
  assert.ok(engineTools.some((tool) => tool.id === 'edit.blend'))
})

test('le résumé de la boîte est lisible et ne cache rien', () => {
  const summary = summarizeToolbox()
  assert.deepEqual(summary.toolsWithoutGate, [])
  assert.deepEqual(summary.toolsInBlockingStageWithoutEngine, [])
  assert.equal(summary.stages, 10)
  console.log(
    `\nBoîte à outils : ${summary.tools} outils sur ${summary.stages} étapes · ` +
      `moteur ${summary.byMode.engine} · produit ${summary.byMode['in-process']} · ` +
      `hors boucle ${summary.byMode.sidecar + summary.byMode.offline} · ` +
      `externe ${summary.byMode.external}\n`,
  )
})
