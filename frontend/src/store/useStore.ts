import { create } from 'zustand'

export interface DatasetMeta {
  name: string
  rows: number
  isLoaded: boolean
  hasDemo: boolean
  sizeBytes?: number
}

export interface SummaryData {
  total_transactions: number
  total_revenue: number
  unique_customers: number
  unique_products: number
  avg_basket_size: number
  avg_items_per_txn: number
  store_types: Record<string, number>
  payment_methods: Record<string, number>
  cities: Record<string, number>
  monthly_sales: Array<{ month: string; revenue: number }>
  top_products: Record<string, number>
}

export interface ClusterPoint {
  name: string
  x: number
  y: number
  cluster: number
  category: string
  city: string
  recency: number
  frequency: number
  monetary: number
  avg_spend: number
  avg_items: number
  discount_rate: number
  highlight: 'top5' | 'top20' | 'none'
}

export interface ClusterProfile {
  id: number
  name: string
  count: number
  avg_spend: number
  avg_freq: number
  avg_disc: number
  behavior: string
}

export interface ClusterResult {
  points: ClusterPoint[]
  profiles: ClusterProfile[]
  explained_variance: number
  algorithm_used: string
}

export interface Anomaly {
  transaction_id: number
  date: string
  customer_name: string
  cost: number
  items: number
  store_type: string
  city: string
  risk_score: number
  reason: string
}

export interface ProductNode {
  id: string
  label: string
  val: number
  size: number
}

export interface ProductLink {
  source: string
  target: string
  weight: number
  support: number
  value: number
}

export interface AssociationResult {
  nodes: ProductNode[]
  links: ProductLink[]
}

export interface AIInsight {
  type: string
  title: string
  content: string
  impact: 'High' | 'Medium' | 'Low'
}

interface MLConfig {
  algo: 'kmeans' | 'dbscan'
  n_clusters: number
  eps: number
  min_samples: number
  contamination: number
}

interface AppState {
  // Navigation & UI States
  selectedTab: string
  isLoading: boolean
  error: string | null
  
  // Datasets and state
  meta: DatasetMeta
  summary: SummaryData | null
  clusters: ClusterResult | null
  anomalies: Anomaly[]
  associations: AssociationResult | null
  aiInsights: AIInsight[]
  selectedPoint: ClusterPoint | null
  
  // Configurations
  mlConfig: MLConfig
  
  // Actions
  setSelectedTab: (tab: string) => void
  setMLConfig: (config: Partial<MLConfig>) => void
  setSelectedPoint: (point: ClusterPoint | null) => void
  
  // Async API operations
  checkStatus: () => Promise<void>
  loadDemoDataset: () => Promise<void>
  uploadDataset: (file: File) => Promise<void>
  runClustering: () => Promise<void>
  fetchSummary: () => Promise<void>
  fetchAnomalies: () => Promise<void>
  fetchAssociations: () => Promise<void>
  fetchAIInsights: () => Promise<void>
  
  // Unified analyzer trigger after load
  triggerAnalysis: () => Promise<void>
}

const API_BASE = 'http://127.0.0.1:8000/api'

export const useStore = create<AppState>((set, get) => ({
  selectedTab: 'Overview',
  isLoading: false,
  error: null,
  
  meta: {
    name: '',
    rows: 0,
    isLoaded: false,
    hasDemo: true
  },
  
  summary: null,
  clusters: null,
  anomalies: [],
  associations: null,
  aiInsights: [],
  selectedPoint: null,
  
  mlConfig: {
    algo: 'kmeans',
    n_clusters: 5,
    eps: 0.5,
    min_samples: 5,
    contamination: 0.015
  },
  
  setSelectedTab: (tab) => set({ selectedTab: tab }),
  
  setMLConfig: (config) => {
    set((state) => ({ mlConfig: { ...state.mlConfig, ...config } }))
    // If clustering configuration changed and dataset is loaded, trigger dynamic re-cluster!
    if (get().meta.isLoaded && (config.algo !== undefined || config.n_clusters !== undefined || config.eps !== undefined || config.min_samples !== undefined)) {
      get().runClustering()
    }
    // If anomaly contamination changed, trigger re-scan!
    if (get().meta.isLoaded && config.contamination !== undefined) {
      get().fetchAnomalies()
    }
  },
  
  setSelectedPoint: (point) => set({ selectedPoint: point }),
  
  checkStatus: async () => {
    try {
      const res = await fetch(`${API_BASE}/status`)
      const data = await res.json()
      set({
        meta: {
          name: data.dataset_name || '',
          rows: data.row_count || 0,
          isLoaded: data.is_loaded,
          hasDemo: data.has_demo
        }
      })
      if (data.is_loaded) {
        // If data is loaded in backend, sync all dashboard views
        await get().fetchSummary()
        await get().runClustering()
        await get().fetchAnomalies()
        await get().fetchAssociations()
        await get().fetchAIInsights()
      }
    } catch (err) {
      console.warn('API server offline. Dashboard running in demo visual simulator.')
    }
  },
  
  loadDemoDataset: async () => {
    set({ isLoading: true, error: null })
    try {
      const res = await fetch(`${API_BASE}/load-demo`, { method: 'POST' })
      if (!res.ok) throw new Error('Failed to load demo dataset.')
      const data = await res.json()
      
      set({
        meta: {
          name: data.dataset_name,
          rows: 1000000,
          isLoaded: true,
          hasDemo: true,
          sizeBytes: data.size_bytes
        }
      })
      
      await get().triggerAnalysis()
    } catch (err: any) {
      set({ error: err.message, isLoading: false })
    }
  },
  
  uploadDataset: async (file) => {
    set({ isLoading: true, error: null })
    const formData = new FormData()
    formData.append('file', file)
    
    try {
      const res = await fetch(`${API_BASE}/upload`, {
        method: 'POST',
        body: formData
      })
      if (!res.ok) throw new Error('Failed to parse uploaded CSV. Please check formatting.')
      const data = await res.json()
      
      set({
        meta: {
          name: data.dataset_name,
          rows: 20000, // sample slice rows
          isLoaded: true,
          hasDemo: true,
          sizeBytes: data.size_bytes
        }
      })
      
      await get().triggerAnalysis()
    } catch (err: any) {
      set({ error: err.message, isLoading: false })
    }
  },
  
  triggerAnalysis: async () => {
    set({ isLoading: true })
    try {
      await Promise.all([
        get().fetchSummary(),
        get().runClustering(),
        get().fetchAnomalies(),
        get().fetchAssociations(),
        get().fetchAIInsights()
      ])
    } catch (err: any) {
      set({ error: err.message })
    } finally {
      set({ isLoading: false })
    }
  },
  
  fetchSummary: async () => {
    try {
      const res = await fetch(`${API_BASE}/summary`)
      if (!res.ok) throw new Error('Error loading dataset summaries.')
      const data = await res.json()
      set({ summary: data })
    } catch (err) {
      console.error(err)
    }
  },
  
  runClustering: async () => {
    const { algo, n_clusters, eps, min_samples } = get().mlConfig
    try {
      const res = await fetch(`${API_BASE}/cluster`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ algo, n_clusters, eps, min_samples })
      })
      if (!res.ok) throw new Error('Error training clustering models.')
      const data = await res.json()
      set({ clusters: data, selectedPoint: null })
    } catch (err) {
      console.error(err)
    }
  },
  
  fetchAnomalies: async () => {
    const { contamination } = get().mlConfig
    try {
      const res = await fetch(`${API_BASE}/anomalies?contamination=${contamination}`)
      if (!res.ok) throw new Error('Error running Isolation Forest.')
      const data = await res.json()
      set({ anomalies: data.anomalies })
    } catch (err) {
      console.error(err)
    }
  },
  
  fetchAssociations: async () => {
    try {
      const res = await fetch(`${API_BASE}/associations`)
      if (!res.ok) throw new Error('Error mining product co-occurrences.')
      const data = await res.json()
      set({ associations: data })
    } catch (err) {
      console.error(err)
    }
  },
  
  fetchAIInsights: async () => {
    try {
      const res = await fetch(`${API_BASE}/ai-insights`)
      if (!res.ok) throw new Error('Error fetching business insights.')
      const data = await res.json()
      set({ aiInsights: data })
    } catch (err) {
      console.error(err)
    }
  }
}))
