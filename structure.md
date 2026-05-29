# System Architecture, Folder Structure & Workflow Blueprint: RetailMind AI

This document serves as the **Comprehensive System Directory and Component Blueprint** for **RetailMind AI**. It details the structural mapping of the codebase, the end-to-end data processing workflow, and the granular functions of each frontend view.

---

## 📂 Section 1: Detailed Directory Layout

The project is structured under a strictly decoupled client-server paradigm, separating the scientific computation core from the web representation dashboard.

```text
/unsuperwised learning p
│
├── /backend                    # PYTHON FASTAPI DATA SCIENCE BACKEND
│   ├── requirements.txt        # Backend dependencies (fastapi, pandas, scikit-learn)
│   ├── data_processing.py      # Vectorized Pandas dataset loading and RFM aggregations
│   ├── ml_pipeline.py          # Core Unsupervised Scikit-Learn pipelines
│   ├── main.py                 # FastAPI routing, middleware CORS, and API endpoints
│   ├── /data                   # Storage directory for custom uploaded datasets
│   └── /.venv                  # Isolated Python virtual environment
│
├── /frontend                   # REACT VITE TYPESCRIPT FRONTEND CLIENT
│   ├── package.json            # Node dependencies (tailwindcss, recharts, zustand)
│   ├── tsconfig.json           # Master TypeScript compiler settings
│   ├── tsconfig.app.json       # Strict and relaxed frontend compiler flags
│   ├── vite.config.ts          # Vite build, assets compiling, and dev server configurations
│   ├── index.html              # Core DOM entry point and optimized Google Font links
│   │
│   └── /src                    # FRONTEND SOURCE APPLICATION
│       ├── main.tsx            # React application mounting and DOM root rendering
│       ├── index.css           # Tailwind v4 import, custom @theme colors, glassmorphic styles
│       ├── App.tsx             # Main dashboard page layout, tab systems, upload drops
│       │
│       ├── /store              # ZUSTAND STATE CONTROLLERS
│       │   └── useStore.ts     # Global state store, state management, and async API calls
│       │
│       └── /charts             # CUSTOM GRAPH DRAWING MODULES
│           ├── ClusterPlot.tsx # 2D PCA scatter coordinate plots and VIP buyer highlight sliders
│           └── ProductNetwork.tsx # SVG circular product market basket co-occurrence linkages
│
└── /retail platform analize    # DEMO DATASET DIRECTORY
    └── Retail_Transactions_Dataset.csv # 1,000,000-row (170 MB) transaction database
```

---

## 🔄 Section 2: End-to-End System Workflow (How it Works)

The following lifecycle details exactly how data flows through the pipeline when a user triggers an action in the browser:

```mermaid
sequenceDiagram
    autonumber
    actor User as Business Manager
    participant UI as React Client (Zustand)
    participant API as FastAPI Backend
    participant DP as Data Processor (Pandas)
    participant ML as ML Core (Scikit-Learn)

    User->>UI: Clicks "Load Demo" or Drops Custom CSV
    UI->>API: POST /api/load-demo OR POST /api/upload
    API->>DP: Instantiates DataProcessor(file_path)
    DP->>DP: lightweight pd.read_csv (Light memory filter)
    DP->>UI: Returns Ingest Success (Instant Table Preview)
    
    UI->>API: Promise.all [GET /summary, POST /cluster, GET /anomalies, GET /associations]
    
    API->>DP: get_summary_metrics() (Groups sales trends, stores, payments)
    DP-->>API: returns aggregated dashboard metrics cache
    
    API->>DP: get_customer_features(sample_size=30000) (Vectorized RFM aggregates)
    DP->>ML: run_customer_segmentation(RFM_df)
    ML->>ML: StandardScaler normalizes vector features
    ML->>ML: Trains KMeans / DBSCAN Clustering
    ML->>ML: PCA projects 6D customer matrix down to 2D coordinates (X, Y)
    ML-->>API: returns cluster labels, 2D coordinates, explained variance ratio
    
    API->>ML: run_anomaly_detection(contamination=0.015)
    ML->>ML: Isolation Forest splits numeric features
    ML->>ML: Computes risk path length, scales to 0-100% score
    ML-->>API: returns suspect transaction listings with Explainable AI text reasons
    
    API->>DP: get_product_associations()
    DP->>DP: Ast string evaluation parses product lists, counts co-occurrences
    DP-->>API: returns Top 25 Product Nodes & Link strengths
    
    API-->>UI: returns all JSON responses synchronously
    UI->>User: Renders premium dark-mode glassmorphic visualizations!
```

---

## 💻 Section 3: Detailed Frontend Views (Tab-by-Tab Operations)

When the dataset is successfully loaded, the landing drop portal slides away to reveal a sidebar and a main dashboard canvas. The sidebar navigation exposes **7 specific tabs**, each acting as a functional view:

### 📊 Tab 1: Overview (Dashboard Hub)
*   **Purpose**: Serves as the executive summary cockpit for the store operations.
*   **Granular Components**:
    *   **Core KPI Card Grid**: Four glossy, glowing summary cards displaying total transactions, gross revenue (formatted in Rupees Lakhs, e.g. `₹8.2L` for premium enterprise feeling), unique customer counts, and average transaction basket size.
    *   **Gross Monthly Billing Trends**: An interactive Recharts Area Chart displaying a smooth monthly revenue line over a 4-year period with deep cyan gradient fills.
    *   **Geographic Hub Activity**: A multi-colored Recharts Bar Chart illustrating purchase distribution volume across major metropolitan hubs.
    *   **Store Front Distributions**: A semi-transparent Donut Pie Chart displaying transaction shares grouped by store formats (e.g. Specialty Stores, Warehouse Clubs, Supermarkets).
    *   **Payment Engine Breakdowns**: A donut chart tracking checkouts routed across Credit Card, Debit Card, UPI, and Cash portals.

---

### 👥 Tab 2: Customer Clusters (High-Fidelity Space Mapping)
*   **Purpose**: Renders the multi-dimensional customer segmentation map and dynamic ML sliders.
*   **Granular Components**:
    *   **Centroid Control Sidebar**: Sliders allowing managers to dynamically alter K-Means cluster count $k$ (from 3 to 8) or DBSCAN density radius $\epsilon$ and core neighborhood samples. Adjusting any slider triggers a loading backdrop, re-trains the model in the backend, and re-renders the coordinate map in under **0.5 seconds**.
    *   **Principal Component Space Scatter Plot**: Projects the 6-dimensional customer RFM matrix down to 2D coordinates $(x, y)$ using PCA. Customers are plotted as color-coded dots matching their cluster group.
    *   **VIP Spotlights**: Dynamic gold rings with glowing aura check circles highlight the **Top 5 VIP Shoppers** and **Top 20 Premium Shoppers** in real time (the customer spotlight requested by enterprise design goals).
    *   **Slide-Out Behavior Drawer**: Clicking any coordinate point pops open a detailed sidebar profile showing that specific customer's exact Recency, transaction count, Monetary spend, average items per basket, preferred city, and dynamic AI category behavior descriptions.

---

### 🕸️ Tab 3: Product Associations (Market Basket Graph)
*   **Purpose**: Visualizes cross-merchandising linkages and purchase associations.
*   **Granular Components**:
    *   **Circular Node-Link SVG Graph**: Places the Top 25 highest-selling products in an equidistant radial circle. Circles (nodes) are scaled based on sales volume. Links (lines) are drawn between products that co-occur inside identical transactions.
    *   **Glowing Hover Spotlight**: Hovering over a product node (e.g., *Shampoo*) dim-out unrelated nodes and highlights its co-purchasing bundle partners (e.g., *Toothbrush* and *Soap*) with dual-gradient (Cyan-Purple) connection paths.
    *   **Cross-Merchandising Insights Panel**: Lists the top 4 strongest bundles detected, including support counts (e.g. *co-purchased 1,200 times*) and corporate suggestions for item store placement.

---

### 📈 Tab 4: Sales Trends (Continuous Sales Analysis)
*   **Purpose**: Provides deep financial tracking for operations auditing.
*   **Granular Components**:
    *   **Deep Area Chart**: An expanded, full-screen Recharts line graph tracking revenue fluctuations across multi-year intervals, allowing managers to inspect and isolate seasonal surges and sales drops.

---

### ⚠️ Tab 5: Anomaly Detection (Threat Audit Console)
*   **Purpose**: Monitors and flags suspicious register checkout events.
*   **Granular Components**:
    *   **Risk Metric Slider**: Adjusts the contamination threshold factor (0.5% to 5.0%) for Scikit-Learn's Isolation Forest model on the fly.
    *   **Suspicious Transactions Matrix**: A tabular grid listing transactions flagged as outliers by the model, sorted by Outlier Risk Score descending.
    *   **Explainable AI flags (XAI)**: Displays an algorithmic explanation detailing exactly why the observation is flagged (e.g., *"Extremely high basket cost above 98th percentile & abnormally high item volume of 8 units without loyalty discount"*).

---

### 💡 Tab 6: AI Insights (Strategic Advisor)
*   **Purpose**: Acts as an automated strategic corporate advisor.
*   **Granular Components**:
    *   **Strategy Cards**: Renders four high-impact corporate briefings generated by evaluating monthly trends, co-purchase matrices, and cluster behavior states.
    *   **Avenues covered**: Digital Payment Promotion Strategies, Seasonal Warehouse Club inventory stocking, staples cross-merchandising, and bulk wholesale buyer anomalies.

---

### ⚙️ Tab 7: Settings (System Diagnostic Page)
*   **Purpose**: Exposes API connection integrity diagnostics and metadata stats.
*   **Granular Components**:
    *   **Framework Version Audits**: Displays active Python virtual environment package releases (FastAPI, Pandas, Scikit-Learn).
    *   **Performance Benchmarking**: Displays local REST API RTT latencies, virtual memory footstep sizes, and CORS routing states.
