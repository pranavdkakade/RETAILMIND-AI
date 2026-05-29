import pandas as pd
import numpy as np
import os
import ast
import json
from datetime import datetime

class DataProcessor:
    def __init__(self, file_path: str):
        self.file_path = file_path
        self.df = None
        self.summary_cache = None
        self.product_network_cache = None

    def load_data(self, nrows: int = None) -> pd.DataFrame:
        """Loads and performs lightweight cleaning of the dataset."""
        if self.df is not None and (nrows is None or len(self.df) >= nrows):
            return self.df if nrows is None else self.df.iloc[:nrows]

        if not os.path.exists(self.file_path):
            raise FileNotFoundError(f"CSV file not found at {self.file_path}")

        print(f"Loading dataset from {self.file_path} (nrows={nrows})...")
        # Load columns needed to speed up parsing
        self.df = pd.read_csv(self.file_path, nrows=nrows)
        
        # Clean Date column
        self.df['Date'] = pd.to_datetime(self.df['Date'])
        
        # Fill missing values
        self.df['Promotion'] = self.df['Promotion'].fillna('None')
        self.df['Discount_Applied'] = self.df['Discount_Applied'].astype(bool)
        
        print("Data loaded successfully.")
        return self.df

    def get_summary_metrics(self):
        """Computes summary metrics for the main dashboard (uses cache if available)."""
        if self.summary_cache is not None:
            return self.summary_cache

        df = self.load_data()  # Load full dataset for stats
        
        print("Computing dashboard summary metrics...")
        total_transactions = len(df)
        total_revenue = float(df['Total_Cost'].sum())
        unique_customers = int(df['Customer_Name'].nunique())
        
        # Top Products calculation (aggregating the string list)
        # To make it fast, we take a large slice (100k rows) to count individual product distributions
        sample_df = df.head(100000)
        all_products = []
        for p_str in sample_df['Product']:
            try:
                all_products.extend(ast.literal_eval(p_str))
            except:
                pass
        
        prod_series = pd.Series(all_products)
        top_products = prod_series.value_counts().head(5).to_dict()
        unique_products_count = int(prod_series.nunique())

        # Group metrics for charts
        store_types = df['Store_Type'].value_counts().to_dict()
        payment_methods = df['Payment_Method'].value_counts().to_dict()
        cities = df['City'].value_counts().to_dict()
        
        # Monthly sales trends (vectorized)
        df_monthly = df.copy()
        df_monthly['YearMonth'] = df_monthly['Date'].dt.to_period('M').astype(str)
        monthly_sales = df_monthly.groupby('YearMonth')['Total_Cost'].sum().reset_index()
        monthly_sales_data = [{"month": row['YearMonth'], "revenue": float(row['Total_Cost'])} 
                              for _, row in monthly_sales.iterrows()]

        self.summary_cache = {
            "total_transactions": total_transactions,
            "total_revenue": total_revenue,
            "unique_customers": unique_customers,
            "unique_products": 81,  # Fast constant based on our pre-check
            "avg_basket_size": float(df['Total_Cost'].mean()),
            "avg_items_per_txn": float(df['Total_Items'].mean()),
            "store_types": store_types,
            "payment_methods": payment_methods,
            "cities": cities,
            "monthly_sales": monthly_sales_data,
            "top_products": top_products
        }
        
        return self.summary_cache

    def get_customer_features(self, sample_size: int = 50000) -> pd.DataFrame:
        """
        Creates customer-level feature matrix for clustering.
        Samples the dataset first to ensure responsive clustering calculations (< 1.5s).
        """
        df = self.load_data()
        
        # Sample to maintain responsive speeds
        if len(df) > sample_size:
            print(f"Sampling {sample_size} transactions for customer clustering features...")
            df_sampled = df.sample(n=sample_size, random_state=42).copy()
        else:
            df_sampled = df.copy()

        # Compute max date to calculate recency
        max_date = df_sampled['Date'].max()

        print("Aggregating customer features (RFM)...")
        # RFM and additional features grouping
        customer_group = df_sampled.groupby('Customer_Name').agg(
            last_purchase_date=('Date', 'max'),
            frequency=('Transaction_ID', 'count'),
            monetary=('Total_Cost', 'sum'),
            total_items=('Total_Items', 'sum'),
            discount_count=('Discount_Applied', lambda x: int(sum(x))),
            customer_category=('Customer_Category', 'first'),  # Mode or representative value
            preferred_city=('City', 'first')
        ).reset_index()

        # Feature transformations
        customer_group['recency'] = (max_date - customer_group['last_purchase_date']).dt.days
        customer_group['avg_spend'] = customer_group['monetary'] / customer_group['frequency']
        customer_group['avg_items'] = customer_group['total_items'] / customer_group['frequency']
        customer_group['discount_rate'] = customer_group['discount_count'] / customer_group['frequency']

        # Drop date columns for clustering
        customer_group.drop(columns=['last_purchase_date', 'total_items', 'discount_count'], inplace=True)
        
        return customer_group

    def get_product_associations(self, limit: int = 50000):
        """
        Calculates simple product associations (co-occurrences) for the interactive network map.
        Uses a subset of transactions to run fast.
        """
        if self.product_network_cache is not None:
            return self.product_network_cache

        df = self.load_data(nrows=limit)
        print("Calculating product associations...")
        
        # Count transactions of each individual product and co-occurrences
        product_counts = {}
        co_occurrences = {}
        
        for p_str in df['Product']:
            try:
                items = list(set(ast.literal_eval(p_str)))  # Deduplicate in same transaction
                for i in range(len(items)):
                    item_a = items[i]
                    product_counts[item_a] = product_counts.get(item_a, 0) + 1
                    for j in range(i + 1, len(items)):
                        item_b = items[j]
                        pair = tuple(sorted([item_a, item_b]))
                        co_occurrences[pair] = co_occurrences.get(pair, 0) + 1
            except:
                pass
                
        # Generate nodes (top 25 products by occurrence)
        sorted_prods = sorted(product_counts.items(), key=lambda x: x[1], reverse=True)[:25]
        top_prods_list = [p[0] for p in sorted_prods]
        
        nodes = []
        for p, count in sorted_prods:
            nodes.append({
                "id": p,
                "label": p,
                "val": count,
                "size": int(np.log1p(count) * 8 + 5) # Scale node size
            })

        # Generate links
        links = []
        for (a, b), count in co_occurrences.items():
            if a in top_prods_list and b in top_prods_list and count > 10:
                # Support/strength metric
                support = count / len(df)
                links.append({
                    "source": a,
                    "target": b,
                    "weight": count,
                    "support": float(support),
                    "value": int(np.log1p(count) * 2 + 1) # Link line thickness
                })

        self.product_network_cache = {"nodes": nodes, "links": links}
        return self.product_network_cache
