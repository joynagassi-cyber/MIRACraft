import type { CanvasKit, Canvas, Font, Image, Paint, Path, Shader, Surface, Typeface } from 'canvaskit-wasm'
import { tableMeasure } from '../poster/measure.ts'
import type { Scene, SceneNode, ScenePaint } from './scene.ts'
import { renderScaleFor } from './scene.ts'
import { pathSubpaths } from './path.ts'

/**
 * Rendu navigateur de la scène — CanvasKit (WASM Skia, Apache-2.0, ADR-039).
 *
 * Même scène, même géométrie, même ordre d'application que
 * `render-skia.server.ts`. C'est la seule façon de mesurer une parité plutôt que
 * de la promettre.
 *
 * Le chargement du WASM (2,82 Mio gzip) est **paresseux** : ce module ne
 * l'importe jamais statiquement, donc importer ce fichier ne charge rien. Le
 * premier appel à `loadCanvasKit()` paie le coût, les suivants non.
 */

export type CanvasKitLoaderOptions = {
  /** Résolution du `.wasm` ; par défaut laissée au chargeur de CanvasKit. */
  locateFile?: (file: string) => string
}

export type CanvasKitFactory = (options?: { locateFile?: (file: string) => string }) => Promise<CanvasKit>

let cached: Promise<CanvasKit> | null = null

export function loadCanvasKit(options: CanvasKitLoaderOptions = {}): Promise<CanvasKit> {
  if (!cached) {
    cached = (async () => {
      // Sous Node le paquet est CommonJS (`default`) ; Vite peut exposer la fabrique
      // directement. On accepte les deux plutôt que de dépendre du bundle.
      const module = (await import('canvaskit-wasm')) as unknown as { default?: CanvasKitFactory } & CanvasKitFactory
      const factory: CanvasKitFactory = typeof module.default === 'function' ? module.default : module
      if (typeof factory !== 'function') throw new Error('Fabrique CanvasKit introuvable dans le module chargé.')
      return factory(options.locateFile ? { locateFile: options.locateFile } : {})
    })()
    // Un échec de chargement n'est pas mémorisé : on doit pouvoir réessayer.
    cached.catch(() => {
      cached = null
    })
  }
  return cached
}

/** Pour les tests : force un nouveau chargement au prochain appel. */
export function resetCanvasKitCache(): void {
  cached = null
}

export type CanvasKitRenderOptions = {
  scale?: number
  /** Typeface unique utilisé pour le texte ; sans lui, le texte est ignoré. */
  typeface?: Typeface
}

export type RenderedRgba = {
  width: number
  height: number
  data: Uint8Array
  scale: number
  /**
   * Identifiants des nœuds de texte qui n'ont **pas** été dessinés faute de typeface.
   * CanvasKit n'écrit rien dans ce cas, sans erreur : sans cette liste, la perte est
   * invisible (mesuré : un titre absent pèse 0,2 % d'une affiche).
   */
  skippedText: string[]
}

export function renderSceneToRgba(ck: CanvasKit, scene: Scene, options: CanvasKitRenderOptions = {}): RenderedRgba {
  const scale = options.scale ?? 1
  const width = Math.max(1, Math.round(scene.page.width * scale))
  const height = Math.max(1, Math.round(scene.page.height * scale))
  const surface: Surface | null = ck.MakeSurface(width, height)
  if (!surface) throw new Error(`Surface CanvasKit indisponible pour ${width}×${height}.`)
  const skippedText: string[] = []
  try {
    const canvas = surface.getCanvas()
    canvas.scale(scale, scale)
    canvas.clear(colorFromCss(ck, scene.page.background))
    for (const node of scene.page.nodes) drawNode(ck, canvas, node, options.typeface, skippedText)
    const image: Image = surface.makeImageSnapshot()
    const pixels = image.readPixels(0, 0, {
      width,
      height,
      colorType: ck.ColorType.RGBA_8888,
      alphaType: ck.AlphaType.Unpremul,
      colorSpace: ck.ColorSpace.SRGB,
    })
    if (!pixels) throw new Error('Lecture des pixels impossible : la surface n’a rien produit.')
    return { width, height, data: new Uint8Array(pixels), scale, skippedText }
  } finally {
    surface.delete()
  }
}

export function renderSceneAtPageDpi(ck: CanvasKit, scene: Scene, options: CanvasKitRenderOptions = {}): RenderedRgba {
  return renderSceneToRgba(ck, scene, { ...options, scale: options.scale ?? renderScaleFor(scene.page) })
}

function drawNode(
  ck: CanvasKit,
  canvas: Canvas,
  node: SceneNode,
  typeface: Typeface | undefined,
  skippedText: string[],
): void {
  if (!node.visible) return
  canvas.save()
  if (node.rotation !== 0) {
    const centerX = node.x + node.width / 2
    const centerY = node.y + node.height / 2
    canvas.translate(centerX, centerY)
    canvas.rotate(node.rotation, 0, 0)
    canvas.translate(-centerX, -centerY)
  }
  if (node.clip) applyClip(ck, canvas, node.clip)

  switch (node.kind) {
    case 'rect': {
      const fill = fillPaintFor(ck, node.paint, node, node.opacity)
      canvas.drawRect(ck.XYWHRect(node.x, node.y, node.width, node.height), fill)
      fill.delete()
      if (node.stroke) {
        const stroke = strokePaintFor(ck, node.stroke.color, node.stroke.width, node.opacity)
        canvas.drawRect(ck.XYWHRect(node.x, node.y, node.width, node.height), stroke)
        stroke.delete()
      }
      break
    }
    case 'ellipse': {
      const fill = fillPaintFor(ck, node.paint, node, node.opacity)
      canvas.drawOval(ck.XYWHRect(node.x, node.y, node.width, node.height), fill)
      fill.delete()
      if (node.stroke) {
        const stroke = strokePaintFor(ck, node.stroke.color, node.stroke.width, node.opacity)
        canvas.drawOval(ck.XYWHRect(node.x, node.y, node.width, node.height), stroke)
        stroke.delete()
      }
      break
    }
    case 'path': {
      // CanvasKit 0.42 n'expose pas `moveTo`/`lineTo` : les contours se construisent
      // par liste de commandes (MOVE/CUBIC/CLOSE), pas par appels successifs.
      const commands: number[] = []
      for (const subpath of pathSubpaths(node.commands)) {
        commands.push(ck.MOVE_VERB, subpath.start.x, subpath.start.y)
        for (const segment of subpath.segments) {
          commands.push(ck.CUBIC_VERB, segment.c1.x, segment.c1.y, segment.c2.x, segment.c2.y, segment.to.x, segment.to.y)
        }
        if (subpath.closed) commands.push(ck.CLOSE_VERB)
      }
      const path: Path | null = commands.length === 0 ? null : ck.Path.MakeFromCmds(commands)
      if (!path) throw new Error(`Contour invalide pour l’objet ${node.id}.`)
      if (node.stroke) {
        const stroke = strokePaintFor(ck, node.stroke.color, node.stroke.width, node.opacity)
        canvas.drawPath(path, stroke)
        stroke.delete()
      } else {
        const fill = fillPaintFor(ck, node.paint, node, node.opacity)
        canvas.drawPath(path, fill)
        fill.delete()
      }
      path.delete()
      break
    }
    case 'text': {
      if (typeface) {
        const { fontSize, lineHeight, letterSpacing } = node.style
        const font: Font = new ck.Font(typeface, fontSize)
        // Mesuré : `None` donne l'écart le plus faible face au rendu serveur
        // (3,04 % contre 3,87 % avec le réglage par défaut) ; le reste de l'écart
        // vient du gamma d'anticrénelage, propre à chaque build Skia.
        font.setHinting(ck.FontHinting.None)
        const textPaint = new ck.Paint()
        textPaint.setAntiAlias(true)
        textPaint.setColor(
          colorFromCss(ck, node.paint.kind === 'solid' ? node.paint.color : '#000000', node.opacity),
        )
        node.lines.forEach((line, index) => {
          const x = node.x + (node.lineOffsets?.[index] ?? 0)
          const y = node.y + fontSize + index * fontSize * lineHeight
          if (letterSpacing === 0) {
            const blob = ck.TextBlob.MakeFromText(line, font)
            canvas.drawTextBlob(blob, x, y, textPaint)
            blob.delete()
            return
          }
          // L'approche n'existe pas dans l'API texte de 0.42 : on avance glyphe par glyphe.
          let pen = x
          for (const char of line) {
            const blob = ck.TextBlob.MakeFromText(char, font)
            canvas.drawTextBlob(blob, pen, y, textPaint)
            blob.delete()
            pen += tableMeasure(char, fontSize) + letterSpacing
          }
        })
        font.delete()
        textPaint.delete()
      } else {
        skippedText.push(node.id)
      }
      break
    }
    case 'image': {
      // Le contenu binaire passera par la couche asset (P4.1) : même réserve que côté serveur.
      const placeholder = new ck.Paint()
      placeholder.setColor(colorFromCss(ck, 'rgba(0,0,0,0.06)'))
      canvas.drawRect(ck.XYWHRect(node.x, node.y, node.width, node.height), placeholder)
      placeholder.delete()
      break
    }
  }

  canvas.restore()
}

function applyClip(ck: CanvasKit, canvas: Canvas, clip: NonNullable<SceneNode['clip']>): void {
  const commands: number[] = []
  for (const subpath of pathSubpaths(clip.commands)) {
    commands.push(ck.MOVE_VERB, subpath.start.x, subpath.start.y)
    for (const segment of subpath.segments) {
      commands.push(ck.CUBIC_VERB, segment.c1.x, segment.c1.y, segment.c2.x, segment.c2.y, segment.to.x, segment.to.y)
    }
    if (subpath.closed) commands.push(ck.CLOSE_VERB)
  }
  if (commands.length === 0) return
  const path: Path | null = ck.Path.MakeFromCmds(commands)
  if (!path) return
  canvas.clipPath(path, ck.ClipOp.Intersect, true)
  path.delete()
}

function strokePaintFor(ck: CanvasKit, color: string, width: number, opacity: number): Paint {
  const paint = new ck.Paint()
  paint.setAntiAlias(true)
  paint.setColor(colorFromCss(ck, color, opacity))
  paint.setStyle(ck.PaintStyle.Stroke)
  paint.setStrokeWidth(width)
  return paint
}

function fillPaintFor(
  ck: CanvasKit,
  paint: ScenePaint,
  node: { x: number; y: number; width: number; height: number },
  opacity: number,
): Paint {
  const result = new ck.Paint()
  result.setAntiAlias(true)
  result.setStyle(ck.PaintStyle.Fill)
  if (paint.kind === 'solid') {
    result.setColor(colorFromCss(ck, paint.color, opacity))
    return result
  }
  const shader = shaderFor(ck, paint, node, opacity)
  if (shader) result.setShader(shader)
  return result
}

function shaderFor(
  ck: CanvasKit,
  paint: Exclude<ScenePaint, { kind: 'solid' }>,
  node: { x: number; y: number; width: number; height: number },
  opacity: number,
): Shader | null {
  const colors = paint.stops.map((stop) => colorFromCss(ck, stop.color, opacity))
  const positions = paint.stops.map((stop) => stop.offset)
  if (paint.kind === 'radial-gradient') {
    const center = [node.x + node.width / 2, node.y + node.height / 2] as [number, number]
    return ck.Shader.MakeRadialGradient(
      center,
      Math.max(node.width, node.height) / 2,
      colors,
      positions,
      ck.TileMode.Clamp,
    )
  }
  const radians = (paint.angle * Math.PI) / 180
  const dx = Math.cos(radians)
  const dy = Math.sin(radians)
  const length = (Math.abs(dx) + Math.abs(dy)) / 2
  const start: [number, number] = [
    node.x + node.width * (0.5 - (dx * length) / 2),
    node.y + node.height * (0.5 - (dy * length) / 2),
  ]
  const end: [number, number] = [
    node.x + node.width * (0.5 + (dx * length) / 2),
    node.y + node.height * (0.5 + (dy * length) / 2),
  ]
  return ck.Shader.MakeLinearGradient(start, end, colors, positions, ck.TileMode.Clamp)
}

/**
 * `#rgb`, `#rrggbb`, `#rrggbbaa`, `rgb()` et `rgba()` uniquement — le reste est une erreur.
 *
 * Attention mesurée : dans `canvaskit-wasm` 0.42.0, `Paint.setColor` interprète les
 * composantes comme des **octets 0–255**, alors que `CanvasKit.Color()` documente des
 * flottants 0–1. Passer 0–1 produit un pixel à la valeur 1 — vérifié en comparant les
 * deux rendus, écart de 99 % avant correction. On renvoie donc des octets.
 */
export function colorFromCss(ck: CanvasKit, value: string, alphaOverride?: number): Float32Array {
  const trimmed = value.trim()
  let red = 0
  let green = 0
  let blue = 0
  let alpha = 1

  if (trimmed.startsWith('#')) {
    const hex = trimmed.slice(1)
    if (hex.length === 3) {
      red = parseInt(hex[0] + hex[0], 16)
      green = parseInt(hex[1] + hex[1], 16)
      blue = parseInt(hex[2] + hex[2], 16)
    } else if (hex.length === 6 || hex.length === 8) {
      red = parseInt(hex.slice(0, 2), 16)
      green = parseInt(hex.slice(2, 4), 16)
      blue = parseInt(hex.slice(4, 6), 16)
      if (hex.length === 8) alpha = parseInt(hex.slice(6, 8), 16) / 255
    } else {
      throw new Error(`Couleur hexadécimale invalide : ${value}`)
    }
  } else if (trimmed.startsWith('rgb')) {
    const match = trimmed.match(/rgba?\(([^)]+)\)/)
    if (!match) throw new Error(`Couleur rgb invalide : ${value}`)
    const parts = match[1].split(',').map((part) => Number.parseFloat(part.trim()))
    ;[red, green, blue] = parts
    if (parts.length === 4) alpha = parts[3]
  } else {
    throw new Error(`Couleur non prise en charge : ${value}`)
  }

  if ([red, green, blue].some((channel) => !Number.isFinite(channel))) {
    throw new Error(`Couleur illisible : ${value}`)
  }
  const finalAlpha = alphaOverride === undefined ? alpha : alpha * (alphaOverride / 255)
  return ck.Color(red, green, blue, finalAlpha * 255)
}
