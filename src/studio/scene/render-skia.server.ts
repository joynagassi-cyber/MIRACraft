import { Canvas, Image, type SkiaContext, type SkiaImage } from 'skia-canvas'
import type { Scene, SceneNode, ScenePaint } from './scene.ts'
import { renderScaleFor } from './scene.ts'
import { pathSubpaths } from './path.ts'
import type { SceneClip } from './scene.ts'
import { applyAdjustments } from '../image/adjustments.ts'
import { markSegments } from '../print/print-spec.ts'

/**
 * Rendu serveur de la scène (Skia natif, `skia-canvas`, MIT — ADR-039).
 *
 * Ce rendu est la **référence** : il tourne sans navigateur, donc il est
 * utilisable par un agent et par la CI. Le rendu navigateur (CanvasKit) devra
 * s'en approcher à moins de 2 % de pixels (tâche P0.3).
 *
 * Il ne décide de rien : il exécute la scène telle qu'elle est construite.
 */

export type RenderOptions = {
  /** Facteur d'échelle appliqué aux dimensions de la page. */
  scale?: number
  /** Fond perdu en unités de page : la toile est agrandie d'autant de chaque côté. */
  bleed?: number
  /** Repères de coupe dans le fond perdu. Sans fond perdu, ils n'ont pas de place et ne sont pas dessinés. */
  marks?: boolean
}

export type RenderedImage = { png: Buffer; width: number; height: number; scale: number }
export type RenderedRaster = { rgba: Uint8ClampedArray; width: number; height: number; scale: number; bleed: number }

type Painted = { canvas: Canvas; width: number; height: number; scale: number; bleed: number }

async function paintScene(scene: Scene, options: RenderOptions): Promise<Painted> {
  const scale = options.scale ?? 1
  const bleed = Math.max(0, options.bleed ?? 0)
  const width = Math.max(1, Math.round((scene.page.width + 2 * bleed) * scale))
  const height = Math.max(1, Math.round((scene.page.height + 2 * bleed) * scale))
  const canvas = new Canvas(width, height)
  const ctx = canvas.getContext('2d')

  ctx.scale(scale, scale)
  ctx.translate(bleed, bleed)
  // Le fond couvre le fond perdu : une coupe à 3 mm ne doit pas révéler de blanc.
  ctx.fillStyle = scene.page.background
  ctx.fillRect(-bleed, -bleed, scene.page.width + 2 * bleed, scene.page.height + 2 * bleed)

  const images = await decodeImages(scene)
  for (const node of scene.page.nodes) drawNode(ctx, node, images)

  if (options.marks) {
    ctx.strokeStyle = '#000000'
    ctx.lineWidth = 1
    for (const segment of markSegments(scene.page.width, scene.page.height, bleed)) {
      ctx.beginPath()
      ctx.moveTo(segment.x1, segment.y1)
      ctx.lineTo(segment.x2, segment.y2)
      ctx.stroke()
    }
  }

  return { canvas, width, height, scale, bleed }
}

export async function renderSceneToPng(scene: Scene, options: RenderOptions = {}): Promise<RenderedImage> {
  const painted = await paintScene(scene, options)
  const png = Buffer.from(await painted.canvas.png)
  return { png, width: painted.width, height: painted.height, scale: painted.scale }
}

/** Pixels RGBA du rendu, sans encodage PNG : c'est ce que le PDF embarque. */
export async function renderSceneToRaster(scene: Scene, options: RenderOptions = {}): Promise<RenderedRaster> {
  const painted = await paintScene(scene, options)
  const data = painted.canvas.getContext('2d').getImageData(0, 0, painted.width, painted.height)
  return { rgba: data.data, width: painted.width, height: painted.height, scale: painted.scale, bleed: painted.bleed }
}

/** Rendu à la résolution native de la page, déduite de son DPI. */
export async function renderSceneAtPageDpi(scene: Scene): Promise<RenderedImage> {
  return renderSceneToPng(scene, { scale: renderScaleFor(scene.page) })
}

type CurveContext = { bezierCurveTo(c1x: number, c1y: number, c2x: number, c2y: number, x: number, y: number): void }

export function drawNode(ctx: SkiaContext, node: SceneNode, images?: Map<string, SkiaImage>): void {
  if (!node.visible) return
  ctx.save()
  ctx.globalAlpha = node.opacity
  if (node.clip) applyClip(ctx, node.clip)
  if (node.rotation !== 0) {
    const centerX = node.x + node.width / 2
    const centerY = node.y + node.height / 2
    ctx.translate(centerX, centerY)
    ctx.rotate((node.rotation * Math.PI) / 180)
    ctx.translate(-centerX, -centerY)
  }
  const maskImage = node.alphaMask?.href ? images?.get(node.alphaMask.href) : undefined
  const adjustments = node.adjust && node.adjust.length > 0 ? node.adjust : undefined
  if (maskImage || adjustments) {
    // Le calque est rendu à sa taille, réglé puis masqué, avant d'être composé :
    // ni les réglages ni le masque ne peuvent atteindre les autres calques.
    const width = Math.max(1, Math.ceil(node.width))
    const height = Math.max(1, Math.ceil(node.height))
    const layer = new Canvas(width, height)
    const layerCtx = layer.getContext('2d')
    layerCtx.translate(-node.x, -node.y)
    drawNodeContent(layerCtx, node, images)
    if (adjustments) {
      // `getImageData`/`putImageData` ignorent la transformation : on lit le calque en pixels.
      const pixels = layerCtx.getImageData(0, 0, width, height)
      applyAdjustments(pixels.data, adjustments)
      layerCtx.putImageData(pixels, 0, 0)
    }
    if (maskImage) {
      layerCtx.globalCompositeOperation = 'destination-in'
      layerCtx.drawImage(maskImage, node.x, node.y, node.width, node.height)
    }
    ctx.drawImage(layer, node.x, node.y, node.width, node.height)
  } else {
    drawNodeContent(ctx, node, images)
  }
  ctx.restore()
}

function drawNodeContent(ctx: SkiaContext, node: SceneNode, images?: Map<string, SkiaImage>): void {
  switch (node.kind) {
    case 'rect':
      ctx.fillStyle = paintFor(ctx, node.paint, node)
      ctx.fillRect(node.x, node.y, node.width, node.height)
      if (node.stroke) {
        ctx.strokeStyle = node.stroke.color
        ctx.lineWidth = node.stroke.width
        ctx.strokeRect(node.x, node.y, node.width, node.height)
      }
      break
    case 'ellipse':
      ctx.fillStyle = paintFor(ctx, node.paint, node)
      ctx.beginPath()
      ctx.ellipse(
        node.x + node.width / 2,
        node.y + node.height / 2,
        node.width / 2,
        node.height / 2,
        0,
        0,
        Math.PI * 2,
      )
      ctx.fill()
      if (node.stroke) {
        ctx.strokeStyle = node.stroke.color
        ctx.lineWidth = node.stroke.width
        ctx.stroke()
      }
      break
    case 'path': {
      if (node.commands.length === 0) break
      ctx.beginPath()
      for (const subpath of pathSubpaths(node.commands)) {
        ctx.moveTo(subpath.start.x, subpath.start.y)
        // `SkiaContext` déclare le sous-ensemble CanvasPath sans les courbes ; le runtime les a.
        for (const segment of subpath.segments) (ctx as unknown as CurveContext).bezierCurveTo(segment.c1.x, segment.c1.y, segment.c2.x, segment.c2.y, segment.to.x, segment.to.y)
        if (subpath.closed) ctx.closePath()
      }
      if (node.stroke) {
        ctx.strokeStyle = node.stroke.color
        ctx.lineWidth = node.stroke.width
        ctx.stroke()
      } else {
        ctx.fillStyle = paintFor(ctx, node.paint, node)
        ctx.fill()
      }
      break
    }
    case 'text': {
      const { fontSize, fontFamily, lineHeight, letterSpacing } = node.style
      ctx.font = `${fontSize}px ${fontFamily}`
      ctx.textBaseline = 'alphabetic'
      ctx.fillStyle = node.paint.kind === 'solid' ? node.paint.color : '#000000'
      node.lines.forEach((line, index) => {
        const baseline = node.y + fontSize + index * fontSize * lineHeight
        const x = node.x + (node.lineOffsets?.[index] ?? 0)
        if (!letterSpacing) {
          ctx.fillText(line, x, baseline)
          return
        }
        let pen = x
        for (const char of line) {
          ctx.fillText(char, pen, baseline)
          pen += ctx.measureText(char).width + letterSpacing
        }
      })
      break
    }
    case 'image': {
      const image = node.href ? images?.get(node.href) ?? null : null
      if (image) {
        const rect = node.imageRect
        if (!rect) {
          ctx.drawImage(image, node.x, node.y, node.width, node.height)
        } else {
          // Recadrage par transformation : seules les primitives déjà déclarées sont utilisées.
          const scaleX = rect.destination.width / rect.source.width
          const scaleY = rect.destination.height / rect.source.height
          ctx.save()
          ctx.beginPath()
          ctx.moveTo(rect.clip.x, rect.clip.y)
          ctx.lineTo(rect.clip.x + rect.clip.width, rect.clip.y)
          ctx.lineTo(rect.clip.x + rect.clip.width, rect.clip.y + rect.clip.height)
          ctx.lineTo(rect.clip.x, rect.clip.y + rect.clip.height)
          ctx.closePath()
          ctx.clip()
          ctx.translate(rect.destination.x - rect.source.x * scaleX, rect.destination.y - rect.source.y * scaleY)
          ctx.scale(scaleX, scaleY)
          ctx.drawImage(image, 0, 0, rect.image.width, rect.image.height)
          ctx.restore()
        }
      } else {
        // Pas de contenu binaire : on ne ment pas en dessinant du vide silencieux.
        ctx.fillStyle = 'rgba(0, 0, 0, 0.06)'
        ctx.fillRect(node.x, node.y, node.width, node.height)
      }
      break
    }
  }
}

function applyClip(ctx: SkiaContext, clip: SceneClip): void {
  ctx.beginPath()
  for (const subpath of pathSubpaths(clip.commands)) {
    ctx.moveTo(subpath.start.x, subpath.start.y)
    for (const segment of subpath.segments) (ctx as unknown as CurveContext).bezierCurveTo(segment.c1.x, segment.c1.y, segment.c2.x, segment.c2.y, segment.to.x, segment.to.y)
    if (subpath.closed) ctx.closePath()
  }
  ctx.clip()
}

function paintFor(
  ctx: SkiaContext,
  paint: ScenePaint,
  node: { x: number; y: number; width: number; height: number },
): string | ReturnType<SkiaContext['createLinearGradient']> {
  if (paint.kind === 'solid') return paint.color
  if (paint.kind === 'radial-gradient') {
    const gradient = ctx.createRadialGradient(
      node.x + node.width / 2,
      node.y + node.height / 2,
      0,
      node.x + node.width / 2,
      node.y + node.height / 2,
      Math.max(node.width, node.height) / 2,
    )
    for (const stop of paint.stops) gradient.addColorStop(stop.offset, stop.color)
    return gradient
  }
  const radians = (paint.angle * Math.PI) / 180
  const dx = Math.cos(radians)
  const dy = Math.sin(radians)
  const length = (Math.abs(dx) + Math.abs(dy)) / 2
  const gradient = ctx.createLinearGradient(
    node.x + node.width * (0.5 - (dx * length) / 2),
    node.y + node.height * (0.5 - (dy * length) / 2),
    node.x + node.width * (0.5 + (dx * length) / 2),
    node.y + node.height * (0.5 + (dy * length) / 2),
  )
  for (const stop of paint.stops) gradient.addColorStop(stop.offset, stop.color)
  return gradient
}

/**
 * Décodage des images avant la passe de dessin : `skia-canvas` charge de façon asynchrone, et un
 * `Image` non décodé ne se dessine pas. Une image illisible reste absente de la table — le rendu
 * affiche alors le cadre gris, jamais un succès silencieux.
 */
async function decodeImages(scene: Scene): Promise<Map<string, SkiaImage>> {
  const images = new Map<string, SkiaImage>()
  const hrefs: string[] = []
  for (const node of scene.page.nodes) {
    if (node.kind === 'image' && node.href) hrefs.push(node.href)
    if (node.alphaMask?.href) hrefs.push(node.alphaMask.href)
  }
  for (const href of hrefs) {
    if (images.has(href)) continue
    const comma = href.indexOf(',')
    if (!href.startsWith('data:') || comma < 0 || !href.slice(5, comma).includes('base64')) continue
    try {
      const image = new Image(Buffer.from(href.slice(comma + 1), 'base64'))
      await image.decode()
      images.set(href, image)
    } catch {
      // Image illisible : absente de la table, le cadre gris le dit.
    }
  }
  return images
}
