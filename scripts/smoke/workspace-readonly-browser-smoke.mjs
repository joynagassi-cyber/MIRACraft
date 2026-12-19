import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { createDemoDocument } from '../../src/workspace/model.ts'
import { launchChromium } from './chromium.mjs'

/**
 * Preuve que l'atelier dit la vérité sur son stockage : quand le contenu existant n'a pas pu être
 * relu, il l'annonce **et** n'écrit plus. Un correctif qui protège les octets sans prévenir laisse
 * l'utilisateur travailler une session entière qu'il perdra en fermant l'onglet.
 *
 * Le contrôle positif compte autant : sans lui, un bandeau toujours affiché et un stockage jamais
 * écrit passeraient pour un succès.
 */

const KEY = 'miracraft.workspace.documents.v1'
const BROKEN = '{"projets":[{"id":"ancien-projet","pages":'
const failures = []

const root = resolve(import.meta.dirname, '../..')
const server = await createServer({ root, server: { port: 5206, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' })
await server.listen()
const browser = await launchChromium()

async function open(seed) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  await context.addInitScript(([key, value]) => {
    if (!window.localStorage.getItem(key)) window.localStorage.setItem(key, value)
  }, [KEY, seed])
  const page = await context.newPage()
  page.on('pageerror', (error) => failures.push(`pageerror : ${String(error).slice(0, 200)}`))
  await page.goto('http://127.0.0.1:5206/interaction-check.html', { waitUntil: 'networkidle' })
  await page.locator('[data-object-id] ellipse').first().waitFor({ timeout: 20000 })
  await page.waitForTimeout(300)
  return { context, page }
}

async function clickAnObject(page) {
  const point = await page.evaluate(() => {
    const rect = document.querySelector('[data-object-id] ellipse')?.closest('[data-object-id]').getBoundingClientRect()
    return rect ? { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 } : null
  })
  if (!point) throw new Error('ellipse sans boîte : l’artboard n’est pas affiché')
  await page.mouse.click(point.x, point.y)
  await page.waitForTimeout(400)
}

const observations = {}
try {
  // A. Contenu illisible : le bandeau s'affiche et les octets d'origine survivent au clic.
  const blocked = await open(BROKEN)
  const banner = blocked.page.locator('[data-readonly-banner]')
  observations.bannerCount = await banner.count()
  observations.bannerVisible = observations.bannerCount === 1 && await banner.isVisible()
  observations.bannerText = observations.bannerVisible ? ((await banner.textContent()) ?? '').replace(/\s+/g, ' ').trim().slice(0, 220) : ''
  if (!observations.bannerVisible) failures.push(`stockage illisible : ${observations.bannerCount} bandeau(x) affiché(s)`)
  else if (!/Enregistrement suspendu/.test(observations.bannerText)) failures.push(`bandeau sans titre attendu : « ${observations.bannerText} »`)
  // Sortie de secours : les octets d'origine doivent être téléchargeables, identiques.
  const link = blocked.page.locator('[data-recovery-download]')
  observations.recoveryLink = await link.count()
  if (observations.recoveryLink !== 1) failures.push(`stockage illisible : ${observations.recoveryLink} lien(s) de secours au lieu de 1`)
  else {
    const [download] = await Promise.all([blocked.page.waitForEvent('download', { timeout: 15000 }), link.click()])
    observations.recoveryName = download.suggestedFilename()
    observations.recoveryBytes = (await readFile(await download.path(), 'utf8'))
    if (!/^miracraft-stockage-illisible-.*\.json$/.test(observations.recoveryName)) failures.push(`nom de secours inattendu : ${observations.recoveryName}`)
    if (observations.recoveryBytes !== BROKEN) failures.push(`octets de secours différents : ${String(observations.recoveryBytes).length} au lieu de ${BROKEN.length}`)
  }
  await clickAnObject(blocked.page)
  observations.afterClick = await blocked.page.evaluate((key) => window.localStorage.getItem(key), KEY)
  if (observations.afterClick !== BROKEN) {
    failures.push(`stockage illisible réécrit : ${String(observations.afterClick).length} octets au lieu de ${BROKEN.length}`)
  }
  await blocked.context.close()

  // B. Contrôle positif : stockage valide, pas de bandeau, et l'écriture a bien lieu.
  const valid = JSON.stringify([{ ...createDemoDocument(), id: 'projet-valide' }])
  const healthy = await open(valid)
  observations.healthyBanner = await healthy.page.locator('[data-readonly-banner]').count()
  observations.healthyRecoveryLink = await healthy.page.locator('[data-recovery-download]').count()
  if (observations.healthyRecoveryLink !== 0) failures.push('stockage valide : un lien de secours est proposé sans contenu bloqué')
  if (observations.healthyBanner !== 0) failures.push('stockage valide : un bandeau est affiché alors que rien n’est bloqué')
  await clickAnObject(healthy.page)
  observations.healthyAfterClick = await healthy.page.evaluate((key) => window.localStorage.getItem(key), KEY)
  if (observations.healthyAfterClick === valid) failures.push('stockage valide : aucune écriture après un clic, le contrôle positif ne prouve rien')
  await healthy.context.close()
} catch (error) {
  failures.push(String(error).slice(0, 300))
} finally {
  await browser.close()
  await server.close()
}

await mkdir(resolve(root, 'artifacts/workspace-readonly'), { recursive: true })
await writeFile(resolve(root, 'artifacts/workspace-readonly/summary.json'), JSON.stringify({ observations, failures }, null, 2))
console.log(`bandeau ${observations.bannerVisible} · secours ${observations.recoveryBytes === BROKEN} (${observations.recoveryName}) · octets illisibles intacts ${observations.afterClick === BROKEN} · écriture saine ${observations.healthyAfterClick !== undefined && observations.healthyAfterClick !== null}`)

if (failures.length > 0) {
  console.error(`Échec de la preuve de stockage (${failures.length}) :\n- ${failures.join('\n- ')}`)
  process.exit(1)
}
console.log('Stockage : un contenu illisible est annoncé, conservé intact et plus jamais réécrit ; un contenu sain est toujours enregistré.')
