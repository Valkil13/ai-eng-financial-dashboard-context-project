/**
 * API Services - Typed HTTP Clients
 *
 * Servicios HTTP tipados para consumir endpoints de la API del backend.
 * Todos los servicios usan tipos verificados contra OpenAPI spec.
 *
 * @module services/api
 */

import type {
  FacetsResponse,
  AlertsResponse,
  TopCategoriesResponse,
  DateRangeFilter,
  AlertParams,
  TopCategoriesParams,
} from '@/specs/api-types';

/**
 * Base URL para las llamadas a la API
 * Por defecto usa la misma origen (vacío)
 */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

/**
 * Configuración por defecto para fetch
 */
const DEFAULT_FETCH_OPTIONS: RequestInit = {
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
  },
};

/**
 * Error handler reutilizable
 * @internal
 */
function handleError(error: unknown, context: string): never {
  const message = error instanceof Error ? error.message : 'Unknown error';
  throw new Error(`${context}: ${message}`);
}

/**
 * Response validator reutilizable
 * @internal
 */
async function validateResponse<T>(response: Response, context: string): Promise<T> {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const errorMessage =
      (errorData as Record<string, unknown>).detail ||
      `API Error: ${response.statusText} (${response.status})`;
    throw new Error(errorMessage as string);
  }
  return response.json() as Promise<T>;
}

/**
 * Obtiene facetas (categorías y distribución de gastos)
 *
 * @param filter - Filtro de rango de fechas
 * @param filter.start_date - Fecha de inicio (YYYY-MM-DD)
 * @param filter.end_date - Fecha de fin (YYYY-MM-DD)
 *
 * @returns Respuesta con facetas y conteos
 *
 * @throws Error si la solicitud falla
 *
 * @example
 * ```typescript
 * const facets = await getFacets({
 *   start_date: '2024-01-01',
 *   end_date: '2024-12-31'
 * });
 * ```
 *
 * @see {@link FacetsResponse}
 * @see {@link DateRangeFilter}
 */
export async function getFacets(filter: DateRangeFilter): Promise<FacetsResponse> {
  try {
    const query = new URLSearchParams(filter).toString();
    const url = `${API_BASE_URL}/api/spending/facets?${query}`;
    const response = await fetch(url, DEFAULT_FETCH_OPTIONS);
    return validateResponse<FacetsResponse>(response, 'Failed to fetch facets');
  } catch (error) {
    handleError(error, 'getFacets');
  }
}

/**
 * Obtiene alertas de anomalías en gastos
 *
 * Detecta periodos donde los gastos superan el baseline por un umbral relativo.
 *
 * @param params - Parámetros de solicitud
 * @param params.threshold - Umbral relativo (0.0 - 1.0)
 *   - 0.3 = alerta si gasto > baseline_average * 1.3 (recomendado)
 *   - 1.0 = alerta si gasto > baseline_average * 2.0 (conservador)
 *
 * @returns Respuesta con alertas y resumen
 *
 * @throws Error si la solicitud falla o parámetros no son válidos
 *
 * @example
 * ```typescript
 * const alerts = await getAlerts({ threshold: 0.3 });
 * console.log(`Found ${alerts.alerts.length} anomalies`);
 * ```
 *
 * @see {@link AlertsResponse}
 * @see {@link AlertParams}
 */
export async function getAlerts(params: AlertParams): Promise<AlertsResponse> {
  try {
    // Validación de threshold en cliente
    if (params.threshold !== undefined) {
      if (params.threshold < 0.0 || params.threshold > 1.0) {
        throw new Error('threshold must be between 0.0 and 1.0');
      }
    }

    const query = new URLSearchParams(
      params as Record<string, string>
    ).toString();
    const url = `${API_BASE_URL}/api/anomalies/?${query}`;
    const response = await fetch(url, DEFAULT_FETCH_OPTIONS);
    return validateResponse<AlertsResponse>(response, 'Failed to fetch alerts');
  } catch (error) {
    handleError(error, 'getAlerts');
  }
}

/**
 * Obtiene las categorías principales ordenadas por gasto total
 *
 * @param params - Parámetros de solicitud
 * @param params.start_date - Fecha de inicio (YYYY-MM-DD)
 * @param params.end_date - Fecha de fin (YYYY-MM-DD)
 * @param params.limit - Número máximo de categorías a retornar (default: 10)
 *
 * @returns Respuesta con categorías ordenadas por gasto total
 *
 * @throws Error si la solicitud falla o parámetros no son válidos
 *
 * @example
 * ```typescript
 * const topCategories = await getTopCategories({
 *   start_date: '2024-01-01',
 *   end_date: '2024-12-31',
 *   limit: 10
 * });
 * ```
 *
 * @see {@link TopCategoriesResponse}
 * @see {@link TopCategoriesParams}
 */
export async function getTopCategories(
  params: TopCategoriesParams
): Promise<TopCategoriesResponse> {
  try {
    // Validación de limit en cliente
    if (params.limit !== undefined) {
      if (params.limit < 1 || params.limit > 100) {
        throw new Error('limit must be between 1 and 100');
      }
    }

    const query = new URLSearchParams(
      params as Record<string, string>
    ).toString();
    const url = `${API_BASE_URL}/api/spending/top-categories?${query}`;
    const response = await fetch(url, DEFAULT_FETCH_OPTIONS);
    return validateResponse<TopCategoriesResponse>(
      response,
      'Failed to fetch top categories'
    );
  } catch (error) {
    handleError(error, 'getTopCategories');
  }
}

/**
 * Funciones auxiliares de validación
 */

/**
 * Valida un rango de fechas
 *
 * @param startDate - Fecha de inicio (YYYY-MM-DD)
 * @param endDate - Fecha de fin (YYYY-MM-DD)
 * @returns Objeto con estado de validación
 *
 * @example
 * ```typescript
 * const { valid, errors } = validateDateRange('2024-01-01', '2024-12-31');
 * ```
 */
export function validateDateRange(
  startDate: string,
  endDate: string
): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  // Validar formato YYYY-MM-DD
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(startDate)) {
    errors.startDate = 'Invalid date format, expected YYYY-MM-DD';
  }
  if (!dateRegex.test(endDate)) {
    errors.endDate = 'Invalid date format, expected YYYY-MM-DD';
  }

  // Validar que end >= start
  if (new Date(startDate) > new Date(endDate)) {
    errors.range = 'End date must be after or equal to start date';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Valida un threshold de anomalía
 *
 * @param threshold - Valor del threshold (0.0 - 1.0)
 * @returns Objeto con estado de validación
 *
 * @example
 * ```typescript
 * const { valid, errors } = validateThreshold(0.3);
 * ```
 */
export function validateThreshold(
  threshold: number
): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (threshold < 0.0 || threshold > 1.0) {
    errors.threshold = 'Threshold must be between 0.0 and 1.0';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Valida un límite de categorías
 *
 * @param limit - Número máximo de categorías (1 - 100)
 * @returns Objeto con estado de validación
 *
 * @example
 * ```typescript
 * const { valid, errors } = validateLimit(10);
 * ```
 */
export function validateLimit(
  limit: number
): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (limit < 1 || limit > 100) {
    errors.limit = 'Limit must be between 1 and 100';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
