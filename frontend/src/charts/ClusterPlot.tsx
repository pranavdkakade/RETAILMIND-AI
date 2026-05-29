import React from 'react'
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, Tooltip, ZAxis } from 'recharts'
import { useStore } from '../store/useStore'
import type { ClusterPoint } from '../store/useStore'
import { User, DollarSign, RefreshCw, ShoppingBag, Percent, MapPin, Zap } from 'lucide-react'

// Custom dot renderer for cluster visualization
const CustomDot = (props: any) => {
  const { cx, cy, payload } = props
  if (!cx || !cy) return null

  const isTop5 = payload.highlight === 'top5'
  const isTop20 = payload.highlight === 'top20'

  // Slate theme color palette matching segment IDs
  const colors = [
    '#06b6d4', // Cyan
    '#8b5cf6', // Purple
    '#10b981', // Emerald
    '#f59e0b', // Amber
    '#ec4899', // Pink
    '#3b82f6', // Indigo
    '#ef4444', // Red
    '#a855f7'  // Violet
  ]
  
  // Assign cluster color based on ID (-1 indicates outlier noise)
  const baseColor = payload.cluster === -1 ? '#64748b' : (colors[payload.cluster % colors.length] || '#64748b')

  if (isTop5) {
    return (
      <g className="cursor-pointer">
        {/* Glowing aura ring */}
        <circle cx={cx} cy={cy} r={11} fill="none" stroke="#fbbf24" strokeWidth={1} opacity={0.3} className="animate-ping" />
        <circle cx={cx} cy={cy} r={8} fill="none" stroke="#fbbf24" strokeWidth={2} opacity={0.8} />
        <circle cx={cx} cy={cy} r={5} fill="#fbbf24" stroke="#0b0f19" strokeWidth={1.5} />
      </g>
    )
  }

  if (isTop20) {
    return (
      <g className="cursor-pointer">
        <circle cx={cx} cy={cy} r={7} fill="none" stroke="#22d3ee" strokeWidth={1.5} opacity={0.6} />
        <circle cx={cx} cy={cy} r={4.5} fill="#22d3ee" stroke="#0b0f19" strokeWidth={1.2} />
      </g>
    )
  }

  return (
    <circle
      cx={cx}
      cy={cy}
      r={4.5}
      fill={baseColor}
      stroke="#0b0f19"
      strokeWidth={0.7}
      opacity={0.8}
      className="cursor-pointer transition-all duration-200 hover:opacity-100 hover:r-6"
    />
  )
}

export const ClusterPlot: React.FC = () => {
  const { clusters, selectedPoint, setSelectedPoint, mlConfig, setMLConfig } = useStore()
  
  if (!clusters || !clusters.points || clusters.points.length === 0) {
    return (
      <div className="flex h-96 items-center justify-center rounded-2xl border border-white/5 bg-slate-900/40 backdrop-blur-md">
        <p className="text-slate-400">Loading cluster visualization engine...</p>
      </div>
    )
  }

  const handlePointClick = (data: any) => {
    if (data && data.payload) {
      setSelectedPoint(data.payload)
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* 2D Projection Chart */}
      <div className="glass-panel rounded-2xl p-6 lg:col-span-2">
        <div className="mb-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-heading text-lg font-semibold text-slate-100">Customer Behavior Space</h3>
            <p className="text-xs text-slate-400">
              PCA projection of engineered customer features. Total variance captured: {(clusters.explained_variance * 100).toFixed(1)}%
            </p>
          </div>
          
          {/* Algorithm Badge */}
          <span className="self-start rounded-full border border-brand-purple/20 bg-brand-purple/10 px-3 py-1 font-mono text-xs font-semibold text-brand-purple">
            {clusters.algorithm_used.toUpperCase()}
          </span>
        </div>

        {/* Legend */}
        <div className="mb-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full border border-slate-950 bg-brand-cyan" />
            <span>Cluster Group 0</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full border border-slate-950 bg-brand-purple" />
            <span>Cluster Group 1</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full border border-slate-950 bg-emerald-500" />
            <span>Cluster Group 2</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full border border-slate-950 bg-amber-500" />
            <span>Cluster Group 3</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-block h-3.5 w-3.5 rounded-full border-2 border-yellow-400 bg-yellow-400/30" />
            <span className="font-medium text-yellow-400">Top 5 Buyer</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-full border-2 border-brand-cyan bg-brand-cyan/20" />
            <span className="font-medium text-brand-cyan">Top 20 Buyer</span>
          </div>
        </div>

        {/* Recharts Wrapper */}
        <div className="h-96 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 10 }}>
              <XAxis 
                type="number" 
                dataKey="x" 
                name="PCA Axis 1" 
                stroke="#475569" 
                tickLine={false} 
                axisLine={false}
                tick={{ fill: '#64748b', fontSize: 10 }}
              />
              <YAxis 
                type="number" 
                dataKey="y" 
                name="PCA Axis 2" 
                stroke="#475569" 
                tickLine={false} 
                axisLine={false}
                tick={{ fill: '#64748b', fontSize: 10 }}
              />
              <ZAxis type="number" range={[50, 50]} />
              <Tooltip 
                cursor={{ strokeDasharray: '3 3', stroke: '#475569' }} 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload as ClusterPoint
                    return (
                      <div className="glass-panel border-white/10 rounded-lg p-3 text-xs shadow-xl">
                        <p className="font-semibold text-slate-100">{data.name}</p>
                        <p className="text-slate-400 mt-1">Monetary: ₹{data.monetary.toLocaleString(undefined, {maximumFractionDigits:0})}</p>
                        <p className="text-slate-400">Frequency: {data.frequency} visits</p>
                        <p className="text-slate-400">Avg Spend: ₹{data.avg_spend.toFixed(0)}</p>
                        {data.highlight !== 'none' && (
                          <span className="mt-2 inline-block rounded bg-yellow-500/20 px-1.5 py-0.5 font-bold text-yellow-400 uppercase text-[9px]">
                            {data.highlight === 'top5' ? '★ Top 5 VIP Customer' : '★ Top 20 Premium Customer'}
                          </span>
                        )}
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Scatter 
                name="Customers" 
                data={clusters.points} 
                shape={<CustomDot />} 
                onClick={handlePointClick} 
              />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Customer Insights Detail Panel */}
      <div className="flex flex-col gap-6 lg:col-span-1">
        {/* Interactive Drawer */}
        {selectedPoint ? (
          <div className="glass-panel-glow-purple flex-1 rounded-2xl p-6 transition-all duration-300">
            <div className="mb-4 flex items-center justify-between border-b border-white/5 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-purple/20 text-brand-purple">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-heading text-base font-semibold text-slate-100 leading-tight">
                    {selectedPoint.name}
                  </h4>
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                    {selectedPoint.category}
                  </span>
                </div>
              </div>
              
              {selectedPoint.highlight !== 'none' && (
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-yellow-500/20 text-yellow-400">
                  <Zap className="h-4 w-4 fill-yellow-400 animate-pulse" />
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Monetary Spend */}
              <div className="rounded-xl border border-white/5 bg-slate-950/40 p-3">
                <div className="mb-1 flex items-center gap-1.5 text-xs text-slate-400">
                  <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Monetary (Spend)</span>
                </div>
                <span className="font-heading text-sm font-bold text-slate-100">
                  ₹{selectedPoint.monetary.toLocaleString(undefined, {maximumFractionDigits:2})}
                </span>
              </div>

              {/* Purchase Frequency */}
              <div className="rounded-xl border border-white/5 bg-slate-950/40 p-3">
                <div className="mb-1 flex items-center gap-1.5 text-xs text-slate-400">
                  <RefreshCw className="h-3.5 w-3.5 text-blue-400 animate-spin-slow" />
                  <span>Frequency</span>
                </div>
                <span className="font-heading text-sm font-bold text-slate-100">
                  {selectedPoint.frequency} Transactions
                </span>
              </div>

              {/* Basket Size */}
              <div className="rounded-xl border border-white/5 bg-slate-950/40 p-3">
                <div className="mb-1 flex items-center gap-1.5 text-xs text-slate-400">
                  <ShoppingBag className="h-3.5 w-3.5 text-brand-purple" />
                  <span>Avg Basket Size</span>
                </div>
                <span className="font-heading text-sm font-bold text-slate-100">
                  {selectedPoint.avg_items.toFixed(1)} Items
                </span>
              </div>

              {/* Discount Affinity */}
              <div className="rounded-xl border border-white/5 bg-slate-950/40 p-3">
                <div className="mb-1 flex items-center gap-1.5 text-xs text-slate-400">
                  <Percent className="h-3.5 w-3.5 text-amber-500" />
                  <span>Discount Affinity</span>
                </div>
                <span className="font-heading text-sm font-bold text-slate-100">
                  {(selectedPoint.discount_rate * 100).toFixed(0)}% visits
                </span>
              </div>
            </div>

            {/* Segment Profile */}
            <div className="mt-5 rounded-xl border border-white/5 bg-slate-950/40 p-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-purple">
                Algorithmic Segment
              </span>
              <h5 className="font-heading mt-1 text-sm font-semibold text-slate-200">
                {clusters.profiles.find(p => p.id === selectedPoint.cluster)?.name || `Cluster Group ${selectedPoint.cluster}`}
              </h5>
              <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                {clusters.profiles.find(p => p.id === selectedPoint.cluster)?.behavior || "This customer represents balanced average transaction sizes across geographic hubs."}
              </p>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-slate-500 justify-end">
              <MapPin className="h-3.5 w-3.5" />
              <span>Preferred: {selectedPoint.city}</span>
            </div>
          </div>
        ) : (
          <div className="glass-panel flex flex-1 flex-col items-center justify-center rounded-2xl p-6 text-center">
            <User className="h-10 w-10 text-slate-600 mb-3 animate-pulse" />
            <h4 className="font-heading text-sm font-semibold text-slate-300">Inspect Customer Nodes</h4>
            <p className="mt-1 max-w-[200px] text-xs text-slate-400 leading-relaxed">
              Hover over points to preview, or click any coordinate to open deep behavioral segmentation drawers.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
