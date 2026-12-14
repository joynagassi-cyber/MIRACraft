import { useEffect } from 'react'
import {
  Background,
  Controls,
  ReactFlow,
  addEdge,
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
  type Node,
} from '@xyflow/react'
import type { FlowEdge, UserFlow } from './product-model.ts'

type FlowData = { label: string; kind: string }

function toNodes(flow: UserFlow): Node<FlowData>[] {
  return flow.nodes.map((node) => ({
    id: node.id,
    position: { x: node.x, y: node.y },
    data: { label: node.label, kind: node.kind },
    className: `pd-flow-node is-${node.kind}`,
    type: 'default',
  }))
}

function toEdges(flow: UserFlow): Edge[] {
  return flow.edges.map((edge) => ({
    id: edge.id,
    source: edge.from,
    target: edge.to,
    label: edge.label,
    animated: false,
    style: { stroke: 'var(--mc-text-3)', strokeWidth: 1.5 },
  }))
}

export function ProductFlowEditor({ flow, onMoveNode, onAddEdge, onDeleteEdges }: {
  flow: UserFlow
  onMoveNode: (nodeId: string, x: number, y: number) => void
  onAddEdge: (edge: FlowEdge) => void
  onDeleteEdges: (ids: string[]) => void
}) {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<FlowData>>(toNodes(flow))
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(toEdges(flow))

  useEffect(() => {
    setNodes(toNodes(flow))
    setEdges(toEdges(flow))
  }, [flow, setNodes, setEdges])
  const onConnect = (connection: Connection) => {
    if (!connection.source || !connection.target) return
    const edge: FlowEdge = {
      id: `edge-${connection.source}-${connection.target}-${Date.now()}`,
      from: connection.source,
      to: connection.target,
      label: 'Transition',
      provenance: 'user_provided',
    }
    setEdges((current) => addEdge({ id: edge.id, source: edge.from, target: edge.to, label: edge.label }, current))
    onAddEdge(edge)
  }
  const onEdgesDelete = (deleted: Edge[]) => {
    onDeleteEdges(deleted.map((edge) => edge.id))
  }
  const onNodeDragStop = (_event: MouseEvent | TouchEvent, node: Node<FlowData>) => {
    onMoveNode(node.id, Math.round(node.position.x), Math.round(node.position.y))
  }

  return <div className="pd-flow-editor">
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      onEdgesDelete={onEdgesDelete}
      onNodeDragStop={onNodeDragStop}
      fitView
      fitViewOptions={{ padding: 0.25 }}
      minZoom={0.25}
      maxZoom={1.8}
      deleteKeyCode={['Backspace', 'Delete']}
    >
      <Background gap={18} size={1} color="rgba(236,240,253,.12)" />
      <Controls showInteractive={false} />
    </ReactFlow>
  </div>
}
