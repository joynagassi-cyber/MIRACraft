import assert from 'node:assert/strict'
import test from 'node:test'
import { createBrandSystemFromLegacy } from '../studio/brand-system.ts'
import { createDemoDocument, makeId, type BrandRef } from '../workspace/model.ts'
import { brandLinkWarnings } from '../workspace/brand-link.ts'
import {
  PRODUCT_VALIDATION_RULES,
  buildHandoffPackage,
  createDemoProductProject,
  runProductValidation,
  validationRunStatus,
  type ValidationRuleDefinition,
} from './product-agent.ts'
import {
  confidenceOf,
  createEmptyProductProject,
  parseProductProject,
  validateProductProject,
  type ProductProjectV1,
  type ValidationCheck,
} from './product-model.ts'

function demo() {
  const brand = createBrandSystemFromLegacy('corrections-r2', createDemoDocument().brand)
  const ref: BrandRef = { brandSystemId: brand.id, brandReleaseId: brand.currentReleaseId, mode: 'pinned' }
  const project = createDemoProductProject('corrections-r2', brand, brand.currentReleaseId, '2026-12-14T10:00:00.000Z')
  return { brand, ref, project }
}

test('RND-PROP-153 — les sept statuts de la spec 23 sont émis par le runtime', () => {
  const { project } = demo()
  const statuses = new Set<string>()
  // Projet complet : pass, warning, inconclusive.
  for (const check of runProductValidation(project).checks) statuses.add(check.status)
  // Projet vide : skipped (aucun flux, aucune exigence) et not_applicable (aucun écran).
  const empty = createEmptyProductProject('vide', project.brandRef)
  for (const check of runProductValidation(empty).checks) statuses.add(check.status)
  // Contrôle violé : un bouton sans libellé accessible produit `fail`.
  const unlabeled = structuredClone(project) as ProductProjectV1
  const firstScreen = unlabeled.screens[0]
  const strip = (node: typeof firstScreen.root): typeof firstScreen.root => ({
    ...node,
    props: node.type === 'button' || node.type === 'input' ? { ...node.props, ariaLabel: '', label: '' } : node.props,
    children: node.children.map(strip),
  })
  unlabeled.screens = [{ ...firstScreen, root: strip(firstScreen.root) }, ...unlabeled.screens.slice(1)]
  for (const check of runProductValidation(unlabeled).checks) statuses.add(check.status)
  // Une règle qui lève produit `error` (jamais `fail`).
  const throwing: ValidationRuleDefinition = {
    id: 'check-boom', ruleId: 'PD-BOOM-001', label: 'Contrôle qui plante', category: 'technical',
    evaluate: () => { throw new Error('panne du contrôle') },
  }
  const errored = runProductValidation(project, undefined, [...PRODUCT_VALIDATION_RULES, throwing])
  for (const check of errored.checks) statuses.add(check.status)
  assert.deepEqual([...statuses].sort(), ['error', 'fail', 'inconclusive', 'not_applicable', 'pass', 'skipped', 'warning'])
  assert.equal(errored.checks.find((check) => check.ruleId === 'PD-BOOM-001')?.status, 'error')
  assert.equal(errored.status, 'partial')
})

test('RND-PROP-134 — un contrôle qui échoue à s’exécuter est error, jamais fail', () => {
  const { project } = demo()
  const throwing: ValidationRuleDefinition = {
    id: 'check-boom', ruleId: 'PD-BOOM-001', label: 'Contrôle qui plante', category: 'technical',
    evaluate: () => { throw new Error('panne du contrôle') },
  }
  const run = runProductValidation(project, undefined, [...PRODUCT_VALIDATION_RULES, throwing])
  assert.equal(run.checks.find((check) => check.ruleId === 'PD-BOOM-001')?.status, 'error')
  assert.match(run.checks.find((check) => check.ruleId === 'PD-BOOM-001')?.message ?? '', /panne du contrôle/)
  assert.equal(run.checks.some((check) => check.ruleId === 'PD-BOOM-001' && check.status === 'fail'), false)
  // Un run avec un contrôle `error` n'est jamais « passed » et l'agrégat est `partial`.
  assert.equal(run.status, 'partial')
  assert.equal(validationRunStatus(run.checks as ValidationCheck[]), 'partial')
})

test('RND-PROP-153 — l’agrégat du run distingue partial, inconclusive, blocked, passed_with_warnings et passed', () => {
  const check = (status: ValidationCheck['status']): ValidationCheck => ({
    id: `c-${status}`, ruleId: 'R', label: 'L', category: 'technical', status, message: 'm', provenance: 'validated_result',
  })
  assert.equal(validationRunStatus([check('pass')]), 'passed')
  assert.equal(validationRunStatus([check('pass'), check('not_applicable')]), 'passed')
  assert.equal(validationRunStatus([check('pass'), check('warning')]), 'passed_with_warnings')
  assert.equal(validationRunStatus([check('pass'), check('inconclusive')]), 'inconclusive')
  assert.equal(validationRunStatus([check('pass'), check('skipped')]), 'partial')
  assert.equal(validationRunStatus([check('pass'), check('error')]), 'partial')
  assert.equal(validationRunStatus([check('fail'), check('error')]), 'blocked')
})

test('PD-COR-02 — un run périmé n’est jamais présenté comme la validation courante du handoff', () => {
  const { project } = demo()
  const current = buildHandoffPackage(project)
  assert.equal(current.unverified.some((item) => /périmée/.test(item)), false)
  // Un projet dont le contenu a changé après le run : le run ne porte plus sur la révision courante.
  const edited = structuredClone(project) as ProductProjectV1
  edited.brief = { ...edited.brief!, problem: 'Problème modifié après la validation.' }
  edited.revision = project.revision + 1
  const stale = buildHandoffPackage(edited)
  assert.ok(stale.unverified.some((item) => /périmée/.test(item)))
  // Aucun contrôle du run périmé n'est repris comme validation du projet.
  const staleRun = runProductValidation(project)
  assert.equal(stale.unverified.some((item) => item.includes('PD-HUMAN-001') && item === `PD-HUMAN-001 — ${staleRun.checks.find((c) => c.ruleId === 'PD-HUMAN-001')?.message}`), false)
  // Sans aucun run, le handoff déclare l'absence de validation.
  const noRun = createEmptyProductProject('sans-run', project.brandRef)
  assert.ok(buildHandoffPackage(noRun).unverified.some((item) => /Aucune validation/.test(item)))
})

test('RND-PROP-129 — la confiance est distincte de la provenance, inconnue par défaut, sans migration', () => {
  const { project } = demo()
  assert.equal(confidenceOf(project.brief!), 'inferred')
  const legacy = structuredClone(project) as ProductProjectV1
  delete (legacy.brief as { confidence?: string }).confidence
  const parsed = parseProductProject(legacy)
  assert.equal(confidenceOf(parsed.brief!), 'unknown')
  assert.equal(parsed.brief?.provenance, project.brief?.provenance)
  assert.doesNotThrow(() => validateProductProject(legacy))
  const edited = structuredClone(project) as ProductProjectV1
  edited.brief = { ...edited.brief!, provenance: 'human_decision', confidence: 'stated' }
  assert.equal(confidenceOf(validateProductProject(edited).brief!), 'stated')
})

test('RND-PROP-128 / C04 — un mode de liaison Brand non exécuté produit un avertissement explicite', () => {
  const pinned: BrandRef = { brandSystemId: 'brand-a', brandReleaseId: 'release-1', mode: 'pinned' }
  assert.deepEqual(brandLinkWarnings([pinned]), [])
  for (const mode of ['follow-latest', 'selective'] as const) {
    const warnings = brandLinkWarnings([{ ...pinned, mode }])
    assert.equal(warnings.length, 1)
    assert.equal(warnings[0].code, 'BRAND_MODE_NOT_EXECUTED')
    assert.equal(warnings[0].mode, mode)
    assert.match(warnings[0].message, /non exécuté/)
  }
  const duplicate = brandLinkWarnings([{ ...pinned, mode: 'follow-latest' }, { ...pinned, mode: 'follow-latest' }])
  assert.equal(duplicate.length, 1)
})

test('les identifiants internes restent uniques et le socle ne casse pas makeId', () => {
  const ids = new Set(Array.from({ length: 50 }, () => makeId('page')))
  assert.equal(ids.size, 50)
  for (const id of ids) assert.match(id, /^page-/)
})
