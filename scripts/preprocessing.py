#!/usr/bin/env python3
"""
Supply Chain Analytics - Preprocessing Script
Standardizes data types, normalizes columns, and prepares data for analysis.
"""
import pandas as pd
import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROC = os.path.join(BASE, 'data', 'processed')

def preprocess():
    print("Preprocessing cleaned datasets...")

    # Standardize orders
    orders = pd.read_csv(os.path.join(PROC, 'orders_clean.csv'))
    orders['order_date'] = pd.to_datetime(orders['order_date'])
    orders['cost'] = orders['cost'].astype(float).round(2)
    orders['revenue'] = orders['revenue'].astype(float).round(2)
    orders['profit'] = (orders['revenue'] - orders['cost']).round(2)
    orders['category'] = orders['category'].str.strip().str.title()
    orders.to_csv(os.path.join(PROC, 'orders_clean.csv'), index=False)
    print(f"  Orders preprocessed: {len(orders)} rows")

    # Standardize inventory
    inv = pd.read_csv(os.path.join(PROC, 'inventory_clean.csv'))
    inv['current_stock'] = inv['current_stock'].astype(int)
    inv['safety_stock'] = inv['safety_stock'].astype(int)
    inv['reorder_point'] = inv['reorder_point'].astype(int)
    inv.to_csv(os.path.join(PROC, 'inventory_clean.csv'), index=False)
    print(f"  Inventory preprocessed: {len(inv)} rows")

    # Standardize transport
    tr = pd.read_csv(os.path.join(PROC, 'transport_cost_clean.csv'))
    tr['shipping_cost'] = tr['shipping_cost'].astype(float).round(2)
    tr['fuel_cost'] = tr['fuel_cost'].astype(float).round(2)
    tr.to_csv(os.path.join(PROC, 'transport_cost_clean.csv'), index=False)
    print(f"  Transport preprocessed: {len(tr)} rows")

if __name__ == '__main__':
    print("=" * 50)
    print("DATA PREPROCESSING PIPELINE")
    print("=" * 50)
    preprocess()
    print("\n✅ Preprocessing complete!")
