export interface FlowNode {
  id: string
  label: string
  level: number
  children?: string[]
  code?: string
}

export interface FlowData {
  nodes: FlowNode[]
  edges: Array<{
    id: string
    source: string
    target: string
  }>
}

