// Recette indépendante de préparation à la bêta privée.
// Trois demandes Graphic inédites, deux Brand, interopérabilité Brand → Graphic,
// deux Product Design, clarification, persistance, exports et captures.
//
//   node scripts/smoke/private-beta-audit.mjs
import { readFile, stat } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { launchChromium } from './chromium.mjs'

const root = resolve(import.meta.dirname, '../..')
const evidence = resolve(root, 'docs/miracraft/integration/private-beta/evidence')
const failures = []
const observations = { consoleErrors: [], pageErrors: [], screenshots: [] }
const check = (condition, message) => { if (!condition) failures.push(message) }

const brandRequest = 'Je crée une marque de cosmétiques solides pour une clientèle urbaine, positionnement premium accessible, inspiration minérale.'
const brandRequest2 = 'Je lance une entreprise de services numériques pour des PME, positionnement moderne et accessible.'
const graphicRequests = [
  "Crée une affiche pour une conférence entrepreneuriale destinée aux jeunes diplômés. Style moderne et chaleureux, public cible : jeunes diplômés.",
  'Crée une publication sociale pour une campagne éducative sur les sciences. Style tech et lumineux, public cible : enseignants.',
  'Crée une affiche promotionnelle pour un événement culturel. Style élégant, public cible : familles.',
  'Crée une affiche pour un atelier de céramique. Style nature et artisanal, public cible : adultes.',
]
const productRequest = 'Je veux une application de gestion de rendez-vous pour un salon de coiffure, avec des rappels et des fiches clients.'
const productRequest2 = "Je veux une application de suivi des dépenses familiales avec budget mensuel et objectifs d'épargne."

const server = await createServer({ root, server: { port: 5205, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' })
await server.listen()
const { port } = server.httpServer.address()
const base = `http://127.0.0.1:${port}`
const browser = await launchChromium()

const page = await browser.newPage({ acceptDownloads: true, viewport: { width: 1440, height: 1000 } })
page.on('console', (message) => { if (message.type() === 'error' && !message.location().url.endsWith('/favicon.ico')) observations.consoleErrors.push({ text: message.text(), location: message.location() }) })
page.on('pageerror', (error) => observations.pageErrors.push(error.message))

const screenshot = async (name) => {
  await page.screenshot({ path: resolve(evidence, name), fullPage: true })
  observations.screenshots.push(name)
}
const projectIdFromUrl = () => new URLSearchParams(page.url().split('?')[1] ?? '').get('project') ?? ''
const waitBrand = () => page.locator('[data-studio="brand"]').waitFor({ timeout: 30_000 })
const waitGraphic = () => page.locator('[data-studio="graphic"]').waitFor({ timeout: 30_000 })
const waitProduct = () => page.locator('[data-studio="product"]').waitFor({ timeout: 30_000 })
const sendStudioAgent = async (request) => {
  await page.getByPlaceholder('Demandez une modification du canvas…').fill(request)
  await page.getByRole('button', { name: 'Envoyer à l’agent' }).click()
}
const acceptLast = async () => page.getByRole('button', { name: 'Accepter' }).last().click()
const switchTo = async (studio) => {
  await page.locator('.mc-studio-switch button').filter({ hasText: studio }).click()
  if (studio === 'Brand') await waitBrand(); else await waitGraphic()
}
const selectPage = async (name) => {
  const target = page.locator('.mc-page-select').filter({ hasText: name }).first()
  await target.click({ timeout: 5_000 }).catch(async () => { await target.dispatchEvent('click') })
}
const workspacePages = async (projectId) => page.evaluate(({ id }) => {
  const raw = localStorage.getItem('miracraft.workspace.documents.v1')
  const documents = raw ? JSON.parse(raw) : []
  const document = documents.find((item) => item.id === id)
  return document ? document.pages.map((item) => ({
    id: item.id,
    name: item.name,
    width: item.width,
    height: item.height,
    releaseId: item.releaseId,
    brandRef: item.brandRef,
    accent: item.objects.find((object) => object.name === 'Accent de marque')?.fill,
    title: item.objects.find((object) => object.name === 'Titre')?.text,
  })) : []
}, { id: projectId })
const waitForPageNamed = (projectId, name) => page.waitForFunction(({ id, name }) => {
  const raw = localStorage.getItem('miracraft.workspace.documents.v1')
  const documents = raw ? JSON.parse(raw) : []
  return documents.find((item) => item.id === id)?.pages?.some((item) => item.name === name) ?? false
}, { id: projectId, name }, { timeout: 15_000 })
const waitForPageCountNamed = (projectId, name, count) => page.waitForFunction(({ id, name, count }) => {
  const raw = localStorage.getItem('miracraft.workspace.documents.v1')
  const documents = raw ? JSON.parse(raw) : []
  return (documents.find((item) => item.id === id)?.pages?.filter((item) => item.name === name).length ?? 0) >= count
}, { id: projectId, name, count }, { timeout: 15_000 })
const brandRecord = async (projectId) => page.evaluate(({ id }) => {
  const raw = localStorage.getItem(`miracraft.brand.v1.brand-system/${encodeURIComponent(id)}`)
  return raw ? JSON.parse(raw) : null
}, { id: projectId })

try {
  // 1. Hub, portes d'entrée et environnement partagé.
  await page.goto(`${base}/`)
  await page.locator('.hero').waitFor({ timeout: 30_000 })
  observations.hub = await page.locator('.hero').innerText()
  observations.hubChips = await page.locator('#chips').innerText()
  check(/Graphic/.test(observations.hubChips) && /Brand/.test(observations.hubChips), 'les portes Graphic et Brand ne sont pas visibles dans le Hub')
  await screenshot('01-hub.png')

  await page.goto(`${base}/#/studios`)
  await page.locator('#studioGrid').waitFor({ timeout: 15_000 })
  observations.studios = await page.locator('#studioGrid').innerText()
  check(/Brand/.test(observations.studios) && /Graphic/.test(observations.studios), 'les deux portes Brand et Graphic ne sont pas visibles dans le Hub')
  await screenshot('02-studios.png')

  // 2. Brand : première identité, édition, release et persistance.
  await page.goto(`${base}/#/projects`)
  await page.getByRole('button', { name: 'Créer un projet', exact: true }).click()
  await page.waitForURL(/studio\/brand\?project=/, { timeout: 15_000 })
  const brandProject = projectIdFromUrl()
  check(Boolean(brandProject), 'aucun identifiant de projet Brand après création')
  await waitBrand()
  await sendStudioAgent(brandRequest)
  await page.getByText(/Identité .* proposée/).waitFor({ timeout: 15_000 })
  await acceptLast()
  await page.locator('.mc-brand-identity input').first().waitFor({ timeout: 15_000 })
  observations.brand1 = {
    name: await page.locator('.mc-brand-identity input').first().inputValue(),
    tokens: await page.locator('.mc-brand-token-list').innerText(),
    typography: await page.locator('.mc-brand-typography input').evaluateAll((inputs) => inputs.map((input) => input.value)),
  }
  check(observations.brand1.name === 'Cosmétiques Solides', `nom Brand 1 inattendu : ${observations.brand1.name}`)
  check(observations.brand1.tokens.includes('#111111'), 'palette premium attendue absente')
  check(observations.brand1.typography.includes('Source Serif 4'), 'typographie premium attendue absente')
  observations.brand1.canvas = await page.locator('.mc-artboard-svg').textContent()
  check(observations.brand1.canvas.includes('Cosmétiques Solides'), 'le canvas Brand ne reflète pas le nom de marque')
  await screenshot('03-brand-cosmetics.png')

  const brandNameInput = page.locator('.mc-brand-identity input').first()
  await brandNameInput.fill('Cosmétiques Minéraux')
  await brandNameInput.blur()
  await page.waitForFunction(({ id }) => localStorage.getItem(`miracraft.brand.v1.brand-system/${encodeURIComponent(id)}`)?.includes('Cosmétiques Minéraux') ?? false, { id: brandProject }, { timeout: 15_000 })
  observations.brandManualName = await brandNameInput.inputValue()
  check(observations.brandManualName === 'Cosmétiques Minéraux', 'édition manuelle du nom Brand non appliquée')
  await page.locator('.mc-artboard-svg text').filter({ hasText: 'Cosmétiques Minéraux' }).first().waitFor({ timeout: 10_000 })

  // 3. Graphic : première affiche épinglée à la release initiale.
  await switchTo('Graphic')
  await sendStudioAgent(graphicRequests[0])
  await page.getByText(/Visuel .* proposé/).waitFor({ timeout: 15_000 })
  await acceptLast()
  await page.locator('.mc-canvas-subtitle').waitFor({ timeout: 15_000 })
  await waitForPageNamed(brandProject, 'Affiche A4')
  observations.graphic1 = {
    subtitle: await page.locator('.mc-canvas-subtitle').innerText(),
    title: await page.locator('.mc-artboard-svg text').filter({ hasText: 'Conférence' }).first().textContent(),
    titleFont: await page.locator('.mc-artboard-svg text').filter({ hasText: 'Conférence' }).first().getAttribute('font-family'),
    pages: await workspacePages(brandProject),
  }
  check(observations.graphic1.subtitle.includes('2480 × 3508'), `format affiche 1 inattendu : ${observations.graphic1.subtitle}`)
  check(observations.graphic1.title.replace(/\s+/g, '').includes('Conférenceentrepreneuriale'), 'titre affiche 1 inattendu')
  check((observations.graphic1.titleFont ?? '').includes('Source Serif 4'), `typographie Brand 1 non résolue : ${observations.graphic1.titleFont}`)
  const exportContrast = await page.locator('.mc-export-button').evaluate((button) => ({ color: getComputedStyle(button).color, background: getComputedStyle(button).backgroundColor }))
  check(exportContrast.color !== exportContrast.background, 'le bouton Exporter est illisible (texte et fond identiques)')
  const conferencePage = observations.graphic1.pages.find((item) => item.name === 'Affiche A4')
  observations.graphic1.conferenceReleaseId = conferencePage?.releaseId
  check(conferencePage?.accent === '#111111', 'accent de la release initiale non appliqué')
  await screenshot('04-graphic-conference.png')

  // 4. Brand → Graphic : nouvelle release, ancien document épinglé, application explicite.
  await switchTo('Brand')
  const primary = page.locator('input[aria-label*="(color.primary)"]').first()
  await primary.fill('#1F3A5F')
  await page.waitForFunction(() => document.body.innerText.includes('Brouillon modifié'), null, { timeout: 10_000 })
  const releaseLabel = page.getByLabel('Nom de la release')
  await releaseLabel.fill('Minéral 2027')
  await page.getByRole('button', { name: 'Publier la release' }).click()
  await page.waitForFunction(({ id }) => {
    const raw = localStorage.getItem(`miracraft.brand.v1.brand-system/${encodeURIComponent(id)}`)
    return raw ? JSON.parse(raw).releases.length >= 2 : false
  }, { id: brandProject }, { timeout: 15_000 })
  observations.release2 = await brandRecord(brandProject)
  check(observations.release2?.releases?.length >= 2, 'deuxième release Brand non publiée')

  await switchTo('Graphic')
  await selectPage('Affiche A4')
  const oldAccent = await page.locator('.mc-artboard-svg ellipse').first().getAttribute('fill')
  const oldPages = await workspacePages(brandProject)
  const oldConference = oldPages.find((item) => item.name === 'Affiche A4')
  observations.pinnedBeforeApply = { accent: oldAccent, pages: oldPages }
  check(oldAccent === '#111111', `la page épinglée a été mise à jour silencieusement : ${oldAccent}`)
  check(oldConference?.releaseId === observations.graphic1.conferenceReleaseId, 'l’affiche n’est plus épinglée à sa release initiale')

  await switchTo('Brand')
  const applyButton = page.getByRole('button', { name: /Appliquer aux pages/ })
  await applyButton.waitFor({ timeout: 10_000 })
  await applyButton.click()
  await page.waitForFunction(({ id, releaseId }) => {
    const raw = localStorage.getItem('miracraft.workspace.documents.v1')
    const documents = raw ? JSON.parse(raw) : []
    const document = documents.find((item) => item.id === id)
    return document?.pages?.[0]?.releaseId === releaseId
  }, { id: brandProject, releaseId: observations.release2.currentReleaseId }, { timeout: 15_000 })
  await switchTo('Graphic')
  await selectPage('Affiche A4')
  const newAccent = await page.locator('.mc-artboard-svg ellipse').first().getAttribute('fill')
  observations.appliedRelease = { accent: newAccent, pages: await workspacePages(brandProject) }
  check(newAccent?.toLowerCase() === '#1f3a5f', `application explicite de la release non visible : ${newAccent}`)
  await screenshot('05-brand-release-applied.png')

  // 5. Brouillon non publié : une nouvelle affiche doit consommer la release épinglée.
  await switchTo('Brand')
  await page.locator('input[aria-label*="(color.primary)"]').first().fill('#ABCDEF')
  await page.waitForTimeout(500)
  await switchTo('Graphic')
  await sendStudioAgent(graphicRequests[3])
  await page.getByText(/Visuel .* proposé/).waitFor({ timeout: 15_000 })
  await acceptLast()
  await waitForPageCountNamed(brandProject, 'Affiche A4', 2)
  const draftPages = await workspacePages(brandProject)
  observations.draftIsolation = draftPages.map((item) => ({ name: item.name, accent: item.accent, releaseId: item.releaseId }))
  const ceramic = draftPages.filter((item) => item.name === 'Affiche A4').at(-1)
  check(Boolean(ceramic), 'affiche céramique absente')
  check(ceramic?.accent?.toLowerCase() === '#1f3a5f', `un brouillon non publié a contaminé une affiche épinglée : ${ceramic?.accent}`)

  // 6. Graphic : deux autres demandes inédites et vérification des formats.
  await switchTo('Graphic')
  for (let index = 1; index <= 2; index += 1) {
    await sendStudioAgent(graphicRequests[index])
    await page.getByText(/Visuel .* proposé/).waitFor({ timeout: 15_000 })
    await acceptLast()
    if (index === 1) await waitForPageNamed(brandProject, 'Post 1080 × 1350')
    else await waitForPageCountNamed(brandProject, 'Affiche A4', 3)
    await page.waitForTimeout(300)
    observations[`graphic${index + 1}`] = {
      subtitle: await page.locator('.mc-canvas-subtitle').innerText(),
      title: await page.locator('.mc-artboard-svg text').filter({ hasText: index === 1 ? 'Campagne' : 'Événement' }).first().textContent(),
      pages: await workspacePages(brandProject),
    }
    check(index === 1 ? observations.graphic2.subtitle.includes('1080 × 1350') : observations.graphic3.subtitle.includes('2480 × 3508'), `format affiche ${index + 1} inattendu`)
    await screenshot(index === 1 ? '06-graphic-social.png' : '07-graphic-cultural.png')
  }

  // 7. Graphic : édition manuelle, modification agentique ciblée, sauvegarde, reload, exports.
  await selectPage('Affiche A4')
  const title = page.locator('.mc-artboard-svg text').filter({ hasText: 'Conférence' }).first()
  await title.click()
  const titleField = page.locator('.mc-property-section').filter({ hasText: 'Texte' }).locator('textarea').first()
  await titleField.fill('Conférence entrepreneuriale 2027')
  await titleField.blur()
  await page.locator('.mc-artboard-svg text').filter({ hasText: 'Conférence entrepreneuriale 2027' }).first().waitFor({ timeout: 10_000 })
  await sendStudioAgent('Change le titre en « Entrepreneuriat 2027 »')
  await page.getByRole('button', { name: 'Accepter' }).last().click()
  await page.locator('.mc-artboard-svg text').filter({ hasText: 'Entrepreneuriat 2027' }).first().waitFor({ timeout: 15_000 })
  observations.graphicEdits = {
    title: await page.locator('.mc-artboard-svg text').filter({ hasText: 'Entrepreneuriat 2027' }).first().textContent(),
    audience: await page.locator('.mc-artboard-svg text').filter({ hasText: 'Jeunes diplômés' }).first().textContent(),
    pages: await workspacePages(brandProject),
  }
  check(observations.graphicEdits.audience.includes('Jeunes diplômés'), 'la modification agentique a écrasé un autre texte')

  await page.getByRole('button', { name: 'Exporter' }).click()
  const [svgDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Télécharger le SVG' }).click(),
  ])
  await svgDownload.saveAs(resolve(evidence, 'graphic-conference.svg'))
  const svgText = await readFile(resolve(evidence, 'graphic-conference.svg'), 'utf8')
  check(svgText.includes('Entrepreneuriat 2027') && !svgText.includes('var(--mc-font)'), 'export SVG incomplet ou non résolu')
  await page.getByRole('button', { name: 'Exporter' }).click()
  const [pngDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Télécharger le PNG' }).click(),
  ])
  await pngDownload.saveAs(resolve(evidence, 'graphic-conference.png'))
  observations.pngBytes = (await stat(resolve(evidence, 'graphic-conference.png'))).size
  check(observations.pngBytes > 10_000, 'export PNG vide ou trop petit')
  await screenshot('08-graphic-edited.png')

  await page.reload()
  await waitGraphic()
  await selectPage('Affiche A4')
  await page.locator('.mc-artboard-svg text').filter({ hasText: 'Entrepreneuriat 2027' }).first().waitFor({ timeout: 15_000 })
  observations.graphicAfterReload = await page.locator('.mc-artboard-svg text').filter({ hasText: 'Entrepreneuriat 2027' }).first().textContent()
  check(observations.graphicAfterReload.includes('Entrepreneuriat 2027'), 'édition Graphic non restaurée après rechargement')

  // 8. Deuxième Brand : création indépendante.
  await page.goto(`${base}/#/projects`)
  await page.getByRole('button', { name: 'Créer un projet', exact: true }).click()
  await page.waitForURL(/studio\/brand\?project=/, { timeout: 15_000 })
  const brandProject2 = projectIdFromUrl()
  check(brandProject2 !== brandProject, 'le deuxième projet Brand réutilise le premier identifiant')
  await waitBrand()
  await sendStudioAgent(brandRequest2)
  await page.getByText(/Identité .* proposée/).waitFor({ timeout: 15_000 })
  await acceptLast()
  await page.locator('.mc-brand-identity input').first().waitFor({ timeout: 15_000 })
  observations.brand2 = {
    name: await page.locator('.mc-brand-identity input').first().inputValue(),
    tokens: await page.locator('.mc-brand-token-list').innerText(),
    typography: await page.locator('.mc-brand-typography input').evaluateAll((inputs) => inputs.map((input) => input.value)),
  }
  check(observations.brand2.name === 'Services Numériques', `nom Brand 2 inattendu : ${observations.brand2.name}`)
  check(observations.brand2.tokens.includes('#2563EB'), 'palette tech attendue absente')
  await screenshot('09-brand-services.png')

  // 9. Product Design : projet 1, intention complète, artefacts, validation, prototype, handoff.
  await page.goto(`${base}/#/projects`)
  await page.getByRole('button', { name: 'Nouveau projet Product Design' }).click()
  await page.waitForURL(/studio\/product\?project=/, { timeout: 15_000 })
  const productProject1 = projectIdFromUrl()
  check(Boolean(productProject1), 'aucun identifiant de projet Product Design après création')
  await waitProduct()
  await page.getByPlaceholder('Décrivez votre produit ou demandez une modification…').fill(productRequest)
  await page.getByRole('button', { name: 'Envoyer' }).click()
  await page.locator('.pd-proposal').waitFor({ timeout: 15_000 })
  await acceptLast()
  await page.locator('.pd-hero-card h1').waitFor({ timeout: 15_000 })
  observations.product1 = {
    title: await page.locator('.pd-hero-card h1').textContent(),
    nav: await page.locator('.pd-artifact-nav').innerText(),
    brandPill: await page.locator('.pd-brand-pill').innerText(),
  }
  check(observations.product1.title === 'Gestion des rendez-vous', `titre Product 1 inattendu : ${observations.product1.title}`)
  check(!observations.product1.brandPill.includes('release-0'), `identifiant interne de release exposé : ${observations.product1.brandPill}`)
  for (const label of ['Brief', 'Exigences', 'Parcours', 'Wireframes', 'Écrans UI', 'Composants', 'Prototype', 'Validation', 'Handoff']) {
    check(observations.product1.nav.includes(label), `artefact Product manquant : ${label}`)
  }
  await screenshot('10-product-appointments.png')

  const nav = (label) => page.locator('.pd-nav-item').filter({ hasText: label }).first()
  await nav('Brief').click()
  const problemField = page.locator('label.pd-field').filter({ hasText: 'Problème' }).locator('textarea').first()
  await problemField.fill('Les rendez-vous du salon sont pris par téléphone et les créneaux se chevauchent.')
  await problemField.blur()
  await page.waitForTimeout(700)

  await nav('Validation').click()
  await page.locator('.pd-view .mc-button--action').filter({ hasText: 'Lancer la validation' }).first().click()
  await page.getByText('Révision évaluée').first().waitFor({ timeout: 15_000 })
  observations.validationCurrent = await page.locator('.pd-view').innerText()
  check(observations.validationCurrent.includes('courante'), 'validation courante non affichée')
  await page.getByRole('button', { name: 'Attester la revue humaine' }).click()
  await page.waitForTimeout(500)
  observations.humanReviewCurrent = await page.locator('.pd-view').innerText()
  check(observations.humanReviewCurrent.includes('Revue humaine') && observations.humanReviewCurrent.includes('courante'), 'attestation humaine courante non affichée')

  await nav('Brief').click()
  await problemField.fill('Les rendez-vous du salon sont pris par téléphone ; les créneaux se chevauchent encore.')
  await problemField.blur()
  await page.waitForTimeout(700)
  await nav('Validation').click()
  observations.validationStale = await page.locator('.pd-view').innerText()
  check(/périmée/i.test(observations.validationStale), 'une validation ancienne n’est pas marquée périmée après édition')
  check(/attestation périmée/i.test(observations.validationStale), 'l’attestation humaine n’est pas marquée périmée après édition')
  check(observations.validationStale.includes('ne valide pas la révision courante'), 'l’interface ne distingue pas validation périmée et validation courante')
  await screenshot('11-product-validation-stale.png')

  await page.getByPlaceholder('Décrivez votre produit ou demandez une modification…').fill('Modifie les créneaux pour ajouter un rappel SMS.')
  await page.getByRole('button', { name: 'Envoyer' }).click()
  await page.locator('.pd-proposal').waitFor({ timeout: 15_000 })
  await acceptLast()
  await page.waitForTimeout(700)
  await nav('Vue d’ensemble').click()
  observations.reviewFlags = await page.locator('.pd-view').innerText()
  check(/à examiner|à revoir/i.test(observations.reviewFlags), 'les artefacts dépendants ne sont pas signalés à revoir')

  await nav('Prototype').click()
  const screenBefore = await page.locator('.pd-ui-screen').getAttribute('data-screen-id')
  const prototypeButtons = page.locator('.pd-phone-frame button')
  const buttonCount = await prototypeButtons.count()
  let navigated = false
  for (let index = 0; index < Math.min(buttonCount, 5); index += 1) {
    await prototypeButtons.nth(index).click()
    await page.waitForTimeout(250)
    const screenAfter = await page.locator('.pd-ui-screen').getAttribute('data-screen-id')
    const stateAfter = await page.locator('.pd-prototype-state').innerText()
    if (screenAfter !== screenBefore || !stateAfter.includes('started=false')) { navigated = true; break }
  }
  observations.prototype = { screenBefore, buttonCount, navigated, text: await page.locator('.pd-prototype-view').innerText() }
  check(buttonCount > 0, 'aucune action interactive dans le prototype')
  check(navigated, 'aucune navigation ou mutation d’état dans le prototype')
  await screenshot('12-product-prototype.png')

  await nav('Handoff').click()
  await page.getByRole('button', { name: 'Générer le handoff' }).first().click()
  await page.waitForTimeout(500)
  const [handoffDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Exporter le handoff JSON' }).first().click(),
  ])
  await handoffDownload.saveAs(resolve(evidence, 'product-handoff.json'))
  const handoff = JSON.parse(await readFile(resolve(evidence, 'product-handoff.json'), 'utf8'))
  observations.handoff = { revision: handoff.revision, artifacts: handoff.artifacts?.length, dependencies: handoff.dependencies?.length, unverified: handoff.unverified?.length }
  check(handoff.revision > 0 && handoff.artifacts.length > 0 && handoff.dependencies.length > 0, 'handoff incomplet')
  await screenshot('13-product-handoff.png')

  await page.reload()
  await waitProduct()
  await nav('Brief').click()
  await page.waitForTimeout(500)
  observations.productAfterReload = await page.locator('label.pd-field').filter({ hasText: 'Problème' }).locator('textarea').first().inputValue()
  check(observations.productAfterReload.includes('créneaux se chevauchent encore'), 'édition manuelle Product non restaurée après rechargement')

  // 10. Product Design : deuxième intention complète.
  await page.goto(`${base}/#/projects`)
  await page.getByRole('button', { name: 'Nouveau projet Product Design' }).click()
  await page.waitForURL(/studio\/product\?project=/, { timeout: 15_000 })
  const productProject2 = projectIdFromUrl()
  check(productProject2 !== productProject1, 'le deuxième projet Product réutilise le premier identifiant')
  await waitProduct()
  await page.getByPlaceholder('Décrivez votre produit ou demandez une modification…').fill(productRequest2)
  await page.getByRole('button', { name: 'Envoyer' }).click()
  await page.locator('.pd-proposal').waitFor({ timeout: 15_000 })
  await acceptLast()
  await page.locator('.pd-hero-card h1').waitFor({ timeout: 15_000 })
  observations.product2 = {
    title: await page.locator('.pd-hero-card h1').textContent(),
    nav: await page.locator('.pd-artifact-nav').innerText(),
  }
  check(observations.product2.title === 'Budget familial', `titre Product 2 inattendu : ${observations.product2.title}`)
  await screenshot('14-product-budget.png')

  // 11. Product Design : clarification d'une demande incomplète.
  await page.goto(`${base}/#/projects`)
  await page.getByRole('button', { name: 'Nouveau projet Product Design' }).click()
  await page.waitForURL(/studio\/product\?project=/, { timeout: 15_000 })
  const productProject3 = projectIdFromUrl()
  await waitProduct()
  await page.getByPlaceholder('Décrivez votre produit ou demandez une modification…').fill('Je veux une application.')
  await page.getByRole('button', { name: 'Envoyer' }).click()
  await page.locator('.pd-proposal').waitFor({ timeout: 15_000 })
  observations.clarification = await page.locator('.pd-proposal').innerText()
  check(/Précisez/.test(observations.clarification), 'demande incomplète non clarifiée')
  check(!(await page.getByRole('button', { name: 'Accepter' }).count()), 'une demande incomplète peut être acceptée sans clarification')
  await screenshot('15-product-clarification.png')

  observations.projects = { brandProject, brandProject2, productProject1, productProject2, productProject3 }
} finally {
  await browser.close()
  await server.close()
}

check(observations.consoleErrors.length === 0, `erreurs console : ${observations.consoleErrors.map((item) => `${item.text} @ ${item.location.url}:${item.location.lineNumber}`).join(' | ')}`)
check(observations.pageErrors.length === 0, `erreurs page : ${observations.pageErrors.join(' | ')}`)
console.log(JSON.stringify({ ok: failures.length === 0, failures, observations }, null, 2))
process.exitCode = failures.length === 0 ? 0 : 1
