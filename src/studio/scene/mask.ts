import type { CanvasObject, PathCommand } from '../../workspace/model.ts'
import { pathFromPoints, pathToBox } from './path.ts'
import { SceneBuildError, type SceneClip } from './scene.ts'

/**
 * Masque d'écrêtage : la forme d'un autre objet découpe l'objet cible.
 *
 * Le document ne porte qu'une **référence** (`object.mask.objectId`) ; la scène en porte un contour
 * **absolu, rotation comprise**. Les trois rendus consomment donc les mêmes nombres : pas de
 * transformation de canevas à répliquer, pas de bitmap aplati, et l'export garde un `<clipPath>`.
 */

const KAPPA = 0.5522847498307936

function rectCommands(box: { x: number; y: number; width: number; height: number }): PathCommand[] {
  const { x, y, width, height } = box
  return [
    { kind: 'move', to: { x, y } },
    { kind: 'line', to: { x: x + width, y } },
    { kind: 'line', to: { x: x + width, y: y + height } },
    { kind: 'line', to: { x, y: y + height } },
    { kind: 'close' },
  ]
}

function ellipseCommands(box: { x: number; y: number; width: number; height: number }): PathCommand[] {
  const rx = box.width / 2
  const ry = box.height / 2
  const cx = box.x + rx
  const cy = box.y + ry
  const ox = rx * KAPPA
  const oy = ry * KAPPA
  return [
    { kind: 'move', to: { x: cx, y: cy - ry } },
    { kind: 'curve', c1: { x: cx + ox, y: cy - ry }, c2: { x: cx + rx, y: cy - oy }, to: { x: cx + rx, y: cy } },
    { kind: 'curve', c1: { x: cx + rx, y: cy + oy }, c2: { x: cx + ox, y: cy + ry }, to: { x: cx, y: cy + ry } },
    { kind: 'curve', c1: { x: cx - ox, y: cy + ry }, c2: { x: cx - rx, y: cy + oy }, to: { x: cx - rx, y: cy } },
    { kind: 'curve', c1: { x: cx - rx, y: cy - oy }, c2: { x: cx - ox, y: cy - ry }, to: { x: cx, y: cy - ry } },
    { kind: 'close' },
  ]
}

function rotatePoint(point: { x: number; y: number }, center: { x: number; y: number }, degrees: number) {
  const radians = (degrees * Math.PI) / 180
  const dx = point.x - center.x
  const dy = point.y - center.y
  return {
    x: center.x + dx * Math.cos(radians) - dy * Math.sin(radians),
    y: center.y + dx * Math.sin(radians) + dy * Math.cos(radians),
  }
}

function rotateCommands(commands: PathCommand[], center: { x: number; y: number }, degrees: number): PathCommand[] {
  return commands.map((command) => {
    if (command.kind === 'close') return command
    if (command.kind === 'curve') {
      return {
        ...command,
        c1: rotatePoint(command.c1, center, degrees),
        c2: rotatePoint(command.c2, center, degrees),
        to: rotatePoint(command.to, center, degrees),
      }
    }
    if (command.kind === 'quad') {
      return { ...command, c: rotatePoint(command.c, center, degrees), to: rotatePoint(command.to, center, degrees) }
    }
    return { ...command, to: rotatePoint(command.to, center, degrees) }
  })
}

/** Forme d'écrêtage d'un objet, en coordonnées document, rotation déjà appliquée. */
export function clipGeometry(mask: CanvasObject): SceneClip {
  const box = { x: mask.x, y: mask.y, width: mask.width, height: mask.height }
  const rotation = Number.isFinite(mask.rotation) ? mask.rotation ?? 0 : 0
  let commands: PathCommand[]
  if (mask.kind === 'ellipse') commands = ellipseCommands(box)
  else if (mask.kind === 'path') {
    commands = mask.path && mask.path.length > 0
      ? pathToBox(mask.path, box)
      : pathToBox(pathFromPoints([{ x: 0, y: 1 }, { x: 0.5, y: 0 }, { x: 1, y: 1 }]), box)
  } else commands = rectCommands(box)

  if (rotation !== 0) commands = rotateCommands(commands, { x: box.x + box.width / 2, y: box.y + box.height / 2 }, rotation)
  return { commands }
}

/**
 * Écrêtage effectif d'un objet, ou `null` s'il n'a pas de masque.
 * Une référence cassée **échoue** au lieu de disparaître en silence : un masque perdu ne doit pas
 * ressembler à un masque appliqué.
 */
/** Index des objets par identifiant, à construire une fois par page et non une fois par objet. */
export function indexObjects(objects: readonly CanvasObject[]): Map<string, CanvasObject> {
  return new Map(objects.map((object) => [object.id, object]))
}

export function resolveClip(
  target: CanvasObject,
  objects: readonly CanvasObject[],
  hidden: ReadonlySet<string> = new Set(),
): SceneClip | null {
  return resolveClipFrom(target, indexObjects(objects), hidden)
}

export function resolveClipFrom(
  target: CanvasObject,
  byId: ReadonlyMap<string, CanvasObject>,
  hidden: ReadonlySet<string> = new Set(),
): SceneClip | null {
  const reference = target.mask?.objectId
  if (!reference) return null
  if (reference === target.id) {
    throw new SceneBuildError('MASK_SELF', `L’objet ${target.id} se masque lui-même.`)
  }
  const mask = byId.get(reference)
  if (!mask) {
    throw new SceneBuildError('MASK_MISSING', `Masque introuvable pour ${target.id} : ${reference}.`)
  }
  // Masquer le masque est le seul moyen de désactiver un écrêtage depuis le document. La visibilité
  // s'entend par les calques : cacher le groupe qui porte le masque le cache aussi.
  if (mask.visible === false || hidden.has(mask.id)) return null
  const seen = new Set<string>([target.id])
  let current: CanvasObject | undefined = mask
  while (current) {
    if (seen.has(current.id)) {
      throw new SceneBuildError('MASK_CYCLE', `Cycle de masques autour de ${target.id}.`)
    }
    seen.add(current.id)
    current = current.mask ? byId.get(current.mask.objectId) : undefined
  }
  return clipGeometry(mask)
}

/** Le point est-il dans la forme d'écrêtage ? Un objet masqué ne se sélectionne pas hors masque. */
export function clipContains(clip: SceneClip, x: number, y: number): boolean {
  let inside = false
  let current = { x: 0, y: 0 }
  let start = { x: 0, y: 0 }
  for (const command of clip.commands) {
    if (command.kind === 'move') {
      current = command.to
      start = current
      continue
    }
    if (command.kind === 'line') {
      if (crosses(current, command.to, x, y)) inside = !inside
      current = command.to
      continue
    }
    if (command.kind === 'close') {
      current = start
      continue
    }
    const to = command.to
    const c1 = command.kind === 'curve' ? command.c1 : command.c
    const c2 = command.kind === 'curve' ? command.c2 : command.c
    for (let step = 0; step < 8; step += 1) {
      const from = cubicAt(current, c1, c2, to, step / 8)
      const next = cubicAt(current, c1, c2, to, (step + 1) / 8)
      if (crosses(from, next, x, y)) inside = !inside
    }
    current = to
  }
  return inside
}

function cubicAt(
  from: { x: number; y: number },
  c1: { x: number; y: number },
  c2: { x: number; y: number },
  to: { x: number; y: number },
  t: number,
) {
  const u = 1 - t
  return {
    x: u * u * u * from.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * to.x,
    y: u * u * u * from.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * to.y,
  }
}

function crosses(from: { x: number; y: number }, to: { x: number; y: number }, x: number, y: number): boolean {
  if ((from.y > y) === (to.y > y)) return false
  const crossingX = from.x + ((y - from.y) / (to.y - from.y)) * (to.x - from.x)
  return x < crossingX
}
