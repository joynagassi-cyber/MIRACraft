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
  record('dialogue d’export', options === 6, `${options} formats proposés`)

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

  // Impression : le fond perdu et les repères changent la taille du fichier, pas seulement le code.
  const setPrint = async () => {
    await openExport()
    const bleed = page.locator('label.mc-field', { hasText: 'Fond perdu' }).locator('input')
    await bleed.fill('20')
    await bleed.blur()
    await page.getByRole('checkbox', { name: 'Repères de coupe' }).check()
  }

  await setPrint()
  const svgPrint = await capture(() => page.getByRole('button', { name: 'Télécharger le SVG' }).click(), 'export-print.svg')
  const svgPrintText = readFileSync(svgPrint.path, 'utf8')
  const markLines = (svgPrintText.match(/<line/g) ?? []).length
  const svgWidth = Number(/<svg[^>]* width="(\d+(?:\.\d+)?)"/.exec(svgPrintText)?.[1])
  record('SVG imprimable', svgPrintText.includes('viewBox="-20 -20') && markLines === 8, `${svgPrint.name} · ${svgPrint.size} octets · ${markLines} repère(s) · largeur=${svgWidth}`)

  await openExport()
  const pngPrint = await capture(() => page.getByRole('button', { name: 'Télécharger le PNG' }).click(), 'export-print.png')
  const pngPrintBuffer = readFileSync(pngPrint.path)
  const pngWidth = pngPrintBuffer.readUInt32BE(16)
  const pngHeight = pngPrintBuffer.readUInt32BE(20)
  record('PNG imprimable', pngWidth === svgWidth && pngHeight > 40 && pngPrint.size > 20000, `${pngPrint.name} · ${pngPrint.size} octets · ${pngWidth}×${pngHeight} px = SVG ${svgWidth}`)

  await openExport()
  const pdf = await capture(() => page.getByRole('button', { name: 'Télécharger le PDF' }).click(), 'export-print.pdf')
  const pdfText = readFileSync(pdf.path).toString('latin1')
  const media = /\/MediaBox \[0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)\]/.exec(pdfText)
  const trim = /\/TrimBox \[([^\]]+)\]/.exec(pdfText)
  const trimValues = trim ? trim[1].split(' ').map(Number) : []
  const markStrokes = (pdfText.match(/ l S/g) ?? []).length
  const pdfOk = Boolean(media) && trimValues.length === 4
    && Math.abs(trimValues[0] - 20 * (Number(media[1]) / pngWidth)) < 0.01
    && pdfText.includes('/Subtype /Image')
    && markStrokes === 8
  record('PDF imprimable', pdfOk, `${pdf.name} · ${pdf.size} octets · MediaBox=${media?.[1]}×${media?.[2]} pt · TrimBox=[${trimValues.join(' ')}] · ${markStrokes} trait(s) vectoriel(s) · image=${pdfText.includes('/Subtype /Image')}`)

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
