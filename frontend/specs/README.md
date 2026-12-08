# Frontend API Types Specifications

Definiciones de tipos TypeScript para la integración frontend-backend del Financial Dashboard.

Este directorio contiene las **interfaces de tipos** utilizadas para comunicación con la API del backend, basadas en la **especificación OpenAPI** documentada en `/docs`.

---

## 📋 Contenido

### TypeScript Interfaces

| Archivo | Descripción | Líneas |
|---------|-------------|--------|
| [`api-types.ts`](./api-types.ts) | **Response interfaces** - tipos para respuestas del backend | 531 |
| [`api-tipes.ts`](./api-tipes.ts) | **Request interfaces** - tipos para parámetros de solicitud | 785 |

### Documentación

| Archivo | Propósito |
|---------|-----------|
| [`INDEX.md`](./INDEX.md) | Índice maestro de todas las interfaces disponibles |
| [`ENDPOINT_INTEGRATION.md`](./ENDPOINT_INTEGRATION.md) | Mapeo de endpoints con sus tipos de solicitud/respuesta |
| [`FILTER-PARAMS-INDEX.md`](./FILTER-PARAMS-INDEX.md) | Índice detallado de parámetros de filtrado |
| [`api-types-usage.md`](./api-types-usage.md) | Ejemplos de uso para response interfaces |
| [`api-tipes-usage.md`](./api-tipes-usage.md) | Ejemplos de uso para request interfaces |

---

## 🎯 Funcionalidades Cubiertas

### 1️⃣ Facets / Categorización

**Endpoint**: `GET /api/spending/facets`

Obtiene las categorías de gasto disponibles y su distribución.

```typescript
// Request
interface DateRangeFilter {
  start_date: string;  // "YYYY-MM-DD"
  end_date: string;    // "YYYY-MM-DD"
}

// Response
interface FacetsResponse {
  facets: FacetCategory[];
}

interface FacetCategory {
  category: string;
  count: number;
  percentage: number;
}
```

**Uso**:
```typescript
const response = await fetch(`/api/spending/facets?start_date=2024-01-01&end_date=2024-12-31`);
const data: FacetsResponse = await response.json();
```

---

### 2️⃣ Anomaly Detection (Alertas)

**Endpoint**: `GET /api/anomalies/`

Detecta gastos anómalos basados en un umbral relativo.

```typescript
// Request
interface AlertParams {
  threshold?: number;  // 0.0 - 1.0, default: 0.3
}

// Response
interface AlertsResponse {
  alerts: AlertEntry[];
  summary: AlertSummary;
}

interface AlertEntry {
  period: string;
  baseline_average: number;
  outcome: number;
  deviation: number;
  threshold: number;
  deviation_percentage: number;
}
```

**Parámetros de threshold**:
- `0.0` = alerta para todos los periodos (muy verbose)
- `0.3` = alerta para gastos 30%+ arriba del baseline (recomendado)
- `1.0` = alerta para gastos 100%+ arriba del baseline (muy conservador)

**Uso**:
```typescript
const params: AlertParams = { threshold: 0.3 };
const response = await fetch(`/api/anomalies/?threshold=${params.threshold}`);
const data: AlertsResponse = await response.json();
```

---

### 3️⃣ Top Categories (Tabla Comparativa)

**Endpoint**: `GET /api/spending/top-categories`

Obtiene las categorías con mayor gasto, comparando periodos.

```typescript
// Request
interface TopCategoriesParams {
  limit?: number;      // default: 10, max recomendado: 20
  start_date: string;  // "YYYY-MM-DD"
  end_date: string;    // "YYYY-MM-DD"
}

// Response
interface TopCategoriesResponse {
  top_categories: TopCategory[];
}

interface TopCategory {
  category: string;
  total_spending: number;
}

// Para tabla comparativa
interface CategoryEntry {
  category: string;
  previous_period: number;
  current_period: number;
  difference: number;
  percentage_change: number;
}
```

**Uso**:
```typescript
const params: TopCategoriesParams = {
  start_date: "2024-01-01",
  end_date: "2024-12-31",
  limit: 10
};
const queryString = new URLSearchParams(params).toString();
const response = await fetch(`/api/spending/top-categories?${queryString}`);
const data: TopCategoriesResponse = await response.json();
```

---

## ✨ Características de los Tipos

### ✅ Type Safety
- Todas las interfaces están **explícitamente tipadas**
- **Sin `any` ni `object`** - tipos concretos
- Validadores helper para validación en tiempo de compilación

### ✅ Documentación
- **JSDoc completo** en cada interfaz y propiedad
- Ejemplos de uso en cada interfaz
- Rangos de validación documentados
- Valores por defecto explicados

### ✅ Convenciones Backend
- Nomenclatura **`snake_case`** siguiendo estándares del backend
- Formatos de fecha en **`YYYY-MM-DD`**
- Parámetros opcionales marcados con **`?`**

### ✅ Validación
Cada interfaz de solicitud incluye una interfaz de validación companion:

```typescript
// Request interface
interface AlertParams {
  threshold?: number;
}

// Validation helper
interface AlertParamsValidation {
  valid: boolean;
  errors: Record<string, string>;
  warnings: Record<string, string>;
}
```

---

## 🚀 Cómo Usar

### 1. Importar tipos en tu componente

```typescript
import type {
  FacetsResponse,
  AlertsResponse,
  TopCategoriesResponse,
  DateRangeFilter,
  AlertParams,
  TopCategoriesParams
} from '@/specs/api-types';
import type {
  DateRangeFilter,
  AlertParams,
  TopCategoriesParams
} from '@/specs/api-tipes';
```

### 2. Crear un servicio HTTP con tipos

```typescript
// services/api.ts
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

### 3. Usar en componentes React

```typescript
// components/Dashboard.tsx
import { useEffect, useState } from 'react';
import { getFacets, getAlerts, getTopCategories } from '@/services/api';
import type { FacetsResponse, AlertsResponse, TopCategoriesResponse } from '@/specs/api-types';

export function Dashboard() {
  const [facets, setFacets] = useState<FacetsResponse | null>(null);
  const [alerts, setAlerts] = useState<AlertsResponse | null>(null);
  const [topCategories, setTopCategories] = useState<TopCategoriesResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [facetsData, alertsData, categoriesData] = await Promise.all([
          getFacets({ start_date: '2024-01-01', end_date: '2024-12-31' }),
          getAlerts({ threshold: 0.3 }),
          getTopCategories({ start_date: '2024-01-01', end_date: '2024-12-31', limit: 10 })
        ]);
        
        setFacets(facetsData);
        setAlerts(alertsData);
        setTopCategories(categoriesData);
      } catch (error) {
        console.error('Failed to load dashboard data', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) return <div>Cargando...</div>;

  return (
    <div>
      {facets && <FacetsList facets={facets.facets} />}
      {alerts && <AlertsPanel alerts={alerts.alerts} />}
      {topCategories && <CategoriesTable categories={topCategories.top_categories} />}
    </div>
  );
}
```

---

## 🔍 Verificación Contra OpenAPI

Todos los tipos han sido verificados contra la especificación OpenAPI disponible en `/docs`:

✅ **FacetsResponse** - Verificado contra `GET /api/spending/facets`  
✅ **AlertsResponse** - Verificado contra `GET /api/anomalies/`  
✅ **TopCategoriesResponse** - Verificado contra `GET /api/spending/top-categories`  
✅ **DateRangeFilter** - Parámetros verificados  
✅ **AlertParams** - threshold (0.0-1.0) verificado  
✅ **TopCategoriesParams** - limit y fechas verificados  

---

## 📚 Referencias Rápidas

| Necesitas | Mira |
|-----------|------|
| Ver todas las interfaces | [`INDEX.md`](./INDEX.md) |
| Integrar endpoints en componentes | [`ENDPOINT_INTEGRATION.md`](./ENDPOINT_INTEGRATION.md) |
| Ejemplos de respuestas | [`api-types-usage.md`](./api-types-usage.md) |
| Ejemplos de parámetros | [`api-tipes-usage.md`](./api-tipes-usage.md) |
| Parámetros de filtrado disponibles | [`FILTER-PARAMS-INDEX.md`](./FILTER-PARAMS-INDEX.md) |

---

## ✅ Checklist para Integración

Antes de usar estos tipos en tus componentes:

- [ ] Importar las interfaces necesarias desde `api-types.ts` y `api-tipes.ts`
- [ ] Crear servicios HTTP tipados (ver ejemplos arriba)
- [ ] Verificar que los formatos de fecha son `YYYY-MM-DD`
- [ ] Validar rangos de parámetros (ej: `threshold` entre 0.0-1.0)
- [ ] Manejar errores de API con try/catch
- [ ] Usar `Promise.all()` para peticiones paralelas cuando sea posible
- [ ] Tipificar el estado de React con las interfaces de respuesta

---

## 🏗️ Estructura del Proyecto

```
frontend/specs/
├── api-types.ts                 # 📄 Response interfaces (531 líneas)
├── api-tipes.ts                 # 📄 Request interfaces (785 líneas)
├── README.md                     # 📖 Este archivo
├── INDEX.md                      # 📑 Índice completo de interfaces
├── ENDPOINT_INTEGRATION.md       # 🔗 Mapeo endpoints ↔ tipos
├── FILTER-PARAMS-INDEX.md        # 🔍 Índice de parámetros
├── api-types-usage.md            # 💡 Ejemplos de respuestas
└── api-tipes-usage.md            # 💡 Ejemplos de solicitudes
```

---

## 🔗 Enlaces Útiles

- **Documentación OpenAPI**: http://localhost:3000/docs (backend en ejecución)
- **Especificación Frontend**: [../README.md](../README.md)
- **Tipos Financieros**: [../src/lib/financial-types.ts](../src/lib/financial-types.ts)
- **Utilitarios**: [../src/lib/financial-utils.ts](../src/lib/financial-utils.ts)

---

## 📝 Notas Importantes

1. **Fecha de Verificación**: 2024-12-08
2. **Especificación**: OpenAPI
3. **Versión Backend**: Según `/docs` endpoint
4. **TypeScript**: Estricto (sin `any`)
5. **Convención**: snake_case para propiedades (backend)

---

**Estado**: ✅ Listo para usar en desarrollo

Última actualización: 2024-12-08
