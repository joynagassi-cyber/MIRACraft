import assert from 'node:assert/strict'
import test from 'node:test'
import { analyzeProductIntent } from './product-intent.ts'

test('PD-COR-01 — une demande de lecture est structurée avant construction', () => {
  const intent = analyzeProductIntent('Je veux une application de suivi de lecture pour enfants, avec des objectifs hebdomadaires et un journal de progression.')
  assert.equal(intent.domain, 'reading')
  assert.equal(intent.title, 'Suivi de lecture pour enfants')
  assert.match(intent.audience, /Enfants/)
  assert.ok(intent.features.includes('Objectifs hebdomadaires'))
  assert.ok(intent.features.includes('Journal de progression'))
  assert.equal(intent.complete, true)
  assert.equal(intent.supported, true)
})

test('PD-COR-01 — une reformulation conserve les éléments essentiels du produit', () => {
  const first = analyzeProductIntent('Je veux une application de suivi de lecture pour enfants, avec des objectifs hebdomadaires et un journal de progression.')
  const second = analyzeProductIntent('Une app pour suivre les lectures de mes enfants avec des objectifs chaque semaine et un journal de progression.')
  assert.equal(second.domain, first.domain)
  assert.equal(second.audience, first.audience)
  assert.deepEqual(second.features, first.features)
  assert.equal(second.title, first.title)
})

test('PD-COR-01 — rendez-vous et budget sont deux intentions distinctes', () => {
  const appointments = analyzeProductIntent('Je veux une application de gestion de rendez-vous pour un petit commerce.')
  const budget = analyzeProductIntent('Je veux une application de gestion du budget familial.')
  assert.equal(appointments.domain, 'appointments')
  assert.equal(budget.domain, 'budget')
  assert.notEqual(appointments.title, budget.title)
  assert.notDeepEqual(appointments.features, budget.features)
})

test('PD-COR-01 — une demande incomplète déclenche une clarification ciblée', () => {
  const intent = analyzeProductIntent('Je veux une application.')
  assert.equal(intent.complete, false)
  assert.ok(intent.missing.includes('domaine ou type de produit'))
  assert.match(intent.clarification ?? '', /Précisez/)
})

test('PD-COR-01 — un domaine hors périmètre est signalé, pas inventé', () => {
  const intent = analyzeProductIntent('Je veux une application de gestion de flotte de camions.')
  assert.equal(intent.supported, false)
  assert.equal(intent.complete, false)
  assert.match(intent.clarification ?? '', /ne couvre pas encore ce domaine/)
})
