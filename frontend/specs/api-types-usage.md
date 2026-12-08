/**
 * API Types Usage Examples & Patterns
 *
 * Practical examples showing how to use the api-types in frontend components.
 *
 * @file frontend/specs/api-types-usage.md
 */

# API Types: Usage Guide & Examples

## Overview

The `api-types.ts` module provides complete TypeScript interfaces for all Financial Dashboard backend API responses. Use these types to ensure type safety when fetching and processing API data.

---

## 1. Core Endpoints Usage

### Endpoint 1: GET /api/v1/metrics

**Purpose**: Fetch raw financial movements

```typescript
import { type FinancialMovement, type MetricsResponse, type KPIMetrics } from '@/frontend/specs/api-types'

async function fetchMetricsAndComputeKPIs(): Promise<KPIMetrics> {
  const response = await fetch('/api/v1/metrics')
  const movements: MetricsResponse = await response.json()

  // Compute KPIs from movements
  const totalIncome = movements
    .filter(m => m.operation_type === 'income')
    .reduce((sum, m) => sum + m.amount, 0)

  const totalOutcome = movements
    .filter(m => m.operation_type === 'outcome')
    .reduce((sum, m) => sum + m.amount, 0)

  const profit = totalIncome - totalOutcome
  const profitPercent = totalIncome > 0 ? (profit / totalIncome) * 100 : 0

  return { totalIncome, totalOutcome, profit, profitPercent }
}
```

**With Filters**:
```typescript
import { type FilterOptions } from '@/frontend/specs/api-types'

async function fetchFilteredMetrics(filters: FilterOptions): Promise<FinancialMovement[]> {
  const params = new URLSearchParams()

  if (filters.startDate) params.append('start_date', filters.startDate)
  if (filters.endDate) params.append('end_date', filters.endDate)
  if (filters.category) params.append('category', filters.category)
  if (filters.operationType) params.append('operation_type', filters.operationType)

  const response = await fetch(`/api/v1/metrics?${params}`)
  if (!response.ok) throw new Error(await response.text())

  return await response.json()
}
```

---

### Endpoint 2: GET /api/v1/metrics/summary

**Purpose**: Fetch aggregated metrics by period (for charts)

```typescript
import { type MetricsSummaryResponse, type MonthlyDataPoint, type GroupBy } from '@/frontend/specs/api-types'

async function fetchMonthlySummary(): Promise<MonthlyDataPoint[]> {
  const response = await fetch('/api/v1/metrics/summary?group_by=month')
  const summary: MetricsSummaryResponse = await response.json()

  // Transform to chart format
  return summary.map(item => ({
    month: formatPeriodLabel(item.period, 'month'),
    income: item.income,
    outcome: item.outcome,
    profitPercent: item.income > 0 ? (item.net / item.income) * 100 : 0,
  }))
}

function formatPeriodLabel(period: string, groupBy: GroupBy): string {
  if (groupBy === 'month') {
    // "2026-02" → "Feb 2026"
    const [year, month] = period.split('-')
    const date = new Date(Number(year), Number(month) - 1, 1)
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  }
  return period
}
```

**With Date Range Filter**:
```typescript
async function fetchSummaryForRange(
  startDate: string,
  endDate: string,
  groupBy: GroupBy = 'month'
): Promise<MetricsSummaryResponse> {
  const params = new URLSearchParams({
    group_by: groupBy,
    start_date: startDate,
    end_date: endDate,
  })

  const response = await fetch(`/api/v1/metrics/summary?${params}`)
  if (!response.ok) throw new Error('Failed to fetch summary')

  return await response.json()
}
```

---

### Endpoint 3: GET /api/v1/metrics/facets

**Purpose**: Initialize filter UI

```typescript
import { type FacetsResponse } from '@/frontend/specs/api-types'

async function initializeFilterUI(): Promise<FacetsResponse> {
  const response = await fetch('/api/v1/metrics/facets')
  const facets: FacetsResponse = await response.json()

  // Populate category dropdown
  const categorySelect = document.getElementById('categorySelect') as HTMLSelectElement
  categorySelect.innerHTML = [
    '<option value="">All Categories</option>',
    ...facets.categories.map(cat => `<option value="${cat}">${cat}</option>`),
  ].join('')

  // Set date picker bounds
  const dateInput = document.getElementById('dateInput') as HTMLInputElement
  dateInput.min = facets.min_date
  dateInput.max = facets.max_date

  return facets
}
```

---

## 2. Bonus Endpoints Usage

### Endpoint 4: GET /api/v1/metrics/categories/top

**Purpose**: Show top expense categories

```typescript
import { type TopCategoriesResponse, type OperationType } from '@/frontend/specs/api-types'

async function fetchTopCategories(
  operationType: OperationType = 'outcome',
  limit: number = 5
): Promise<TopCategoriesResponse> {
  const params = new URLSearchParams({
    operation_type: operationType,
    limit: limit.toString(),
  })

  const response = await fetch(`/api/v1/metrics/categories/top?${params}`)
  if (!response.ok) throw new Error('Failed to fetch categories')

  return await response.json()
  // Returns:
  // [
  //   {category: "others", operation_type: "outcome", total_amount: 224428.44},
  //   {category: "operational", operation_type: "outcome", total_amount: 196093.22},
  //   ...
  // ]
}

// Transform for Pie Chart
interface ChartDataPoint {
  name: string
  value: number
  percentage: number
}

function transformForPieChart(categories: TopCategoriesResponse): ChartDataPoint[] {
  const total = categories.reduce((sum, cat) => sum + cat.total_amount, 0)
  return categories.map(cat => ({
    name: cat.category,
    value: cat.total_amount,
    percentage: (cat.total_amount / total) * 100,
  }))
}
```

---

### Endpoint 5: GET /api/v1/metrics/comparison

**Purpose**: Compare current vs previous period

```typescript
import { type MetricsComparison, type PeriodComparison } from '@/frontend/specs/api-types'

async function fetchComparison(startDate: string, endDate: string): Promise<PeriodComparison> {
  const response = await fetch(
    `/api/v1/metrics/comparison?start_date=${startDate}&end_date=${endDate}`
  )
  const comparison: MetricsComparison = await response.json()

  // Calculate duration
  const start = new Date(startDate)
  const end = new Date(endDate)
  const durationMs = end.getTime() - start.getTime()

  // Calculate previous period
  const prevEnd = new Date(start.getTime() - 24 * 60 * 60 * 1000)
  const prevStart = new Date(prevEnd.getTime() - durationMs)

  // Format for comparison display
  const formatLabel = (date: Date) => date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  return {
    current: {
      label: `${formatLabel(start)} - ${formatLabel(end)}`,
      income: 0,
      outcome: 0,
      net: comparison.current_period,
      margin: 0,
      trend: comparison.current_period > comparison.previous_period ? 'up' : 'down',
    },
    previous: {
      label: `${formatLabel(prevStart)} - ${formatLabel(prevEnd)}`,
      income: 0,
      outcome: 0,
      net: comparison.previous_period,
      margin: 0,
      trend: 'flat',
    },
    delta: {
      income: 0,
      outcome: 0,
      net: comparison.delta_abs,
      margin: comparison.delta_pct ?? 0,
    },
  }
}
```

---

### Endpoint 6: GET /api/v1/metrics/alerts

**Purpose**: Detect expense anomalies

```typescript
import { type AlertsResponse, type AlertEntry } from '@/frontend/specs/api-types'

async function fetchAlerts(
  threshold: number = 0.3,
  groupBy: 'month' = 'month'
): Promise<AlertsResponse> {
  const params = new URLSearchParams({
    threshold: threshold.toString(),
    group_by: groupBy,
  })

  const response = await fetch(`/api/v1/metrics/alerts?${params}`)
  if (!response.ok) throw new Error('Failed to fetch alerts')

  return await response.json()
  // Returns:
  // [
  //   {
  //     period: "2026-03",
  //     outcome_total: 88076.9,
  //     baseline_average: 59977.58,
  //     increase_ratio: 0.4685
  //   },
  //   ...
  // ]
}

// Format alerts for UI
interface AlertNotification {
  period: string
  severity: 'warning' | 'critical'
  message: string
  increasePercent: number
}

function formatAlerts(alerts: AlertsResponse): AlertNotification[] {
  return alerts.map(alert => {
    const increasePercent = alert.increase_ratio * 100

    return {
      period: alert.period,
      severity: increasePercent > 50 ? 'critical' : 'warning',
      message: `Expenses in ${alert.period} exceeded baseline by ${increasePercent.toFixed(1)}% 
                ($${alert.outcome_total.toLocaleString()} vs avg $${alert.baseline_average.toLocaleString()})`,
      increasePercent,
    }
  })
}
```

---

### Endpoint 7 & 8: GET /api/v1/metrics/b2b | /b2c

**Purpose**: Business segment analysis

```typescript
import { type BusinessSegmentResponse, type SegmentComparison } from '@/frontend/specs/api-types'

async function fetchSegmentComparison(): Promise<SegmentComparison> {
  const [b2bResponse, b2cResponse] = await Promise.all([
    fetch('/api/v1/metrics/b2b'),
    fetch('/api/v1/metrics/b2c'),
  ])

  const b2bMovements: BusinessSegmentResponse = await b2bResponse.json()
  const b2cMovements: BusinessSegmentResponse = await b2cResponse.json()

  const computeSegment = (movements: BusinessSegmentResponse, label: string) => {
    const income = movements
      .filter(m => m.operation_type === 'income')
      .reduce((sum, m) => sum + m.amount, 0)
    const outcome = movements
      .filter(m => m.operation_type === 'outcome')
      .reduce((sum, m) => sum + m.amount, 0)
    const net = income - outcome
    const margin = income > 0 ? (net / income) * 100 : 0

    return {
      label,
      income,
      outcome,
      net,
      margin,
      trend: net > 0 ? 'up' as const : 'down' as const,
    }
  }

  const b2b = computeSegment(b2bMovements, 'B2B')
  const b2c = computeSegment(b2cMovements, 'B2C')
  const total = {
    label: 'Total',
    income: b2b.income + b2c.income,
    outcome: b2b.outcome + b2c.outcome,
    net: b2b.net + b2c.net,
    margin: ((b2b.net + b2c.net) / (b2b.income + b2c.income)) * 100,
    trend: (b2b.net + b2c.net) > 0 ? 'up' as const : 'down' as const,
  }

  return { b2b, b2c, total }
}
```

---

## 3. Component Integration Examples

### App.tsx Integration

```typescript
import { useEffect, useState } from 'react'
import { type FacetsResponse, type KPIMetrics, type MonthlyDataPoint, type FilterOptions } from '@/frontend/specs/api-types'

export function App() {
  const [metrics, setMetrics] = useState<KPIMetrics | null>(null)
  const [monthlyData, setMonthlyData] = useState<MonthlyDataPoint[]>([])
  const [facets, setFacets] = useState<FacetsResponse | null>(null)
  const [filters, setFilters] = useState<FilterOptions>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)

    Promise.all([
      fetchMetricsAndComputeKPIs(),
      fetchMonthlySummary(),
      initializeFilterUI(),
    ])
      .then(([kpi, monthly, facetData]) => {
        setMetrics(kpi)
        setMonthlyData(monthly)
        setFacets(facetData)
        setError(null)
      })
      .catch(err => {
        setError(err.message)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [filters])

  if (loading) return <div>Loading...</div>
  if (error) return <div className="error">{error}</div>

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

## 4. Error Handling

### Type Guard Usage

```typescript
import { isAPIError, isCategory, type APIError } from '@/frontend/specs/api-types'

async function safeApiCall<T>(url: string): Promise<T> {
  const response = await fetch(url)
  const data = await response.json()

  if (!response.ok) {
    if (isAPIError(data)) {
      throw new Error(data.detail) // Type-safe error message
    }
    throw new Error('Unknown error')
  }

  return data as T
}

// Validate user input
function validateCategory(value: unknown): boolean {
  return isCategory(value)
}
```

---

## 5. Data Transformation Utilities

```typescript
import { type MonthlyDataPoint, type MetricsSummaryItem } from '@/frontend/specs/api-types'

/**
 * Transform API response to chart-ready format
 */
export function summaryToMonthlyData(summary: MetricsSummaryItem[]): MonthlyDataPoint[] {
  return summary.map(item => ({
    month: formatPeriod(item.period),
    income: item.income,
    outcome: item.outcome,
    profitPercent: item.income > 0 ? (item.net / item.income) * 100 : 0,
  }))
}

/**
 * Format period string to display label
 */
function formatPeriod(period: string): string {
  if (period.includes('-W')) {
    // Week format: "2026-W01" → "Week 1, 2026"
    return period.replace(/^(\d{4})-W(\d{2})$/, 'Week $2, $1')
  } else if (period.includes('-')) {
    // Month format: "2026-02" → "Feb 2026"
    const [year, month] = period.split('-')
    const date = new Date(Number(year), Number(month) - 1, 1)
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  }
  return period // Day format: "2026-02-14" as-is
}

/**
 * Calculate percentage change
 */
export function percentChange(current: number, previous: number): number {
  if (previous === 0) return 0
  return ((current - previous) / Math.abs(previous)) * 100
}
```

---

## Summary

| Use Case | Type | Endpoint |
|---|---|---|
| KPI Cards | `KPIMetrics` | `/api/v1/metrics` |
| Charts | `MonthlyDataPoint[]` | `/api/v1/metrics/summary` |
| Filter Dropdowns | `FacetsResponse` | `/api/v1/metrics/facets` |
| Expense Breakdown | `TopCategoriesResponse` | `/api/v1/metrics/categories/top` |
| Period Comparison | `MetricsComparison` | `/api/v1/metrics/comparison` |
| Alerts | `AlertsResponse` | `/api/v1/metrics/alerts` |
| Segments | `BusinessSegmentResponse` | `/api/v1/metrics/b2b` or `/b2c` |

