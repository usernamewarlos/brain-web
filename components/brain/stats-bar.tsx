"use client"

import { CATEGORY_COLORS, CATEGORY_LABELS } from '@/lib/colors'
import type { BrainNode, NodeCategory } from '@/lib/types'
import { useMemo } from 'react'

interface StatsBarProps {
  nodes: BrainNode[]
  edgeCount: number
}

export default function StatsBar({ nodes, edgeCount }: StatsBarProps) {
  const stats = useMemo(() => {
    const hubCount = nodes.filter(n => n.is_hub).length
    const leafCount = nodes.length - hubCount

    // Most connected
    const connCounts: Record<string, number> = {}
    // Count from node perspective — needs edges but we only have count

    // Deepest category
    const catCounts: Partial<Record<NodeCategory, number>> = {}
    for (const n of nodes) {
      if (n.is_hub) continue
      catCounts[n.category as NodeCategory] = (catCounts[n.category as NodeCategory] || 0) + 1
    }
    const sorted = Object.entries(catCounts).sort((a, b) => b[1] - a[1])
    const deepest = sorted[0] as [NodeCategory, number] | undefined

    return { leafCount, hubCount, deepest }
  }, [nodes])

  return (
    <div className="h-10 px-5 flex items-center gap-5 border-b border-border/30 text-[11px] font-[family-name:var(--font-display)] text-muted-foreground/40 shrink-0 bg-card/20">
      <span>Nodes <span className="text-foreground/40 font-mono ml-1">{stats.leafCount}</span></span>
      <span className="text-border/50">/</span>
      <span>Connections <span className="text-foreground/40 font-mono ml-1">{edgeCount}</span></span>
      <span className="text-border/50">/</span>
      <span>Hubs <span className="text-foreground/40 font-mono ml-1">{stats.hubCount}</span></span>
      {stats.deepest && (
        <>
          <span className="text-border/50">/</span>
          <span>Deepest <span style={{ color: CATEGORY_COLORS[stats.deepest[0]] }} className="ml-1">{CATEGORY_LABELS[stats.deepest[0]]}</span> <span className="text-foreground/20 font-mono">{stats.deepest[1]}</span></span>
        </>
      )}
    </div>
  )
}
