import assert from 'node:assert/strict'
import test from 'node:test'
import { createBrandSystemFromLegacy } from '../studio/brand-system.ts'
import { createDemoDocument } from '../workspace/model.ts'
import {
  ProductProposalError,
  acceptProductProposal,
  buildHandoffPackage,
  createDemoProductProject,
  proposeProductResponse,
  runProductValidation,
} from './product-agent.ts'
import { canonicalProductJson, type ProductProjectV1 } from './product-model.ts'

function demoBrand() {
  return createBrandSystemFromLegacy('product-agent-test', createDemoDocument().brand)
}

function demoProject() {
  const brand = demoBrand()
  return { brand, project: createDemoProductProject('agent-test', brand, brand.currentReleaseId, '2026-12-11T10:00:00.000Z') }
}

test('une demande d’inscription modifie le parcours ciblé sans reconstruire les autres artefacts', () => {
  const { brand, project } = demoProject()
  const signupBefore = JSON.stringify(project.screens.find((screen) => screen.id === 'screen-signup'))
  const proposal = proposeProductResponse(project, 'Modifie le parcours d’inscription pour permettre à l’utilisateur de découvrir le contenu avant de créer un compte.', brand, brand.currentReleaseId, '2026-12-11T10:05:00.000Z')
  const welcome = proposal.project.screens.find((screen) => screen.id === 'screen-welcome')
  assert.ok(welcome)
  const ids = welcome.root.children.map((child) => child.id)
  assert.ok(ids.indexOf('welcome-discover') < ids.indexOf('welcome-signup'))
  assert.equal(welcome.root.children.find((child) => child.id === 'welcome-discover')?.props.variant, 'primary')
  const flow = proposal.project.flows[0]
  assert.ok(flow.edges.some((edge) => edge.from === 'flow-welcome' && edge.to === 'flow-discover'))
  assert.ok(flow.edges.some((edge) => edge.from === 'flow-discover' && edge.to === 'flow-signup'))
  assert.ok(!flow.edges.some((edge) => edge.id === 'edge-welcome-signup'))
  assert.match(proposal.project.requirements.find((item) => item.id === 'req-1')?.description ?? '', /avant de s’inscrire/)
  assert.equal(JSON.stringify(proposal.project.screens.find((screen) => screen.id === 'screen-signup')), signupBefore)
  const impactTypes = new Set([...proposal.impact.created, ...proposal.impact.updated].map((item) => item.type))
  for (const type of ['requirement', 'acceptanceCriterion', 'useCase', 'flow', 'screen', 'decision', 'link']) assert.ok(impactTypes.has(type), `impact manquant : ${type}`)
  assert.equal(proposal.state, 'awaiting_approval')
})

test('accepter une proposition incrémente la révision et conserve le projet', () => {
  const { brand, project } = demoProject()
  const proposal = proposeProductResponse(project, 'Modifie le parcours d’inscription pour découvrir avant de créer un compte.', brand, brand.currentReleaseId, '2026-12-11T10:05:00.000Z')
  const accepted = acceptProductProposal(project, proposal, '2026-12-11T10:06:00.000Z')
  assert.equal(accepted.revision, project.revision + 1)
  assert.equal(accepted.updatedAt, '2026-12-11T10:06:00.000Z')
  assert.equal(accepted.screens.length, project.screens.length)
  assert.ok(accepted.flows[0].edges.some((edge) => edge.id === 'edge-welcome-discover-first'))
})

test('une proposition devenue stale est refusée', () => {
  const { brand, project } = demoProject()
  const proposal = proposeProductResponse(project, 'Ajoute une décision produit.', brand, brand.currentReleaseId, '2026-12-11T10:05:00.000Z')
  const newer = { ...project, revision: project.revision + 1 }
  assert.throws(() => acceptProductProposal(newer, proposal), (error) => error instanceof ProductProposalError && error.code === 'STALE')
})

test('la validation signale un prototype cassé comme bloqué', () => {
  const { project } = demoProject()
  const broken = structuredClone(project) as ProductProjectV1
  broken.prototype?.interactions.push({
    id: 'int-broken', screenId: 'screen-welcome', nodeId: 'node-missing', trigger: 'tap', action: { type: 'navigate', targetScreenId: 'screen-discover' }, provenance: 'ai_suggestion',
  })
  const run = runProductValidation(broken)
  assert.equal(run.status, 'blocked')
  assert.equal(run.checks.find((item) => item.ruleId === 'PD-PROTO-001')?.status, 'fail')
})

test('la validation distingue les viewports manquants et les libellés absents', () => {
  const { project } = demoProject()
  const broken = structuredClone(project) as ProductProjectV1
  broken.screens[0].breakpoints = [broken.screens[0].breakpoints[0]]
  const button = broken.screens[0].root.children.find((node) => node.id === 'welcome-signup')
  if (button) button.props = { ...button.props, ariaLabel: '', label: '' }
  const run = runProductValidation(broken)
  assert.equal(run.checks.find((item) => item.ruleId === 'PD-RESP-001')?.status, 'fail')
  assert.equal(run.checks.find((item) => item.ruleId === 'PD-A11Y-001')?.status, 'fail')
  assert.notEqual(run.status, 'passed')
})

test('le handoff conserve les dépendances et les critères non vérifiés', () => {
  const { project } = demoProject()
  const handoff = buildHandoffPackage(project, '2026-12-11T10:10:00.000Z')
  assert.ok(handoff.dependencies.some((item) => item.type === 'requirement-use-case'))
  assert.ok(handoff.dependencies.some((item) => item.type === 'flow-screen'))
  assert.ok(handoff.dependencies.some((item) => item.type === 'brand-token'))
  assert.ok(handoff.unverified.some((item) => item.startsWith('ac-1')))
  assert.equal(handoff.provenance, 'ai_suggestion')
})

test('une demande mobile ajoute un viewport sans casser les écrans', () => {
  const { brand, project } = demoProject()
  const proposal = proposeProductResponse(project, 'Fais une version mobile et tablette.', brand, brand.currentReleaseId, '2026-12-11T10:12:00.000Z')
  assert.ok(proposal.project.screens.every((screen) => screen.breakpoints.some((breakpoint) => breakpoint.id === 'bp-tablet')))
  assert.equal(canonicalProductJson(proposal.project).length > 0, true)
  assert.ok(proposal.impact.updated.some((item) => item.type === 'screen'))
})
