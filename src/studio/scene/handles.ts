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
