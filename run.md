Ran command: `cd .\frontend\`
Listed directory unsuperwised%20learning%20p
Listed directory backend
Viewed main.py:1-266
Viewed README.md:1-74
Edited README.md

Here is your complete, step-by-step guide to booting up the **RetailMind AI** platform.

To run the full stack, you will need to open **two terminal windows** (PowerShell or Command Prompt) to start both the Python FastAPI backend and the React frontend servers:

---

### 🐍 Terminal 1: Start the Python FastAPI Backend

1. **Open a new terminal window** (e.g. PowerShell).
2. **Navigate to the backend directory**:
   ```powershell
   cd "c:\Users\Pranav\Desktop\LPU PEP Full stack Python\Project\unsuperwised learning p\backend"
   ```
3. **Activate the isolated Python virtual environment**:
   * **PowerShell**:
     ```powershell
     .\.venv\Scripts\Activate.ps1
     ```
   * **Command Prompt (CMD)**:
     ```cmd
     .\.venv\Scripts\activate.bat
     ```
4. **Launch the backend server**:
   ```powershell
   uvicorn main:app --host 127.0.0.1 --port 8000 --reload
   ```
   * *The backend API will boot up on **[http://127.0.0.1:8000](http://127.0.0.1:8000)**.*
   * *Interactive Swagger API docs are available at **[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)**.*

---

### ⚛️ Terminal 2: Start the React + Tailwind Frontend

1. **Open a second terminal window**.
2. **Navigate to the frontend directory**:
   ```powershell
   cd "c:\Users\Pranav\Desktop\LPU PEP Full stack Python\Project\unsuperwised learning p\frontend"
   ```
3. **Launch the development server**:
   ```powershell
   npm run dev
   ```
   * *The web interface will boot up on **[http://localhost:5173/](http://localhost:5173/)**.*

---

### 📊 Exploring the Dashboard

Once both servers are running:
1. Open **[http://localhost:5173/](http://localhost:5173/)** in your web browser.
2. Click the **"Initialize Demo Dataset"** button on the dark-mode dashboard.
3. This triggers the backend to instantly read the **1,000,000-row `Retail_Transactions_Dataset.csv`** from your workspace. In under **2 seconds**, it parses the data, aggregates stats, and initializes all interactive ML algorithms!
4. Try playing with:
   * **Segmentation Sliders:** Toggle between **K-Means** ($k$ clusters) or **DBSCAN** density metrics.
   * **Interactive PCA Map:** Hover over customer dots to view detailed RFM metrics or click nodes to open detailed slide-out profile drawers.
   * **Isolation Forest Anomalies:** View suspicious, high-risk transactions with AI explanations.
   * **Product Network Graph:** Hover over items (like Toothpaste, Soap) to see live co-purchase rules!

I have also saved this setup guide as a professional, clean **[README.md](file:///c:/Users/Pranav/Desktop/LPU%20PEP%20Full%20stack%20Python/Project/unsuperwised%20learning%20p/README.md)** in your project root folder for easy reference anytime. Let me know if you run into any issues booting them up!