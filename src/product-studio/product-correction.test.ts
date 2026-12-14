import assert from 'node:assert/strict'
import test from 'node:test'
import { createBrandSystemFromLegacy } from '../studio/brand-system.ts'
import { createDemoDocument } from '../workspace/model.ts'
import {
  ProductProposalError,
  acceptProductProposal,
  proposeProductResponse,
} from './product-agent.ts'
import { createEmptyProductProject, type ProductProjectV1, type UINode } from './product-model.ts'

function setup() {
  const brand = createBrandSystemFromLegacy('product-correction', createDemoDocument().brand)
  const ref = { brandSystemId: brand.id, brandReleaseId: brand.currentReleaseId, mode: 'pinned' as const }
  return { brand, ref }
}

function propose(request: string) {
  const { brand, ref } = setup()
  const empty = createEmptyProductProject('correction', ref)
  return { brand, empty, proposal: proposeProductResponse(empty, request, brand, brand.currentReleaseId, '2026-12-11T12:00:00.000Z') }
}

function build(request: string): ProductProjectV1 {
  const { empty, proposal } = propose(request)
  return acceptProductProposal(empty, proposal, '2026-12-11T12:01:00.000Z')
}

function allNodes(node: UINode): UINode[] {
  return [node, ...node.children.flatMap(allNodes)]
}

function findNode(project: ProductProjectV1, nodeId: string): UINode | undefined {
  for (const screen of project.screens) {
    const found = allNodes(screen.root).find((node) => node.id === nodeId)
    if (found) return found
  }
  return undefined
}

const READING = 'Je veux une application de suivi de lecture pour enfants, avec des objectifs hebdomadaires et un journal de progression.'
const APPOINTMENTS = 'Je veux une application de gestion de rendez-vous pour un petit commerce.'
const BUDGET = 'Je veux une application de gestion du budget familial.'

test('PD-COR-01 — la demande de lecture pilote le brief, les exigences et les écrans', () => {
  const project = build(READING)
  assert.equal(project.title, 'Suivi de lecture pour enfants')
  assert.match(project.brief?.problem ?? '', /lisent irrégulièrement/)
  assert.match(project.brief?.audience ?? '', /Enfants/)
  assert.ok(project.requirements.some((item) => /objectifs hebdomadaires/i.test(item.title)))
  assert.ok(project.requirements.some((item) => /journal de progression/i.test(item.title)))
  assert.ok(project.screens.some((screen) => screen.name === 'Journal'))
  assert.ok(project.useCases.some((item) => /séance de lecture/i.test(item.title)))
  assert.equal(project.screens.find((screen) => screen.id === 'screen-journal')?.name, 'Journal')
})

test('PD-COR-01 — deux intentions différentes ne produisent pas le même projet', () => {
  const reading = build(READING)
  const appointments = build(APPOINTMENTS)
  const budget = build(BUDGET)
  assert.notEqual(reading.title, appointments.title)
  assert.notEqual(reading.title, budget.title)
  assert.notDeepEqual(reading.screens.map((screen) => screen.id), appointments.screens.map((screen) => screen.id))
  assert.notDeepEqual(appointments.screens.map((screen) => screen.id), budget.screens.map((screen) => screen.id))
  assert.ok(appointments.requirements.some((item) => /créneaux disponibles/i.test(item.title)))
  assert.ok(budget.requirements.some((item) => /dépense/i.test(item.title)))
  assert.ok(!appointments.requirements.some((item) => /journal de progression/i.test(item.title)))
  assert.ok(!budget.requirements.some((item) => /créneaux disponibles/i.test(item.title)))
})

test('PD-COR-01 — une reformulation produit un projet cohérent avec la même intention', () => {
  const first = build(READING)
  const second = build('Une app pour suivre les lectures de mes enfants avec des objectifs chaque semaine et un journal de progression.')
  assert.equal(second.title, first.title)
  assert.deepEqual(second.requirements.map((item) => item.title), first.requirements.map((item) => item.title))
  assert.deepEqual(second.screens.map((screen) => screen.id), first.screens.map((screen) => screen.id))
})

test('PD-COR-01 — une demande incomplète ne construit rien et demande une clarification', () => {
  const { empty, proposal } = propose('Je veux une application.')
  assert.equal(proposal.kind, 'clarify')
  assert.ok(proposal.missing?.length)
  assert.equal(proposal.impact.created.length, 0)
  assert.equal(proposal.impact.updated.length, 0)
  assert.equal(proposal.project.brief, null)
  assert.throws(
    () => acceptProductProposal(empty, proposal),
    (error) => error instanceof ProductProposalError && error.code === 'INVALID',
  )
})

test('PD-COR-01 — un domaine hors périmètre est refusé sans projet artificiel', () => {
  const { proposal } = propose('Je veux une application de gestion de flotte de camions.')
  assert.equal(proposal.kind, 'unsupported')
  assert.equal(proposal.project.brief, null)
  assert.match(proposal.summary, /ne couvre pas encore ce domaine/)
})

test('PD-COR-01 — une modification ciblée préserve les éditions humaines indépendantes', () => {
  const { brand, ref } = setup()
  const empty = createEmptyProductProject('correction-edit', ref)
  const built = acceptProductProposal(empty, proposeProductResponse(empty, READING, brand, brand.currentReleaseId, '2026-12-11T12:00:00.000Z'), '2026-12-11T12:01:00.000Z')
  const edited = structuredClone(built)
  const journal = edited.screens.find((screen) => screen.id === 'screen-journal')
  assert.ok(journal)
  journal.root = {
    ...journal.root,
    children: journal.root.children.map((child) => child.id === 'screen-journal-title' ? { ...child, props: { ...child.props, text: 'Journal de la famille' }, provenance: 'human_decision' } : child),
  }
  edited.revision += 1
  const proposal = proposeProductResponse(edited, 'Modifie le parcours d’inscription pour découvrir avant de créer un compte.', brand, brand.currentReleaseId, '2026-12-11T12:02:00.000Z')
  const changed = acceptProductProposal(edited, proposal, '2026-12-11T12:03:00.000Z')
  assert.equal(findNode(changed, 'screen-journal-title')?.props.text, 'Journal de la famille')
  assert.equal(findNode(changed, 'screen-journal-title')?.provenance, 'human_decision')
  assert.ok(changed.flows[0].edges.some((edge) => edge.id === 'edge-welcome-discover-first'))
  assert.match(changed.requirements.find((item) => item.id === 'req-1')?.description ?? '', /avant de s’inscrire/)
})

test('PD-COR-01 — une modification de fonctionnalité cible l’exigence concernée sans écraser le travail humain', () => {
  const { brand, ref } = setup()
  const empty = createEmptyProductProject('correction-feature', ref)
  const built = acceptProductProposal(empty, proposeProductResponse(empty, READING, brand, brand.currentReleaseId, '2026-12-11T12:00:00.000Z'), '2026-12-11T12:01:00.000Z')
  const edited = structuredClone(built)
  const journal = edited.screens.find((screen) => screen.id === 'screen-journal')
  assert.ok(journal)
  journal.root = {
    ...journal.root,
    children: journal.root.children.map((child) => child.id === 'screen-journal-title' ? { ...child, props: { ...child.props, text: 'Journal de la famille' }, provenance: 'human_decision' } : child),
  }
  edited.revision += 1
  const proposal = proposeProductResponse(edited, 'Modifie les objectifs hebdomadaires pour ajouter un rappel le dimanche.', brand, brand.currentReleaseId, '2026-12-11T12:02:00.000Z')
  const changed = acceptProductProposal(edited, proposal, '2026-12-11T12:03:00.000Z')
  assert.match(changed.requirements.find((item) => item.id === 'req-2')?.description ?? '', /rappel le dimanche/)
  assert.equal(changed.screens.length, edited.screens.length)
  assert.equal(findNode(changed, 'screen-journal-title')?.props.text, 'Journal de la famille')
  assert.equal(findNode(changed, 'screen-journal-title')?.provenance, 'human_decision')
})

test('PD-COR-01 — les documents générés restent cohérents entre eux', () => {
  const project = build(READING)
  for (const requirement of project.requirements) {
    assert.ok(requirement.useCaseIds.length > 0, `exigence sans cas d’usage : ${requirement.id}`)
    for (const useCaseId of requirement.useCaseIds) assert.ok(project.useCases.some((item) => item.id === useCaseId))
  }
  for (const useCase of project.useCases) {
    assert.ok(useCase.screenIds.length > 0, `cas d’usage sans écran : ${useCase.id}`)
    for (const screenId of useCase.screenIds) assert.ok(project.screens.some((item) => item.id === screenId))
  }
  const screenIds = new Set(project.screens.map((screen) => screen.id))
  for (const flow of project.flows) {
    assert.ok(flow.nodes.some((node) => node.kind === 'start'))
    assert.ok(flow.nodes.some((node) => node.kind === 'end'))
    for (const node of flow.nodes) if (node.screenId) assert.ok(screenIds.has(node.screenId))
    for (const edge of flow.edges) assert.ok(flow.nodes.some((node) => node.id === edge.from) && flow.nodes.some((node) => node.id === edge.to))
  }
  for (const wireframe of project.wireframes) if (wireframe.screenId) assert.ok(screenIds.has(wireframe.screenId))
  const prototype = project.prototype
  assert.ok(prototype)
  for (const interaction of prototype.interactions) {
    assert.ok(findNode(project, interaction.nodeId), `nœud inconnu : ${interaction.id}`)
    if (interaction.action.targetScreenId) assert.ok(screenIds.has(interaction.action.targetScreenId))
  }
  const reachable = new Set([prototype.startScreenId])
  const queue = [prototype.startScreenId]
  while (queue.length) {
    const screenId = queue.shift()!
    for (const interaction of prototype.interactions.filter((item) => item.screenId === screenId)) {
      const target = interaction.action.targetScreenId
      if (target && !reachable.has(target)) { reachable.add(target); queue.push(target) }
    }
  }
  assert.deepEqual([...reachable].sort(), [...screenIds].sort())
})
