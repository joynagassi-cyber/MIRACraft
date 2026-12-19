import { Canvas, Image, type SkiaContext } from 'skia-canvas'
import type { Scene, SceneNode, ScenePaint } from './scene.ts'
import { renderScaleFor } from './scene.ts'
import { pathSubpaths } from './path.ts'
import type { SceneClip } from './scene.ts'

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
}

export type RenderedImage = { png: Buffer; width: number; height: number; scale: number }

export async function renderSceneToPng(scene: Scene, options: RenderOptions = {}): Promise<RenderedImage> {
  const scale = options.scale ?? 1
  const width = Math.max(1, Math.round(scene.page.width * scale))
  const height = Math.max(1, Math.round(scene.page.height * scale))
  const canvas = new Canvas(width, height)
  const ctx = canvas.getContext('2d')

  ctx.scale(scale, scale)
  ctx.fillStyle = scene.page.background
  ctx.fillRect(0, 0, scene.page.width, scene.page.height)

  for (const node of scene.page.nodes) drawNode(ctx, node)

  const png = Buffer.from(await canvas.png)
  return { png, width, height, scale }
}

/** Rendu à la résolution native de la page, déduite de son DPI. */
export async function renderSceneAtPageDpi(scene: Scene): Promise<RenderedImage> {
  return renderSceneToPng(scene, { scale: renderScaleFor(scene.page) })
}

type CurveContext = { bezierCurveTo(c1x: number, c1y: number, c2x: number, c2y: number, x: number, y: number): void }

export function drawNode(ctx: SkiaContext, node: SceneNode): void {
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
      const image = decodeDataUrl(node.href)
      if (image) {
        ctx.drawImage(image, node.x, node.y, node.width, node.height)
      } else {
        // Pas de contenu binaire : on ne ment pas en dessinant du vide silencieux.
        ctx.fillStyle = 'rgba(0, 0, 0, 0.06)'
        ctx.fillRect(node.x, node.y, node.width, node.height)
      }
      break
    }
  }
  ctx.restore()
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

function decodeDataUrl(href: string | undefined): InstanceType<typeof Image> | null {
  if (!href || !href.startsWith('data:')) return null
  const comma = href.indexOf(',')
  if (comma < 0) return null
  const meta = href.slice(5, comma)
  if (!meta.includes('base64')) return null
  try {
    const image = new Image()
    image.src = new Uint8Array(Buffer.from(href.slice(comma + 1), 'base64'))
    return image.complete ? image : null
  } catch {
    return null
  }
}
