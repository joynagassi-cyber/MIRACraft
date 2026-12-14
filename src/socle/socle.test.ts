import assert from 'node:assert/strict'
import test from 'node:test'
import { canonicalJson, hashDocument } from './canonical.ts'
import { sha256Hex } from './hash.ts'
import { COMMON_ERROR_CODES, commonErrorCode, LEGACY_ERROR_CODE_MAP } from './errors.ts'
import { IDENTIFIER_RULE, newId, readDocumentHeader } from './identity.ts'
import { buildVerificationReport, isVerifiedWithProof, verificationStateOf, type CheckStatus } from './verification.ts'

test('le socle fournit un JSON canonique et une empreinte identiques aux implémentations précédentes', () => {
  assert.equal(canonicalJson({ b: 1, a: [2, undefined, { z: true, y: null }] }), '{"a":[2,null,{"y":null,"z":true}],"b":1}')
  assert.equal(canonicalJson({ a: undefined, b: 'x' }), '{"b":"x"}')
  // Même valeur SHA-256 que le vecteur de référence 'abc'.
  assert.equal(hashDocument('abc'), sha256Hex(new TextEncoder().encode('"abc"')))
  assert.notEqual(hashDocument('abc'), hashDocument('abcd'))
})

test('la règle d’identifiants est écrite : racines lisibles, identifiants internes opaques', () => {
  assert.equal(IDENTIFIER_RULE.root, 'readable-prefixed')
  assert.equal(IDENTIFIER_RULE.internal, 'opaque-uuid')
  const id = newId('product-proposal')
  assert.match(id, /^product-proposal-.+/)
  assert.notEqual(newId('page'), newId('page'))
})

test('l’enveloppe d’identité lit les trois documents, avec title ou name', () => {
  const header = readDocumentHeader({ schema: 'miracraft.brand/1', id: 'brand-1', name: 'Marque', revision: 3, updatedAt: '2026-12-14T10:00:00.000Z' })
  assert.deepEqual(header, { schema: 'miracraft.brand/1', id: 'brand-1', title: 'Marque', revision: 3, updatedAt: '2026-12-14T10:00:00.000Z' })
  assert.equal(readDocumentHeader({ schema: 'x', revision: 1 }), null)
})

test('le vocabulaire d’erreurs commun est partagé par les documents', () => {
  assert.deepEqual([...COMMON_ERROR_CODES], ['INVALID', 'CONFLICT', 'BROKEN_REFERENCE', 'PROVENANCE'])
  for (const legacy of Object.keys(LEGACY_ERROR_CODE_MAP)) assert.ok(commonErrorCode(legacy), legacy)
  assert.equal(commonErrorCode('REVISION_CONFLICT'), 'CONFLICT')
  assert.equal(commonErrorCode('CORRUPT_STORAGE'), 'INVALID')
  assert.equal(commonErrorCode('INCONNU'), undefined)
})

test('trois états de vérification : aucun statut non exécuté n’est assimilé à conforme', () => {
  const cases: Array<[CheckStatus, string]> = [
    ['pass', 'conform'], ['fail', 'non_conform'], ['warning', 'non_conform'],
    ['inconclusive', 'unverified'], ['not_applicable', 'unverified'], ['skipped', 'unverified'], ['error', 'unverified'],
  ]
  for (const [status, expected] of cases) assert.equal(verificationStateOf(status), expected, status)
})

test('un rapport d’export reste non vérifié sans preuve tierce, et conforme seulement avec une preuve valide', () => {
  const sha = 'a'.repeat(64)
  const checks = [
    { ruleId: 'EXP-001', label: 'Fond perdu', status: 'pass' as CheckStatus, message: 'ok' },
    { ruleId: 'EXP-002', label: 'Zone de sécurité', status: 'skip' as unknown as CheckStatus, message: 'n/a' },
  ]
  // Un statut inconnu (mal typé) ne doit pas faire passer pour conforme.
  checks[1].status = 'skipped'
  const withoutProof = buildVerificationReport({ id: 'rep-1', target: 'affiche.pdf', targetSha256: sha, createdAt: '2026-12-14T10:00:00.000Z', checks })
  assert.equal(withoutProof.conform, false)
  assert.equal(withoutProof.verifiedWith, null)
  assert.equal(withoutProof.checks[1].state, 'unverified')

  const passing = [{ ruleId: 'EXP-001', label: 'Fond perdu', status: 'pass' as CheckStatus, message: 'ok' }]
  const proof = { tool: 'callas pdfToolbox', version: '14', date: '2026-12-14', author: 'imprimeur', sha256: sha }
  assert.equal(isVerifiedWithProof(proof), true)
  assert.equal(isVerifiedWithProof({ ...proof, sha256: 'court' }), false)
  const withProof = buildVerificationReport({ id: 'rep-2', target: 'affiche.pdf', targetSha256: sha, createdAt: '2026-12-14T10:00:00.000Z', checks: passing, verifiedWith: proof })
  assert.equal(withProof.conform, true)
  // Un contrôle non exécuté empêche la conformité même avec une preuve.
  const incomplete = buildVerificationReport({ id: 'rep-2b', target: 'affiche.pdf', targetSha256: sha, createdAt: '2026-12-14T10:00:00.000Z', checks, verifiedWith: proof })
  assert.equal(incomplete.conform, false)
  // Une preuve sur une autre empreinte ne vaut pas vérification de ce fichier.
  const wrongTarget = buildVerificationReport({ id: 'rep-3', target: 'affiche.pdf', targetSha256: 'b'.repeat(64), createdAt: '2026-12-14T10:00:00.000Z', checks: passing, verifiedWith: proof })
  assert.equal(wrongTarget.conform, false)
})
