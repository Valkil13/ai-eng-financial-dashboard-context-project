/**
 * API Response Types
 *
 * Type definitions for backend API endpoints used by the Financial Dashboard.
 * Covers the 3 core endpoints and bonus endpoints for extended functionality.
 *
 * @file frontend/specs/api-types.ts
 */

// ============================================================================
// CORE DATA TYPES (Shared with backend)
// ============================================================================

export type OperationType = 'income' | 'outcome'
export type Category = 'suppliers' | 'sales' | 'operational' | 'administrative' | 'others'
export type BusinessType = 'B2B' | 'B2C'
export type GroupBy = 'day' | 'week' | 'month'

// ============================================================================
// ENDPOINT 1: GET /api/v1/metrics
// Raw financial movements (transaction-level data)
// ============================================================================

/**
 * Individual financial movement (transaction)
 *
 * @example
 * {
 *   "create_date": "2025-12-02",
 *   "amount": 6001.75,
 *   "operation_type": "income",
 *   "category": "sales",
 *   "business_type": "B2B"
 * }
 */
export interface FinancialMovement {
  create_date: string // ISO date (YYYY-MM-DD)
  amount: number // Must be > 0
  operation_type: OperationType
  category: Category
  business_type: BusinessType
}

/**
 * Response from GET /api/v1/metrics
 * Query parameters:
 * - start_date?: string (YYYY-MM-DD)
 * - end_date?: string (YYYY-MM-DD)
 * - category?: Category
 * - operation_type?: OperationType
 */
export type MetricsResponse = FinancialMovement[]

// ============================================================================
// ENDPOINT 2: GET /api/v1/metrics/summary
// Time-series aggregation by period (day/week/month)
// ============================================================================

/**
 * Aggregated metrics for a single period (day, week, or month)
 *
 * @example
 * {
 *   "period": "2026-02",
 *   "income": 161924.67,
 *   "outcome": 24863.08,
 *   "net": 137061.59
 * }
 */
export interface MetricsSummaryItem {
  period: string // Format: "YYYY-MM-DD" (day), "YYYY-WNN" (week), or "YYYY-MM" (month)
  income: number // Total income for period
  outcome: number // Total outcome for period
  net: number // Net profit (income - outcome)
}

/**
 * Response from GET /api/v1/metrics/summary
 * Query parameters:
 * - group_by?: GroupBy = "month"
 * - start_date?: string
 * - end_date?: string
 * - category?: Category
 * - operation_type?: OperationType
 * - business_type?: BusinessType
 */
export type MetricsSummaryResponse = MetricsSummaryItem[]

// ============================================================================
// ENDPOINT 3: GET /api/v1/metrics/facets
// Available filter options and date range bounds
// ============================================================================

/**
 * Available filter dimensions and date range for the dataset
 *
 * Used to initialize filter UI (dropdowns, date pickers) and validate user input.
 *
 * @example
 * {
 *   "operation_types": ["income", "outcome"],
 *   "business_types": ["B2B", "B2C"],
 *   "categories": ["administrative", "operational", "others", "sales", "suppliers"],
 *   "min_date": "2025-12-02",
 *   "max_date": "2026-11-27"
 * }
 */
export interface FacetsResponse {
  /** Unique operation types in dataset */
  operation_types: OperationType[]

  /** Unique business types in dataset */
  business_types: BusinessType[]

  /** Unique categories in dataset */
  categories: Category[]

  /** Earliest transaction date (ISO format) */
  min_date: string

  /** Latest transaction date (ISO format) */
  max_date: string
}

// ============================================================================
// BONUS ENDPOINT 1: GET /api/v1/metrics/categories/top
// Top categories by total amount
// ============================================================================

/**
 * Category entry for top categories ranking
 *
 * @example
 * {
 *   "category": "others",
 *   "operation_type": "outcome",
 *   "total_amount": 224428.44
 * }
 */
export interface CategoryEntry {
  /** Category name */
  category: Category

  /** Operation type (income or outcome) */
  operation_type: OperationType

  /** Total amount for this category */
  total_amount: number
}

/**
 * Response from GET /api/v1/metrics/categories/top
 * Query parameters:
 * - operation_type?: OperationType = "outcome"
 * - limit?: number = 5 (1-20)
 * - start_date?: string
 * - end_date?: string
 * - business_type?: BusinessType
 *
 * @example
 * [
 *   {"category": "others", "operation_type": "outcome", "total_amount": 224428.44},
 *   {"category": "operational", "operation_type": "outcome", "total_amount": 196093.22},
 *   {"category": "administrative", "operation_type": "outcome", "total_amount": 188143.37},
 *   {"category": "suppliers", "operation_type": "outcome", "total_amount": 153467.23}
 * ]
 */
export type TopCategoriesResponse = CategoryEntry[]

// ============================================================================
// BONUS ENDPOINT 2: GET /api/v1/metrics/comparison
// Period-over-period comparison
// ============================================================================

/**
 * Metrics comparison between current and previous period of same duration
 *
 * @example
 * {
 *   "current_period": 137061.59,
 *   "previous_period": 48056.49,
 *   "delta_abs": 88955.10,
 *   "delta_pct": 185.09
 * }
 */
export interface MetricsComparison {
  /** Net profit for current period */
  current_period: number

  /** Net profit for previous period of same duration */
  previous_period: number

  /** Absolute difference (current - previous) */
  delta_abs: number

  /** Percentage change ((delta_abs / abs(previous)) * 100) or null if previous=0 */
  delta_pct: number | null
}

/**
 * Response from GET /api/v1/metrics/comparison
 * Query parameters:
 * - start_date: string (YYYY-MM-DD) [required]
 * - end_date: string (YYYY-MM-DD) [required]
 * - business_type?: BusinessType
 */
export type MetricsComparisonResponse = MetricsComparison

// ============================================================================
// BONUS ENDPOINT 3: GET /api/v1/metrics/alerts
// Anomaly detection (expense spikes above threshold)
// ============================================================================

/**
 * Individual alert entry for a period with anomalous expense
 *
 * Triggered when outcome exceeds baseline by threshold ratio.
 *
 * @example
 * {
 *   "period": "2026-03",
 *   "outcome_total": 88076.9,
 *   "baseline_average": 59977.58,
 *   "increase_ratio": 0.4685
 * }
 */
export interface AlertEntry {
  /** Period identifier (format depends on group_by param) */
  period: string

  /** Total outcome for this period */
  outcome_total: number

  /** Historical baseline (average of previous periods) */
  baseline_average: number

  /** Increase ratio: (outcome_total - baseline_average) / baseline_average */
  increase_ratio: number
}

/**
 * Response from GET /api/v1/metrics/alerts
 * Query parameters:
 * - threshold?: number = 0.3 (0-1)
 * - group_by?: GroupBy = "month"
 * - start_date?: string
 * - end_date?: string
 * - business_type?: BusinessType
 *
 * @example
 * [
 *   {"period": "2026-03", "outcome_total": 88076.9, "baseline_average": 59977.58, "increase_ratio": 0.4685},
 *   {"period": "2026-06", "outcome_total": 80212.01, "baseline_average": 60085.17, "increase_ratio": 0.335},
 *   {"period": "2026-08", "outcome_total": 82189.37, "baseline_average": 62652.82, "increase_ratio": 0.3118}
 * ]
 */
export type AlertsResponse = AlertEntry[]

// ============================================================================
// BONUS ENDPOINTS 4 & 5: GET /api/v1/metrics/b2b and /b2c
// Business segment specific movements
// ============================================================================

/**
 * Response from GET /api/v1/metrics/b2b or /metrics/b2c
 * Same as MetricsResponse but filtered by business_type
 * Query parameters:
 * - start_date?: string
 * - end_date?: string
 * - category?: Category
 * - operation_type?: OperationType
 */
export type BusinessSegmentResponse = FinancialMovement[]

// ============================================================================
// COMPUTED FRONTEND TYPES (derived from API responses)
// ============================================================================

/**
 * Key performance indicators computed from movements
 * Used by KPIRow component
 *
 * @example
 * {
 *   "totalIncome": 1258146.87,
 *   "totalOutcome": 762132.26,
 *   "profit": 496014.61,
 *   "profitPercent": 39.42
 * }
 */
export interface KPIMetrics {
  /** Sum of all income movements */
  totalIncome: number

  /** Sum of all outcome movements */
  totalOutcome: number

  /** Profit = totalIncome - totalOutcome */
  profit: number

  /** Profit margin percentage = (profit / totalIncome) * 100 */
  profitPercent: number
}

/**
 * Monthly data point for charts
 * Used by IncomeOutcomeChart and ProfitPercentChart components
 *
 * @example
 * {
 *   "month": "Feb 2026",
 *   "income": 161924.67,
 *   "outcome": 24863.08,
 *   "profitPercent": 85.07
 * }
 */
export interface MonthlyDataPoint {
  /** Display label (e.g., "Jan 2026", "Feb 2026") */
  month: string

  /** Total income for month */
  income: number

  /** Total outcome for month */
  outcome: number

  /** Profit margin as percentage = ((income - outcome) / income) * 100 */
  profitPercent: number
}

// ============================================================================
// COMPARATIVE TABLE TYPES (for rendering side-by-side data)
// ============================================================================

/**
 * Comparative metrics entry for displaying multiple periods side-by-side
 * Used for creating comparison tables (current vs previous, B2B vs B2C, etc.)
 *
 * @example
 * {
 *   "label": "February 2026",
 *   "income": 161924.67,
 *   "outcome": 24863.08,
 *   "net": 137061.59,
 *   "margin": 85.07,
 *   "trend": "up"
 * }
 */
export interface ComparativeMetrics {
  /** Period label or segment name */
  label: string

  /** Total income */
  income: number

  /** Total outcome */
  outcome: number

  /** Net profit */
  net: number

  /** Profit margin percentage */
  margin: number

  /** Trend indicator: "up" | "down" | "flat" */
  trend: 'up' | 'down' | 'flat'
}

/**
 * Comparison table: current period vs previous period
 *
 * @example
 * {
 *   "current": {label: "Feb 2026", income: 161924.67, ...},
 *   "previous": {label: "Jan 2026", income: 99747.17, ...},
 *   "delta": {income: 62177.50, outcome: -26827.60, net: 88955.10, margin: 36.76}
 * }
 */
export interface PeriodComparison {
  /** Current period metrics */
  current: ComparativeMetrics

  /** Previous period metrics */
  previous: ComparativeMetrics

  /** Deltas (current - previous) */
  delta: {
    income: number
    outcome: number
    net: number
    margin: number
  }
}

/**
 * Business segment comparison (B2B vs B2C)
 *
 * @example
 * {
 *   "b2b": {label: "B2B", income: 650000, ...},
 *   "b2c": {label: "B2C", income: 608146.87, ...},
 *   "total": {label: "Total", income: 1258146.87, ...}
 * }
 */
export interface SegmentComparison {
  /** B2B metrics */
  b2b: ComparativeMetrics

  /** B2C metrics */
  b2c: ComparativeMetrics

  /** Combined total */
  total: ComparativeMetrics
}

// ============================================================================
// API REQUEST/RESPONSE WRAPPERS
// ============================================================================

/**
 * Generic API error response
 *
 * @example
 * {
 *   "detail": "start_date must be <= end_date"
 * }
 */
export interface APIError {
  detail: string
}

/**
 * Paginated response wrapper (for future use if API adds pagination)
 */
export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  per_page: number
  has_more: boolean
}

/**
 * API request filter options
 * Used to store user-selected filters
 *
 * @example
 * {
 *   "startDate": "2026-01-01",
 *   "endDate": "2026-02-28",
 *   "category": "sales",
 *   "operationType": "income",
 *   "businessType": "B2B"
 * }
 */
export interface FilterOptions {
  startDate?: string
  endDate?: string
  category?: Category | null
  operationType?: OperationType | null
  businessType?: BusinessType | null
  groupBy?: GroupBy
}

// ============================================================================
// HELPER TYPE GUARDS & UTILITIES
// ============================================================================

/**
 * Type guard: check if value is a valid OperationType
 */
export function isOperationType(value: unknown): value is OperationType {
  return value === 'income' || value === 'outcome'
}

/**
 * Type guard: check if value is a valid Category
 */
export function isCategory(value: unknown): value is Category {
  const categories: Category[] = ['suppliers', 'sales', 'operational', 'administrative', 'others']
  return typeof value === 'string' && categories.includes(value as Category)
}

/**
 * Type guard: check if value is a valid BusinessType
 */
export function isBusinessType(value: unknown): value is BusinessType {
  return value === 'B2B' || value === 'B2C'
}

/**
 * Type guard: check if value is a valid GroupBy
 */
export function isGroupBy(value: unknown): value is GroupBy {
  return value === 'day' || value === 'week' || value === 'month'
}

/**
 * Type guard: check if value is an APIError
 */
export function isAPIError(value: unknown): value is APIError {
  return typeof value === 'object' && value !== null && 'detail' in value && typeof (value as any).detail === 'string'
}

// ============================================================================
// ENUM EXPORTS (for UI dropdowns)
// ============================================================================

export const OPERATION_TYPES = {
  INCOME: 'income' as const,
  OUTCOME: 'outcome' as const,
}

export const CATEGORIES = {
  SUPPLIERS: 'suppliers' as const,
  SALES: 'sales' as const,
  OPERATIONAL: 'operational' as const,
  ADMINISTRATIVE: 'administrative' as const,
  OTHERS: 'others' as const,
}

export const BUSINESS_TYPES = {
  B2B: 'B2B' as const,
  B2C: 'B2C' as const,
}

export const GROUP_BY_OPTIONS = {
  DAY: 'day' as const,
  WEEK: 'week' as const,
  MONTH: 'month' as const,
}
