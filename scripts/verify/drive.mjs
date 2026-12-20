// Pilote de vérification : conduit l'application réelle et archive des preuves.
// Chaque commande laisse une trace dans artifacts/verify/<horodatage>/ : capture, relevé
// des éléments interactifs, état mesuré. Une preuve absente n'est pas un succès.
//
//   node scripts/verify/drive.mjs doctor
//   node scripts/verify/drive.mjs info
//   node scripts/verify/drive.mjs shot composer --goto '#/studio/graphic?project=p'
//   node scripts/verify/drive.mjs snapshot --goto '#/studios'
//   node scripts/verify/drive.mjs run scripts/verify/scenarios/composer.mjs
//
// Options communes : --url http://127.0.0.1:3000 (sinon démarre Vite sur 5301), --goto <route>.
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { launchChromium } from '../smoke/chromium.mjs'

const root = resolve(import.meta.dirname, '../..')
const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
const evidenceDir = resolve(root, 'artifacts/verify', stamp)

const argv = process.argv.slice(2)
const flag = (name) => {
  const index = argv.indexOf(`--${name}`)
  return index === -1 ? null : argv[index + 1]
}
const positional = argv.filter((value, index) => !value.startsWith('--') && !argv[index - 1]?.startsWith('--'))

const external = flag('url') ?? process.env.SHOTS_URL ?? null
let server = null
const base = external ?? 'http://127.0.0.1:5301'

async function ensureServer() {
  if (external) return
  server = await createServer({ root, server: { port: 5301, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' })
  await server.listen()
}

// Relevé des éléments interactifs : ce qu'un agent peut viser sans deviner de sélecteur.
const SNAPSHOT = () => {
  const name = (element) =>
    (element.getAttribute('aria-label') ||
      element.getAttribute('title') ||
      element.getAttribute('placeholder') ||
      element.textContent ||
      '').trim().replace(/\s+/g, ' ').slice(0, 60)
  const hint = (element) => {
    if (element.id) return `#${element.id}`
    const classes = [...element.classList].filter((value) => value.startsWith('mc-'))
    if (classes.length) return `.${classes.join('.')}`
    return element.tagName.toLowerCase()
  }
  const nodes = [...document.querySelectorAll('button, a[href], input, textarea, select, [role="tab"], [role="button"], [role="checkbox"]')]
  return nodes
    .filter((element) => {
      const box = element.getBoundingClientRect()
      return box.width > 1 && box.height > 1
    })
    .map((element) => {
      const box = element.getBoundingClientRect()
      return {
        hint: hint(element),
        tag: element.tagName.toLowerCase(),
        name: name(element),
        disabled: element.disabled === true || element.getAttribute('aria-disabled') === 'true',
        box: [Math.round(box.x), Math.round(box.y), Math.round(box.width), Math.round(box.height)],
      }
    })
}

async function withSession(work) {
  await ensureServer()
  await mkdir(evidenceDir, { recursive: true })
  const browser = await launchChromium()
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  const session = {
    page,
    base,
    evidenceDir,
    async goto(route) {
      await page.goto(`${base}/${route ?? ''}`, { waitUntil: 'networkidle' })
      await page.waitForTimeout(400)
    },
    async shot(name, options = {}) {
      const path = resolve(evidenceDir, `${name}.png`)
      await page.screenshot({ path, ...options })
      return path
    },
    async snapshot() {
      return page.evaluate(SNAPSHOT)
    },
    async settle(ms = 500) {
      await page.waitForTimeout(ms)
    },
  }
  try {
    return await work(session)
  } finally {
    await browser.close()
    if (server) await server.close()
  }
}

const [command = 'info', argument] = positional
const goto = flag('goto')

if (command === 'doctor') {
  await ensureServer()
  const reachable = await fetch(`${base}/`).then((response) => response.status).catch((error) => String(error))
  console.log(`base : ${base}`)
  console.log(`serveur : ${external ? 'externe' : 'vite local'} — statut ${reachable}`)
  console.log(`preuves : ${evidenceDir}`)
  console.log(`chromium : ${process.env.CHROMIUM_PATH ?? 'détection automatique'}`)
  if (server) await server.close()
} else if (command === 'run') {
  if (!argument) throw new Error('usage : drive.mjs run <scenario.mjs>')
  const scenario = await import(resolve(process.cwd(), argument))
  const result = await withSession((session) => scenario.default(session))
  await writeFile(resolve(evidenceDir, 'result.json'), JSON.stringify(result ?? null, null, 2))
  console.log(JSON.stringify(result ?? null, null, 2))
  console.log(`preuves : ${evidenceDir}`)
} else {
  const result = await withSession(async (session) => {
    await session.goto(goto)
    if (command === 'info') {
      return session.page.evaluate(() => ({ title: document.title, route: location.hash, viewport: [innerWidth, innerHeight] }))
    }
    if (command === 'snapshot') {
      const nodes = await session.snapshot()
      await writeFile(resolve(evidenceDir, 'snapshot.json'), JSON.stringify(nodes, null, 2))
      return nodes
    }
    if (command === 'shot') {
      const path = await session.shot(argument ?? 'capture')
      return { path }
    }
    throw new Error(`commande inconnue : ${command}`)
  })
  console.log(JSON.stringify(result, null, 2))
  if (command !== 'info') console.log(`preuves : ${evidenceDir}`)
}
