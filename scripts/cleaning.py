#!/usr/bin/env python3
"""
Supply Chain Analytics - Data Cleaning Script
Reads raw CSVs and produces cleaned/processed versions.
"""
import pandas as pd
import os, sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(BASE, 'data', 'raw')
PROC = os.path.join(BASE, 'data', 'processed')
os.makedirs(PROC, exist_ok=True)

def clean_customers():
    df = pd.read_csv(os.path.join(RAW, 'customers.csv'))
    print(f"Customers raw: {len(df)} rows, nulls:\n{df.isnull().sum()}")
    df.dropna(subset=['customer_name','city'], inplace=True)
    df['email'] = df.apply(lambda r: f"customer{r['customer_id'].split('-')[1]}@email.com"
                           if '@' not in str(r['email']) else r['email'], axis=1)
    df.to_csv(os.path.join(PROC, 'customers_clean.csv'), index=False)
    print(f"Customers cleaned: {len(df)} rows\n")

def clean_orders():
    df = pd.read_csv(os.path.join(RAW, 'orders.csv'))
    print(f"Orders raw: {len(df)} rows, nulls:\n{df.isnull().sum()}")
    df['product_name'].fillna('Unknown', inplace=True)
    df['revenue'] = pd.to_numeric(df['revenue'], errors='coerce').fillna(0)
    df['units'] = df['units'].apply(lambda x: abs(int(x)) if pd.notna(x) else 1)
    df['profit'] = df['revenue'] - df['cost']
    df['order_date'] = pd.to_datetime(df['order_date'])
    df.to_csv(os.path.join(PROC, 'orders_clean.csv'), index=False)
    print(f"Orders cleaned: {len(df)} rows\n")

def clean_inventory():
    df = pd.read_csv(os.path.join(RAW, 'inventory.csv'))
    print(f"Inventory raw: {len(df)} rows, nulls:\n{df.isnull().sum()}")
    df['current_stock'] = pd.to_numeric(df['current_stock'], errors='coerce').fillna(0).astype(int)
    df['unit_cost'] = pd.to_numeric(df['unit_cost'], errors='coerce').fillna(0)
    df.to_csv(os.path.join(PROC, 'inventory_clean.csv'), index=False)
    print(f"Inventory cleaned: {len(df)} rows\n")

def clean_shipments():
    df = pd.read_csv(os.path.join(RAW, 'shipments.csv'))
    df['ship_date'] = pd.to_datetime(df['ship_date'])
    df['expected_delivery'] = pd.to_datetime(df['expected_delivery'])
    df['delay_reason'].fillna('None', inplace=True)
    df.to_csv(os.path.join(PROC, 'shipments_clean.csv'), index=False)
    print(f"Shipments cleaned: {len(df)} rows\n")

def clean_delivery():
    df = pd.read_csv(os.path.join(RAW, 'delivery_status.csv'))
    df['delay_reason'].fillna('None', inplace=True)
    df.to_csv(os.path.join(PROC, 'delivery_clean.csv'), index=False)
    print(f"Delivery cleaned: {len(df)} rows\n")

def clean_transport():
    df = pd.read_csv(os.path.join(RAW, 'transportation_cost.csv'))
    df.to_csv(os.path.join(PROC, 'transport_cost_clean.csv'), index=False)
    print(f"Transport cleaned: {len(df)} rows\n")

def clean_regional():
    df = pd.read_csv(os.path.join(RAW, 'regional_sales.csv'))
    df['order_date'] = pd.to_datetime(df['order_date'])
    df.to_csv(os.path.join(PROC, 'regional_sales_clean.csv'), index=False)
    print(f"Regional sales cleaned: {len(df)} rows\n")

if __name__ == '__main__':
    print("=" * 50)
    print("SUPPLY CHAIN DATA CLEANING PIPELINE")
    print("=" * 50)
    clean_customers()
    clean_orders()
    clean_inventory()
    clean_shipments()
    clean_delivery()
    clean_transport()
    clean_regional()
    print("✅ All datasets cleaned and saved to data/processed/")
