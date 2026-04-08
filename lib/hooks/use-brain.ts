"use client"

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase-browser'
import type { BrainNode, BrainEdge, MoodEntry, GraphLink } from '@/lib/types'

export function useBrain() {
  const [nodes, setNodes] = useState<BrainNode[]>([])
  const [edges, setEdges] = useState<BrainEdge[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)

  const supabase = createClient()

  const loadData = useCallback(async () => {
    const [nodesRes, edgesRes] = await Promise.all([
      supabase.from('nodes').select('*').order('created_at'),
      supabase.from('edges').select('*'),
    ])

    if (nodesRes.data) {
      // Parse tags if they're strings
      const parsed = nodesRes.data.map(n => ({
        ...n,
        tags: typeof n.tags === 'string' ? JSON.parse(n.tags) : (n.tags || []),
      }))
      setNodes(parsed)
    }
    if (edgesRes.data) setEdges(edgesRes.data)
    setLoading(false)
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Derived data
  const hubCount = nodes.filter(n => n.is_hub).length
  const leafCount = nodes.length - hubCount
  const selectedNode = nodes.find(n => n.id === selectedNodeId) || null

  const graphLinks: GraphLink[] = edges.map(e => ({
    source: e.source_id,
    target: e.target_id,
    strength: e.strength,
    label: e.label,
    edge_type: e.edge_type,
  }))

  // Connected nodes for selected
  const connectedNodeIds = selectedNodeId
    ? new Set(edges.filter(e => e.source_id === selectedNodeId || e.target_id === selectedNodeId)
        .flatMap(e => [e.source_id, e.target_id]))
    : null

  // Actions
  const updateNode = async (id: string, updates: Partial<BrainNode>) => {
    await supabase.from('nodes').update({ ...updates, updated_at: new Date().toISOString() }).match({ id, user_id: nodes[0]?.user_id })
    setNodes(prev => prev.map(n => n.id === id ? { ...n, ...updates } : n))
  }

  const deleteNode = async (id: string) => {
    const userId = nodes[0]?.user_id
    await supabase.from('edges').delete().or(`source_id.eq.${id},target_id.eq.${id}`).eq('user_id', userId)
    await supabase.from('nodes').delete().match({ id, user_id: userId })
    setNodes(prev => prev.filter(n => n.id !== id))
    setEdges(prev => prev.filter(e => e.source_id !== id && e.target_id !== id))
    if (selectedNodeId === id) setSelectedNodeId(null)
  }

  const logMood = async (mood: number, note?: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    await supabase.from('mood_log').insert({ user_id: user.id, mood, note })
  }

  const getTodayMood = async (): Promise<MoodEntry | null> => {
    const today = new Date().toISOString().split('T')[0]
    const { data } = await supabase
      .from('mood_log')
      .select('*')
      .gte('created_at', today)
      .order('created_at', { ascending: false })
      .limit(1)
    return data?.[0] || null
  }

  return {
    nodes, edges, loading,
    selectedNodeId, setSelectedNodeId,
    selectedNode, connectedNodeIds,
    hubCount, leafCount, graphLinks,
    updateNode, deleteNode, logMood, getTodayMood,
    reload: loadData,
  }
}
