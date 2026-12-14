import type { ReactNode } from 'react'
import type { CSSProperties } from 'react'
import type { DesignSystemReference, PrototypeInteraction, UINode, UIScreen, Wireframe } from './product-model.ts'
import { designSystemCssVars } from './product-ui-utils'

function nodeStyle(node: UINode): CSSProperties {
  return node.style as CSSProperties
}

function variantStyle(node: UINode): CSSProperties {
  if (node.type !== 'button') return {}
  return node.props.variant === 'primary'
    ? { background: 'var(--pd-color-primary, #ED6848)', color: '#FFFFFF', border: '1px solid transparent' }
    : { background: 'transparent', color: 'var(--pd-color-text, #17181C)', border: '1px solid rgba(0,0,0,.22)' }
}

function interactionFor(node: UINode, screenId: string, interactions: PrototypeInteraction[], trigger: 'tap' | 'submit'): PrototypeInteraction | undefined {
  return interactions.find((item) => item.screenId === screenId && item.nodeId === node.id && (item.trigger === trigger || (trigger === 'tap' && item.trigger === 'submit')))
}


export function UIScreenView({ screen, system, interactions = [], selectedNodeId, onSelectNode, onInteraction, editable = false }: {
  screen: UIScreen
  system: DesignSystemReference | null
  interactions?: PrototypeInteraction[]
  selectedNodeId?: string
  onSelectNode?: (nodeId: string) => void
  onInteraction?: (interaction: PrototypeInteraction) => void
  editable?: boolean
}) {
  const renderNode = (node: UINode): ReactNode => {
    const style = { ...variantStyle(node), ...nodeStyle(node), ...(selectedNodeId === node.id ? { outline: '2px solid var(--mc-text, #fff)', outlineOffset: '2px' } : {}) }
    const select = (event: React.MouseEvent) => {
      if (!editable || !onSelectNode) return
      event.stopPropagation()
      onSelectNode(node.id)
    }
    const activate = () => {
      if (editable) return
      const interaction = interactionFor(node, screen.id, interactions, node.type === 'input' ? 'submit' : 'tap')
      if (interaction && onInteraction) onInteraction(interaction)
    }
    const common = { 'data-node-id': node.id, onClick: select, style }
    if (node.type === 'text') return <p key={node.id} {...common}>{String(node.props.text ?? '')}</p>
    if (node.type === 'button') return <button key={node.id} {...common} type="button" aria-label={String(node.props.ariaLabel ?? node.props.label ?? node.name)} onClick={(event) => { select(event); activate() }}>{String(node.props.label ?? node.name)}</button>
    if (node.type === 'input') return <label key={node.id} {...common} style={{ ...style, display: 'grid', gap: '8px' }}><span>{String(node.props.label ?? node.name)}</span><input aria-label={String(node.props.ariaLabel ?? node.props.label ?? node.name)} type={String(node.props.type ?? 'text')} placeholder={String(node.props.placeholder ?? '')} onClick={(event) => event.stopPropagation()} /></label>
    if (node.type === 'nav') return <nav key={node.id} {...common} aria-label={String(node.props.ariaLabel ?? node.props.label ?? 'Navigation')}><span>{String(node.props.label ?? 'Navigation')}</span><span aria-hidden="true">•••</span></nav>
    if (node.type === 'card') return <div key={node.id} {...common}><strong>{String(node.props.title ?? node.name)}</strong><p>{String(node.props.body ?? '')}</p>{node.children.map(renderNode)}</div>
    if (node.type === 'list') return <div key={node.id} {...common} role="list" aria-label={String(node.props.label ?? node.name)}>{node.children.map(renderNode)}</div>
    if (node.type === 'image') return <div key={node.id} {...common} role="img" aria-label={String(node.props.ariaLabel ?? node.name)} style={{ ...style, display: 'grid', placeItems: 'center', background: 'rgba(0,0,0,.08)', color: 'var(--pd-color-muted)' }}>Image</div>
    if (node.type === 'icon') return <span key={node.id} {...common} aria-hidden="true">•</span>
    return <div key={node.id} {...common}>{node.children.map(renderNode)}</div>
  }
  return <div className="pd-ui-screen" data-screen-id={screen.id} style={{ ...designSystemCssVars(system), width: '100%', minHeight: '100%' }}>{renderNode(screen.root)}</div>
}

export function WireframePreview({ wireframe, selectedBlockId, onSelectBlock }: { wireframe: Wireframe; selectedBlockId?: string; onSelectBlock?: (id: string) => void }) {
  return <div className="pd-wireframe" style={{ aspectRatio: `${wireframe.width} / ${wireframe.height}` }} aria-label={`Wireframe ${wireframe.name}`}>
    {wireframe.blocks.map((block) => <button
      key={block.id}
      type="button"
      data-wireframe-block={block.id}
      className={`pd-wireframe-block is-${block.type}${selectedBlockId === block.id ? ' is-selected' : ''}`}
      style={{ left: `${block.x / wireframe.width * 100}%`, top: `${block.y / wireframe.height * 100}%`, width: `${block.width / wireframe.width * 100}%`, height: `${block.height / wireframe.height * 100}%` }}
      onClick={() => onSelectBlock?.(block.id)}
    >{block.label}</button>)}
  </div>
}
