import assert from 'node:assert/strict'
import test from 'node:test'
import { createBrandSystemFromLegacy } from '../studio/brand-system.ts'
import { createDemoDocument } from '../workspace/model.ts'
import {
  acceptProductProposal,
  proposeProductResponse,
} from './product-agent.ts'
import { clearReviewFlagsFor, createEmptyProductProject, reviewFlagsFor, type ProductProjectV1 } from './product-model.ts'

const READING = 'Je veux une application de suivi de lecture pour enfants, avec des objectifs hebdomadaires et un journal de progression.'

function setup(projectId: string) {
  const brand = createBrandSystemFromLegacy(`product-r1-${projectId}`, createDemoDocument().brand)
  const ref = { brandSystemId: brand.id, brandReleaseId: brand.currentReleaseId, mode: 'pinned' as const }
  return { brand, ref, empty: createEmptyProductProject(projectId, ref) }
}

function build(projectId: string, request: string): ProductProjectV1 {
  const { brand, empty } = setup(projectId)
  const proposal = proposeProductResponse(empty, request, brand, brand.currentReleaseId, '2026-12-11T13:00:00.000Z')
  return acceptProductProposal(empty, proposal, '2026-12-11T13:01:00.000Z')
}

test('PD-COR-01-R1 — la clarification reprend le domaine et complète l’intention initiale', () => {
  const { brand, empty } = setup('continuity')
  const first = proposeProductResponse(empty, 'Je veux une application de suivi de lecture.', brand, brand.currentReleaseId, '2026-12-11T13:00:00.000Z')
  assert.equal(first.kind, 'clarify')
  assert.equal(first.intent?.domain, 'reading')
  assert.ok(first.intent?.missing.includes('utilisateurs cibles'))
  assert.ok(first.intent?.missing.includes('fonctionnalités principales'))

  const second = proposeProductResponse(
    empty,
    'Pour des enfants de 8 ans, avec des objectifs hebdomadaires et un journal de progression.',
    brand,
    brand.currentReleaseId,
    '2026-12-11T13:01:00.000Z',
    first.intent,
  )
  assert.equal(second.kind, 'build')
  assert.equal(second.intent?.domain, 'reading')
  assert.equal(second.intent?.missing.length, 0)
  assert.equal(second.intent?.requestTurns.length, 2)
  assert.match(second.summary, /complétée par la clarification/)
  assert.equal(second.project.title, 'Suivi de lecture pour enfants')
  assert.match(second.project.brief?.audience ?? '', /Enfants/)
  assert.ok(second.project.requirements.some((item) => /objectifs hebdomadaires/i.test(item.title)))
  assert.ok(second.project.requirements.some((item) => /journal de progression/i.test(item.title)))
})

test('PD-COR-01-R1 — une réponse partielle complète l’intention avec les hypothèses par défaut', () => {
  const { brand, empty } = setup('partial')
  const first = proposeProductResponse(empty, 'Je veux une application de suivi de lecture.', brand, brand.currentReleaseId, '2026-12-11T13:00:00.000Z')
  assert.equal(first.kind, 'clarify')
  const second = proposeProductResponse(empty, 'Pour des enfants de 8 ans.', brand, brand.currentReleaseId, '2026-12-11T13:01:00.000Z', first.intent)
  assert.equal(second.kind, 'build')
  assert.match(second.project.brief?.audience ?? '', /Enfants/)
  assert.ok(second.project.requirements.some((item) => /objectifs hebdomadaires/i.test(item.title)))
  assert.ok(second.project.requirements.some((item) => /journal de progression/i.test(item.title)))
})

test('PD-COR-01-R1 — un changement explicite de domaine ne fusionne pas l’ancien contexte', () => {
  const { brand, empty } = setup('switch')
  const first = proposeProductResponse(empty, 'Je veux une application de suivi de lecture.', brand, brand.currentReleaseId, '2026-12-11T13:00:00.000Z')
  const second = proposeProductResponse(empty, 'Je veux une application de gestion du budget familial.', brand, brand.currentReleaseId, '2026-12-11T13:01:00.000Z', first.intent)
  assert.equal(second.kind, 'build')
  assert.equal(second.project.title, 'Budget familial')
  assert.equal(second.intent?.domain, 'budget')
  assert.ok(!second.project.requirements.some((item) => /objectifs hebdomadaires/i.test(item.title)))
})

test('PD-COR-01-R1 — une modification ciblée signale les dépendants needs_review sans les réécrire', () => {
  const { brand } = setup('dependencies')
  const built = build('dependencies', READING)
  const edited = structuredClone(built)
  const journal = edited.screens.find((screen) => screen.id === 'screen-journal')
  assert.ok(journal)
  journal.root = {
    ...journal.root,
    children: journal.root.children.map((child) => child.id === 'screen-journal-title' ? { ...child, props: { ...child.props, text: 'Journal de la famille' }, provenance: 'human_decision' } : child),
  }
  edited.revision += 1
  const proposal = proposeProductResponse(edited, 'Modifie les objectifs hebdomadaires pour ajouter un rappel le dimanche.', brand, brand.currentReleaseId, '2026-12-11T13:02:00.000Z')
  const changed = acceptProductProposal(edited, proposal, '2026-12-11T13:03:00.000Z')

  assert.deepEqual(changed.screens, edited.screens)
  assert.deepEqual(changed.wireframes, edited.wireframes)
  assert.deepEqual(changed.flows, edited.flows)
  assert.equal(changed.screens.find((screen) => screen.id === 'screen-journal')?.root.children.find((child) => child.id === 'screen-journal-title')?.props.text, 'Journal de la famille')

  const reviewTypes = new Set(proposal.impact.needsReview.map((item) => item.type))
  for (const type of ['acceptanceCriterion', 'useCase', 'screen', 'wireframe', 'flow', 'informationArchitecture', 'prototype']) {
    assert.ok(reviewTypes.has(type), `type manquant dans l’impact : ${type}`)
  }
  assert.ok(changed.reviewFlags.length > 0)
  assert.ok(changed.reviewFlags.every((flag) => flag.status === 'needs_review'))
  assert.ok(changed.reviewFlags.some((flag) => flag.artifactType === 'screen' && flag.artifactId === 'screen-journal'))
  assert.ok(changed.reviewFlags.some((flag) => flag.artifactType === 'wireframe'))
  assert.ok(changed.reviewFlags.some((flag) => flag.artifactType === 'acceptanceCriterion'))
})

test('PD-COR-01-R1 — une édition humaine retire le drapeau de l’artefact concerné', () => {
  const { brand } = setup('clear')
  const built = build('clear', READING)
  const proposal = proposeProductResponse(built, 'Modifie les objectifs hebdomadaires pour ajouter un rappel le dimanche.', brand, brand.currentReleaseId, '2026-12-11T13:02:00.000Z')
  const changed = acceptProductProposal(built, proposal, '2026-12-11T13:03:00.000Z')
  const screenFlag = changed.reviewFlags.find((flag) => flag.artifactType === 'screen')
  assert.ok(screenFlag)
  const cleared = clearReviewFlagsFor(changed, screenFlag.artifactType, screenFlag.artifactId)
  assert.equal(reviewFlagsFor(cleared, screenFlag.artifactType, screenFlag.artifactId).length, 0)
  assert.ok(cleared.reviewFlags.length < changed.reviewFlags.length)
})
