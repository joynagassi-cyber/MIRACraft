// Recette navigateur des trois piliers MVP : Brand, Graphic, Product Design.
// Vérifie la création depuis une intention, la persistance, l'interopérabilité
// Brand → Graphic, les exports SVG/PNG et le parcours Product Design.
//
//   node scripts/smoke/mvp-pillars-browser-smoke.mjs
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { launchChromium } from './chromium.mjs'

const root = resolve(import.meta.dirname, '../..')
const projectId = `mvp-pillars-${Date.now()}`
const failures = []
const observations = {}
const check = (condition, message) => { if (!condition) failures.push(message) }

const brandRequest = 'Je lance une marque de produits naturels destinée aux jeunes consommateurs. Je recherche une identité moderne, accessible et inspirée de la nature.'
const graphicRequest = "Crée une affiche professionnelle pour annoncer une conférence sur l'entrepreneuriat des jeunes. Style moderne et chaleureux, public cible : étudiants et jeunes entrepreneurs."
const productRequest = 'Je veux créer une application mobile qui aide les familles à gérer leur budget mensuel, suivre leurs dépenses et planifier leurs économies.'

const server = await createServer({ root, server: { port: 5204, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' })
await server.listen()
const { port } = server.httpServer.address()
const browser = await launchChromium()
try {
  const page = await browser.newPage({ acceptDownloads: true })
  page.on('pageerror', (error) => failures.push(`pageerror: ${error.message}`))
  const base = `http://127.0.0.1:${port}`
  await page.goto(`${base}/`)

  // 1. Brand : création depuis une intention, édition et persistance.
  await page.goto(`${base}/#/studio/brand?project=${encodeURIComponent(projectId)}`)
  await page.locator('[data-studio="brand"]').waitFor({ timeout: 30_000 })
  await page.getByPlaceholder('Demandez une modification du canvas…').fill(brandRequest)
  await page.getByRole('button', { name: 'Envoyer à l’agent' }).click()
  await page.getByText('Identité « Produits Naturels » proposée').waitFor({ timeout: 15_000 })
  await page.getByRole('button', { name: 'Accepter' }).last().click()
  await page.waitForFunction(({ id }) => localStorage.getItem(`miracraft.brand.v1.brand-system/${encodeURIComponent(id)}`)?.includes('Produits Naturels') ?? false, { id: projectId }, { timeout: 15_000 })
  observations.brandName = await page.locator('.mc-brand-identity input').first().inputValue()
  observations.brandPalette = await page.locator('.mc-brand-token-list').innerText()
  observations.brandTypography = await page.locator('.mc-brand-typography input').evaluateAll((inputs) => inputs.map((input) => input.value))
  check(observations.brandName === 'Produits Naturels', `nom de marque inattendu : ${observations.brandName}`)
  check(observations.brandPalette.includes('#2F6B4F'), 'palette nature absente')
  check(observations.brandTypography.includes('Fraunces'), 'typographie Fraunces absente')
  check(!(await page.getByText('les releases existantes ne peuvent pas être réécrites').count()), 'erreur d’immuabilité après acceptation Brand')

  await page.reload()
  await page.locator('[data-studio="brand"]').waitFor({ timeout: 30_000 })
  observations.brandNameAfterReload = await page.locator('.mc-brand-identity input').first().inputValue()
  check(observations.brandNameAfterReload === 'Produits Naturels', 'marque non restaurée après rechargement')

  // 2. Graphic : création d'une affiche, typographie Brand résolue, exports.
  await page.goto(`${base}/#/studio/graphic?project=${encodeURIComponent(projectId)}`)
  await page.locator('[data-studio="graphic"]').waitFor({ timeout: 30_000 })
  await page.getByPlaceholder('Demandez une modification du canvas…').fill(graphicRequest)
  await page.getByRole('button', { name: 'Envoyer à l’agent' }).click()
  await page.getByText('Visuel « Conférence sur l\'entrepreneuriat des jeunes » proposé').waitFor({ timeout: 15_000 })
  await page.getByRole('button', { name: 'Accepter' }).last().click()
  await page.waitForFunction(({ id }) => { const raw = localStorage.getItem('miracraft.workspace.documents.v1') ?? ''; return raw.includes(id) && raw.includes('Conférence') }, { id: projectId }, { timeout: 15_000 })
  observations.graphicPage = await page.locator('.mc-canvas-subtitle').innerText()
  check(observations.graphicPage.includes('2480 × 3508'), `format affiche inattendu : ${observations.graphicPage}`)
  const title = page.locator('.mc-artboard-svg text').filter({ hasText: 'Conférence' }).first()
  observations.graphicTitle = await title.textContent()
  observations.graphicTitleFont = await title.getAttribute('font-family')
  check(observations.graphicTitle.includes("l'entrepreneuriat"), 'titre de l’affiche absent')
  check((observations.graphicTitleFont ?? '').includes('Fraunces'), `typographie Brand non résolue : ${observations.graphicTitleFont}`)
  const titleBox = await title.boundingBox()
  const accentBox = await page.locator('.mc-artboard-svg ellipse').first().boundingBox()
  check(Boolean(titleBox && accentBox && titleBox.x + titleBox.width <= accentBox.x), 'le titre chevauche l’accent de marque')

  await title.click()
  const titleField = page.locator('.mc-property-section').filter({ hasText: 'Texte' }).locator('textarea').first()
  await titleField.fill('Titre modifié manuellement')
  await titleField.blur()
  await page.locator('.mc-artboard-svg text').filter({ hasText: 'Titre modifié manuellement' }).first().waitFor({ timeout: 10_000 })
  observations.manualTitle = await page.locator('.mc-artboard-svg text').filter({ hasText: 'Titre modifié manuellement' }).first().textContent()

  await page.getByRole('button', { name: 'Exporter' }).click()
  const [svgDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Télécharger le SVG' }).click(),
  ])
  const svgPath = await svgDownload.path()
  const svg = await readFile(svgPath, 'utf8')
  check(svg.includes('<svg') && svg.includes('Titre modifié manuellement'), 'SVG exporté incomplet')
  check(!svg.includes('var(--mc-font)'), 'SVG exporté contient encore une variable CSS')

  await page.getByRole('button', { name: 'Exporter' }).click()
  const [pngDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Télécharger le PNG' }).click(),
  ])
  const pngPath = await pngDownload.path()
  const png = await readFile(pngPath)
  check(png.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), 'signature PNG invalide')
  observations.pngBytes = png.length

  // 3. Modification ciblée du texte par l'agent, puis déplacement manuel d'un élément.
  await page.locator('.mc-artboard-svg text').filter({ hasText: 'Titre modifié manuellement' }).first().click()
  await page.getByPlaceholder('Demandez une modification du canvas…').fill('Change le titre en « Entrepreneuriat 2027 »')
  await page.getByRole('button', { name: 'Envoyer à l’agent' }).click()
  await page.getByRole('button', { name: 'Accepter' }).last().click()
  await page.getByText('Entrepreneuriat 2027').first().waitFor({ timeout: 15_000 })
  observations.targetedTitle = await page.locator('.mc-artboard-svg text').filter({ hasText: 'Entrepreneuriat 2027' }).first().textContent()
  check(observations.targetedTitle.includes('Entrepreneuriat 2027'), 'modification ciblée du titre non appliquée')

  const accent = page.locator('.mc-artboard-svg ellipse').first()
  await accent.click()
  const accentXBefore = Number(await accent.getAttribute('cx'))
  const positionInput = page.locator('.mc-property-section').filter({ hasText: 'Position' }).locator('input[type=number]').first()
  await positionInput.fill('1200')
  await positionInput.press('Enter')
  await page.waitForFunction(({ before }) => Number(document.querySelector('.mc-artboard-svg ellipse')?.getAttribute('cx') ?? before) !== before, { before: accentXBefore }, { timeout: 10_000 })
  observations.manualAccentX = Number(await accent.getAttribute('cx'))
  check(observations.manualAccentX !== accentXBefore, 'déplacement manuel de l’accent non appliqué')
  const fillInput = page.locator('.mc-property-section').filter({ hasText: 'Apparence' }).locator('input[type=color]').first()
  await fillInput.fill('#123456')
  await page.waitForFunction(() => document.querySelector('.mc-artboard-svg ellipse')?.getAttribute('fill') === '#123456', null, { timeout: 10_000 })
  observations.manualAccentFill = await accent.getAttribute('fill')
  check(observations.manualAccentFill === '#123456', 'couleur manuelle de l’accent non appliquée')

  // 4. Product Design : création, artefacts, prototype, validation et handoff.
  await page.goto(`${base}/#/studio/product?project=${encodeURIComponent(projectId)}`)
  await page.locator('[data-studio="product"]').waitFor({ timeout: 30_000 })
  await page.getByPlaceholder('Décrivez votre produit ou demandez une modification…').fill(productRequest)
  await page.getByRole('button', { name: 'Envoyer' }).click()
  await page.getByRole('button', { name: 'Accepter' }).last().click()
  await page.waitForFunction(({ id }) => localStorage.getItem(`miracraft.product.v1.product/${encodeURIComponent(id)}`)?.includes('Budget familial') ?? false, { id: projectId }, { timeout: 15_000 })
  const nav = (label) => page.locator('.pd-nav-item').filter({ hasText: label }).first()
  await nav('Vue d’ensemble').click()
  await page.locator('.pd-hero-card h1').waitFor({ timeout: 15_000 })
  observations.productTitle = await page.locator('.pd-hero-card h1').textContent()
  observations.productNav = await page.locator('.pd-artifact-nav').innerText()
  check(observations.productNav.includes('Exigences') && observations.productNav.includes('Écrans UI'), 'artefacts Product Design absents')

  await nav('Prototype').click()
  observations.prototype = await page.locator('.pd-view').innerText()
  check(observations.prototype.length > 40, 'prototype vide')
  await nav('Validation').click()
  observations.validation = await page.locator('.pd-view').innerText()
  check(observations.validation.includes('Révision évaluée : r2'), 'validation non liée à la révision courante')
  await nav('Handoff').click()
  observations.handoff = await page.locator('.pd-view').innerText()
  check(observations.handoff.length > 40, 'handoff vide')

  await page.reload()
  await page.locator('[data-studio="product"]').waitFor({ timeout: 30_000 })
  await nav('Vue d’ensemble').click()
  await page.locator('.pd-hero-card h1').waitFor({ timeout: 15_000 })
  observations.productTitleAfterReload = await page.locator('.pd-hero-card h1').textContent()
  check(observations.productTitleAfterReload === 'Budget familial', 'projet Product non restauré après rechargement')
} finally {
  await browser.close()
  await server.close()
}

console.log(JSON.stringify({ ok: failures.length === 0, failures, observations }, null, 2))
process.exitCode = failures.length === 0 ? 0 : 1
