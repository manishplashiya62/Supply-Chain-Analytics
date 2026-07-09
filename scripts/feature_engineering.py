#!/usr/bin/env python3
"""
Supply Chain Analytics - Feature Engineering Script
Computes derived features and KPI columns from cleaned data.
"""
import pandas as pd
import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROC = os.path.join(BASE, 'data', 'processed')

def engineer_features():
    print("Loading cleaned datasets...")
    orders = pd.read_csv(os.path.join(PROC, 'orders_clean.csv'), parse_dates=['order_date'])
    inventory = pd.read_csv(os.path.join(PROC, 'inventory_clean.csv'))
    delivery = pd.read_csv(os.path.join(PROC, 'delivery_clean.csv'))
    transport = pd.read_csv(os.path.join(PROC, 'transport_cost_clean.csv'))

    # ── Orders Features ──
    orders['order_month'] = orders['order_date'].dt.to_period('M').astype(str)
    orders['order_week'] = orders['order_date'].dt.isocalendar().week.astype(int)
    orders['profit_margin_pct'] = ((orders['revenue'] - orders['cost']) / orders['revenue'] * 100).round(2)
    orders['is_high_value'] = (orders['revenue'] > orders['revenue'].quantile(0.75)).astype(int)
    orders.to_csv(os.path.join(PROC, 'orders_featured.csv'), index=False)
    print(f"  -> orders_featured.csv ({len(orders)} rows, {len(orders.columns)} cols)")

    # ── Inventory Features ──
    inventory['stock_status'] = inventory.apply(
        lambda r: 'Out of Stock' if r['current_stock'] == 0
        else 'Critical' if r['current_stock'] < r['safety_stock']
        else 'Reorder' if r['current_stock'] <= r['reorder_point']
        else 'Overstock' if r['current_stock'] > r['reorder_point'] * 1.8
        else 'Optimal', axis=1)
    inventory['stock_value'] = inventory['current_stock'] * inventory['unit_cost']
    inventory['days_of_supply'] = (inventory['current_stock'] / (inventory['stock_turnover'] + 0.01)).round(1)
    # ABC classification by stock_value
    inventory = inventory.sort_values('stock_value', ascending=False)
    cum = inventory['stock_value'].cumsum() / inventory['stock_value'].sum() * 100
    inventory['abc_class'] = cum.apply(lambda x: 'A' if x <= 70 else ('B' if x <= 90 else 'C'))
    inventory.to_csv(os.path.join(PROC, 'inventory_featured.csv'), index=False)
    print(f"  -> inventory_featured.csv ({len(inventory)} rows, {len(inventory.columns)} cols)")

    # ── Delivery Features ──
    delivery['is_delayed'] = (delivery['status'] == 'Delayed').astype(int)
    delivery['delivery_speed'] = delivery['transit_days'].apply(
        lambda d: 'Express' if d <= 2 else ('Standard' if d <= 5 else 'Slow'))
    delivery.to_csv(os.path.join(PROC, 'delivery_featured.csv'), index=False)
    print(f"  -> delivery_featured.csv ({len(delivery)} rows)")

    # ── Transport Features ──
    transport['cost_per_mile'] = (transport['shipping_cost'] / transport['distance_miles']).round(4)
    transport['fuel_pct'] = (transport['fuel_cost'] / transport['shipping_cost'] * 100).round(1)
    transport.to_csv(os.path.join(PROC, 'transport_featured.csv'), index=False)
    print(f"  -> transport_featured.csv ({len(transport)} rows)")

if __name__ == '__main__':
    print("=" * 50)
    print("FEATURE ENGINEERING PIPELINE")
    print("=" * 50)
    engineer_features()
    print("\n✅ Feature engineering complete!")
