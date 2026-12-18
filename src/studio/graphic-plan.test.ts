import assert from 'node:assert/strict'
import test from 'node:test'
import { GRAPHIC_CAPABILITIES } from './graphic-capability.ts'
import { PLAN_PHASES, PLAN_TASKS, summarizePlan, taskById } from './graphic-plan.ts'
import { TOOLBOX } from './graphic-toolbox.ts'

const capabilityIds = new Set(GRAPHIC_CAPABILITIES.map((capability) => capability.id))
const toolIds = new Set(TOOLBOX.map((tool) => tool.id))

test('chaque phase a un but, un critère de sortie et au moins une tâche', () => {
  for (const phase of PLAN_PHASES) {
    assert.match(phase.goal.trim(), /\S.{15,}/, `${phase.id} sans but`)
    assert.match(phase.exit.trim(), /\S.{15,}/, `${phase.id} sans critère de sortie`)
    assert.ok(
      PLAN_TASKS.some((task) => task.phase === phase.id),
      `${phase.id} n’a aucune tâche`,
    )
  }
  assert.equal(PLAN_PHASES[0].id, 'P0')
  assert.equal(PLAN_PHASES[0].blocking, true, 'la phase de parité doit bloquer le reste')
})

test('chaque tâche est finissable : cible, critère, taille', () => {
  for (const task of PLAN_TASKS) {
    assert.ok(task.targets.length > 0, `${task.id} ne dit pas quoi modifier`)
    assert.match(task.gate.trim(), /\S.{25,}/, `${task.id} sans critère de sortie vérifiable`)
    assert.ok(['S', 'M', 'L'].includes(task.size), `${task.id} sans estimation`)
    for (const target of task.targets) {
      // `package.json` est la seule cible racine admise : c'est le retrait de dépendances.
      const allowed = /^(src|server|scripts|docs)\//.test(target) || target === 'package.json'
      assert.ok(allowed, `${task.id} cible hors périmètre : ${target}`)
    }
  }
  const ids = new Set(PLAN_TASKS.map((task) => task.id))
  assert.equal(ids.size, PLAN_TASKS.length, 'identifiants de tâche dupliqués')
})

test('le graphe de dépendances est cohérent et sans cycle', () => {
  for (const task of PLAN_TASKS) {
    for (const dependency of task.dependsOn) {
      assert.ok(taskById(dependency), `${task.id} dépend d’une tâche inconnue : ${dependency}`)
      assert.notEqual(dependency, task.id, `${task.id} dépend d’elle-même`)
      const order = PLAN_PHASES.findIndex((phase) => phase.id === taskById(dependency)!.phase)
      const own = PLAN_PHASES.findIndex((phase) => phase.id === task.phase)
      assert.ok(order <= own, `${task.id} dépend d’une phase ultérieure (${dependency})`)
    }
  }
  // Détection de cycle par parcours en profondeur.
  const visiting = new Set<string>()
  const done = new Set<string>()
  const visit = (id: string) => {
    if (done.has(id)) return
    assert.ok(!visiting.has(id), `cycle détecté en ${id}`)
    visiting.add(id)
    for (const dependency of taskById(id)?.dependsOn ?? []) visit(dependency)
    visiting.delete(id)
    done.add(id)
  }
  for (const task of PLAN_TASKS) visit(task.id)
})

test('aucune capacité du contrat n’est laissée sans tâche', () => {
  const planned = new Set(PLAN_TASKS.flatMap((task) => task.capabilities))
  const missing = GRAPHIC_CAPABILITIES.filter((capability) => !planned.has(capability.id)).map(
    (capability) => capability.id,
  )
  assert.deepEqual(missing, [], 'des capacités ne sont planifiées nulle part')
  for (const task of PLAN_TASKS) {
    for (const id of task.capabilities) assert.ok(capabilityIds.has(id), `${task.id} : capacité inconnue ${id}`)
  }
})

test('les outils prévus existent dans la boîte, et le cœur du rendu est bien couvert', () => {
  const summary = summarizePlan()
  for (const task of PLAN_TASKS) {
    for (const id of task.tools) assert.ok(toolIds.has(id), `${task.id} : outil inconnu ${id}`)
  }
  // Le moteur doit être branché tôt : un plan qui repousse le rendu à la fin est un plan mort.
  const firstEngineTask = PLAN_TASKS.findIndex((task) => task.tools.includes('export.raster'))
  assert.ok(firstEngineTask >= 0 && firstEngineTask <= 2, 'le rendu serveur doit arriver dans les trois premières tâches')
  assert.deepEqual(summary.capabilitiesMissing, [])
  // Les outils non planifiés sont signalés, pas cachés.
  assert.ok(summary.toolsMissing.length < TOOLBOX.length / 2, `outils non planifiés : ${summary.toolsMissing.join(', ')}`)
})

test('le plan est dimensionné, pas décoratif', () => {
  const summary = summarizePlan()
  assert.ok(summary.tasks >= 25, `tâches : ${summary.tasks}`)
  assert.ok(summary.size.L >= 6, `trop peu de tâches lourdes : ${summary.size.L}`)
  assert.deepEqual(summary.blockingPhases, ['P0', 'P1'])
  assert.equal(summary.capabilitiesPlanned, GRAPHIC_CAPABILITIES.length)
  console.log(
    `\nPlan : ${summary.tasks} tâches sur ${summary.phases} phases (S ${summary.size.S} · M ${summary.size.M} · L ${summary.size.L})` +
      `\nCapacités planifiées : ${summary.capabilitiesPlanned}/${GRAPHIC_CAPABILITIES.length} · outils planifiés : ${summary.toolsPlanned}/${TOOLBOX.length}` +
      `\nPhases bloquantes : ${summary.blockingPhases.join(', ')}\n`,
  )
})
