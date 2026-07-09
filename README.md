# Supply Chain Analytics Dashboard

An interactive, portfolio-ready business intelligence dashboard designed to analyze the end-to-end supply chain lifecycle. This dashboard transforms raw warehouse, inventory, and logistics operations data into actionable insights to improve availability, reduce transit delays, and optimize freight expenses.

---

## 🚀 Interactive Dashboard Preview

The dashboard has been built as a highly responsive, modern, dark-themed Single Page Application (SPA) using HTML, Vanilla CSS, and JavaScript.

### Key Dashboard Views:
1. **Executive Overview**: High-level KPIs (Total Revenue, Orders, OTD%, Delayed Orders) and macro trends.
2. **Inventory Optimization**: Stock levels vs. safety stock buffers, stock-out and overstock rates, and dynamic ABC analysis classification.
3. **Warehouse Performance**: Utilization levels, order picking efficiency, inventory accuracy, and individual warehouse profiles.
4. **Delivery Time Analysis**: Courier speed comparison, delay reason counts, and transit time distributions.
5. **Logistics & Cost**: Transport mode splits, lane profitability, carbon footprint indexes, and route suggestions.
6. **Raw Data Viewer**: Ad-hoc query terminal supporting live search, paging, and instant CSV data export.

---

## 📂 Project Structure

```text
supply_chain_analysis/
│
├── index.html                   # Interactive Dashboard UI
├── style.css                     # Premium Glassmorphic Layout Stylesheet
├── app.js                        # Mock Engine, Filter Handlers, and Chart Renderers
│
├── data/                        # Datasets Directory
│   ├── raw/                      # Unprocessed CSV logs
│   ├── processed/                # Normalized SQL schema sources
│   └── external/                 # External benchmarks
│
├── notebooks/                   # Jupyter Notebooks for analysis
│   ├── 01_Data_Ingestion.ipynb
│   ├── 02_Data_Cleaning.ipynb
│   ├── 03_EDA.ipynb
│   ├── 04_SQL_Analysis.ipynb
│   └── 05_Dashboard.ipynb
│
├── scripts/                     # Python ETL and analysis scripts
│   ├── ingestion.py
│   ├── cleaning.py
│   ├── preprocessing.py
│   ├── feature_engineering.py
│   ├── analysis.py
│   └── dashboard_data.py
│
├── sql/                         # Database Schema & Query scripts
│   ├── schema.sql
│   ├── queries.sql
│   └── views.sql
│
├── database/                    # SQLite database target
│   └── supply_chain.db
│
├── reports/                     # Business documentation and presentations
│   ├── Final_Report.pdf
│   └── Presentation.pptx
│
├── requirements.txt             # Python requirements
└── README.md                    # Project documentation
```

---

## 🛠️ Getting Started

### Option A: Open Directly
Since the dashboard runs entirely in the browser using pre-compiled CDN assets, you can run it immediately without compiling:
1. Open a browser of choice.
2. Navigate to and open `index.html` on your filesystem.

### Option B: Local Web Server
To serve it over a local address (e.g. for development or presentations):
```bash
# Using Python
python3 -m http.server 8000
```
Then navigate to `http://localhost:8000`.

---

## 📊 Core KPI Matrix

| KPI | Formula / Description | Target Benchmark |
| :--- | :--- | :--- |
| **On-Time Delivery (OTD)** | `(On-Time Shipments / Total Shipments) * 100` | $\ge 93.0\%$ |
| **Stock-Out Rate** | `(Out of Stock Items / Total Active Catalog) * 100` | $\le 1.5\%$ |
| **Warehouse Utilization** | `(Occupied Capacity / Total Storage Volume) * 100` | $75.0\% - 85.0\%$ |
| **Cost per Unit Shipped** | `Total Shipping Expense / Total Units Shipped` | Target: $\le \$2.20$ |
| **Picking Speed** | Average minutes to pick and stage an order | $\le 15.0\text{ mins}$ |

---

## 💡 Expected Insights & Recommendations
* **Courier Tuning**: Fedex Ground shows high consistency ($96\%$ OTD) compared to USPS ($88\%$) at mid-tier rates. Recommended for mid-distance shipments.
* **Storage Re-allocation**: WH Delta (Atlanta) is consistently crossing $90\%$ utilization during peaks, risking bottlenecks. Safety stock levels here should be minimized in favor of just-in-time logistics.
* **Intermodal Savings**: Shifting West-bound routes from Air Cargo to intermodal Rail cargo cuts transit cost indices by $42\%$ while only adding a $1.5$-day delay, yielding optimal savings for non-priority orders.
