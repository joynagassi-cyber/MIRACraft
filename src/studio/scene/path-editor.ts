import type { PathCommand, PathPoint } from '../../workspace/model.ts'

/**
 * Édition d'un chemin : les points et les poignées, sans interface.
 *
 * Toutes les opérations sont pures et renvoient un **nouveau** chemin. Aucune ne
 * « répare » un chemin invalide en silence : un indice hors bornes renvoie le
 * chemin inchangé, pour que l'appelant sache que rien n'a bougé.
 */

export type PathAnchor = {
  /** Index de la commande qui **termine** sur ce point. */
  index: number
  point: PathPoint
  /** Poignée arrivante (c2 d'une cubique, c d'une quadratique). */
  handleIn: PathPoint | null
  /** Poignée sortante (c1 de la commande suivante). */
  handleOut: PathPoint | null
}

export function pathAnchors(commands: PathCommand[]): PathAnchor[] {
  const anchors: PathAnchor[] = []
  commands.forEach((command, index) => {
    if (command.kind === 'close') return
    anchors.push({
      index,
      point: { ...command.to },
      handleIn: command.kind === 'curve' ? { ...command.c2 } : command.kind === 'quad' ? { ...command.c } : null,
      handleOut: null,
    })
    const previous = anchors[anchors.length - 2]
    if (previous && (command.kind === 'curve' || command.kind === 'quad')) {
      previous.handleOut = command.kind === 'curve' ? { ...command.c1 } : { ...command.c }
    }
  })
  return anchors
}

/** Déplace un point d'ancrage avec ses deux poignées : la forme locale est conservée. */
export function moveAnchor(commands: PathCommand[], anchorIndex: number, delta: PathPoint): PathCommand[] {
  const anchor = pathAnchors(commands).find((candidate) => candidate.index === anchorIndex)
  if (!anchor) return commands
  const shift = (point: PathPoint): PathPoint => ({ x: point.x + delta.x, y: point.y + delta.y })
  return commands.map((command, index) => {
    if (index === anchorIndex) {
      if (command.kind === 'curve') return { ...command, c2: shift(command.c2), to: shift(command.to) }
      if (command.kind === 'quad') return { ...command, c: shift(command.c), to: shift(command.to) }
      if (command.kind === 'close') return command
      return { ...command, to: shift(command.to) }
    }
    if (index === anchorIndex + 1) {
      if (command.kind === 'curve') return { ...command, c1: shift(command.c1) }
      if (command.kind === 'quad') return { ...command, c: shift(command.c) }
    }
    return command
  })
}

/** Déplace une poignée. `side: 'in'` = arrivée sur le point, `out` = départ vers le suivant. */
export function moveHandle(commands: PathCommand[], anchorIndex: number, side: 'in' | 'out', point: PathPoint): PathCommand[] {
  const target = side === 'in' ? anchorIndex : anchorIndex + 1
  const command = commands[target]
  if (!command) return commands
  if (side === 'in') {
    if (command.kind === 'curve') return commands.map((item, index) => (index === target ? { ...command, c2: { ...point } } : item))
    if (command.kind === 'quad') return commands.map((item, index) => (index === target ? { ...command, c: { ...point } } : item))
    return commands
  }
  if (command.kind === 'curve') return commands.map((item, index) => (index === target ? { ...command, c1: { ...point } } : item))
  if (command.kind === 'quad') return commands.map((item, index) => (index === target ? { ...command, c: { ...point } } : item))
  return commands
}

/**
 * Supprime un point : la chaîne se reconnecte au point suivant. Une courbe
 * privée d'une de ses extrémités devient une droite — c'est visible, et c'est
 * préférable à une poignée orpheline.
 */
export function deleteAnchor(commands: PathCommand[], anchorIndex: number): PathCommand[] {
  const command = commands[anchorIndex]
  if (!command || command.kind === 'close') return commands
  const previous = anchorIndex > 0 ? commands[anchorIndex - 1] : null
  const next = commands[anchorIndex + 1]
  // Dernier point d'un chemin ouvert : le retirer suffit, le chemin finit avant lui.
  if (!next) return [...commands.slice(0, anchorIndex), ...commands.slice(anchorIndex + 1)]

  if (command.kind === 'move') {
    // Le départ disparaît : le point suivant devient le départ du sous-chemin.
    const start: PathCommand = next.kind === 'close'
      ? { kind: 'move', to: { ...command.to } }
      : { kind: 'move', to: { ...next.to } }
    return [start, ...commands.slice(anchorIndex + 2)]
  }
  if (!previous || previous.kind === 'close') return commands

  // Après une droite, retirer le point suffit : la droite suivante repart de l'ancre précédente.
  if (previous.kind === 'line' || previous.kind === 'move') {
    return [...commands.slice(0, anchorIndex), ...commands.slice(anchorIndex + 1)]
  }

  // Une courbe dont l'extrémité disparaît devient une droite vers le point suivant.
  const target = next.kind === 'close' ? command.to : next.to
  const rest = [...commands]
  rest[anchorIndex - 1] = { kind: 'line', to: { ...target } }
  rest.splice(anchorIndex, 1)
  if (next.kind !== 'close') rest.splice(anchorIndex, 1)
  return rest
}

/**
 * Insère un point sur un segment, à la fraction `t`. Découpe exacte
 * (de Casteljau) : la forme ne bouge pas, seul le nombre de points change.
 */
export function insertAnchor(commands: PathCommand[], segmentIndex: number, t: number): { commands: PathCommand[]; anchorIndex: number } {
  const segment = commands[segmentIndex]
  if (!segment || segment.kind === 'close' || segment.kind === 'move') return { commands, anchorIndex: -1 }
  const clamped = Math.min(1, Math.max(0, t))
  const from = commands[segmentIndex - 1]
  if (!from) return { commands, anchorIndex: -1 }
  const start = from.kind === 'close' ? { x: 0, y: 0 } : from.to

  if (segment.kind === 'line') {
    const middle = { x: start.x + (segment.to.x - start.x) * clamped, y: start.y + (segment.to.y - start.y) * clamped }
    const next: PathCommand[] = [
      ...commands.slice(0, segmentIndex),
      { kind: 'line', to: middle },
      { kind: 'line', to: { ...segment.to } },
      ...commands.slice(segmentIndex + 1),
    ]
    return { commands: next, anchorIndex: segmentIndex }
  }

  if (segment.kind === 'curve') {
    const [first, second] = splitCubic(start, segment, clamped)
    const next: PathCommand[] = [
      ...commands.slice(0, segmentIndex),
      first,
      second,
      ...commands.slice(segmentIndex + 1),
    ]
    return { commands: next, anchorIndex: segmentIndex }
  }

  const [first, second] = splitQuadratic(start, segment, clamped)
  const next: PathCommand[] = [
    ...commands.slice(0, segmentIndex),
    first,
    second,
    ...commands.slice(segmentIndex + 1),
  ]
  return { commands: next, anchorIndex: segmentIndex }
}

function lerp(from: PathPoint, to: PathPoint, t: number): PathPoint {
  return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t }
}

function splitCubic(start: PathPoint, segment: { c1: PathPoint; c2: PathPoint; to: PathPoint }, t: number): [PathCommand, PathCommand] {
  const p01 = lerp(start, segment.c1, t)
  const p12 = lerp(segment.c1, segment.c2, t)
  const p23 = lerp(segment.c2, segment.to, t)
  const p012 = lerp(p01, p12, t)
  const p123 = lerp(p12, p23, t)
  const middle = lerp(p012, p123, t)
  return [
    { kind: 'curve', c1: p01, c2: p012, to: middle },
    { kind: 'curve', c1: p123, c2: p23, to: { ...segment.to } },
  ]
}

function splitQuadratic(start: PathPoint, segment: { c: PathPoint; to: PathPoint }, t: number): [PathCommand, PathCommand] {
  const p01 = lerp(start, segment.c, t)
  const p12 = lerp(segment.c, segment.to, t)
  const middle = lerp(p01, p12, t)
  return [
    { kind: 'quad', c: p01, to: middle },
    { kind: 'quad', c: p12, to: { ...segment.to } },
  ]
}
