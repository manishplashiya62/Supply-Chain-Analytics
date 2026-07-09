#!/usr/bin/env python3
"""
Supply Chain Analytics - Dashboard Data Export
Exports processed CSV data as a single JSON file for the HTML dashboard.
"""
import pandas as pd
import json, os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROC = os.path.join(BASE, 'data', 'processed')
OUT = os.path.join(BASE, 'data', 'dashboard_data.json')

def export_dashboard_json():
    print("Loading featured datasets...")
    orders = pd.read_csv(os.path.join(PROC, 'orders_featured.csv'))
    inventory = pd.read_csv(os.path.join(PROC, 'inventory_featured.csv'))
    delivery = pd.read_csv(os.path.join(PROC, 'delivery_featured.csv'))
    transport = pd.read_csv(os.path.join(PROC, 'transport_featured.csv'))
    shipments = pd.read_csv(os.path.join(PROC, 'shipments_clean.csv'))
    warehouses = pd.read_csv(os.path.join(PROC, 'warehouses_clean.csv'))
    products = pd.read_csv(os.path.join(PROC, 'products_clean.csv'))

    # Merge orders with delivery and transport for a unified view
    merged = orders.merge(delivery[['order_id','transit_days','status','delay_reason','satisfaction_score']],
                          on='order_id', how='left')
    merged = merged.merge(transport[['order_id','mode','courier','distance_miles','shipping_cost','fuel_cost']],
                          on='order_id', how='left')
    merged = merged.merge(shipments[['order_id','ship_date','expected_delivery']],
                          on='order_id', how='left')

    dashboard = {
        'orders': merged.fillna('').to_dict(orient='records'),
        'inventory': inventory.fillna('').to_dict(orient='records'),
        'warehouses': warehouses.fillna('').to_dict(orient='records'),
        'products': products.fillna('').to_dict(orient='records'),
        'generated_at': pd.Timestamp.now().isoformat()
    }

    with open(OUT, 'w') as f:
        json.dump(dashboard, f, default=str)

    size_kb = os.path.getsize(OUT) / 1024
    print(f"  -> dashboard_data.json ({size_kb:.1f} KB)")
    print(f"     Orders: {len(dashboard['orders'])}")
    print(f"     Inventory: {len(dashboard['inventory'])}")
    print(f"     Warehouses: {len(dashboard['warehouses'])}")
    print(f"     Products: {len(dashboard['products'])}")

if __name__ == '__main__':
    print("=" * 50)
    print("DASHBOARD DATA EXPORT")
    print("=" * 50)
    export_dashboard_json()
    print("\n✅ Dashboard JSON exported to data/dashboard_data.json")
