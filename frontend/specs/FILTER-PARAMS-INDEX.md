# Frontend Specs — Filter & Parameter Types Module Index

Navigation hub for `api-tipes.ts` and related documentation.

## 📚 Module Overview

This module provides **request parameter types** and **utility functions** for the Financial Dashboard's core filtering and configuration features.

**What's inside:**
- **DateRangeFilter** — Temporal filtering (all endpoints)
- **AlertParams** — Expense anomaly detection configuration
- **TopCategoriesParams** — Category ranking & pagination
- **Type guards & validation functions**
- **Display constants & presets**

---

## 🎯 Quick Navigation

### For DateRangeFilter Users
- **What:** Filter metrics by date range (start_date, end_date)
- **Where:** [api-tipes.ts — DateRangeFilter (line 35)](file:///workspaces/ai-eng-financial-dashboard-context-project/frontend/specs/api-tipes.ts)
- **Learn:** [api-tipes-usage.md — DateRangeFilter](file:///workspaces/ai-eng-financial-dashboard-context-project/frontend/specs/api-tipes-usage.md#daterangefilter--temporal-filtering)
- **Functions:**
  - `validateDateRange(filter, context)` — Validate date range
  - `dateRangeToParams(filter)` — Convert to query params

### For AlertParams Users
- **What:** Configure expense anomaly detection (threshold, min_duration)
- **Where:** [api-tipes.ts — AlertParams (line 161)](file:///workspaces/ai-eng-financial-dashboard-context-project/frontend/specs/api-tipes.ts)
- **Learn:** [api-tipes-usage.md — AlertParams](file:///workspaces/ai-eng-financial-dashboard-context-project/frontend/specs/api-tipes-usage.md#alertparams--anomaly-detection)
- **Functions:**
  - `validateAlertParams(params)` — Validate alert config
  - `alertParamsToParams(params)` — Convert to query params
- **Presets:**
  - `ALERT_PRESETS.SENSITIVE` — 10% threshold, 1 period
  - `ALERT_PRESETS.BALANCED` — 30% threshold, 1 period (recommended)
  - `ALERT_PRESETS.SUSTAINED` — 50% threshold, 2+ periods
  - `ALERT_PRESETS.CONSERVATIVE` — 100% threshold, 3+ periods

### For TopCategoriesParams Users
- **What:** Fetch top categories with pagination & sorting
- **Where:** [api-tipes.ts — TopCategoriesParams (line 275)](file:///workspaces/ai-eng-financial-dashboard-context-project/frontend/specs/api-tipes.ts)
- **Learn:** [api-tipes-usage.md — TopCategoriesParams](file:///workspaces/ai-eng-financial-dashboard-context-project/frontend/specs/api-tipes-usage.md#topcategoriesparams--category-rankings)
- **Functions:**
  - `validateTopCategoriesParams(params)` — Validate category config
  - `topCategoriesToParams(params)` — Convert to query params
- **Presets:**
  - `TOP_CATEGORIES_PRESETS.DASHBOARD` — Top 5 (widgets)
  - `TOP_CATEGORIES_PRESETS.SIDEBAR` — Top 10 (navigation)
  - `TOP_CATEGORIES_PRESETS.DETAILED` — Top 20 (analytics)
  - `TOP_CATEGORIES_PRESETS.PAGINATED` — 10 per page (tables)
  - `TOP_CATEGORIES_PRESETS.ALPHABETICAL` — All, sorted by name

---

## 📋 Complete Type Reference

### Core Interfaces

| Type | Purpose | Fields |
|------|---------|--------|
| **DateRangeFilter** | Temporal filtering | `start_date?`, `end_date?` |
| **AlertParams** | Anomaly detection config | `threshold?`, `min_duration?`, `date_range?` |
| **TopCategoriesParams** | Category ranking config | `operation_type` (required), `limit?`, `offset?`, `sort_by?`, `business_type?`, `category?`, `date_range?` |
| **CombinedFilters** | All filters combined | Extends `DateRangeFilter` with optional alert & category fields |

### Validation & Helper Interfaces

| Type | Purpose |
|------|---------|
| `DateRangeValidation` | Result from `validateDateRange()` |
| `DateRangeContext` | Min/max bounds for validation |
| `AlertParamsValidation` | Result from `validateAlertParams()` |
| `TopCategoriesValidation` | Result from `validateTopCategoriesParams()` |

### Type Guards

All type guards available for runtime validation:

```typescript
isOperationType(value)        // 'income' | 'outcome'
isBusinessType(value)         // 'B2B' | 'B2C'
isSortOption(value)           // 'amount' | 'category' | 'frequency'
isDateRangeFilter(value)      // DateRangeFilter object
isAlertParams(value)          // AlertParams object
isTopCategoriesParams(value)  // TopCategoriesParams object
```

### Display Constants

```typescript
OPERATION_TYPE_OPTIONS       // ['income', 'outcome']
BUSINESS_TYPE_OPTIONS        // ['B2B', 'B2C']
SORT_OPTIONS                 // ['amount', 'category', 'frequency']
SORT_LABELS                  // { amount: 'Total Amount', ... }
OPERATION_TYPE_LABELS        // { income: 'Income', ... }
BUSINESS_TYPE_LABELS         // { B2B: 'Business to Business', ... }
```

---

## 🔧 Implementation Steps

### Step 1: Import Types

```typescript
import type {
  DateRangeFilter,
  AlertParams,
  TopCategoriesParams,
  CombinedFilters,
} from '@/specs/api-tipes'
import {
  validateDateRange,
  validateAlertParams,
  validateTopCategoriesParams,
  dateRangeToParams,
  alertParamsToParams,
  topCategoriesToParams,
  ALERT_PRESETS,
  TOP_CATEGORIES_PRESETS,
  OPERATION_TYPE_LABELS,
  BUSINESS_TYPE_LABELS,
  SORT_LABELS,
} from '@/specs/api-tipes'
```

### Step 2: Create State

```typescript
const [dateRange, setDateRange] = useState<DateRangeFilter>({ start_date: '2026-01-01' })
const [alertParams, setAlertParams] = useState<AlertParams>(ALERT_PRESETS.BALANCED)
const [topCatsParams, setTopCatsParams] = useState<TopCategoriesParams>({
  operation_type: 'outcome',
  limit: 5,
})
```

### Step 3: Validate & Fetch

```typescript
const dateValidation = validateDateRange(dateRange, { min_date, max_date })
if (!dateValidation.valid) {
  console.error(dateValidation.error)
  return
}

const qs = dateRangeToParams(dateRange)
const url = new URL('/api/v1/metrics')
Object.entries(qs).forEach(([k, v]) => url.searchParams.set(k, v))
const data = await fetch(url).then((r) => r.json())
```

### Step 4: Render UI

```typescript
<input
  type="date"
  value={dateRange.start_date || ''}
  onChange={(e) => setDateRange({ ...dateRange, start_date: e.target.value })}
/>

<select onChange={(e) => setAlertParams({ ...alertParams, threshold: parseFloat(e.target.value) })}>
  <option value={ALERT_PRESETS.SENSITIVE.threshold}>Sensitive</option>
  <option value={ALERT_PRESETS.BALANCED.threshold}>Balanced (Recommended)</option>
  <option value={ALERT_PRESETS.CONSERVATIVE.threshold}>Conservative</option>
</select>

<select onChange={(e) => setTopCatsParams({ ...topCatsParams, sort_by: e.target.value as any })}>
  {Object.entries(SORT_LABELS).map(([key, label]) => (
    <option key={key} value={key}>{label}</option>
  ))}
</select>
```

---

## ✅ Feature Checklist

Verify that your implementation covers all three functionalities:

### DateRangeFilter Implementation
- [ ] Import `DateRangeFilter` type
- [ ] Import `validateDateRange()` function
- [ ] Import `dateRangeToParams()` function
- [ ] Create state for date range (or use parent state)
- [ ] Add date input fields (HTML5 `<input type="date">`)
- [ ] Validate before API calls
- [ ] Convert to query params
- [ ] Fetch `/api/v1/metrics?start_date=...&end_date=...`
- [ ] Handle errors (show validation errors)

### AlertParams Implementation
- [ ] Import `AlertParams` type
- [ ] Import `ALERT_PRESETS` constant
- [ ] Import `validateAlertParams()` function
- [ ] Import `alertParamsToParams()` function
- [ ] Create state for alert config
- [ ] Add dropdown or slider for threshold
- [ ] Add spinner for min_duration
- [ ] Validate before API calls
- [ ] Fetch `/api/v1/metrics/alerts?threshold=...&min_duration=...`
- [ ] Display alerts (banner or list)

### TopCategoriesParams Implementation
- [ ] Import `TopCategoriesParams` type
- [ ] Import `TOP_CATEGORIES_PRESETS` constant
- [ ] Import `validateTopCategoriesParams()` function
- [ ] Import `topCategoriesToParams()` function
- [ ] Create state for category config
- [ ] Add dropdown for operation_type (income/outcome)
- [ ] Add dropdown for sort_by (amount/category/frequency)
- [ ] Add pagination controls (prev/next)
- [ ] Validate before API calls
- [ ] Fetch `/api/v1/metrics/categories/top?operation_type=...&limit=...&offset=...`
- [ ] Render category table/list

---

## 📖 Real-World Usage Examples

### Example 1: Monthly Dashboard Filter

```typescript
export function Dashboard() {
  const facets = useFacetsData() // Get min_date, max_date
  const [month, setMonth] = useState('2026-01')
  const dateRange: DateRangeFilter = {
    start_date: `${month}-01`,
    end_date: `${month}-31`,
  }

  const validation = validateDateRange(dateRange, {
    min_date: facets.min_date,
    max_date: facets.max_date,
  })

  if (!validation.valid) return <p>{validation.error}</p>

  return (
    <div>
      <input
        type="month"
        value={month}
        onChange={(e) => setMonth(e.target.value)}
      />
      <KPICards dateRange={dateRange} />
      <TopCategories dateRange={dateRange} />
    </div>
  )
}
```

### Example 2: Alert Sensitivity Selector

```typescript
export function AlertConfiguration() {
  const [preset, setPreset] = useState<keyof typeof ALERT_PRESETS>('BALANCED')

  return (
    <div>
      <label>Sensitivity:</label>
      <select value={preset} onChange={(e) => setPreset(e.target.value as any)}>
        {Object.keys(ALERT_PRESETS).map((key) => (
          <option key={key} value={key}>
            {key} ({ALERT_PRESETS[key as any].threshold * 100}% threshold)
          </option>
        ))}
      </select>
      <AlertList params={ALERT_PRESETS[preset]} />
    </div>
  )
}
```

### Example 3: Category Pagination

```typescript
export function CategoriesTable() {
  const [page, setPage] = useState(0)
  const params: TopCategoriesParams = {
    operation_type: 'outcome',
    limit: 10,
    offset: page * 10,
  }

  const validation = validateTopCategoriesParams(params)
  if (!validation.valid) return <p>{validation.error}</p>

  return (
    <div>
      <table>
        {/* Render categories */}
      </table>
      <button onClick={() => setPage(Math.max(0, page - 1))}>Previous</button>
      <button onClick={() => setPage(page + 1)}>Next</button>
    </div>
  )
}
```

---

## 🔗 Related Documentation

- [api-types.ts](file:///workspaces/ai-eng-financial-dashboard-context-project/frontend/specs/api-types.ts) — Response types for API endpoints
- [api-types-usage.md](file:///workspaces/ai-eng-financial-dashboard-context-project/frontend/specs/api-types-usage.md) — Usage guide for response types
- [INDEX.md](file:///workspaces/ai-eng-financial-dashboard-context-project/frontend/specs/INDEX.md) — Overall specs navigation
- [ENDPOINT_INTEGRATION.md](file:///workspaces/ai-eng-financial-dashboard-context-project/frontend/specs/ENDPOINT_INTEGRATION.md) — API endpoint details

---

## 📞 Quick Reference

**Lost?** Check this table:

| I need to... | Use this | Reference |
|-------------|----------|-----------|
| Filter by date | `DateRangeFilter` | [api-tipes.ts:35](file:///workspaces/ai-eng-financial-dashboard-context-project/frontend/specs/api-tipes.ts#L35) |
| Validate dates | `validateDateRange()` | [api-tipes.ts:117](file:///workspaces/ai-eng-financial-dashboard-context-project/frontend/specs/api-tipes.ts#L117) |
| Convert dates to URL | `dateRangeToParams()` | [api-tipes.ts:148](file:///workspaces/ai-eng-financial-dashboard-context-project/frontend/specs/api-tipes.ts#L148) |
| Detect expense anomalies | `AlertParams` + `ALERT_PRESETS` | [api-tipes.ts:161](file:///workspaces/ai-eng-financial-dashboard-context-project/frontend/specs/api-tipes.ts#L161) |
| Validate alerts config | `validateAlertParams()` | [api-tipes.ts:235](file:///workspaces/ai-eng-financial-dashboard-context-project/frontend/specs/api-tipes.ts#L235) |
| Convert alerts to URL | `alertParamsToParams()` | [api-tipes.ts:260](file:///workspaces/ai-eng-financial-dashboard-context-project/frontend/specs/api-tipes.ts#L260) |
| Fetch top categories | `TopCategoriesParams` + presets | [api-tipes.ts:275](file:///workspaces/ai-eng-financial-dashboard-context-project/frontend/specs/api-tipes.ts#L275) |
| Paginate categories | `TopCategoriesParams.limit/offset` | [api-tipes.ts:304](file:///workspaces/ai-eng-financial-dashboard-context-project/frontend/specs/api-tipes.ts#L304) |
| Sort categories | `TopCategoriesParams.sort_by` | [api-tipes.ts:316](file:///workspaces/ai-eng-financial-dashboard-context-project/frontend/specs/api-tipes.ts#L316) |
| Validate category params | `validateTopCategoriesParams()` | [api-tipes.ts:365](file:///workspaces/ai-eng-financial-dashboard-context-project/frontend/specs/api-tipes.ts#L365) |
| Convert category params to URL | `topCategoriesToParams()` | [api-tipes.ts:396](file:///workspaces/ai-eng-financial-dashboard-context-project/frontend/specs/api-tipes.ts#L396) |
| Render filter dropdowns | `OPERATION_TYPE_LABELS`, `BUSINESS_TYPE_LABELS`, `SORT_LABELS` | [api-tipes.ts:445](file:///workspaces/ai-eng-financial-dashboard-context-project/frontend/specs/api-tipes.ts#L445) |
| Check type at runtime | `isDateRangeFilter()`, `isAlertParams()`, etc. | [api-tipes.ts:424](file:///workspaces/ai-eng-financial-dashboard-context-project/frontend/specs/api-tipes.ts#L424) |

---

## 🎯 Next Steps

1. ✅ Read this index (you're doing it!)
2. 📖 Choose your use case and read relevant section in [api-tipes-usage.md](file:///workspaces/ai-eng-financial-dashboard-context-project/frontend/specs/api-tipes-usage.md)
3. 💻 Copy code example into your component
4. ✔️ Adjust types/imports for your project
5. 🧪 Test with real API data

Happy coding! 🚀
