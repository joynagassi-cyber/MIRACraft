import assert from 'node:assert/strict'
import test from 'node:test'
import { createBrandSystemFromLegacy } from '../studio/brand-system.ts'
import { memoryAssetStorage } from '../workspace/asset-store.ts'
import { createDemoDocument } from '../workspace/model.ts'
import {
  acceptProductProposal,
  proposeProductResponse,
  runProductValidation,
} from './product-agent.ts'
import {
  canonicalProductJson,
  createEmptyProductProject,
  validateProductProject,
  type ProductProjectV1,
  type UINode,
} from './product-model.ts'
import { ProductProjectStore } from './product-store.ts'

function demoBrand() {
  return createBrandSystemFromLegacy('product-acceptance', createDemoDocument().brand)
}

function emptyProject() {
  const brand = demoBrand()
  const ref = { brandSystemId: brand.id, brandReleaseId: brand.currentReleaseId, mode: 'pinned' as const }
  return { brand, project: createEmptyProductProject('acceptance', ref) }
}

function accept(project: ProductProjectV1, request: string, now: string) {
  const brand = demoBrand()
  const proposal = proposeProductResponse(project, request, brand, brand.currentReleaseId, now)
  return acceptProductProposal(project, proposal, now)
}

function allNodes(node: UINode): UINode[] {
  return [node, ...node.children.flatMap(allNodes)]
}

test('recette 1 — une demande initiale produit la chaîne complète des artefacts', () => {
  const { project: empty } = emptyProject()
  const project = accept(empty, 'Conçois une application d’organisation de l’apprentissage.', '2026-12-11T11:00:00.000Z')

  assert.ok(project.brief)
  assert.ok(project.problem)
  assert.ok(project.sources.length > 0)
  assert.ok(project.observations.length > 0)
  assert.ok(project.hypotheses.length > 0)
  assert.ok(project.requirements.length >= 3)
  assert.ok(project.acceptanceCriteria.length >= 4)
  assert.ok(project.useCases.length >= 2)
  assert.ok(project.informationArchitecture?.items.length)
  assert.ok(project.flows.length > 0)
  assert.ok(project.wireframes.length >= 3)
  assert.ok(project.screens.length >= 3)
  assert.ok(project.components.length >= 4)
  assert.ok(project.designSystem)
  assert.ok(project.prototype)
  assert.ok(project.decisions.length > 0)
  assert.ok(project.links.length > 0)
  assert.ok(project.handoff)
  assert.equal(project.revision, 2)

  const run = runProductValidation(project)
  assert.equal(run.checks.find((check) => check.ruleId === 'PD-STRUCT-001')?.status, 'pass')
  assert.equal(run.checks.find((check) => check.ruleId === 'PD-TRACE-001')?.status, 'pass')
  assert.equal(run.checks.find((check) => check.ruleId === 'PD-FLOW-001')?.status, 'pass')
  assert.equal(run.checks.find((check) => check.ruleId === 'PD-PROTO-001')?.status, 'pass')
  assert.equal(run.checks.find((check) => check.ruleId === 'PD-A11Y-001')?.status, 'pass')
  assert.equal(run.checks.find((check) => check.ruleId === 'PD-RESP-001')?.status, 'pass')
  assert.equal(run.checks.find((check) => check.ruleId === 'PD-TOKEN-001')?.status, 'pass')
  assert.equal(run.checks.find((check) => check.ruleId === 'PD-PROV-001')?.status, 'pass')
  assert.equal(run.checks.find((check) => check.ruleId === 'PD-AC-001')?.status, 'warning')
  assert.equal(run.checks.find((check) => check.ruleId === 'PD-HUMAN-001')?.status, 'inconclusive')
  assert.equal(run.status, 'inconclusive')
})

test('recette 2 — plusieurs tours conservent les artefacts et ciblent les changements', () => {
  const { project: empty } = emptyProject()
  const initial = accept(empty, 'Conçois une application d’organisation de l’apprentissage.', '2026-12-11T11:00:00.000Z')
  const signupBefore = JSON.stringify(initial.screens.find((screen) => screen.id === 'screen-signup') ?? initial.screens[0])
  const idsBefore = initial.requirements.map((item) => item.id)

  const discoverFirst = accept(initial, 'Modifie le parcours d’inscription pour découvrir avant de créer un compte.', '2026-12-11T11:05:00.000Z')
  assert.equal(discoverFirst.revision, initial.revision + 1)
  assert.deepEqual(discoverFirst.requirements.map((item) => item.id), idsBefore)
  assert.equal(JSON.stringify(discoverFirst.screens.find((screen) => screen.id === 'screen-signup') ?? discoverFirst.screens[0]), signupBefore)

  const mobile = accept(discoverFirst, 'Fais une version mobile et tablette.', '2026-12-11T11:10:00.000Z')
  assert.ok(mobile.screens.every((screen) => screen.breakpoints.some((breakpoint) => breakpoint.id === 'bp-tablet')))
  assert.deepEqual(mobile.screens.map((screen) => screen.id), discoverFirst.screens.map((screen) => screen.id))

  const validated = accept(mobile, 'Lance la validation et prépare le handoff.', '2026-12-11T11:15:00.000Z')
  assert.ok(validated.validationRuns.length > mobile.validationRuns.length)
  assert.equal(validated.handoff?.revision, validated.revision)

  const handedOff = accept(validated, 'Prépare le handoff final.', '2026-12-11T11:20:00.000Z')
  assert.equal(handedOff.handoff?.revision, handedOff.revision)
  assert.deepEqual(handedOff.requirements.map((item) => item.id), idsBefore)
  assert.equal(handedOff.screens.length, initial.screens.length)
})

test('recette 3 — parcours, wireframes et écrans restent des objets structurés éditables', () => {
  const { project: empty } = emptyProject()
  const project = accept(empty, 'Conçois une application d’organisation de l’apprentissage.', '2026-12-11T11:00:00.000Z')
  const edited = structuredClone(project)

  edited.flows[0].nodes[0] = { ...edited.flows[0].nodes[0], x: 640, y: 240, provenance: 'human_decision' }
  edited.wireframes[0].blocks[0] = { ...edited.wireframes[0].blocks[0], label: 'En-tête modifié', width: 320, provenance: 'human_decision' }
  edited.screens[0].root = {
    ...edited.screens[0].root,
    children: edited.screens[0].root.children.map((child) => child.id === 'welcome-discover' ? { ...child, props: { ...child.props, label: 'Explorer maintenant' }, provenance: 'human_decision' } : child),
  }
  edited.revision += 1

  const parsed = validateProductProject(edited)
  assert.equal(parsed.flows[0].nodes[0].x, 640)
  assert.equal(parsed.wireframes[0].blocks[0].label, 'En-tête modifié')
  assert.equal(parsed.screens[0].root.children.find((child) => child.id === 'welcome-discover')?.props.label, 'Explorer maintenant')
  assert.equal(parsed.flows[0].nodes[0].provenance, 'human_decision')
  assert.equal(runProductValidation(parsed).status, 'inconclusive')
})

test('recette 4 — le prototype est navigable et cohérent entre les écrans', () => {
  const { project: empty } = emptyProject()
  const project = accept(empty, 'Conçois une application d’organisation de l’apprentissage.', '2026-12-11T11:00:00.000Z')
  const prototype = project.prototype
  assert.ok(prototype)
  assert.ok(project.screens.some((screen) => screen.id === prototype.startScreenId))

  const nodeIdsByScreen = new Map(project.screens.map((screen) => [screen.id, new Set(allNodes(screen.root).map((node) => node.id))]))
  for (const interaction of prototype.interactions) {
    assert.ok(nodeIdsByScreen.get(interaction.screenId)?.has(interaction.nodeId), `nœud inconnu : ${interaction.id}`)
    if (interaction.action.targetScreenId) assert.ok(nodeIdsByScreen.has(interaction.action.targetScreenId), `écran inconnu : ${interaction.id}`)
  }

  const reachable = new Set<string>([prototype.startScreenId])
  const queue = [prototype.startScreenId]
  while (queue.length) {
    const screenId = queue.shift()!
    for (const interaction of prototype.interactions.filter((item) => item.screenId === screenId)) {
      const target = interaction.action.targetScreenId
      if (target && !reachable.has(target)) {
        reachable.add(target)
        queue.push(target)
      }
    }
  }
  assert.deepEqual([...reachable].sort(), project.screens.map((screen) => screen.id).sort())
  assert.ok(prototype.interactions.length >= project.screens.length)
})

test('recette 5 — fermeture, réouverture et modification ciblée préservent le projet', async () => {
  const { project: empty } = emptyProject()
  const project = accept(empty, 'Conçois une application d’organisation de l’apprentissage.', '2026-12-11T11:00:00.000Z')
  const store = new ProductProjectStore(memoryAssetStorage())
  await store.save(project, null)

  const reopened = await store.load('acceptance')
  assert.ok(reopened)
  assert.equal(canonicalProductJson(reopened), canonicalProductJson(project))

  const signupBefore = JSON.stringify(reopened.screens.find((screen) => screen.id === 'screen-signup') ?? reopened.screens[0])
  const requirementIds = reopened.requirements.map((item) => item.id)
  const changed = accept(reopened, 'Modifie le parcours d’inscription pour découvrir avant de créer un compte.', '2026-12-11T11:05:00.000Z')
  await store.save(changed, reopened.revision)

  const afterChange = await store.load('acceptance')
  assert.ok(afterChange)
  assert.equal(afterChange.revision, reopened.revision + 1)
  assert.deepEqual(afterChange.requirements.map((item) => item.id), requirementIds)
  assert.equal(JSON.stringify(afterChange.screens.find((screen) => screen.id === 'screen-signup') ?? afterChange.screens[0]), signupBefore)
  assert.equal(afterChange.handoff?.revision, afterChange.revision)
  assert.ok(afterChange.flows[0].edges.some((edge) => edge.id === 'edge-welcome-discover-first'))
})
