#!/usr/bin/env python3
"""
Supply Chain Analytics - Database Ingestion
Reads cleaned CSV files and loads them into the SQLite database.
"""
import sqlite3, os
import pandas as pd

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE, 'database', 'supply_chain.db')
SCHEMA_PATH = os.path.join(BASE, 'sql', 'schema.sql')
PROC = os.path.join(BASE, 'data', 'processed')

def init_schema():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    with open(SCHEMA_PATH, 'r') as f:
        conn.executescript(f.read())
    conn.commit()
    conn.close()
    print("Schema initialized.")

def load_csv_to_db():
    conn = sqlite3.connect(DB_PATH)
    
    # Customers
    df = pd.read_csv(os.path.join(PROC, 'customers_clean.csv'))
    df[['customer_id','customer_name','segment','city','state','region']].to_sql(
        'dim_customers', conn, if_exists='replace', index=False)
    print(f"  dim_customers: {len(df)} rows")

    # Products
    df = pd.read_csv(os.path.join(PROC, 'products_clean.csv'))
    df[['product_id','product_name','category','unit_cost','unit_price','lead_time_days']].to_sql(
        'dim_products', conn, if_exists='replace', index=False)
    print(f"  dim_products: {len(df)} rows")

    # Warehouses
    df = pd.read_csv(os.path.join(PROC, 'warehouses_clean.csv'))
    df.rename(columns={'city':'location_city','region':'operating_region',
                       'capacity_sqft':'storage_capacity_sqft',
                       'accuracy_pct':'accuracy_percentage'}, inplace=True)
    df[['warehouse_id','warehouse_name','location_city','operating_region',
        'storage_capacity_sqft','accuracy_percentage']].to_sql(
        'dim_warehouses', conn, if_exists='replace', index=False)
    print(f"  dim_warehouses: {len(df)} rows")

    # Suppliers
    df = pd.read_csv(os.path.join(PROC, 'suppliers_clean.csv'))
    df.rename(columns={'location':'location'}, inplace=True)
    df[['supplier_id','supplier_name','reliability_rating','location']].to_sql(
        'dim_suppliers', conn, if_exists='replace', index=False)
    print(f"  dim_suppliers: {len(df)} rows")

    # Inventory
    df = pd.read_csv(os.path.join(PROC, 'inventory_featured.csv'))
    inv = df[['product_id','warehouse_id','current_stock','safety_stock','reorder_point','last_replenished']].copy()
    inv.rename(columns={'current_stock':'current_stock_level','safety_stock':'safety_stock_buffer',
                        'reorder_point':'reorder_point_level','last_replenished':'last_replenished_date'}, inplace=True)
    inv.to_sql('inventory_status', conn, if_exists='replace', index=False)
    print(f"  inventory_status: {len(inv)} rows")

    # Orders (fact table) - merge orders + delivery + transport
    orders = pd.read_csv(os.path.join(PROC, 'orders_featured.csv'))
    delivery = pd.read_csv(os.path.join(PROC, 'delivery_featured.csv'))
    transport = pd.read_csv(os.path.join(PROC, 'transport_featured.csv'))
    shipments = pd.read_csv(os.path.join(PROC, 'shipments_clean.csv'))

    merged = orders.merge(delivery[['order_id','transit_days','status','delay_reason']], on='order_id', how='left')
    merged = merged.merge(transport[['order_id','mode','courier','shipping_cost']], on='order_id', how='left')

    # Map category to supplier_id
    cat_sup = {'Electronics':'SUP-01','Apparel':'SUP-02','Home & Kitchen':'SUP-03','Automotive':'SUP-04'}
    merged['supplier_id'] = merged['category'].map(cat_sup).fillna('SUP-01')

    fact = merged[['order_id','order_date','customer_id','product_id','warehouse_id','supplier_id',
                    'units','cost','revenue','shipping_cost','mode','courier','transit_days',
                    'status','delay_reason']].copy()
    fact.rename(columns={'units':'units_ordered','cost':'total_cost','revenue':'total_revenue',
                         'mode':'shipping_mode','courier':'courier_carrier',
                         'status':'delivery_status'}, inplace=True)
    fact.to_sql('fact_orders', conn, if_exists='replace', index=False)
    print(f"  fact_orders: {len(fact)} rows")

    conn.close()

if __name__ == '__main__':
    print("=" * 50)
    print("DATABASE INGESTION FROM CSV FILES")
    print("=" * 50)
    init_schema()
    load_csv_to_db()
    print("\n✅ SQLite database loaded from CSV data!")
