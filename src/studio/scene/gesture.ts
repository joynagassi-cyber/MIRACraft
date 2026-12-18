import type { SceneNode } from './scene.ts'
import { moveNode, resizeRotatedNode, rotateNode } from './handles.ts'
import type { HandleId } from './handles.ts'
import type { Point } from './hit-test.ts'

/**
 * Session de geste — l'état entre « doigt posé » et « doigt levé ».
 *
 * La logique de transformation vit dans `handles.ts` (déjà testée). Ce module ne
 * fait qu'une chose : retenir le nœud **d'origine** et recalculer depuis lui à
 * chaque déplacement, jamais depuis le résultat précédent. Sans cette règle, une
 * suite de petits mouvements accumule les arrondis et l'objet dérive ; avec elle,
 * annuler revient à jeter la session.
 */

export type GestureModifiers = {
  /** Maj : proportions conservées au redimensionnement, pas de 15° à la rotation. */
  constrain?: boolean
}

export type GestureOptions = {
  minSize?: number
  snapDegrees?: number
  keepAspect?: boolean
}

export type Gesture =
  | { kind: 'move'; node: SceneNode; origin: Point; options: GestureOptions }
  | { kind: 'resize'; node: SceneNode; handle: HandleId; options: GestureOptions }
  | { kind: 'rotate'; node: SceneNode; options: GestureOptions }

export const SNAP_DEGREES = 15

export function beginGesture(
  node: SceneNode,
  point: Point,
  handle: HandleId | null,
  options: GestureOptions = {},
): Gesture {
  if (handle === 'rotate') return { kind: 'rotate', node, options }
  if (handle) return { kind: 'resize', node, handle, options }
  return { kind: 'move', node, origin: point, options }
}

/** Nœud résultant du geste, calculé depuis l'origine de la session. */
export function applyGesture(gesture: Gesture, point: Point, modifiers: GestureModifiers = {}): SceneNode {
  switch (gesture.kind) {
    case 'move':
      return moveNode(gesture.node, point.x - gesture.origin.x, point.y - gesture.origin.y)
    case 'resize':
      return resizeRotatedNode(gesture.node, gesture.handle, point, {
        keepAspect: modifiers.constrain ?? gesture.options.keepAspect ?? false,
        minSize: gesture.options.minSize,
      })
    case 'rotate':
      return rotateNode(gesture.node, point, modifiers.constrain ? (gesture.options.snapDegrees ?? SNAP_DEGREES) : 0)
  }
}

/** Libellé du journal : un geste doit laisser une trace lisible dans l'historique. */
export function gestureLabel(gesture: Gesture): 'position' | 'size' | 'rotation' {
  return gesture.kind === 'move' ? 'position' : gesture.kind === 'resize' ? 'size' : 'rotation'
}
