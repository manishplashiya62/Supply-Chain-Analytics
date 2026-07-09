#!/usr/bin/env python3
"""
Supply Chain Analytics - CSV Data Generator
Generates 10 raw CSV datasets and their cleaned/processed counterparts.
"""
import os, csv, random, math
from datetime import datetime, timedelta

random.seed(42)
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(BASE, 'data', 'raw')
PROC = os.path.join(BASE, 'data', 'processed')
EXT = os.path.join(BASE, 'data', 'external')
os.makedirs(RAW, exist_ok=True)
os.makedirs(PROC, exist_ok=True)
os.makedirs(EXT, exist_ok=True)

def write_csv(path, headers, rows):
    with open(path, 'w', newline='') as f:
        w = csv.writer(f)
        w.writerow(headers)
        w.writerows(rows)
    print(f"  -> {os.path.basename(path)} ({len(rows)} records)")

# ── 1. CUSTOMERS ──
def gen_customers():
    cities = [('New York','NY','East'),('Boston','MA','East'),('Chicago','IL','North'),
              ('Detroit','MI','North'),('Dallas','TX','South'),('Houston','TX','South'),
              ('Atlanta','GA','East'),('Miami','FL','South'),('Los Angeles','CA','West'),
              ('Seattle','WA','West'),('Denver','CO','West'),('Phoenix','AZ','West')]
    segments = ['Consumer','Corporate','Home Office']
    first = ['James','Mary','Robert','Linda','David','Sarah','Michael','Emma','William','Olivia',
             'John','Sophia','Richard','Isabella','Thomas','Ava','Daniel','Mia','Joseph','Charlotte']
    last = ['Smith','Johnson','Williams','Brown','Jones','Garcia','Miller','Davis','Martinez','Wilson']
    rows = []
    for i in range(1, 151):
        c, s, r = random.choice(cities)
        rows.append([f'CUST-{1000+i}', f'{random.choice(first)} {random.choice(last)}',
                      random.choice(segments), c, s, r,
                      f'{random.choice(first).lower()}{i}@email.com',
                      f'+1-{random.randint(200,999)}-{random.randint(100,999)}-{random.randint(1000,9999)}'])
    # inject 5 dirty rows (missing name, bad email)
    rows[10][1] = ''
    rows[25][6] = 'NOT_AN_EMAIL'
    rows[40][3] = ''
    write_csv(os.path.join(RAW,'customers.csv'),
              ['customer_id','customer_name','segment','city','state','region','email','phone'], rows)
    # cleaned
    clean = [r for r in rows if r[1] and r[3]]
    for r in clean:
        if '@' not in r[6]: r[6] = f'customer{r[0].split("-")[1]}@email.com'
    write_csv(os.path.join(PROC,'customers_clean.csv'),
              ['customer_id','customer_name','segment','city','state','region','email','phone'], clean)

# ── 2. PRODUCTS ──
def gen_products():
    products = [
        ('E-01','Smartwatch Elite','Electronics',95,152,7),
        ('E-02','Noise Cancelling Headphones','Electronics',120,180,10),
        ('E-03','Ultra HD Projector','Electronics',280,392,15),
        ('E-04','Wireless Mechanical Keyboard','Electronics',65,117,8),
        ('E-05','USB-C Hub Pro','Electronics',35,66.5,5),
        ('A-01','All-Weather Jacket','Apparel',45,94.5,12),
        ('A-02','Classic Hoodie','Apparel',25,55,9),
        ('A-03','Breathable Sneakers','Apparel',55,104.5,14),
        ('A-04','Active Shorts','Apparel',18,43.2,6),
        ('A-05','Waterproof Backpack','Apparel',35,70,10),
        ('H-01','Precision Coffee Maker','Home & Kitchen',85,136,12),
        ('H-02','Air Purifier Pro','Home & Kitchen',110,165,14),
        ('H-03','Self-Heating Smart Mug','Home & Kitchen',24,48,8),
        ('H-04','Cast Iron Skillet Set','Home & Kitchen',40,72,11),
        ('H-05','Chef Knife Set','Home & Kitchen',75,127.5,13),
        ('V-01','4K Dash Camera','Automotive',60,102,9),
        ('V-02','Portable Air Compressor','Automotive',30,57,6),
        ('V-03','Bluetooth OBD2 Scanner','Automotive',22,44,7),
        ('V-04','LED Headlight Kit','Automotive',35,63,8),
        ('V-05','Jumper Cables Heavy Duty','Automotive',18,37.8,5),
    ]
    rows = [list(p) + [round(random.uniform(0.5,4.0),1)] for p in products]
    write_csv(os.path.join(RAW,'products.csv'),
              ['product_id','product_name','category','unit_cost','unit_price','lead_time_days','weight_kg'], rows)
    write_csv(os.path.join(PROC,'products_clean.csv'),
              ['product_id','product_name','category','unit_cost','unit_price','lead_time_days','weight_kg'], rows)
    return products

# ── 3. WAREHOUSES ──
def gen_warehouses():
    wh = [('WH-Alpha','WH Alpha','Chicago','North',120000,99.5,11.2),
          ('WH-Beta','WH Beta','Dallas','South',150000,99.2,13.8),
          ('WH-Gamma','WH Gamma','Seattle','West',90000,99.7,9.5),
          ('WH-Delta','WH Delta','Atlanta','East',100000,98.9,14.5)]
    rows = [list(w) for w in wh]
    write_csv(os.path.join(RAW,'warehouses.csv'),
              ['warehouse_id','warehouse_name','city','region','capacity_sqft','accuracy_pct','avg_pick_time_min'], rows)
    write_csv(os.path.join(PROC,'warehouses_clean.csv'),
              ['warehouse_id','warehouse_name','city','region','capacity_sqft','accuracy_pct','avg_pick_time_min'], rows)
    return wh

# ── 4. SUPPLIERS ──
def gen_suppliers():
    rows = [['SUP-01','Apex Tech Manufacturing',4.8,'San Jose, CA','Electronics'],
            ['SUP-02','Vanguard Apparel Corp',4.5,'Greensboro, NC','Apparel'],
            ['SUP-03','HomeStyle Suppliers',4.2,'Columbus, OH','Home & Kitchen'],
            ['SUP-04','Titan Auto Systems',4.6,'Detroit, MI','Automotive']]
    write_csv(os.path.join(RAW,'suppliers.csv'),
              ['supplier_id','supplier_name','reliability_rating','location','category_served'], rows)
    write_csv(os.path.join(PROC,'suppliers_clean.csv'),
              ['supplier_id','supplier_name','reliability_rating','location','category_served'], rows)

# ── 5. INVENTORY ──
def gen_inventory(products, warehouses):
    rows = []
    for p in products:
        pid, pname, cat, cost = p[0], p[1], p[2], p[3]
        for w in warehouses:
            wid = w[0]
            safety = int((50 + random.random()*150) * (0.4 if cost > 150 else 1.0))
            reorder = int(safety * (1.3 + random.random()*0.5))
            rf = random.random()
            if rf < 0.06: current = 0
            elif rf < 0.12: current = int(safety * 0.4)
            elif rf > 0.92: current = int(reorder * 2.8)
            else: current = int(reorder * (0.8 + random.random()*1.5))
            last_date = (datetime.now() - timedelta(days=int(random.random()*20))).strftime('%Y-%m-%d')
            turnover = round(random.uniform(2.0, 12.0), 2)
            rows.append([pid, pname, cat, wid, current, safety, reorder, cost, turnover, last_date])
    # inject 3 dirty
    rows[5][4] = ''
    rows[15][7] = 'N/A'
    write_csv(os.path.join(RAW,'inventory.csv'),
              ['product_id','product_name','category','warehouse_id','current_stock','safety_stock',
               'reorder_point','unit_cost','stock_turnover','last_replenished'], rows)
    clean = []
    for r in rows:
        rc = list(r)
        if rc[4] == '': rc[4] = 0
        try: float(rc[7])
        except: rc[7] = 0
        clean.append(rc)
    write_csv(os.path.join(PROC,'inventory_clean.csv'),
              ['product_id','product_name','category','warehouse_id','current_stock','safety_stock',
               'reorder_point','unit_cost','stock_turnover','last_replenished'], clean)

# ── 6. ORDERS + 7. SHIPMENTS + 8. DELIVERY + 9. TRANSPORT COST + 10. REGIONAL SALES ──
def gen_orders_and_related(products, warehouses):
    couriers = [('FedEx Express',15,0.05,0.96),('UPS Ground',8,0.03,0.93),
                ('DHL Logistics',18,0.06,0.97),('USPS Priority',5,0.02,0.88)]
    delay_reasons = ['Weather Delay','Carrier Capacity','Customs Hold-up','Mechanical Issue','Port Congestion']
    modes = ['Road','Air','Rail','Sea']

    orders, shipments, deliveries, transport, regional = [], [], [], [], []
    start = datetime.now() - timedelta(days=90)

    for i in range(1, 501):
        oid = f'ORD-{1000+i}'
        odate = (start + timedelta(hours=i*4.3 + random.random()*10)).strftime('%Y-%m-%d')
        p = random.choice(products)
        pid, pname, cat, ucost, uprice = p[0], p[1], p[2], p[3], p[4]
        w = random.choice(warehouses)
        wid, wname, wcity, wregion = w[0], w[1], w[2], w[3]
        cname, cbase, cmile, cotd = random.choice(couriers)
        units = random.randint(1, 10)
        cost = round(ucost * units, 2)
        revenue = round(uprice * units * (1 + random.uniform(-0.05, 0.1)), 2)
        profit = round(revenue - cost, 2)
        distance = random.randint(80, 2500)
        mode = 'Road'
        if distance > 1200 and random.random() > 0.35: mode = 'Air'
        elif distance > 700 and random.random() > 0.6: mode = 'Rail'
        elif distance > 1800 and random.random() > 0.8: mode = 'Sea'
        ship_cost = round(cbase + distance * cmile * (1.8 if mode == 'Air' else 1.0), 2)
        fuel_cost = round(ship_cost * random.uniform(0.25, 0.45), 2)

        if mode == 'Air': transit = max(1, int(distance/750))
        elif mode == 'Road': transit = int(distance/350) + 1
        elif mode == 'Rail': transit = int(distance/280) + 2
        else: transit = int(distance/200) + 4

        days_since = (datetime.now() - datetime.strptime(odate,'%Y-%m-%d')).days
        if days_since < transit:
            status = 'In-Transit'; reason = ''
        elif random.random() > cotd:
            status = 'Delayed'; transit += random.randint(1,5)
            reason = random.choice(delay_reasons)
        else:
            status = 'On-Time'; reason = ''

        ship_date = (datetime.strptime(odate,'%Y-%m-%d') + timedelta(days=1)).strftime('%Y-%m-%d')
        del_date = (datetime.strptime(odate,'%Y-%m-%d') + timedelta(days=transit+1)).strftime('%Y-%m-%d')
        cust_id = f'CUST-{1000+random.randint(1,150)}'
        satisfaction = round(random.uniform(3.0,5.0),1) if status != 'Delayed' else round(random.uniform(1.5,3.5),1)

        orders.append([oid,odate,cust_id,pid,pname,cat,wid,wregion,units,cost,revenue,profit])
        shipments.append([f'SHP-{2000+i}',oid,ship_date,del_date,cname,mode,status,reason])
        deliveries.append([oid,transit,status,reason,satisfaction,wregion])
        transport.append([oid,mode,cname,distance,ship_cost,fuel_cost,wregion])
        regional.append([oid,odate,wregion,cat,revenue,units,status])

    # inject dirty rows into raw orders
    orders[20][4] = ''
    orders[50][10] = 'NaN'
    orders[100][8] = -3

    write_csv(os.path.join(RAW,'orders.csv'),
              ['order_id','order_date','customer_id','product_id','product_name','category',
               'warehouse_id','region','units','cost','revenue','profit'], orders)
    write_csv(os.path.join(RAW,'shipments.csv'),
              ['shipment_id','order_id','ship_date','expected_delivery','courier','mode','status','delay_reason'], shipments)
    write_csv(os.path.join(RAW,'delivery_status.csv'),
              ['order_id','transit_days','status','delay_reason','satisfaction_score','region'], deliveries)
    write_csv(os.path.join(RAW,'transportation_cost.csv'),
              ['order_id','mode','courier','distance_miles','shipping_cost','fuel_cost','region'], transport)
    write_csv(os.path.join(RAW,'regional_sales.csv'),
              ['order_id','order_date','region','category','revenue','units','status'], regional)

    # cleaned versions
    c_orders = []
    for r in orders:
        rc = list(r)
        if not rc[4]: rc[4] = 'Unknown'
        try: rc[10] = float(rc[10])
        except: rc[10] = 0
        if int(rc[8]) < 0: rc[8] = abs(int(rc[8]))
        c_orders.append(rc)
    write_csv(os.path.join(PROC,'orders_clean.csv'),
              ['order_id','order_date','customer_id','product_id','product_name','category',
               'warehouse_id','region','units','cost','revenue','profit'], c_orders)
    write_csv(os.path.join(PROC,'shipments_clean.csv'),
              ['shipment_id','order_id','ship_date','expected_delivery','courier','mode','status','delay_reason'], shipments)
    write_csv(os.path.join(PROC,'delivery_clean.csv'),
              ['order_id','transit_days','status','delay_reason','satisfaction_score','region'], deliveries)
    write_csv(os.path.join(PROC,'transport_cost_clean.csv'),
              ['order_id','mode','courier','distance_miles','shipping_cost','fuel_cost','region'], transport)
    write_csv(os.path.join(PROC,'regional_sales_clean.csv'),
              ['order_id','order_date','region','category','revenue','units','status'], regional)

# ── EXTERNAL DATA ──
def gen_external():
    # Industry benchmarks
    rows = [['On-Time Delivery %','93.0','Industry Average 2025'],
            ['Stock-Out Rate %','1.5','Best-in-class threshold'],
            ['Warehouse Utilization %','80.0','Optimal range 75-85%'],
            ['Cost per Unit Shipped ($)','2.20','Target benchmark'],
            ['Avg Delivery Days','4.5','Consumer expectation'],
            ['Inventory Turnover Ratio','8.0','Healthy range 6-12'],
            ['Order Fulfillment Rate %','96.0','Industry leader standard'],
            ['Carbon Emission Index','2.0','Tons CO2e per $100K revenue']]
    write_csv(os.path.join(EXT,'industry_benchmarks.csv'),
              ['kpi_name','benchmark_value','source_note'], rows)
    # Fuel price index
    frows = []
    base = datetime.now() - timedelta(days=90)
    price = 3.45
    for i in range(13):
        d = (base + timedelta(weeks=i)).strftime('%Y-%m-%d')
        price += round(random.uniform(-0.15, 0.20), 2)
        frows.append([d, round(price, 2), 'USD/gallon'])
    write_csv(os.path.join(EXT,'fuel_price_index.csv'),
              ['week_start','price_per_gallon','currency'], frows)

if __name__ == '__main__':
    print("=== Generating Raw & Processed CSV Datasets ===")
    gen_customers()
    products = gen_products()
    warehouses = gen_warehouses()
    gen_suppliers()
    gen_inventory(products, warehouses)
    gen_orders_and_related(products, warehouses)
    gen_external()
    print("\n✅ All CSV files generated successfully!")
