"use client"

import { useMemo, useCallback, useState } from 'react'
import { useBrain } from '@/lib/hooks/use-brain'
import BrainGraph from '@/components/brain/graph'
import NodeDetail from '@/components/brain/node-detail'
import StatsBar from '@/components/brain/stats-bar'
import { Brain, Loader2 } from 'lucide-react'

export default function DashboardPage() {
  const {
    nodes, edges, loading,
    selectedNodeId, setSelectedNodeId,
    selectedNode, connectedNodeIds,
    graphLinks,
    updateNode, deleteNode,
  } = useBrain()

  // Memoize data so graph doesn't restart on parent re-renders
  const memoNodes = useMemo(() => nodes, [nodes])
  const memoLinks = useMemo(() => graphLinks, [graphLinks])
  const memoConnected = useMemo(() => connectedNodeIds, [connectedNodeIds])

  const handleNodeClick = useCallback((id: string) => {
    setSelectedNodeId(prev => prev === id ? null : id)
  }, [setSelectedNodeId])

  const handleBgClick = useCallback(() => {
    setSelectedNodeId(null)
  }, [setSelectedNodeId])

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4">
        <div className="w-16 h-16 rounded-3xl bg-primary/10 flex items-center justify-center" style={{ animation: "pulse-glow 2s ease-in-out infinite" }}>
          <Brain className="size-8 text-primary" />
        </div>
        <div className="flex items-center gap-2 text-muted-foreground text-sm font-[family-name:var(--font-display)]">
          <Loader2 size={14} className="animate-spin" />
          Loading your brain...
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <StatsBar nodes={memoNodes} edgeCount={edges.length} />

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 relative min-w-0">
          <BrainGraph
            nodes={memoNodes}
            links={memoLinks}
            selectedNodeId={selectedNodeId}
            connectedNodeIds={memoConnected}
            onNodeClick={handleNodeClick}
            onBackgroundClick={handleBgClick}
          />
        </div>

        {selectedNode && (
          <NodeDetail
            node={selectedNode}
            nodes={nodes}
            edges={edges}
            onClose={() => setSelectedNodeId(null)}
            onUpdate={updateNode}
            onDelete={deleteNode}
            onSelectNode={setSelectedNodeId}
          />
        )}
      </div>
    </div>
  )
}
