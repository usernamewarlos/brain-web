"use client"

import { useEffect, useRef, useCallback } from 'react'
import * as d3 from 'd3-force'
import { CATEGORY_COLORS } from '@/lib/colors'
import type { BrainNode, GraphLink, NodeCategory } from '@/lib/types'

function hexToRgb(hex: string): [number, number, number] {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]
}

function warmTint(r: number, g: number, b: number, strength = 0.55): [number, number, number] {
  return [
    Math.round(r + (220 - r) * strength),
    Math.round(g + (140 - g) * strength),
    Math.round(b + (60 - b) * strength),
  ]
}

interface SimNode extends BrainNode {
  x?: number; y?: number; vx?: number; vy?: number; fx?: number | null; fy?: number | null
}
interface SimLink {
  source: string | SimNode; target: string | SimNode
  strength: number; label?: string | null
}

interface BrainGraphProps {
  nodes: BrainNode[]
  links: GraphLink[]
  selectedNodeId: string | null
  connectedNodeIds: Set<string> | null
  onNodeClick: (nodeId: string) => void
  onBackgroundClick: () => void
}

export default function BrainGraph({
  nodes, links, selectedNodeId, connectedNodeIds,
  onNodeClick, onBackgroundClick
}: BrainGraphProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const simRef = useRef<d3.Simulation<SimNode, SimLink> | null>(null)
  const simNodesRef = useRef<SimNode[]>([])
  const simLinksRef = useRef<SimLink[]>([])
  const transformRef = useRef({ x: 0, y: 0, k: 1 })
  const dragRef = useRef<{ node: SimNode; startX: number; startY: number } | null>(null)
  const animRef = useRef(0)
  const hoveredRef = useRef<string | null>(null) // Internal — no parent re-render
  const particlesRef = useRef<{ x: number; y: number; progress: number; speed: number; srcIdx: number; tgtIdx: number; cr: number; cg: number; cb: number }[]>([])
  const startTimeRef = useRef(0)
  const selectedRef = useRef(selectedNodeId)
  const connectedRef = useRef(connectedNodeIds)
  const onClickRef = useRef(onNodeClick)
  const onBgClickRef = useRef(onBackgroundClick)
  selectedRef.current = selectedNodeId
  connectedRef.current = connectedNodeIds
  onClickRef.current = onNodeClick
  onBgClickRef.current = onBackgroundClick

  const getR = useCallback((n: SimNode) => {
    if (n.id === 'you') return 28
    if (n.is_hub) return 16
    return 5 + (n.weight || 1) * 2
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || nodes.length === 0) return

    const dpr = window.devicePixelRatio || 1
    const resize = () => {
      const p = canvas.parentElement!
      canvas.width = p.clientWidth * dpr; canvas.height = p.clientHeight * dpr
      canvas.style.width = p.clientWidth + 'px'; canvas.style.height = p.clientHeight + 'px'
    }
    resize()
    window.addEventListener('resize', resize)

    const w = canvas.width / dpr, h = canvas.height / dpr
    const simNodes: SimNode[] = nodes.map(n => ({
      ...n,
      x: n.x ?? w / 2 + (Math.random() - 0.5) * w * 0.5,
      y: n.y ?? h / 2 + (Math.random() - 0.5) * h * 0.5,
    }))
    simNodesRef.current = simNodes
    const nodeMap = new Map(simNodes.map(n => [n.id, n]))

    const simLinks: SimLink[] = links
      .filter(l => nodeMap.has(l.source as string) && nodeMap.has(l.target as string))
      .map(l => ({ source: l.source, target: l.target, strength: l.strength, label: l.label }))
    simLinksRef.current = simLinks

    const sim = d3.forceSimulation<SimNode>(simNodes)
      .force('link', d3.forceLink<SimNode, SimLink>(simLinks)
        .id(d => d.id)
        .distance(d => {
          const s = d.source as SimNode, t = d.target as SimNode
          if (s.id === 'you' || t.id === 'you') return 220
          if (s.is_hub || t.is_hub) return 90
          return 130
        })
        .strength(d => {
          const s = d.source as SimNode, t = d.target as SimNode
          return (s.is_hub || t.is_hub) ? 0.45 : 0.08
        })
      )
      .force('charge', d3.forceManyBody<SimNode>().strength(d => {
        if (d.id === 'you') return -400
        if (d.is_hub) return -200
        return -60
      }))
      .force('center', d3.forceCenter(w / 2, h / 2).strength(0.06))
      .force('collision', d3.forceCollide<SimNode>().radius(d => getR(d) + (d.is_hub ? 15 : 5)).strength(0.5))
      .velocityDecay(0.35)
      .alphaDecay(0.02)
      .alphaMin(0.005)
      .alpha(0.4)
    simRef.current = sim

    // Interaction
    const getMousePos = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect(), t = transformRef.current
      return { x: (e.clientX - rect.left - t.x) / t.k, y: (e.clientY - rect.top - t.y) / t.k }
    }
    const findNode = (mx: number, my: number): SimNode | null => {
      for (let i = simNodes.length - 1; i >= 0; i--) {
        const n = simNodes[i]
        if (n.x != null && n.y != null && Math.hypot(mx - n.x, my - n.y) < getR(n) + 4) return n
      }
      return null
    }

    const onMouseMove = (e: MouseEvent) => {
      if (dragRef.current) {
        const pos = getMousePos(e)
        dragRef.current.node.fx = pos.x; dragRef.current.node.fy = pos.y
        sim.alpha(0.05).restart()
        return
      }
      const pos = getMousePos(e)
      const node = findNode(pos.x, pos.y)
      canvas.style.cursor = node ? 'pointer' : 'default'
      hoveredRef.current = node?.id || null
    }

    let isPanning = false, panStart = { x: 0, y: 0 }
    const onMouseDown = (e: MouseEvent) => {
      const pos = getMousePos(e)
      const node = findNode(pos.x, pos.y)
      if (node) {
        dragRef.current = { node, startX: pos.x, startY: pos.y }
        node.fx = node.x; node.fy = node.y
        sim.alphaTarget(0.05).restart()
      } else {
        isPanning = true
        panStart = { x: e.clientX - transformRef.current.x, y: e.clientY - transformRef.current.y }
      }
    }
    const onMouseUp = (e: MouseEvent) => {
      if (dragRef.current) {
        const pos = getMousePos(e)
        if (Math.hypot(pos.x - dragRef.current.startX, pos.y - dragRef.current.startY) < 5) {
          onClickRef.current(dragRef.current.node.id)
        }
        dragRef.current.node.fx = null; dragRef.current.node.fy = null
        dragRef.current = null
        sim.alphaTarget(0).alpha(0.01)
      } else if (isPanning) {
        isPanning = false
      } else {
        onBgClickRef.current()
      }
    }
    const onMouseMoveGlobal = (e: MouseEvent) => {
      if (isPanning && !dragRef.current) {
        transformRef.current.x = e.clientX - panStart.x
        transformRef.current.y = e.clientY - panStart.y
      }
    }
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const t = transformRef.current
      const rect = canvas.getBoundingClientRect()
      const mx = e.clientX - rect.left, my = e.clientY - rect.top
      const factor = Math.pow(1.006, -e.deltaY)
      const newK = Math.max(0.15, Math.min(8, t.k * factor))
      t.x = mx - (mx - t.x) * (newK / t.k)
      t.y = my - (my - t.y) * (newK / t.k)
      t.k = newK
    }

    canvas.addEventListener('mousemove', onMouseMove)
    canvas.addEventListener('mousedown', onMouseDown)
    canvas.addEventListener('mouseup', onMouseUp)
    window.addEventListener('mousemove', onMouseMoveGlobal)
    canvas.addEventListener('wheel', onWheel, { passive: false })

    // Render
    const ctx = canvas.getContext('2d')!
    startTimeRef.current = performance.now()

    function render() {
      animRef.current = requestAnimationFrame(render)
      const time = (performance.now() - startTimeRef.current) / 1000
      const dpr = window.devicePixelRatio || 1
      const w = canvas!.width / dpr, h = canvas!.height / dpr
      const t = transformRef.current
      const sel = selectedRef.current
      const hov = hoveredRef.current
      const conn = connectedRef.current

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // === Background: dark navy with warm gradient ===
      const bgGrad = ctx.createLinearGradient(0, 0, w, h)
      bgGrad.addColorStop(0, '#0D0D18')
      bgGrad.addColorStop(0.5, '#0A0A14')
      bgGrad.addColorStop(1, '#0C0E18')
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, w, h)

      ctx.save()
      ctx.translate(t.x, t.y)
      ctx.scale(t.k, t.k)

      const sNodes = simNodesRef.current
      const sLinks = simLinksRef.current
      const nodeMap = new Map(sNodes.map(n => [n.id, n]))

      // === EDGES — category-colored neural connections ===
      for (const l of sLinks) {
        const s = l.source as SimNode, tgt = l.target as SimNode
        if (s.x == null || tgt.x == null) continue

        const c = CATEGORY_COLORS[s.category as NodeCategory] || '#888'
        const [er, eg, eb] = hexToRgb(c)
        const isActive = conn ? (conn.has(s.id) && conn.has(tgt.id)) : false

        if (isActive) {
          // Active: category glow + bright inner line
          ctx.strokeStyle = `rgba(${er},${eg},${eb},0.12)`
          ctx.lineWidth = 5
          ctx.beginPath(); ctx.moveTo(s.x!, s.y!); ctx.lineTo(tgt.x!, tgt.y!); ctx.stroke()

          ctx.strokeStyle = `rgba(${er},${eg},${eb},0.4)`
          ctx.lineWidth = 1.5
          ctx.beginPath(); ctx.moveTo(s.x!, s.y!); ctx.lineTo(tgt.x!, tgt.y!); ctx.stroke()
        } else if (conn) {
          // Dimmed
          ctx.strokeStyle = 'rgba(255,255,255,0.015)'
          ctx.lineWidth = 0.3
          ctx.beginPath(); ctx.moveTo(s.x!, s.y!); ctx.lineTo(tgt.x!, tgt.y!); ctx.stroke()
        } else {
          // Default: category-colored
          ctx.strokeStyle = `rgba(${er},${eg},${eb},0.12)`
          ctx.lineWidth = 0.8
          ctx.beginPath(); ctx.moveTo(s.x!, s.y!); ctx.lineTo(tgt.x!, tgt.y!); ctx.stroke()
        }
      }

      // === EDGE PARTICLES — lights traveling along connections ===
      const particles = particlesRef.current

      // Spawn particles — more frequent for alive feel
      if (sLinks.length > 0 && Math.random() < 0.06) {
        const link = sLinks[Math.floor(Math.random() * sLinks.length)]
        const s = link.source as SimNode
        const c = CATEGORY_COLORS[s.category as NodeCategory] || '#888'
        const [pcr, pcg, pcb] = hexToRgb(c)
        const flip = Math.random() > 0.5
        particles.push({
          x: 0, y: 0,
          progress: 0,
          speed: 0.003 + Math.random() * 0.004,
          srcIdx: sNodes.indexOf(flip ? link.target as SimNode : link.source as SimNode),
          tgtIdx: sNodes.indexOf(flip ? link.source as SimNode : link.target as SimNode),
          cr: pcr, cg: pcg, cb: pcb,
        })
      }

      // Render + update particles
      const alive: typeof particles = []
      for (const p of particles) {
        p.progress += p.speed
        if (p.progress >= 1) continue
        alive.push(p)
        const src = sNodes[p.srcIdx], tgt = sNodes[p.tgtIdx]
        if (!src || !tgt || src.x == null || tgt.x == null) continue
        const px = src.x + (tgt.x - src.x) * p.progress
        const py = src.y + (tgt.y - src.y) * p.progress
        const pa = Math.sin(p.progress * Math.PI)

        // Particle bloom glow
        const pGlow = ctx.createRadialGradient(px, py, 0, px, py, 10)
        pGlow.addColorStop(0, `rgba(${p.cr},${p.cg},${p.cb},${pa * 0.35})`)
        pGlow.addColorStop(0.4, `rgba(${p.cr},${p.cg},${p.cb},${pa * 0.1})`)
        pGlow.addColorStop(1, `rgba(${p.cr},${p.cg},${p.cb},0)`)
        ctx.globalAlpha = 1
        ctx.fillStyle = pGlow
        ctx.beginPath()
        ctx.arc(px, py, 10, 0, Math.PI * 2)
        ctx.fill()

        // Particle body — warm
        ctx.globalAlpha = pa * 0.8
        ctx.fillStyle = `rgba(${Math.min(255, p.cr + 40)},${Math.min(255, p.cg + 30)},${Math.min(255, p.cb + 20)},0.9)`
        ctx.beginPath()
        ctx.arc(px, py, 2.5, 0, Math.PI * 2)
        ctx.fill()

        // White-hot center
        ctx.globalAlpha = pa
        ctx.fillStyle = 'rgba(255,255,245,1)'
        ctx.beginPath()
        ctx.arc(px, py, 1.2, 0, Math.PI * 2)
        ctx.fill()
      }
      particlesRef.current = alive
      ctx.globalAlpha = 1

      // === NODES ===
      const sorted = [...sNodes].sort((a, b) => {
        if (a.id === 'you') return 1; if (b.id === 'you') return -1
        if (a.is_hub && !b.is_hub) return 1; if (!a.is_hub && b.is_hub) return -1
        return 0
      })

      for (const n of sorted) {
        if (n.x == null || n.y == null) continue
        const x = n.x, y = n.y
        const color = CATEGORY_COLORS[n.category as NodeCategory] || '#888'
        const [cr, cg, cb] = hexToRgb(color)
        const baseR = getR(n)
        const isHub = !!n.is_hub
        const isHovered = hov === n.id
        const isSelected = sel === n.id
        const dimmed = conn ? !conn.has(n.id) : false

        // Subtle breathing on hubs
        const R = n.is_hub
          ? baseR * (1 + Math.sin(time * 0.6 + x * 0.01) * 0.02)
          : baseR

        ctx.globalAlpha = dimmed ? 0.08 : 1

        const hi = [Math.min(255, cr + 80), Math.min(255, cg + 80), Math.min(255, cb + 80)]
        const lo = [Math.round(cr * 0.3), Math.round(cg * 0.3), Math.round(cb * 0.3)]

        // === LAYER 1: SOFT BLOOM (additive blending) ===
        if (!dimmed) {
          const prevComp = ctx.globalCompositeOperation
          ctx.globalCompositeOperation = 'lighter'

          const bloomR = R * (isHub ? 5 : 4)
          const bloomA = isSelected ? 0.18 : isHovered ? 0.14 : (isHub ? 0.10 : 0.06)
          const bloom = ctx.createRadialGradient(x, y, R * 0.3, x, y, bloomR)
          bloom.addColorStop(0, `rgba(${cr},${cg},${cb},${bloomA})`)
          bloom.addColorStop(0.4, `rgba(${cr},${cg},${cb},${bloomA * 0.2})`)
          bloom.addColorStop(1, `rgba(${cr},${cg},${cb},0)`)
          ctx.fillStyle = bloom
          ctx.beginPath()
          ctx.arc(x, y, bloomR, 0, Math.PI * 2)
          ctx.fill()

          // === LAYER 2: CHROMATIC ABERRATION (RGB fringe) ===
          // Stronger on smaller nodes, subtler on large
          const aberrationT = Math.max(0.3, Math.min(1.0, 1.0 - (R - 7) / 30))
          const caOffset = R * 0.35 * aberrationT
          const caSpread = R * 0.15 * aberrationT
          const caAlpha = (isSelected ? 0.35 : isHovered ? 0.28 : 0.2) * aberrationT

          // Red/warm channel — offset upper-left
          ctx.fillStyle = `rgba(255,100,50,${caAlpha})`
          ctx.beginPath()
          ctx.arc(x - caOffset, y - caOffset * 0.7, R + caSpread, 0, Math.PI * 2)
          ctx.fill()

          // Green channel — center
          ctx.fillStyle = `rgba(120,255,80,${caAlpha * 0.7})`
          ctx.beginPath()
          ctx.arc(x, y, R + caSpread * 0.5, 0, Math.PI * 2)
          ctx.fill()

          // Cyan/blue channel — offset lower-right
          ctx.fillStyle = `rgba(80,180,255,${caAlpha * 0.9})`
          ctx.beginPath()
          ctx.arc(x + caOffset, y + caOffset * 0.7, R + caSpread, 0, Math.PI * 2)
          ctx.fill()

          ctx.globalCompositeOperation = prevComp
        }

        // === LAYER 3: SPHERE BODY (offset radial gradient for 3D) ===
        const bodyAlpha = dimmed ? 0.12 : 1.0
        const body = ctx.createRadialGradient(
          x - R * 0.35, y - R * 0.35, 0,
          x + R * 0.1, y + R * 0.1, R * 1.05
        )
        body.addColorStop(0, `rgba(${hi[0]},${hi[1]},${hi[2]},${bodyAlpha})`)
        body.addColorStop(0.15, `rgba(${cr},${cg},${cb},${bodyAlpha})`)
        body.addColorStop(0.5, `rgba(${Math.round(cr * 0.7)},${Math.round(cg * 0.7)},${Math.round(cb * 0.7)},${bodyAlpha})`)
        body.addColorStop(0.8, `rgba(${lo[0]},${lo[1]},${lo[2]},${bodyAlpha})`)
        body.addColorStop(1, `rgba(${Math.round(lo[0] * 0.5)},${Math.round(lo[1] * 0.5)},${Math.round(lo[2] * 0.5)},${bodyAlpha * 0.8})`)
        ctx.globalAlpha = dimmed ? 0.08 : 1
        ctx.fillStyle = body
        ctx.beginPath()
        ctx.arc(x, y, R, 0, Math.PI * 2)
        ctx.fill()

        // === LAYER 4: SPECULAR HIGHLIGHT (glossy spot upper-left) ===
        if (!dimmed) {
          const specR = R * 0.3
          const specX = x - R * 0.3
          const specY = y - R * 0.3
          const spec = ctx.createRadialGradient(specX, specY, 0, specX, specY, specR)
          spec.addColorStop(0, 'rgba(255,255,245,0.7)')
          spec.addColorStop(0.5, 'rgba(255,240,220,0.2)')
          spec.addColorStop(1, 'rgba(255,230,200,0)')
          ctx.fillStyle = spec
          ctx.beginPath()
          ctx.arc(specX, specY, specR, 0, Math.PI * 2)
          ctx.fill()
        }

        // Label
        const showLabel = !!n.is_hub || isSelected || isHovered || n.id === 'you'
        if (showLabel && !dimmed) {
          const fs = (n.is_hub || n.id === 'you') ? 11 : 10
          ctx.font = `500 ${fs}px 'Space Grotesk', -apple-system, sans-serif`
          ctx.textAlign = 'center'
          const labelText = n.label
          const tw = ctx.measureText(labelText).width
          const ly = y + R + 13

          // Pill bg
          ctx.globalAlpha = 0.8
          ctx.fillStyle = 'rgba(14,14,17,0.9)'
          ctx.beginPath()
          ctx.roundRect(x - tw / 2 - 6, ly - fs / 2 - 3, tw + 12, fs + 6, 5)
          ctx.fill()

          // Text
          ctx.globalAlpha = 0.7
          ctx.fillStyle = '#fff'
          ctx.fillText(labelText, x, ly + 1)
        }

        ctx.globalAlpha = 1
      }

      ctx.restore()
    }

    animRef.current = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(animRef.current)
      sim.stop()
      canvas.removeEventListener('mousemove', onMouseMove)
      canvas.removeEventListener('mousedown', onMouseDown)
      canvas.removeEventListener('mouseup', onMouseUp)
      window.removeEventListener('mousemove', onMouseMoveGlobal)
      canvas.removeEventListener('wheel', onWheel)
      window.removeEventListener('resize', resize)
    }
  }, [nodes, links, getR])

  return (
    <div className="w-full h-full relative">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  )
}
