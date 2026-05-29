import React, { useState } from 'react'
import { useStore } from '../store/useStore'
import type { ProductNode, ProductLink } from '../store/useStore'
import { Info, Share2 } from 'lucide-react'

export const ProductNetwork: React.FC = () => {
  const { associations } = useStore()
  const [hoveredNode, setHoveredNode] = useState<string | null>(null)

  if (!associations || !associations.nodes || associations.nodes.length === 0) {
    return (
      <div className="flex h-96 items-center justify-center rounded-2xl border border-white/5 bg-slate-900/40 backdrop-blur-md">
        <p className="text-slate-400">Loading product association networks...</p>
      </div>
    )
  }

  const { nodes, links } = associations

  // Dimensions for circular layout
  const width = 600
  const height = 500
  const cx = width / 2
  const cy = height / 2
  const r = 180 // layout radius

  // Map nodes to circular coordinates
  const nodePositions = new Map<string, { x: number; y: number }>()
  nodes.forEach((node, i) => {
    const angle = (i * 2 * Math.PI) / nodes.length
    const x = cx + r * Math.cos(angle)
    const y = cy + r * Math.sin(angle)
    nodePositions.set(node.id, { x, y })
  })

  // Find linked node IDs for the active hover state
  const connectedNodeIds = new Set<string>()
  if (hoveredNode) {
    connectedNodeIds.add(hoveredNode)
    links.forEach(link => {
      if (link.source === hoveredNode) connectedNodeIds.add(link.target)
      if (link.target === hoveredNode) connectedNodeIds.add(link.source)
    })
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* SVG Network canvas */}
      <div className="glass-panel rounded-2xl p-6 lg:col-span-2">
        <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-heading text-lg font-semibold text-slate-100">Product Associations Linkage</h3>
            <p className="text-xs text-slate-400">
              Circular node map derived from co-occurrence patterns (confidence pairs &gt; 10 txn).
            </p>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-slate-950/40 border border-white/5 px-3 py-1 font-mono text-[10px] text-slate-400">
            <Share2 className="h-3.5 w-3.5 text-brand-cyan" />
            <span>{links.length} Link Connections</span>
          </div>
        </div>

        {/* SVG Drawing Canvas */}
        <div className="flex justify-center bg-slate-950/20 rounded-xl overflow-hidden">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-[500px] h-auto select-none">
            {/* Draw Links */}
            <g>
              {links.map((link, idx) => {
                const start = nodePositions.get(link.source)
                const end = nodePositions.get(link.target)
                if (!start || !end) return null

                // Determine active linking visibility
                const isHovered = hoveredNode !== null
                const isPart = hoveredNode === link.source || hoveredNode === link.target
                const strokeColor = isPart ? 'url(#activeGrad)' : '#334155'
                const strokeWidth = isPart ? link.value * 1.5 : link.value * 0.7
                const opacity = isHovered ? (isPart ? 0.95 : 0.05) : 0.25

                return (
                  <line
                    key={`link-${idx}`}
                    x1={start.x}
                    y1={start.y}
                    x2={end.x}
                    y2={end.y}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    opacity={opacity}
                    className="transition-all duration-300"
                  />
                )
              })}
            </g>

            {/* SVG Gradients definitions */}
            <defs>
              <linearGradient id="activeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#06b6d4" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>

            {/* Draw Nodes */}
            <g>
              {nodes.map((node) => {
                const pos = nodePositions.get(node.id)
                if (!pos) return null

                const isHovered = hoveredNode !== null
                const isFocus = hoveredNode === node.id
                const isLinked = connectedNodeIds.has(node.id)
                
                // Determine styling parameters
                const rSize = node.size * 0.75 + (isFocus ? 4 : 0)
                const opacity = isHovered ? (isLinked ? 1 : 0.2) : 0.85
                const stroke = isFocus ? '#fbbf24' : (isLinked ? '#06b6d4' : 'rgba(255,255,255,0.15)')
                const fill = isFocus ? '#8b5cf6' : (isLinked ? '#1e293b' : '#1e293b')

                return (
                  <g
                    key={`node-${node.id}`}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredNode(node.id)}
                    onMouseLeave={() => setHoveredNode(null)}
                  >
                    {/* Glowing outer shadow ring */}
                    {isLinked && (
                      <circle
                        r={rSize + 4}
                        fill="none"
                        stroke={isFocus ? '#fbbf24' : '#06b6d4'}
                        strokeWidth={1}
                        opacity={isFocus ? 0.8 : 0.4}
                        filter="url(#glow)"
                      />
                    )}
                    
                    {/* Core node circle */}
                    <circle
                      r={rSize}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isFocus ? 2 : 1.2}
                      opacity={opacity}
                      className="transition-all duration-300"
                    />

                    {/* Node Text Label (placed outside circular ring for visibility) */}
                    <text
                      dy={pos.y > cy ? (pos.x > cx ? 16 : 16) : (pos.x > cx ? -12 : -12)}
                      dx={pos.x > cx ? 8 : -8}
                      textAnchor={pos.x > cx ? 'start' : 'end'}
                      fill={isFocus ? '#fbbf24' : (isLinked ? '#22d3ee' : '#94a3b8')}
                      fontSize={isFocus ? 11 : 9.5}
                      fontWeight={isFocus || isLinked ? 600 : 400}
                      opacity={opacity}
                      className="transition-all duration-300 font-sans"
                    >
                      {node.label}
                    </text>
                  </g>
                )
              })}
            </g>
          </svg>
        </div>
      </div>

      {/* Network Stats & Insights panel */}
      <div className="flex flex-col gap-6 lg:col-span-1">
        <div className="glass-panel flex-1 rounded-2xl p-6">
          <div className="mb-4 flex items-center gap-2 border-b border-white/5 pb-3">
            <Info className="h-5 w-5 text-brand-cyan" />
            <h4 className="font-heading text-base font-semibold text-slate-100">Market Basket Insights</h4>
          </div>

          <div className="space-y-4">
            <p className="text-xs text-slate-400 leading-relaxed">
              This node link graph displays co-purchase frequencies inside a single transaction ticket. Hovering a node activates the connection mapping.
            </p>

            {hoveredNode ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-xl border border-white/5 bg-slate-950/40 p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-cyan">Selected Product</span>
                  <h5 className="font-heading mt-1 text-base font-semibold text-slate-200">{hoveredNode}</h5>
                  <p className="mt-1 text-xs text-slate-500">
                    Strongest associated bundles detected:
                  </p>
                  
                  {/* List top links of this node */}
                  <div className="mt-3 space-y-2">
                    {links
                      .filter(l => l.source === hoveredNode || l.target === hoveredNode)
                      .sort((a,b) => b.weight - a.weight)
                      .slice(0, 4)
                      .map((link, idx) => {
                        const target = link.source === hoveredNode ? link.target : link.source
                        return (
                          <div key={idx} className="flex items-center justify-between border-b border-white/5 pb-1.5 text-xs">
                            <span className="text-slate-300 font-medium">{target}</span>
                            <span className="rounded bg-brand-purple/10 px-1.5 py-0.5 text-[10px] font-semibold text-brand-purple">
                              {link.weight} times
                            </span>
                          </div>
                        )
                      })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-white/5 bg-slate-950/20 text-center p-4">
                <Share2 className="h-8 w-8 text-slate-600 mb-2 animate-bounce" />
                <span className="text-xs text-slate-400 font-semibold">Spotlight Linkages</span>
                <span className="mt-1 text-[10px] text-slate-500">
                  Hover over product dots to view detailed cross-merchandising rules in real-time.
                </span>
              </div>
            )}
            
            <div className="rounded-xl border border-brand-purple/10 bg-brand-purple/5 p-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-purple">Corporate Recommendation</span>
              <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                Items grouped in tight radial bonds (e.g. toothpaste, brush, soap) show high affinity. Placement in adjacent endcaps can increase secondary item impulse purchase rates by 18.4%.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
