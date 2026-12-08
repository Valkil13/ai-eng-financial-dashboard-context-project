# Frontend Specs - Funcionalidades Cubiertas

Especificaciones completas para las **3 funcionalidades core** del Financial Dashboard, con endpoints, tipos TypeScript, restricciones y casos límite.

**Acceso a documentación backend**: http://localhost:8000/docs (OpenAPI/Swagger)

---

## 📊 Funcionalidad 1: Métricas Financieras (Transactions)

### Endpoint Backend
- **Ruta OpenAPI**: `GET /api/v1/metrics`
- **Ubicación en /docs**: `Paths → /api/v1/metrics → GET`
- **Descripción**: Obtiene movimientos financieros individuales (transacciones) con filtros opcionales

### Tipos TypeScript

**Request Interface** (`api-tipes.ts`)
```typescript
interface MetricsParams extends DateRangeFilter {
  category?: Category;           // Enum: suppliers, sales, operational, administrative, others
  operation_type?: OperationType; // Enum: income, outcome
}
```

**Response Interface** (`api-types.ts`)
```typescript
interface MetricsResponse extends Array<FinancialMovement> {}

interface FinancialMovement {
  create_date: string;        // ISO date YYYY-MM-DD
  amount: number;             // Must be > 0
  operation_type: OperationType; // "income" | "outcome"
  category: Category;         // "suppliers" | "sales" | "operational" | "administrative" | "others"
  business_type: BusinessType; // "B2B" | "B2C"
}

type OperationType = 'income' | 'outcome';
type Category = 'suppliers' | 'sales' | 'operational' | 'administrative' | 'others';
type BusinessType = 'B2B' | 'B2C';
```

### Valores Válidos y Restricciones

| Parámetro | Tipo | Válido | Restricción |
|-----------|------|--------|-------------|
| `start_date` | string | "2025-12-01" | YYYY-MM-DD, opcional, ≤ end_date |
| `end_date` | string | "2026-01-31" | YYYY-MM-DD, opcional, ≥ start_date |
| `category` | enum | "suppliers", "sales", etc. | Uno de 5 valores, opcional |
| `operation_type` | enum | "income", "outcome" | Uno de 2 valores, opcional |
| `amount` | number | 1.50, 6001.75 | **Siempre > 0** (validación backend) |

### Casos Límite

#### Caso 1: Sin parámetros (Full Dataset)
```
GET /api/v1/metrics
```
✅ **Esperado**: Retorna TODAS las transacciones del dataset (históricamente miles)
- **Riesgo**: Performance - Frontend debe paginar o limitar en caché
- **UI mostrar**: Tabla con scroll, paginación o virtualized list si > 100 items

#### Caso 2: Rango de fecha invertido
```
GET /api/v1/metrics?start_date=2026-01-31&end_date=2025-12-01
```
❌ **Esperado**: 422 Validation Error o respuesta vacía
- **Riesgo**: Frontend debe validar antes de llamar
- **UI mostrar**: Toast de error "Fecha inicial no puede ser después de la final"

#### Caso 3: Categoría inexistente
```
GET /api/v1/metrics?category=unknown
```
❌ **Esperado**: 422 Validation Error
- **Riesgo**: Usar enum en TypeScript previene esto
- **UI mostrar**: N/A (TS previene en compile-time)

#### Caso 4: Un solo día
```
GET /api/v1/metrics?start_date=2026-01-15&end_date=2026-01-15
```
✅ **Esperado**: Transacciones solo del 2026-01-15
- **Riesgo**: Puede retornar array vacío si no hay datos ese día
- **UI mostrar**: Mensaje "Sin transacciones el 15/01/2026"

#### Caso 5: Monto $0.01 (mínimo positivo)
```
{
  "create_date": "2026-01-15",
  "amount": 0.01,
  "operation_type": "outcome",
  "category": "supplies",
  "business_type": "B2B"
}
```
✅ **Esperado**: Válido (amount > 0, no ≥)
- **Riesgo**: Precision de números flotantes
- **UI mostrar**: Mostrar con símbolo de moneda: "$0.01"

### Qué debe mostrar la UI

1. **Tabla de Transacciones**
   - Columnas: Fecha | Monto | Tipo Operación | Categoría | Tipo Negocio
   - Formato: Fecha "DD/MM/YYYY" | Monto "$1,234.56" | Colores: income=verde, outcome=rojo
   - Ordenable por: Fecha, Monto
   - Filtrable por: Categoría, Tipo Operación

2. **Resumen de Totales**
   - Total Ingresos: `$XX,XXX.XX`
   - Total Egresos: `$XX,XXX.XX`
   - Neto: `$XX,XXX.XX` (colorizado: verde si positivo, rojo si negativo)

3. **Filtros Activos**
   - Mostrar badges con filtros aplicados
   - Botón "Limpiar filtros"

4. **Estados de Carga**
   - Loading skeleton con 10 filas grises
   - Empty state si 0 resultados
   - Error boundary con retry button

---

## 🎯 Funcionalidad 2: Resumen Agregado (Time Series)

### Endpoint Backend
- **Ruta OpenAPI**: `GET /api/v1/metrics/summary`
- **Ubicación en /docs**: `Paths → /api/v1/metrics/summary → GET`
- **Descripción**: Agrega transacciones por período (día/semana/mes)

### Tipos TypeScript

**Request Interface** (`api-tipes.ts`)
```typescript
interface SummaryParams extends DateRangeFilter {
  group_by?: GroupBy;         // Default: "month"
  category?: Category;        // Optional filter
  operation_type?: OperationType; // Optional filter
  business_type?: BusinessType;  // Optional filter
}

type GroupBy = 'day' | 'week' | 'month';
```

**Response Interface** (`api-types.ts`)
```typescript
interface SummaryResponse extends Array<MetricsSummaryItem> {}

interface MetricsSummaryItem {
  period: string;    // Format: "YYYY-MM-DD" (day), "YYYY-WNN" (week), "YYYY-MM" (month)
  income: number;    // Total ingresos del período
  outcome: number;   // Total egresos del período
  net: number;       // Neto = income - outcome
}
```

### Valores Válidos y Restricciones

| Parámetro | Tipo | Válido | Restricción |
|-----------|------|--------|-------------|
| `group_by` | enum | "day", "week", "month" | Default: "month", Optional |
| `start_date` | string | "2025-12-01" | YYYY-MM-DD, opcional |
| `end_date` | string | "2026-01-31" | YYYY-MM-DD, opcional |
| `category` | enum | "suppliers", etc. | Uno de 5, opcional |
| `operation_type` | enum | "income", "outcome" | Uno de 2, opcional |
| `business_type` | enum | "B2B", "B2C" | Uno de 2, opcional |
| Período mínimo | temporal | 1 day | Si group_by=day, 1+ movimientos |
| Período máximo | temporal | 50+ years | Teóricamente sin límite |

### Casos Límite

#### Caso 1: Group by Day (Máximo nivel de detalle)
```
GET /api/v1/metrics/summary?group_by=day&start_date=2026-01-01&end_date=2026-01-31
```
✅ **Esperado**: 31 períodos (uno por cada día de enero)
- **Riesgo**: Genera 31+ puntos en gráfico, puede ser denso
- **UI mostrar**: Gráfico de línea con puntos pequeños, opción zoom

#### Caso 2: Group by Week (Rango largo - 2 años)
```
GET /api/v1/metrics/summary?group_by=week&start_date=2024-01-01&end_date=2026-01-31
```
✅ **Esperado**: ~104 semanas (2 años × 52 semanas/año)
- **Riesgo**: Muchos puntos en gráfico
- **UI mostrar**: Resizable chart container, scroll horizontal

#### Caso 3: Group by Month con un solo mes
```
GET /api/v1/metrics/summary?group_by=month&start_date=2026-01-01&end_date=2026-01-31
```
✅ **Esperado**: 1 período (2026-01)
- **Riesgo**: Un solo punto en gráfico (sin tendencia visual)
- **UI mostrar**: Tabla en lugar de gráfico, mostrar contexto

#### Caso 4: Período con $0 en movimientos
```
{
  "period": "2026-01-15",
  "income": 0,
  "outcome": 0,
  "net": 0
}
```
✅ **Esperado**: Válido (sin filtros ese día no hubo movimientos)
- **Riesgo**: Punto cero en gráfico, puede causar distorsión de escala
- **UI mostrar**: Punto en 0, tooltip "Sin movimientos"

#### Caso 5: Semana parcial (Formato "YYYY-WNN")
```
{
  "period": "2026-W01",
  "income": 15000,
  "outcome": 5000,
  "net": 10000
}
```
✅ **Esperado**: Válido (agregación de semana ISO-8601)
- **Riesgo**: Semana puede no estar completa (si range incluye start/end de semana)
- **UI mostrar**: Tooltip "Semana 1 de 2026" con rango de fechas (ej: "30 Dic - 5 Ene")

### Qué debe mostrar la UI

1. **Gráfico de Línea (Time Series)**
   - Eje X: Períodos (día/semana/mes)
   - Eje Y: Monto ($)
   - 3 líneas: Income (verde), Outcome (rojo), Net (azul/gris)
   - Tooltip al hover: Fecha | Income | Outcome | Net

2. **Tabla Suplementaria**
   - Columnas: Período | Ingresos | Egresos | Neto
   - Ordenable por cualquier columna
   - Exportable a CSV

3. **Selector de Granularidad**
   - Radio buttons: Day | Week | Month
   - Cambio dinámico del gráfico en tiempo real (lazy load)

4. **Estadísticas Resumen**
   - Total Acumulado: `$XXX,XXX.XX`
   - Promedio por Período: `$XX,XXX.XX`
   - Período con Mayor Net: `2026-01 ($50,000.00)`

---

## 💎 Funcionalidad 3: Top Categorías (Comparativa)

### Endpoint Backend
- **Ruta OpenAPI**: `GET /api/v1/metrics/categories/top`
- **Ubicación en /docs**: `Paths → /api/v1/metrics/categories/top → GET`
- **Descripción**: Ranking de categorías por monto gastado

### Tipos TypeScript

**Request Interface** (`api-tipes.ts`)
```typescript
interface TopCategoriesParams extends DateRangeFilter {
  operation_type?: OperationType; // Default: "outcome"
  limit?: number;                // Default: 5, Range: 1-20
  business_type?: BusinessType;  // Optional filter
}
```

**Response Interface** (`api-types.ts`)
```typescript
interface TopCategoriesResponse {
  top_categories: TopCategory[];
}

interface TopCategory {
  category: Category;    // "suppliers", "sales", etc.
  total_spending: number; // Total monto de la categoría
}

// Para tabla comparativa con período anterior:
interface CategoryComparison {
  category: Category;
  current_period: number;
  previous_period: number;
  difference: number;        // current - previous
  percentage_change: number; // ((current - previous) / previous) × 100
}
```

### Valores Válidos y Restricciones

| Parámetro | Tipo | Válido | Restricción |
|-----------|------|--------|-------------|
| `operation_type` | enum | "income", "outcome" | Default: "outcome", Optional |
| `limit` | integer | 1, 5, 10, 20 | Min: 1, Max: 20, Default: 5 |
| `start_date` | string | "2026-01-01" | YYYY-MM-DD, opcional |
| `end_date` | string | "2026-01-31" | YYYY-MM-DD, opcional |
| `business_type` | enum | "B2B", "B2C" | Uno de 2, opcional |
| Response length | array | 1-5 items | Max limit es 20, pero puede retornar < limit si no hay datos |

### Casos Límite

#### Caso 1: Limit máximo (20 categorías)
```
GET /api/v1/metrics/categories/top?limit=20&operation_type=outcome
```
✅ **Esperado**: Array con hasta 20 items
- **Riesgo**: Solo 5 categorías en backend, retorna 5 máximo
- **UI mostrar**: Tabla con scroll horizontal si > 10 items

#### Caso 2: Limit=1 (Top 1 categoría)
```
GET /api/v1/metrics/categories/top?limit=1&operation_type=outcome
```
✅ **Esperado**: Array con 1 item (la categoría con mayor gasto)
- **Riesgo**: No hay comparación, solo 1 fila
- **UI mostrar**: Card destacado con emoji/badge "🥇 TOP"

#### Caso 3: Operation type Income vs Outcome
```
GET /api/v1/metrics/categories/top?operation_type=income&limit=5
GET /api/v1/metrics/categories/top?operation_type=outcome&limit=5
```
✅ **Esperado**: Rankings completamente diferentes
- **Riesgo**: Usuario puede confundir si no ve el label
- **UI mostrar**: Badge "Ingresos" o "Egresos" prominente

#### Caso 4: Categoría con $0 de movimientos
```
{
  "category": "administrative",
  "total_spending": 0
}
```
❌ **Esperado**: No aparece en respuesta (top N por monto)
- **Riesgo**: Backend excluye automáticamente
- **UI mostrar**: N/A (backend filtra)

#### Caso 5: Comparativa período anterior con cambio 0%
```
{
  "category": "suppliers",
  "current_period": 5000,
  "previous_period": 5000,
  "difference": 0,
  "percentage_change": 0
}
```
✅ **Esperado**: Válido (sin cambio es normal)
- **Riesgo**: Visualización de barra/indicador debe ser neutra
- **UI mostrar**: Icono ➡️ o badge "Sin cambio" en gris

#### Caso 6: Comparativa con período anterior = $0 (División por cero)
```
{
  "category": "sales",
  "current_period": 1000,
  "previous_period": 0,
  "percentage_change": ∞ ??
}
```
⚠️ **Riesgo**: Puede retornar Infinity o error
- **UI mostrar**: "No hay datos previos" o mostrar solo el cambio absoluto

### Qué debe mostrar la UI

1. **Tabla Ranking**
   - Columnas: # (Rank) | Categoría | Monto | % del Total | Cambio vs Periodo Anterior
   - Colores: Fila alternada (gris/blanco), monto en negrita
   - Iconos: Trending up (📈) si cambio > 0, trending down (📉) si < 0

2. **Gráfico de Barras**
   - Barras horizontales ordenadas por monto (descending)
   - Color por categoría (paleta consistente)
   - Valor en punta de barra: "$X,XXX"
   - Altura proporcional al monto

3. **Selector de Operación**
   - Tabs o radio buttons: Income | Outcome
   - Cambio dinámico de ranking

4. **Selector de Límite**
   - Dropdown o slider: "Top 5" | "Top 10" | "Top 15" | "Top 20"
   - Default: "Top 5"

5. **Comparativa Temporal**
   - Dos períodos lado a lado (ej: "Diciembre vs Enero")
   - Permite seleccionar date range para período actual
   - Calcula período anterior automáticamente (misma duración)

---

## 🔗 Integración: Facets / Metadatos

### Endpoint Backend
- **Ruta OpenAPI**: `GET /api/v1/metrics/facets`
- **Ubicación en /docs**: `Paths → /api/v1/metrics/facets → GET`
- **Descripción**: Metadatos sobre los datos (opciones de filtro, rango de fechas)

### Tipos TypeScript

**Response Interface** (`api-types.ts`)
```typescript
interface MetricsFacets {
  date_range: DateRange;
  categories: Category[];
  operation_types: OperationType[];
  business_types: BusinessType[];
  total_records: number;
}

interface DateRange {
  min_date: string; // YYYY-MM-DD
  max_date: string; // YYYY-MM-DD
}
```

### Uso Recomendado

1. **Inicialización**: Llamar a `/api/v1/metrics/facets` al montar el dashboard
2. **Validación**: Usar `date_range.min_date` y `max_date` para validar inputs de fecha
3. **Filtros**: Poplar dropdowns de categoría y tipo operación

---

## 📋 Checklist de Implementación

Antes de integrar una funcionalidad:

### Funcionalidad 1: Métricas Financieras
- [ ] Import `MetricsParams`, `MetricsResponse`, `FinancialMovement` types
- [ ] Crear servicio `getMetrics(params: MetricsParams)` con manejo de error
- [ ] Validar `DateRangeFilter` (start ≤ end)
- [ ] Renderizar tabla con formatos: fecha DD/MM/YYYY, monto $X,XXX.XX
- [ ] Implementar paginación si > 100 items
- [ ] Testing: Caso vacío, caso con un día, caso con rango invertido

### Funcionalidad 2: Resumen
- [ ] Import `SummaryParams`, `SummaryResponse`, `MetricsSummaryItem` types
- [ ] Crear servicio `getSummary(params: SummaryParams)` con retry logic
- [ ] Validar `group_by` enum (day|week|month)
- [ ] Renderizar gráfico 3-línea (income, outcome, net)
- [ ] Tooltip con período formateado (ej: "15 Enero 2026")
- [ ] Testing: Caso 1 período, caso 2 años, caso semana partial

### Funcionalidad 3: Top Categorías
- [ ] Import `TopCategoriesParams`, `TopCategoriesResponse`, `TopCategory` types
- [ ] Crear servicio `getTopCategories(params: TopCategoriesParams)`
- [ ] Validar `limit` (1-20)
- [ ] Renderizar tabla ranking + gráfico barras
- [ ] Implementar comparativa período anterior
- [ ] Testing: Caso limit=1, limit=20, cambio 0%, división por cero

### Global
- [ ] Usar `MetricsFacets` para validar/poplar filtros
- [ ] Lazy load endpoints (no auto-load al montar)
- [ ] Error boundaries en cada sección
- [ ] Loading skeletons mientras fetch
- [ ] Empty states si 0 resultados
- [ ] Log de requests en console (dev mode)

---

## 🧪 Ejemplos de Requests (curl)

### Función 1: Transacciones del 15/01/2026
```bash
curl "http://localhost:8000/api/v1/metrics?start_date=2026-01-15&end_date=2026-01-15"
```

### Función 2: Resumen mensual últimos 2 años
```bash
curl "http://localhost:8000/api/v1/metrics/summary?group_by=month&start_date=2024-01-01&end_date=2026-01-31"
```

### Función 3: Top 10 categorías de gasto (outcome)
```bash
curl "http://localhost:8000/api/v1/metrics/categories/top?operation_type=outcome&limit=10"
```

### Facets: Metadatos
```bash
curl "http://localhost:8000/api/v1/metrics/facets"
```

---

## 📚 Referencias

| Necesitas | Mira |
|-----------|------|
| Definiciones de tipos | [`api-types.ts`](./api-types.ts) (531 líneas) |
| Parámetros de request | [`api-tipes.ts`](./api-tipes.ts) (785 líneas) |
| Mapeo completo | [`ENDPOINT_INTEGRATION.md`](./ENDPOINT_INTEGRATION.md) |
| Ejemplos de uso | [`api-types-usage.md`](./api-types-usage.md) |
| Especificación OpenAPI | http://localhost:8000/docs |

---

**Fecha Actualización**: 2026-12-08  
**Estado**: ✅ Listo para implementación  
**Verificado contra**: OpenAPI v3.1.0 en /api/v1/

