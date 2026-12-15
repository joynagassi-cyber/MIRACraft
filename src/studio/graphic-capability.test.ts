import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import {
  DELIVERABLE_LABELS,
  GRAPHIC_CAPABILITIES,
  assessCapabilities,
  familyReadiness,
  formatScorecard,
  summarizeCapabilities,
} from './graphic-capability.ts'

const SOURCE_ROOT = join(import.meta.dirname, '..')

/** Titres de tous les tests déclarés dans le dépôt, lus sur disque. */
export function collectTestTitles(root = SOURCE_ROOT): string[] {
  const titles: string[] = []
  const walk = (directory: string) => {
    for (const entry of readdirSync(directory)) {
      if (entry === 'node_modules' || entry === 'dist') continue
      const full = join(directory, entry)
      if (statSync(full).isDirectory()) {
        walk(full)
        continue
      }
      if (!entry.endsWith('.test.ts')) continue
      const content = readFileSync(full, 'utf8')
      for (const match of content.matchAll(/^test\(\s*'([^']+)'/gmu)) titles.push(match[1])
    }
  }
  walk(root)
  return titles
}

const titles = collectTestTitles()
const assessments = assessCapabilities(GRAPHIC_CAPABILITIES, titles)

test('aucune capacité n’est déclarée sans dire ce que le document doit porter', () => {
  for (const capability of GRAPHIC_CAPABILITIES) {
    assert.ok(capability.requires.trim().length > 10, `${capability.id} ne décrit pas son exigence`)
    assert.ok(capability.serves.length > 0, `${capability.id} ne sert aucun livrable`)
    assert.ok(['P0', 'P1', 'P2'].includes(capability.priority), `${capability.id} n'a pas de priorité`)
  }
  // Les identifiants sont uniques : une capacité ne peut pas être comptée deux fois.
  const ids = new Set(GRAPHIC_CAPABILITIES.map((capability) => capability.id))
  assert.equal(ids.size, GRAPHIC_CAPABILITIES.length)
})

test('une capacité « prouvée » cite au moins un test qui existe réellement', () => {
  const available = new Set(titles)
  for (const capability of assessments) {
    if (capability.status === 'proven') {
      assert.ok(capability.evidence.length > 0, `${capability.id} est prouvée sans preuve`)
      for (const title of capability.evidence) assert.ok(available.has(title), `${capability.id} cite un test absent : ${title}`)
    }
    // Une preuve citée mais absente est signalée, pas absorbée silencieusement.
    if (capability.status === 'partial') assert.ok(capability.missingEvidence.length > 0)
  }
})

test('la cible couvre les huit livrables demandés, chacun avec des P0 identifiés', () => {
  const readiness = familyReadiness(assessments)
  assert.equal(readiness.length, 8)
  for (const family of readiness) {
    assert.ok(DELIVERABLE_LABELS[family.family].length > 0)
    assert.ok(family.p0Total > 0, `${family.family} n'a aucune capacité P0 : il n'est pas mesurable`)
  }
})

test('le tableau de bord expose le manque réel, sans arrondir vers le haut', () => {
  // Le contrat n'est pas « tout est fait » : c'est « ce qui est dit fait est prouvé ».
  const summary = summarizeCapabilities(assessments)
  assert.equal(summary.proven + summary.partial + summary.planned, summary.total)
  assert.ok(summary.p0Coverage >= 0 && summary.p0Coverage <= 1)
  // Un studio ne peut pas être annoncé prêt pour un livrable que le modèle ne porte pas.
  for (const family of familyReadiness(assessments)) {
    if (family.ready) assert.equal(family.blockedBy.length, 0)
    else assert.ok(family.blockedBy.length > 0)
  }
  console.log(`\n${formatScorecard(assessments)}\n`)
})

test('les capacités P0 livrées cette passe restent prouvées', () => {
  const byId = new Map(assessments.map((item) => [item.id, item]))
  for (const id of ['vector.transform', 'vector.opacity', 'vector.gradient', 'out.svg', 'out.pdfx']) {
    assert.equal(byId.get(id)?.status, 'proven', `${id} a perdu sa preuve`)
  }
})
