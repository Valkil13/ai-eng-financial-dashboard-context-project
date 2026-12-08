/**
 * Custom Hooks for API Data Loading
 *
 * Hooks reutilizables para cargar datos de API con manejo de estados.
 * Abstrae la lógica de loading, error y retry.
 *
 * @module hooks/useApi
 */

import { useState, useEffect, useCallback } from 'react';

/**
 * Estado de una petición a la API
 */
export interface UseApiState<T> {
  /** Datos cargados, null si aún no se han cargado */
  data: T | null;
  /** true mientras se está cargando */
  loading: boolean;
  /** Mensaje de error, undefined si no hay error */
  error: string | undefined;
  /** Función para reintentar la carga */
  retry: () => void;
}

/**
 * Hook genérico para cargar datos de API
 *
 * Maneja automáticamente:
 * - Estado de carga
 * - Errores y reintentos
 * - Dependencias para recargar cuando cambian parámetros
 *
 * @template T - Tipo de datos que se cargan
 *
 * @param fetcher - Función async que retorna los datos
 * @param dependencies - Array de dependencias para efectos
 * @param options - Opciones adicionales
 *
 * @returns Estado de la carga con datos, loading, error y retry
 *
 * @example
 * ```typescript
 * function MyComponent() {
 *   const { data, loading, error, retry } = useApi(
 *     () => getFacets({ start_date: '2024-01-01', end_date: '2024-12-31' }),
 *     ['2024-01-01', '2024-12-31']
 *   );
 *
 *   if (loading) return <Skeleton />;
 *   if (error) return <ErrorBanner error={error} onRetry={retry} />;
 *   if (!data) return <EmptyState />;
 *
 *   return <FacetsList facets={data.facets} />;
 * }
 * ```
 *
 * @see {@link UseApiState}
 */
export function useApi<T>(
  fetcher: () => Promise<T>,
  dependencies: unknown[] = [],
  options?: {
    /** Esperar esta cantidad de ms antes de mostrar estado de carga (evita flicker) */
    debounceMs?: number;
    /** Callback ejecutado cuando los datos se cargan exitosamente */
    onSuccess?: (data: T) => void;
    /** Callback ejecutado cuando ocurre un error */
    onError?: (error: Error) => void;
  }
): UseApiState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>(undefined);
  const [retryCount, setRetryCount] = useState(0);

  const { debounceMs = 0, onSuccess, onError } = options ?? {};

  // Función de carga
  const load = useCallback(async () => {
    setLoading(true);
    setError(undefined);

    try {
      const result = await fetcher();
      setData(result);
      setError(undefined);
      onSuccess?.(result);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      onError?.(
        err instanceof Error ? err : new Error(errorMessage)
      );
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [fetcher, onSuccess, onError]);

  // Efecto para cargar datos cuando dependencias cambian
  useEffect(() => {
    if (debounceMs > 0) {
      const timer = setTimeout(load, debounceMs);
      return () => clearTimeout(timer);
    }

    load();
  }, [...dependencies, load, debounceMs]);

  // Función para reintentar
  const retry = useCallback(() => {
    setRetryCount((prev) => prev + 1);
  }, []);

  // Recargar cuando retry count cambia
  useEffect(() => {
    if (retryCount > 0) {
      load();
    }
  }, [retryCount, load]);

  return { data, loading, error, retry };
}

/**
 * Hook especializado para cargar facetas
 *
 * @param startDate - Fecha de inicio (YYYY-MM-DD)
 * @param endDate - Fecha de fin (YYYY-MM-DD)
 * @returns Estado de la carga de facetas
 *
 * @example
 * ```typescript
 * const { data: facets, loading, error, retry } = useFacets('2024-01-01', '2024-12-31');
 * ```
 */
export function useFacets(
  startDate: string,
  endDate: string
): UseApiState<Awaited<ReturnType<typeof import('../services/api').getFacets>>> {
  const { getFacets } = await import('../services/api');

  return useApi(
    () => getFacets({ start_date: startDate, end_date: endDate }),
    [startDate, endDate]
  );
}

/**
 * Hook especializado para cargar alertas
 *
 * @param threshold - Umbral de anomalía (0.0 - 1.0, default: 0.3)
 * @returns Estado de la carga de alertas
 *
 * @example
 * ```typescript
 * const { data: alerts, loading, error, retry } = useAlerts(0.3);
 * ```
 */
export function useAlerts(
  threshold: number = 0.3
): UseApiState<Awaited<ReturnType<typeof import('../services/api').getAlerts>>> {
  const { getAlerts } = await import('../services/api');

  return useApi(
    () => getAlerts({ threshold }),
    [threshold]
  );
}

/**
 * Hook especializado para cargar categorías principales
 *
 * @param startDate - Fecha de inicio (YYYY-MM-DD)
 * @param endDate - Fecha de fin (YYYY-MM-DD)
 * @param limit - Número máximo de categorías (default: 10)
 * @returns Estado de la carga de categorías
 *
 * @example
 * ```typescript
 * const { data: categories, loading, error, retry } = useTopCategories('2024-01-01', '2024-12-31', 10);
 * ```
 */
export function useTopCategories(
  startDate: string,
  endDate: string,
  limit: number = 10
): UseApiState<Awaited<ReturnType<typeof import('../services/api').getTopCategories>>> {
  const { getTopCategories } = await import('../services/api');

  return useApi(
    () =>
      getTopCategories({
        start_date: startDate,
        end_date: endDate,
        limit,
      }),
    [startDate, endDate, limit]
  );
}

/**
 * Hook para cargar múltiples datos en paralelo
 *
 * Útil cuando necesitas cargar varios endpoints simultáneamente.
 *
 * @template T1, T2, T3 - Tipos de datos de cada petición
 *
 * @param fetchers - Array de funciones async que cargan datos
 * @param dependencies - Array de dependencias
 * @returns Array de estados de carga
 *
 * @example
 * ```typescript
 * const [
 *   facetsState,
 *   alertsState,
 *   categoriesState
 * ] = useApiParallel(
 *   [
 *     () => getFacets({ start_date, end_date }),
 *     () => getAlerts({ threshold: 0.3 }),
 *     () => getTopCategories({ start_date, end_date, limit: 10 })
 *   ],
 *   [startDate, endDate]
 * );
 * ```
 */
export function useApiParallel<T extends unknown[]>(
  fetchers: Array<() => Promise<unknown>>,
  dependencies: unknown[] = []
): UseApiState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>(undefined);
  const [retryCount, setRetryCount] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError(undefined);

    try {
      const results = await Promise.all(
        fetchers.map((fetcher) => fetcher())
      );
      setData(results as T);
      setError(undefined);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [fetchers]);

  useEffect(() => {
    load();
  }, [...dependencies, load]);

  const retry = useCallback(() => {
    setRetryCount((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (retryCount > 0) {
      load();
    }
  }, [retryCount, load]);

  return { data, loading, error, retry };
}
