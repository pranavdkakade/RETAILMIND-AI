# RetailMind AI — Unsupervised Machine Learning Analytics Platform

**RetailMind AI** is an enterprise-grade AI analytics SaaS platform designed for customer segmentation (K-Means, DBSCAN), anomaly detection (Isolation Forest), dimensionality reduction (PCA) for 2D visualizations, and market basket analysis. 

This platform uses high-performance vectorized Pandas data science routines on the backend and a sleek, glassmorphism dark-themed dashboard on the frontend.

---

## 🚀 Step-by-Step Guide to Run the Project

To run this project, you will need to start both the **Python FastAPI Backend** and the **React Vite Frontend** servers. Follow these terminal commands exactly:

### 🐍 Terminal 1: Start the Python FastAPI Backend

1. **Open a new terminal** (PowerShell or Command Prompt).
2. **Navigate to the backend folder**:
   ```powershell
   cd "c:\Users\Pranav\Desktop\LPU PEP Full stack Python\Project\unsuperwised learning p\backend"
   ```
3. **Activate the isolated Python virtual environment**:
   * On Windows PowerShell:
     ```powershell
     .\.venv\Scripts\Activate.ps1
     ```
   * On Windows Command Prompt (cmd):
     ```cmd
     .\.venv\Scripts\activate.bat
     ```
4. **Launch the FastAPI Web Server**:
   ```powershell
   uvicorn main:app --host 127.0.0.1 --port 8000 --reload
   ```
   * *The backend is now running on [http://127.0.0.1:8000](http://127.0.0.1:8000)*
   * *You can access interactive API docs at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)*

---

### ⚛️ Terminal 2: Start the React Frontend

1. **Open a second terminal** window.
2. **Navigate to the frontend folder**:
   ```powershell
   cd "c:\Users\Pranav\Desktop\LPU PEP Full stack Python\Project\unsuperwised learning p\frontend"
   ```
3. **Launch the Vite Development Server**:
   ```powershell
   npm run dev
   ```
   * *The web interface is now running on [http://localhost:5173/](http://localhost:5173/)*

---

## 📊 Exploring the Dashboard

Once both servers are running:
1. Open **[http://localhost:5173/](http://localhost:5173/)** in your browser.
2. You will see the sleek, glowing dark-mode analytics portal.
3. Click the **"Initialize Demo Dataset"** button on the dashboard.
   * This will trigger the backend to instantly load your **1,000,000-row `Retail_Transactions_Dataset.csv`** from your workspace folder.
   * In under **2 seconds**, vectorized Pandas routines will parse the dataset, compile summary statistics, and load all interactive models!
4. **Interact with the Unsupervised ML features**:
   * Adjust customer segmentation rules (K-Means/DBSCAN) using the slider panels.
   * Explore the interactive 2D customer coordinate map (PCA).
   * Review high-risk purchase anomalies flagged by the **Isolation Forest** algorithm.
   * Hover over product association nodes to analyze cross-merchandising linkages.
