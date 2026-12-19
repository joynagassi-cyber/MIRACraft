import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createDemoDocument } from './model.ts'
import { loadWorkspaceDocuments, recoveryFileName } from './workspace-storage.ts'

const valid = () => [{ ...createDemoDocument(), id: 'projet-relu' }]

test('un stockage vide donne la démonstration et reste inscriptible', () => {
  const loaded = loadWorkspaceDocuments(null)
  assert.equal(loaded.documents.length, 1)
  assert.equal(loaded.issue, null)
  assert.equal(loaded.writable, true)
})

test('un stockage valide est relu tel quel', () => {
  const loaded = loadWorkspaceDocuments(JSON.stringify(valid()))
  assert.equal(loaded.documents[0].id, 'projet-relu')
  assert.equal(loaded.issue, null)
  assert.equal(loaded.writable, true)
})

test('un stockage illisible est conservé, pas écrasé', () => {
  const loaded = loadWorkspaceDocuments('{ pas du json')
  assert.equal(loaded.writable, false)
  assert.match(loaded.issue ?? '', /conservé intact/)
  assert.equal(loaded.documents[0].id, createDemoDocument().id)
})

test('un projet refusé par le parseur bloque l’écriture', () => {
  const broken = valid()
  broken[0] = { ...broken[0], pages: [{ ...broken[0].pages[0], objects: 'pas un tableau' }] } as never
  const loaded = loadWorkspaceDocuments(JSON.stringify(broken))
  assert.equal(loaded.writable, false)
  assert.match(loaded.issue ?? '', /projet illisible/)
})

test('un tableau vide reste inscriptible : il n’y a rien à perdre', () => {
  const loaded = loadWorkspaceDocuments('[]')
  assert.equal(loaded.writable, true)
  assert.equal(loaded.documents.length, 1)
  assert.match(loaded.issue ?? '', /aucun projet exploitable/)
})

test('le nom du fichier de secours est horodaté et sans deux-points', () => {
  const name = recoveryFileName(new Date('2026-12-18T22:31:07.123Z'))
  assert.equal(name, 'miracraft-stockage-illisible-2026-12-18-22-31-07.json')
})
