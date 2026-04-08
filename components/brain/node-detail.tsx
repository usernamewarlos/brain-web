"use client"

import { useState } from 'react'
import { X, Pencil, Check, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { CATEGORY_COLORS, CATEGORY_LABELS } from '@/lib/colors'
import type { BrainNode, BrainEdge, NodeCategory } from '@/lib/types'

interface NodeDetailProps {
  node: BrainNode
  nodes: BrainNode[]
  edges: BrainEdge[]
  onClose: () => void
  onUpdate: (id: string, updates: Partial<BrainNode>) => void
  onDelete: (id: string) => void
  onSelectNode: (id: string) => void
}

export default function NodeDetail({ node, nodes, edges, onClose, onUpdate, onDelete, onSelectNode }: NodeDetailProps) {
  const [editing, setEditing] = useState(false)
  const [editDesc, setEditDesc] = useState(node.description || '')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const color = CATEGORY_COLORS[node.category as NodeCategory] || '#888'
  const tags = Array.isArray(node.tags) ? node.tags : []

  // Get connected nodes
  const connected = edges
    .filter(e => e.source_id === node.id || e.target_id === node.id)
    .map(e => {
      const otherId = e.source_id === node.id ? e.target_id : e.source_id
      const other = nodes.find(n => n.id === otherId)
      return other ? { node: other, label: e.label } : null
    })
    .filter(Boolean)
    .filter(c => !c!.node.is_hub) as { node: BrainNode; label: string | null }[]

  const handleSave = () => {
    onUpdate(node.id, { description: editDesc })
    setEditing(false)
  }

  const formatDescription = (desc: string) => {
    return desc.split('\n').filter(l => l.trim()).map((line, i) => {
      const trimmed = line.trim()
      if (trimmed.startsWith('- ')) {
        return <p key={i} className="text-sm text-muted-foreground pl-3 border-l-2 border-border/50 my-1">{trimmed.slice(2)}</p>
      }
      return <p key={i} className="text-sm text-muted-foreground my-1">{trimmed}</p>
    })
  }

  return (
    <div className="w-[340px] h-full border-l border-border bg-card/95 backdrop-blur-xl flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-border flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-[family-name:var(--font-display)] font-bold truncate">{node.label}</h2>
          <div className="flex items-center gap-2 mt-1.5">
            <Badge variant="secondary" className="rounded-full text-[10px] uppercase tracking-wider" style={{ color, borderColor: color + '30', background: color + '10' }}>
              {CATEGORY_LABELS[node.category as NodeCategory]}
            </Badge>
            {node.is_hub && <Badge variant="outline" className="rounded-full text-[10px]">Hub</Badge>}
            <span className="text-[10px] text-muted-foreground/50">w{node.weight}</span>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} className="shrink-0 -mt-1 -mr-1 rounded-xl">
          <X size={16} />
        </Button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* Description */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-[10px] text-muted-foreground uppercase tracking-wider font-[family-name:var(--font-display)]">About</h3>
            <Button variant="ghost" size="icon" onClick={() => editing ? handleSave() : (setEditing(true), setEditDesc(node.description || ''))} className="h-6 w-6 rounded-lg">
              {editing ? <Check size={12} /> : <Pencil size={12} />}
            </Button>
          </div>
          {editing ? (
            <Textarea value={editDesc} onChange={e => setEditDesc(e.target.value)} className="rounded-xl text-sm min-h-[120px] resize-none" placeholder="Describe this node..." />
          ) : (
            <div>{node.description ? formatDescription(node.description) : <p className="text-sm text-muted-foreground/40 italic">No description</p>}</div>
          )}
        </div>

        {/* Tags */}
        {tags.length > 0 && (
          <div>
            <h3 className="text-[10px] text-muted-foreground uppercase tracking-wider font-[family-name:var(--font-display)] mb-2">Tags</h3>
            <div className="flex flex-wrap gap-1.5">
              {tags.map((tag, i) => (
                <span key={i} className="text-[11px] px-2.5 py-1 rounded-full bg-muted text-muted-foreground">{tag}</span>
              ))}
            </div>
          </div>
        )}

        {/* Connections */}
        {connected.length > 0 && (
          <div>
            <h3 className="text-[10px] text-muted-foreground uppercase tracking-wider font-[family-name:var(--font-display)] mb-2">
              Connections ({connected.length})
            </h3>
            <div className="space-y-1">
              {connected.map(({ node: other, label }) => {
                const otherColor = CATEGORY_COLORS[other.category as NodeCategory] || '#888'
                return (
                  <button
                    key={other.id}
                    onClick={() => onSelectNode(other.id)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-muted/50 transition-colors text-left group"
                  >
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ background: otherColor }} />
                    <span className="text-sm text-muted-foreground group-hover:text-foreground truncate">{other.label}</span>
                    {label && <span className="text-[10px] text-muted-foreground/40 ml-auto shrink-0">{label}</span>}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      {!node.is_hub && node.id !== 'you' && (
        <div className="p-4 border-t border-border">
          {confirmDelete ? (
            <div className="flex gap-2">
              <Button variant="destructive" size="sm" className="flex-1 rounded-xl" onClick={() => onDelete(node.id)}>Delete</Button>
              <Button variant="outline" size="sm" className="rounded-xl" onClick={() => setConfirmDelete(false)}>Cancel</Button>
            </div>
          ) : (
            <Button variant="ghost" size="sm" className="w-full rounded-xl text-muted-foreground/50 hover:text-destructive" onClick={() => setConfirmDelete(true)}>
              <Trash2 size={14} className="mr-2" /> Delete node
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
