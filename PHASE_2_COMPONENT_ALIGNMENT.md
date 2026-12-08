# Fase 2: Alineación de Componentes con Tipos API

**Objetivo**: Resolver ambigüedades entre el brief del PM y la especificación OpenAPI para alinear props de componentes.

**Estado**: 🔄 EN ANÁLISIS

---

## 📋 Ambigüedades Identificadas del Brief PM

### 1. **Data Flow Ambigüedad**

El brief PM original menciona:
- Endpoint: `GET {VITE_API_BASE_URL}/api/v1/metrics` → `FinancialMovement[]`
- Respuesta esperada: datos de movimientos financieros individuales

Pero el backend expone (OpenAPI):
- `/api/spending/facets` - Categorías + distribución
- `/api/anomalies/` - Alertas de gastos anómalos
- `/api/spending/top-categories` - Top categorías

**Ambigüedad**: ¿Qué endpoint usa el frontend? ¿Uno solo o múltiples?

**Resolución Propuesta**: 
- `/api/v1/metrics` → datos raw (movimientos individuales) - para cálculos
- Otros endpoints → data enriquecida (facets, alertas, top categories) para dashboards avanzados

---

### 2. **Props de Componentes vs Tipos API**

#### Current State (Componentes Existentes)

| Componente | Props | Tipo | Fuente |
|-----------|-------|------|--------|
| `KPIRow` | `metrics: KPIMetrics \| null`, `loading?: boolean` | Local | `financial-types.ts` |
| `KPICard` | `label, value, helperText, icon, variant, loading` | String + Enum | Hardcoded |
| `IncomeOutcomeChart` | `data: MonthlyDataPoint[]`, `loading?: boolean` | Local | `financial-types.ts` |
| `ProfitPercentChart` | `data: MonthlyDataPoint[]`, `loading?: boolean` | Local | `financial-types.ts` |

#### Nueva Realidad (API Types)

| Endpoint | Response | Props Component |
|----------|----------|-----------------|
| `/api/spending/facets` | `FacetsResponse` | Nuevo: `FacetsPanel` |
| `/api/anomalies/` | `AlertsResponse` | Nuevo: `AlertsPanel` |
| `/api/spending/top-categories` | `TopCategoriesResponse` | Nuevo: `CategoriesTable` |

**Ambigüedad**: ¿Los componentes existentes siguen siendo válidos? ¿Necesitan refactor?

**Resolución**: 
- Mantener componentes existentes para dashboard KPI (usan `/api/v1/metrics`)
- Crear componentes NUEVOS para datos enriquecidos (facets, alertas, top categories)
- Separar en dos capas: Base Dashboard vs Advanced Features

---

### 3. **Validación de Parámetros**

#### Props que aceptan parámetros

| Componente | Parámetro | Tipo | Restricción |
|-----------|-----------|------|------------|
| `AlertPanel` | `threshold` | number | 0.0 - 1.0 |
| `CategoriesTable` | `limit` | number | default 10, max 20 |
| `FacetsFilter` | `dateRange` | DateRangeFilter | YYYY-MM-DD |

**Ambigüedad**: ¿Dónde se validan? ¿En el componente o en el servicio?

**Resolución**:
- Servicio HTTP: validación de tipos (TypeScript)
- Componente: validación de rango (números válidos)
- Backend: validación final

---

### 4. **State Management Ambigüedad**

**Pregunta PM sin respuesta**:
> "¿Los datos de facets/alertas se cargan automáticamente o por acción del usuario?"

**Opciones**:
A. Auto-load en mount (como KPI actual)
B. Lazy-load on demand (en clicks)
C. Hybrid (KPI auto, alertas on-demand)

**Resolución Propuesta**: HYBRID
- KPI básico: auto-load en App.tsx mount
- Alertas/Facets: lazy-load en tabs/modales

---

## 🎯 Decisiones de Diseño - Fase 2

### A. Arquitectura de Componentes

```
App.tsx (Contenedor Principal)
├─ DashboardHeader
├─ KPISection (Existente)
│  ├─ KPIRow
│  │  ├─ KPICard (x4)
│  └─ Estado: metrics, loading
├─ ChartsSection (Existente)
│  ├─ IncomeOutcomeChart
│  ├─ ProfitPercentChart
│  └─ Estado: monthlyData, loading
└─ AdvancedSection (NUEVO - Fase 2)
   ├─ FacetsPanel (NUEVO)
   │  ├─ FacetsList
   │  └─ Estado: facets, loading, filters
   ├─ AlertsPanel (NUEVO)
   │  ├─ AlertsList
   │  └─ Estado: alerts, loading, threshold
   └─ CategoriesComparison (NUEVO)
       ├─ CategoriesTable
       └─ Estado: topCategories, loading, limit
```

---

### B. Props Conventions

#### Patrón Estándar para Componentes

```typescript
// Container Component (Smart)
interface ContainerProps {
  // Parámetros de API
  startDate: string;
  endDate: string;
  // Parámetros opcionales
  threshold?: number;
  limit?: number;
}

// Presentación Component (Dumb)
interface PresentationProps {
  // Datos ya cargados
  data: ResponseType | null;
  loading: boolean;
  error?: string;
  // Acciones
  onRetry?: () => void;
}
```

---

### C. Loading States

Patrón consistente:

```typescript
if (loading) return <SkeletonLoader />;
if (error) return <ErrorBanner error={error} />;
if (!data) return <EmptyState />;
return <Content data={data} />;
```

---

### D. Error Handling

```typescript
interface ComponentProps {
  data: ResponseType | null;
  loading: boolean;
  error?: string;  // ← Nuevo
}

// En componente
{error && (
  <div className="border border-destructive bg-destructive/10">
    <strong>Error:</strong> {error}
    {onRetry && <button onClick={onRetry}>Reintentar</button>}
  </div>
)}
```

---

## 📝 Cambios Requeridos - Fase 2

### Paso 1: Tipos de Props Nuevos

Crear `/frontend/src/components/types/index.ts`:

```typescript
// Container Props (Smart Components)
export interface FacetsContainerProps {
  startDate: string;
  endDate: string;
}

export interface AlertsContainerProps {
  threshold?: number;
  startDate: string;
  endDate: string;
}

export interface CategoriesContainerProps {
  startDate: string;
  endDate: string;
  limit?: number;
}

// Presentación Props (Dumb Components)
export interface FacetsPresentationProps {
  data: FacetsResponse | null;
  loading: boolean;
  error?: string;
}

export interface AlertsPresentationProps {
  data: AlertsResponse | null;
  loading: boolean;
  error?: string;
}

export interface CategoriesPresentationProps {
  data: TopCategoriesResponse | null;
  loading: boolean;
  error?: string;
}
```

---

### Paso 2: Servicios HTTP Tipados

Crear `/frontend/src/services/api.ts`:

```typescript
import type { 
  FacetsResponse, 
  AlertsResponse, 
  TopCategoriesResponse,
  DateRangeFilter,
  AlertParams,
  TopCategoriesParams
} from '@/specs/api-types';

export async function getFacets(filter: DateRangeFilter): Promise<FacetsResponse> {
  const query = new URLSearchParams(filter).toString();
  const response = await fetch(`/api/spending/facets?${query}`);
  if (!response.ok) throw new Error('Failed to fetch facets');
  return response.json();
}

export async function getAlerts(params: AlertParams): Promise<AlertsResponse> {
  const query = new URLSearchParams(params).toString();
  const response = await fetch(`/api/anomalies/?${query}`);
  if (!response.ok) throw new Error('Failed to fetch alerts');
  return response.json();
}

export async function getTopCategories(params: TopCategoriesParams): Promise<TopCategoriesResponse> {
  const query = new URLSearchParams(params).toString();
  const response = await fetch(`/api/spending/top-categories?${query}`);
  if (!response.ok) throw new Error('Failed to fetch top categories');
  return response.json();
}
```

---

### Paso 3: Componentes Nuevos (NUEVO)

Crear:
- `/frontend/src/components/dashboard/facets-panel.tsx`
- `/frontend/src/components/dashboard/alerts-panel.tsx`
- `/frontend/src/components/dashboard/categories-comparison.tsx`

---

### Paso 4: Hooks Reutilizables

Crear `/frontend/src/hooks/useApi.ts`:

```typescript
import { useState, useEffect } from 'react';

export function useApi<T>(
  fetcher: () => Promise<T>,
  dependencies: unknown[] = []
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    fetcher()
      .then(setData)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, dependencies);

  return { data, loading, error };
}
```

---

## ✅ Checklist - Fase 2

- [ ] Crear tipos de props en `/frontend/src/components/types/index.ts`
- [ ] Crear servicios HTTP en `/frontend/src/services/api.ts`
- [ ] Crear hooks en `/frontend/src/hooks/useApi.ts`
- [ ] Crear componentes nuevos (facets, alerts, categories)
- [ ] Refactor App.tsx para usar nuevos componentes
- [ ] Tests unitarios para nuevos componentes
- [ ] Documentación de integración

---

## 🔗 Referencias

- [Frontend Specs README](./frontend/specs/README.md)
- [API Types](./frontend/specs/api-types.ts)
- [API Request Types](./frontend/specs/api-tipes.ts)
- [Existing Components](./frontend/src/components/dashboard/)

---

**Estado**: 🔄 Análisis completado - Listo para implementación

