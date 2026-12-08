/**
 * API Filter & Parameter Types
 *
 * Type definitions for request parameters and filter configurations
 * used by the Financial Dashboard's core functionalities.
 *
 * Covers three primary use cases:
 * 1. DateRangeFilter - Temporal filtering for all metrics
 * 2. AlertParams - Configuration for expense anomaly detection
 * 3. TopCategoriesParams - Pagination & sorting for category rankings
 *
 * @file frontend/specs/api-tipes.ts
 */

import type {
  OperationType,
  Category,
  BusinessType,
  GroupBy,
  FacetsResponse,
} from './api-types'

// ============================================================================
// FUNCTIONALITY 1: DateRangeFilter
// Temporal filtering for metrics, summary, and category endpoints
// ============================================================================

/**
 * Date range configuration for filtering financial data
 *
 * Used by:
 * - GET /api/v1/metrics?start_date=...&end_date=...
 * - GET /api/v1/metrics/summary?start_date=...&end_date=...
 * - GET /api/v1/metrics/categories/top?start_date=...&end_date=...
 *
 * All dates must be ISO 8601 format (YYYY-MM-DD).
 * If undefined, backend defaults to full dataset range.
 *
 * @example
 * // Single day
 * { start_date: "2026-01-15", end_date: "2026-01-15" }
 *
 * @example
 * // Current month
 * { start_date: "2026-01-01", end_date: "2026-01-31" }
 *
 * @example
 * // Last 7 days
 * { start_date: "2026-01-24", end_date: "2026-01-31" }
 *
 * @example
 * // Open-ended (from start of data)
 * { start_date: "2025-12-01" }
 *
 * @example
 * // Open-ended (to end of data)
 * { end_date: "2026-01-31" }
 *
 * @example
 * // No range specified (full dataset)
 * {}
 */
export interface DateRangeFilter {
  /**
   * Start date (inclusive) in ISO 8601 format (YYYY-MM-DD)
   *
   * Must be <= end_date if both specified.
   * Must be within [min_date, max_date] from FacetsResponse.
   * If undefined, uses earliest available date in dataset.
   *
   * @optional
   */
  start_date?: string

  /**
   * End date (inclusive) in ISO 8601 format (YYYY-MM-DD)
   *
   * Must be >= start_date if both specified.
   * Must be within [min_date, max_date] from FacetsResponse.
   * If undefined, uses latest available date in dataset.
   *
   * @optional
   */
  end_date?: string
}

/**
 * Validation result for DateRangeFilter
 *
 * Used internally to report validation errors before API calls.
 * @internal
 */
export interface DateRangeValidation {
  /** Whether the date range is valid */
  valid: boolean

  /** Error message if invalid; empty string if valid */
  error: string

  /** Suggested corrected filter if validation failed */
  suggested?: DateRangeFilter
}

/**
 * Context for DateRangeFilter validation
 *
 * Contains the min/max bounds from FacetsResponse to validate user input.
 * @internal
 */
export interface DateRangeContext {
  /** Minimum date available in dataset (from FacetsResponse.min_date) */
  min_date: string

  /** Maximum date available in dataset (from FacetsResponse.max_date) */
  max_date: string
}

/**
 * Utility function to validate a DateRangeFilter
 *
 * @param filter - The filter to validate
 * @param context - Min/max bounds from FacetsResponse
 * @returns Validation result with error message if invalid
 *
 * @example
 * const facets = await fetch('/api/v1/metrics/facets').then(r => r.json())
 * const filter = { start_date: '2026-01-01', end_date: '2026-01-31' }
 * const result = validateDateRange(filter, { min_date: facets.min_date, max_date: facets.max_date })
 * if (!result.valid) console.error(result.error)
 */
export function validateDateRange(
  filter: DateRangeFilter,
  context: DateRangeContext
): DateRangeValidation {
  const { start_date, end_date } = filter
  const { min_date, max_date } = context

  if (!start_date && !end_date) {
    return { valid: true, error: '' }
  }

  if (start_date && end_date && start_date > end_date) {
    return {
      valid: false,
      error: `start_date (${start_date}) must be <= end_date (${end_date})`,
      suggested: { start_date: end_date, end_date: start_date },
    }
  }

  if (start_date && start_date < min_date) {
    return {
      valid: false,
      error: `start_date (${start_date}) is before dataset start (${min_date})`,
      suggested: { start_date: min_date, end_date },
    }
  }

  if (end_date && end_date > max_date) {
    return {
      valid: false,
      error: `end_date (${end_date}) is after dataset end (${max_date})`,
      suggested: { start_date, end_date: max_date },
    }
  }

  return { valid: true, error: '' }
}

/**
 * Convert DateRangeFilter to query string parameters
 *
 * @param filter - The filter to convert
 * @returns Object suitable for URLSearchParams
 *
 * @example
 * const filter = { start_date: '2026-01-01', end_date: '2026-01-31' }
 * const params = dateRangeToParams(filter)
 * // { start_date: '2026-01-01', end_date: '2026-01-31' }
 * const url = new URL('https://api.example.com/metrics')
 * Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v))
 */
export function dateRangeToParams(filter: DateRangeFilter): Record<string, string> {
  const params: Record<string, string> = {}
  if (filter.start_date) params.start_date = filter.start_date
  if (filter.end_date) params.end_date = filter.end_date
  return params
}

// ============================================================================
// FUNCTIONALITY 2: AlertParams
// Configuration for expense anomaly detection
// ============================================================================

/**
 * Parameters for expense anomaly detection endpoint
 *
 * Used by:
 * - GET /api/v1/metrics/alerts?threshold=...&group_by=...&business_type=...&start_date=...&end_date=...
 *
 * Detects periods where expenses spike above baseline average.
 * Useful for dashboards showing "top expense anomalies" or "alerts".
 *
 * @example
 * // Detect expenses 30% above baseline, monthly aggregation
 * { threshold: 0.3, group_by: 'month' }
 *
 * @example
 * // Detect expenses 50% above baseline, daily granularity
 * { threshold: 0.5, group_by: 'day' }
 *
 * @example
 * // Lenient detection (10% above baseline)
 * { threshold: 0.1 }
 *
 * @example
 * // Conservative detection (100% above baseline)
 * { threshold: 1.0 }
 */
export interface AlertParams {
  /**
   * Relative threshold for anomaly detection
   *
   * A period's expenses are flagged if:
   *   (outcome - baseline_average) / baseline_average >= threshold
   *
   * Range: 0.0 to 1.0 (backend enforces max 1.0)
   * - 0.0 = flag all periods (verbose)
   * - 0.3 = flag expenses 30%+ above baseline (balanced)
   * - 1.0 = flag expenses 100%+ above baseline (conservative, at max)
   *
   * Recommended: 0.2 to 0.5 for financial dashboards
   *
   * Default (if not specified): 0.3
   *
   * @optional
   */
  threshold?: number

  /**
   * Grouping period for anomaly detection
   *
   * Specifies the time granularity for calculating baseline and detecting anomalies.
   *
   * Values:
   * - 'day': Daily aggregation
   * - 'week': Weekly aggregation
   * - 'month': Monthly aggregation (default)
   *
   * Default (if not specified): 'month'
   *
   * @optional
   */
  group_by?: GroupBy

  /**
   * Optional business type filter
   *
   * When specified, only transactions of this business type are included
   * in the anomaly detection.
   * - 'B2B': Business-to-business transactions only
   * - 'B2C': Business-to-consumer transactions only
   *
   * If not specified, includes all business types.
   *
   * @optional
   */
  business_type?: BusinessType

  /**
   * Optional date range to filter alerts
   *
   * When specified, only alerts within this range are returned.
   *
   * @optional
   */
  date_range?: DateRangeFilter
}

/**
 * Validation result for AlertParams
 *
 * Used internally to report validation errors before API calls.
 * @internal
 */
export interface AlertParamsValidation {
  /** Whether the params are valid */
  valid: boolean

  /** Error message if invalid; empty string if valid */
  error: string

  /** Suggested corrected params if validation failed */
  suggested?: AlertParams
}

/**
 * Utility function to validate AlertParams
 *
 * @param params - The alert parameters to validate
 * @returns Validation result with error message if invalid
 *
 * @example
 * const params = { threshold: 0.3, group_by: 'month' }
 * const result = validateAlertParams(params)
 * if (!result.valid) console.error(result.error)
 */
export function validateAlertParams(params: AlertParams): AlertParamsValidation {
  const { threshold = 0.3, group_by = 'month' } = params

  if (threshold < 0 || threshold > 1) {
    return {
      valid: false,
      error: `threshold must be between 0 and 1, got ${threshold}`,
      suggested: { ...params, threshold: Math.max(0, Math.min(1, threshold)) },
    }
  }

  if (!Number.isFinite(threshold)) {
    return {
      valid: false,
      error: `threshold must be a finite number, got ${threshold}`,
      suggested: { ...params, threshold: 0.3 },
    }
  }

  const validGroupBy = ['day', 'week', 'month']
  if (!validGroupBy.includes(group_by)) {
    return {
      valid: false,
      error: `group_by must be one of [day, week, month], got '${group_by}'`,
      suggested: { ...params, group_by: 'month' },
    }
  }

  return { valid: true, error: '' }
}

/**
 * Convert AlertParams to query string parameters
 *
 * @param params - The alert parameters to convert
 * @returns Object suitable for URLSearchParams
 *
 * @example
 * const params = { threshold: 0.3, group_by: 'month' }
 * const qs = alertParamsToParams(params)
 * // { threshold: '0.3', group_by: 'month' }
 * const url = new URL('https://api.example.com/metrics/alerts')
 * Object.entries(qs).forEach(([k, v]) => url.searchParams.set(k, v))
 */
export function alertParamsToParams(params: AlertParams): Record<string, string> {
  const qs: Record<string, string> = {}
  if (params.threshold !== undefined) qs.threshold = String(params.threshold)
  if (params.group_by !== undefined) qs.group_by = params.group_by
  if (params.business_type !== undefined) qs.business_type = params.business_type
  if (params.date_range) {
    Object.entries(dateRangeToParams(params.date_range)).forEach(([k, v]) => {
      qs[k] = v
    })
  }
  return qs
}

/**
 * Preset alert configurations for common use cases
 *
 * @example
 * // Default production preset (balanced)
 * const params = ALERT_PRESETS.BALANCED
 * // { threshold: 0.3, group_by: 'month' }
 *
 * @example
 * // Early warning system (sensitive)
 * const params = ALERT_PRESETS.SENSITIVE
 * // { threshold: 0.1, group_by: 'month' }
 *
 * @example
 * // Conservative / only major issues
 * const params = ALERT_PRESETS.CONSERVATIVE
 * // { threshold: 1.0, group_by: 'month' }
 */
export const ALERT_PRESETS = {
  /**
   * Sensitive: Flags expenses 10%+ above baseline, monthly granularity.
   * Good for early warning systems; may have false positives.
   */
  SENSITIVE: { threshold: 0.1, group_by: 'month' as const } as const,

  /**
   * Balanced: Flags expenses 30%+ above baseline, monthly granularity (default).
   * Good for production dashboards; balance of recall & precision.
   */
  BALANCED: { threshold: 0.3, group_by: 'month' as const } as const,

  /**
   * Conservative: Flags expenses 100%+ above baseline, monthly granularity.
   * Good for critical alerts; only major sustained anomalies.
   */
  CONSERVATIVE: { threshold: 1.0, group_by: 'month' as const } as const,

  /**
   * Daily tracking: Flags expenses 30%+ above baseline, daily granularity.
   * Good for real-time monitoring, high frequency alerts.
   */
  DAILY: { threshold: 0.3, group_by: 'day' as const } as const,

  /**
   * Weekly review: Flags expenses 50%+ above baseline, weekly granularity.
   * Good for weekly trend detection, balanced frequency.
   */
  WEEKLY: { threshold: 0.5, group_by: 'week' as const } as const,
} as const

// ============================================================================
// FUNCTIONALITY 3: TopCategoriesParams
// Pagination and sorting for category rankings
// ============================================================================

/**
 * Parameters for top categories ranking endpoint
 *
 * Used by:
 * - GET /api/v1/metrics/categories/top?operation_type=...&limit=...&business_type=...&start_date=...&end_date=...
 *
 * Returns categories ranked by total amount for a given operation type.
 * Supports limiting results and filtering by business type/date range.
 *
 * Note: Backend does NOT support:
 * - offset/pagination (use limit to get top N)
 * - sort_by (always sorted by total amount descending)
 * - category filter (use separate /metrics?category=... endpoint)
 *
 * @example
 * // Top 5 outcome categories
 * { operation_type: 'outcome', limit: 5 }
 *
 * @example
 * // Top 10 income categories
 * { operation_type: 'income', limit: 10 }
 *
 * @example
 * // All available categories (up to 20)
 * { operation_type: 'outcome', limit: 20 }
 *
 * @example
 * // Top categories with date range filter
 * { operation_type: 'outcome', limit: 5, date_range: { start_date: '2026-01-01', end_date: '2026-01-31' } }
 */
export interface TopCategoriesParams {
  /**
   * Filter by operation type (income or outcome)
   *
   * Optional parameter that defaults to 'outcome' on backend.
   * - 'income': Revenue, inflows, positive amounts
   * - 'outcome': Expenses, outflows, negative amounts
   *
   * Default (if not specified): 'outcome'
   *
   * @optional
   */
  operation_type?: OperationType

  /**
   * Maximum number of categories to return
   *
   * Range: 1 to 20 (backend enforces max 20)
   * - 1 to 5: Show "top N" in dashboard (common)
   * - 1 to 10: Show top categories in sidebar (common)
   * - 11 to 20: Show all significant categories
   *
   * Default (if not specified): 5
   *
   * @optional
   */
  limit?: number

  /**
   * Optional business type filter
   *
   * When specified, only transactions of this business type are included.
   * - 'B2B': Business-to-business transactions
   * - 'B2C': Business-to-consumer transactions
   *
   * If not specified, includes all business types.
   *
   * @optional
   */
  business_type?: BusinessType

  /**
   * Optional date range to filter categories
   *
   * When specified, only transactions within this range are included
   * in the category ranking.
   *
   * @optional
   */
  date_range?: DateRangeFilter
}

/**
 * Validation result for TopCategoriesParams
 *
 * Used internally to report validation errors before API calls.
 * @internal
 */
export interface TopCategoriesValidation {
  /** Whether the params are valid */
  valid: boolean

  /** Error message if invalid; empty string if valid */
  error: string

  /** Suggested corrected params if validation failed */
  suggested?: TopCategoriesParams
}

/**
 * Utility function to validate TopCategoriesParams
 *
 * @param params - The top categories parameters to validate
 * @returns Validation result with error message if invalid
 *
 * @example
 * const params = { operation_type: 'outcome', limit: 5 }
 * const result = validateTopCategoriesParams(params)
 * if (!result.valid) console.error(result.error)
 */
export function validateTopCategoriesParams(
  params: TopCategoriesParams
): TopCategoriesValidation {
  const { operation_type = 'outcome', limit = 5 } = params

  if (operation_type && !['income', 'outcome'].includes(operation_type)) {
    return {
      valid: false,
      error: `operation_type must be 'income' or 'outcome', got '${operation_type}'`,
      suggested: { ...params, operation_type: 'outcome' },
    }
  }

  if (limit < 1 || limit > 20 || !Number.isInteger(limit)) {
    return {
      valid: false,
      error: `limit must be an integer between 1 and 20 (backend max), got ${limit}`,
      suggested: { ...params, limit: Math.max(1, Math.min(20, limit)) },
    }
  }

  return { valid: true, error: '' }
}

/**
 * Convert TopCategoriesParams to query string parameters
 *
 * @param params - The top categories parameters to convert
 * @returns Object suitable for URLSearchParams
 *
 * @example
 * const params = { operation_type: 'outcome', limit: 5 }
 * const qs = topCategoriesToParams(params)
 * // { operation_type: 'outcome', limit: '5' }
 * const url = new URL('https://api.example.com/metrics/categories/top')
 * Object.entries(qs).forEach(([k, v]) => url.searchParams.set(k, v))
 */
export function topCategoriesToParams(params: TopCategoriesParams): Record<string, string> {
  const qs: Record<string, string> = {}
  if (params.operation_type !== undefined) qs.operation_type = params.operation_type
  if (params.limit !== undefined) qs.limit = String(params.limit)
  if (params.business_type !== undefined) qs.business_type = params.business_type
  if (params.date_range) {
    Object.entries(dateRangeToParams(params.date_range)).forEach(([k, v]) => {
      qs[k] = v
    })
  }
  return qs
}

/**
 * Preset configurations for common TopCategoriesParams use cases
 *
 * @example
 * // Show top 5 categories in dashboard widget
 * const params = { ...TOP_CATEGORIES_PRESETS.DASHBOARD, operation_type: 'outcome' }
 *
 * @example
 * // Show top 10 categories in sidebar
 * const params = { ...TOP_CATEGORIES_PRESETS.SIDEBAR, operation_type: 'outcome' }
 *
 * @example
 * // Show maximum available categories
 * const params = { ...TOP_CATEGORIES_PRESETS.ALL, operation_type: 'outcome' }
 */
export const TOP_CATEGORIES_PRESETS = {
  /**
   * Dashboard widget: Top 5 categories, minimal data
   * Good for: KPI cards, widgets with limited space
   */
  DASHBOARD: { limit: 5 } as const,

  /**
   * Sidebar view: Top 10 categories, standard view
   * Good for: Navigation, quick summary
   */
  SIDEBAR: { limit: 10 } as const,

  /**
   * Maximum view: All available categories (backend max 20)
   * Good for: Comprehensive breakdown, analytics page
   */
  ALL: { limit: 20 } as const,

  /**
   * Minimal: Top 3 categories only
   * Good for: Mobile views, extremely limited space
   */
  MINIMAL: { limit: 3 } as const,
} as const

// ============================================================================
// COMBINED REQUEST TYPE (All filters together)
// ============================================================================

/**
 * Combined filter configuration for comprehensive data queries
 *
 * Used when fetching data with all three filter types applied simultaneously.
 * For example: "Top expense categories in January 2026 excluding B2B"
 *
 * @example
 * // Top expense categories for January 2026
 * const filters: CombinedFilters = {
 *   date_range: { start_date: '2026-01-01', end_date: '2026-01-31' },
 *   operation_type: 'outcome',
 *   limit: 5
 * }
 *
 * @example
 * // Alert configuration with date range
 * const filters: CombinedFilters = {
 *   date_range: { start_date: '2026-01-01' },
 *   threshold: 0.3,
 *   min_duration: 2
 * }
 */
export interface CombinedFilters extends DateRangeFilter {
  /** Alert-specific parameters (optional) */
  threshold?: number
  min_duration?: number

  /** Top categories-specific parameters (optional) */
  operation_type?: OperationType
  limit?: number
  offset?: number
  sort_by?: 'amount' | 'category' | 'frequency'
  business_type?: BusinessType
  category?: Category
}

// ============================================================================
// EXPORT TYPE GUARDS
// ============================================================================

/**
 * Type guard: Check if value is a valid OperationType
 *
 * @param value - Value to check
 * @returns true if value is 'income' or 'outcome'
 *
 * @example
 * const type: unknown = 'income'
 * if (isOperationType(type)) {
 *   const typedType: OperationType = type // ✓ Type narrowed
 * }
 */
export function isOperationType(value: unknown): value is OperationType {
  return value === 'income' || value === 'outcome'
}

/**
 * Type guard: Check if value is a valid BusinessType
 *
 * @param value - Value to check
 * @returns true if value is 'B2B' or 'B2C'
 */
export function isBusinessType(value: unknown): value is BusinessType {
  return value === 'B2B' || value === 'B2C'
}

/**
 * Type guard: Check if value is a valid DateRangeFilter
 *
 * @param value - Value to check
 * @returns true if value is a DateRangeFilter (both dates are optional ISO strings)
 */
export function isDateRangeFilter(value: unknown): value is DateRangeFilter {
  if (typeof value !== 'object' || value === null) return false
  const obj = value as Record<string, unknown>
  return (
    (obj.start_date === undefined || typeof obj.start_date === 'string') &&
    (obj.end_date === undefined || typeof obj.end_date === 'string')
  )
}

/**
 * Type guard: Check if value is a valid AlertParams
 *
 * @param value - Value to check
 * @returns true if value is a valid AlertParams object
 */
export function isAlertParams(value: unknown): value is AlertParams {
  if (typeof value !== 'object' || value === null) return false
  const obj = value as Record<string, unknown>
  return (
    (obj.threshold === undefined || typeof obj.threshold === 'number') &&
    (obj.min_duration === undefined || typeof obj.min_duration === 'number') &&
    (obj.date_range === undefined || isDateRangeFilter(obj.date_range))
  )
}

/**
 * Type guard: Check if value is a valid TopCategoriesParams
 *
 * @param value - Value to check
 * @returns true if value is a valid TopCategoriesParams object
 */
export function isTopCategoriesParams(value: unknown): value is TopCategoriesParams {
  if (typeof value !== 'object' || value === null) return false
  const obj = value as Record<string, unknown>
  return (
    (obj.operation_type === undefined || ['income', 'outcome'].includes(obj.operation_type as string)) &&
    (obj.limit === undefined || typeof obj.limit === 'number') &&
    (obj.business_type === undefined || isBusinessType(obj.business_type)) &&
    (obj.date_range === undefined || isDateRangeFilter(obj.date_range))
  )
}

// ============================================================================
// EXPORT CONSTANTS (Enum values for dropdowns)
// ============================================================================

/**
 * Valid operation types for dropdowns and validation
 *
 * Used to populate UI selects without hardcoding values.
 *
 * @example
 * <select>
 *   {OPERATION_TYPE_OPTIONS.map(type => (
 *     <option key={type} value={type}>{type}</option>
 *   ))}
 * </select>
 */
export const OPERATION_TYPE_OPTIONS = ['income', 'outcome'] as const

/**
 * Valid business types for dropdowns and validation
 *
 * @example
 * const businessTypes = BUSINESS_TYPE_OPTIONS
 * // ['B2B', 'B2C']
 */
export const BUSINESS_TYPE_OPTIONS = ['B2B', 'B2C'] as const

/**
 * Display labels for operation types
 *
 * @example
 * const label = OPERATION_TYPE_LABELS.income // 'Income'
 */
export const OPERATION_TYPE_LABELS: Record<OperationType, string> = {
  income: 'Income',
  outcome: 'Outcome',
} as const

/**
 * Display labels for business types
 *
 * @example
 * const label = BUSINESS_TYPE_LABELS.B2B // 'Business to Business'
 */
export const BUSINESS_TYPE_LABELS: Record<BusinessType, string> = {
  B2B: 'Business to Business',
  B2C: 'Business to Consumer',
} as const
