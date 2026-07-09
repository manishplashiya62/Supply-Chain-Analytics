-- =============================================================
-- SUPPLY CHAIN ANALYTICS - SQL VIEWS
-- Precomputed materialized views for dashboard queries
-- =============================================================

-- View 1: Order Summary with Delivery & Transport details
CREATE VIEW IF NOT EXISTS v_order_details AS
SELECT
    o.order_id, o.order_date, o.customer_id,
    p.product_name, p.category,
    w.warehouse_name, w.operating_region as region,
    o.units_ordered, o.total_cost, o.total_revenue,
    (o.total_revenue - o.total_cost) as profit,
    o.shipping_cost, o.shipping_mode, o.courier_carrier,
    o.transit_days, o.delivery_status, o.delay_reason,
    s.supplier_name
FROM fact_orders o
JOIN dim_products p ON o.product_id = p.product_id
JOIN dim_warehouses w ON o.warehouse_id = w.warehouse_id
LEFT JOIN dim_suppliers s ON o.supplier_id = s.supplier_id;

-- View 2: Inventory Health Dashboard
CREATE VIEW IF NOT EXISTS v_inventory_health AS
SELECT
    i.product_id, p.product_name, p.category,
    w.warehouse_name, w.operating_region as region,
    i.current_stock_level, i.safety_stock_buffer, i.reorder_point_level,
    (i.current_stock_level * p.unit_cost) as stock_value,
    CASE
        WHEN i.current_stock_level = 0 THEN 'Out of Stock'
        WHEN i.current_stock_level < i.safety_stock_buffer THEN 'Critical'
        WHEN i.current_stock_level <= i.reorder_point_level THEN 'Reorder'
        WHEN i.current_stock_level > i.reorder_point_level * 1.8 THEN 'Overstock'
        ELSE 'Optimal'
    END as stock_status,
    p.lead_time_days
FROM inventory_status i
JOIN dim_products p ON i.product_id = p.product_id
JOIN dim_warehouses w ON i.warehouse_id = w.warehouse_id;

-- View 3: KPI Summary
CREATE VIEW IF NOT EXISTS v_kpi_summary AS
SELECT
    COUNT(order_id) as total_orders,
    SUM(total_revenue) as total_revenue,
    SUM(total_revenue - total_cost) as total_profit,
    ROUND(AVG(CASE WHEN total_revenue > 0 THEN (total_revenue - total_cost) / total_revenue * 100 END), 2) as avg_margin_pct,
    SUM(CASE WHEN delivery_status = 'On-Time' THEN 1 ELSE 0 END) as on_time_count,
    SUM(CASE WHEN delivery_status = 'Delayed' THEN 1 ELSE 0 END) as delayed_count,
    ROUND(AVG(transit_days), 1) as avg_transit_days,
    SUM(shipping_cost) as total_shipping_cost
FROM fact_orders
WHERE delivery_status != 'In-Transit';

-- View 4: Warehouse Utilization
CREATE VIEW IF NOT EXISTS v_warehouse_utilization AS
SELECT
    w.warehouse_id, w.warehouse_name, w.location_city,
    w.storage_capacity_sqft,
    SUM(i.current_stock_level) as total_units_stored,
    ROUND(CAST(SUM(i.current_stock_level) AS FLOAT) / w.storage_capacity_sqft * 150, 1) as utilization_pct,
    w.accuracy_percentage
FROM dim_warehouses w
JOIN inventory_status i ON w.warehouse_id = i.warehouse_id
GROUP BY w.warehouse_id;
