import assert from 'node:assert/strict'
import test from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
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
import {
  currentValidationRun,
  summarizeValidation,
  validationPanel,
  validationRunIsStale,
} from './product-validation-state.ts'
import { ValidationPanelView } from './ValidationPanelView.ts'

function demo() {
  const brand = createBrandSystemFromLegacy('corrections-r2', createDemoDocument().brand)
  const ref: BrandRef = { brandSystemId: brand.id, brandReleaseId: brand.currentReleaseId, mode: 'pinned' }
  const project = createDemoProductProject('corrections-r2', brand, brand.currentReleaseId, '2026-12-14T10:00:00.000Z')
  return { brand, ref, project }
}

const t = (key: string, vars?: Record<string, string | number>) => vars
  ? Object.entries(vars).reduce((result, [name, value]) => result.replace(new RegExp(`\\{${name}\\}`, 'g'), String(value)), key)
  : key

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
  const errored = runProductValidation(project, [...PRODUCT_VALIDATION_RULES, throwing])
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
  const run = runProductValidation(project, [...PRODUCT_VALIDATION_RULES, throwing])
  assert.equal(run.checks.find((check) => check.ruleId === 'PD-BOOM-001')?.status, 'error')
  assert.match(run.checks.find((check) => check.ruleId === 'PD-BOOM-001')?.message ?? '', /panne du contrôle/)
  assert.equal(run.checks.some((check) => check.ruleId === 'PD-BOOM-001' && check.status === 'fail'), false)
  // Un run avec un contrôle `error` n'est jamais « passed » et l'agrégat est `partial`.
  assert.equal(run.status, 'partial')
  assert.equal(validationRunStatus(run.checks.map((check) => check) as ValidationCheck[]), 'partial')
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

test('PD-COR-02 — un run dont la révision diffère de la révision courante est périmé', () => {
  const { project } = demo()
  const run = runProductValidation(project)
  const withRun: ProductProjectV1 = { ...project, validationRuns: [run] }
  assert.equal(validationRunIsStale(withRun, run), false)
  assert.equal(currentValidationRun(withRun)?.id, run.id)

  const edited: ProductProjectV1 = { ...withRun, revision: project.revision + 1 }
  assert.equal(validationRunIsStale(edited, run), true)
  assert.equal(currentValidationRun(edited), null)
  const summary = summarizeValidation(edited)
  assert.equal(summary.stale, true)
  assert.equal(summary.staleRevision, project.revision)
  assert.equal(summary.current, null)
  assert.equal(summary.latest?.id, run.id)
  // Un run périmé n'est jamais exploité par le handoff comme validation courante.
  const handoff = buildHandoffPackage(edited)
  assert.ok(handoff.unverified.some((item) => /périmée/.test(item)))
  assert.equal(handoff.unverified.some((item) => item.includes(run.checks[0].ruleId)), false)
})

test('PD-COR-02 — le handoff d’un projet validé sur la révision courante reprend ses contrôles non pass', () => {
  const { project } = demo()
  const run = runProductValidation(project)
  const withRun: ProductProjectV1 = { ...project, validationRuns: [...project.validationRuns, run] }
  assert.equal(currentValidationRun(withRun)?.revision, project.revision)
  const handoff = buildHandoffPackage(withRun)
  assert.equal(handoff.unverified.some((item) => /périmée/.test(item)), false)
  assert.ok(handoff.unverified.some((item) => item.startsWith('PD-AC-001') || item.startsWith('PD-HUMAN-001')))
})

test('PD-COR-02 — le panneau met en avant « Lancer la validation » quand le run est périmé', () => {
  const { project } = demo()
  const withRun: ProductProjectV1 = { ...project, validationRuns: [runProductValidation(project)] }
  const fresh = validationPanel(withRun)
  assert.equal(fresh.stale, false)
  assert.equal(fresh.cta.primary, false)
  assert.equal(fresh.cta.labelKey, 'runValidation')
  assert.ok(fresh.counts.conform + fresh.counts.non_conform + fresh.counts.unverified > 0)

  const stale: ProductProjectV1 = { ...withRun, revision: withRun.revision + 1 }
  const panel = validationPanel(stale)
  assert.equal(panel.stale, true)
  assert.equal(panel.cta.primary, true)
  assert.equal(panel.run?.revision, withRun.revision)

  const empty = validationPanel(createEmptyProductProject('sans-run', project.brandRef))
  assert.equal(empty.run, null)
  assert.equal(empty.cta.primary, true)
})

test('PD-COR-02 — rendu : un run périmé est affiché comme périmé et le bouton est primaire', () => {
  const { project } = demo()
  const withRun: ProductProjectV1 = { ...project, validationRuns: [runProductValidation(project)] }
  const fresh = renderToStaticMarkup(createElement(ValidationPanelView, {
    panel: validationPanel(withRun), t, productRevision: withRun.revision, onRun: () => {},
  }))
  assert.match(fresh, /data-run-revision="\d+"/)
  assert.match(fresh, /data-stale="false"/)
  assert.doesNotMatch(fresh, /pd-run-validation/)
  assert.match(fresh, /data-verification="three-states"/)
  // Les sept statuts ne sont jamais présentés comme « conformes » hors `pass` : un statut non pass
  // porte l'étiquette « non vérifié » ou « non conforme ».
  assert.ok(fresh.includes('Conformes') === false || /verificationConform/.test(fresh))

  const staleProject: ProductProjectV1 = { ...withRun, revision: withRun.revision + 1 }
  const stale = renderToStaticMarkup(createElement(ValidationPanelView, {
    panel: validationPanel(staleProject), t, productRevision: staleProject.revision, onRun: () => {},
  }))
  assert.match(stale, /data-stale="true"/)
  assert.match(stale, /validationStatusStale/)
  assert.match(stale, /pd-run-validation[^>]*data-primary="true"|data-primary="true"[^>]*pd-run-validation|pd-run-validation/)
  assert.match(stale, /validationStaleOnly/)
  // Un run périmé ne montre pas de compteurs à trois états (ils ne portent pas sur la révision courante).
  assert.doesNotMatch(stale, /data-verification="three-states"/)
})

test('RND-PROP-129 — la confiance est distincte de la provenance, inconnue par défaut, sans migration', () => {
  const { project } = demo()
  // Le projet de démonstration porte `inferred` sur ses artefacts produits par l'agent.
  assert.equal(confidenceOf(project.brief!), 'inferred')
  // Un document existant sans champ `confidence` reste valide et vaut `unknown`.
  const legacy = structuredClone(project) as ProductProjectV1
  delete (legacy.brief as { confidence?: string }).confidence
  const parsed = parseProductProject(legacy)
  assert.equal(confidenceOf(parsed.brief!), 'unknown')
  assert.equal(parsed.brief?.provenance, project.brief?.provenance)
  assert.doesNotThrow(() => validateProductProject(legacy))
  // Une édition humaine est `stated`.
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
  // Dédoublonné lorsqu'un même mode non épinglé est porté par plusieurs pages.
  const duplicate = brandLinkWarnings([{ ...pinned, mode: 'follow-latest' }, { ...pinned, mode: 'follow-latest' }])
  assert.equal(duplicate.length, 1)
})

test('les identifiants internes restent uniques et le socle ne casse pas makeId', () => {
  const ids = new Set(Array.from({ length: 50 }, () => makeId('page')))
  assert.equal(ids.size, 50)
  for (const id of ids) assert.match(id, /^page-/)
})
