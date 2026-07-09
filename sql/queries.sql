-- =============================================================
-- SUPPLY CHAIN ANALYTICS - ANALYTICAL QUERIES
-- Run against supply_chain.db (loaded from CSV pipeline)
-- =============================================================

-- Query 1: Top 10 Best-Selling Products by Revenue & Profit
SELECT 
    p.product_id,
    p.product_name,
    p.category,
    SUM(o.units_ordered) AS total_units_sold,
    ROUND(SUM(o.total_revenue), 2) AS gross_revenue,
    ROUND(SUM(o.total_revenue - o.total_cost), 2) AS total_profit,
    ROUND((SUM(o.total_revenue - o.total_cost) / SUM(o.total_revenue)) * 100, 2) AS profit_margin_pct
FROM fact_orders o
JOIN dim_products p ON o.product_id = p.product_id
GROUP BY p.product_id, p.product_name, p.category
ORDER BY gross_revenue DESC
LIMIT 10;

-- Query 2: Warehouse Utilization & Inventory Summary
SELECT 
    w.warehouse_id, w.warehouse_name, w.location_city,
    w.storage_capacity_sqft,
    SUM(i.current_stock_level) AS total_units_stored,
    ROUND(CAST(SUM(i.current_stock_level) AS FLOAT) / w.storage_capacity_sqft * 150, 1) AS utilization_pct,
    w.accuracy_percentage
FROM dim_warehouses w
JOIN inventory_status i ON w.warehouse_id = i.warehouse_id
GROUP BY w.warehouse_id
ORDER BY utilization_pct DESC;

-- Query 3: Courier Performance - OTD Rate, Avg Cost, Avg Transit
SELECT 
    o.courier_carrier,
    COUNT(o.order_id) AS total_shipments,
    SUM(CASE WHEN o.delivery_status = 'On-Time' THEN 1 ELSE 0 END) AS on_time,
    SUM(CASE WHEN o.delivery_status = 'Delayed' THEN 1 ELSE 0 END) AS delayed,
    ROUND(
        SUM(CASE WHEN o.delivery_status = 'On-Time' THEN 1 ELSE 0 END) * 100.0 / 
        NULLIF(SUM(CASE WHEN o.delivery_status != 'In-Transit' THEN 1 ELSE 0 END), 0), 1
    ) AS otd_rate_pct,
    ROUND(AVG(o.transit_days), 1) AS avg_transit_days,
    ROUND(AVG(o.shipping_cost), 2) AS avg_shipping_cost
FROM fact_orders o
GROUP BY o.courier_carrier
ORDER BY otd_rate_pct DESC;

-- Query 4: Critical Replenishment Alerts
SELECT 
    i.product_id, p.product_name, p.category,
    w.warehouse_name,
    i.current_stock_level, i.safety_stock_buffer, i.reorder_point_level,
    CASE 
        WHEN i.current_stock_level = 0 THEN 'OUT OF STOCK'
        WHEN i.current_stock_level < i.safety_stock_buffer THEN 'CRITICALLY LOW'
        ELSE 'REORDER NEEDED'
    END AS alert_status,
    p.lead_time_days
FROM inventory_status i
JOIN dim_products p ON i.product_id = p.product_id
JOIN dim_warehouses w ON i.warehouse_id = w.warehouse_id
WHERE i.current_stock_level <= i.reorder_point_level
ORDER BY i.current_stock_level ASC;

-- Query 5: Monthly Revenue & Shipment Trend
SELECT 
    substr(o.order_date, 1, 7) AS order_month,
    COUNT(o.order_id) AS total_orders,
    SUM(o.units_ordered) AS total_units,
    ROUND(SUM(o.total_revenue), 2) AS monthly_revenue,
    ROUND(SUM(o.total_revenue - o.total_cost), 2) AS monthly_profit,
    ROUND(SUM(o.shipping_cost), 2) AS monthly_shipping_cost
FROM fact_orders o
GROUP BY order_month
ORDER BY order_month;

-- Query 6: Regional Performance Summary
SELECT 
    w.operating_region AS region,
    COUNT(o.order_id) AS total_orders,
    SUM(o.units_ordered) AS units_sold,
    ROUND(SUM(o.total_revenue), 2) AS revenue,
    ROUND(SUM(o.total_revenue - o.total_cost), 2) AS profit,
    ROUND(AVG(o.transit_days), 1) AS avg_transit,
    ROUND(
        SUM(CASE WHEN o.delivery_status = 'On-Time' THEN 1 ELSE 0 END) * 100.0 / 
        NULLIF(COUNT(CASE WHEN o.delivery_status != 'In-Transit' THEN 1 END), 0), 1
    ) AS otd_pct
FROM fact_orders o
JOIN dim_warehouses w ON o.warehouse_id = w.warehouse_id
GROUP BY region
ORDER BY revenue DESC;

-- Query 7: Shipping Mode Cost Efficiency
SELECT 
    o.shipping_mode,
    COUNT(o.order_id) AS shipments,
    ROUND(AVG(o.shipping_cost), 2) AS avg_cost,
    ROUND(SUM(o.shipping_cost), 2) AS total_cost,
    ROUND(AVG(o.transit_days), 1) AS avg_days
FROM fact_orders o
GROUP BY o.shipping_mode
ORDER BY avg_cost;

-- Query 8: Supplier Delivery Reliability
SELECT 
    s.supplier_name, s.reliability_rating,
    COUNT(o.order_id) AS orders_fulfilled,
    SUM(CASE WHEN o.delivery_status = 'Delayed' THEN 1 ELSE 0 END) AS delays,
    ROUND(
        SUM(CASE WHEN o.delivery_status = 'Delayed' THEN 1 ELSE 0 END) * 100.0 / 
        NULLIF(COUNT(o.order_id), 0), 1
    ) AS delay_pct
FROM fact_orders o
JOIN dim_suppliers s ON o.supplier_id = s.supplier_id
GROUP BY s.supplier_name
ORDER BY delay_pct;

-- Query 9: Delay Root-Cause Analysis
SELECT 
    o.delay_reason,
    COUNT(o.order_id) AS occurrences,
    ROUND(AVG(o.transit_days), 1) AS avg_extra_days,
    ROUND(AVG(o.shipping_cost), 2) AS avg_cost_impact
FROM fact_orders o
WHERE o.delivery_status = 'Delayed' AND o.delay_reason IS NOT NULL AND o.delay_reason != ''
GROUP BY o.delay_reason
ORDER BY occurrences DESC;

-- Query 10: Customer Order Frequency & Value Segmentation
SELECT 
    c.segment,
    COUNT(DISTINCT o.customer_id) AS unique_customers,
    COUNT(o.order_id) AS total_orders,
    ROUND(SUM(o.total_revenue), 2) AS segment_revenue,
    ROUND(AVG(o.total_revenue), 2) AS avg_order_value
FROM fact_orders o
JOIN dim_customers c ON o.customer_id = c.customer_id
GROUP BY c.segment
ORDER BY segment_revenue DESC;
