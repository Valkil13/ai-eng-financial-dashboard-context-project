# Frontend Specs — API Types Module

**Created**: Dec 8, 2026  
**Status**: ✅ Complete

---

## 📋 Module Contents

### 1. `api-types.ts` (14.4 KB)
Complete TypeScript interfaces for all backend API endpoints.

**Sections**:

#### Core Data Types
- `OperationType` = 'income' | 'outcome'
- `Category` = 'suppliers' | 'sales' | 'operational' | 'administrative' | 'others'
- `BusinessType` = 'B2B' | 'B2C'
- `GroupBy` = 'day' | 'week' | 'month'

#### Endpoint 1: GET /api/v1/metrics
- **FinancialMovement**: Single transaction
- **MetricsResponse**: FinancialMovement[]

#### Endpoint 2: GET /api/v1/metrics/summary
- **MetricsSummaryItem**: Single period aggregation
- **MetricsSummaryResponse**: MetricsSummaryItem[]

#### Endpoint 3: GET /api/v1/metrics/facets
- **FacetsResponse**: Filter options + date range

#### Bonus Endpoints
- **CategoryEntry** / **TopCategoriesResponse**: Top categories ranking
- **MetricsComparison**: Period-over-period comparison
- **AlertEntry** / **AlertsResponse**: Expense anomalies
- **BusinessSegmentResponse**: B2B/B2C filtered movements

#### Computed Types (Frontend)
- **KPIMetrics**: Summed KPIs (income, outcome, profit, margin%)
- **MonthlyDataPoint**: Chart-ready monthly data
- **ComparativeMetrics**: Comparison table row
- **PeriodComparison**: Current vs previous period
- **SegmentComparison**: B2B vs B2C breakdown

#### Utility Types
- **FilterOptions**: User-selected filters
- **APIError**: Error response wrapper
- **PaginatedResponse<T>**: Future pagination support

#### Type Guards (Runtime Validation)
- `isOperationType()`
- `isCategory()`
- `isBusinessType()`
- `isGroupBy()`
- `isAPIError()`

#### Constants (for Dropdowns)
- `OPERATION_TYPES`
- `CATEGORIES`
- `BUSINESS_TYPES`
- `GROUP_BY_OPTIONS`

---

### 2. `api-types-usage.md` (13.9 KB)
Practical examples and integration patterns.

**Sections**:

1. **Core Endpoints Usage**
   - Fetch and compute KPIs
   - Fetch and transform for charts
   - Initialize filter UI

2. **Bonus Endpoints Usage**
   - Top categories
   - Period comparison
   - Alert detection
   - Business segment analysis

3. **Component Integration Examples**
   - App.tsx integration
   - State management pattern

4. **Error Handling**
   - Type guard usage
   - API error handling

5. **Data Transformation Utilities**
   - Summary to chart format
   - Period formatting
   - Percentage calculations

---

## 🎯 Key Interfaces for 3 Functionalities

### Functionality 1: Dashboard KPIs
**Interfaces**: `FinancialMovement`, `MetricsResponse`, `KPIMetrics`

```typescript
// Fetch raw movements
const movements: MetricsResponse = await fetch('/api/v1/metrics').then(r => r.json())

// Compute KPIs
const kpis: KPIMetrics = {
  totalIncome: 1258146.87,
  totalOutcome: 762132.26,
  profit: 496014.61,
  profitPercent: 39.42
}
```

### Functionality 2: Charts (Income/Outcome, Profit %)
**Interfaces**: `MetricsSummaryItem`, `MetricsSummaryResponse`, `MonthlyDataPoint`

```typescript
// Fetch monthly aggregation
const summary: MetricsSummaryResponse = await fetch('/api/v1/metrics/summary').then(r => r.json())

// Transform to chart format
const chartData: MonthlyDataPoint[] = summary.map(item => ({
  month: 'Feb 2026',
  income: 161924.67,
  outcome: 24863.08,
  profitPercent: 85.07
}))
```

### Functionality 3: Filter UI (Dropdowns, Date Pickers)
**Interfaces**: `FacetsResponse`

```typescript
// Fetch filter options
const facets: FacetsResponse = await fetch('/api/v1/metrics/facets').then(r => r.json())

// Result:
{
  operation_types: ['income', 'outcome'],
  business_types: ['B2B', 'B2C'],
  categories: ['administrative', 'operational', 'others', 'sales', 'suppliers'],
  min_date: '2025-12-02',
  max_date: '2026-11-27'
}
```

---

## 🔄 Bonus Features

### Feature 4: Expense Categories Breakdown
**Interfaces**: `CategoryEntry`, `TopCategoriesResponse`

```typescript
const topCategories: TopCategoriesResponse = await fetch(
  '/api/v1/metrics/categories/top?operation_type=outcome&limit=5'
).then(r => r.json())
```

### Feature 5: Period Comparison
**Interfaces**: `MetricsComparison`, `PeriodComparison`

```typescript
const comparison: MetricsComparison = await fetch(
  '/api/v1/metrics/comparison?start_date=2026-02-01&end_date=2026-02-28'
).then(r => r.json())
```

### Feature 6: Expense Alerts
**Interfaces**: `AlertEntry`, `AlertsResponse`

```typescript
const alerts: AlertsResponse = await fetch(
  '/api/v1/metrics/alerts?threshold=0.3&group_by=month'
).then(r => r.json())
```

### Feature 7-8: Business Segments
**Interfaces**: `BusinessSegmentResponse`, `SegmentComparison`

```typescript
const b2bMovements: BusinessSegmentResponse = await fetch('/api/v1/metrics/b2b').then(r => r.json())
const b2cMovements: BusinessSegmentResponse = await fetch('/api/v1/metrics/b2c').then(r => r.json())
```

---

## 📊 Comparative Table Types

### ComparativeMetrics
```typescript
interface ComparativeMetrics {
  label: string              // "February 2026"
  income: number             // 161924.67
  outcome: number            // 24863.08
  net: number                // 137061.59
  margin: number             // 85.07
  trend: 'up' | 'down' | 'flat'
}
```

### PeriodComparison
```typescript
interface PeriodComparison {
  current: ComparativeMetrics
  previous: ComparativeMetrics
  delta: {
    income: number
    outcome: number
    net: number
    margin: number
  }
}
```

### SegmentComparison
```typescript
interface SegmentComparison {
  b2b: ComparativeMetrics
  b2c: ComparativeMetrics
  total: ComparativeMetrics
}
```

---

## 🔒 Type Safety Features

✅ **Full TypeScript strict mode support**
- No `any` types
- All properties properly typed
- Discriminated unions for enums

✅ **Runtime validation**
- Type guard functions for each enum
- APIError type for error responses
- Falsy value checks

✅ **IDE support**
- JSDoc comments on all types
- @example annotations
- Parameter descriptions

✅ **Reusable constants**
- `CATEGORIES`, `OPERATION_TYPES`, `BUSINESS_TYPES`, `GROUP_BY_OPTIONS`
- Safe for dropdown rendering

✅ **Generic utilities**
- `PaginatedResponse<T>` for future API changes
- `FilterOptions` for consistent filter state
- Utility functions for common transformations

---

## 🚀 Integration Steps

1. **Copy `api-types.ts`** to `frontend/src/lib/api-types.ts`

2. **Update imports** in components:
   ```typescript
   import {
     type FinancialMovement,
     type MetricsResponse,
     type KPIMetrics,
     type FacetsResponse,
     // ... other types
   } from '@/lib/api-types'
   ```

3. **Use in API calls**:
   ```typescript
   const movements: MetricsResponse = await fetch('/api/v1/metrics').then(r => r.json())
   ```

4. **Add to App.tsx state**:
   ```typescript
   const [metrics, setMetrics] = useState<KPIMetrics | null>(null)
   const [monthlyData, setMonthlyData] = useState<MonthlyDataPoint[]>([])
   const [facets, setFacets] = useState<FacetsResponse | null>(null)
   ```

5. **Use type guards for errors**:
   ```typescript
   if (isAPIError(data)) {
     setError(data.detail) // Type-safe error message
   }
   ```

---

## 📝 Example: Complete Component Integration

```typescript
import { useEffect, useState } from 'react'
import {
  type FacetsResponse,
  type KPIMetrics,
  type MonthlyDataPoint,
  type FilterOptions,
  isAPIError,
} from '@/lib/api-types'
import { fetchMetrics, fetchSummary, fetchFacets } from '@/lib/api-service'

export function App() {
  const [metrics, setMetrics] = useState<KPIMetrics | null>(null)
  const [monthlyData, setMonthlyData] = useState<MonthlyDataPoint[]>([])
  const [facets, setFacets] = useState<FacetsResponse | null>(null)
  const [filters, setFilters] = useState<FilterOptions>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)

    Promise.all([
      fetchMetrics(filters),
      fetchSummary(filters),
      fetchFacets(),
    ])
      .then(([movements, summary, facetData]) => {
        const kpis = computeKPIs(movements)
        const chart = transformToMonthlyData(summary)
        
        setMetrics(kpis)
        setMonthlyData(chart)
        setFacets(facetData)
      })
      .catch(err => {
        const message = isAPIError(err) 
          ? err.detail 
          : err.message ?? 'Unknown error'
        setError(message)
      })
      .finally(() => setLoading(false))
  }, [filters])

  if (loading) return <div>Loading...</div>
  if (error) return <div className="error">Error: {error}</div>

  return (
    <>
      <KPIRow metrics={metrics} />
      <Charts monthlyData={monthlyData} />
      <Filters facets={facets} onFilterChange={setFilters} />
    </>
  )
}
```

---

## 📚 File Organization

```
frontend/
├── specs/
│   ├── README.md                      (This file)
│   ├── api-types.ts                   ← Type definitions
│   ├── api-types-usage.md             ← Examples & patterns
│   ├── ENDPOINT_INTEGRATION.md        ← Data flow diagrams
│   └── INDEX.md                       ← This index
│
├── src/
│   ├── lib/
│   │   ├── api-types.ts               ← Copy of types (or import from specs)
│   │   ├── api-service.ts             ← Fetch wrapper (optional)
│   │   ├── financial-types.ts         ← Existing types
│   │   └── financial-utils.ts         ← Existing utils
│   │
│   ├── components/
│   │   ├── dashboard/
│   │   │   ├── kpi-row.tsx
│   │   │   ├── income-outcome-chart.tsx
│   │   │   └── profit-percent-chart.tsx
│   │   └── ui/
│   │       ├── card.tsx
│   │       └── skeleton.tsx
│   │
│   ├── App.tsx                        ← Updated with types
│   └── main.tsx
```

---

## ✅ Verification Checklist

- [x] All 10 backend endpoints covered
- [x] All 3 core functionalities have types
- [x] Comparison types included (CategoryEntry, AlertEntry, etc.)
- [x] Type guards implemented
- [x] Constants exported (for dropdowns)
- [x] JSDoc documentation added
- [x] Usage examples provided
- [x] Error handling patterns shown
- [ ] Integration into actual components (next step)
- [ ] Vitest tests for type validation (next step)

---

## 🔗 Related Documentation

- [BACKEND_ENDPOINTS_EXPLORATION.md](../BACKEND_ENDPOINTS_EXPLORATION.md)
- [INTEGRATION_TESTS.md](../INTEGRATION_TESTS.md)
- [ENDPOINT_INTEGRATION.md](./ENDPOINT_INTEGRATION.md)
- [api-types-usage.md](./api-types-usage.md)

