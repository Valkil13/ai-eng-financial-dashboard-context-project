/**
 * Component Props Type Definitions
 *
 * Tipos de props para componentes del dashboard alineados con especificación OpenAPI.
 * Fase 2: Integración de API types con componentes React.
 */

import type {
  FacetsResponse,
  AlertsResponse,
  TopCategoriesResponse,
} from '@/specs/api-types';

/**
 * Container Component Props (Smart Components)
 * Props que aceptan parámetros para cargar datos del API
 */

/**
 * Props para componente contenedor de facetas
 * @example
 * <FacetsContainer startDate="2024-01-01" endDate="2024-12-31" />
 */
export interface FacetsContainerProps {
  /**
   * Fecha de inicio del rango
   * @format YYYY-MM-DD
   * @example "2024-01-01"
   */
  startDate: string;

  /**
   * Fecha de fin del rango
   * @format YYYY-MM-DD
   * @example "2024-12-31"
   */
  endDate: string;
}

/**
 * Props para componente contenedor de alertas de anomalías
 * @example
 * <AlertsContainer startDate="2024-01-01" endDate="2024-12-31" threshold={0.3} />
 */
export interface AlertsContainerProps {
  /**
   * Umbral relativo para detección de anomalías (0.0 - 1.0)
   * - 0.0: alerta para todos los periodos (verbose)
   * - 0.3: alerta para gastos 30%+ arriba del baseline (recomendado)
   * - 1.0: alerta para gastos 100%+ arriba del baseline (conservador)
   *
   * @optional
   * @default 0.3
   * @range 0.0 - 1.0
   */
  threshold?: number;

  /**
   * Fecha de inicio del rango
   * @format YYYY-MM-DD
   * @example "2024-01-01"
   */
  startDate: string;

  /**
   * Fecha de fin del rango
   * @format YYYY-MM-DD
   * @example "2024-12-31"
   */
  endDate: string;
}

/**
 * Props para componente contenedor de categorías principales
 * @example
 * <CategoriesContainer startDate="2024-01-01" endDate="2024-12-31" limit={10} />
 */
export interface CategoriesContainerProps {
  /**
   * Fecha de inicio del rango
   * @format YYYY-MM-DD
   * @example "2024-01-01"
   */
  startDate: string;

  /**
   * Fecha de fin del rango
   * @format YYYY-MM-DD
   * @example "2024-12-31"
   */
  endDate: string;

  /**
   * Número máximo de categorías a mostrar
   * @optional
   * @default 10
   * @range 1 - 100
   */
  limit?: number;
}

/**
 * Presentation Component Props (Dumb Components)
 * Props que reciben datos ya cargados y solo se encargan de renderizar
 */

/**
 * Props para componente de presentación de facetas
 * @example
 * <FacetsPresentation
 *   data={facetsData}
 *   loading={false}
 *   onRetry={handleRetry}
 * />
 */
export interface FacetsPresentationProps {
  /**
   * Datos de facetas ya cargados desde la API
   * null si aún no se han cargado
   */
  data: FacetsResponse | null;

  /**
   * Indicador de estado de carga
   * true mientras se está obteniendo información
   */
  loading: boolean;

  /**
   * Mensaje de error si la carga falló
   * undefined si no hay error
   */
  error?: string;

  /**
   * Callback para reintentar la carga en caso de error
   */
  onRetry?: () => void;
}

/**
 * Props para componente de presentación de alertas
 * @example
 * <AlertsPresentation
 *   data={alertsData}
 *   loading={false}
 *   threshold={0.3}
 * />
 */
export interface AlertsPresentationProps {
  /**
   * Datos de alertas ya cargados desde la API
   * null si aún no se han cargado
   */
  data: AlertsResponse | null;

  /**
   * Indicador de estado de carga
   * true mientras se está obteniendo información
   */
  loading: boolean;

  /**
   * Mensaje de error si la carga falló
   * undefined si no hay error
   */
  error?: string;

  /**
   * Umbral utilizado para la detección de anomalías
   * Usado para mostrar en interfaz o filtros
   * @default 0.3
   */
  threshold?: number;

  /**
   * Callback para reintentar la carga en caso de error
   */
  onRetry?: () => void;
}

/**
 * Props para componente de presentación de categorías principales
 * @example
 * <CategoriesPresentation
 *   data={categoriesData}
 *   loading={false}
 *   limit={10}
 * />
 */
export interface CategoriesPresentationProps {
  /**
   * Datos de categorías principales ya cargados desde la API
   * null si aún no se han cargado
   */
  data: TopCategoriesResponse | null;

  /**
   * Indicador de estado de carga
   * true mientras se está obteniendo información
   */
  loading: boolean;

  /**
   * Mensaje de error si la carga falló
   * undefined si no hay error
   */
  error?: string;

  /**
   * Límite de categorías mostradas
   * Usado para información o controles de paginación
   * @default 10
   */
  limit?: number;

  /**
   * Callback para reintentar la carga en caso de error
   */
  onRetry?: () => void;
}

/**
 * Combined Container + Presentation Props
 * Para componentes que manejan tanto carga como presentación
 */

/**
 * Props para componente integrado de facetas (contenedor + presentación)
 * @example
 * <FacetsPanelProps startDate="2024-01-01" endDate="2024-12-31" />
 */
export interface FacetsPanelProps extends FacetsContainerProps, Omit<FacetsPresentationProps, 'data' | 'loading'> {}

/**
 * Props para componente integrado de alertas (contenedor + presentación)
 * @example
 * <AlertsPanelProps startDate="2024-01-01" endDate="2024-12-31" threshold={0.3} />
 */
export interface AlertsPanelProps extends AlertsContainerProps, Omit<AlertsPresentationProps, 'data' | 'loading'> {}

/**
 * Props para componente integrado de categorías (contenedor + presentación)
 * @example
 * <CategoriesComparison startDate="2024-01-01" endDate="2024-12-31" limit={10} />
 */
export interface CategoriesComparisonProps extends CategoriesContainerProps, Omit<CategoriesPresentationProps, 'data' | 'loading'> {}

/**
 * Props Validation Helpers
 * Funciones para validar props en tiempo de compilación
 */

/**
 * Validador de rango de fechas
 * @example
 * const isValid = validateDateRange({ startDate: "2024-01-01", endDate: "2024-12-31" });
 */
export interface DateRangeValidation {
  valid: boolean;
  errors: Record<string, string>;
}

/**
 * Validador de threshold (0.0 - 1.0)
 * @example
 * const isValid = validateThreshold(0.3);
 */
export interface ThresholdValidation {
  valid: boolean;
  errors: Record<string, string>;
}

/**
 * Validador de límite (1 - 100)
 * @example
 * const isValid = validateLimit(10);
 */
export interface LimitValidation {
  valid: boolean;
  errors: Record<string, string>;
}
