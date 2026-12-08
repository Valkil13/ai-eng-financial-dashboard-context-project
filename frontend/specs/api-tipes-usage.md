# API Types Usage Guide — Filter & Parameter Types

Practical examples for using `DateRangeFilter`, `AlertParams`, and `TopCategoriesParams` in the Financial Dashboard.

## Table of Contents

1. [DateRangeFilter — Temporal Filtering](#daterangefilter--temporal-filtering)
2. [AlertParams — Anomaly Detection](#alertparams--anomaly-detection)
3. [TopCategoriesParams — Category Rankings](#topcategoriesparams--category-rankings)
4. [Combined Usage Patterns](#combined-usage-patterns)
5. [Error Handling](#error-handling)
6. [Real-World Examples](#real-world-examples)

---

## DateRangeFilter — Temporal Filtering

Filter financial data by date range. Used by `/metrics`, `/metrics/summary`, and `/metrics/categories/top`.

### Basic Usage

```typescript
import type { DateRangeFilter } from '@/specs/api-tipes'

// No filter (full dataset)
const noFilter: DateRangeFilter = {}

// Single day
const singleDay: DateRangeFilter = {
  start_date: '2026-01-15',
  end_date: '2026-01-15',
}

// Date range (month)
const january: DateRangeFilter = {
  start_date: '2026-01-01',
  end_date: '2026-01-31',
}

// Open-ended ranges
const fromDate: DateRangeFilter = { start_date: '2026-01-01' } // to end
const toDate: DateRangeFilter = { end_date: '2026-01-31' } // from start
```

### In React Component

```typescript
import { useState } from 'react'
import type { DateRangeFilter } from '@/specs/api-tipes'
import { validateDateRange, type DateRangeContext } from '@/specs/api-tipes'

export function DateRangeSelector() {
  const [filter, setFilter] = useState<DateRangeFilter>({
    start_date: '2026-01-01',
    end_date: '2026-01-31',
  })
  const [error, setError] = useState('')

  const facets = useFacetsData() // FacetsResponse with min/max dates
  const context: DateRangeContext = {
    min_date: facets.min_date,
    max_date: facets.max_date,
  }

  const handleDateChange = (newFilter: DateRangeFilter) => {
    const validation = validateDateRange(newFilter, context)
    if (!validation.valid) {
      setError(validation.error)
    } else {
      setFilter(newFilter)
      setError('')
    }
  }

  return (
    <div>
      <input
        type="date"
        value={filter.start_date || ''}
        min={context.min_date}
        max={context.max_date}
        onChange={(e) =>
          handleDateChange({ ...filter, start_date: e.target.value })
        }
      />
      <input
        type="date"
        value={filter.end_date || ''}
        min={context.min_date}
        max={context.max_date}
        onChange={(e) =>
          handleDateChange({ ...filter, end_date: e.target.value })
        }
      />
      {error && <p className="text-red-500">{error}</p>}
    </div>
  )
}
```

### Converting to Query Parameters

```typescript
import { dateRangeToParams } from '@/specs/api-tipes'

const filter: DateRangeFilter = { start_date: '2026-01-01', end_date: '2026-01-31' }
const params = dateRangeToParams(filter)
// { start_date: '2026-01-01', end_date: '2026-01-31' }

const url = new URL('http://localhost:8000/api/v1/metrics')
Object.entries(params).forEach(([key, value]) => {
  url.searchParams.set(key, value)
})

const response = await fetch(url).then((r) => r.json())
```

---

## AlertParams — Anomaly Detection

Configure expense anomaly detection with threshold and duration settings.

### Basic Usage

```typescript
import type { AlertParams } from '@/specs/api-tipes'
import { ALERT_PRESETS, validateAlertParams } from '@/specs/api-tipes'

// Using presets
const sensitive = ALERT_PRESETS.SENSITIVE // threshold: 0.1, min_duration: 1
const balanced = ALERT_PRESETS.BALANCED // threshold: 0.3, min_duration: 1
const conservative = ALERT_PRESETS.CONSERVATIVE // threshold: 1.0, min_duration: 3

// Custom configuration
const customParams: AlertParams = {
  threshold: 0.4, // Flag if expenses are 40%+ above baseline
  min_duration: 2, // For 2+ consecutive periods
}

// Validate before API call
const validation = validateAlertParams(customParams)
if (!validation.valid) {
  console.error(validation.error)
  // Use suggested correction
  const corrected = validation.suggested || customParams
}
```

### In React Component — Alert Banner

```typescript
import { useEffect, useState } from 'react'
import type { AlertParams, AlertsResponse } from '@/specs/api-tipes'
import { ALERT_PRESETS, alertParamsToParams } from '@/specs/api-tipes'

export function AlertBanner() {
  const [alerts, setAlerts] = useState<AlertsResponse>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchAlerts = async () => {
      setLoading(true)
      const params: AlertParams = ALERT_PRESETS.BALANCED
      const qs = alertParamsToParams(params)

      const url = new URL('http://localhost:8000/api/v1/metrics/alerts')
      Object.entries(qs).forEach(([k, v]) => url.searchParams.set(k, v))

      try {
        const response = await fetch(url).then((r) => r.json())
        setAlerts(response)
      } catch (error) {
        console.error('Failed to fetch alerts:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchAlerts()
  }, [])

  if (alerts.length === 0) return null

  return (
    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
      <h3 className="font-semibold text-yellow-800">⚠️ Expense Alerts</h3>
      <ul className="mt-2 space-y-1 text-sm text-yellow-700">
        {alerts.map((alert) => (
          <li key={alert.period}>
            <strong>{alert.period}</strong>: Expenses +
            {(alert.increase_ratio * 100).toFixed(1)}% above baseline
          </li>
        ))}
      </ul>
    </div>
  )
}
```

### Common Presets

```typescript
import { ALERT_PRESETS } from '@/specs/api-tipes'

// Early Warning (sensitive to small changes)
// Use: Real-time dashboards, startups, volatile businesses
const earlyWarning = ALERT_PRESETS.SENSITIVE
// threshold: 0.1 (10% above baseline)
// min_duration: 1 (single period)

// Production Default (balanced)
// Use: Most dashboards, standard business
const production = ALERT_PRESETS.BALANCED
// threshold: 0.3 (30% above baseline)
// min_duration: 1 (single period)

// Critical Alerts (conservative)
// Use: Finance team, budget reviews, board reports
const critical = ALERT_PRESETS.CONSERVATIVE
// threshold: 1.0 (100% above baseline)
// min_duration: 3 (sustained over 3 periods)

// Trend Detection (sustained anomalies)
// Use: Identify sustained expense issues, not spikes
const trendDetection = ALERT_PRESETS.SUSTAINED
// threshold: 0.5 (50% above baseline)
// min_duration: 2 (at least 2 consecutive periods)
```

### With Date Range

```typescript
import type { AlertParams, DateRangeFilter } from '@/specs/api-tipes'
import { alertParamsToParams } from '@/specs/api-tipes'

// Alerts for January 2026
const params: AlertParams = {
  threshold: 0.3,
  min_duration: 1,
  date_range: {
    start_date: '2026-01-01',
    end_date: '2026-01-31',
  },
}

const qs = alertParamsToParams(params)
// {
//   threshold: '0.3',
//   min_duration: '1',
//   start_date: '2026-01-01',
//   end_date: '2026-01-31'
// }
```

---

## TopCategoriesParams — Category Rankings

Fetch top expense categories with pagination and sorting options.

### Basic Usage

```typescript
import type { TopCategoriesParams } from '@/specs/api-tipes'
import { TOP_CATEGORIES_PRESETS, validateTopCategoriesParams } from '@/specs/api-tipes'

// Using presets
const dashboard = { ...TOP_CATEGORIES_PRESETS.DASHBOARD, operation_type: 'outcome' }
// limit: 5, offset: 0, sort_by: 'amount'

const sidebar = { ...TOP_CATEGORIES_PRESETS.SIDEBAR, operation_type: 'outcome' }
// limit: 10, offset: 0, sort_by: 'amount'

// Custom configuration
const custom: TopCategoriesParams = {
  operation_type: 'outcome',
  limit: 10,
  offset: 0,
  sort_by: 'amount', // or 'category', 'frequency'
}

// Validate
const validation = validateTopCategoriesParams(custom)
if (!validation.valid) console.error(validation.error)
```

### In React Component — Category List

```typescript
import { useEffect, useState } from 'react'
import type { TopCategoriesParams, TopCategoriesResponse } from '@/specs/api-tipes'
import { TOP_CATEGORIES_PRESETS, topCategoriesToParams } from '@/specs/api-tipes'

export function TopExpenseCategories() {
  const [categories, setCategories] = useState<TopCategoriesResponse>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchTopCategories = async () => {
      setLoading(true)
      const params: TopCategoriesParams = {
        ...TOP_CATEGORIES_PRESETS.DASHBOARD,
        operation_type: 'outcome',
      }

      const qs = topCategoriesToParams(params)
      const url = new URL('http://localhost:8000/api/v1/metrics/categories/top')
      Object.entries(qs).forEach(([k, v]) => url.searchParams.set(k, v))

      try {
        const response = await fetch(url).then((r) => r.json())
        setCategories(response)
      } catch (error) {
        console.error('Failed to fetch categories:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchTopCategories()
  }, [])

  if (loading) return <p>Loading...</p>
  if (categories.length === 0) return <p>No categories found</p>

  return (
    <div>
      <h3 className="font-semibold">Top 5 Expense Categories</h3>
      <ul className="space-y-2 mt-4">
        {categories.map((entry, index) => (
          <li key={`${entry.category}-${entry.operation_type}`} className="flex justify-between">
            <span>
              {index + 1}. {entry.category}
            </span>
            <span className="font-mono">${entry.total_amount.toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
```

### Pagination

```typescript
import type { TopCategoriesParams } from '@/specs/api-tipes'
import { TOP_CATEGORIES_PRESETS } from '@/specs/api-tipes'

// First page
let params: TopCategoriesParams = {
  ...TOP_CATEGORIES_PRESETS.PAGINATED,
  operation_type: 'outcome',
  offset: 0,
}
// Shows categories 0-9

// Next page
params = { ...params, offset: 10 }
// Shows categories 10-19

// Previous page
params = { ...params, offset: 0 }
// Shows categories 0-9

// Jump to page N (1-indexed)
const pageNumber = 3
params = { ...params, offset: (pageNumber - 1) * params.limit! }
```

### With Sorting

```typescript
import type { TopCategoriesParams } from '@/specs/api-tipes'
import { SORT_LABELS } from '@/specs/api-tipes'

const params: TopCategoriesParams = {
  operation_type: 'outcome',
  limit: 10,
  offset: 0,
  sort_by: 'category', // or 'amount', 'frequency'
}

// Render sort dropdown
<select onChange={(e) => setParams({ ...params, sort_by: e.target.value as any })}>
  {Object.entries(SORT_LABELS).map(([key, label]) => (
    <option key={key} value={key}>
      {label}
    </option>
  ))}
</select>
```

### With Business Type Filter

```typescript
import type { TopCategoriesParams } from '@/specs/api-tipes'
import { BUSINESS_TYPE_OPTIONS, BUSINESS_TYPE_LABELS } from '@/specs/api-tipes'

const params: TopCategoriesParams = {
  operation_type: 'outcome',
  limit: 5,
  business_type: 'B2B', // Filter to B2B only
}

// Render filter dropdown
<select onChange={(e) => setParams({ ...params, business_type: e.target.value as any })}>
  <option value="">All Business Types</option>
  {BUSINESS_TYPE_OPTIONS.map((type) => (
    <option key={type} value={type}>
      {BUSINESS_TYPE_LABELS[type]}
    </option>
  ))}
</select>
```

---

## Combined Usage Patterns

### Pattern 1: Dashboard with All Filters

```typescript
import type { DateRangeFilter, AlertParams, TopCategoriesParams } from '@/specs/api-tipes'
import { dateRangeToParams, alertParamsToParams, topCategoriesToParams } from '@/specs/api-tipes'

// User selections
const dateRange: DateRangeFilter = { start_date: '2026-01-01', end_date: '2026-01-31' }
const alertConfig: AlertParams = { threshold: 0.3, min_duration: 1 }
const topCats: TopCategoriesParams = { operation_type: 'outcome', limit: 5 }

// Fetch all three
const [metrics, alerts, categories] = await Promise.all([
  fetch(`/api/v1/metrics?${new URLSearchParams(dateRangeToParams(dateRange))}`).then((r) =>
    r.json()
  ),
  fetch(`/api/v1/metrics/alerts?${new URLSearchParams(alertParamsToParams(alertConfig))}`).then(
    (r) => r.json()
  ),
  fetch(`/api/v1/metrics/categories/top?${new URLSearchParams(topCategoriesToParams(topCats))}`).then(
    (r) => r.json()
  ),
])
```

### Pattern 2: Filter Interactions

```typescript
// When date range changes, refresh all data
const handleDateRangeChange = (newRange: DateRangeFilter) => {
  setDateRange(newRange)
  // Refresh all endpoints with new date range
  fetchMetrics(newRange)
  fetchAlerts({ ...alertParams, date_range: newRange })
  fetchTopCategories({ ...topCategoriesParams, date_range: newRange })
}

// When alert threshold changes, refresh alerts
const handleAlertThresholdChange = (threshold: number) => {
  const newParams: AlertParams = { ...alertParams, threshold }
  setAlertParams(newParams)
  fetchAlerts(newParams)
}

// When sort changes, refresh categories
const handleSortChange = (sortBy: 'amount' | 'category' | 'frequency') => {
  const newParams: TopCategoriesParams = { ...topCategoriesParams, sort_by: sortBy }
  setTopCategoriesParams(newParams)
  fetchTopCategories(newParams)
}
```

---

## Error Handling

### Validation Errors

```typescript
import { validateDateRange, validateAlertParams, validateTopCategoriesParams } from '@/specs/api-tipes'
import type { DateRangeFilter, AlertParams, TopCategoriesParams } from '@/specs/api-tipes'

// Validate date range
const dateRange: DateRangeFilter = { start_date: '2026-02-01', end_date: '2026-01-01' }
const dateValidation = validateDateRange(dateRange, { min_date: '2025-01-01', max_date: '2026-12-31' })
if (!dateValidation.valid) {
  console.error(dateValidation.error)
  // "start_date (2026-02-01) must be <= end_date (2026-01-01)"
  // Use suggestion: dateValidation.suggested → { start_date: '2026-01-01', end_date: '2026-02-01' }
}

// Validate alert params
const alertParams: AlertParams = { threshold: -0.5 }
const alertValidation = validateAlertParams(alertParams)
if (!alertValidation.valid) {
  console.error(alertValidation.error)
  // "threshold must be >= 0, got -0.5"
  // Use suggestion: alertValidation.suggested → { threshold: 0.3, min_duration: 1 }
}

// Validate top categories params
const topCats: TopCategoriesParams = { operation_type: 'invalid', limit: 5 }
const topValidation = validateTopCategoriesParams(topCats)
if (!topValidation.valid) {
  console.error(topValidation.error)
  // "operation_type must be 'income' or 'outcome', got 'invalid'"
  // Use suggestion: topValidation.suggested → { operation_type: 'outcome', limit: 5 }
}
```

### API Errors

```typescript
async function fetchWithErrorHandling<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url)
    if (!response.ok) {
      console.error(`HTTP ${response.status}: ${response.statusText}`)
      return null
    }
    return await response.json()
  } catch (error) {
    console.error('Network error:', error)
    return null
  }
}

// Usage
const metrics = await fetchWithErrorHandling('/api/v1/metrics?start_date=2026-01-01')
if (!metrics) {
  // Handle error (show fallback UI, retry logic, etc.)
}
```

---

## Real-World Examples

### Example 1: Monthly Dashboard

```typescript
function MonthlyDashboard() {
  const [month, setMonth] = useState('2026-01')

  const dateRange: DateRangeFilter = {
    start_date: `${month}-01`,
    end_date: `${month}-31`, // Simplified; use date library for real code
  }

  useEffect(() => {
    const fetchData = async () => {
      const qs = dateRangeToParams(dateRange)
      const metrics = await fetch(`/api/v1/metrics?${new URLSearchParams(qs)}`).then((r) =>
        r.json()
      )
      setMetrics(metrics)
    }
    fetchData()
  }, [month])

  return (
    <div>
      <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
      <KPICards metrics={metrics} />
      <TopCategories dateRange={dateRange} />
      <AlertBanner dateRange={dateRange} />
    </div>
  )
}
```

### Example 2: Category Drill-Down

```typescript
function CategoryDrillDown() {
  const [categoryPage, setCategoryPage] = useState(0)

  const params: TopCategoriesParams = {
    operation_type: 'outcome',
    limit: 10,
    offset: categoryPage * 10,
    sort_by: 'amount',
  }

  useEffect(() => {
    const qs = topCategoriesToParams(params)
    fetch(`/api/v1/metrics/categories/top?${new URLSearchParams(qs)}`)
      .then((r) => r.json())
      .then((categories) => setCategories(categories))
  }, [categoryPage])

  return (
    <div>
      <table>
        {categories.map((cat) => (
          <tr key={cat.category}>
            <td>{cat.category}</td>
            <td>${cat.total_amount.toFixed(2)}</td>
          </tr>
        ))}
      </table>
      <button onClick={() => setCategoryPage((p) => Math.max(0, p - 1))}>Previous</button>
      <button onClick={() => setCategoryPage((p) => p + 1)}>Next</button>
    </div>
  )
}
```

### Example 3: Alert Customization

```typescript
function AlertCustomizer() {
  const [preset, setPreset] = useState<keyof typeof ALERT_PRESETS>('BALANCED')

  const params: AlertParams = {
    ...ALERT_PRESETS[preset],
  }

  useEffect(() => {
    const qs = alertParamsToParams(params)
    fetch(`/api/v1/metrics/alerts?${new URLSearchParams(qs)}`)
      .then((r) => r.json())
      .then((alerts) => setAlerts(alerts))
  }, [preset])

  return (
    <div>
      <label>
        Alert Sensitivity:
        <select value={preset} onChange={(e) => setPreset(e.target.value as any)}>
          <option value="SENSITIVE">Sensitive (10% threshold)</option>
          <option value="BALANCED">Balanced (30% threshold) — Recommended</option>
          <option value="SUSTAINED">Sustained (50%, 2+ periods)</option>
          <option value="CONSERVATIVE">Conservative (100%, 3+ periods)</option>
        </select>
      </label>
      <AlertList alerts={alerts} />
    </div>
  )
}
```

---

## Summary

| Feature | Type | Usage |
|---------|------|-------|
| **Date Filtering** | `DateRangeFilter` | Filter any endpoint by date range |
| **Alert Detection** | `AlertParams` | Configure expense anomaly sensitivity |
| **Category Rankings** | `TopCategoriesParams` | Fetch and paginate top categories |
| **Validation** | Type Guards + Functions | Validate before API calls |
| **Presets** | `ALERT_PRESETS`, `TOP_CATEGORIES_PRESETS` | Quick start with recommended configs |
| **Display Labels** | `*_LABELS` constants | Render human-readable UI text |

All types are fully typed with TypeScript strict mode enabled. Import from `@/specs/api-tipes` and start using!
