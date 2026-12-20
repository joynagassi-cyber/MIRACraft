// Audit de design mesuré sur l'interface réelle : contraste du texte, cibles tactiles,
// texte tronqué sans ellipse, échelle des rayons. Rien n'est affirmé sans être lu dans le DOM.
// Usage : `SHOTS_URL=http://127.0.0.1:3000 npm run audit:design` (sinon démarre Vite).
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { launchChromium } from '../smoke/chromium.mjs'

const root = resolve(import.meta.dirname, '../..')
const outDir = resolve(root, 'artifacts/design')
const external = process.env.SHOTS_URL
const threshold = { contrastNormal: 4.5, contrastLarge: 3, tapTarget: 24, tapComfortable: 44 }
// Échelle de rayons du studio : toute valeur hors de cette liste est une dérive, pas un choix.
const radiusScale = ['4px', '8px', '12px', '16px', '28px', '999px', '50%']
// Échelle typographique de l'interface. La scène (artboard, moteur) porte du contenu de document :
// sa typographie appartient à l'utilisateur, pas au système de design.
const typeScale = ['10px', '12px', '14px', '16px', '20px']

const server = external ? null : await createServer({ root, server: { port: 5204, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' })
if (server) await server.listen()
const base = external ?? 'http://127.0.0.1:5204'

const browser = await launchChromium()
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
let audit
try {
  await page.goto(`${base}/#/studio/graphic?project=design-audit`, { waitUntil: 'networkidle' })
  await page.locator('.mc-agent-composer').waitFor({ timeout: 20000 })
  await page.waitForTimeout(800)
  audit = await page.evaluate((limits) => {
    const parse = (value) => {
      const numbers = value?.match(/[\d.]+/g)
      if (!numbers || numbers.length < 3) return null
      return numbers.slice(0, 4).map(Number)
    }
    const blend = (fg, bg) => {
      const alpha = fg[3] ?? 1
      return [0, 1, 2].map((index) => Math.round(fg[index] * alpha + bg[index] * (1 - alpha)))
    }
    const luminance = (rgb) => {
      const channel = (value) => { const c = value / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }
      return 0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2])
    }
    const ratio = (a, b) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100 }
    const backdrop = (element) => {
      const layers = []
      for (let node = element; node; node = node.parentElement) {
        const colour = parse(getComputedStyle(node).backgroundColor)
        if (colour && (colour[3] ?? 1) > 0) layers.push(colour)
      }
      return layers.reverse().reduce((below, layer) => blend(layer, below), [0, 0, 0])
    }
    const interfaceText = (element) => !element.closest('.mc-artboard-svg, .mc-engine-layer, canvas, .mc-icon-button')
    const visible = (element) => {
      const box = element.getBoundingClientRect()
      const style = getComputedStyle(element)
      return box.width > 1 && box.height > 1 && style.visibility !== 'hidden' && Number(style.opacity) > 0
    }
    const label = (element) => (element.getAttribute('aria-label') || element.textContent || element.tagName).trim().replace(/\s+/g, ' ').slice(0, 48)

    const contrasts = []
    for (const element of document.querySelectorAll('.studio-workspace *')) {
      if (!visible(element) || !interfaceText(element)) continue
      const ownsText = [...element.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim())
      if (!ownsText) continue
      const style = getComputedStyle(element)
      const size = Number.parseFloat(style.fontSize)
      if (!size || size < 10) continue
      const background = backdrop(element)
      const colour = parse(style.color)
      if (!colour) continue
      const foreground = blend(colour, background)
      const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700)
      const needed = large ? limits.contrastLarge : limits.contrastNormal
      contrasts.push({ label: label(element), size: Math.round(size * 10) / 10, ratio: ratio(foreground, background), needed })
    }

    const targets = []
    for (const element of document.querySelectorAll('.studio-workspace button, .studio-workspace a[href], .studio-workspace input, .studio-workspace select, .studio-workspace textarea, .studio-workspace [role="button"]')) {
      if (!visible(element)) continue
      const box = element.getBoundingClientRect()
      if (element.tagName === 'INPUT' && element.type === 'file' && box.width <= 2) continue
      targets.push({ label: label(element), tag: element.tagName.toLowerCase(), width: Math.round(box.width), height: Math.round(box.height) })
    }

    const truncated = []
    for (const element of document.querySelectorAll('.studio-workspace *')) {
      if (!visible(element)) continue
      const ownsText = [...element.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim())
      if (!ownsText) continue
      const style = getComputedStyle(element)
      if (style.textOverflow === 'ellipsis' || style.overflow === 'auto' || style.overflow === 'scroll') continue
      if (element.scrollWidth > element.clientWidth + 1 || element.scrollHeight > element.clientHeight + 1) {
        truncated.push({ label: label(element), scrollWidth: element.scrollWidth, clientWidth: element.clientWidth })
      }
    }

    const radii = {}
    for (const element of document.querySelectorAll('.studio-workspace *')) {
      if (!visible(element)) continue
      const radius = getComputedStyle(element).borderRadius
      if (radius && radius !== '0px') radii[radius] = (radii[radius] || 0) + 1
    }

    return {
      contrasts,
      typeSizes: Object.entries(contrasts.reduce((sizes, item) => ({ ...sizes, [`${item.size}px`]: (sizes[`${item.size}px`] || 0) + 1 }), {})).map(([size, count]) => ({ size, count })),
      targets,
      truncated,
      radii,
      textNodes: contrasts.length,
      contrastFailures: contrasts.filter((item) => item.ratio < item.needed).sort((a, b) => a.ratio - b.ratio),
      smallTargets: targets.filter((item) => item.width < limits.tapTarget || item.height < limits.tapTarget),
      uncomfortableTargets: targets.filter((item) => item.width < limits.tapComfortable || item.height < limits.tapComfortable).length,
    }
  }, threshold)
} finally {
  await browser.close()
  if (server) await server.close()
}

await mkdir(outDir, { recursive: true })
await writeFile(resolve(outDir, 'design-audit.json'), JSON.stringify({ threshold, ...audit }, null, 2))

const worst = audit.contrastFailures.slice(0, 6).map((item) => `${item.ratio} (seuil ${item.needed}) « ${item.label} »`)
console.log(`contraste : ${audit.contrastFailures.length} échec(s) sur ${audit.textNodes} textes`)
for (const line of worst) console.log(`  - ${line}`)
console.log(`cibles tactiles : ${audit.smallTargets.length} sous ${threshold.tapTarget} px, ${audit.uncomfortableTargets}/${audit.targets.length} sous ${threshold.tapComfortable} px`)
for (const item of audit.smallTargets.slice(0, 6)) console.log(`  - ${item.width}×${item.height} ${item.tag} « ${item.label} »`)
console.log(`texte tronqué sans ellipse : ${audit.truncated.length}`)
const offScale = Object.keys(audit.radii).filter((value) => !radiusScale.includes(value))
const offScaleType = audit.typeSizes.filter((item) => !typeScale.includes(item.size))
console.log(`tailles : ${audit.typeSizes.sort((a, b) => Number.parseFloat(b.size) - Number.parseFloat(a.size)).map((item) => `${item.size}×${item.count}`).join(' ')}`)
console.log(offScaleType.length ? `tailles hors échelle : ${offScaleType.map((item) => item.size).join(', ')}` : `toutes dans l'échelle ${typeScale.join(' / ')}`)
console.log(`rayons : ${Object.keys(audit.radii).length} valeurs — ${Object.entries(audit.radii).sort((a, b) => b[1] - a[1]).map(([value, count]) => `${value}×${count}`).join(' ')}`)
console.log(offScale.length ? `hors échelle : ${offScale.join(', ')}` : `tous dans l'échelle ${radiusScale.join(' / ')}`)

const failed = audit.contrastFailures.length > 0 || audit.smallTargets.length > 0 || offScale.length > 0 || offScaleType.length > 0
console.log(failed ? 'ÉCHEC — voir artifacts/design/design-audit.json' : 'OK — aucun texte sous le seuil, aucune cible sous 24 px')
process.exitCode = failed ? 1 : 0
