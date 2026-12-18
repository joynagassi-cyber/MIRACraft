import type { PathCommand, PathPoint } from '../../workspace/model.ts'

/**
 * Chemins vectoriels — données et géométrie, sans rendu.
 *
 * Le document stocke des commandes **unitaires** (0–1 dans la boîte de l'objet) ;
 * les trois rendus (serveur, navigateur, SVG) les projettent avec la même
 * fonction, ce qui garantit qu'ils dessinent la même forme. Aucun des trois ne
 * décide de la géométrie : ils ne font que la consommer.
 */

export class PathParseError extends Error {
  position: number
  constructor(message: string, position: number) {
    super(`${message} (position ${position})`)
    this.name = 'PathParseError'
    this.position = position
  }
}

export type PathBox = { x: number; y: number; width: number; height: number }

export type PathSegment = { c1: PathPoint; c2: PathPoint; to: PathPoint }

export type PathSubpath = { start: PathPoint; segments: PathSegment[]; closed: boolean }

type Token = { type: 'command'; value: string; at: number } | { type: 'number'; value: number; at: number }

const NUMBER_PATTERN = /[+-]?(?:\d*\.\d+|\d+\.?)(?:[eE][+-]?\d+)?/y

function tokenize(data: string): Token[] {
  const tokens: Token[] = []
  let index = 0
  while (index < data.length) {
    const char = data[index]
    if (char === ' ' || char === '\t' || char === '\n' || char === '\r' || char === ',') {
      index += 1
      continue
    }
    if (/[a-zA-Z]/.test(char)) {
      tokens.push({ type: 'command', value: char, at: index })
      index += 1
      continue
    }
    NUMBER_PATTERN.lastIndex = index
    const match = NUMBER_PATTERN.exec(data)
    if (!match) throw new PathParseError(`Caractère inattendu « ${char} »`, index)
    tokens.push({ type: 'number', value: Number(match[0]), at: index })
    index = NUMBER_PATTERN.lastIndex
  }
  return tokens
}

/** Lit un chemin SVG (`d`). Les arcs sont refusés explicitement, jamais approximés en silence. */
export function parsePathData(data: string): PathCommand[] {
  const tokens = tokenize(data)
  const commands: PathCommand[] = []
  let index = 0
  let current: PathPoint = { x: 0, y: 0 }
  let start: PathPoint = { x: 0, y: 0 }
  let command: string | null = null
  let last: PathCommand['kind'] | null = null
  let lastCubicC2: PathPoint | null = null
  let lastQuadC: PathPoint | null = null

  const readNumber = (): number => {
    const token = tokens[index]
    if (!token || token.type !== 'number') throw new PathParseError('Nombre attendu', token?.at ?? data.length)
    index += 1
    return token.value
  }
  const readPoint = (relative: boolean): PathPoint => {
    const x = readNumber()
    const y = readNumber()
    return relative ? { x: current.x + x, y: current.y + y } : { x, y }
  }

  while (index < tokens.length) {
    const token = tokens[index]
    if (token.type === 'command') {
      command = token.value
      index += 1
      if (command === 'Z' || command === 'z') {
        commands.push({ kind: 'close' })
        current = { ...start }
        last = 'close'
        lastCubicC2 = null
        lastQuadC = null
        command = null
        continue
      }
    } else if (command === null) {
      throw new PathParseError('Les données de chemin doivent commencer par une commande', token.at)
    }

    const active: string = command
    const upper = active.toUpperCase()
    const relative = active !== upper
    if (upper !== 'M' && !commands.some((item) => item.kind === 'move')) {
      throw new PathParseError('Un chemin doit commencer par un moveto (M)', token.at)
    }
    if (upper === 'A') {
      throw new PathParseError('Les arcs (A/a) ne sont pas encore pris en charge ; convertir le chemin en courbes', token.at)
    }

    switch (upper) {
      case 'M': {
        const to = readPoint(relative)
        commands.push({ kind: 'move', to })
        current = { ...to }
        start = { ...to }
        last = 'move'
        lastCubicC2 = null
        lastQuadC = null
        // Après un moveto, les paires suivantes sont des linetos implicites (spec SVG).
        command = relative ? 'l' : 'L'
        break
      }
      case 'L': {
        const to = readPoint(relative)
        commands.push({ kind: 'line', to })
        current = { ...to }
        last = 'line'
        lastCubicC2 = null
        lastQuadC = null
        break
      }
      case 'H': {
        const x = readNumber()
        const to = { x: relative ? current.x + x : x, y: current.y }
        commands.push({ kind: 'line', to })
        current = { ...to }
        last = 'line'
        lastCubicC2 = null
        lastQuadC = null
        break
      }
      case 'V': {
        const y = readNumber()
        const to = { x: current.x, y: relative ? current.y + y : y }
        commands.push({ kind: 'line', to })
        current = { ...to }
        last = 'line'
        lastCubicC2 = null
        lastQuadC = null
        break
      }
      case 'C': {
        const c1 = readPoint(relative)
        const c2 = readPoint(relative)
        const to = readPoint(relative)
        commands.push({ kind: 'curve', c1, c2, to })
        current = { ...to }
        last = 'curve'
        lastCubicC2 = c2
        lastQuadC = null
        break
      }
      case 'S': {
        const reflected: PathPoint = last === 'curve' && lastCubicC2
          ? { x: current.x * 2 - lastCubicC2.x, y: current.y * 2 - lastCubicC2.y }
          : { ...current }
        const c2 = readPoint(relative)
        const to = readPoint(relative)
        commands.push({ kind: 'curve', c1: reflected, c2, to })
        current = { ...to }
        last = 'curve'
        lastCubicC2 = c2
        lastQuadC = null
        break
      }
      case 'Q': {
        const c = readPoint(relative)
        const to = readPoint(relative)
        commands.push({ kind: 'quad', c, to })
        current = { ...to }
        last = 'quad'
        lastQuadC = c
        lastCubicC2 = null
        break
      }
      case 'T': {
        const reflected: PathPoint = last === 'quad' && lastQuadC
          ? { x: current.x * 2 - lastQuadC.x, y: current.y * 2 - lastQuadC.y }
          : { ...current }
        const to = readPoint(relative)
        commands.push({ kind: 'quad', c: reflected, to })
        current = { ...to }
        last = 'quad'
        lastQuadC = reflected
        lastCubicC2 = null
        break
      }
      default:
        throw new PathParseError(`Commande « ${command} » inconnue`, token.at)
    }
  }
  return commands
}

/** Écrit un chemin en absolu. Deux appels sur les mêmes commandes donnent la même chaîne. */
export function serializePathData(commands: PathCommand[]): string {
  const parts: string[] = []
  for (const command of commands) {
    switch (command.kind) {
      case 'move':
        parts.push(`M ${num(command.to.x)} ${num(command.to.y)}`)
        break
      case 'line':
        parts.push(`L ${num(command.to.x)} ${num(command.to.y)}`)
        break
      case 'curve':
        parts.push(`C ${num(command.c1.x)} ${num(command.c1.y)} ${num(command.c2.x)} ${num(command.c2.y)} ${num(command.to.x)} ${num(command.to.y)}`)
        break
      case 'quad':
        parts.push(`Q ${num(command.c.x)} ${num(command.c.y)} ${num(command.to.x)} ${num(command.to.y)}`)
        break
      case 'close':
        parts.push('Z')
        break
    }
  }
  return parts.join(' ')
}

/** Conversion en sous-chemins de courbes cubiques : la seule forme que les rendus consomment. */
export function pathSubpaths(commands: PathCommand[]): PathSubpath[] {
  const subpaths: PathSubpath[] = []
  let current: PathPoint = { x: 0, y: 0 }
  let open: PathSubpath | null = null
  for (const command of commands) {
    switch (command.kind) {
      case 'move':
        open = { start: { ...command.to }, segments: [], closed: false }
        subpaths.push(open)
        current = { ...command.to }
        break
      case 'line':
        if (!open) {
          open = { start: { ...current }, segments: [], closed: false }
          subpaths.push(open)
        }
        open.segments.push({ c1: { ...current }, c2: { ...command.to }, to: { ...command.to } })
        current = { ...command.to }
        break
      case 'curve':
        if (!open) {
          open = { start: { ...current }, segments: [], closed: false }
          subpaths.push(open)
        }
        open.segments.push({ c1: { ...command.c1 }, c2: { ...command.c2 }, to: { ...command.to } })
        current = { ...command.to }
        break
      case 'quad': {
        if (!open) {
          open = { start: { ...current }, segments: [], closed: false }
          subpaths.push(open)
        }
        // Élévation de degré exacte : une quadratique est une cubique particulière.
        const c1 = { x: current.x + (2 / 3) * (command.c.x - current.x), y: current.y + (2 / 3) * (command.c.y - current.y) }
        const c2 = { x: command.to.x + (2 / 3) * (command.c.x - command.to.x), y: command.to.y + (2 / 3) * (command.c.y - command.to.y) }
        open.segments.push({ c1, c2, to: { ...command.to } })
        current = { ...command.to }
        break
      }
      case 'close':
        if (open) {
          open.closed = true
          // Un sous-chemin fermé revient à son départ : le segment de fermeture est explicite
          // pour que le remplissage et le contour ne dépendent pas de la règle du moteur.
          const distance = Math.hypot(current.x - open.start.x, current.y - open.start.y)
          if (distance > 1e-9) {
            open.segments.push({ c1: { ...current }, c2: { ...open.start }, to: { ...open.start } })
          }
          current = { ...open.start }
        }
        open = null
        break
    }
  }
  return subpaths
}

/** Boîte exacte : extrema des courbes, pas l'enveloppe des points de contrôle. */
export function pathBounds(commands: PathCommand[]): PathBox {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  const include = (point: PathPoint) => {
    minX = Math.min(minX, point.x)
    minY = Math.min(minY, point.y)
    maxX = Math.max(maxX, point.x)
    maxY = Math.max(maxY, point.y)
  }
  let current: PathPoint = { x: 0, y: 0 }
  for (const command of commands) {
    if (command.kind === 'close') continue
    if (command.kind === 'curve') {
      include(current)
      include(command.to)
      for (const t of cubicExtrema(current.x, command.c1.x, command.c2.x, command.to.x)) include({ x: cubicAt(current.x, command.c1.x, command.c2.x, command.to.x, t), y: cubicAt(current.y, command.c1.y, command.c2.y, command.to.y, t) })
      for (const t of cubicExtrema(current.y, command.c1.y, command.c2.y, command.to.y)) include({ x: cubicAt(current.x, command.c1.x, command.c2.x, command.to.x, t), y: cubicAt(current.y, command.c1.y, command.c2.y, command.to.y, t) })
    } else if (command.kind === 'quad') {
      include(current)
      include(command.to)
      for (const t of quadraticExtrema(current.x, command.c.x, command.to.x)) include({ x: quadraticAt(current.x, command.c.x, command.to.x, t), y: quadraticAt(current.y, command.c.y, command.to.y, t) })
      for (const t of quadraticExtrema(current.y, command.c.y, command.to.y)) include({ x: quadraticAt(current.x, command.c.x, command.to.x, t), y: quadraticAt(current.y, command.c.y, command.to.y, t) })
    } else {
      include(command.to)
    }
    current = { ...command.to }
  }
  if (!Number.isFinite(minX)) return { x: 0, y: 0, width: 0, height: 0 }
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY }
}

/** Aplatit en polylignes (test de survol, aperçu, export non vectoriel). */
export function flattenPath(commands: PathCommand[], stepsPerCurve = 16): PathPoint[][] {
  const result: PathPoint[][] = []
  for (const subpath of pathSubpaths(commands)) {
    const points: PathPoint[] = [{ ...subpath.start }]
    let from = subpath.start
    for (const segment of subpath.segments) {
      for (let step = 1; step <= stepsPerCurve; step += 1) {
        const t = step / stepsPerCurve
        points.push({
          x: cubicAt(from.x, segment.c1.x, segment.c2.x, segment.to.x, t),
          y: cubicAt(from.y, segment.c1.y, segment.c2.y, segment.to.y, t),
        })
      }
      from = segment.to
    }
    result.push(points)
  }
  return result
}

export function pathIsClosed(commands: PathCommand[]): boolean {
  return commands.some((command) => command.kind === 'close')
}

export function mapPath(commands: PathCommand[], map: (point: PathPoint) => PathPoint): PathCommand[] {
  return commands.map((command) => {
    switch (command.kind) {
      case 'move':
      case 'line':
        return { ...command, to: map(command.to) }
      case 'curve':
        return { kind: 'curve', c1: map(command.c1), c2: map(command.c2), to: map(command.to) }
      case 'quad':
        return { kind: 'quad', c: map(command.c), to: map(command.to) }
      case 'close':
        return { kind: 'close' }
    }
  })
}

export function translatePath(commands: PathCommand[], dx: number, dy: number): PathCommand[] {
  return mapPath(commands, (point) => ({ x: point.x + dx, y: point.y + dy }))
}

export function scalePath(commands: PathCommand[], sx: number, sy: number, origin: PathPoint = { x: 0, y: 0 }): PathCommand[] {
  return mapPath(commands, (point) => ({ x: origin.x + (point.x - origin.x) * sx, y: origin.y + (point.y - origin.y) * sy }))
}

/** Projette un chemin unitaire dans la boîte de l'objet (coordonnées document). */
export function pathToBox(commands: PathCommand[], box: PathBox): PathCommand[] {
  return mapPath(commands, (point) => ({ x: box.x + point.x * box.width, y: box.y + point.y * box.height }))
}

/**
 * Ramène un chemin en coordonnées document dans l'espace unitaire de sa boîte.
 * C'est le seul endroit où un chemin importé est normalisé : la boîte devient la
 * vérité géométrique, les commandes ne portent plus que la forme.
 */
export function pathToUnit(commands: PathCommand[]): { path: PathCommand[]; box: PathBox } {
  const bounds = pathBounds(commands)
  const width = bounds.width === 0 ? 1 : bounds.width
  const height = bounds.height === 0 ? 1 : bounds.height
  return {
    path: mapPath(commands, (point) => ({ x: (point.x - bounds.x) / width, y: (point.y - bounds.y) / height })),
    box: { x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height },
  }
}

export function pathFromPoints(points: PathPoint[], closed = true): PathCommand[] {
  if (points.length === 0) return []
  const commands: PathCommand[] = [{ kind: 'move', to: { ...points[0] } }]
  for (const point of points.slice(1)) commands.push({ kind: 'line', to: { ...point } })
  if (closed) commands.push({ kind: 'close' })
  return commands
}

function num(value: number): string {
  const rounded = Math.round(value * 10000) / 10000 + 0
  return String(rounded)
}

function cubicAt(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const mt = 1 - t
  return mt * mt * mt * p0 + 3 * mt * mt * t * p1 + 3 * mt * t * t * p2 + t * t * t * p3
}

function quadraticAt(p0: number, p1: number, p2: number, t: number): number {
  const mt = 1 - t
  return mt * mt * p0 + 2 * mt * t * p1 + t * t * p2
}

/** Racines de la dérivée dans ]0,1[ — les extrema d'une cubique. */
function cubicExtrema(p0: number, p1: number, p2: number, p3: number): number[] {
  const a = -p0 + 3 * p1 - 3 * p2 + p3
  const b = 2 * (p0 - 2 * p1 + p2)
  const c = p1 - p0
  if (Math.abs(a) < 1e-12) {
    if (Math.abs(b) < 1e-12) return []
    const t = -c / b
    return t > 0 && t < 1 ? [t] : []
  }
  const discriminant = b * b - 4 * a * c
  if (discriminant < 0) return []
  const root = Math.sqrt(discriminant)
  return [(-b + root) / (2 * a), (-b - root) / (2 * a)].filter((t) => t > 0 && t < 1)
}

function quadraticExtrema(p0: number, p1: number, p2: number): number[] {
  const denominator = p0 - 2 * p1 + p2
  if (Math.abs(denominator) < 1e-12) return []
  const t = (p0 - p1) / denominator
  return t > 0 && t < 1 ? [t] : []
}
