import type { PointerEvent as ReactPointerEvent } from 'react'
import type { SceneNode } from '../studio/scene/scene.ts'
import { rotatedHandlePositions } from '../studio/scene/handles.ts'
import type { HandleId } from '../studio/scene/handles.ts'

/**
 * Cadre de sélection et neuf poignées, dans le repère de la page.
 *
 * Le cadre est un polygone tourné avec l'objet : afficher la boîte englobante
 * alignée sur les axes donnerait une fausse idée de sa forme et ferait glisser
 * l'objet au redimensionnement. La géométrie vient de `handles.ts`, testée sans
 * DOM ; ce composant ne calcule rien.
 */

const CURSORS: Record<HandleId, string> = {
  nw: 'nwse-resize',
  n: 'ns-resize',
  ne: 'nesw-resize',
  e: 'ew-resize',
  se: 'nwse-resize',
  s: 'ns-resize',
  sw: 'nesw-resize',
  w: 'ew-resize',
  rotate: 'grab',
}

const SIZE = 10

export function SelectionOverlay({
  node,
  onHandlePointerDown,
}: {
  node: SceneNode
  onHandlePointerDown: (event: ReactPointerEvent<SVGRectElement>, handle: HandleId) => void
}) {
  const handles = rotatedHandlePositions(node)
  const corners = handles.filter((handle) => ['nw', 'ne', 'se', 'sw'].includes(handle.id))
  const north = handles.find((handle) => handle.id === 'n')
  const rotate = handles.find((handle) => handle.id === 'rotate')

  return (
    <g className="mc-selection-handles" data-selection-id={node.id}>
      <polygon
        points={corners.map((corner) => `${corner.x},${corner.y}`).join(' ')}
        fill="none"
        stroke="var(--mc-sel-1)"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
        pointerEvents="none"
      />
      {north && rotate && (
        <line
          x1={north.x}
          y1={north.y}
          x2={rotate.x}
          y2={rotate.y}
          stroke="var(--mc-sel-1)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          pointerEvents="none"
        />
      )}
      {handles.map((handle) => (
        <rect
          key={handle.id}
          data-handle={handle.id}
          x={handle.x - SIZE / 2}
          y={handle.y - SIZE / 2}
          width={SIZE}
          height={SIZE}
          fill={handle.id === 'rotate' ? 'var(--mc-sel-2)' : 'var(--mc-sel-1)'}
          stroke="var(--mc-sel-2)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          style={{ cursor: CURSORS[handle.id] }}
          onPointerDown={(event) => onHandlePointerDown(event, handle.id)}
        />
      ))}
    </g>
  )
}
