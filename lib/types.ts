export type NodeCategory =
  | 'core' | 'identity' | 'project' | 'tech' | 'value' | 'goal'
  | 'career' | 'people' | 'lifestyle' | 'music' | 'location'
  | 'experience' | 'food'

export interface BrainNode {
  id: string
  user_id: string
  label: string
  category: NodeCategory
  description?: string | null
  tags?: string[] | null
  x?: number | null
  y?: number | null
  weight: number
  is_hub?: boolean
  last_referenced?: string | null
  created_at?: string
  updated_at?: string
}

export interface BrainEdge {
  id: string
  user_id: string
  source_id: string
  target_id: string
  strength: number
  label?: string | null
  description?: string | null
  edge_type?: 'logical' | 'emotional' | null
  created_at?: string
}

export interface MoodEntry {
  id: number
  user_id: string
  mood: number
  note?: string | null
  created_at: string
}

export interface ChatMessage {
  id: number
  user_id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

// Graph data format for react-force-graph
export interface GraphNode extends BrainNode {
  // react-force-graph adds these
  fx?: number
  fy?: number
  vx?: number
  vy?: number
  __bckgDimensions?: [number, number]
}

export interface GraphLink {
  source: string
  target: string
  strength: number
  label?: string | null
  edge_type?: string | null
}
