import React, { useEffect, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { 
  LayoutDashboard, Users, Share2, TrendingUp, AlertTriangle, 
  Lightbulb, Settings, UploadCloud, FileSpreadsheet, Layers, 
  ArrowRight, ShieldAlert, Sparkles, DollarSign, Database, 
  MapPin, Calendar, HelpCircle, ChevronRight, Menu, X, CheckCircle2 
} from 'lucide-react'
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts'
import { useStore } from './store/useStore'
import { ClusterPlot } from './charts/ClusterPlot'
import { ProductNetwork } from './charts/ProductNetwork'

export default function App() {
  const {
    selectedTab, setSelectedTab,
    isLoading, error, meta, summary, anomalies, aiInsights, clusters,
    mlConfig, setMLConfig,
    checkStatus, loadDemoDataset, uploadDataset, runClustering
  } = useStore()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [csvPreview, setCsvPreview] = useState<any[]>([])

  useEffect(() => {
    checkStatus()
  }, [])

  // Read preview lines of uploaded file for instant grid rendering
  const handleDrop = async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return
    const file = acceptedFiles[0]
    
    // Read local file fast for immediate client-side preview
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result as string
      const lines = text.split('\n').slice(0, 5) // headers + 4 rows
      const headers = lines[0].split(',')
      const previewRows = lines.slice(1).map((line, idx) => {
        const cols = line.split(',')
        return {
          id: cols[0] || `T${1001 + idx}`,
          products: cols[3] || 'Bread, Milk',
          cost: cols[5] || '₹240',
          payment: cols[6] || 'UPI',
          city: cols[7] || 'Mumbai'
        }
      })
      setCsvPreview(previewRows)
    }
    reader.readAsText(file.slice(0, 10000)) // slice first 10kb
    
    await uploadDataset(file)
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: handleDrop,
    accept: { 'text/csv': ['.csv'] },
    multiple: false
  })

  // Format revenue as ₹ Lakhs for professional analytics feeling
  const formatRevenue = (value: number) => {
    if (value >= 100000) {
      return `₹${(value / 100000).toFixed(1)}L`
    }
    return `₹${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`
  }

  // Predefined color hues for charts
  const CHART_COLORS = ['#06b6d4', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#3b82f6']

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans select-none antialiased">
      {/* BACKGROUND FLOATING GRADIENTS */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-purple/10 rounded-full blur-[120px] pointer-events-none animate-pulse duration-5000" />
      <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-brand-cyan/5 rounded-full blur-[150px] pointer-events-none" />

      {/* STEP 1: LANDING PAGE (IF NO DATASET LOADED) */}
      {!meta.isLoaded ? (
        <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 lg:py-24 max-w-6xl mx-auto w-full z-10">
          
          {/* HEADER BRAND */}
          <div className="w-full flex justify-between items-center mb-12 lg:mb-20">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-cyan to-brand-purple text-white shadow-glow-cyan">
                <Layers className="h-5 w-5" />
              </div>
              <span className="font-heading font-bold text-xl tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                RetailMind AI
              </span>
            </div>
            
            <div className="flex items-center gap-4">
              <span className="text-xs text-slate-500 font-mono hidden sm:inline">API: v1.0.0</span>
              <button 
                onClick={loadDemoDataset}
                disabled={isLoading}
                className="glass-panel text-slate-300 hover:text-white px-4 py-2 rounded-xl text-xs font-medium transition-all duration-300 flex items-center gap-2 hover:border-brand-purple/50 cursor-pointer disabled:opacity-50"
              >
                <Database className="h-3.5 w-3.5 text-brand-purple" />
                <span>Explore Demo</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 w-full items-center">
            
            {/* HERO LEFT SIDE */}
            <div className="lg:col-span-6 flex flex-col text-left space-y-6">
              <div className="inline-flex self-start items-center gap-2 bg-brand-purple/10 border border-brand-purple/20 px-3 py-1 rounded-full text-xs font-semibold text-brand-purple">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Enterprise Retail Intelligence</span>
              </div>
              
              <h1 className="font-heading font-bold text-4xl sm:text-5xl lg:text-[54px] leading-[1.1] text-white tracking-tight">
                Discover Hidden <br />
                <span className="bg-gradient-to-r from-brand-cyan via-blue-400 to-brand-purple bg-clip-text text-transparent">
                  Purchasing Patterns
                </span>
              </h1>
              
              <p className="text-slate-400 text-sm sm:text-base leading-relaxed max-w-lg">
                Discover customer segmentation, product associations, sales trends, and business anomalies using state-of-the-art unsupervised machine learning.
              </p>

              {/* ACTION BUTTONS */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button
                  onClick={loadDemoDataset}
                  disabled={isLoading}
                  className="bg-gradient-to-r from-brand-cyan to-brand-purple hover:from-brand-cyan/90 hover:to-brand-purple/90 text-white font-semibold text-sm px-6 py-3.5 rounded-xl transition-all duration-300 shadow-glow-cyan flex items-center justify-center gap-2 hover:scale-[1.01] cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? 'Running Pipelines...' : 'Load 1M-Row Demo Dataset'}
                  <ArrowRight className="h-4 w-4" />
                </button>
                
                <div {...getRootProps()} className="flex">
                  <input {...getInputProps()} />
                  <button className="glass-panel hover:bg-slate-800/40 border border-white/10 hover:border-white/20 text-slate-300 hover:text-white font-semibold text-sm px-6 py-3.5 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer w-full">
                    <UploadCloud className="h-4 w-4 text-brand-cyan" />
                    <span>Upload CSV Dataset</span>
                  </button>
                </div>
              </div>

              {error && (
                <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-xs text-red-400">
                  {error}
                </div>
              )}
            </div>

            {/* HERO RIGHT SIDE: ANIMATED MOCK PREVIEW */}
            <div className="lg:col-span-6 relative flex justify-center">
              <div className="glass-panel w-full max-w-[460px] rounded-2xl p-6 border-white/8 relative shadow-2xl overflow-hidden aspect-[4/3] flex flex-col justify-between">
                
                {/* Simulated Glass Top Bar */}
                <div className="flex justify-between items-center border-b border-white/5 pb-3">
                  <div className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
                    <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
                  </div>
                  <span className="font-mono text-[10px] text-slate-500">RETAILMIND_ENGINE_READY</span>
                </div>

                {/* Simulated cluster nodes mapping */}
                <div className="flex-1 relative my-4 flex items-center justify-center bg-slate-950/40 rounded-xl overflow-hidden border border-white/5">
                  <span className="absolute top-2 left-3 font-mono text-[9px] text-brand-cyan font-bold uppercase tracking-wider">Customer Map</span>
                  
                  {/* Moving simulated dots */}
                  <div className="absolute w-3 h-3 bg-brand-cyan rounded-full top-[30%] left-[25%] opacity-80 animate-pulse shadow-glow-cyan" />
                  <div className="absolute w-2.5 h-2.5 bg-brand-purple rounded-full top-[45%] left-[55%] opacity-70 animate-pulse shadow-glow-purple" />
                  <div className="absolute w-3.5 h-3.5 bg-emerald-500 rounded-full top-[65%] left-[35%] opacity-65 animate-pulse" />
                  <div className="absolute w-2.5 h-2.5 bg-amber-500 rounded-full top-[25%] left-[68%] opacity-70" />
                  
                  {/* Floating simulated outline */}
                  <svg className="w-full h-full stroke-slate-800/40 fill-none" strokeWidth={0.5}>
                    <path d="M 50 150 C 100 80, 200 80, 250 150 S 350 220, 400 150" />
                    <path d="M 80 180 C 130 110, 230 110, 280 180" strokeDasharray="3 3" />
                  </svg>
                </div>

                {/* Simulated Metrics row */}
                <div className="grid grid-cols-3 gap-3 border-t border-white/5 pt-3">
                  <div className="text-left">
                    <span className="text-[9px] text-slate-500 font-semibold block uppercase">Revenue</span>
                    <span className="text-xs font-bold text-slate-200">₹8.2L</span>
                  </div>
                  <div className="text-left">
                    <span className="text-[9px] text-slate-500 font-semibold block uppercase">Clusters</span>
                    <span className="text-xs font-bold text-slate-200">5 Groups</span>
                  </div>
                  <div className="text-left">
                    <span className="text-[9px] text-slate-500 font-semibold block uppercase">Anomalies</span>
                    <span className="text-xs font-bold text-red-400">1.5%</span>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>
      ) : (
        /* STEP 2: DASHBOARD LAYOUT (IF DATASET LOADED) */
        <div className="flex-1 flex flex-col md:flex-row relative">
          
          {/* SIDEBAR NAVIGATION CONTROL */}
          <aside className={`w-full md:w-64 glass-panel border-r border-white/6 flex flex-col z-20 transition-all duration-300 shrink-0 ${mobileMenuOpen ? 'fixed inset-y-0 left-0' : 'hidden md:flex'}`}>
            
            {/* BRAND HEADER */}
            <div className="h-16 px-6 border-b border-white/5 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-brand-cyan to-brand-purple text-white">
                  <Layers className="h-3.5 w-3.5" />
                </div>
                <span className="font-heading font-bold text-sm text-white tracking-wide">
                  RetailMind AI
                </span>
              </div>
              <button 
                onClick={() => setMobileMenuOpen(false)}
                className="md:hidden text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* DYNAMIC MODEL PARAMETERS SLIDERS */}
            <div className="px-6 py-4 border-b border-white/5 text-left bg-slate-950/20">
              <span className="text-[9px] font-bold text-brand-purple uppercase tracking-wider block mb-3">Model Hyperparameters</span>
              
              {/* Algorithm choice */}
              <div className="mb-3">
                <label className="text-[10px] text-slate-400 font-medium block mb-1">Clustering Algo</label>
                <select 
                  value={mlConfig.algo}
                  onChange={(e) => setMLConfig({ algo: e.target.value as 'kmeans' | 'dbscan' })}
                  className="w-full text-xs bg-slate-900 border border-white/10 rounded-lg py-1 px-2 text-slate-200 outline-none focus:border-brand-purple"
                >
                  <option value="kmeans">K-Means Clustering</option>
                  <option value="dbscan">DBSCAN Clustering</option>
                </select>
              </div>

              {/* Dynamic inputs based on Algo */}
              {mlConfig.algo === 'kmeans' ? (
                <div className="mb-3">
                  <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                    <span>Clusters (k)</span>
                    <span className="text-brand-cyan font-bold">{mlConfig.n_clusters}</span>
                  </div>
                  <input 
                    type="range" min="3" max="8" step="1"
                    value={mlConfig.n_clusters}
                    onChange={(e) => setMLConfig({ n_clusters: parseInt(e.target.value) })}
                    className="w-full accent-brand-cyan h-1 bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>
              ) : (
                <>
                  <div className="mb-2">
                    <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                      <span>Density Radius (ε)</span>
                      <span className="text-brand-purple font-bold">{mlConfig.eps}</span>
                    </div>
                    <input 
                      type="range" min="0.1" max="1.5" step="0.05"
                      value={mlConfig.eps}
                      onChange={(e) => setMLConfig({ eps: parseFloat(e.target.value) })}
                      className="w-full accent-brand-purple h-1 bg-slate-800 rounded-lg cursor-pointer"
                    />
                  </div>
                  <div className="mb-3">
                    <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                      <span>Min Core Samples</span>
                      <span className="text-brand-purple font-bold">{mlConfig.min_samples}</span>
                    </div>
                    <input 
                      type="range" min="2" max="15" step="1"
                      value={mlConfig.min_samples}
                      onChange={(e) => setMLConfig({ min_samples: parseInt(e.target.value) })}
                      className="w-full accent-brand-purple h-1 bg-slate-800 rounded-lg cursor-pointer"
                    />
                  </div>
                </>
              )}

              {/* Anomaly contaminant */}
              <div>
                <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                  <span>Anomaly Risk Ratios</span>
                  <span className="text-red-400 font-bold">{(mlConfig.contamination * 100).toFixed(1)}%</span>
                </div>
                <input 
                  type="range" min="0.005" max="0.05" step="0.005"
                  value={mlConfig.contamination}
                  onChange={(e) => setMLConfig({ contamination: parseFloat(e.target.value) })}
                  className="w-full accent-red-400 h-1 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>
            </div>

            {/* TAB SECTIONS */}
            <nav className="flex-1 px-4 py-4 space-y-1.5 overflow-y-auto text-left">
              {[
                { name: 'Overview', icon: LayoutDashboard },
                { name: 'Customer Clusters', icon: Users },
                { name: 'Product Associations', icon: Share2 },
                { name: 'Sales Trends', icon: TrendingUp },
                { name: 'Anomaly Detection', icon: AlertTriangle },
                { name: 'AI Insights', icon: Lightbulb },
                { name: 'Settings', icon: Settings }
              ].map((item) => {
                const Icon = item.icon
                const isActive = selectedTab === item.name
                return (
                  <button
                    key={item.name}
                    onClick={() => {
                      setSelectedTab(item.name)
                      setMobileMenuOpen(false)
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer ${isActive ? 'bg-brand-purple/15 text-white border-l-2 border-brand-purple' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`h-4 w-4 ${isActive ? 'text-brand-purple' : 'text-slate-500'}`} />
                      <span>{item.name}</span>
                    </div>
                    {isActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-purple animate-pulse" />
                    )}
                  </button>
                )
              })}
            </nav>

            {/* FILE INFO CARD */}
            <div className="p-4 border-t border-white/5 text-left bg-slate-950/20">
              <div className="flex items-center gap-2 text-slate-400 mb-1">
                <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Active Dataset</span>
              </div>
              <p className="text-xs font-semibold text-slate-200 truncate">{meta.name}</p>
              <p className="text-[10px] text-slate-500 font-mono mt-0.5">{meta.rows.toLocaleString()} Transaction rows</p>
            </div>
          </aside>

          {/* MAIN CANVAS BODY */}
          <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
            
            {/* MAIN CONTAINER HEADER STATUS */}
            <header className="h-16 px-6 border-b border-white/5 flex justify-between items-center bg-[#0b0f19]/80 backdrop-blur-md sticky top-0 z-10">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setMobileMenuOpen(true)}
                  className="md:hidden text-slate-400 hover:text-white"
                >
                  <Menu className="h-5 w-5" />
                </button>
                
                <div className="flex items-center gap-2">
                  <h2 className="font-heading font-bold text-lg text-white mb-0 leading-none">
                    {selectedTab}
                  </h2>
                </div>
              </div>

              {/* Status Indicator */}
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider font-semibold">Server Online</span>
              </div>
            </header>

            {/* SCREEN LOADER WIDGET */}
            {isLoading && (
              <div className="absolute inset-0 bg-[#0b0f19]/70 backdrop-blur-sm z-50 flex flex-col items-center justify-center">
                <div className="h-10 w-10 border-4 border-brand-purple border-t-transparent rounded-full animate-spin mb-4" />
                <p className="text-sm font-semibold text-slate-200">Re-training Unsupervised ML Models...</p>
                <p className="text-xs text-slate-500 mt-1">Refitting K-Means clusters and Isolation Forest boundaries.</p>
              </div>
            )}

            {/* CANVAS WRAPPER */}
            <div className="p-6 space-y-6 max-w-6xl w-full mx-auto text-left z-10">
              
              {/* FILE PREVIEW TABLE DRAWER (SHOWN DIRECTLY UNDER HEADER ON FILE LOAD) */}
              {csvPreview.length > 0 && selectedTab === 'Overview' && (
                <div className="glass-panel border-emerald-500/20 bg-emerald-500/5 rounded-2xl p-6 transition-all duration-300">
                  <div className="mb-4 flex items-center justify-between border-b border-white/5 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
                        <CheckCircle2 className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <h4 className="font-heading text-sm font-bold text-slate-100 leading-none">Instant CSV Stream Preview</h4>
                        <span className="text-[10px] text-slate-400">Successfully matched database headers! First transaction tickets loaded below.</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => setCsvPreview([])}
                      className="text-slate-500 hover:text-slate-300 text-xs font-medium uppercase"
                    >
                      Dismiss
                    </button>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-white/5 bg-slate-950/40">
                    <table className="w-full text-xs text-slate-300">
                      <thead>
                        <tr className="border-b border-white/5 bg-slate-950/60 font-semibold text-slate-400">
                          <th className="px-4 py-2 text-left">Transaction ID</th>
                          <th className="px-4 py-2 text-left">Products</th>
                          <th className="px-4 py-2 text-right">Total Cost</th>
                          <th className="px-4 py-2 text-left">Payment Method</th>
                        </tr>
                      </thead>
                      <tbody>
                        {csvPreview.map((row, idx) => (
                          <tr key={idx} className="border-b border-white/5 hover:bg-slate-900/40">
                            <td className="px-4 py-2 text-left font-mono font-bold text-brand-cyan">{row.id}</td>
                            <td className="px-4 py-2 text-left text-slate-400 truncate max-w-[200px]">{row.products}</td>
                            <td className="px-4 py-2 text-right font-semibold text-slate-200">{row.cost}</td>
                            <td className="px-4 py-2 text-left">{row.payment}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* OVERALL TAB CONDITIONAL RENDERS */}
              {selectedTab === 'Overview' && summary && (
                <div className="space-y-6">
                  {/* TOP SUMMARY STATS CARD GRID */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { title: 'Total Transactions', value: summary.total_transactions.toLocaleString(), desc: 'Purchase tickets audited', icon: FileSpreadsheet, color: 'text-brand-cyan' },
                      { title: 'Total Revenue', value: formatRevenue(summary.total_revenue), desc: 'Aggregated gross billing', icon: DollarSign, color: 'text-emerald-400' },
                      { title: 'Unique Customers', value: summary.unique_customers.toLocaleString(), desc: 'Active shopper base', icon: Users, color: 'text-brand-purple' },
                      { title: 'Average Spend', value: `₹${summary.avg_basket_size.toFixed(0)}`, desc: 'Average transaction checkout', icon: LayoutDashboard, color: 'text-amber-500' }
                    ].map((card, idx) => {
                      const Icon = card.icon
                      return (
                        <div key={idx} className="glass-panel rounded-2xl p-5 border-white/5 relative overflow-hidden transition-all duration-300 hover:border-white/12">
                          <div className="flex justify-between items-start mb-2">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{card.title}</span>
                            <Icon className={`h-4.5 w-4.5 ${card.color}`} />
                          </div>
                          <div className="font-heading text-2xl font-bold text-slate-100">{card.value}</div>
                          <span className="text-[10px] text-slate-500 font-semibold">{card.desc}</span>
                        </div>
                      )
                    })}
                  </div>

                  {/* SALES OVER TIME TREND LINE & GEOGRAPHIC HUBS BAR */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Sales trend chart */}
                    <div className="glass-panel rounded-2xl p-6 lg:col-span-2">
                      <div className="mb-4">
                        <h4 className="font-heading text-sm font-semibold text-slate-200">Gross Monthly Billing Trends</h4>
                        <span className="text-[10px] text-slate-400">Total transaction costs grouped monthly from 2020-2024.</span>
                      </div>
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={summary.monthly_sales}>
                            <defs>
                              <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <XAxis dataKey="month" stroke="#475569" tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 9 }} />
                            <YAxis stroke="#475569" tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 9 }} tickFormatter={(v) => `₹${(v/100000).toFixed(0)}L`} />
                            <Tooltip formatter={(value: any) => [`₹${parseInt(value).toLocaleString()}`, 'Revenue']} />
                            <Area type="monotone" dataKey="revenue" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Geographic Distribution Bar Chart */}
                    <div className="glass-panel rounded-2xl p-6 lg:col-span-1">
                      <div className="mb-4">
                        <h4 className="font-heading text-sm font-semibold text-slate-200">Geographic Hub Activity</h4>
                        <span className="text-[10px] text-slate-400">Total sales volume grouped by metropolitan cities.</span>
                      </div>
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={Object.entries(summary.cities).map(([name, val]) => ({ name, count: val })).slice(0, 5)}>
                            <XAxis dataKey="name" stroke="#475569" tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 9 }} />
                            <YAxis stroke="#475569" tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 9 }} />
                            <Tooltip formatter={(value: any) => [value, 'Purchases']} />
                            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                              {Object.entries(summary.cities).slice(0,5).map((entry, idx) => (
                                <Cell key={`cell-${idx}`} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>

                  {/* PIE CHART STORE TYPES & PAYMENT SYSTEMS */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Store Types Pie */}
                    <div className="glass-panel rounded-2xl p-6">
                      <div className="mb-4">
                        <h4 className="font-heading text-sm font-semibold text-slate-200">Store Front Distributions</h4>
                        <span className="text-[10px] text-slate-400">Transaction counts segment matching brick-and-mortar storefronts.</span>
                      </div>
                      <div className="h-64 w-full flex items-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={Object.entries(summary.store_types).map(([name, val]) => ({ name, value: val }))}
                              cx="50%" cy="50%"
                              innerRadius={60} outerRadius={85}
                              paddingAngle={4}
                              dataKey="value"
                            >
                              {Object.entries(summary.store_types).map((entry, idx) => (
                                <Cell key={`cell-${idx}`} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                            <Legend layout="vertical" align="right" verticalAlign="middle" wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Payment Types Pie */}
                    <div className="glass-panel rounded-2xl p-6">
                      <div className="mb-4">
                        <h4 className="font-heading text-sm font-semibold text-slate-200">Payment Engine Breakdowns</h4>
                        <span className="text-[10px] text-slate-400">Audited volume across credit, debit, cash, and digital engines.</span>
                      </div>
                      <div className="h-64 w-full flex items-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={Object.entries(summary.payment_methods).map(([name, val]) => ({ name, value: val }))}
                              cx="50%" cy="50%"
                              innerRadius={60} outerRadius={85}
                              paddingAngle={4}
                              dataKey="value"
                            >
                              {Object.entries(summary.payment_methods).map((entry, idx) => (
                                <Cell key={`cell-${idx}`} fill={CHART_COLORS[(idx + 2) % CHART_COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                            <Legend layout="vertical" align="right" verticalAlign="middle" wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {selectedTab === 'Customer Clusters' && (
                <div className="space-y-6">
                  {/* Title banner */}
                  <div className="glass-panel rounded-2xl p-5 border-white/5">
                    <h3 className="font-heading text-base font-semibold text-slate-200">Multi-Dimensional Customer Segmentation</h3>
                    <p className="text-xs text-slate-400 leading-relaxed mt-1">
                      This scatter plot projects the six main dimensions of customer shopping behavior (Recency, Frequency, Spend, Average Spend, Basket Size, and Discount Rate) into a 2D coordinates map. 
                    </p>
                  </div>

                  {/* High fidelity cluster visualization plot */}
                  <ClusterPlot />

                  {/* Cluster descriptions details cards */}
                  {clusters && clusters.profiles && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {clusters.profiles.map((profile, idx) => (
                        <div key={idx} className="glass-panel rounded-2xl p-5 border-white/5 flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-center mb-2">
                              <span className="font-heading text-xs font-semibold text-slate-300">{profile.name}</span>
                              <span className="rounded bg-slate-900 border border-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-400">
                                {profile.count} accounts
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 leading-relaxed mt-2">{profile.behavior}</p>
                          </div>
                          
                          <div className="mt-4 pt-3 border-t border-white/5 grid grid-cols-3 gap-2 text-left">
                            <div>
                              <span className="text-[8px] text-slate-500 block uppercase font-bold">Avg Spend</span>
                              <span className="text-xs font-bold text-slate-200">₹{profile.avg_spend.toFixed(0)}</span>
                            </div>
                            <div>
                              <span className="text-[8px] text-slate-500 block uppercase font-bold">Avg Visits</span>
                              <span className="text-xs font-bold text-slate-200">{profile.avg_freq.toFixed(1)}</span>
                            </div>
                            <div>
                              <span className="text-[8px] text-slate-500 block uppercase font-bold">Disc bias</span>
                              <span className="text-xs font-bold text-slate-200">{profile.avg_disc.toFixed(0)}%</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {selectedTab === 'Product Associations' && (
                <div className="space-y-6">
                  {/* Co-purchase linkage circular map */}
                  <ProductNetwork />
                </div>
              )}

              {selectedTab === 'Sales Trends' && summary && (
                <div className="space-y-6">
                  <div className="glass-panel rounded-2xl p-6">
                    <div className="mb-4">
                      <h4 className="font-heading text-sm font-semibold text-slate-200">Continuous Revenue Tracking</h4>
                      <span className="text-xs text-slate-400">Audited monthly retail revenue over 4-year cycle.</span>
                    </div>
                    <div className="h-96 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={summary.monthly_sales}>
                          <defs>
                            <linearGradient id="colorSalesDeep" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.25}/>
                              <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <XAxis dataKey="month" stroke="#475569" tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 10 }} />
                          <YAxis stroke="#475569" tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 10 }} tickFormatter={(v) => `₹${(v/100000).toFixed(0)}L`} />
                          <Tooltip formatter={(value: any) => [`₹${parseInt(value).toLocaleString()}`, 'Gross Sales']} />
                          <Area type="monotone" dataKey="revenue" stroke="#06b6d4" strokeWidth={2.5} fillOpacity={1} fill="url(#colorSalesDeep)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}

              {selectedTab === 'Anomaly Detection' && (
                <div className="space-y-6">
                  <div className="glass-panel rounded-2xl p-5 border-white/5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/20 text-red-400">
                        <ShieldAlert className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="font-heading text-base font-semibold text-slate-200 leading-none">Algorithmic Anomaly Detection</h4>
                        <span className="text-xs text-slate-400 leading-relaxed block mt-1">
                          Scans transaction patterns using an **Isolation Forest ML algorithm** to highlight purchases that significantly deviate from normal transaction profiles.
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Anomalies listing table */}
                  <div className="glass-panel rounded-2xl p-6 overflow-hidden">
                    <div className="mb-4">
                      <h4 className="font-heading text-sm font-semibold text-slate-200">Suspicious Transactions Flagged</h4>
                      <p className="text-xs text-slate-400 mt-1">Top flagged purchase events sorted by algorithmic Outlier Risk Score descending.</p>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-white/5 bg-slate-950/40">
                      <table className="w-full text-xs text-slate-300">
                        <thead>
                          <tr className="border-b border-white/5 bg-slate-950/60 font-semibold text-slate-400">
                            <th className="px-4 py-3 text-left">Transaction ID</th>
                            <th className="px-4 py-3 text-left">Date</th>
                            <th className="px-4 py-3 text-left">Customer Name</th>
                            <th className="px-4 py-3 text-right">Items</th>
                            <th className="px-4 py-3 text-right">Cost</th>
                            <th className="px-4 py-3 text-left">Location</th>
                            <th className="px-4 py-3 text-center">Risk Score</th>
                            <th className="px-4 py-3 text-left">Algorithmic Flag Reason</th>
                          </tr>
                        </thead>
                        <tbody>
                          {anomalies.map((item, idx) => (
                            <tr key={idx} className="border-b border-white/5 hover:bg-slate-900/40">
                              <td className="px-4 py-3 text-left font-mono font-bold text-red-400">#{item.transaction_id}</td>
                              <td className="px-4 py-3 text-left text-slate-500 whitespace-nowrap">{item.date.split(' ')[0]}</td>
                              <td className="px-4 py-3 text-left font-semibold text-slate-200">{item.customer_name}</td>
                              <td className="px-4 py-3 text-right font-medium text-slate-400">{item.items}</td>
                              <td className="px-4 py-3 text-right font-semibold text-slate-200">₹{item.cost.toFixed(2)}</td>
                              <td className="px-4 py-3 text-left text-slate-400 whitespace-nowrap">{item.city} ({item.store_type})</td>
                              <td className="px-4 py-3 text-center">
                                <span className={`inline-block rounded px-2 py-0.5 font-bold font-mono text-[10px] ${item.risk_score > 85 ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'}`}>
                                  {item.risk_score.toFixed(0)}%
                                </span>
                              </td>
                              <td className="px-4 py-3 text-left text-slate-400 truncate max-w-[200px]" title={item.reason}>{item.reason}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {selectedTab === 'AI Insights' && (
                <div className="space-y-6">
                  <div className="glass-panel rounded-2xl p-5 border-white/5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-purple/20 text-brand-purple">
                        <Sparkles className="h-5 w-5 fill-brand-purple" />
                      </div>
                      <div>
                        <h4 className="font-heading text-base font-semibold text-slate-200 leading-none">Automated Business Insight Briefings</h4>
                        <span className="text-xs text-slate-400 leading-relaxed block mt-1">
                          Calculated directly by linking behavioral customer segment patterns, co-purchasing linkages, and seasonal trend vectors.
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* AI recommendations cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {aiInsights.map((insight, idx) => (
                      <div key={idx} className="glass-panel-glow-purple rounded-2xl p-6 border-white/6 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-center mb-3">
                            <span className="text-[10px] font-bold text-brand-cyan uppercase tracking-widest">{insight.type} Strategy</span>
                            <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${insight.impact === 'High' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'}`}>
                              {insight.impact} IMPACT
                            </span>
                          </div>
                          <h4 className="font-heading text-base font-semibold text-slate-100 mb-2">{insight.title}</h4>
                          <p className="text-xs text-slate-400 leading-relaxed mt-2">{insight.content}</p>
                        </div>
                        
                        <div className="mt-6 pt-3 border-t border-white/5 flex items-center justify-between text-[10px] text-slate-500">
                          <span>Confidence Level: 92%</span>
                          <span>Re-evaluated daily</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedTab === 'Settings' && (
                <div className="space-y-6">
                  <div className="glass-panel rounded-2xl p-6 border-white/5 space-y-6">
                    <div>
                      <h4 className="font-heading text-base font-semibold text-slate-200">System Information</h4>
                      <p className="text-xs text-slate-400 mt-1">Platform architecture and unsupervised model pipelines meta details.</p>
                    </div>

                    <div className="border-t border-white/5 pt-4 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-left">
                      <div className="space-y-3">
                        <div className="flex justify-between border-b border-white/5 pb-2">
                          <span className="text-slate-500">Backend Web Frame</span>
                          <span className="text-slate-300 font-semibold font-mono">FastAPI (Python 3.12)</span>
                        </div>
                        <div className="flex justify-between border-b border-white/5 pb-2">
                          <span className="text-slate-500">Machine Learning Engines</span>
                          <span className="text-slate-300 font-semibold font-mono">scikit-learn (KMeans, DBSCAN)</span>
                        </div>
                        <div className="flex justify-between border-b border-white/5 pb-2">
                          <span className="text-slate-500">Anomaly Detection Method</span>
                          <span className="text-slate-300 font-semibold font-mono">Isolation Forest Model</span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between border-b border-white/5 pb-2">
                          <span className="text-slate-500">Frontend Stack</span>
                          <span className="text-slate-300 font-semibold font-mono">Vite + React (TypeScript)</span>
                        </div>
                        <div className="flex justify-between border-b border-white/5 pb-2">
                          <span className="text-slate-500">Styling System</span>
                          <span className="text-slate-300 font-semibold font-mono">Tailwind CSS v4.0</span>
                        </div>
                        <div className="flex justify-between border-b border-white/5 pb-2">
                          <span className="text-slate-500">State Management</span>
                          <span className="text-slate-300 font-semibold font-mono">Zustand Global Cache</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </main>

        </div>
      )}
    </div>
  )
}
