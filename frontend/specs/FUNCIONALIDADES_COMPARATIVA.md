# Comparativa de las 3 Funcionalidades

Resumen visual de endpoints, tipos, restricciones y UI para las tres funcionalidades del Financial Dashboard.

---

## 📊 Tabla Comparativa

| Aspecto | Funcionalidad 1: Métricas | Funcionalidad 2: Resumen | Funcionalidad 3: Top Categorías |
|--------|---------------------------|--------------------------|----------------------------------|
| **Endpoint** | `GET /api/v1/metrics` | `GET /api/v1/metrics/summary` | `GET /api/v1/metrics/categories/top` |
| **Propósito** | Transacciones individuales | Agregación por período | Ranking de categorías |
| **Granularidad** | Nivel transacción | Día/Semana/Mes | Categoría |
| **Request Type** | `MetricsParams` | `SummaryParams` | `TopCategoriesParams` |
| **Response Type** | `FinancialMovement[]` | `MetricsSummaryItem[]` | `TopCategory[]` |
| **Parámetros clave** | category, operation_type | group_by, category | limit (1-20), operation_type |
| **Parámetro temporal** | start_date, end_date | start_date, end_date | start_date, end_date |
| **Valor por defecto** | (none) | group_by="month" | limit=5, operation_type="outcome" |

---

## 🔍 Detalles de Tipos

### Funcionalidad 1: Métricas Financieras

```typescript
// REQUEST
interface MetricsParams extends DateRangeFilter {
  category?: Category;
  operation_type?: OperationType;
}

// RESPONSE
interface FinancialMovement {
  create_date: string;        // "2026-01-15"
  amount: number;             // > 0 (validación backend)
  operation_type: OperationType; // "income" | "outcome"
  category: Category;         // 5 opciones
  business_type: BusinessType; // "B2B" | "B2C"
}
```

**Restricciones**:
- Monto: Siempre > 0
- Fecha: YYYY-MM-DD format
- Categories: "suppliers" | "sales" | "operational" | "administrative" | "others"
- Operation types: "income" | "outcome"
- Business types: "B2B" | "B2C"

**Casos límite**:
1. ✅ Sin params → Full dataset (puede ser miles de filas)
2. ❌ Fecha invertida (start > end) → 422 Error
3. ❌ Categoría inexistente → 422 Error (prevenido por TypeScript)
4. ✅ Un solo día → Puede retornar array vacío
5. ✅ Monto $0.01 → Válido (mínimo positivo)

---

### Funcionalidad 2: Resumen Agregado

```typescript
// REQUEST
interface SummaryParams extends DateRangeFilter {
  group_by?: GroupBy;         // Default: "month"
  category?: Category;
  operation_type?: OperationType;
  business_type?: BusinessType;
}

// RESPONSE
interface MetricsSummaryItem {
  period: string;    // "2026-01-15" (day) | "2026-W01" (week) | "2026-01" (month)
  income: number;    // Total ingresos
  outcome: number;   // Total egresos
  net: number;       // income - outcome
}
```

**Restricciones**:
- group_by: "day" | "week" | "month"
- Período format: Depende de group_by
  - Day: "YYYY-MM-DD"
  - Week: "YYYY-WNN" (ISO-8601)
  - Month: "YYYY-MM"
- Montos: Pueden ser 0 si no hay movimientos

**Casos límite**:
1. ✅ Day granularity (31 puntos en gráfico) → Puede ser denso
2. ✅ Week granularity x 2 años (104 puntos) → Resizable chart
3. ✅ Month granularity x 1 mes (1 punto) → Mejor mostrar tabla
4. ✅ Período con $0 → Punto cero en gráfico
5. ✅ Semana parcial (W01) → Puede ser incompleta
6. ⚠️ Período anterior = $0 → Riesgo división por cero en %

---

### Funcionalidad 3: Top Categorías

```typescript
// REQUEST
interface TopCategoriesParams extends DateRangeFilter {
  operation_type?: OperationType; // Default: "outcome"
  limit?: number;                // Default: 5, Range: 1-20
  business_type?: BusinessType;
}

// RESPONSE
interface TopCategory {
  category: Category;    // "suppliers", "sales", etc.
  total_spending: number; // Total monto
}

// Para comparativa (calculado en frontend):
interface CategoryComparison {
  category: Category;
  current_period: number;
  previous_period: number;
  difference: number;        // current - previous
  percentage_change: number; // ((current - previous) / previous) × 100
}
```

**Restricciones**:
- limit: Min=1, Max=20, Default=5
- operation_type: "income" | "outcome", Default="outcome"
- Respuesta: Siempre ≤ limit items (puede ser < si no hay suficientes datos)
- Categories con $0: No aparecen en respuesta (backend excluye)

**Casos límite**:
1. ✅ limit=20 → Max 20 items (pero backend solo tiene 5 categorías)
2. ✅ limit=1 → Top 1 (sin comparación, 1 fila)
3. ✅ operation_type=income vs outcome → Rankings completamente diferentes
4. ❌ Categoría con $0 → No aparece (backend la excluye)
5. ✅ Cambio 0% (current == previous) → Visualización neutra
6. ⚠️ previous_period=0 → División por cero en percentage_change

---

## 🎨 UI Components por Funcionalidad

### Funcionalidad 1: Métricas
```
┌─────────────────────────────────┐
│ 🔍 Filtros Activos              │  Badge: "Categoría: suppliers"
│                                 │  Button: "Limpiar"
├─────────────────────────────────┤
│ 📊 Tabla de Transacciones       │
├──────────┬────────┬──────┬──────┤
│ Fecha    │ Monto  │ Tipo │ Cat  │
├──────────┼────────┼──────┼──────┤
│ 15/01/26 │ $500.0 │ 📈   │ Sale │
│ 14/01/26 │ $125.5 │ 📉   │ Supp │
│ ...      │ ...    │ ...  │ ...  │
├─────────────────────────────────┤
│ 📈 Totales:                     │
│    Ingresos: $50,000.00         │
│    Egresos:  $15,000.00         │
│    Neto:     $35,000.00 ✅      │
└─────────────────────────────────┘
```

**Componentes**:
- Filter Bar (DateRange + Category + OperationType dropdowns)
- Pagination (si > 100 items)
- Summary Box (3 KPI cards)
- Transactions Table (sortable, filterable)
- Error boundary + Loading skeleton

---

### Funcionalidad 2: Resumen
```
┌─────────────────────────────────┐
│ Granularidad: ◯ Day ◯ Week ◉ Month │
├─────────────────────────────────┤
│           Ingresos              │
│          /‾‾‾‾\                  │
│         /      \___________      │
│        /               \         │
│       /___________________\      │ Egresos
│                           \__   │ (Neto)
│    Jan    Feb    Mar ... Dec    │
├─────────────────────────────────┤
│ 📊 Tabla (opcional)             │
├──────────┬──────────┬──────────┤
│ Período  │ Ingreso  │ Egreso   │
├──────────┼──────────┼──────────┤
│ 2026-01  │ $50K     │ $15K     │
│ 2026-02  │ $45K     │ $18K     │
└─────────────────────────────────┘
```

**Componentes**:
- Granularity Selector (tabs: Day/Week/Month)
- Chart Container (responsive, zoomable)
- Tooltip (periodo, ingresos, egresos, neto)
- Summary Table (sortable por período)
- Statistics (Total acum, promedio, mejor período)

---

### Funcionalidad 3: Top Categorías
```
┌─────────────────────────────────┐
│ Operación: Ingresos | ✓ Egresos │
│ Límite: [v Mostrar Top 5 ]      │
├─────────────────────────────────┤
│ 🥇 Suppliers        $12,500.00  │ ━━━━━━━━━━━━━━━━━ 50%
│ 🥈 Sales            $7,500.00   │ ━━━━━━━━━ 30%
│ 🥉 Operational      $3,750.00   │ ━━━━ 15%
│ 4️⃣  Administrative   $1,250.00   │ ━━ 5%
│ 5️⃣  Others            $0.00      │  0%
├─────────────────────────────────┤
│ 📊 Comparativa (Dic vs Ene):    │
├──────────┬────────┬────────┬────┤
│ Categ    │ Dic    │ Ene    │ Δ% │
├──────────┼────────┼────────┼────┤
│ Supplies │ $10K   │ $12K   │+20%│ 📈
│ Sales    │ $8K    │ $7.5K  │-6% │ 📉
│ Operac   │ $4K    │ $3.7K  │-7% │ 📉
└─────────────────────────────────┘
```

**Componentes**:
- Operation Type Tabs (Income/Outcome)
- Limit Selector (Dropdown: 5/10/15/20)
- Horizontal Bar Chart (monto proporcional)
- Ranking Table (con % del total)
- Comparison Table (período actual vs anterior)
- Badge de trending (📈 up, 📉 down, ➡️ flat)

---

## 🧪 Casos Límite: Matrix de Cobertura

| Caso Límite | Func 1 | Func 2 | Func 3 | Riesgo | Mitigación |
|-------------|--------|--------|--------|--------|------------|
| **Sin filtros** | ✅ Full set | ✅ Def period | ✅ Top 5 | Perf | Pagination / Virtualization |
| **Rango invertido** | ❌ 422 Error | ❌ 422 Error | ❌ 422 Error | TS | Validate before call |
| **Un solo item** | ✅ 1 row | ✅ 1 point | ✅ 1 category | Viz | Show table, not chart |
| **Monto $0** | ✅ Min $0.01 | ✅ 0 en período | ❌ Excluído | Logic | Handle empty state |
| **Período anterior vacío** | N/A | ✅ Período = 0 | ⚠️ Div/0 | Math | Fallback to absolute change |
| **División por cero** | N/A | ⚠️ % chg | ⚠️ % chg | Calc | Handle Infinity → "N/A" |
| **Rango 2 años (day)** | ✅ 730 rows | ✅ 730 points | N/A | Viz | Virtual scroll, resizable |
| **Enum inválido** | ❌ 422 | ❌ 422 | ❌ 422 | TS | TypeScript previene |

---

## ✅ Checklist de Implementación por Componente

### Componente: TransactionsTable (Func 1)
- [ ] Fetch: `getMetrics(params: MetricsParams)`
- [ ] Validar: `start_date <= end_date`
- [ ] Formato: Fecha DD/MM/YYYY, Monto $X,XXX.XX
- [ ] Ordenable: Fecha, Monto
- [ ] Filtrable: Categoría, Operation Type
- [ ] Paginated si > 100 rows
- [ ] Loading skeleton: 10 filas grises
- [ ] Empty state: "Sin transacciones"
- [ ] Error retry: "Reintentar" button

### Componente: TimeSeriesChart (Func 2)
- [ ] Fetch: `getSummary(params: SummaryParams)`
- [ ] 3 líneas: Income (verde), Outcome (rojo), Net (azul)
- [ ] Selector: Day/Week/Month tabs
- [ ] Tooltip: Período | Income | Outcome | Net
- [ ] Responsive: Redimensionable, scroll horizontal
- [ ] Loading skeleton: Grey line path
- [ ] Empty state: "Sin datos en período"
- [ ] Stats: Total acum, promedio, mejor período

### Componente: CategoriesRanking (Func 3)
- [ ] Fetch: `getTopCategories(params: TopCategoriesParams)`
- [ ] Validar: `limit` entre 1-20
- [ ] Bar chart: Barras horizontales, $XXX en punta
- [ ] Tabs: Income/Outcome
- [ ] Selector: Limit dropdown (5/10/15/20)
- [ ] Comparativa: 2 períodos lado a lado
- [ ] Trending badges: 📈 up, 📉 down, ➡️ flat
- [ ] Manejo: División por cero en %change
- [ ] Loading skeleton: 5 barras grises
- [ ] Empty state: "Sin datos"

---

## 🔗 Archivo en /docs

**OpenAPI path en Swagger**:
```
http://localhost:8000/docs
  ↓
Paths
  ↓
  ├─ /api/v1/metrics [GET] → Funcionalidad 1
  ├─ /api/v1/metrics/summary [GET] → Funcionalidad 2
  ├─ /api/v1/metrics/categories/top [GET] → Funcionalidad 3
  └─ /api/v1/metrics/facets [GET] → Metadatos
```

**Esquemas en /docs**:
- `FinancialMovement` → Respuesta de Func 1
- `MetricsSummaryItem` → Respuesta de Func 2
- `TopCategory` → Respuesta de Func 3
- `MetricsFacets` → Opciones de filtro

