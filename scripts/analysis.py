#!/usr/bin/env python3
"""
Supply Chain Analytics - KPI Analysis Script
Computes all business KPIs and prints a formatted report.
"""
import pandas as pd
import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROC = os.path.join(BASE, 'data', 'processed')

def run_analysis():
    orders = pd.read_csv(os.path.join(PROC, 'orders_featured.csv'), parse_dates=['order_date'])
    inventory = pd.read_csv(os.path.join(PROC, 'inventory_featured.csv'))
    delivery = pd.read_csv(os.path.join(PROC, 'delivery_featured.csv'))
    transport = pd.read_csv(os.path.join(PROC, 'transport_featured.csv'))

    print("\n" + "=" * 60)
    print("        SUPPLY CHAIN KPI REPORT")
    print("=" * 60)

    # Revenue & Order KPIs
    total_orders = len(orders)
    total_revenue = orders['revenue'].sum()
    total_profit = orders['profit'].sum()
    avg_margin = orders['profit_margin_pct'].mean()
    print(f"\n📦 Total Orders:         {total_orders}")
    print(f"💰 Total Revenue:        ${total_revenue:,.2f}")
    print(f"📈 Total Profit:         ${total_profit:,.2f}")
    print(f"📊 Avg Profit Margin:    {avg_margin:.1f}%")

    # Inventory KPIs
    inv_value = inventory['stock_value'].sum()
    stockout_rate = (inventory['stock_status'] == 'Out of Stock').sum() / len(inventory) * 100
    overstock_rate = (inventory['stock_status'] == 'Overstock').sum() / len(inventory) * 100
    print(f"\n🏪 Inventory Value:      ${inv_value:,.2f}")
    print(f"🚫 Stock-Out Rate:       {stockout_rate:.1f}%")
    print(f"📦 Overstock Rate:       {overstock_rate:.1f}%")

    # Delivery KPIs
    completed = delivery[delivery['status'] != 'In-Transit']
    otd_rate = (completed['status'] == 'On-Time').sum() / len(completed) * 100 if len(completed) > 0 else 0
    avg_transit = completed['transit_days'].mean()
    delayed = (delivery['status'] == 'Delayed').sum()
    avg_sat = delivery['satisfaction_score'].mean()
    print(f"\n🚚 On-Time Delivery:     {otd_rate:.1f}%")
    print(f"📅 Avg Transit Days:     {avg_transit:.1f}")
    print(f"⏰ Delayed Shipments:    {delayed}")
    print(f"⭐ Avg Satisfaction:     {avg_sat:.1f}/5.0")

    # Logistics KPIs
    total_ship_cost = transport['shipping_cost'].sum()
    total_units = orders['units'].sum()
    cpu = total_ship_cost / total_units if total_units > 0 else 0
    print(f"\n🚛 Total Shipping Cost:  ${total_ship_cost:,.2f}")
    print(f"💵 Cost per Unit:        ${cpu:.2f}")

    # Top 5 products
    top = orders.groupby('product_name')['revenue'].sum().nlargest(5)
    print(f"\n🏆 Top 5 Products by Revenue:")
    for name, rev in top.items():
        print(f"   {name}: ${rev:,.2f}")

    # Regional summary
    print(f"\n🌍 Regional Performance:")
    for region, grp in orders.groupby('region'):
        print(f"   {region}: {len(grp)} orders, ${grp['revenue'].sum():,.2f} revenue")

    print("\n" + "=" * 60)

if __name__ == '__main__':
    run_analysis()
