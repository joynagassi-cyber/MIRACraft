import type { SceneNode } from './scene.ts'
import { boundsOf } from './hit-test.ts'
import type { Point } from './hit-test.ts'

/**
 * Poignées de transformation et application des gestes.
 *
 * Tout est pur : un geste produit un **nouveau** nœud, l'ancien n'est jamais
 * modifié. C'est ce qui rend l'annulation triviale (on garde l'ancien) et ce qui
 * empêche un glissement de corrompre le document.
 */

export type HandleId = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'rotate'

export const RESIZE_HANDLES: HandleId[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']

export type HandlePoint = { id: HandleId; x: number; y: number }

/** Position des poignées dans le repère de la page (le cadre non tourné). */
export function handlePositions(node: SceneNode, rotationHandleGap = 24): HandlePoint[] {
  const bounds = boundsOf(node)
  const { x, y, width, height } = bounds
  const midX = x + width / 2
  const midY = y + height / 2
  return [
    { id: 'nw', x, y },
    { id: 'n', x: midX, y },
    { id: 'ne', x: x + width, y },
    { id: 'e', x: x + width, y: midY },
    { id: 'se', x: x + width, y: y + height },
    { id: 's', x: midX, y: y + height },
    { id: 'sw', x, y: y + height },
    { id: 'w', x, y: midY },
    { id: 'rotate', x: midX, y: y - rotationHandleGap },
  ]
}

/** Poignée saisie, avec une tolérance exprimée en unités de la page. */
export function hitHandle(node: SceneNode, point: Point, tolerance = 6): HandleId | null {
  let best: { id: HandleId; distance: number } | null = null
  for (const handle of handlePositions(node)) {
    const distance = Math.hypot(handle.x - point.x, handle.y - point.y)
    if (distance <= tolerance && (!best || distance < best.distance)) best = { id: handle.id, distance }
  }
  return best?.id ?? null
}

/**
 * Poignées dans le repère de la page, **rotation comprise** : le cadre suit l'objet,
 * comme dans un éditeur vectoriel. `handlePositions` reste le cadre non tourné, qui
 * sert de référence au hit-test local.
 */
export function rotatedHandlePositions(node: SceneNode, rotationHandleGap = 24): HandlePoint[] {
  const centerX = node.x + node.width / 2
  const centerY = node.y + node.height / 2
  const radians = (node.rotation * Math.PI) / 180
  const cos = Math.cos(radians)
  const sin = Math.sin(radians)
  const toPage = (x: number, y: number): Point => ({
    x: centerX + (x - centerX) * cos - (y - centerY) * sin,
    y: centerY + (x - centerX) * sin + (y - centerY) * cos,
  })
  // Le cadre suit le rectangle **local** : `boundsOf` renvoie la boîte englobante
  // alignée sur les axes, qui n'est pas la forme de l'objet dès qu'il est tourné.
  const left = node.x
  const top = node.y
  const right = node.x + node.width
  const bottom = node.y + node.height
  const midX = (left + right) / 2
  const midY = (top + bottom) / 2
  const local: Array<{ id: HandleId; x: number; y: number }> = [
    { id: 'nw', x: left, y: top },
    { id: 'n', x: midX, y: top },
    { id: 'ne', x: right, y: top },
    { id: 'e', x: right, y: midY },
    { id: 'se', x: right, y: bottom },
    { id: 's', x: midX, y: bottom },
    { id: 'sw', x: left, y: bottom },
    { id: 'w', x: left, y: midY },
    { id: 'rotate', x: midX, y: top - rotationHandleGap },
  ]
  return local.map((handle) => ({ id: handle.id, ...toPage(handle.x, handle.y) }))
}

export function hitRotatedHandle(node: SceneNode, point: Point, tolerance = 6): HandleId | null {
  let best: { id: HandleId; distance: number } | null = null
  for (const handle of rotatedHandlePositions(node)) {
    const distance = Math.hypot(handle.x - point.x, handle.y - point.y)
    if (distance <= tolerance && (!best || distance < best.distance)) best = { id: handle.id, distance }
  }
  return best?.id ?? null
}

/**
 * Redimensionnement d'un objet **tourné**, dans son repère local.
 *
 * Le point est ramené dans le repère de l'objet, le rectangle y est redimensionné
 * (coin opposé fixe), puis le nouveau centre est reporté en page. Sans ce passage
 * par le repère local, redimensionner un objet à 45° le ferait glisser : c'est le
 * défaut qu'on voit dans les éditeurs qui traitent la rotation comme un décor.
 */
export function resizeRotatedNode(
  node: SceneNode,
  handle: HandleId,
  point: Point,
  options: ResizeOptions = {},
): SceneNode {
  if (node.rotation === 0) return resizeNode(node, handle, point, options)
  const minSize = options.minSize ?? 1
  const centerX = node.x + node.width / 2
  const centerY = node.y + node.height / 2
  const radians = (node.rotation * Math.PI) / 180
  const cos = Math.cos(radians)
  const sin = Math.sin(radians)
  const toLocal = (x: number, y: number): Point => ({
    x: centerX + (x - centerX) * cos + (y - centerY) * sin,
    y: centerY - (x - centerX) * sin + (y - centerY) * cos,
  })
  const toPage = (x: number, y: number): Point => ({
    x: centerX + (x - centerX) * cos - (y - centerY) * sin,
    y: centerY + (x - centerX) * sin + (y - centerY) * cos,
  })

  const local = toLocal(point.x, point.y)
  const left = node.x
  const top = node.y
  const right = node.x + node.width
  const bottom = node.y + node.height

  let nextLeft = left
  let nextTop = top
  let nextRight = right
  let nextBottom = bottom
  if (handle.includes('w')) nextLeft = Math.min(local.x, right - minSize)
  if (handle.includes('e')) nextRight = Math.max(local.x, left + minSize)
  if (handle.includes('n')) nextTop = Math.min(local.y, bottom - minSize)
  if (handle.includes('s')) nextBottom = Math.max(local.y, top + minSize)

  let width = nextRight - nextLeft
  let height = nextBottom - nextTop
  if (options.keepAspect && node.width > 0 && node.height > 0) {
    const ratio = node.width / node.height
    if (width / height > ratio) {
      width = height * ratio
      if (handle.includes('w')) nextLeft = nextRight - width
      else nextRight = nextLeft + width
    } else {
      height = width / ratio
      if (handle.includes('n')) nextTop = nextBottom - height
      else nextBottom = nextTop + height
    }
  }

  const width2 = Math.max(minSize, nextRight - nextLeft)
  const height2 = Math.max(minSize, nextBottom - nextTop)
  const center = toPage((nextLeft + nextRight) / 2, (nextTop + nextBottom) / 2)
  return { ...node, x: center.x - width2 / 2, y: center.y - height2 / 2, width: width2, height: height2 }
}

export type ResizeOptions = {
  /** Conserver les proportions (Maj). */
  keepAspect?: boolean
  /** Taille minimale en unités de page ; un cadre ne peut pas disparaître. */
  minSize?: number
}

/**
 * Redimensionnement par une poignée : le coin opposé reste **fixe**.
 * Sans cette règle, un glissement ferait dériver l'objet, et c'est le défaut
 * classique des éditeurs bricolés.
 */
export function resizeNode(
  node: SceneNode,
  handle: HandleId,
  point: Point,
  options: ResizeOptions = {},
): SceneNode {
  const minSize = options.minSize ?? 1
  const bounds = boundsOf(node)
  const left = bounds.x
  const top = bounds.y
  const right = bounds.x + bounds.width
  const bottom = bounds.y + bounds.height

  let nextLeft = left
  let nextTop = top
  let nextRight = right
  let nextBottom = bottom

  if (handle.includes('w')) nextLeft = Math.min(point.x, right - minSize)
  if (handle.includes('e')) nextRight = Math.max(point.x, left + minSize)
  if (handle.includes('n')) nextTop = Math.min(point.y, bottom - minSize)
  if (handle.includes('s')) nextBottom = Math.max(point.y, top + minSize)

  let width = nextRight - nextLeft
  let height = nextBottom - nextTop

  if (options.keepAspect && bounds.width > 0 && bounds.height > 0) {
    const ratio = bounds.width / bounds.height
    if (width / height > ratio) {
      width = height * ratio
      if (handle.includes('w')) nextLeft = nextRight - width
      else nextRight = nextLeft + width
    } else {
      height = width / ratio
      if (handle.includes('n')) nextTop = nextBottom - height
      else nextBottom = nextTop + height
    }
  }

  return {
    ...node,
    x: nextLeft,
    y: nextTop,
    width: Math.max(minSize, nextRight - nextLeft),
    height: Math.max(minSize, nextBottom - nextTop),
  }
}

/** Déplacement : la géométrie se translate, la rotation ne bouge pas. */
export function moveNode(node: SceneNode, dx: number, dy: number): SceneNode {
  return { ...node, x: node.x + dx, y: node.y + dy }
}

/**
 * Rotation par la poignée : angle entre le centre et le point, ramené à [0, 360).
 * `snapDegrees` permet le pas de 15° à la touche Maj.
 */
export function rotateNode(node: SceneNode, point: Point, snapDegrees = 0): SceneNode {
  const centerX = node.x + node.width / 2
  const centerY = node.y + node.height / 2
  const raw = (Math.atan2(point.y - centerY, point.x - centerX) * 180) / Math.PI + 90
  const snapped = snapDegrees > 0 ? Math.round(raw / snapDegrees) * snapDegrees : raw
  const normalized = ((snapped % 360) + 360) % 360
  return { ...node, rotation: Math.round(normalized * 100) / 100 }
}
