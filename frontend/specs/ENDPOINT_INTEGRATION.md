# 3 Core Endpoints & Frontend Integration

## 1️⃣ `/api/v1/metrics` — Raw Data Feed
```
┌─────────────────────────────────┐
│   GET /api/v1/metrics           │
│   (all 360 movements)           │
└──────────────┬──────────────────┘
               │
               ▼
        ┌──────────────┐
        │  Frontend    │
        │ App.tsx      │
        └──────────────┘
               │
        ┌──────┴─────────────┐
        ▼                    ▼
    ┌────────────┐    ┌──────────────┐
    │computeKPIs│    │computeMonthly│
    │           │    │  Data        │
    └────────────┘    └──────────────┘
        │                    │
        ▼                    ▼
   ┌─────────┐         ┌──────────────┐
   │  KPIRow │         │   Charts     │
   │ (cards) │         │  (Recharts)  │
   └─────────┘         └──────────────┘

Data flow:
  movements[] → sum(income), sum(outcome), profit, profit%
              → group by month → { month, income, outcome, profitPercent }
```

---

## 2️⃣ `/api/v1/metrics/summary` — Aggregated Time Series
```
┌─────────────────────────────────┐
│ GET /metrics/summary?group_by=  │
│ month                           │
│ (12 monthly periods)            │
└──────────────┬──────────────────┘
               │
        ┌──────▼──────────────┐
        │ [MonthlyDataPoint]  │
        │                     │
        │ 2025-12: -35017.53  │
        │ 2026-01: 48056.49   │
        │ 2026-02: 137061.59  │
        │ ...                 │
        │ 2026-11: 25524.73   │
        └──────────┬──────────┘
                   │
                   ▼
        ┌──────────────────┐
        │  Recharts Bars   │
        │  (IncomeOutcome) │
        │  (ProfitPercent) │
        └──────────────────┘
```

**Frontend usage**:
```typescript
// Transform for Recharts
const chartData = summaryData.map(item => ({
  month: item.period,                              // "2026-02"
  income: item.income,                             // 161924.67
  outcome: item.outcome,                           // 24863.08
  profitPercent: ((item.net / item.income)*100)    // 85.07%
}));
```

---

## 3️⃣ `/api/v1/metrics/facets` — Filter Metadata
```
┌────────────────────────────────┐
│ GET /metrics/facets            │
│ (once on mount)                │
└──────────────┬─────────────────┘
               │
        ┌──────▼─────────────────┐
        │ MetricsFacets          │
        │                        │
        │ operation_types: []    │
        │ business_types: []     │
        │ categories: []         │
        │ min_date: "2025-12-02" │
        │ max_date: "2026-11-27" │
        └──────────┬─────────────┘
                   │
        ┌──────────┴──────────────┐
        ▼                         ▼
    ┌─────────┐           ┌────────────────┐
    │Dropdowns│           │DatePickerBounds│
    │category │           │                │
    │type     │           │min/max dates   │
    └─────────┘           └────────────────┘
```

**Frontend usage**:
```typescript
// Initialize filter UI on page load
async function initFilters() {
  const facets = await fetch('/api/v1/metrics/facets').then(r => r.json());
  
  // Populate category selector
  categorySelect.innerHTML = facets.categories
    .map(c => `<option>${c}</option>`)
    .join('');
  
  // Set date range bounds
  dateRangePicker.min = facets.min_date;
  dateRangePicker.max = facets.max_date;
}
```

---

## Full Dashboard Flow

```
┌─────────────────────────────────────────────┐
│          App.tsx useEffect()                │
│         (component mounted)                 │
└──────────────┬──────────────────────────────┘
               │
        ┌──────┴─────────────────┐
        │                        │
        ▼                        ▼
   Call 1:               Optional:
   GET /metrics          GET /metrics/facets
        │                        │
        │ (parse)                │ (init UI)
        │                        │
        ▼                        ▼
   computeKPIs()         Update filter
   computeMonthly()      dropdowns
        │                        │
        │ setMetrics()           │ setFacets()
        │ setMonthlyData()       │
        │                        │
        └──────────┬─────────────┘
                   │
                   ▼
        ┌────────────────────┐
        │  Render complete   │
        │                    │
        │ ┌─KPI Cards      │
        │ ┌─Income/Outcome  │
        │   Chart            │
        │ ┌─Profit % Chart   │
        └────────────────────┘
```

---

## Data Volumes & Latency

| Endpoint | Records | Response Size | Latency |
|---|---|---|---|
| `/metrics` | 360 | ~25 KB | <5ms |
| `/metrics/summary` | 12 | ~600 bytes | <1ms |
| `/metrics/facets` | — | ~300 bytes | <1ms |

**Total dashboard load**: ~6ms (all 3 calls in parallel)

---

## State Management in Frontend

```typescript
// App.tsx state
const [metrics, setMetrics] = useState<KPIMetrics | null>(null);         // sum(income), sum(outcome), profit, profit%
const [monthlyData, setMonthlyData] = useState<MonthlyDataPoint[]>([]);  // 12 months time series
const [loading, setLoading] = useState(true);                             // UI skeleton state
const [error, setError] = useState<string | null>(null);                  // Error banner

// Flow:
// 1. loading=true  → show skeletons
// 2. fetch /metrics → computeKPIs, computeMonthly
// 3. loading=false, metrics set, error=null → show charts
// 4. if error      → show error banner, hide data
```

---

## Recommended Frontend Enhancements

Based on available endpoints, the dashboard could add:

1. **Period Comparison** (`GET /metrics/comparison`)
   - "Feb 2026 vs Jan 2026: +113.4% profit increase"
   - Add a comparison card below KPIs

2. **Top Categories** (`GET /metrics/categories/top`)
   - "Top 5 expense categories" pie chart
   - Drill-down from outcome summary

3. **Anomaly Alerts** (`GET /metrics/alerts`)
   - Red flag: "November expenses +35% above baseline"
   - Add alert banner if threshold exceeded

4. **Business Segment Split** (`GET /metrics/b2b`, `/b2c`)
   - Toggle: "Show B2B / B2C / All"
   - Side-by-side comparison cards

5. **Date Range Filter**
   - Use facets `.min_date` / `.max_date`
   - Re-call `/metrics/summary` with `start_date`, `end_date`
   - Dynamic chart update

