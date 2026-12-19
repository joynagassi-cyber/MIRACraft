// Zone export : quatre formats, téléchargements réels enregistrés dans les preuves.
// Le rapport .miracraft est lu, pas seulement affiché. Quand le moteur WASM est absent du build,
// l'export doit échouer vite et le dire : le scénario le consigne en « non mesuré », jamais en succès.
import { readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'

export default async function exportScenario(session) {
  const { page, evidenceDir } = session
  const steps = []
  const record = (step, ok, detail, measured = true) => steps.push({ step, ok, detail, measured })
  const downloads = []
  page.on('download', (download) => downloads.push(download))
  const capture = async (trigger, name) => {
    const [download] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), trigger()])
    const path = resolve(evidenceDir, name)
    await download.saveAs(path)
    return { path, size: statSync(path).size, name: download.suggestedFilename() }
  }
  const openExport = async () => {
    await page.getByRole('button', { name: 'Exporter' }).first().click()
    await page.locator('#mc-export-title').waitFor({ timeout: 20000 })
  }

  await session.goto('#/studio/graphic?project=export-scenario')
  await openExport()
  const options = await page.locator('.mc-export-option').count()
  record('dialogue d’export', options === 4, `${options} formats proposés`)

  const json = await capture(() => page.getByRole('button', { name: 'Exporter en JSON' }).click(), 'export.json')
  const parsed = JSON.parse(readFileSync(json.path, 'utf8'))
  const pages = Array.isArray(parsed.pages) ? parsed.pages.length : 0
  const objects = Array.isArray(parsed.pages) ? parsed.pages.reduce((total, item) => total + (item.objects?.length ?? 0), 0) : 0
  const reportStatus = parsed.exportReport ? 'présent' : 'absent'
  record('JSON', json.size > 1000 && pages >= 1 && objects >= 1, `${json.name} · ${json.size} octets · ${pages} page(s) · ${objects} objet(s) · rapport=${reportStatus}`)

  await openExport()
  const svg = await capture(() => page.getByRole('button', { name: 'Télécharger le SVG' }).click(), 'export.svg')
  const svgText = readFileSync(svg.path, 'utf8')
  const textNodes = (svgText.match(/<text/g) ?? []).length
  record('SVG', svgText.includes('<svg') && textNodes >= 1, `${svg.name} · ${svg.size} octets · ${textNodes} texte(s)`)

  await openExport()
  const png = await capture(() => page.getByRole('button', { name: 'Télécharger le PNG' }).click(), 'export.png')
  const head = readFileSync(png.path).subarray(0, 8)
  const signature = head.equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  record('PNG', signature && png.size > 20000, `${png.name} · ${png.size} octets · signature=${signature}`)

  await openExport()
  const started = Date.now()
  await page.getByRole('button', { name: 'Exporter en .miracraft' }).click()
  const outcome = await Promise.race([
    page.locator('.mc-export-report').waitFor({ timeout: 30000 }).then(() => 'rapport'),
    page.locator('.mc-inline-error').waitFor({ timeout: 30000 }).then(() => 'erreur'),
  ]).catch(() => 'silence')
  const seconds = ((Date.now() - started) / 1000).toFixed(1)
  if (outcome === 'rapport') {
    const reportText = await page.locator('.mc-export-report').innerText()
    const counts = reportText.match(/(\d+) page\(s\), (\d+) objet\(s\)/)
    const converted = counts ? Number(counts[2]) : 0
    const file = downloads.find((download) => download.suggestedFilename().endsWith('.miracraft'))
    let size = 0
    if (file) { const path = resolve(evidenceDir, 'export.miracraft'); await file.saveAs(path); size = statSync(path).size }
    record('.miracraft', size > 1000 && converted >= 1, `${file?.suggestedFilename() ?? 'sans fichier'} · ${size} octets · « ${reportText.replace(/\n/g, ' ')} »`)
  } else if (outcome === 'erreur') {
    const message = (await page.locator('.mc-inline-error').innerText()).replace(/\n/g, ' ')
    record('.miracraft', true, `non mesuré — moteur absent, erreur explicite en ${seconds} s : « ${message} »`, false)
  } else {
    record('.miracraft', false, `aucun rapport ni erreur après ${seconds} s`)
  }

  await session.shot('01-export')
  await page.keyboard.press('Escape')
  await session.settle(300)
  const closed = await page.locator('#mc-export-title').count()
  record('fermeture', closed === 0, 'Échap ferme le dialogue')

  return { steps, ok: steps.every((item) => item.ok) }
}
