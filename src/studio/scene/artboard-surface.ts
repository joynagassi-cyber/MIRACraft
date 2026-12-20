import type { Scene, SceneNode, ScenePage } from './scene.ts'
import { serializePathData } from './path.ts'
import type { PixelAdjustment } from '../image/adjustments.ts'
import { toneTable } from '../image/lut.ts'

/**
 * Surface d'artboard — la décision de rendu, isolée du React.
 *
 * Deux questions auxquelles ce module répond, et qui doivent être testables sans
 * navigateur :
 *   1. Peut-on rendre avec le moteur, ou faut-il le repli SVG ? Et si le moteur
 *      manque, **le dit-on** à l'utilisateur ?
 *   2. Comment une scène devient-elle un SVG complet, sans moteur ?
 *
 * Le repli n'est pas une dégradation honteuse : c'est ce qui permet d'ouvrir un
 * document quand CanvasKit ne charge pas (réseau coupé, WASM refusé, machine
 * ancienne). Mais un repli silencieux serait un mensonge : `notice` est toujours
 * renseigné quand le moteur n'est pas utilisé.
 */

export type EngineState = 'ready' | 'loading' | 'unavailable'

export type ArtboardStrategy = {
  mode: 'engine' | 'svg'
  /** Message à afficher quand l'aperçu n'est pas rendu par le moteur. `null` si tout va bien. */
  notice: string | null
  reason: string
}

export function resolveArtboardStrategy(state: EngineState, detail?: string): ArtboardStrategy {
  switch (state) {
    case 'ready':
      return { mode: 'engine', notice: null, reason: 'Moteur prêt : aperçu rendu par CanvasKit.' }
    case 'loading':
      return {
        mode: 'svg',
        notice: 'Moteur en cours de chargement — aperçu simplifié.',
        reason: 'Le WASM n’est pas encore disponible ; on n’attend pas pour afficher.',
      }
    case 'unavailable':
      return {
        mode: 'svg',
        notice: `Moteur indisponible — aperçu simplifié.${detail ? ` (${detail})` : ''}`,
        reason: detail ?? 'Échec de chargement du moteur.',
      }
  }
}

export type ViewportTransform = { scale: number; translateX: number; translateY: number }

export function viewportTransform(zoomPercent: number, panX = 0, panY = 0): ViewportTransform {
  const scale = Math.min(8, Math.max(0.05, zoomPercent / 100))
  return { scale, translateX: panX, translateY: panY }
}

/** Écran → page : nécessaire pour le hit-test (P1.4), déjà vérifiable ici. */
export function screenToPage(
  point: { x: number; y: number },
  transform: ViewportTransform,
): { x: number; y: number } {
  return {
    x: (point.x - transform.translateX) / transform.scale,
    y: (point.y - transform.translateY) / transform.scale,
  }
}

export function pageToScreen(
  point: { x: number; y: number },
  transform: ViewportTransform,
): { x: number; y: number } {
  return {
    x: point.x * transform.scale + transform.translateX,
    y: point.y * transform.scale + transform.translateY,
  }
}

/**
 * Scène → SVG complet. Troisième rendu issu de la **même** scène, et le seul qui
 * fonctionne sans moteur ni WASM.
 *
 * Limite assumée : le dégradé radial est approché par un `radialGradient` centré
 * (SVG ne connaît pas l'angle de notre modèle) et l'image sans contenu binaire
 * reste un rectangle de réserve.
 */
export function sceneToSvg(scene: Scene): string {
  const { page } = scene
  const defs: string[] = []
  const body: string[] = [
    `<rect x="0" y="0" width="${num(page.width)}" height="${num(page.height)}" fill="${attr(page.background)}"/>`,
  ]

  for (const node of page.nodes) {
    if (!node.visible) continue
    body.push(nodeToSvg(node, defs, page))
  }

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${num(page.width)} ${num(page.height)}" width="${num(page.width)}" height="${num(page.height)}" role="img" data-scene="miracraft.scene/1">`,
    defs.length > 0 ? `<defs>${defs.join('')}</defs>` : '',
    body.join(''),
    '</svg>',
  ].join('')
}

function nodeToSvg(node: SceneNode, defs: string[], page: ScenePage): string {
  const safeId = node.id.replace(/[^a-zA-Z0-9_-]/g, '')
  let markup = nodeMarkup(node, defs)
  if (node.adjust && node.adjust.length > 0) {
    // Un filtre par étape, dans l'ordre de la pile : `feColorMatrix` ne mélange pas les
    // canaux comme `feComponentTransfer`, et les tables sont celles du rendu serveur.
    const filterId = `adjust-${safeId}`
    defs.push(
      `<filter id="${filterId}" filterUnits="userSpaceOnUse" x="0" y="0" width="${num(page.width)}" height="${num(page.height)}" color-interpolation-filters="sRGB">` +
        adjustmentPrimitives(node.adjust) +
      `</filter>`,
    )
    markup = `<g filter="url(#${filterId})">${markup}</g>`
  }
  if (node.alphaMask?.href) {
    // Masque alpha : le SVG par défaut masque par luminance, d'où `mask-type: alpha`.
    const maskId = `mask-${safeId}`
    defs.push(
      `<mask id="${maskId}" maskUnits="userSpaceOnUse" x="${num(node.x)}" y="${num(node.y)}" width="${num(node.width)}" height="${num(node.height)}" style="mask-type:alpha">` +
        `<image x="${num(node.x)}" y="${num(node.y)}" width="${num(node.width)}" height="${num(node.height)}" href="${attr(node.alphaMask.href)}" preserveAspectRatio="none"/>` +
      `</mask>`,
    )
    markup = `<g mask="url(#${maskId})">${markup}</g>`
  }
  if (!node.clip) return markup
  const clipId = `clip-${safeId}`
  defs.push(`<clipPath id="${clipId}"><path d="${attr(serializePathData(node.clip.commands))}"/></clipPath>`)
  return `<g clip-path="url(#${clipId})">${markup}</g>`
}

function adjustmentPrimitives(adjustments: readonly PixelAdjustment[]): string {
  return adjustments
    .map((adjustment) => {
      if (adjustment.kind === 'saturation') {
        // Même luma Rec. 709 que `applyAdjustments` : le filtre SVG `saturate` la définit ainsi.
        return `<feColorMatrix type="saturate" values="${num(1 + adjustment.amount)}"/>`
      }
      const table = Array.from(toneTable(adjustment)).join(' ')
      return `<feComponentTransfer><feFuncR type="table" tableValues="${table}"/><feFuncG type="table" tableValues="${table}"/><feFuncB type="table" tableValues="${table}"/></feComponentTransfer>`
    })
    .join('')
}

function nodeMarkup(node: SceneNode, defs: string[]): string {
  const transform = rotationTransform(node)
  const opacity = node.opacity < 1 ? ` opacity="${num(node.opacity)}"` : ''
  const fill = fillValue(node, defs)

  switch (node.kind) {
    case 'rect':
      return `<rect x="${num(node.x)}" y="${num(node.y)}" width="${num(node.width)}" height="${num(node.height)}" fill="${fill}"${strokeAttrs(node)}${transform}${opacity}/>`
    case 'ellipse':
      return `<ellipse cx="${num(node.x + node.width / 2)}" cy="${num(node.y + node.height / 2)}" rx="${num(node.width / 2)}" ry="${num(node.height / 2)}" fill="${fill}"${strokeAttrs(node)}${transform}${opacity}/>`
    case 'path': {
      const paint = node.stroke ? `fill="none"${strokeAttrs(node)}` : `fill="${fill}"`
      return `<path d="${attr(serializePathData(node.commands))}" ${paint}${transform}${opacity}/>`
    }
    case 'text': {
      const { fontSize, lineHeight, letterSpacing } = node.style
      const lines = node.lines
        .map(
          (line, index) =>
            `<tspan x="${num(node.x + (node.lineOffsets?.[index] ?? 0))}" y="${num(node.y + fontSize + index * fontSize * lineHeight)}">${escapeXml(line)}</tspan>`,
        )
        .join('')
      const spacing = letterSpacing ? ` letter-spacing="${num(letterSpacing)}"` : ''
      return `<text font-family="${attr(node.style.fontFamily)}" font-size="${num(fontSize)}" fill="${fill}" xml:space="preserve"${spacing}${transform}${opacity}>${lines}</text>`
    }
    case 'image': {
      const placeholder = `<rect x="${num(node.x)}" y="${num(node.y)}" width="${num(node.width)}" height="${num(node.height)}" fill="rgba(0,0,0,0.06)" data-image-placeholder="true"${transform}${opacity}/>`
      if (!node.href || !node.imageRect) return placeholder
      const { image, source, destination, clip } = node.imageRect
      const clipId = `image-${node.id.replace(/[^a-zA-Z0-9_-]/g, '_')}`
      defs.push(`<clipPath id="${clipId}"><rect x="${num(clip.x)}" y="${num(clip.y)}" width="${num(clip.width)}" height="${num(clip.height)}"/></clipPath>`)
      // viewBox = région gardée : le recadrage est dans l'image, la boîte ne fait que le projeter.
      return `<g clip-path="url(#${clipId})"${transform}${opacity}><svg x="${num(destination.x)}" y="${num(destination.y)}" width="${num(destination.width)}" height="${num(destination.height)}" viewBox="${num(source.x)} ${num(source.y)} ${num(source.width)} ${num(source.height)}" preserveAspectRatio="none"><image x="0" y="0" width="${num(image.width)}" height="${num(image.height)}" href="${attr(node.href)}" preserveAspectRatio="none"/></svg></g>`
    }
  }
}

function fillValue(node: SceneNode, defs: string[]): string {
  if (node.paint.kind === 'solid') return node.paint.color
  const id = `grad-${node.id.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const stops = node.paint.stops
    .map((stop) => `<stop offset="${num(stop.offset)}" stop-color="${attr(stop.color)}"/>`)
    .join('')
  if (node.paint.kind === 'radial-gradient') {
    defs.push(`<radialGradient id="${id}" cx="50%" cy="50%" r="50%">${stops}</radialGradient>`)
  } else {
    const radians = (node.paint.angle * Math.PI) / 180
    const dx = Math.cos(radians)
    const dy = Math.sin(radians)
    defs.push(
      `<linearGradient id="${id}" x1="${num(50 - dx * 50)}%" y1="${num(50 - dy * 50)}%" x2="${num(50 + dx * 50)}%" y2="${num(50 + dy * 50)}%">${stops}</linearGradient>`,
    )
  }
  return `url(#${id})`
}

function strokeAttrs(node: SceneNode): string {
  if (!node.stroke) return ''
  return ` stroke="${attr(node.stroke.color)}" stroke-width="${num(node.stroke.width)}"`
}

function rotationTransform(node: SceneNode): string {
  if (node.rotation === 0) return ''
  const centerX = node.x + node.width / 2
  const centerY = node.y + node.height / 2
  return ` transform="rotate(${num(node.rotation)} ${num(centerX)} ${num(centerY)})"`
}

function num(value: number): string {
  if (!Number.isFinite(value)) return '0'
  return Number.isInteger(value) ? String(value) : String(Math.round(value * 1000) / 1000)
}

/** Les attributs SVG passent par ici : une couleur ou une famille ne peut pas casser le document. */
function attr(value: string): string {
  return escapeXml(value)
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}
