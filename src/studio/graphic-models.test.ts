import assert from 'node:assert/strict'
import test from 'node:test'
import {
  GRAPHIC_MODELS,
  approvedModelFor,
  modelsForTask,
  summarizeModels,
} from './graphic-models.ts'
import { TOOLBOX } from './graphic-toolbox.ts'

test('chaque modèle déclare la licence de ses poids, distincte de celle du paquet', () => {
  for (const model of GRAPHIC_MODELS) {
    assert.match(model.packageLicense.trim(), /\S/, `${model.id} sans licence de paquet`)
    assert.match(model.weightsLicense.trim(), /\S/, `${model.id} sans licence de poids`)
    assert.match(model.datasetProvenance.trim(), /\S/, `${model.id} sans provenance de données`)
    assert.match(model.why.trim(), /\S.{30,}/, `${model.id} sans justification écrite`)
  }
  // La distinction est le cœur du sujet : au moins un modèle doit illustrer
  // « code libre, poids non commercial ».
  const divergent = GRAPHIC_MODELS.filter(
    (model) => model.status === 'rejected' && model.weightsLicense.includes('CC'),
  )
  assert.ok(divergent.length > 0, 'aucun cas code/poids divergents n’est documenté')
})

test('aucun modèle n’est approuvé sans empreinte épinglée', () => {
  for (const model of GRAPHIC_MODELS) {
    if (model.status === 'approved') {
      assert.match(model.pinnedSha256 ?? '', /^[0-9a-f]{64}$/, `${model.id} approuvé sans SHA-256`)
    }
  }
  assert.deepEqual(summarizeModels().approvedWithoutHash, [])
  // Et on ne prétend pas avoir approuvé ce qui ne l'est pas.
  assert.ok(
    GRAPHIC_MODELS.every((model) => model.status !== 'approved' || model.pinnedSha256),
    'un modèle approuvé n’a pas d’empreinte',
  )
})

test('aucun modèle par défaut : le détourage ne peut pas tirer un modèle implicite', () => {
  const cutout = modelsForTask('cutout')
  assert.ok(cutout.length >= 2)
  // Le modèle non commercial est explicitement rejeté, donc impossible à sélectionner par défaut.
  const nonCommercial = cutout.find((model) => model.id === 'bria-rmbg')
  assert.equal(nonCommercial?.status, 'rejected')
  assert.match(nonCommercial?.weightsLicense ?? '', /CC BY-NC/)
  // Et le repli libre existe, même s'il n'est pas encore approuvé.
  assert.ok(cutout.some((model) => model.id === 'u2net' && model.weightsLicense.startsWith('Apache')))
})

test('un outil hors boucle qui dépend d’un modèle non approuvé déclare un repli', () => {
  const byId = new Map(GRAPHIC_MODELS.map((model) => [model.id, model]))
  const withModel = TOOLBOX.filter((tool) => tool.model)
  assert.ok(withModel.length >= 5, `outils avec modèle : ${withModel.length}`)
  for (const tool of withModel) {
    const model = byId.get(tool.model!)
    assert.ok(model, `${tool.id} référence un modèle inconnu : ${tool.model}`)
    if (model.status !== 'approved') {
      assert.ok(tool.fallback && tool.fallback.trim().length > 20, `${tool.id} dépend de ${model.id} sans repli utilisable`)
    }
  }
  // Aucun modèle approuvé aujourd'hui : c'est l'état réel, et il est assumé.
  for (const task of ['cutout', 'inpaint'] as const) {
    assert.equal(approvedModelFor(task), undefined)
  }
})

test('le résumé du registre dit la vérité sur ce qui est bloqué', () => {
  const summary = summarizeModels()
  assert.equal(summary.total, GRAPHIC_MODELS.length)
  assert.deepEqual(summary.withoutWeightsLicense, [])
  assert.ok(summary.byStatus.rejected >= 2, 'les modèles non commerciaux doivent être rejetés')
  assert.ok(summary.byStatus.blocked >= 2, 'les licences incertaines doivent être bloquées')
  assert.equal(summary.tasksWithoutApprovedModel.length, 5)
  console.log(
    `\nModèles : ${summary.total} · approuvés ${summary.byStatus.approved} · à épingler ${summary.byStatus['pending-vendor']} · ` +
      `bloqués ${summary.byStatus.blocked} · rejetés ${summary.byStatus.rejected}\n` +
      `Tâches sans modèle approuvé : ${summary.tasksWithoutApprovedModel.join(', ')}\n`,
  )
})
