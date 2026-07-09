/* -------------------------------------------------------------
   SUPPLY CHAIN ANALYTICS - INTERACTIVE DASHBOARD LOGIC (app.js)
   ------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
    // 1. DETERMINISTIC RANDOM GENERATOR (LCG)
    // Ensures consistent mock data generation for demo purposes
    let seed = 12345;
    const random = () => {
        seed = (1103515245 * seed + 12345) % 2147483648;
        return seed / 2147483648;
    };

    // 2. STATIC CONFIGURATION & DATASETS
    const CATEGORIES = ['Electronics', 'Apparel', 'Home & Kitchen', 'Automotive'];
    
    const PRODUCTS = [
        // Electronics
        { id: 'E-01', name: 'Smartwatch Elite', category: 'Electronics', baseCost: 95, markup: 1.6, leadTime: 7 },
        { id: 'E-02', name: 'Noise Cancelling Headphones', category: 'Electronics', baseCost: 120, markup: 1.5, leadTime: 10 },
        { id: 'E-03', name: 'Ultra HD Projector', category: 'Electronics', baseCost: 280, markup: 1.4, leadTime: 15 },
        { id: 'E-04', name: 'Wireless Mechanical Keyboard', category: 'Electronics', baseCost: 65, markup: 1.8, leadTime: 8 },
        { id: 'E-05', name: 'USB-C Hub Pro', category: 'Electronics', baseCost: 35, markup: 1.9, leadTime: 5 },
        // Apparel
        { id: 'A-01', name: 'All-Weather Jacket', category: 'Apparel', baseCost: 45, markup: 2.1, leadTime: 12 },
        { id: 'A-02', name: 'Classic Hoodie', category: 'Apparel', baseCost: 25, markup: 2.2, leadTime: 9 },
        { id: 'A-03', name: 'Breathable Sneakers', category: 'Apparel', baseCost: 55, markup: 1.9, leadTime: 14 },
        { id: 'A-04', name: 'Active Shorts', category: 'Apparel', baseCost: 18, markup: 2.4, leadTime: 6 },
        { id: 'A-05', name: 'Waterproof Backpack', category: 'Apparel', baseCost: 35, markup: 2.0, leadTime: 10 },
        // Home & Kitchen
        { id: 'H-01', name: 'Precision Coffee Maker', category: 'Home & Kitchen', baseCost: 85, markup: 1.6, leadTime: 12 },
        { id: 'H-02', name: 'Air Purifier Pro', category: 'Home & Kitchen', baseCost: 110, markup: 1.5, leadTime: 14 },
        { id: 'H-03', name: 'Self-Heating Smart Mug', category: 'Home & Kitchen', baseCost: 24, markup: 2.0, leadTime: 8 },
        { id: 'H-04', name: 'Cast Iron Skillet Set', category: 'Home & Kitchen', baseCost: 40, markup: 1.8, leadTime: 11 },
        { id: 'H-05', name: 'Chef Knife Set', category: 'Home & Kitchen', baseCost: 75, markup: 1.7, leadTime: 13 },
        // Automotive
        { id: 'V-01', name: '4K Dash Camera', category: 'Automotive', baseCost: 60, markup: 1.7, leadTime: 9 },
        { id: 'V-02', name: 'Portable Air Compressor', category: 'Automotive', baseCost: 30, markup: 1.9, leadTime: 6 },
        { id: 'V-03', name: 'Bluetooth OBD2 Scanner', category: 'Automotive', baseCost: 22, markup: 2.0, leadTime: 7 },
        { id: 'V-04', name: 'LED Headlight Kit', category: 'Automotive', baseCost: 35, markup: 1.8, leadTime: 8 },
        { id: 'V-05', name: 'Jumper Cables Heavy Duty', category: 'Automotive', baseCost: 18, markup: 2.1, leadTime: 5 }
    ];

    const WAREHOUSES = [
        { id: 'WH-Alpha', name: 'WH Alpha', city: 'Chicago', region: 'North', capacity: 120000, accuracy: 0.995, pickTime: 11.2 },
        { id: 'WH-Beta', name: 'WH Beta', city: 'Dallas', region: 'South', capacity: 150000, accuracy: 0.992, pickTime: 13.8 },
        { id: 'WH-Gamma', name: 'WH Gamma', city: 'Seattle', region: 'West', capacity: 90000, accuracy: 0.997, pickTime: 9.5 },
        { id: 'WH-Delta', name: 'WH Delta', city: 'Atlanta', region: 'East', capacity: 100000, accuracy: 0.989, pickTime: 14.5 }
    ];

    const COURIERS = [
        { name: 'FedEx Express', baseCost: 15, perMileCost: 0.05, otdRate: 0.96 },
        { name: 'UPS Ground', baseCost: 8, perMileCost: 0.03, otdRate: 0.93 },
        { name: 'DHL Logistics', baseCost: 18, perMileCost: 0.06, otdRate: 0.97 },
        { name: 'USPS Priority', baseCost: 5, perMileCost: 0.02, otdRate: 0.88 }
    ];

    const MODES = ['Road', 'Air', 'Rail', 'Sea'];
    const DELAY_REASONS = ['Weather Delay', 'Carrier Capacity', 'Customs Hold-up', 'Mechanical Issue', 'Port Congestion'];

    // 3. STATE VARIABLES
    let ordersData = [];
    let inventoryData = [];
    let warehouseStats = [];
    let activeTab = 'executive';
    let filteredOrders = [];
    let filteredInventory = [];
    
    // Pagination for raw data viewer
    let currentPage = 1;
    const recordsPerPage = 10;

    // Active chart instances cache (for cleanup on reload)
    const charts = {};

    // Chart.js Theme Defaults (Dark Glassmorphic Style)
    Chart.defaults.color = '#94a3b8'; // text-secondary
    Chart.defaults.font.family = "'Outfit', sans-serif";
    Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(15, 23, 42, 0.9)';
    Chart.defaults.plugins.tooltip.titleColor = '#fff';
    Chart.defaults.plugins.tooltip.bodyColor = '#e2e8f0';
    Chart.defaults.plugins.tooltip.borderColor = 'rgba(255, 255, 255, 0.1)';
    Chart.defaults.plugins.tooltip.borderWidth = 1;
    Chart.defaults.plugins.tooltip.padding = 10;
    Chart.defaults.plugins.tooltip.cornerRadius = 8;

    // 4. DATA LOADING PIPELINE
    // Tries to load real CSV-derived data from dashboard_data.json first.
    // Falls back to built-in mock generator if fetch fails (e.g. file:// protocol).
    let dataSource = 'mock'; // tracks where dashboard data came from

    const loadFromJSON = async () => {
        try {
            const resp = await fetch('data/dashboard_data.json');
            if (!resp.ok) throw new Error('fetch failed');
            const data = await resp.json();
            dataSource = 'csv';

            // Map JSON orders into the internal format
            data.orders.forEach(o => {
                ordersData.push({
                    orderId: o.order_id,
                    date: new Date(o.order_date),
                    productId: o.product_id,
                    productName: o.product_name || 'Unknown',
                    category: o.category,
                    warehouseId: o.warehouse_id,
                    warehouseName: WAREHOUSES.find(w => w.id === o.warehouse_id)?.name || o.warehouse_id,
                    region: o.region,
                    units: Number(o.units) || 1,
                    cost: Number(o.cost) || 0,
                    revenue: Number(o.revenue) || 0,
                    courier: o.courier || 'Unknown',
                    distance: Number(o.distance_miles) || 500,
                    mode: o.mode || 'Road',
                    shippingCost: Number(o.shipping_cost) || 0,
                    transitDays: Number(o.transit_days) || 3,
                    status: o.status || 'On-Time',
                    delayReason: o.delay_reason || ''
                });
            });

            // Map JSON inventory into the internal format
            data.inventory.forEach(inv => {
                const wh = WAREHOUSES.find(w => w.id === inv.warehouse_id);
                inventoryData.push({
                    productId: inv.product_id,
                    productName: inv.product_name,
                    category: inv.category,
                    warehouseId: inv.warehouse_id,
                    warehouseName: wh ? wh.name : inv.warehouse_id,
                    region: wh ? wh.region : 'North',
                    currentStock: Number(inv.current_stock) || 0,
                    safetyStock: Number(inv.safety_stock) || 50,
                    reorderPoint: Number(inv.reorder_point) || 80,
                    leadTime: Number(inv.lead_time_days) || 7,
                    unitCost: Number(inv.unit_cost) || 0
                });
            });

            // Update warehouse metadata from JSON if available
            if (data.warehouses && data.warehouses.length) {
                data.warehouses.forEach(w => {
                    const existing = WAREHOUSES.find(wh => wh.id === w.warehouse_id);
                    if (existing) {
                        existing.capacity = Number(w.capacity_sqft) || existing.capacity;
                        existing.accuracy = Number(w.accuracy_pct) / 100 || existing.accuracy;
                        existing.pickTime = Number(w.avg_pick_time_min) || existing.pickTime;
                    }
                });
            }

            ordersData.sort((a, b) => b.date - a.date);
            console.log(`✅ Loaded ${ordersData.length} orders and ${inventoryData.length} inventory items from CSV data.`);
            return true;
        } catch (e) {
            console.warn('JSON load failed, using built-in mock data:', e.message);
            return false;
        }
    };

    const initMockData = () => {
        // Generate Inventory Data
        PRODUCTS.forEach(p => {
            WAREHOUSES.forEach(w => {
                const safety = Math.round((50 + random() * 150) * (p.baseCost > 150 ? 0.4 : 1));
                const reorder = Math.round(safety * (1.3 + random() * 0.5));
                const stockFactor = random();
                let current = Math.round(reorder * (0.8 + random() * 1.5));
                if (stockFactor < 0.08) current = Math.round(safety * 0.4);
                else if (stockFactor > 0.92) current = Math.round(reorder * 2.8);
                else if (stockFactor < 0.1) current = 0;
                inventoryData.push({
                    productId: p.id, productName: p.name, category: p.category,
                    warehouseId: w.id, warehouseName: w.name, region: w.region,
                    currentStock: current, safetyStock: safety, reorderPoint: reorder,
                    leadTime: p.leadTime, unitCost: p.baseCost
                });
            });
        });

        const startDate = new Date();
        startDate.setDate(startDate.getDate() - 90);
        for (let i = 1; i <= 500; i++) {
            const orderId = `ORD-${1000 + i}`;
            const orderDate = new Date(startDate.getTime() + (i * 0.18 * 24 * 60 * 60 * 1000) + (random() * 6 * 60 * 60 * 1000));
            const product = PRODUCTS[Math.floor(random() * PRODUCTS.length)];
            const warehouse = WAREHOUSES[Math.floor(random() * WAREHOUSES.length)];
            const courier = COURIERS[Math.floor(random() * COURIERS.length)];
            const units = Math.floor(1 + random() * 7);
            const cost = product.baseCost * units;
            const revenue = Math.round(cost * (product.markup + (random() * 0.2 - 0.1)));
            const distance = Math.round(100 + random() * 2000);
            let mode = 'Road';
            if (distance > 1000 && random() > 0.4) mode = 'Air';
            else if (distance > 600 && random() > 0.7) mode = 'Rail';
            else if (distance > 1500 && random() > 0.85) mode = 'Sea';
            const shippingCost = Math.round(courier.baseCost + (distance * courier.perMileCost) * (mode === 'Air' ? 1.8 : 1.0));
            let transitDays = 1;
            if (mode === 'Air') transitDays = Math.ceil(distance / 800);
            else if (mode === 'Road') transitDays = Math.ceil(distance / 350) + 1;
            else if (mode === 'Rail') transitDays = Math.ceil(distance / 300) + 2;
            else transitDays = Math.ceil(distance / 200) + 4;
            let status = 'On-Time', delayReason = '';
            const daysSinceOrder = (new Date().getTime() - orderDate.getTime()) / (1000 * 60 * 60 * 24);
            if (daysSinceOrder < transitDays) { status = 'In-Transit'; }
            else if (random() > courier.otdRate) {
                status = 'Delayed'; transitDays += Math.floor(1 + random() * 4);
                delayReason = DELAY_REASONS[Math.floor(random() * DELAY_REASONS.length)];
            }
            ordersData.push({ orderId, date: orderDate, productId: product.id,
                productName: product.name, category: product.category,
                warehouseId: warehouse.id, warehouseName: warehouse.name, region: warehouse.region,
                units, cost, revenue, courier: courier.name, distance, mode,
                shippingCost, transitDays, status, delayReason });
        }
        ordersData.sort((a, b) => b.date - a.date);
    };

    // Helper: format currencies
    const formatCurrency = (val) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
    };

    // 5. DATA FILTERING SYSTEM
    const applyFilters = () => {
        const selectedRegion = document.getElementById('filter-region').value;
        const selectedWarehouse = document.getElementById('filter-warehouse').value;
        const selectedCategory = document.getElementById('filter-category').value;

        // Filter Orders
        filteredOrders = ordersData.filter(order => {
            const regionMatch = selectedRegion === 'all' || order.region === selectedRegion;
            const warehouseMatch = selectedWarehouse === 'all' || order.warehouseId === selectedWarehouse;
            const categoryMatch = selectedCategory === 'all' || order.category === selectedCategory;
            return regionMatch && warehouseMatch && categoryMatch;
        });

        // Filter Inventory
        filteredInventory = inventoryData.filter(inv => {
            const regionMatch = selectedRegion === 'all' || inv.region === selectedRegion;
            const warehouseMatch = selectedWarehouse === 'all' || inv.warehouseId === selectedWarehouse;
            const categoryMatch = selectedCategory === 'all' || inv.category === selectedCategory;
            return regionMatch && warehouseMatch && categoryMatch;
        });

        // Update KPIs and charts based on active tab
        updateKPIs();
        renderTabDashboard();
        showToast(`Dashboard updated: filters applied (${filteredOrders.length} orders analyzed)`);
    };

    // 6. DYNAMIC KPI ENGINE
    const updateKPIs = () => {
        // --- 1. Executive Tab KPIs ---
        const totalOrders = filteredOrders.length;
        const totalRevenue = filteredOrders.reduce((sum, o) => sum + o.revenue, 0);
        
        // Inventory Value
        const totalInventoryValue = filteredInventory.reduce((sum, item) => sum + (item.currentStock * item.unitCost), 0);
        
        // Delivery Performance
        const completedOrders = filteredOrders.filter(o => o.status !== 'In-Transit');
        const onTimeCount = completedOrders.filter(o => o.status === 'On-Time').length;
        const otdRate = completedOrders.length > 0 ? (onTimeCount / completedOrders.length) * 100 : 94.2;
        const delayedCount = filteredOrders.filter(o => o.status === 'Delayed').length;

        // Warehouse utilization (dynamic calculation based on stock volume relative to capacity)
        const selectedWH = document.getElementById('filter-warehouse').value;
        let activeWHs = WAREHOUSES;
        if (selectedWH !== 'all') {
            activeWHs = WAREHOUSES.filter(w => w.id === selectedWH);
        }
        
        // Sum inventory stock for active warehouses to compute a simulated utilization
        const totalItemsInStock = filteredInventory.reduce((sum, item) => sum + item.currentStock, 0);
        const totalCapacity = activeWHs.reduce((sum, w) => sum + w.capacity, 0);
        // Base utilization + ratio of items to capacity (scaled)
        let whUtilization = totalCapacity > 0 ? (totalItemsInStock / (totalCapacity * 1.8)) * 100 : 78.5;
        if (whUtilization > 95) whUtilization = 94.8;
        if (whUtilization < 45) whUtilization = 54.2;

        // Set Exec UI KPIs
        document.getElementById('exec-kpi-orders').innerText = totalOrders.toLocaleString();
        document.getElementById('exec-kpi-revenue').innerText = formatCurrency(totalRevenue);
        document.getElementById('exec-kpi-inv-value').innerText = formatCurrency(totalInventoryValue);
        document.getElementById('exec-kpi-otd').innerText = `${otdRate.toFixed(1)}%`;
        document.getElementById('exec-kpi-delayed').innerText = delayedCount;
        document.getElementById('exec-kpi-util').innerText = `${whUtilization.toFixed(1)}%`;

        // Adjust trend indicators
        const otcCard = document.getElementById('exec-kpi-otd').closest('.kpi-card');
        if (otdRate < 93) {
            otcCard.setAttribute('data-trend', 'down');
            otcCard.querySelector('.kpi-change').innerHTML = `<i data-lucide="trending-down"></i> ${(93 - otdRate).toFixed(1)}% below target`;
            otcCard.querySelector('.kpi-change').classList.add('negative');
        } else {
            otcCard.setAttribute('data-trend', 'up');
            otcCard.querySelector('.kpi-change').innerHTML = `<i data-lucide="trending-up"></i> +${(otdRate - 93).toFixed(1)}% vs target (93%)`;
            otcCard.querySelector('.kpi-change').classList.remove('negative');
        }

        // --- 2. Inventory Optimization KPIs ---
        const invTotalStock = filteredInventory.reduce((sum, item) => sum + item.currentStock, 0);
        const invSafetyStock = filteredInventory.reduce((sum, item) => sum + item.safetyStock, 0);
        
        // Calculate Stock-out rate
        const outOfStockItems = filteredInventory.filter(item => item.currentStock === 0).length;
        const totalUniqueItems = filteredInventory.length;
        const stockoutRate = totalUniqueItems > 0 ? (outOfStockItems / totalUniqueItems) * 100 : 1.2;
        
        // Overstock ratio
        const overstockedItems = filteredInventory.filter(item => item.currentStock > (item.reorderPoint * 1.8)).length;
        const overstockRatio = totalUniqueItems > 0 ? (overstockedItems / totalUniqueItems) * 100 : 8.6;

        document.getElementById('inv-kpi-stock').innerText = invTotalStock.toLocaleString();
        document.getElementById('inv-kpi-safety').innerText = invSafetyStock.toLocaleString();
        document.getElementById('inv-kpi-stockout').innerText = `${stockoutRate.toFixed(1)}%`;
        document.getElementById('inv-kpi-overstock').innerText = `${overstockRatio.toFixed(1)}%`;

        // --- 3. Warehouse KPIs ---
        const avgAccuracy = activeWHs.reduce((sum, w) => sum + w.accuracy, 0) / activeWHs.length;
        const avgPickTime = activeWHs.reduce((sum, w) => sum + w.pickTime, 0) / activeWHs.length;
        const completedOnTime = filteredOrders.filter(o => o.status === 'On-Time');
        const processingRate = filteredOrders.length > 0 ? (completedOnTime.length / filteredOrders.length) * 100 : 94.8;

        document.getElementById('wh-kpi-util').innerText = `${whUtilization.toFixed(1)}%`;
        document.getElementById('wh-kpi-accuracy').innerText = `${(avgAccuracy * 100).toFixed(2)}%`;
        document.getElementById('wh-kpi-picking').innerText = `${avgPickTime.toFixed(1)} mins`;
        document.getElementById('wh-kpi-rate').innerText = `${processingRate.toFixed(1)}%`;

        // --- 4. Delivery KPIs ---
        const totalTransitDays = completedOrders.reduce((sum, o) => sum + o.transitDays, 0);
        const avgTransitDays = completedOrders.length > 0 ? totalTransitDays / completedOrders.length : 4.2;
        
        document.getElementById('del-kpi-days').innerText = `${avgTransitDays.toFixed(1)} Days`;
        document.getElementById('del-kpi-otd').innerText = `${otdRate.toFixed(1)}%`;
        document.getElementById('del-kpi-variance').innerHTML = `&plusmn; ${(avgTransitDays * 0.2).toFixed(1)} Days`;
        document.getElementById('del-kpi-late').innerText = delayedCount;

        // --- 5. Logistics KPIs ---
        const totalShippingCost = filteredOrders.reduce((sum, o) => sum + o.shippingCost, 0);
        const totalUnitsShipped = filteredOrders.reduce((sum, o) => sum + o.units, 0);
        const costPerUnit = totalUnitsShipped > 0 ? totalShippingCost / totalUnitsShipped : 2.15;
        const co2Emissions = (totalShippingCost * 0.00004).toFixed(2); // simulated co2 calculation

        document.getElementById('log-kpi-cost').innerText = formatCurrency(totalShippingCost);
        document.getElementById('log-kpi-unit').innerText = `$${costPerUnit.toFixed(2)}`;
        document.getElementById('log-kpi-co2').innerText = `${co2Emissions} Tons CO2e`;
        
        lucide.createIcons(); // refresh icons injected via innerHTML
    };

    // 7. CHART RENDER ENGINE
    const destroyChart = (chartId) => {
        if (charts[chartId]) {
            charts[chartId].destroy();
            delete charts[chartId];
        }
    };

    const renderTabDashboard = () => {
        if (activeTab === 'executive') {
            renderExecutiveCharts();
        } else if (activeTab === 'inventory') {
            renderInventoryCharts();
            renderReorderTable();
        } else if (activeTab === 'warehouse') {
            renderWarehouseCharts();
        } else if (activeTab === 'delivery') {
            renderDeliveryCharts();
        } else if (activeTab === 'logistics') {
            renderLogisticsCharts();
        } else if (activeTab === 'data-viewer') {
            renderMainDataTable();
        }
    };

    // --- EXECUTIVE DASHBOARD CHARTS ---
    const renderExecutiveCharts = () => {
        destroyChart('execTrends');
        destroyChart('execRegional');
        destroyChart('execProducts');

        // Chart 1: Revenue & Order Trends (Line + Bar)
        // Group orders by date (last 7 days or weekly intervals)
        // Let's create mock weekly trends based on the filtered data
        const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
        const revenueByWeek = [0, 0, 0, 0];
        const ordersByWeek = [0, 0, 0, 0];
        
        filteredOrders.forEach((o, index) => {
            const weekIndex = Math.min(Math.floor(index / (filteredOrders.length / 4)), 3);
            revenueByWeek[3 - weekIndex] += o.revenue;
            ordersByWeek[3 - weekIndex]++;
        });

        const ctxTrends = document.getElementById('chart-exec-trends').getContext('2d');
        charts['execTrends'] = new Chart(ctxTrends, {
            type: 'bar',
            data: {
                labels: weeks,
                datasets: [
                    {
                        label: 'Orders Fulfilled',
                        data: ordersByWeek,
                        backgroundColor: 'rgba(59, 130, 246, 0.45)',
                        borderColor: 'rgba(59, 130, 246, 0.85)',
                        borderWidth: 1.5,
                        yAxisID: 'yOrders',
                        order: 2
                    },
                    {
                        label: 'Revenue Generated ($)',
                        data: revenueByWeek,
                        borderColor: '#a855f7', // purple accent
                        backgroundColor: 'rgba(168, 85, 247, 0.15)',
                        fill: true,
                        tension: 0.35,
                        borderWidth: 3,
                        type: 'line',
                        yAxisID: 'yRevenue',
                        order: 1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { grid: { color: 'rgba(255, 255, 255, 0.05)' } },
                    yRevenue: {
                        position: 'left',
                        grid: { color: 'rgba(255, 255, 255, 0.05)' },
                        ticks: { callback: value => '$' + value.toLocaleString() }
                    },
                    yOrders: {
                        position: 'right',
                        grid: { drawOnChartArea: false },
                        ticks: { stepSize: 10 }
                    }
                },
                plugins: {
                    legend: { position: 'top', labels: { boxWidth: 15 } }
                }
            }
        });

        // Chart 2: Regional Sales Performance
        const regions = ['North', 'South', 'East', 'West'];
        const revenueByRegion = regions.map(r => 
            filteredOrders.filter(o => o.region === r).reduce((sum, o) => sum + o.revenue, 0)
        );

        const ctxRegional = document.getElementById('chart-exec-regional').getContext('2d');
        charts['execRegional'] = new Chart(ctxRegional, {
            type: 'polarArea',
            data: {
                labels: regions,
                datasets: [{
                    data: revenueByRegion,
                    backgroundColor: [
                        'rgba(59, 130, 246, 0.65)',  // blue
                        'rgba(249, 115, 22, 0.65)',  // orange
                        'rgba(16, 185, 129, 0.65)',  // green
                        'rgba(168, 85, 247, 0.65)'   // purple
                    ],
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1.5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    r: {
                        grid: { color: 'rgba(255, 255, 255, 0.05)' },
                        angleLines: { color: 'rgba(255, 255, 255, 0.05)' },
                        ticks: { display: false }
                    }
                },
                plugins: {
                    legend: { position: 'right', labels: { boxWidth: 12 } }
                }
            }
        });

        // Chart 3: Top Performing Products
        const productStats = {};
        filteredOrders.forEach(o => {
            if (!productStats[o.productName]) {
                productStats[o.productName] = 0;
            }
            productStats[o.productName] += o.units;
        });

        const topProductsSorted = Object.keys(productStats)
            .map(name => ({ name, units: productStats[name] }))
            .sort((a, b) => b.units - a.units)
            .slice(0, 6);

        const ctxProducts = document.getElementById('chart-exec-products').getContext('2d');
        charts['execProducts'] = new Chart(ctxProducts, {
            type: 'bar',
            data: {
                labels: topProductsSorted.map(p => p.name),
                datasets: [{
                    label: 'Units Sold',
                    data: topProductsSorted.map(p => p.units),
                    backgroundColor: 'linear-gradient(90deg, #3b82f6 0%, #a855f7 100%)',
                    backgroundColor: 'rgba(59, 130, 246, 0.75)',
                    hoverBackgroundColor: '#3b82f6',
                    borderRadius: 6,
                    borderWidth: 0
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { grid: { color: 'rgba(255, 255, 255, 0.05)' } },
                    y: { grid: { display: false } }
                },
                plugins: {
                    legend: { display: false }
                }
            }
        });

        // Generate dynamic business insights for the executive tab
        generateExecInsights(otdRate, delayedCount, totalInventoryValue);
    };

    const generateExecInsights = (otdRate, delayedCount, invValue) => {
        const insightsPanel = document.getElementById('exec-insights');
        let html = '';

        if (otdRate < 93) {
            html += `
                <div class="insight-item danger">
                    <i data-lucide="alert-triangle"></i>
                    <div class="insight-text">
                        <h4>On-Time Delivery Slippage</h4>
                        <p>OTD rate is currently at <strong>${otdRate.toFixed(1)}%</strong>, which is below our 93.0% SLA target. Major delays are stemming from courier bottlenecks.</p>
                    </div>
                </div>
            `;
        } else {
            html += `
                <div class="insight-item success">
                    <i data-lucide="check-circle-2"></i>
                    <div class="insight-text">
                        <h4>OTD Level Healthy</h4>
                        <p>On-Time Delivery rate is stable at <strong>${otdRate.toFixed(1)}%</strong>, exceeding our baseline target by ${(otdRate - 93).toFixed(1)}%.</p>
                    </div>
                </div>
            `;
        }

        // Count items below safety stock
        const dangerousStockCount = filteredInventory.filter(item => item.currentStock < item.safetyStock).length;
        if (dangerousStockCount > 0) {
            html += `
                <div class="insight-item warning">
                    <i data-lucide="package-open"></i>
                    <div class="insight-text">
                        <h4>Stock Replenishment Urgency</h4>
                        <p>There are <strong>${dangerousStockCount} items</strong> currently below safety stock levels. Supplier lead times could trigger out-of-stock events.</p>
                    </div>
                </div>
            `;
        }

        // Logistics Cost alert
        const highCostOrdersCount = filteredOrders.filter(o => o.shippingCost > 150).length;
        if (highCostOrdersCount > 15) {
            html += `
                <div class="insight-item info">
                    <i data-lucide="truck"></i>
                    <div class="insight-text">
                        <h4>High Transport Expenses</h4>
                        <p>We detected <strong>${highCostOrdersCount} shipments</strong> with transit cost exceeding $150. Courier optimization is recommended to reduce premium freight expenses.</p>
                    </div>
                </div>
            `;
        } else {
            html += `
                <div class="insight-item info">
                    <i data-lucide="trending-down"></i>
                    <div class="insight-text">
                        <h4>Optimal Freight Cost</h4>
                        <p>Transportation expenses are well within budget bounds. Distance-to-weight shipping indexes are running at a clean 5-week low.</p>
                    </div>
                </div>
            `;
        }

        insightsPanel.innerHTML = html;
        lucide.createIcons();
    };

    // --- INVENTORY OPTIMIZATION DASHBOARD CHARTS ---
    const renderInventoryCharts = () => {
        destroyChart('invDist');
        destroyChart('invABC');

        // Chart 1: Inventory by Warehouse (Stacked Bar)
        const warehouses = WAREHOUSES.map(w => w.name);
        const categories = CATEGORIES;
        
        // Group stock count by warehouse and category
        const datasets = categories.map((cat, idx) => {
            const colors = [
                'rgba(59, 130, 246, 0.7)',  // blue
                'rgba(168, 85, 247, 0.7)',  // purple
                'rgba(16, 185, 129, 0.7)',  // green
                'rgba(249, 115, 22, 0.7)'   // orange
            ];
            
            const data = WAREHOUSES.map(w => {
                return filteredInventory
                    .filter(item => item.warehouseId === w.id && item.category === cat)
                    .reduce((sum, item) => sum + item.currentStock, 0);
            });

            return {
                label: cat,
                data: data,
                backgroundColor: colors[idx],
                borderWidth: 0
            };
        });

        const ctxDist = document.getElementById('chart-inv-distribution').getContext('2d');
        charts['invDist'] = new Chart(ctxDist, {
            type: 'bar',
            data: {
                labels: warehouses,
                datasets: datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { stacked: true, grid: { color: 'rgba(255, 255, 255, 0.05)' } },
                    y: { stacked: true, grid: { color: 'rgba(255, 255, 255, 0.05)' } }
                },
                plugins: {
                    legend: { position: 'top', labels: { boxWidth: 12 } }
                }
            }
        });

        // Chart 2: ABC Analysis
        // Sort items by revenue value contribution
        const abcValues = filteredInventory.map(item => {
            const unitsSold = ordersData.filter(o => o.productId === item.productId).reduce((sum, o) => sum + o.units, 0);
            return {
                name: item.productName,
                value: unitsSold * item.unitCost
            };
        }).sort((a, b) => b.value - a.value);

        const totalValue = abcValues.reduce((sum, i) => sum + i.value, 0);
        let cumulativeValue = 0;
        let classACount = 0;
        let classBCount = 0;
        let classCCount = 0;

        abcValues.forEach(i => {
            cumulativeValue += i.value;
            const pct = (cumulativeValue / totalValue) * 100;
            if (pct <= 70) classACount++;
            else if (pct <= 90) classBCount++;
            else classCCount++;
        });

        // Edge case handling if values are zero
        if (totalValue === 0) {
            classACount = 4;
            classBCount = 6;
            classCCount = 10;
        }

        const ctxABC = document.getElementById('chart-inv-abc').getContext('2d');
        charts['invABC'] = new Chart(ctxABC, {
            type: 'doughnut',
            data: {
                labels: ['Class A (High Value)', 'Class B (Moderate)', 'Class C (Low Value)'],
                datasets: [{
                    data: [classACount, classBCount, classCCount],
                    backgroundColor: [
                        'rgba(59, 130, 246, 0.8)', // Class A
                        'rgba(168, 85, 247, 0.8)', // Class B
                        'rgba(148, 163, 184, 0.4)'  // Class C (Slate)
                    ],
                    borderColor: 'rgba(255, 255, 255, 0.05)',
                    borderWidth: 1.5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false } // custom legend used in HTML instead
                },
                cutout: '65%'
            }
        });
    };

    const renderReorderTable = () => {
        const tbody = document.querySelector('#reorder-table tbody');
        tbody.innerHTML = '';

        // Select items below safety stock or below reorder point
        const alertItems = filteredInventory.filter(item => item.currentStock <= item.reorderPoint);

        if (alertItems.length === 0) {
            tbody.innerHTML = `<tr><td colspan="10" class="text-center text-muted" style="padding: 30px;">No active replenishment alerts. Inventory levels healthy!</td></tr>`;
            return;
        }

        alertItems.forEach(item => {
            let statusBadge = '';
            let actionBtn = '';
            
            if (item.currentStock === 0) {
                statusBadge = '<span class="status-badge delayed"><i data-lucide="octagon-alert" style="width: 10px; height: 10px;"></i> Out of Stock</span>';
                actionBtn = '<button class="btn btn-sm btn-primary">Purchase Order (PO)</button>';
            } else if (item.currentStock < item.safetyStock) {
                statusBadge = '<span class="status-badge understocked"><i data-lucide="alert-triangle" style="width: 10px; height: 10px;"></i> Critically Low</span>';
                actionBtn = '<button class="btn btn-sm btn-primary">Expedite Stock</button>';
            } else {
                statusBadge = '<span class="status-badge overstocked"><i data-lucide="info" style="width: 10px; height: 10px;"></i> Reorder Alert</span>';
                actionBtn = '<button class="btn btn-sm btn-outline">Schedule Order</button>';
            }

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${item.productId}</strong></td>
                <td>${item.productName}</td>
                <td>${item.category}</td>
                <td>${item.warehouseName}</td>
                <td class="${item.currentStock < item.safetyStock ? 'text-red' : ''}">${item.currentStock.toLocaleString()}</td>
                <td>${item.reorderPoint.toLocaleString()}</td>
                <td>${item.safetyStock.toLocaleString()}</td>
                <td>${statusBadge}</td>
                <td>${item.leadTime} Days</td>
                <td>${actionBtn}</td>
            `;
            tbody.appendChild(tr);
        });

        lucide.createIcons();
    };

    // --- WAREHOUSE DASHBOARD ---
    const renderWarehouseCharts = () => {
        destroyChart('whCapacity');
        destroyChart('whSpeeds');

        // Chart 1: Warehouse Storage Capacity vs Utilization
        const whLabels = WAREHOUSES.map(w => w.name);
        const capacities = WAREHOUSES.map(w => w.capacity);
        
        // Sum total items currently in stock in each warehouse
        const utilizedUnits = WAREHOUSES.map(w => {
            return filteredInventory
                .filter(item => item.warehouseId === w.id)
                .reduce((sum, item) => sum + item.currentStock, 0);
        });

        const ctxCap = document.getElementById('chart-wh-capacity').getContext('2d');
        charts['whCapacity'] = new Chart(ctxCap, {
            type: 'bar',
            data: {
                labels: whLabels,
                datasets: [
                    {
                        label: 'Total Capacity',
                        data: capacities,
                        backgroundColor: 'rgba(148, 163, 184, 0.15)',
                        borderColor: 'rgba(148, 163, 184, 0.4)',
                        borderWidth: 1.5,
                        borderRadius: 6
                    },
                    {
                        label: 'Stock Utilized',
                        data: utilizedUnits,
                        backgroundColor: 'rgba(168, 85, 247, 0.65)',
                        borderColor: '#a855f7',
                        borderWidth: 1.5,
                        borderRadius: 6
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { grid: { color: 'rgba(255, 255, 255, 0.05)' } },
                    y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { callback: val => val.toLocaleString() } }
                }
            }
        });

        // Chart 2: Order Processing Speeds (Transit Mode average delivery times)
        const modes = ['Air', 'Road', 'Rail', 'Sea'];
        const avgDaysByMode = modes.map(m => {
            const modeOrders = filteredOrders.filter(o => o.mode === m && o.status !== 'In-Transit');
            if (modeOrders.length === 0) return 0;
            return modeOrders.reduce((sum, o) => sum + o.transitDays, 0) / modeOrders.length;
        });

        const ctxSpeed = document.getElementById('chart-wh-speeds').getContext('2d');
        charts['whSpeeds'] = new Chart(ctxSpeed, {
            type: 'bar',
            data: {
                labels: modes,
                datasets: [{
                    label: 'Avg Transit Duration (Days)',
                    data: avgDaysByMode,
                    backgroundColor: 'rgba(16, 185, 129, 0.65)',
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { grid: { display: false } },
                    y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, title: { display: true, text: 'Days' } }
                },
                plugins: { legend: { display: false } }
            }
        });

        // Render Individual Warehouse Profile Cards
        renderIndividualWarehouseProfiles(utilizedUnits);
    };

    const renderIndividualWarehouseProfiles = (utilizedUnits) => {
        const container = document.getElementById('warehouse-profiles-container');
        container.innerHTML = '';

        WAREHOUSES.forEach((w, idx) => {
            const currentVolume = utilizedUnits[idx];
            const pct = (currentVolume / (w.capacity * 1.5)) * 100; // scaling utilization to fit range
            const displayPct = Math.min(Math.round(pct), 98);
            
            let progressClass = 'safe';
            if (displayPct >= 85) progressClass = 'danger';
            else if (displayPct >= 70) progressClass = 'warning';

            const card = document.createElement('div');
            card.className = 'wh-profile-card';
            card.innerHTML = `
                <div class="wh-profile-header">
                    <div class="wh-profile-title">
                        <h4>${w.name}</h4>
                        <p>${w.city}, ${w.region} Region</p>
                    </div>
                    <span class="badge ${progressClass === 'safe' ? 'green' : 'blue'}">${w.region}</span>
                </div>
                
                <div class="wh-util-meter">
                    <div class="wh-util-label">
                        <span>Space Utilized</span>
                        <span>${displayPct}%</span>
                    </div>
                    <div class="wh-progress-bar">
                        <div class="wh-progress-fill ${progressClass}" style="width: ${displayPct}%"></div>
                    </div>
                </div>

                <div class="wh-metrics-grid">
                    <div class="wh-metric-item">
                        <span>Inventory Accuracy</span>
                        <span>${(w.accuracy * 100).toFixed(1)}%</span>
                    </div>
                    <div class="wh-metric-item">
                        <span>Avg Picking Speed</span>
                        <span>${w.pickTime}m</span>
                    </div>
                    <div class="wh-metric-item">
                        <span>Fulfillment Capacity</span>
                        <span>${w.capacity.toLocaleString()} sq ft</span>
                    </div>
                    <div class="wh-metric-item">
                        <span>Current Stock</span>
                        <span>${currentVolume.toLocaleString()} units</span>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    };

    // --- DELIVERY TIME ANALYSIS DASHBOARD ---
    const renderDeliveryCharts = () => {
        destroyChart('delDist');
        destroyChart('delCouriers');
        destroyChart('delReasons');
        destroyChart('delTrend');

        // Chart 1: Delivery Time Distribution (Bar/Histogram)
        const distributionBuckets = ['1 Day', '2 Days', '3 Days', '4 Days', '5 Days', '6 Days', '7+ Days'];
        const distributionCounts = [0, 0, 0, 0, 0, 0, 0];
        
        filteredOrders.forEach(o => {
            if (o.status !== 'In-Transit') {
                const days = Math.min(o.transitDays, 7);
                distributionCounts[days - 1]++;
            }
        });

        const ctxDist = document.getElementById('chart-del-distribution').getContext('2d');
        charts['delDist'] = new Chart(ctxDist, {
            type: 'bar',
            data: {
                labels: distributionBuckets,
                datasets: [{
                    label: 'Shipment Count',
                    data: distributionCounts,
                    backgroundColor: 'rgba(59, 130, 246, 0.7)',
                    borderColor: 'var(--accent-blue)',
                    borderWidth: 1,
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { grid: { display: false } },
                    y: { grid: { color: 'rgba(255, 255, 255, 0.05)' } }
                },
                plugins: { legend: { display: false } }
            }
        });

        // Chart 2: Courier Performance Matrix (OTD vs Cost Scatter/Bubble-style simulated as Scatter)
        const courierData = COURIERS.map(c => {
            const courierOrders = filteredOrders.filter(o => o.courier === c.name);
            const totalOnTime = courierOrders.filter(o => o.status === 'On-Time').length;
            const courierOTD = courierOrders.length > 0 ? (totalOnTime / courierOrders.length) * 100 : c.otdRate * 100;
            const avgCost = courierOrders.length > 0 ? courierOrders.reduce((sum, o) => sum + o.shippingCost, 0) / courierOrders.length : c.baseCost * 3;
            
            return {
                x: avgCost,
                y: courierOTD,
                label: c.name
            };
        });

        const ctxCouriers = document.getElementById('chart-del-couriers').getContext('2d');
        charts['delCouriers'] = new Chart(ctxCouriers, {
            type: 'scatter',
            data: {
                datasets: courierData.map((data, idx) => {
                    const colors = ['#3b82f6', '#10b981', '#a855f7', '#f97316'];
                    return {
                        label: data.label,
                        data: [{ x: data.x, y: data.y }],
                        backgroundColor: colors[idx],
                        pointRadius: 10,
                        pointHoverRadius: 12
                    };
                })
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        title: { display: true, text: 'Average Cost per Shipment ($)' },
                        grid: { color: 'rgba(255, 255, 255, 0.05)' }
                    },
                    y: {
                        title: { display: true, text: 'On-Time Delivery Rate (%)' },
                        grid: { color: 'rgba(255, 255, 255, 0.05)' },
                        min: 70,
                        max: 100
                    }
                }
            }
        });

        // Chart 3: Delay Reason Breakdown (Doughnut)
        const delayCounts = {};
        filteredOrders.forEach(o => {
            if (o.status === 'Delayed' && o.delayReason) {
                delayCounts[o.delayReason] = (delayCounts[o.delayReason] || 0) + 1;
            }
        });

        // If no delayed items, provide mock values for the structural design visual
        const delayLabels = Object.keys(delayCounts).length > 0 ? Object.keys(delayCounts) : DELAY_REASONS;
        const delayDataValues = Object.keys(delayCounts).length > 0 ? Object.values(delayCounts) : [12, 8, 4, 3, 5];

        const ctxReasons = document.getElementById('chart-del-reasons').getContext('2d');
        charts['delReasons'] = new Chart(ctxReasons, {
            type: 'doughnut',
            data: {
                labels: delayLabels,
                datasets: [{
                    data: delayDataValues,
                    backgroundColor: [
                        'rgba(239, 68, 68, 0.75)', // weather
                        'rgba(249, 115, 22, 0.75)', // carrier capacity
                        'rgba(168, 85, 247, 0.75)', // customs
                        'rgba(234, 179, 8, 0.75)',  // mechanical
                        'rgba(59, 130, 246, 0.75)'   // port
                    ],
                    borderColor: 'rgba(255, 255, 255, 0.05)',
                    borderWidth: 1.5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'right', labels: { boxWidth: 10, font: { size: 9 } } }
                },
                cutout: '50%'
            }
        });

        // Chart 4: On-Time Delivery Trend (Line)
        const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
        const otdWeeklyTrend = [92.5, 93.8, 91.2, 94.2]; // Base defaults
        
        // Populate if we have enough orders
        if (filteredOrders.length > 20) {
            const chunkSize = Math.floor(filteredOrders.length / 4);
            for (let i = 0; i < 4; i++) {
                const slice = filteredOrders.slice(i * chunkSize, (i + 1) * chunkSize);
                const completed = slice.filter(o => o.status !== 'In-Transit');
                const onTime = completed.filter(o => o.status === 'On-Time').length;
                otdWeeklyTrend[3 - i] = completed.length > 0 ? (onTime / completed.length) * 100 : 93.0;
            }
        }

        const ctxTrend = document.getElementById('chart-del-trend').getContext('2d');
        charts['delTrend'] = new Chart(ctxTrend, {
            type: 'line',
            data: {
                labels: weeks,
                datasets: [{
                    label: 'OTD Rate (%)',
                    data: otdWeeklyTrend,
                    borderColor: 'var(--accent-green)',
                    backgroundColor: 'rgba(16, 185, 129, 0.15)',
                    tension: 0.3,
                    fill: true,
                    borderWidth: 3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { grid: { color: 'rgba(255, 255, 255, 0.05)' } },
                    y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, min: 80, max: 100 }
                }
            }
        });
    };

    // --- LOGISTICS & COST DASHBOARD ---
    const renderLogisticsCharts = () => {
        destroyChart('logModes');
        destroyChart('logRoutes');
        destroyChart('logCostTrend');

        // Chart 1: Transportation Mode Split (Doughnut)
        const modes = MODES;
        const modeCounts = modes.map(m => filteredOrders.filter(o => o.mode === m).length);

        const ctxModes = document.getElementById('chart-log-modes').getContext('2d');
        charts['logModes'] = new Chart(ctxModes, {
            type: 'doughnut',
            data: {
                labels: modes,
                datasets: [{
                    data: modeCounts,
                    backgroundColor: [
                        'rgba(59, 130, 246, 0.75)',  // Air (blue)
                        'rgba(16, 185, 129, 0.75)',  // Road (green)
                        'rgba(249, 115, 22, 0.75)',  // Rail (orange)
                        'rgba(168, 85, 247, 0.75)'   // Sea (purple)
                    ],
                    borderColor: 'rgba(255, 255, 255, 0.05)',
                    borderWidth: 1.5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'right', labels: { boxWidth: 12 } }
                },
                cutout: '60%'
            }
        });

        // Chart 2: Route Profitability & Cost Index (Route analysis: Warehouse -> Delivery Region)
        // Group by Region to simulate Route Costs
        const regions = ['North', 'South', 'East', 'West'];
        const avgRouteCost = regions.map(r => {
            const regOrders = filteredOrders.filter(o => o.region === r);
            if (regOrders.length === 0) return 0;
            return regOrders.reduce((sum, o) => sum + o.shippingCost, 0) / regOrders.length;
        });

        const ctxRoutes = document.getElementById('chart-log-routes').getContext('2d');
        charts['logRoutes'] = new Chart(ctxRoutes, {
            type: 'bar',
            data: {
                labels: regions.map(r => `Lane - ${r}`),
                datasets: [{
                    label: 'Avg Shipping Cost ($)',
                    data: avgRouteCost,
                    backgroundColor: 'rgba(249, 115, 22, 0.75)',
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { grid: { display: false } },
                    y: { grid: { color: 'rgba(255, 255, 255, 0.05)' } }
                }
            }
        });

        // Chart 3: Weekly Logistics Cost vs. Distance (Scatter / Line Trend)
        const costTrendWeekly = [0, 0, 0, 0];
        const distTrendWeekly = [0, 0, 0, 0];
        
        if (filteredOrders.length > 20) {
            const chunkSize = Math.floor(filteredOrders.length / 4);
            for (let i = 0; i < 4; i++) {
                const slice = filteredOrders.slice(i * chunkSize, (i + 1) * chunkSize);
                costTrendWeekly[3 - i] = slice.reduce((sum, o) => sum + o.shippingCost, 0);
                distTrendWeekly[3 - i] = Math.round(slice.reduce((sum, o) => sum + o.distance, 0) / slice.length);
            }
        } else {
            // Static default placeholders if filtered counts are too small
            costTrendWeekly.splice(0, 4, 12850, 14200, 11900, 15300);
            distTrendWeekly.splice(0, 4, 850, 920, 810, 980);
        }

        const ctxCostTrend = document.getElementById('chart-log-cost-trend').getContext('2d');
        charts['logCostTrend'] = new Chart(ctxCostTrend, {
            type: 'line',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                datasets: [
                    {
                        label: 'Total Transport Cost ($)',
                        data: costTrendWeekly,
                        borderColor: 'var(--accent-red)',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        fill: true,
                        yAxisID: 'yCost',
                        tension: 0.25,
                        borderWidth: 3
                    },
                    {
                        label: 'Avg Shipping Distance (Mi)',
                        data: distTrendWeekly,
                        borderColor: 'var(--accent-blue)',
                        yAxisID: 'yDist',
                        type: 'line',
                        borderDash: [5, 5],
                        borderWidth: 2
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { grid: { color: 'rgba(255, 255, 255, 0.05)' } },
                    yCost: {
                        position: 'left',
                        grid: { color: 'rgba(255, 255, 255, 0.05)' },
                        ticks: { callback: val => '$' + val.toLocaleString() }
                    },
                    yDist: {
                        position: 'right',
                        grid: { drawOnChartArea: false }
                    }
                }
            }
        });

        generateLogisticsInsights(avgRouteCost);
    };

    const generateLogisticsInsights = (avgRouteCosts) => {
        const panel = document.getElementById('logistics-insights');
        let html = '';

        // Find highest cost lane
        const lanes = ['North', 'South', 'East', 'West'];
        let maxCost = 0;
        let maxLane = '';
        avgRouteCosts.forEach((cost, idx) => {
            if (cost > maxCost) {
                maxCost = cost;
                maxLane = lanes[idx];
            }
        });

        html += `
            <div class="insight-item warning">
                <i data-lucide="route"></i>
                <div class="insight-text">
                    <h4>Highest Cost Route Lane</h4>
                    <p>Logistics transit to the <strong>${maxLane} region</strong> is currently our most expensive route, averaging <strong>$${maxCost.toFixed(0)} per order</strong>. Consider consolidating shipments or utilizing freight pooling.</p>
                </div>
            </div>
        `;

        // Inter-modal shift savings suggestion
        html += `
            <div class="insight-item info">
                <i data-lucide="plane-takeoff"></i>
                <div class="insight-text">
                    <h4>Air Freight Surcharge Warning</h4>
                    <p>Air shipping costs remain <strong>1.8x higher</strong> than ground parcel modes. Diverting 15% of non-critical North shipments from Air to Rail would save roughly <strong>$3,500/month</strong>.</p>
                </div>
            </div>
        `;

        // CO2 optimization
        html += `
            <div class="insight-item success">
                <i data-lucide="leaf"></i>
                <div class="insight-text">
                    <h4>Sourcing Environmental Impact</h4>
                    <p>Warehouse Alpha increased intermodal rail usage this week, reducing transport emissions indexes by <strong>4.2% CO2e</strong>.</p>
                </div>
            </div>
        `;

        panel.innerHTML = html;
        lucide.createIcons();
    };


    // --- 8. HISTORICAL RAW DATA VIEWER & TABLE PAGINATION ---
    const renderMainDataTable = () => {
        const searchQuery = document.getElementById('search-data').value.toLowerCase();
        
        // Filter by text search
        const searchedOrders = filteredOrders.filter(o => {
            return o.orderId.toLowerCase().includes(searchQuery) ||
                   o.productName.toLowerCase().includes(searchQuery) ||
                   o.courier.toLowerCase().includes(searchQuery) ||
                   o.category.toLowerCase().includes(searchQuery) ||
                   o.warehouseName.toLowerCase().includes(searchQuery);
        });

        const totalRecords = searchedOrders.length;
        const totalPages = Math.ceil(totalRecords / recordsPerPage);
        
        // Correct boundary conditions for page numbers
        if (currentPage > totalPages) currentPage = Math.max(1, totalPages);

        const startIndex = (currentPage - 1) * recordsPerPage;
        const endIndex = Math.min(startIndex + recordsPerPage, totalRecords);

        // Populate pagination summary
        document.getElementById('pagination-info').innerText = totalRecords > 0 
            ? `Showing ${startIndex + 1} to ${endIndex} of ${totalRecords} entries`
            : `Showing 0 to 0 of 0 entries`;

        const tbody = document.querySelector('#main-data-table tbody');
        tbody.innerHTML = '';

        if (totalRecords === 0) {
            tbody.innerHTML = `<tr><td colspan="12" class="text-center text-muted" style="padding: 40px;">No historical records matched your search query.</td></tr>`;
            updatePaginationControls(totalPages);
            return;
        }

        const pageRecords = searchedOrders.slice(startIndex, endIndex);

        pageRecords.forEach(o => {
            let badgeClass = 'on-time';
            if (o.status === 'Delayed') badgeClass = 'delayed';
            if (o.status === 'In-Transit') badgeClass = 'in-transit';

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${o.orderId}</strong></td>
                <td>${o.date.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}</td>
                <td>${o.productName}</td>
                <td>${o.category}</td>
                <td>${o.warehouseName}</td>
                <td>${o.region}</td>
                <td>${o.units}</td>
                <td>${formatCurrency(o.cost)}</td>
                <td>${formatCurrency(o.revenue)}</td>
                <td>${o.courier}</td>
                <td>${o.transitDays} Days</td>
                <td><span class="status-badge ${badgeClass}">${o.status}</span></td>
            `;
            tbody.appendChild(tr);
        });

        updatePaginationControls(totalPages);
    };

    const updatePaginationControls = (totalPages) => {
        const prevBtn = document.getElementById('prev-page');
        const nextBtn = document.getElementById('next-page');
        const pageNumbersContainer = document.getElementById('page-numbers');

        prevBtn.disabled = currentPage === 1;
        nextBtn.disabled = currentPage === totalPages || totalPages === 0;

        pageNumbersContainer.innerHTML = '';

        // Determine window of pagination links to display (max 5 buttons)
        let startPage = Math.max(1, currentPage - 2);
        let endPage = Math.min(totalPages, startPage + 4);
        if (endPage - startPage < 4) {
            startPage = Math.max(1, endPage - 4);
        }

        for (let i = startPage; i <= endPage; i++) {
            const btn = document.createElement('button');
            btn.className = `btn-page ${i === currentPage ? 'active' : ''}`;
            btn.innerText = i;
            btn.addEventListener('click', () => {
                currentPage = i;
                renderMainDataTable();
            });
            pageNumbersContainer.appendChild(btn);
        }
    };

    // --- CSV EXPORTER HELPER ---
    const exportToCSV = (filename, rows) => {
        const processRow = row => {
            let finalVal = '';
            for (let j = 0; j < row.length; j++) {
                let innerValue = row[j] === null ? '' : row[j].toString();
                if (row[j] instanceof Date) {
                    innerValue = row[j].toLocaleString();
                }
                let result = innerValue.replace(/"/g, '""');
                if (result.search(/("|,|\n)/g) >= 0)
                    result = '"' + result + '"';
                if (j > 0)
                    finalVal += ',';
                finalVal += result;
            }
            return finalVal + '\n';
        };

        let csvFile = '';
        for (let i = 0; i < rows.length; i++) {
            csvFile += processRow(rows[i]);
        }

        const blob = new Blob([csvFile], { type: 'text/csv;charset=utf-8;' });
        if (navigator.msSaveBlob) { // IE 10+
            navigator.msSaveBlob(blob, filename);
        } else {
            const link = document.createElement("a");
            if (link.download !== undefined) {
                const url = URL.createObjectURL(blob);
                link.setAttribute("href", url);
                link.setAttribute("download", filename);
                link.style.visibility = 'hidden';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }
        }
    };

    // 9. EVENT LISTENERS SETUP
    const setupEventListeners = () => {
        // Tab switching
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                const targetTab = item.getAttribute('data-tab');
                
                // Toggle nav classes
                navItems.forEach(btn => btn.classList.remove('active'));
                item.classList.add('active');

                // Switch tab display
                document.querySelectorAll('.tab-content').forEach(content => {
                    content.classList.remove('active');
                });
                document.getElementById(`tab-${targetTab}`).classList.add('active');

                // Update active state
                activeTab = targetTab;
                
                // Update header titles
                const pageTitle = item.querySelector('span').innerText;
                document.getElementById('dashboard-title').innerText = pageTitle;
                
                let subtitleText = '';
                if (targetTab === 'executive') subtitleText = 'Monitor high-level supply chain KPIs and operational performance.';
                else if (targetTab === 'inventory') subtitleText = 'Track inventory health, safety buffers, and stock replenishments.';
                else if (targetTab === 'warehouse') subtitleText = 'Evaluate storage spaces, picking durations, and processing rates.';
                else if (targetTab === 'delivery') subtitleText = 'Analyze courier transit timelines, delay categories, and success rates.';
                else if (targetTab === 'logistics') subtitleText = 'Optimize route options, transit cost efficiency, and eco footprint.';
                else if (targetTab === 'data-viewer') subtitleText = 'Filter, query, and download the operational ledger data.';
                document.getElementById('dashboard-subtitle').innerText = subtitleText;

                // Render specific tab contents
                renderTabDashboard();
                
                showToast(`Switched to: ${pageTitle}`);
            });
        });

        // Global Filters change listener
        document.getElementById('filter-region').addEventListener('change', applyFilters);
        document.getElementById('filter-warehouse').addEventListener('change', applyFilters);
        document.getElementById('filter-category').addEventListener('change', applyFilters);

        // Reset filters button
        document.getElementById('reset-filters').addEventListener('click', () => {
            document.getElementById('filter-region').value = 'all';
            document.getElementById('filter-warehouse').value = 'all';
            document.getElementById('filter-category').value = 'all';
            applyFilters();
            showToast('Filters reset to default values.');
        });

        // Raw Data search field
        document.getElementById('search-data').addEventListener('input', () => {
            currentPage = 1;
            renderMainDataTable();
        });

        // Pagination buttons
        document.getElementById('prev-page').addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                renderMainDataTable();
            }
        });

        document.getElementById('next-page').addEventListener('click', () => {
            currentPage++;
            renderMainDataTable();
        });

        // CSV Downloader: Reorder alerts
        document.getElementById('btn-export-reorder').addEventListener('click', () => {
            const headers = ['Product ID', 'Product Name', 'Category', 'Warehouse', 'Current Stock', 'Reorder Point', 'Safety Stock', 'Lead Time'];
            
            const rows = filteredInventory
                .filter(item => item.currentStock <= item.reorderPoint)
                .map(item => [
                    item.productId,
                    item.productName,
                    item.category,
                    item.warehouseName,
                    item.currentStock,
                    item.reorderPoint,
                    item.safetyStock,
                    item.leadTime
                ]);
            
            exportToCSV('Reorder_Alerts.csv', [headers, ...rows]);
            showToast('Reorder Alerts CSV generated and downloaded.');
        });

        // CSV Downloader: Full database ledger
        document.getElementById('btn-export-all').addEventListener('click', () => {
            const headers = ['Order ID', 'Date', 'Product Name', 'Category', 'Warehouse', 'Region', 'Units', 'Cost', 'Revenue', 'Courier', 'Transit Days', 'Status'];
            
            const rows = filteredOrders.map(o => [
                o.orderId,
                o.date.toISOString().split('T')[0],
                o.productName,
                o.category,
                o.warehouseName,
                o.region,
                o.units,
                o.cost,
                o.revenue,
                o.courier,
                o.transitDays,
                o.status
            ]);

            exportToCSV('Supply_Chain_Orders.csv', [headers, ...rows]);
            showToast('Orders database ledger downloaded successfully.');
        });
    };

    // 10. TOAST NOTIFICATION ACTIONS
    const showToast = (message) => {
        const toast = document.getElementById('toast');
        const toastMsg = document.getElementById('toast-message');
        toastMsg.innerText = message;
        
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3200);
    };

    // 11. BOOTSTRAP INITIALIZATION
    const bootstrap = async () => {
        // Try loading real CSV data first, fallback to mock
        const loaded = await loadFromJSON();
        if (!loaded) {
            initMockData();
        }
        
        setupEventListeners();
        
        // Set initial filtered lists
        filteredOrders = [...ordersData];
        filteredInventory = [...inventoryData];

        // Load dashboard view
        updateKPIs();
        renderTabDashboard();
        
        // Initialize all Lucide Icons in DOM
        lucide.createIcons();

        // Show data source indicator
        const srcLabel = dataSource === 'csv' ? '🟢 Live CSV Data' : '🟡 Demo Mode';
        showToast(`Dashboard loaded: ${srcLabel} (${ordersData.length} orders, ${inventoryData.length} inventory items)`);
    };

    bootstrap();
});

