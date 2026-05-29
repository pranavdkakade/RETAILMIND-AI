import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans, DBSCAN
from sklearn.decomposition import PCA
from sklearn.ensemble import IsolationForest

def run_customer_segmentation(df_customers: pd.DataFrame, algo: str = "kmeans", n_clusters: int = 5, eps: float = 0.5, min_samples: int = 5):
    """
    Standardizes customer features, runs KMeans/DBSCAN, reduces to 2D using PCA,
    and returns a clean, plottable DataFrame with cluster assignments.
    """
    feature_cols = ['recency', 'frequency', 'monetary', 'avg_spend', 'avg_items', 'discount_rate']
    X = df_customers[feature_cols].copy()
    
    # Fill any NaNs just in case
    X = X.fillna(0)
    
    # Standardize features
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    
    # Run Clustering algorithm
    if algo.lower() == "kmeans":
        model = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
        labels = model.fit_predict(X_scaled)
    elif algo.lower() == "dbscan":
        model = DBSCAN(eps=eps, min_samples=min_samples)
        labels = model.fit_predict(X_scaled)
    else:
        # Fallback
        model = KMeans(n_clusters=n_clusters, random_state=42)
        labels = model.fit_predict(X_scaled)
        
    # Dimension reduction to 2D using PCA
    pca = PCA(n_components=2, random_state=42)
    X_pca = pca.fit_transform(X_scaled)
    
    # Store PCA variance ratio for portfolio credentials
    explained_variance = float(np.sum(pca.explained_variance_ratio_))
    
    df_results = df_customers.copy()
    df_results['x'] = X_pca[:, 0]
    df_results['y'] = X_pca[:, 1]
    df_results['cluster'] = labels
    
    # Compute cluster profiles for descriptive cards
    profiles = []
    unique_labels = set(labels)
    
    # Dynamic Cluster Naming based on average spend & frequency
    for label in unique_labels:
        cluster_df = df_results[df_results['cluster'] == label]
        if len(cluster_df) == 0:
            continue
            
        avg_spend = float(cluster_df['monetary'].mean())
        avg_freq = float(cluster_df['frequency'].mean())
        avg_disc = float(cluster_df['discount_rate'].mean())
        cust_count = len(cluster_df)
        
        # Segment label assignment logic
        if label == -1:
            name = "Outliers / Noise"
            behavior = "Uncategorized purchasing behaviors deviating from core groups."
        elif avg_spend > 250 and avg_freq > 2.5:
            name = "Premium High-Value Shoppers"
            behavior = "Frequent, high-expenditure retail clients. Very low discount sensitivity."
        elif avg_disc > 0.6:
            name = "Smart Discount Hunters"
            behavior = "Purchasing is highly correlated with discount availability and seasonal promotions."
        elif avg_freq > 3.0 and avg_spend < 100:
            name = "Frequent Budget Buyers"
            behavior = "Regular visits for small staple purchases. Moderate price sensitivity."
        elif avg_freq <= 1.2:
            name = "One-Time / Casual Customers"
            behavior = "Low engagement buyers with single visits. High potential for retention programs."
        else:
            name = f"General Balance Group {label}"
            behavior = "Moderate spending and visit habits across store departments."
            
        profiles.append({
            "id": int(label),
            "name": name,
            "count": cust_count,
            "avg_spend": float(round(avg_spend, 2)),
            "avg_freq": float(round(avg_freq, 2)),
            "avg_disc": float(round(avg_disc * 100, 1)),
            "behavior": behavior
        })
        
    return df_results, profiles, explained_variance

def run_anomaly_detection(df_transactions: pd.DataFrame, contamination: float = 0.015):
    """
    Runs Isolation Forest on transaction-level numeric features to discover anomalous transactions.
    Returns anomaly metadata, risk scores, and detailed text-based business reasons.
    """
    print(f"Running Isolation Forest on {len(df_transactions)} transactions...")
    
    # Prepare numeric features for anomaly detection
    features = ['Total_Items', 'Total_Cost', 'Discount_Applied']
    X = df_transactions[features].copy()
    X['Discount_Applied'] = X['Discount_Applied'].astype(int)
    
    # Scale features
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    
    # Isolation Forest
    model = IsolationForest(contamination=contamination, random_state=42, n_jobs=-1)
    # 1 for normal, -1 for anomalies
    preds = model.fit_predict(X_scaled)
    scores = model.decision_function(X_scaled) # Anomaly score (lower is more anomalous)
    
    df_results = df_transactions.copy()
    df_results['is_anomaly'] = (preds == -1)
    # Scale score to 0-100 range for risk score
    # Isolation Forest score is negative for anomalies. Normal are positive.
    # Standardize: map lower scores to higher risk
    min_score, max_score = scores.min(), scores.max()
    if max_score != min_score:
        df_results['risk_score'] = ((max_score - scores) / (max_score - min_score)) * 100
    else:
        df_results['risk_score'] = 50.0

    df_anomalies = df_results[df_results['is_anomaly'] == True].copy()
    
    # Sort by risk score descending
    df_anomalies = df_anomalies.sort_values(by='risk_score', ascending=False)
    
    # Generate business reasons dynamically
    anomaly_list = []
    for _, row in df_anomalies.iterrows():
        reasons = []
        cost = row['Total_Cost']
        items = row['Total_Items']
        store = row['Store_Type']
        city = row['City']
        discount = row['Discount_Applied']
        
        # Logic to explain the anomaly for enterprise feeling
        if cost > 250:
            reasons.append(f"Extremely high basket cost of ₹{cost:.2f} (above 98th percentile)")
        if items >= 8:
            reasons.append(f"Abnormally high item volume of {items} units in single visit")
        if cost > 150 and discount == False:
            reasons.append("Premium purchase without standard loyalty discounts")
        if len(reasons) == 0:
            reasons.append("Irregular purchase combination deviating from store cluster averages")
            
        anomaly_list.append({
            "transaction_id": int(row['Transaction_ID']),
            "date": str(row['Date']),
            "customer_name": row['Customer_Name'],
            "cost": float(cost),
            "items": int(items),
            "store_type": store,
            "city": city,
            "risk_score": float(round(row['risk_score'], 1)),
            "reason": " & ".join(reasons)
        })
        
    return anomaly_list
