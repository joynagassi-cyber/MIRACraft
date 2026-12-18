import type { Scene, SceneNode } from './scene.ts'
import { flattenPath } from './path.ts'
import { clipContains } from './mask.ts'

/**
 * Hit-test de la scène — qui est sous le curseur, et par quel coin on l'attrape.
 *
 * Fonctions pures : aucun DOM, aucun état. C'est ce qui permet de vérifier la
 * sélection par test plutôt qu'à l'œil, et de la rejouer identiquement dans le
 * navigateur et côté serveur (utile pour les actions d'agent « vise cet objet »).
 *
 * Convention de repère : coordonnées **page**, en pixels du document, jamais en
 * pixels écran. La conversion appartient à `artboard-surface.ts`.
 */

export type Point = { x: number; y: number }

/** Point dans le repère local du nœud (défait sa rotation). */
export function toLocalPoint(node: SceneNode, point: Point): Point {
  if (node.rotation === 0) return point
  const centerX = node.x + node.width / 2
  const centerY = node.y + node.height / 2
  const radians = (-node.rotation * Math.PI) / 180
  const dx = point.x - centerX
  const dy = point.y - centerY
  return {
    x: centerX + dx * Math.cos(radians) - dy * Math.sin(radians),
    y: centerY + dx * Math.sin(radians) + dy * Math.cos(radians),
  }
}

/** Le point touche-t-il la géométrie du nœud, rotation comprise ? */
export function hitsNode(node: SceneNode, point: Point, tolerance = 0): boolean {
  if (!node.visible) return false
  if (node.clip && !clipContains(node.clip, point.x, point.y)) return false
  const local = toLocalPoint(node, point)
  const left = node.x - tolerance
  const top = node.y - tolerance
  const right = node.x + node.width + tolerance
  const bottom = node.y + node.height + tolerance
  if (local.x < left || local.x > right || local.y < top || local.y > bottom) return false

  switch (node.kind) {
    case 'ellipse': {
      const radiusX = node.width / 2 + tolerance
      const radiusY = node.height / 2 + tolerance
      if (radiusX <= 0 || radiusY <= 0) return false
      const dx = (local.x - (node.x + node.width / 2)) / radiusX
      const dy = (local.y - (node.y + node.height / 2)) / radiusY
      return dx * dx + dy * dy <= 1
    }
    case 'path': {
      const subpaths = flattenPath(node.commands, 24)
      // Un chemin tracé au trait se prend sur son trait ; un chemin rempli se prend à l'intérieur.
      if (node.stroke) return subpaths.some((points) => distanceToPolyline(local, points) <= Math.max(tolerance, node.stroke!.width))
      if (node.closed) return subpaths.some((points) => pointInPolygon(local, points.map((point) => [point.x, point.y] as [number, number])))
      return subpaths.some((points) => distanceToPolyline(local, points) <= Math.max(tolerance, 4))
    }
    default:
      // Rectangle, texte et image : la boîte fait foi (c'est aussi ce que montre l'interface).
      return true
  }
}

/**
 * Nœud le plus haut sous le point. L'ordre de la scène est l'ordre de dessin :
 * on parcourt donc à l'envers, le dernier dessiné étant devant.
 */
export function hitTest(scene: Scene, point: Point, tolerance = 0): SceneNode | null {
  for (let index = scene.page.nodes.length - 1; index >= 0; index -= 1) {
    const node = scene.page.nodes[index]
    if (hitsNode(node, point, tolerance)) return node
  }
  return null
}

export function hitsPage(scene: Scene, point: Point): boolean {
  return point.x >= 0 && point.y >= 0 && point.x <= scene.page.width && point.y <= scene.page.height
}

export function pointInPolygon(point: Point, polygon: Array<[number, number]>): boolean {
  if (polygon.length < 3) return false
  let inside = false
  for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index, index += 1) {
    const [xi, yi] = polygon[index]
    const [xj, yj] = polygon[previous]
    const intersects = yi > point.y !== yj > point.y && point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi
    if (intersects) inside = !inside
  }
  return inside
}

function distanceToPolyline(point: Point, polyline: Point[]): number {
  let best = Infinity
  for (let index = 1; index < polyline.length; index += 1) {
    const from = polyline[index - 1]
    const to = polyline[index]
    const dx = to.x - from.x
    const dy = to.y - from.y
    const lengthSquared = dx * dx + dy * dy
    const t = lengthSquared === 0 ? 0 : Math.min(1, Math.max(0, ((point.x - from.x) * dx + (point.y - from.y) * dy) / lengthSquared))
    best = Math.min(best, Math.hypot(point.x - (from.x + dx * t), point.y - (from.y + dy * t)))
  }
  return best
}

/** Rectangle englobant non tourné, en coordonnées page : base du cadre de sélection. */
export function boundsOf(node: SceneNode): { x: number; y: number; width: number; height: number } {
  if (node.rotation === 0) return { x: node.x, y: node.y, width: node.width, height: node.height }
  const corners = [
    { x: node.x, y: node.y },
    { x: node.x + node.width, y: node.y },
    { x: node.x + node.width, y: node.y + node.height },
    { x: node.x, y: node.y + node.height },
  ]
  const centerX = node.x + node.width / 2
  const centerY = node.y + node.height / 2
  const radians = (node.rotation * Math.PI) / 180
  const rotated = corners.map((corner) => ({
    x: centerX + (corner.x - centerX) * Math.cos(radians) - (corner.y - centerY) * Math.sin(radians),
    y: centerY + (corner.x - centerX) * Math.sin(radians) + (corner.y - centerY) * Math.cos(radians),
  }))
  const xs = rotated.map((corner) => corner.x)
  const ys = rotated.map((corner) => corner.y)
  const minX = Math.min(...xs)
  const minY = Math.min(...ys)
  return { x: minX, y: minY, width: Math.max(...xs) - minX, height: Math.max(...ys) - minY }
}
