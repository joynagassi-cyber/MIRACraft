import assert from 'node:assert/strict'
import test from 'node:test'
import { createDemoDocument } from '../workspace/model.ts'
import { hashDocument } from '../socle/canonical.ts'
import { buildGraphicExportReport, graphicExportChecks } from './graphic-export-report.ts'

test('RND-PL-06 — l’export Graphic porte un rapport à trois états, non vérifié sans preuve tierce', () => {
  const document = createDemoDocument()
  const report = buildGraphicExportReport(document, 'pdf', '2026-12-14T12:00:00.000Z')
  assert.equal(report.targetSha256, hashDocument(document))
  assert.equal(report.verifiedWith, null)
  // Aucun export n'affirme une conformité PDF/X non vérifiée (RND-GB-13-C01).
  assert.equal(report.conform, false)
  const pdfx = report.checks.find((check) => check.ruleId === 'EXP-PDFX-001')
  assert.equal(pdfx?.status, 'not_applicable')
  assert.equal(pdfx?.state, 'unverified')
  assert.match(pdfx?.message ?? '', /jamais certifiée/)
  // Les contrôles non exécutés sont `unverified`, jamais `conform`.
  for (const status of ['skipped'] as const) {
    for (const check of graphicExportChecks(document, 'json').filter((item) => item.status === status)) {
      assert.equal(report.checks.find((item) => item.ruleId === check.ruleId)?.state, 'unverified')
    }
  }
})

test('RND-PL-06 — une preuve tierce est attachée mais ne remplace pas un contrôle non exécuté', () => {
  const document = createDemoDocument()
  const sha = hashDocument(document)
  const proof = { tool: 'callas pdfToolbox', version: '14.0', date: '2026-12-14', author: 'imprimeur', sha256: sha }
  // Avec les contrôles `skipped` du build actuel, le rapport reste non conforme même avec preuve :
  // une preuve ne remplace pas un contrôle non exécuté.
  const withProof = buildGraphicExportReport(document, 'pdf', '2026-12-14T12:00:00.000Z', proof)
  assert.equal(withProof.verifiedWith?.tool, 'callas pdfToolbox')
  assert.equal(withProof.conform, false)
  assert.ok(withProof.checks.some((check) => check.state === 'unverified'))
})

test('RND-PL-06 — un document sans objet exportable échoue au contrôle de structure', () => {
  const document = { ...createDemoDocument(), pages: [{ ...createDemoDocument().pages[0], objects: [] }] }
  const checks = graphicExportChecks(document, 'json')
  assert.equal(checks.find((check) => check.ruleId === 'EXP-STRUCT-001')?.status, 'fail')
})
