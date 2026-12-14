import assert from 'node:assert/strict'
import test from 'node:test'
import { createBrandSystemFromLegacy } from '../studio/brand-system.ts'
import { memoryAssetStorage } from '../workspace/asset-store.ts'
import { createDemoDocument } from '../workspace/model.ts'
import {
  acceptProductProposal,
  addValidationRun,
  attestHumanReview,
  buildHandoffPackage,
  createDemoProductProject,
  finishProductValidation,
  proposeProductResponse,
  runProductValidation,
  startProductValidation,
} from './product-agent.ts'
import {
  canonicalProductJson,
  createEmptyProductProject,
  humanReviewDisplayState,
  humanReviewIsStale,
  latestCurrentValidationRun,
  latestHumanReview,
  latestValidationRun,
  nextProductRevision,
  parseProductProject,
  productContentHash,
  resolveReviewFlag,
  reviewFlagsFor,
  validateProductProject,
  validationDisplayState,
  validationIsStale,
  type ProductProjectV1,
} from './product-model.ts'
import { ProductProjectStore } from './product-store.ts'

const NOW = '2026-12-14T10:00:00.000Z'
const LATER = '2026-12-14T10:05:00.000Z'
const LAST = '2026-12-14T10:10:00.000Z'
const READING = 'Je veux une application de suivi de lecture pour enfants, avec des objectifs hebdomadaires et un journal de progression.'

function demoBrand(projectId: string) {
  return createBrandSystemFromLegacy(`pd-cor-02-${projectId}`, createDemoDocument().brand)
}

function demoProject(projectId: string): ProductProjectV1 {
  const brand = demoBrand(projectId)
  return createDemoProductProject(projectId, brand, brand.currentReleaseId, NOW)
}

function buildReading(projectId: string): { project: ProductProjectV1; brand: ReturnType<typeof demoBrand> } {
  const brand = demoBrand(projectId)
  const ref = { brandSystemId: brand.id, brandReleaseId: brand.currentReleaseId, mode: 'pinned' as const }
  const empty = createEmptyProductProject(projectId, ref)
  const proposal = proposeProductResponse(empty, READING, brand, brand.currentReleaseId, NOW)
  return { project: acceptProductProposal(empty, proposal, LATER), brand }
}

function appendRun(project: ProductProjectV1, run: ReturnType<typeof runProductValidation>): ProductProjectV1 {
  return validateProductProject({ ...structuredClone(project), validationRuns: [...project.validationRuns, run], updatedAt: run.createdAt })
}

function changeTitle(project: ProductProjectV1, title: string, now = LATER): ProductProjectV1 {
  const next = structuredClone(project)
  next.title = title
  next.updatedAt = now
  next.revision = nextProductRevision(project, next)
  return validateProductProject(next)
}

test('cas A — une validation exécutée sur la révision courante est courante', () => {
  const project = demoProject('a')
  const validated = addValidationRun(project, NOW)
  const run = latestValidationRun(validated)
  assert.ok(run)
  assert.equal(run.revision, validated.revision)
  assert.equal(run.contentHash, productContentHash(project))
  assert.equal(run.engineVersion, 'product-validation/1')
  assert.equal(validationIsStale(validated, run), false)
  assert.equal(validationDisplayState(validated), 'current')
})

test('cas B — une modification persistante rend la validation périmée', () => {
  const project = demoProject('b')
  const validated = addValidationRun(project, NOW)
  const run = latestValidationRun(validated)
  assert.ok(run)
  const changed = changeTitle(validated, 'Carnet d’apprentissage révisé')
  assert.equal(changed.revision, validated.revision + 1)
  assert.equal(validationIsStale(changed, run), true)
  assert.equal(validationDisplayState(changed), 'stale')
  assert.equal(latestCurrentValidationRun(changed), undefined)
})

test('cas C — l’historique des validations reste immuable', () => {
  const project = demoProject('c')
  const baseline = project.validationRuns.length
  const first = addValidationRun(project, NOW)
  const firstRun = latestValidationRun(first)
  assert.ok(firstRun)
  const firstChecks = structuredClone(firstRun.checks)
  const changed = changeTitle(first, 'Carnet d’apprentissage révisé')
  const second = addValidationRun(changed, LATER)
  const secondRun = latestValidationRun(second)
  assert.ok(secondRun)

  assert.equal(second.validationRuns.length, baseline + 2)
  const historical = second.validationRuns.find((run) => run.id === firstRun.id)
  assert.ok(historical)
  assert.equal(historical.revision, project.revision)
  assert.deepEqual(historical.checks, firstChecks)
  assert.equal(secondRun.revision, changed.revision)
  assert.notEqual(firstRun.id, secondRun.id)
})

test('cas D — une modification pendant la validation conserve la révision initiale', () => {
  const project = demoProject('d')
  const start = startProductValidation(project, NOW)
  const changed = changeTitle(project, 'Carnet modifié pendant la validation', LATER)
  const run = finishProductValidation(start)
  const withRun = appendRun(changed, run)

  assert.equal(run.revision, project.revision)
  assert.equal(run.contentHash, productContentHash(project))
  assert.equal(validationIsStale(withRun, run), true)
  assert.equal(validationDisplayState(withRun), 'stale')
})

test('cas E — une attestation humaine est liée à la révision examinée', () => {
  const project = demoProject('e')
  const validated = addValidationRun(project, NOW)
  const attested = attestHumanReview(validated, 'Alice', LATER)
  const review = latestHumanReview(attested)
  assert.ok(review)
  assert.equal(review.revision, attested.revision)
  assert.equal(review.validationRunId, latestValidationRun(validated)?.id)
  assert.equal(humanReviewIsStale(attested, review), false)
  assert.equal(humanReviewDisplayState(attested), 'current')

  const changed = changeTitle(attested, 'Carnet d’apprentissage révisé')
  assert.equal(humanReviewIsStale(changed, review), true)
  assert.equal(humanReviewDisplayState(changed), 'stale')
  assert.ok(changed.humanReviews.some((item) => item.id === review.id))
})

test('cas F — une nouvelle validation crée une exécution sans réactiver l’ancienne attestation', () => {
  const project = demoProject('f')
  const validated = addValidationRun(project, NOW)
  const attested = attestHumanReview(validated, 'Alice', LATER)
  const changed = changeTitle(attested, 'Carnet d’apprentissage révisé')
  const oldRun = latestValidationRun(changed)
  assert.ok(oldRun)
  assert.equal(validationIsStale(changed, oldRun), true)

  const revalidated = addValidationRun(changed, LAST)
  const newRun = latestValidationRun(revalidated)
  assert.ok(newRun)
  assert.equal(newRun.revision, changed.revision)
  assert.equal(validationIsStale(revalidated, newRun), false)
  assert.ok(revalidated.validationRuns.some((run) => run.id === oldRun.id))
  assert.equal(humanReviewDisplayState(revalidated), 'stale')
})

test('cas G — les validations et attestations sont restaurées après rechargement', async () => {
  const project = demoProject('g')
  const store = new ProductProjectStore(memoryAssetStorage())
  await store.save(project, null)

  const first = addValidationRun(project, NOW)
  const changed = changeTitle(first, 'Carnet d’apprentissage révisé')
  const second = addValidationRun(changed, LATER)
  const attested = attestHumanReview(second, 'Alice', LAST)
  await store.save(attested, project.revision)

  const reopened = await store.load('g')
  assert.ok(reopened)
  assert.equal(reopened.revision, attested.revision)
  assert.equal(reopened.validationRuns.length, attested.validationRuns.length)
  assert.equal(reopened.humanReviews.length, 1)
  assert.equal(validationDisplayState(reopened), 'current')
  assert.equal(humanReviewDisplayState(reopened), 'current')
  assert.equal(canonicalProductJson(reopened), canonicalProductJson(attested))
})

test('cas G — les anciennes validations sans champs versionnés restent lisibles', () => {
  const project = demoProject('legacy')
  const legacy = {
    ...structuredClone(project),
    validationRuns: [{
      id: 'val-legacy', revision: project.revision, createdAt: NOW, status: 'passed', checks: [], provenance: 'validated_result',
    }],
  } as unknown as ProductProjectV1
  const parsed = parseProductProject(legacy)
  assert.equal(parsed.validationRuns[0].engineVersion, 'product-validation/legacy')
  assert.deepEqual(parsed.validationRuns[0].warnings, [])
  assert.deepEqual(parsed.validationRuns[0].unverifiedCriteria, [])
  assert.deepEqual(parsed.humanReviews, [])
})

test('cas H — deux projets gardent des états de validation isolés', () => {
  const one = addValidationRun(demoProject('h-one'), NOW)
  const two = addValidationRun(demoProject('h-two'), NOW)
  const oneRun = latestValidationRun(one)
  const twoRun = latestValidationRun(two)
  assert.ok(oneRun)
  assert.ok(twoRun)

  const changedOne = changeTitle(one, 'Projet un modifié')
  assert.equal(validationIsStale(changedOne, oneRun), true)
  assert.equal(validationIsStale(two, twoRun), false)
  assert.notEqual(changedOne.id, two.id)
})

test('cas I — needs_review et validation_stale restent indépendants', () => {
  const { project, brand } = buildReading('i')
  const validated = addValidationRun(project, NOW)
  const oldRun = latestValidationRun(validated)
  assert.ok(oldRun)

  const proposal = proposeProductResponse(validated, 'Modifie les objectifs hebdomadaires pour ajouter un rappel le dimanche.', brand, brand.currentReleaseId, LATER)
  const changed = acceptProductProposal(validated, proposal, LATER)
  assert.ok(changed.reviewFlags.length > 0)
  assert.equal(validationIsStale(changed, oldRun), true)

  const flag = changed.reviewFlags.find((item) => item.artifactType === 'screen')
  assert.ok(flag)
  const screen = changed.screens.find((item) => item.id === flag.artifactId)
  assert.ok(screen)

  const edited = structuredClone(changed)
  edited.screens = edited.screens.map((item) => item.id === screen.id ? { ...item, name: `${item.name} revu` } : item)
  edited.updatedAt = LAST
  edited.revision = nextProductRevision(changed, edited)
  const editedValidated = validateProductProject(edited)

  assert.ok(reviewFlagsFor(editedValidated, flag.artifactType, flag.artifactId).length > 0)
  const resolved = resolveReviewFlag(editedValidated, flag.id)
  assert.equal(reviewFlagsFor(resolved, flag.artifactType, flag.artifactId).length, 0)
  assert.equal(resolved.reviewFlags.length, editedValidated.reviewFlags.length - 1)
  assert.equal(resolved.humanReviews.length, editedValidated.humanReviews.length)
  assert.equal(validationIsStale(resolved, oldRun), true)
  assert.equal(validationDisplayState(resolved), 'stale')
})

test('cas J — aucun faux succès : un PASS historique ne redevient pas courant', () => {
  const project = demoProject('j')
  const validated = addValidationRun(project, NOW)
  const run = latestValidationRun(validated)
  assert.ok(run)
  assert.equal(run.status, 'inconclusive')
  const changed = changeTitle(validated, 'Carnet d’apprentissage révisé')
  assert.equal(validationDisplayState(changed), 'stale')
  assert.equal(validationDisplayState(changed), 'stale')
  assert.equal(latestCurrentValidationRun(changed), undefined)
  assert.notEqual(validationDisplayState(changed), 'current')
})

test('cas K — la politique de révision ignore les métadonnées et le layout des flux', () => {
  const project = demoProject('k')
  const validated = addValidationRun(project, NOW)
  assert.equal(nextProductRevision(project, validated), project.revision)

  const attested = attestHumanReview(validated, 'Alice', LATER)
  assert.equal(nextProductRevision(validated, attested), validated.revision)

  const moved = structuredClone(attested)
  moved.flows[0].nodes[0] = { ...moved.flows[0].nodes[0], x: moved.flows[0].nodes[0].x + 24, provenance: 'human_decision' }
  moved.updatedAt = LAST
  assert.equal(nextProductRevision(attested, moved), attested.revision)

  const withHandoff = validateProductProject({ ...structuredClone(attested), handoff: buildHandoffPackage(attested, LAST), updatedAt: LAST })
  assert.equal(nextProductRevision(attested, withHandoff), attested.revision)

  const withFlag = structuredClone(attested)
  withFlag.reviewFlags.push({
    id: 'flag-k', artifactType: 'screen', artifactId: project.screens[0].id, artifactTitle: project.screens[0].name,
    status: 'needs_review', reason: 'Test de politique', causedByType: 'requirement', causedById: project.requirements[0].id,
    sourceRevision: project.revision, provenance: 'ai_suggestion',
  })
  const flagged = validateProductProject(withFlag)
  const resolved = resolveReviewFlag(flagged, 'flag-k')
  assert.equal(nextProductRevision(flagged, resolved), flagged.revision)

  const changed = changeTitle(attested, 'Titre métier modifié')
  assert.equal(changed.revision, attested.revision + 1)
})

test('cas L — un contenu modifié sans changement de révision est détecté par l’empreinte', () => {
  const project = demoProject('l')
  const validated = addValidationRun(project, NOW)
  const run = latestValidationRun(validated)
  assert.ok(run)

  const tampered = structuredClone(validated)
  tampered.title = 'Contenu modifié sans bump de révision'
  const parsed = validateProductProject(tampered)
  assert.equal(parsed.revision, run.revision)
  assert.equal(validationIsStale(parsed, run), true)
  assert.equal(validationDisplayState(parsed), 'stale')
  assert.equal(latestCurrentValidationRun(parsed), undefined)
})

test('cas M — une attestation humaine porte aussi l’empreinte du contenu examiné', () => {
  const project = demoProject('m')
  const validated = addValidationRun(project, NOW)
  const attested = attestHumanReview(validated, 'Alice', LATER)
  const review = latestHumanReview(attested)
  assert.ok(review)
  assert.equal(review.contentHash, productContentHash(attested))

  const tampered = structuredClone(attested)
  tampered.title = 'Contenu modifié sans bump de révision'
  const parsed = validateProductProject(tampered)
  assert.equal(humanReviewIsStale(parsed, review), true)
  assert.equal(humanReviewDisplayState(parsed), 'stale')
})
