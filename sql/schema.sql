-- =============================================================
-- SUPPLY CHAIN ANALYTICS - RELATIONAL STAR SCHEMA
-- Target Database: SQLite / PostgreSQL
-- =============================================================

-- 1. Dim_Customer
CREATE TABLE IF NOT EXISTS dim_customers (
    customer_id VARCHAR(50) PRIMARY KEY,
    customer_name VARCHAR(100) NOT NULL,
    segment VARCHAR(50),
    city VARCHAR(100),
    state VARCHAR(100),
    region VARCHAR(50) NOT NULL
);

-- 2. Dim_Product
CREATE TABLE IF NOT EXISTS dim_products (
    product_id VARCHAR(50) PRIMARY KEY,
    product_name VARCHAR(150) NOT NULL,
    category VARCHAR(50) NOT NULL,
    unit_cost DECIMAL(10,2) NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    lead_time_days INTEGER
);

-- 3. Dim_Warehouse
CREATE TABLE IF NOT EXISTS dim_warehouses (
    warehouse_id VARCHAR(50) PRIMARY KEY,
    warehouse_name VARCHAR(100) NOT NULL,
    location_city VARCHAR(100) NOT NULL,
    operating_region VARCHAR(50) NOT NULL,
    storage_capacity_sqft INTEGER NOT NULL,
    accuracy_percentage DECIMAL(5,2) DEFAULT 99.0
);

-- 4. Dim_Supplier
CREATE TABLE IF NOT EXISTS dim_suppliers (
    supplier_id VARCHAR(50) PRIMARY KEY,
    supplier_name VARCHAR(150) NOT NULL,
    reliability_rating DECIMAL(3,2),
    location VARCHAR(150)
);

-- 5. Fact_Orders
CREATE TABLE IF NOT EXISTS fact_orders (
    order_id VARCHAR(50) PRIMARY KEY,
    order_date DATE NOT NULL,
    customer_id VARCHAR(50) REFERENCES dim_customers(customer_id),
    product_id VARCHAR(50) REFERENCES dim_products(product_id),
    warehouse_id VARCHAR(50) REFERENCES dim_warehouses(warehouse_id),
    supplier_id VARCHAR(50) REFERENCES dim_suppliers(supplier_id),
    units_ordered INTEGER NOT NULL,
    total_cost DECIMAL(12,2) NOT NULL,
    total_revenue DECIMAL(12,2) NOT NULL,
    shipping_cost DECIMAL(10,2) NOT NULL,
    shipping_mode VARCHAR(50),
    courier_carrier VARCHAR(100),
    transit_days INTEGER,
    delivery_status VARCHAR(50) CHECK (delivery_status IN ('On-Time', 'Delayed', 'In-Transit')),
    delay_reason VARCHAR(100)
);

-- 6. Inventory_Ledger (Transactional Stock Status)
CREATE TABLE IF NOT EXISTS inventory_status (
    inventory_id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id VARCHAR(50) REFERENCES dim_products(product_id),
    warehouse_id VARCHAR(50) REFERENCES dim_warehouses(warehouse_id),
    current_stock_level INTEGER NOT NULL,
    safety_stock_buffer INTEGER NOT NULL,
    reorder_point_level INTEGER NOT NULL,
    last_replenished_date DATE
);
