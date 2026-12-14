import assert from 'node:assert/strict'
import test from 'node:test'
import { createBrandSystemFromLegacy } from '../studio/brand-system.ts'
import { createDemoDocument } from '../workspace/model.ts'
import {
  ProductModelError,
  createEmptyProductProject,
  validateProductProject,
  type ProductProjectV1,
} from './product-model.ts'
import { createDemoProductProject } from './product-agent.ts'

function demoBrand() {
  return createBrandSystemFromLegacy('product-test', createDemoDocument().brand)
}

test('un projet produit vide est valide et versionné', () => {
  const project = createEmptyProductProject('demo', { brandSystemId: 'brand-demo', brandReleaseId: 'brand-release-draft', mode: 'pinned' })
  assert.equal(project.schema, 'miracraft.product/1')
  assert.equal(project.revision, 1)
  assert.equal(project.brief, null)
  assert.deepEqual(project.screens, [])
  assert.doesNotThrow(() => validateProductProject(project))
})

test('le scénario de démonstration couvre les artefacts du jalon', () => {
  const brand = demoBrand()
  const project = createDemoProductProject('demo', brand, brand.currentReleaseId, '2026-12-11T10:00:00.000Z')
  assert.equal(project.screens.length, 3)
  assert.equal(project.wireframes.length, 3)
  assert.equal(project.requirements.length, 2 + 1)
  assert.equal(project.useCases.length, 2)
  assert.equal(project.flows.length, 1)
  assert.equal(project.components.length, 5)
  assert.ok(project.prototype)
  assert.equal(project.prototype?.interactions.length, 6)
  assert.ok(project.designSystem)
  assert.ok(project.validationRuns.length >= 1)
  assert.notEqual(project.validationRuns[0].status, 'blocked')
  assert.equal(project.validationRuns[0].checks.find((check) => check.ruleId === 'PD-TRACE-001')?.status, 'pass')
  assert.ok(project.handoff)
  assert.equal(project.handoff?.revision, project.revision)
  assert.ok(project.designSystem?.tokenBindings.some((binding) => binding.brandTokenId === 'pd.color.primary'))
  assert.equal(project.designSystem?.sourceBrandSystemId, brand.id)
  assert.equal(project.designSystem?.releaseId, brand.currentReleaseId)
})

test('une observation sans source réelle est refusée', () => {
  const brand = demoBrand()
  const project = createDemoProductProject('demo', brand, brand.currentReleaseId, '2026-12-11T10:00:00.000Z')
  const invalid = structuredClone(project) as ProductProjectV1
  invalid.observations.push({ id: 'obs-invalid', sourceId: 'src-missing', statement: 'Observation inventée', provenance: 'observed' })
  assert.throws(() => validateProductProject(invalid), (error) => error instanceof ProductModelError && error.code === 'PROVENANCE')
})

test('un résultat validé ne peut pas être une simple suggestion IA', () => {
  const brand = demoBrand()
  const project = createDemoProductProject('demo', brand, brand.currentReleaseId, '2026-12-11T10:00:00.000Z')
  const invalid = structuredClone(project) as ProductProjectV1
  invalid.decisions[0].provenance = 'validated_result'
  assert.throws(() => validateProductProject(invalid), (error) => error instanceof ProductModelError && error.code === 'PROVENANCE')
})
