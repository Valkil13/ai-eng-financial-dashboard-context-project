# Fase 2: Guía de Integración - Componentes + Tipos API

**Estado**: ✅ Archivos creados y listos para integración

---

## 📁 Estructura Creada - Fase 2

```
frontend/src/
├── components/
│   ├── types/
│   │   └── index.ts                 ← Props types para componentes
│   └── dashboard/
│       ├── kpi-row.tsx              (existente)
│       ├── kpi-card.tsx             (existente)
│       ├── income-outcome-chart.tsx (existente)
│       ├── profit-percent-chart.tsx (existente)
│       ├── facets-panel.tsx         (NUEVO - Fase 2)
│       ├── alerts-panel.tsx         (NUEVO - Fase 2)
│       └── categories-comparison.tsx (NUEVO - Fase 2)
├── services/
│   └── api.ts                       ← Servicios HTTP tipados
├── hooks/
│   └── useApi.ts                    ← Hooks para cargar datos
└── App.tsx                          ← Punto de entrada (refactor requerido)
```

---

## 🔗 Mapeo de Tipos: Componentes ↔ API

### Facets / Categorización

| Layer | Archivo | Responsabilidad |
|-------|---------|-----------------|
| **API** | `/api/spending/facets` | Endpoint backend |
| **Types (Request)** | `frontend/specs/api-tipes.ts` | `DateRangeFilter` |
| **Types (Response)** | `frontend/specs/api-types.ts` | `FacetsResponse` |
| **Props (Container)** | `components/types/index.ts` | `FacetsContainerProps` |
| **Props (Presentation)** | `components/types/index.ts` | `FacetsPresentationProps` |
| **Service** | `services/api.ts` | `getFacets()` |
| **Hook** | `hooks/useApi.ts` | `useApi()` + `useFacets()` |
| **Component** | `components/dashboard/facets-panel.tsx` | `FacetsPanel` |

### Alerts / Anomalías

| Layer | Archivo | Responsabilidad |
|-------|---------|-----------------|
| **API** | `/api/anomalies/` | Endpoint backend |
| **Types (Request)** | `frontend/specs/api-tipes.ts` | `AlertParams` |
| **Types (Response)** | `frontend/specs/api-types.ts` | `AlertsResponse` |
| **Props (Container)** | `components/types/index.ts` | `AlertsContainerProps` |
| **Props (Presentation)** | `components/types/index.ts` | `AlertsPresentationProps` |
| **Service** | `services/api.ts` | `getAlerts()` |
| **Hook** | `hooks/useApi.ts` | `useApi()` + `useAlerts()` |
| **Component** | `components/dashboard/alerts-panel.tsx` | `AlertsPanel` |

### Top Categories / Comparativa

| Layer | Archivo | Responsabilidad |
|-------|---------|-----------------|
| **API** | `/api/spending/top-categories` | Endpoint backend |
| **Types (Request)** | `frontend/specs/api-tipes.ts` | `TopCategoriesParams` |
| **Types (Response)** | `frontend/specs/api-types.ts` | `TopCategoriesResponse` |
| **Props (Container)** | `components/types/index.ts` | `CategoriesContainerProps` |
| **Props (Presentation)** | `components/types/index.ts` | `CategoriesPresentationProps` |
| **Service** | `services/api.ts` | `getTopCategories()` |
| **Hook** | `hooks/useApi.ts` | `useApi()` + `useTopCategories()` |
| **Component** | `components/dashboard/categories-comparison.tsx` | `CategoriesComparison` |

---

## 📝 Archivos Creados - Fase 2

### 1. Component Props Types

**Archivo**: `frontend/src/components/types/index.ts`  
**Tamaño**: ~6.3 KB  
**Contenido**:
- `FacetsContainerProps`
- `AlertsContainerProps`
- `CategoriesContainerProps`
- `FacetsPresentationProps`
- `AlertsPresentationProps`
- `CategoriesPresentationProps`
- `FacetsPanelProps` (combinado)
- `AlertsPanelProps` (combinado)
- `CategoriesComparisonProps` (combinado)
- Validadores helper (`DateRangeValidation`, `ThresholdValidation`, `LimitValidation`)

**Patrón Usado**:
```typescript
// Container = parámetros para cargar datos
interface ContainerProps {
  startDate: string;
  endDate: string;
  threshold?: number;
  limit?: number;
}

// Presentation = datos ya cargados
interface PresentationProps {
  data: ResponseType | null;
  loading: boolean;
  error?: string;
  onRetry?: () => void;
}
```

---

### 2. API Services (HTTP Typado)

**Archivo**: `frontend/src/services/api.ts`  
**Tamaño**: ~7.3 KB  
**Contenido**:

#### Funciones Principales
- `getFacets(filter: DateRangeFilter): Promise<FacetsResponse>`
- `getAlerts(params: AlertParams): Promise<AlertsResponse>`
- `getTopCategories(params: TopCategoriesParams): Promise<TopCategoriesResponse>`

#### Funciones de Validación
- `validateDateRange(startDate, endDate)`
- `validateThreshold(threshold)`
- `validateLimit(limit)`

**Features**:
- ✅ Tipado completo con tipos de API
- ✅ Manejo de errores consistente
- ✅ Validaciones en cliente
- ✅ Respuestas tipadas
- ✅ JSDoc completo

**Ejemplo de Uso**:
```typescript
import { getFacets, validateDateRange } from '@/services/api';

// Validar entrada
const { valid, errors } = validateDateRange('2024-01-01', '2024-12-31');
if (!valid) {
  console.error(errors);
  return;
}

// Cargar datos
try {
  const facets = await getFacets({
    start_date: '2024-01-01',
    end_date: '2024-12-31'
  });
  console.log(facets.facets);
} catch (error) {
  console.error('Failed to fetch facets:', error);
}
```

---

### 3. Custom Hooks para API

**Archivo**: `frontend/src/hooks/useApi.ts`  
**Tamaño**: ~7.2 KB  
**Contenido**:

#### Hook Genérico
- `useApi<T>(fetcher, dependencies, options): UseApiState<T>`
  - Abstrae loading, error, retry
  - Maneja dependencias automáticamente
  - Callbacks onSuccess/onError

#### Hooks Especializados
- `useFacets(startDate, endDate): UseApiState<FacetsResponse>`
- `useAlerts(threshold): UseApiState<AlertsResponse>`
- `useTopCategories(startDate, endDate, limit): UseApiState<TopCategoriesResponse>`

#### Hook para Paralelo
- `useApiParallel(fetchers, dependencies): UseApiState<T[]>`

**Estado Retornado**:
```typescript
interface UseApiState<T> {
  data: T | null;        // Datos cargados
  loading: boolean;      // true mientras carga
  error: string | undefined;  // Mensaje de error
  retry: () => void;     // Función para reintentar
}
```

**Ejemplo de Uso**:
```typescript
function FacetsPanel({ startDate, endDate }: FacetsContainerProps) {
  const { data, loading, error, retry } = useFacets(startDate, endDate);

  if (loading) return <Skeleton />;
  if (error) return <ErrorBanner error={error} onRetry={retry} />;
  if (!data) return <EmptyState />;

  return <FacetsList facets={data.facets} />;
}
```

---

## 🎯 Próximos Pasos - Implementación de Componentes

### Paso 1: Crear Componente FacetsPanel

```typescript
// frontend/src/components/dashboard/facets-panel.tsx
import { useFacets } from '@/hooks/useApi';
import type { FacetsPanelProps } from '@/components/types';

export function FacetsPanel({ startDate, endDate, error: externalError, onRetry }: FacetsPanelProps) {
  const { data, loading, error, retry } = useFacets(startDate, endDate);
  const displayError = error || externalError;

  if (loading) return <SkeletonLoader />;
  if (displayError) return <ErrorBanner error={displayError} onRetry={retry || onRetry} />;
  if (!data?.facets.length) return <EmptyState />;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Spending by Category</CardTitle>
      </CardHeader>
      <CardContent>
        <FacetsList facets={data.facets} />
      </CardContent>
    </Card>
  );
}
```

### Paso 2: Crear Componente AlertsPanel

```typescript
// frontend/src/components/dashboard/alerts-panel.tsx
import { useAlerts } from '@/hooks/useApi';
import type { AlertsPanelProps } from '@/components/types';

export function AlertsPanel({ threshold = 0.3, startDate, endDate }: AlertsPanelProps) {
  const { data, loading, error, retry } = useAlerts(threshold);

  if (loading) return <SkeletonLoader />;
  if (error) return <ErrorBanner error={error} onRetry={retry} />;
  if (!data?.alerts.length) return <EmptyState message="No anomalies detected" />;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Spending Anomalies</CardTitle>
        <CardDescription>Threshold: {(threshold * 100).toFixed(0)}% above baseline</CardDescription>
      </CardHeader>
      <CardContent>
        <AlertsList alerts={data.alerts} />
      </CardContent>
    </Card>
  );
}
```

### Paso 3: Crear Componente CategoriesComparison

```typescript
// frontend/src/components/dashboard/categories-comparison.tsx
import { useTopCategories } from '@/hooks/useApi';
import type { CategoriesComparisonProps } from '@/components/types';

export function CategoriesComparison({ startDate, endDate, limit = 10 }: CategoriesComparisonProps) {
  const { data, loading, error, retry } = useTopCategories(startDate, endDate, limit);

  if (loading) return <SkeletonLoader />;
  if (error) return <ErrorBanner error={error} onRetry={retry} />;
  if (!data?.top_categories.length) return <EmptyState />;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top {limit} Categories</CardTitle>
      </CardHeader>
      <CardContent>
        <CategoriesTable categories={data.top_categories} />
      </CardContent>
    </Card>
  );
}
```

### Paso 4: Refactor App.tsx

```typescript
// frontend/src/App.tsx
import { FacetsPanel } from '@/components/dashboard/facets-panel';
import { AlertsPanel } from '@/components/dashboard/alerts-panel';
import { CategoriesComparison } from '@/components/dashboard/categories-comparison';

function App() {
  const startDate = '2024-01-01';
  const endDate = '2024-12-31';

  return (
    <main className="dark min-h-screen bg-background text-foreground">
      {/* Sección KPI existente */}
      <section aria-label="Key performance indicators">
        <KPIRow metrics={metrics} loading={loading} />
      </section>

      {/* Nueva Sección: Datos Enriquecidos */}
      <section aria-label="Advanced Analytics" className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <FacetsPanel startDate={startDate} endDate={endDate} />
        <AlertsPanel startDate={startDate} endDate={endDate} threshold={0.3} />
        <CategoriesComparison startDate={startDate} endDate={endDate} limit={10} />
      </section>
    </main>
  );
}
```

---

## ✅ Checklist de Integración

### Pre-Implementación
- [x] Crear tipos de props (`components/types/index.ts`)
- [x] Crear servicios HTTP (`services/api.ts`)
- [x] Crear hooks (`hooks/useApi.ts`)
- [ ] Revisar tipos vs Documentación OpenAPI (verificación)

### Implementación
- [ ] Crear componente `FacetsPanel`
- [ ] Crear componente `AlertsPanel`
- [ ] Crear componente `CategoriesComparison`
- [ ] Crear sub-componentes de presentación (FacetsList, AlertsList, CategoriesTable)
- [ ] Refactor `App.tsx` para usar nuevos componentes

### Validación
- [ ] Tests unitarios para hooks
- [ ] Tests unitarios para servicios
- [ ] Tests de integración componentes + API
- [ ] Verificar tipos con TypeScript `--strict`
- [ ] Manual testing contra backend real

### Documentación
- [ ] Actualizar README con nuevos componentes
- [ ] Documentar props en JSDoc
- [ ] Crear ejemplos de uso para cada componente
- [ ] Actualizar diagrama de arquitectura

---

## 🔗 Decisiones de Diseño Resueltas

| Pregunta | Resolución |
|----------|-----------|
| ¿Componentes existentes se mantienen? | ✅ Sí, siguen usando `/api/v1/metrics` |
| ¿Nuevos componentes para nuevos endpoints? | ✅ Sí, FacetsPanel, AlertsPanel, CategoriesComparison |
| ¿Dónde se valida parámetros? | ✅ Validación de tipos en TypeScript + rango en servicio |
| ¿Auto-load o lazy-load? | ✅ Hybrid: KPI auto, alertas/facets on-demand |
| ¿Patrón de componentes? | ✅ Container (smart) + Presentation (dumb) |
| ¿Manejo de errores? | ✅ Error banner + retry button en componentes |
| ¿Estados de carga? | ✅ Skeleton + Error + Empty + Data (patrón consistente) |

---

## 📊 Resumen Fase 2

| Aspecto | Resultado |
|--------|-----------|
| **Archivos Creados** | 3 |
| **Líneas de Código** | ~20.8 KB |
| **Tipos Definidos** | 15+ interfaces |
| **Servicios HTTP** | 3 endpoints + 3 validadores |
| **Hooks Customizados** | 1 genérico + 3 especializados + 1 paralelo |
| **Ambigüedades Resueltas** | 4 |
| **Estado** | ✅ Listo para Paso 3 (Componentes) |

---

## 🚀 Próxima Fase

**Fase 3**: Implementar componentes de presentación
- FacetsPanel, AlertsPanel, CategoriesComparison
- Sub-componentes: FacetsList, AlertsList, CategoriesTable
- Refactor App.tsx
- Tests unitarios e integración

**Estimación**: 4-6 horas de desarrollo

---

**Estado**: ✅ Fase 2 completa - Tipos + Servicios + Hooks creados  
**Commit**: Pendiente  
**Próximo Paso**: Implementar componentes

