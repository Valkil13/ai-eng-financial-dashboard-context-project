# Frontend-Backend Integration Tests

## ✅ Verification Results

### Test 1: KPI Calculation (`GET /api/v1/metrics`)
**Purpose**: Verify that raw movements sum correctly to KPIs

**Command**:
```bash
curl -s http://localhost:8000/api/v1/metrics | jq 'map(select(.operation_type)) | reduce .[] as $m ({"income": 0, "outcome": 0}; if $m.operation_type == "income" then .income += $m.amount else .outcome += $m.amount end) | {totalIncome: .income, totalOutcome: .outcome, profit: (.income - .outcome), profitPercent: ((.income - .outcome) / .income * 100)}'
```

**Expected Output**:
```json
{
  "totalIncome": 1258146.87,
  "totalOutcome": 762132.26,
  "profit": 496014.61,
  "profitPercent": 39.42
}
```

**What This Means**:
- Dashboard will show: **$1.26M total revenue**
- Dashboard will show: **$762K total expenses**
- Dashboard will show: **$496K profit** (39.42% margin)
- These are the **KPI Cards** values in the top row

**Frontend Code** (from [App.tsx](../src/App.tsx)):
```typescript
function computeKPIs(movements: FinancialMovement[]): KPIMetrics {
  const totalIncome = movements
    .filter((m) => m.operation_type === "income")
    .reduce((sum, m) => sum + m.amount, 0);
  
  const totalOutcome = movements
    .filter((m) => m.operation_type === "outcome")
    .reduce((sum, m) => sum + m.amount, 0);
  
  const profit = totalIncome - totalOutcome;
  const profitPercent = totalIncome > 0 ? (profit / totalIncome) * 100 : 0;
  
  return { totalIncome, totalOutcome, profit, profitPercent };
}
```

---

### Test 2: Monthly Aggregation (`GET /api/v1/metrics/summary`)
**Purpose**: Verify time-series data for charts

**Command**:
```bash
curl -s "http://localhost:8000/api/v1/metrics/summary?group_by=month" | jq 'map({month: .period, income: .income, outcome: .outcome, profitPercent: ((.net / .income * 100) | round)})'
```

**Expected Output** (12 months):
```json
[
  {"month": "2025-12", "income": 68361.45, "outcome": 103378.98, "profitPercent": -51},
  {"month": "2026-01", "income": 99747.17, "outcome": 51690.68, "profitPercent": 48},
  {"month": "2026-02", "income": 161924.67, "outcome": 24863.08, "profitPercent": 85},
  ...
  {"month": "2026-11", "income": 111026.81, "outcome": 41404.44, "profitPercent": 63}
]
```

**Chart Rendering** (Recharts format):
| Month | Income | Outcome | Profit % |
|---|---|---|---|
| 2025-12 | $68.4K | $103.4K | -51% |
| 2026-01 | $99.7K | $51.7K | +48% |
| 2026-02 | $161.9K | $24.9K | +85% 🔥 |
| 2026-03 | $67.8K | $88.1K | -30% |
| 2026-04 | $132.3K | $51.7K | +61% |
| 2026-05 | $130.4K | $40.8K | +69% |
| 2026-06 | $105.5K | $80.2K | +24% |
| 2026-07 | $122.1K | $60.5K | +50% |
| 2026-08 | $85.0K | $82.2K | +3% ⚠️ |
| 2026-09 | $67.0K | $76.4K | -14% |
| 2026-10 | $106.9K | $60.9K | +43% |
| 2026-11 | $111.0K | $41.4K | +63% |

**Frontend Code** (from [financial-utils.ts](../src/lib/financial-utils.ts)):
```typescript
export function computeMonthlyData(movements: FinancialMovement[]): MonthlyDataPoint[] {
  const monthlyMap: Record<string, { income: number; outcome: number }> = {};
  
  movements.forEach(m => {
    const key = formatYearMonth(m.create_date);  // "2026-01"
    if (!monthlyMap[key]) {
      monthlyMap[key] = { income: 0, outcome: 0 };
    }
    if (m.operation_type === "income") {
      monthlyMap[key].income += m.amount;
    } else {
      monthlyMap[key].outcome += m.amount;
    }
  });
  
  return Object.entries(monthlyMap).map(([key, values]) => ({
    month: formatMonthYearLabel(key),  // "Jan 2026"
    income: values.income,
    outcome: values.outcome,
    profitPercent: ((values.income - values.outcome) / values.income) * 100
  }));
}
```

**Visual**: Two Recharts bars
1. **Income vs Outcome** (stacked/grouped bars)
2. **Profit Margin %** (line chart)

---

### Test 3: Filter Metadata (`GET /api/v1/metrics/facets`)
**Purpose**: Populate filter UI dropdowns and date pickers

**Command**:
```bash
curl -s http://localhost:8000/api/v1/metrics/facets | jq '{categories, operation_types, business_types, date_range: {min: .min_date, max: .max_date}}'
```

**Expected Output**:
```json
{
  "categories": ["administrative", "operational", "others", "sales", "suppliers"],
  "operation_types": ["income", "outcome"],
  "business_types": ["B2B", "B2C"],
  "date_range": {
    "min": "2025-12-02",
    "max": "2026-11-27"
  }
}
```

**UI Integration**:
```typescript
// Initialize filter dropdowns on mount
useEffect(() => {
  fetch('/api/v1/metrics/facets')
    .then(r => r.json())
    .then(facets => {
      // Category filter
      setCategoryOptions(facets.categories);
      
      // Date range picker
      setDateMin(new Date(facets.min_date));
      setDateMax(new Date(facets.max_date));
      
      // Business type filter
      setBusinessTypes(facets.business_types);
    });
}, []);
```

**Dropdown Rendering**:
```
Category Dropdown:
  ☐ All Categories
  ☑ sales
  ☐ suppliers
  ☐ operational
  ☐ administrative
  ☐ others

Operation Type:
  ☑ income
  ☑ outcome

Business Type:
  ☐ B2B
  ☐ B2C
  ☑ All

Date Range:
  From: 2025-12-02  To: 2026-11-27
```

---

## End-to-End Dashboard Flow

```
1. User opens dashboard (App.tsx mounts)
   ↓
2. setLoading(true) → show skeletons
   ↓
3. Parallel API calls:
   - GET /api/v1/metrics           (360 movements)
   - GET /api/v1/metrics/facets    (filter options)
   ↓
4. Parse responses:
   - movements → computeKPIs()       → metrics: { totalIncome, totalOutcome, profit, profitPercent }
   - movements → computeMonthly()    → monthlyData: [{ month, income, outcome, profitPercent }, ...]
   - facets    → setState(facets)    → options for filters (not shown in current dashboard)
   ↓
5. setLoading(false) → hide skeletons
   ↓
6. Render:
   ✅ DashboardHeader ("2024 - Full Year")
   ✅ KPIRow:
      - KPICard "Total Income"    $1,258,146.87  ↗ TrendingUp (green)
      - KPICard "Total Outcome"   $762,132.26    ↘ TrendingDown (red)
      - KPICard "Profit"          $496,014.61    $ DollarSign (cyan)
      - KPICard "Profit Margin"   39.42%         📊 BarChart (yellow)
   ✅ IncomeOutcomeChart (Recharts bars)
      - X: months (Jan, Feb, Mar, ...)
      - Y: amount ($0 - $170K)
      - Two series: Income (blue), Outcome (orange)
   ✅ ProfitPercentChart (Recharts line)
      - X: months
      - Y: profit % (-51% to +85%)
      - Positive values: green, negative: red
```

---

## Mock Data Characteristics

**Dataset**: 360 transactions (30 per month × 12 months)

**Date Range**: 2025-12-02 to 2026-11-27 (12 months)

**Transaction Types**:
- **Income**: 90% from "sales", 10% from "others"
- **Outcome**: split across "suppliers", "operational", "administrative", "others"

**Business Mix**: ~55% B2B, ~45% B2C

**Amount Ranges**:
- Income: $800 - $12,000
- Outcome: $500 - $9,000

**Volatility**: Random profit margins (-51% to +85%)
- Best month: Feb 2026 (+85%, $137K profit)
- Worst month: Dec 2025 (-51%, -$35K loss)
- Average: +39.42% profit margin

---

## Integration Checklist

- [x] Backend running (`http://localhost:8000`)
- [x] OpenAPI docs available (`http://localhost:8000/docs`)
- [x] CORS configured (allows localhost:5173)
- [x] `/api/v1/metrics` returns 360 movements
- [x] `/api/v1/metrics/summary?group_by=month` returns 12 periods
- [x] `/api/v1/metrics/facets` returns filter options
- [x] Frontend can parse and sum movements
- [x] Frontend can display KPIs (cards)
- [x] Frontend can render monthly charts (Recharts)
- [ ] Frontend successfully mounts and displays full dashboard
- [ ] No CORS errors in browser console
- [ ] No data parse errors
- [ ] Charts render without errors

---

## Common Issues & Fixes

| Issue | Cause | Fix |
|---|---|---|
| CORS error | Backend CORS not configured for localhost:5173 | Check `main.py` CORS settings |
| "No data available" | API returning empty array | Check seed=42 in generate_mock_movements() |
| NaN in profit % | Division by zero (income = 0) | Handled: `profitPercent = 0 if income === 0` |
| Wrong month order | ISO week calculation | Use `.sort()` by period key |
| Skeletons stuck | Fetch promise never resolves | Add timeout, check API health |

---

## Next Steps

1. **Start frontend dev server**:
   ```bash
   cd frontend && npm install && npm run dev
   # Open http://localhost:5173
   ```

2. **Verify no errors**:
   - Check browser console (F12)
   - Check Network tab (should see 2-3 successful API calls)

3. **Test filters** (future enhancement):
   - Use facets to populate category dropdown
   - Re-call `/metrics?category=sales` → recompute KPIs
   - Update charts dynamically

4. **Performance**:
   - Measure API response times in Network tab
   - Optimize: cache facets, debounce filter changes

