// Recette navigateur PD-COR-02 : validation courante, périmée, historique,
// attestation humaine et restauration après rechargement.
//
//   node scripts/smoke/pd-cor-02-browser-smoke.mjs
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { launchChromium } from './chromium.mjs'
import { createBrandSystemFromLegacy } from '../../src/studio/brand-system.ts'
import { createDemoDocument } from '../../src/workspace/model.ts'
import { createDemoProductProject } from '../../src/product-studio/product-agent.ts'
import { canonicalProductJson } from '../../src/product-studio/product-model.ts'
import { sha256Hex } from '../../src/engines/container.ts'

const root = resolve(import.meta.dirname, '../..')
const projectId = `pd-cor-02-browser-${Date.now()}`
const failures = []
const observations = {}
const server = await createServer({ root, server: { port: 5202, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' })
await server.listen()
const { port } = server.httpServer.address()
const browser = await launchChromium()
try {
  const page = await browser.newPage()
  page.on('pageerror', (error) => failures.push(`pageerror: ${error.message}`))
  await page.goto(`http://127.0.0.1:${port}/`)
  const brand = createBrandSystemFromLegacy(projectId, createDemoDocument().brand)
  const project = createDemoProductProject(projectId, brand, brand.currentReleaseId, '2026-12-14T10:00:00.000Z')
  const canonical = canonicalProductJson(project)
  const sha256 = sha256Hex(new TextEncoder().encode(canonical))
  await page.evaluate(({ key, value }) => localStorage.setItem(key, value), {
    key: `miracraft.product.v1.product/${encodeURIComponent(projectId)}`,
    value: JSON.stringify({ sha256, project }),
  })
  await page.goto(`http://127.0.0.1:${port}/#/studio/product?project=${encodeURIComponent(projectId)}`)
  await page.locator('[data-studio="product"]').waitFor({ timeout: 30_000 })

  const nav = (label) => page.locator('.pd-nav-item').filter({ hasText: label }).first()
  await nav('Validation').click()
  await page.getByText('Courante', { exact: true }).first().waitFor({ timeout: 10_000 })
  observations.initialRun = await page.locator('.pd-view .pd-stack').first().innerText()
  if (!observations.initialRun.includes('Révision évaluée : r1')) failures.push('révision évaluée initiale absente')

  await page.getByRole('button', { name: 'Attester la revue humaine' }).click()
  await page.getByText('Attestation courante', { exact: true }).first().waitFor({ timeout: 10_000 })
  observations.initialAttestation = await page.getByText('Attestation courante', { exact: true }).first().locator('..').innerText()

  await nav('Brief').click()
  const textarea = page.locator('.pd-view textarea').first()
  await textarea.fill('Problème modifié par le smoke PD-COR-02.')
  await textarea.press('Tab')
  await page.waitForFunction(() => document.querySelector('.pd-revision-pill')?.textContent?.includes('Révision 2'), null, { timeout: 10_000 })
  await page.waitForFunction(() => document.querySelector('.mc-save-state')?.textContent?.includes('Enregistré'), null, { timeout: 10_000 })

  await nav('Validation').click()
  await page.getByText('Périmée', { exact: true }).first().waitFor({ timeout: 10_000 })
  observations.staleRun = await page.locator('.pd-view .pd-stack').first().innerText()
  if (!observations.staleRun.includes('Révision évaluée : r1')) failures.push('révision évaluée périmée incorrecte')
  if (!observations.staleRun.includes('Révision courante : r2')) failures.push('révision courante absente après édition')
  const staleCount = await page.getByText('Périmée', { exact: true }).count()
  if (staleCount < 2) failures.push(`badges périmés insuffisants : ${staleCount}`)

  await page.reload()
  await page.locator('[data-studio="product"]').waitFor({ timeout: 30_000 })
  await nav('Validation').click()
  await page.getByText(/périmée/i).first().waitFor({ timeout: 10_000 })
  observations.afterReload = await page.locator('.pd-view .pd-stack').first().innerText()
  if (!observations.afterReload.includes('Révision évaluée : r1')) failures.push('état périmé non restauré après rechargement')

  await page.getByRole('button', { name: 'Relancer la validation' }).click()
  await page.getByText('Courante', { exact: true }).first().waitFor({ timeout: 10_000 })
  observations.afterRerun = await page.locator('.pd-view .pd-stack').first().innerText()
  if (!observations.afterRerun.includes('Révision évaluée : r2')) failures.push('nouvelle validation non liée à r2')
  const history = await page.getByRole('heading', { name: 'Historique des validations' }).locator('..').locator('..').innerText()
  if (!history.includes('Validation r1') || !history.includes('Validation r2')) failures.push('historique incomplet après relance')

  await page.getByRole('button', { name: 'Attester la revue humaine' }).click()
  await page.getByText('Attestation courante', { exact: true }).first().waitFor({ timeout: 10_000 })
  observations.afterReattest = await page.getByText('Attestation courante', { exact: true }).first().locator('..').innerText()
  if (!observations.afterReattest.includes('Révision examinée : r2')) failures.push('nouvelle attestation non liée à r2')
  const reviewHistory = await page.getByRole('heading', { name: 'Revue humaine' }).locator('..').locator('..').innerText()
  if (!reviewHistory.includes('r1') || !reviewHistory.includes('r2')) failures.push('historique des attestations incomplet')

  console.log(JSON.stringify({ ok: failures.length === 0, failures, observations }, null, 2))
} catch (error) {
  failures.push(error instanceof Error ? error.stack ?? error.message : String(error))
  console.log(JSON.stringify({ ok: false, failures, observations }, null, 2))
} finally {
  await browser.close()
  await server.close()
}
if (failures.length) process.exitCode = 1
