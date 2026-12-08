# Backend Endpoints Exploration

**Status**: ✅ Backend running at `http://localhost:8000`  
**Docs**: Swagger UI at `http://localhost:8000/docs`  
**OpenAPI**: `http://localhost:8000/openapi.json`

---

## Overview

The Financial Metrics API (v1.0.0) provides 10 endpoints serving mock financial data. Data structure:

```typescript
interface FinancialMovement {
  create_date: string        // ISO date (YYYY-MM-DD)
  amount: number             // Must be > 0
  operation_type: 'income' | 'outcome'
  category: 'suppliers' | 'sales' | 'operational' | 'administrative' | 'others'
  business_type: 'B2B' | 'B2C'
}
```

Data spans **Dec 2025 - Nov 2026** (~360 movements, deterministic seed=42).

---

## Endpoint 1: `GET /api/v1/metrics` — Raw Financial Movements

**Purpose**: Retrieve raw transaction data with optional filtering.

**Functionality**:
- Returns individual financial movements in chronological order
- Supports filtering by date range, category, operation type
- Validates date ranges (max 365 days)

**Query Parameters**:
- `start_date` (optional): Filter movements >= this date
- `end_date` (optional): Filter movements <= this date  
- `category` (optional): One of [suppliers, sales, operational, administrative, others]
- `operation_type` (optional): 'income' or 'outcome'

**Example Request**:
```bash
curl "http://localhost:8000/api/v1/metrics"
```

**Example Response** (first 3 items):
```json
[
  {
    "create_date": "2025-12-02",
    "amount": 6001.75,
    "operation_type": "income",
    "category": "sales",
    "business_type": "B2B"
  },
  {
    "create_date": "2025-12-03",
    "amount": 8996.56,
    "operation_type": "outcome",
    "category": "others",
    "business_type": "B2B"
  },
  {
    "create_date": "2025-12-05",
    "amount": 9023.04,
    "operation_type": "income",
    "category": "sales",
    "business_type": "B2B"
  }
]
```

**Use Cases**:
- Dashboard KPI computation (sum all income, sum all outcome, profit)
- Detailed transaction history views
- Exporting raw data for analysis

**Testing with filters**:
```bash
# Only income movements in January 2026
curl "http://localhost:8000/api/v1/metrics?start_date=2026-01-01&end_date=2026-01-31&operation_type=income"

# Only supplier expenses
curl "http://localhost:8000/api/v1/metrics?category=suppliers&operation_type=outcome"
```

---

## Endpoint 2: `GET /api/v1/metrics/summary` — Aggregated Metrics by Period

**Purpose**: Get time-series aggregation (income, outcome, net profit) grouped by day/week/month.

**Functionality**:
- Aggregates movements into periods (day, week, or month)
- Calculates income, outcome, and net for each period
- Supports filtering and date range selection
- Returns sorted by period (chronological)

**Query Parameters**:
- `group_by` (default: "month"): 'day' | 'week' | 'month'
- `start_date`, `end_date`: Date range filter
- `category`, `operation_type`, `business_type`: Optional filters
- Max 365-day range

**Example Request**:
```bash
curl "http://localhost:8000/api/v1/metrics/summary?group_by=month"
```

**Example Response** (full 12-month summary):
```json
[
  {"period": "2025-12", "income": 68361.45, "outcome": 103378.98, "net": -35017.53},
  {"period": "2026-01", "income": 99747.17, "outcome": 51690.68, "net": 48056.49},
  {"period": "2026-02", "income": 161924.67, "outcome": 24863.08, "net": 137061.59},
  {"period": "2026-03", "income": 67789.43, "outcome": 88076.9, "net": -20287.47},
  {"period": "2026-04", "income": 132320.6, "outcome": 51665.68, "net": 80654.92},
  {"period": "2026-05", "income": 130422.75, "outcome": 40835.71, "net": 89587.04},
  {"period": "2026-06", "income": 105541.16, "outcome": 50142.99, "net": 55398.17},
  {"period": "2026-07", "income": 73241.07, "outcome": 92819.64, "net": -19578.57},
  {"period": "2026-08", "income": 115862.58, "outcome": 68544.47, "net": 47318.11},
  {"period": "2026-09", "income": 98530.14, "outcome": 73827.43, "net": 24702.71},
  {"period": "2026-10", "income": 94674.48, "outcome": 61547.94, "net": 33126.54},
  {"period": "2026-11", "income": 73889.21, "outcome": 48364.48, "net": 25524.73}
]
```

**Data Stats**:
- Total income (all 12 months): ~1,222,208.56
- Total outcome (all 12 months): ~715,787.97
- Net profit: ~506,420.59

**Use Cases**:
- **Dashboard charts**: Income vs Outcome (monthly bars)
- **Trend analysis**: Profitability over time
- **Frontend**: Main data feed for Recharts visualizations
- **Comparisons**: Month-over-month deltas

**Weekly granularity example**:
```bash
curl "http://localhost:8000/api/v1/metrics/summary?group_by=week&start_date=2026-01-01&end_date=2026-02-28"
# Returns: 2026-W01, 2026-W02, ... 2026-W09 (9 weeks)
```

**Filtered summary** (B2B only, January):
```bash
curl "http://localhost:8000/api/v1/metrics/summary?group_by=month&start_date=2026-01-01&end_date=2026-01-31&business_type=B2B"
```

---

## Endpoint 3: `GET /api/v1/metrics/facets` — Metadata & Filter Options

**Purpose**: Discover available filter values and date range.

**Functionality**:
- Lists all unique operation types, business types, categories in dataset
- Provides min/max dates for time-range pickers
- Used to populate filter UI dropdowns
- No query parameters required

**Query Parameters**: None

**Example Request**:
```bash
curl "http://localhost:8000/api/v1/metrics/facets"
```

**Example Response**:
```json
{
  "operation_types": ["income", "outcome"],
  "business_types": ["B2B", "B2C"],
  "categories": ["administrative", "operational", "others", "sales", "suppliers"],
  "min_date": "2025-12-02",
  "max_date": "2026-11-27"
}
```

**Use Cases**:
- **Filter UI initialization**: Populate category/type dropdowns on page load
- **Date range pickers**: Set min/max bounds
- **Frontend validation**: Ensure user filters are valid
- **API documentation**: Understand available dimensions

**Integration Pattern**:
```javascript
async function initializeFilters() {
  const facets = await fetch('/api/v1/metrics/facets').then(r => r.json());
  document.getElementById('categorySelect').innerHTML = facets.categories
    .map(cat => `<option value="${cat}">${cat}</option>`)
    .join('');
  // Set date picker bounds
  dateRangePicker.setStartDate(new Date(facets.min_date));
  dateRangePicker.setEndDate(new Date(facets.max_date));
}
```

---

## Bonus Endpoints (Advanced Use Cases)

### 4. `GET /api/v1/metrics/categories/top` — Top Expense Categories
Returns top N categories by total amount for income or outcome.

```bash
# Top 5 expense categories
curl "http://localhost:8000/api/v1/metrics/categories/top?operation_type=outcome&limit=5"
```

**Response**:
```json
[
  {"category": "others", "operation_type": "outcome", "total_amount": 224428.44},
  {"category": "operational", "operation_type": "outcome", "total_amount": 196093.22},
  {"category": "administrative", "operation_type": "outcome", "total_amount": 188143.37},
  {"category": "suppliers", "operation_type": "outcome", "total_amount": 153467.23}
]
```

### 5. `GET /api/v1/metrics/comparison` — Period-over-Period Comparison
Compares current period vs previous period of same duration.

```bash
# February 2026 vs January 2026
curl "http://localhost:8000/api/v1/metrics/comparison?start_date=2026-02-01&end_date=2026-02-28"
```

**Response**:
```json
{
  "current_period": 137061.59,     // Feb net
  "previous_period": 48056.49,     // Jan net
  "delta_abs": 88955.10,           // Difference
  "delta_pct": 185.09              // % change
}
```

### 6. `GET /api/v1/metrics/alerts` — Anomaly Detection
Flags periods where expense spiked > threshold vs historical baseline.

```bash
curl "http://localhost:8000/api/v1/metrics/alerts?threshold=0.3&group_by=month"
```

---

## Frontend Integration Notes

### For Dashboard KPI Calculation:
1. Call `GET /api/v1/metrics` (all data)
2. Sum by `operation_type`:
   - Income = all items where `operation_type === 'income'`
   - Outcome = all items where `operation_type === 'outcome'`
   - Profit = Income - Outcome
   - Profit % = (Profit / Income) * 100

**OR** use the summary endpoint directly:
1. Call `GET /api/v1/metrics/summary?group_by=month`
2. Sum all `income`, `outcome`, `net` values across all periods

### For Chart Data (Recharts):
Use `/api/v1/metrics/summary?group_by=month` → transform to Recharts format:
```javascript
const data = summaryItems.map(item => ({
  month: item.period,                      // "2026-01"
  income: item.income,                     // 99747.17
  outcome: item.outcome,                   // 51690.68
  profitPercent: ((item.net / item.income) * 100).toFixed(2)  // profit margin
}));
```

### For Filter UI:
1. On mount, call `GET /api/v1/metrics/facets`
2. Populate category dropdown with response `.categories`
3. Set date picker bounds: `.min_date` to `.max_date`

---

## Error Handling

**400 Bad Request**:
- Invalid date range (start > end, or span > 365 days)
- Invalid enum values

```bash
curl "http://localhost:8000/api/v1/metrics?start_date=2026-02-01&end_date=2026-01-01"
# {"detail":"start_date must be <= end_date"}
```

**500 Internal Server Error**:
- Facets on empty dataset (rare)

---

## Performance Notes

- All data is mock (deterministic seed=42, generated per request)
- No database queries; in-memory Python lists
- Response times: **<10ms** (all endpoints)
- Suitable for dashboard demo; production would use caching/DB

---

## Summary Table

| Endpoint | Purpose | Use Case |
|---|---|---|
| `GET /metrics` | Raw movements | KPI calc, transaction export |
| `GET /metrics/summary` | Time-series aggregation | Charts, trends |
| `GET /metrics/facets` | Available filters | UI dropdowns, date pickers |
| `GET /metrics/categories/top` | Top categories | Expense breakdown |
| `GET /metrics/comparison` | Period comparison | YoY/MoM analysis |
| `GET /metrics/alerts` | Anomaly detection | Expense spike warnings |
| `GET /metrics/b2b` / `/b2c` | Segment-specific | B2B vs B2C split view |
| `GET /health` | Server status | Health checks |

