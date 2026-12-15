import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { createDemoDocument } from '../../workspace/model.ts'
import type { CanvasObject } from '../../workspace/model.ts'
import { buildScene } from '../scene/build-scene.ts'
import type { Scene } from '../scene/scene.ts'
import { renderSceneToPng } from '../scene/render-skia.server.ts'
import { renderSceneToRgba } from '../scene/render-canvaskit.ts'
import type { CanvasKit, Typeface } from 'canvaskit-wasm'
import { FontLibrary } from 'skia-canvas'
import { diffPixels } from './pixel-diff.ts'
import { decodePngToRgba } from './decode-png.server.ts'

/**
 * Rapport de parité sur formats réels — la clôture de la phase bloquante.
 *
 * Il ne « conseille » rien : il mesure chaque format livrable, écrit le chiffre,
 * et refuse de conclure quand il n'a pas mesuré. Un format non mesuré est
 * `non-mesuré`, jamais « probablement bon ».
 */

export type FormatSpec = {
  id: string
  label: string
  width: number
  height: number
  dpi: number
}

/** Les trois formats du registre exigés par ADR-039. */
export const PARITY_FORMATS: FormatSpec[] = [
  { id: 'poster', label: 'Affiche (2480 × 3508)', width: 2480, height: 3508, dpi: 300 },
  { id: 'square', label: 'Post carré (1080 × 1080)', width: 1080, height: 1080, dpi: 150 },
  { id: 'banner', label: 'Bannière (1920 × 1080)', width: 1920, height: 1080, dpi: 96 },
]

export type ParityVerdict = 'conforme' | 'hors-seuil' | 'non-mesuré'

/** Vérification structurelle d'une zone de texte : l'encre existe-t-elle des deux côtés ? */
export type TextRegionCheck = {
  nodeId: string
  serverInk: number
  browserInk: number
  /** Écart relatif de quantité d'encre, null si le serveur n'a rien dessiné. */
  delta: number | null
  status: 'ok' | 'écart' | 'absent'
}

export type FormatParity = {
  id: string
  label: string
  width: number
  height: number
  dpi: number
  pixels: number
  /** Seuil appliqué, et pourquoi ce seuil-là. */
  gate: number
  gateWhy: string
  ratio: number | null
  changedPixels: number | null
  verdict: ParityVerdict
  /** Contrôle par zone : un ratio global ne voit pas un titre absent sur une affiche. */
  textRegions: TextRegionCheck[]
  structural: 'ok' | 'écart' | 'non-mesuré'
  serverMs: number
  browserMs: number
  pngBytes: number
}

export type ParityReport = {
  schema: 'miracraft.parity/1'
  documentHash: string
  engines: { server: string; browser: string; rendererVersion: number }
  formats: FormatParity[]
  overall: 'ok' | 'bloqué' | 'partiel'
}

/** Seuils d'ADR-039, amendement du 2026-12-12. */
export const GATE_GEOMETRY = 0.02
export const GATE_TEXT = 0.05

/**
 * Contenu d'affiche utilisé pour la mesure : des formes, du texte, un dégradé.
 *
 * `fontFamily` n'est pas cosmétique : sans famille épinglée, le serveur résout `sans-serif` via
 * Fontconfig et le navigateur via la typeface fournie. On mesurerait alors la substitution de
 * police, pas l'écart entre moteurs — et le résultat changerait d'une machine à l'autre.
 */
export function probeObjects(width: number, height: number, fontFamily = 'sans-serif'): CanvasObject[] {
  const base: Omit<CanvasObject, 'id' | 'name'> = {
    kind: 'rect',
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    fill: '#000000',
    stroke: 'none',
    strokeWidth: 0,
    visible: true,
    locked: false,
  }
  return [
    { ...base, id: 'ground', name: 'Fond', x: 0, y: 0, width, height, fill: '#fbfcff' },
    {
      ...base,
      id: 'block',
      name: 'Aplat',
      x: width * 0.08,
      y: height * 0.1,
      width: width * 0.84,
      height: height * 0.34,
      fill: '#0b1f3a',
      gradient: {
        type: 'linear',
        angle: 35,
        stops: [
          { offset: 0, color: '#0b1f3a' },
          { offset: 1, color: '#2f6fed' },
        ],
      },
    },
    {
      ...base,
      id: 'disc',
      name: 'Pastille',
      kind: 'ellipse',
      x: width * 0.62,
      y: height * 0.52,
      width: width * 0.24,
      height: width * 0.24,
      fill: '#f2c94c',
    },
    {
      ...base,
      id: 'headline',
      name: 'Titre',
      kind: 'text',
      x: width * 0.08,
      y: height * 0.5,
      width: width * 0.5,
      height: height * 0.12,
      text: 'Parité mesurée',
      fontSize: Math.max(12, Math.round(width * 0.045)),
      fontFamily,
      fill: '#111111',
    },
  ]
}

export function sceneForFormat(format: FormatSpec, objects?: CanvasObject[], fontFamily?: string): Scene {
  const document = createDemoDocument()
  return buildScene({
    ...document,
    pages: [
      {
        ...document.pages[1],
        id: `parity-${format.id}`,
        mode: 'graphic',
        width: format.width,
        height: format.height,
        dpi: format.dpi,
        background: '#ffffff',
        objects: objects ?? probeObjects(format.width, format.height, fontFamily),
      },
    ],
  })
}

export function hasText(scene: Scene): boolean {
  return scene.page.nodes.some((node) => node.kind === 'text' && node.visible && node.lines.some((line) => line.trim() !== ''))
}

export type ParityReportOptions = {
  formats?: FormatSpec[]
  /** Typeface partagée pour que la comparaison porte sur le moteur, pas sur la police. */
  typeface?: Typeface
  /** Facteur d'échelle ; 1 = taille de livraison. */
  scale?: number
  /** Contenu à mesurer ; par défaut la sonde standard (formes, dégradé, texte). */
  objects?: CanvasObject[]
  /**
   * Police épinglée pour les deux rendus. Fournir ce chemin enregistre la famille côté
   * skia-canvas et l'applique au texte : sans elle, on compare deux polices, pas deux moteurs.
   */
  fontPath?: string
  /** Famille utilisée quand `fontPath` est fourni. */
  fontFamily?: string
}

export const PARITY_FONT_FAMILY = 'MiraParitySans'

/**
 * Enregistre une famille côté skia-canvas.
 *
 * Passer par une fonction nommée évite une fausse alerte : `FontLibrary.use` ressemble à un Hook
 * React pour la règle `react-hooks/rules-of-hooks`, qui interdit tout appel `use*` hors composant.
 */
function registerSkiaFont(family: string, path: string): void {
  // eslint-disable-next-line react-hooks/rules-of-hooks -- `use` de skia-canvas, pas un Hook React
  FontLibrary.use(family, path)
}

export async function buildParityReport(ck: CanvasKit, options: ParityReportOptions = {}): Promise<ParityReport> {
  const formats = options.formats ?? PARITY_FORMATS
  const scale = options.scale ?? 1
  const fontFamily = options.fontPath ? (options.fontFamily ?? PARITY_FONT_FAMILY) : options.fontFamily
  if (options.fontPath) registerSkiaFont(fontFamily ?? PARITY_FONT_FAMILY, options.fontPath)
  const entries: FormatParity[] = []
  let documentHash = ''

  for (const format of formats) {
    const scene = sceneForFormat(format, options.objects, fontFamily)
    documentHash = scene.sourceHash
    const gate = hasText(scene) ? GATE_TEXT : GATE_GEOMETRY
    const gateWhy = hasText(scene)
      ? 'texte présent : 5 % de pixels + égalité structurelle (gamma d’anticrénelage, ADR-039 amendé)'
      : 'aucun texte : 2 % de pixels (seuil d’origine)'

    const serverStart = performance.now()
    const server = await renderSceneToPng(scene, { scale })
    const serverMs = Math.round(performance.now() - serverStart)

    const browserStart = performance.now()
    const browser = renderSceneToRgba(ck, scene, options.typeface ? { scale, typeface: options.typeface } : { scale })
    const browserMs = Math.round(performance.now() - browserStart)

    let ratio: number | null = null
    let changedPixels: number | null = null
    let textRegions: TextRegionCheck[] = []
    let structural: FormatParity['structural'] = 'ok'
    try {
      const serverPixels = decodePngToRgba(server.png)
      const diff = diffPixels(serverPixels, { width: browser.width, height: browser.height, data: browser.data })
      ratio = diff.ratio
      changedPixels = diff.changed
      if (hasText(scene)) {
        if (!options.typeface) {
          // Sans typeface, le rendu navigateur saute le texte : comparer donnerait un faux « conforme ».
          structural = 'non-mesuré'
          textRegions = []
        } else {
          textRegions = checkTextRegions(scene, serverPixels, { width: browser.width, height: browser.height, data: browser.data })
          structural = textRegions.some((region) => region.status !== 'ok') ? 'écart' : 'ok'
        }
      }
    } catch {
      ratio = null
      changedPixels = null
      structural = 'non-mesuré'
    }

    const verdict: ParityVerdict =
      ratio === null || structural === 'non-mesuré'
        ? 'non-mesuré'
        : ratio <= gate && structural === 'ok'
          ? 'conforme'
          : 'hors-seuil'
    entries.push({
      id: format.id,
      label: format.label,
      width: format.width,
      height: format.height,
      dpi: format.dpi,
      pixels: server.width * server.height,
      gate,
      gateWhy,
      ratio,
      changedPixels,
      verdict,
      textRegions,
      structural,
      serverMs,
      browserMs,
      pngBytes: server.png.length,
    })
  }

  const overall = entries.every((entry) => entry.verdict === 'conforme')
    ? 'ok'
    : entries.some((entry) => entry.verdict === 'hors-seuil')
      ? 'bloqué'
      : 'partiel'

  return {
    schema: 'miracraft.parity/1',
    documentHash,
    engines: { server: serverEngineVersion(), browser: browserEngineVersion(), rendererVersion: 1 },
    formats: entries,
    overall,
  }
}

/** Versions lues dans les paquets installés, jamais recopiées à la main. */
export function serverEngineVersion(): string {
  return `${readPackageVersion('skia-canvas')} (skia-canvas)`
}

export function browserEngineVersion(): string {
  return `${readPackageVersion('canvaskit-wasm')} (canvaskit-wasm)`
}

function readPackageVersion(name: string): string {
  try {
    const require = createRequire(import.meta.url)
    const { readFileSync } = require('node:fs') as typeof import('node:fs')
    const { dirname, join: joinPath } = require('node:path') as typeof import('node:path')
    // `name/package.json` n'est pas toujours exporté : on remonte depuis l'entrée réelle du module.
    let directory = dirname(require.resolve(name))
    for (let depth = 0; depth < 5; depth += 1) {
      const candidate = joinPath(directory, 'package.json')
      try {
        const parsed = JSON.parse(readFileSync(candidate, 'utf8')) as { name?: string; version?: string }
        if (parsed.name === name && parsed.version) return parsed.version
      } catch {
        // pas de package.json ici : on continue de remonter
      }
      directory = dirname(directory)
    }
    return 'inconnue'
  } catch {
    return 'inconnue'
  }
}

/** Typeface partagée : sans elle, le texte n'est pas comparable et le rapport le dit. */
export function loadComparisonTypeface(ck: CanvasKit, path = defaultFontPath()): Typeface | null {
  try {
    const bytes = new Uint8Array(readFileSync(path))
    return ck.Typeface.MakeFreeTypeFaceFromData(bytes.buffer as ArrayBuffer)
  } catch {
    return null
  }
}

function defaultFontPath(): string {
  const candidates = [
    '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    '/usr/share/fonts/TTF/DejaVuSans.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',
    '/System/Library/Fonts/Supplemental/Arial.ttf',
    'C:/Windows/Fonts/arial.ttf',
  ]
  return candidates.find((candidate) => {
    try {
      readFileSync(candidate)
      return true
    } catch {
      return false
    }
  }) ?? candidates[0]
}

/**
 * Compte l'encre d'une zone de texte des deux côtés.
 *
 * Mesuré : sur l'affiche 2480 × 3508, un titre entièrement absent ne pesait que
 * 0,20 % des pixels — sous le seuil de 2 %. Le ratio global est donc aveugle aux
 * petits éléments sur les grands formats ; seule la vérification par zone le voit.
 */
export function checkTextRegions(
  scene: Scene,
  server: RgbaPixels,
  browser: RgbaPixels,
  background = scene.page.background,
): TextRegionCheck[] {
  const reference = parseHex(background)
  return scene.page.nodes
    .filter((node) => node.kind === 'text' && node.visible)
    .map((node) => {
      const box = {
        x0: Math.max(0, Math.floor(node.x)),
        y0: Math.max(0, Math.floor(node.y)),
        x1: Math.min(server.width, Math.ceil(node.x + node.width)),
        y1: Math.min(server.height, Math.ceil(node.y + node.height)),
      }
      const serverInk = countInk(server, box, reference)
      const browserInk = countInk(browser, box, reference)
      if (serverInk === 0) {
        return { nodeId: node.id, serverInk, browserInk, delta: null, status: 'absent' as const }
      }
      const delta = Math.abs(browserInk - serverInk) / serverInk
      return {
        nodeId: node.id,
        serverInk,
        browserInk,
        delta,
        status: delta <= 0.1 && browserInk > 0 ? ('ok' as const) : ('écart' as const),
      }
    })
}

type RgbaPixels = { width: number; height: number; data: Uint8ClampedArray | Uint8Array }

function countInk(
  image: RgbaPixels,
  box: { x0: number; y0: number; x1: number; y1: number },
  background: [number, number, number],
): number {
  let ink = 0
  for (let y = box.y0; y < box.y1; y += 1) {
    for (let x = box.x0; x < box.x1; x += 1) {
      const index = (y * image.width + x) * 4
      const distance =
        Math.abs(image.data[index] - background[0]) +
        Math.abs(image.data[index + 1] - background[1]) +
        Math.abs(image.data[index + 2] - background[2])
      if (distance > 60) ink += 1
    }
  }
  return ink
}

function parseHex(value: string): [number, number, number] {
  const hex = value.replace('#', '')
  if (hex.length < 6) return [255, 255, 255]
  return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)]
}

export function formatParityMarkdown(report: ParityReport): string {
  const rows = report.formats.map(
    (entry) =>
      `| ${entry.label} | ${entry.width}×${entry.height} @ ${entry.dpi} dpi | ${entry.ratio === null ? '—' : `${(entry.ratio * 100).toFixed(3)} %`} | ${(entry.gate * 100).toFixed(0)} % | ${entry.structural} | ${entry.verdict} | ${entry.serverMs} / ${entry.browserMs} ms |`,
  )
  return [
    '### Parité navigateur / serveur',
    '',
    `| Format | Dimensions | Écart mesuré | Seuil | Structure | Verdict | Serveur / navigateur |`,
    '|---|---|---|---|---|---|---|',
    ...rows,
    '',
    `Document : \`${report.documentHash.slice(0, 16)}…\` · moteurs : ${report.engines.server} contre ${report.engines.browser}`,
    `Verdict global : **${report.overall}**`,
  ].join('\n')
}
