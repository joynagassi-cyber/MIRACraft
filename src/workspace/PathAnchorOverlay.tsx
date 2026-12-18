import type { PathCommand } from '../workspace/model.ts'
import { pathToBox, serializePathData } from '../studio/scene/path.ts'
import { pathAnchors } from '../studio/scene/path-editor.ts'

/**
 * Poignées d'édition d'un chemin : les points d'ancrage et leurs poignées de
 * courbe. Le composant ne calcule aucune géométrie — il projette des commandes
 * déjà résolues, et remonte l'index du point saisi.
 */
export type PathAnchorOverlayProps = {
  objectId: string
  commands: PathCommand[]
  box: { x: number; y: number; width: number; height: number }
  rotation: number
  selectedAnchor: number | null
  onAnchorPointerDown: (event: React.PointerEvent<SVGElement>, objectId: string, anchorIndex: number) => void
  onHandlePointerDown: (event: React.PointerEvent<SVGElement>, objectId: string, anchorIndex: number, side: 'in' | 'out') => void
}

export function PathAnchorOverlay({ objectId, commands, box, rotation, selectedAnchor, onAnchorPointerDown, onHandlePointerDown }: PathAnchorOverlayProps) {
  const documentCommands = pathToBox(commands, box)
  const anchors = pathAnchors(documentCommands)
  const size = Math.max(4, Math.min(box.width, box.height) * 0.012)
  const transform = rotation && Number.isFinite(rotation)
    ? `rotate(${round(rotation)} ${round(box.x + box.width / 2)} ${round(box.y + box.height / 2)})`
    : undefined
  return (
    <g className="mc-path-anchors" transform={transform} data-path-anchors={objectId}>
      <path d={serializePathData(documentCommands)} fill="none" stroke="var(--mc-sel)" strokeWidth={Math.max(1, size * 0.25)} strokeDasharray={`${size} ${size}`} pointerEvents="none" />
      {anchors.map((anchor) => (
        <g key={`anchor-${anchor.index}`}>
          {anchor.handleIn ? <line x1={anchor.point.x} y1={anchor.point.y} x2={anchor.handleIn.x} y2={anchor.handleIn.y} stroke="var(--mc-sel)" strokeWidth={size * 0.2} pointerEvents="none" /> : null}
          {anchor.handleOut ? <line x1={anchor.point.x} y1={anchor.point.y} x2={anchor.handleOut.x} y2={anchor.handleOut.y} stroke="var(--mc-sel)" strokeWidth={size * 0.2} pointerEvents="none" /> : null}
          {anchor.handleIn ? <circle cx={anchor.handleIn.x} cy={anchor.handleIn.y} r={size * 0.6} fill="var(--mc-surface)" stroke="var(--mc-sel)" strokeWidth={size * 0.2} style={{ cursor: 'grab' }} data-path-handle={`${anchor.index}-in`} onPointerDown={(event) => onHandlePointerDown(event, objectId, anchor.index, 'in')} /> : null}
          {anchor.handleOut ? <circle cx={anchor.handleOut.x} cy={anchor.handleOut.y} r={size * 0.6} fill="var(--mc-surface)" stroke="var(--mc-sel)" strokeWidth={size * 0.2} style={{ cursor: 'grab' }} data-path-handle={`${anchor.index}-out`} onPointerDown={(event) => onHandlePointerDown(event, objectId, anchor.index, 'out')} /> : null}
          <circle
            cx={anchor.point.x}
            cy={anchor.point.y}
            r={size * (selectedAnchor === anchor.index ? 1.1 : 0.85)}
            fill={selectedAnchor === anchor.index ? 'var(--mc-sel)' : 'var(--mc-surface)'}
            stroke="var(--mc-sel)"
            strokeWidth={size * 0.25}
            style={{ cursor: 'crosshair' }}
            data-path-anchor={anchor.index}
            onPointerDown={(event) => onAnchorPointerDown(event, objectId, anchor.index)}
          />
        </g>
      ))}
    </g>
  )
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000
}
