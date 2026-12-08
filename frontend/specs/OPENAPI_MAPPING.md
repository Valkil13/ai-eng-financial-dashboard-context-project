# OpenAPI Mapping: Tipos según /docs

Mapeo exacto de los tipos de datos definidos en la especificación OpenAPI (http://localhost:8000/docs).

---

## 🔗 Funcionalidad 1: GET /api/v1/metrics

**Ubicación en Swagger**: `Paths → /api/v1/metrics → GET`

### Request Parameters (Query String)

| Parámetro | Tipo | Formato | Requerido | Default | Validación OpenAPI |
|-----------|------|---------|-----------|---------|-------------------|
| `start_date` | string | date | ❌ No | (todos) | YYYY-MM-DD |
| `end_date` | string | date | ❌ No | (todos) | YYYY-MM-DD |
| `category` | string | enum | ❌ No | - | suppliers \| sales \| operational \| administrative \| others |
| `operation_type` | string | enum | ❌ No | - | income \| outcome |
| `business_type` | string | enum | ❌ No | - | B2B \| B2C |

### Response Schema

**HTTP 200** (`application/json`)
```json
[
  {
    "create_date": "2026-01-15",
    "amount": 6001.75,
    "operation_type": "income",
    "category": "sales",
    "business_type": "B2B"
  }
]
```

**Type Definition**:
```typescript
type MetricsResponse = FinancialMovement[];

interface FinancialMovement {
  create_date: string;        // format: date (YYYY-MM-DD)
  amount: number;             // exclusiveMinimum: 0.0 (amount > 0)
  operation_type: string;     // enum: "income" | "outcome"
  category: string;           // enum: "suppliers" | "sales" | "operational" | "administrative" | "others"
  business_type: string;      // enum: "B2B" | "B2C"
}
```

**HTTP 422** (Validation Error)
```json
{
  "detail": [
    {
      "type": "string_enum",
      "loc": ["query", "category"],
      "msg": "Input should be 'suppliers', 'sales', 'operational', 'administrative' or 'others'",
      "input": "unknown"
    }
  ]
}
```

---

## 🔗 Funcionalidad 2: GET /api/v1/metrics/summary

**Ubicación en Swagger**: `Paths → /api/v1/metrics/summary → GET`

### Request Parameters (Query String)

| Parámetro | Tipo | Formato | Requerido | Default | Validación |
|-----------|------|---------|-----------|---------|-----------|
| `group_by` | string | enum | ❌ No | "month" | day \| week \| month |
| `start_date` | string | date | ❌ No | (todos) | YYYY-MM-DD |
| `end_date` | string | date | ❌ No | (todos) | YYYY-MM-DD |
| `category` | string | enum | ❌ No | - | suppliers \| sales \| operational \| administrative \| others |
| `operation_type` | string | enum | ❌ No | - | income \| outcome |
| `business_type` | string | enum | ❌ No | - | B2B \| B2C |

### Response Schema

**HTTP 200** (`application/json`)
```json
[
  {
    "period": "2026-01",
    "income": 161924.67,
    "outcome": 24863.08,
    "net": 137061.59
  },
  {
    "period": "2025-12",
    "income": 150000.00,
    "outcome": 50000.00,
    "net": 100000.00
  }
]
```

**Type Definition**:
```typescript
type SummaryResponse = MetricsSummaryItem[];

interface MetricsSummaryItem {
  period: string;    // Format depends on group_by:
                     // - "YYYY-MM-DD" if group_by="day"
                     // - "YYYY-WNN" if group_by="week" (ISO-8601, e.g. "2026-W01")
                     // - "YYYY-MM" if group_by="month"
  income: number;    // Total income for period
  outcome: number;   // Total outcome for period
  net: number;       // Net = income - outcome
}
```

**Period Format Examples**:
- Day: "2026-01-15" (31 períodos en enero)
- Week: "2026-W01", "2026-W02", ... "2026-W52" (52 semanas ISO-8601)
- Month: "2026-01", "2026-02", ... "2026-12" (12 meses en año)

---

## 🔗 Funcionalidad 3: GET /api/v1/metrics/categories/top

**Ubicación en Swagger**: `Paths → /api/v1/metrics/categories/top → GET`

### Request Parameters (Query String)

| Parámetro | Tipo | Formato | Requerido | Default | Validación |
|-----------|------|---------|-----------|---------|-----------|
| `operation_type` | string | enum | ❌ No | "outcome" | income \| outcome |
| `limit` | integer | - | ❌ No | 5 | minimum: 1, maximum: 20 |
| `start_date` | string | date | ❌ No | (todos) | YYYY-MM-DD |
| `end_date` | string | date | ❌ No | (todos) | YYYY-MM-DD |
| `business_type` | string | enum | ❌ No | - | B2B \| B2C |

### Response Schema

**HTTP 200** (`application/json`)
```json
{
  "top_categories": [
    {
      "category": "suppliers",
      "total_spending": 12500.00
    },
    {
      "category": "sales",
      "total_spending": 7500.00
    },
    {
      "category": "operational",
      "total_spending": 3750.00
    }
  ]
}
```

**Type Definition**:
```typescript
interface TopCategoriesResponse {
  top_categories: TopCategory[];
}

interface TopCategory {
  category: string;      // enum: "suppliers" | "sales" | "operational" | "administrative" | "others"
  total_spending: number; // Total monto for category (> 0 since backend excludes 0 amounts)
}
```

**Expected Behavior**:
- Response length: 1 to `limit` (depends on available data)
- Order: Descending by `total_spending`
- Filtering: Only categories with total_spending > 0
- Operation type: Changes ranking completely
  - `operation_type=income` → Ranking by ingresos
  - `operation_type=outcome` → Ranking by egresos (default)

---

## 🔗 Metadatos: GET /api/v1/metrics/facets

**Ubicación en Swagger**: `Paths → /api/v1/metrics/facets → GET`

### Request Parameters
Ninguno (GET sin parámetros)

### Response Schema

**HTTP 200** (`application/json`)
```json
{
  "date_range": {
    "min_date": "2025-12-01",
    "max_date": "2026-01-31"
  },
  "categories": [
    "suppliers",
    "sales",
    "operational",
    "administrative",
    "others"
  ],
  "operation_types": [
    "income",
    "outcome"
  ],
  "business_types": [
    "B2B",
    "B2C"
  ],
  "total_records": 150
}
```

**Type Definition**:
```typescript
interface MetricsFacets {
  date_range: DateRange;
  categories: Category[];
  operation_types: OperationType[];
  business_types: BusinessType[];
  total_records: number;  // Total transactions in dataset
}

interface DateRange {
  min_date: string;  // YYYY-MM-DD (earliest transaction)
  max_date: string;  // YYYY-MM-DD (latest transaction)
}
```

**Uso Recomendado**:
1. Llamar al inicializar dashboard
2. Usar `date_range` para validar inputs de fecha
3. Usar `categories`, `operation_types`, `business_types` para poplar dropdowns
4. Usar `total_records` para decidir si mostrar paginación

---

## 🛡️ Validation Errors (HTTP 422)

### Estructura General

```json
{
  "detail": [
    {
      "type": "string",
      "loc": ["query", "parameter_name"],
      "msg": "Description of error",
      "input": "value_provided"
    }
  ]
}
```

### Ejemplos Comunes

#### Enumeración Inválida
```bash
# Request
GET /api/v1/metrics?category=unknown

# Response 422
{
  "detail": [
    {
      "type": "enum",
      "loc": ["query", "category"],
      "msg": "Input should be 'suppliers', 'sales', 'operational', 'administrative' or 'others'",
      "input": "unknown"
    }
  ]
}
```

#### Rango Numérico Fuera de Límites
```bash
# Request
GET /api/v1/metrics/categories/top?limit=50

# Response 422
{
  "detail": [
    {
      "type": "less_than_equal",
      "loc": ["query", "limit"],
      "msg": "Less than or equal to 20",
      "input": 50
    }
  ]
}
```

#### Fecha Inválida
```bash
# Request
GET /api/v1/metrics?start_date=not-a-date

# Response 422
{
  "detail": [
    {
      "type": "date_parsing",
      "loc": ["query", "start_date"],
      "msg": "Invalid isoformat string: 'not-a-date'",
      "input": "not-a-date"
    }
  ]
}
```

---

## 📋 TypeScript Enum Definitions

Basados en la especificación OpenAPI en /docs:

```typescript
// From /components/schemas/FinancialMovement
enum OperationType {
  Income = "income",
  Outcome = "outcome"
}

enum Category {
  Suppliers = "suppliers",
  Sales = "sales",
  Operational = "operational",
  Administrative = "administrative",
  Others = "others"
}

enum BusinessType {
  B2B = "B2B",
  B2C = "B2C"
}

enum GroupBy {
  Day = "day",
  Week = "week",
  Month = "month"
}
```

---

## 🔄 Request/Response Mapping

### Funcionalidad 1: Métricas
```
GET /api/v1/metrics
  ├─ Query: start_date?, end_date?, category?, operation_type?, business_type?
  └─ Response: FinancialMovement[]
       └─ Propiedades: create_date, amount, operation_type, category, business_type
```

### Funcionalidad 2: Resumen
```
GET /api/v1/metrics/summary
  ├─ Query: group_by? (default: "month"), start_date?, end_date?, category?, operation_type?, business_type?
  └─ Response: MetricsSummaryItem[]
       └─ Propiedades: period (formato varía), income, outcome, net
```

### Funcionalidad 3: Top Categorías
```
GET /api/v1/metrics/categories/top
  ├─ Query: operation_type? (default: "outcome"), limit? (default: 5, 1-20), start_date?, end_date?, business_type?
  └─ Response: TopCategoriesResponse { top_categories: TopCategory[] }
       └─ Propiedades: category, total_spending
```

### Metadatos: Facets
```
GET /api/v1/metrics/facets
  ├─ Query: (ninguno)
  └─ Response: MetricsFacets
       ├─ date_range: { min_date, max_date }
       ├─ categories: Category[]
       ├─ operation_types: OperationType[]
       ├─ business_types: BusinessType[]
       └─ total_records: number
```

---

## 🧪 cURL Testing

### Test Funcionalidad 1
```bash
# Sin filtros (full dataset)
curl "http://localhost:8000/api/v1/metrics"

# Con rango de fecha
curl "http://localhost:8000/api/v1/metrics?start_date=2026-01-15&end_date=2026-01-15"

# Con categoría y tipo operación
curl "http://localhost:8000/api/v1/metrics?category=suppliers&operation_type=outcome"

# Con business_type
curl "http://localhost:8000/api/v1/metrics?business_type=B2B"
```

### Test Funcionalidad 2
```bash
# Default (group by month)
curl "http://localhost:8000/api/v1/metrics/summary"

# Group by day
curl "http://localhost:8000/api/v1/metrics/summary?group_by=day&start_date=2026-01-01&end_date=2026-01-31"

# Group by week para 2 años
curl "http://localhost:8000/api/v1/metrics/summary?group_by=week&start_date=2024-01-01&end_date=2026-01-31"

# Con filtro de categoría
curl "http://localhost:8000/api/v1/metrics/summary?category=sales&operation_type=income"
```

### Test Funcionalidad 3
```bash
# Default (top 5 outcome)
curl "http://localhost:8000/api/v1/metrics/categories/top"

# Top 10
curl "http://localhost:8000/api/v1/metrics/categories/top?limit=10"

# Top income
curl "http://localhost:8000/api/v1/metrics/categories/top?operation_type=income&limit=5"

# Con rango de fecha
curl "http://localhost:8000/api/v1/metrics/categories/top?start_date=2026-01-01&end_date=2026-01-31"
```

### Test Metadatos
```bash
# Obtener opciones de filtro
curl "http://localhost:8000/api/v1/metrics/facets"
```

---

**Versión OpenAPI**: 3.1.0  
**Info**: Financial Metrics API v1.0.0  
**Descripción**: API v1 - Financial metrics with mock data  
**Fecha Documento**: 2026-12-08

