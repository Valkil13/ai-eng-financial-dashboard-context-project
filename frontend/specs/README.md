# Frontend Specs

Especificación funcional y técnica del frontend del Financial Dashboard (React 19 + Vite + Tailwind 4 + Recharts).

## 1. Objetivo

Mostrar KPIs financieros y gráficos mensuales a partir de los movimientos devueltos por el backend.

## 2. Fuente de datos

- Endpoint: `GET {VITE_API_BASE_URL}/api/v1/metrics` (`VITE_API_BASE_URL` vacío por defecto → mismo origen).
- Respuesta: `FinancialMovement[]` (ver [financial-types.ts](../src/lib/financial-types.ts)):

| Campo | Tipo |
|---|---|
| `create_date` | string ISO |
| `amount` | number |
| `operation_type` | `income` \| `outcome` |
| `category` | `suppliers` \| `sales` \| `operational` \| `administrative` \| `others` |
| `business_type` | `B2B` \| `B2C` |

## 3. Cálculos ([financial-utils.ts](../src/lib/financial-utils.ts))

- `computeKPIs`: `totalIncome`, `totalOutcome`, `profit = income - outcome`, `profitPercent = profit / income * 100` (0 si `income = 0`).
- `computeMonthlyData`: agrupa por `YYYY-MM`; devuelve `month` (ej. "Jan 2024"), `income`, `outcome`, `profitPercent`.
- `formatCurrency` / `formatPercent`: formato de presentación.

## 4. Componentes

| Componente | Responsabilidad |
|---|---|
| `App` | Fetch, estado (`metrics`, `monthlyData`, `loading`, `error`), composición |
| `DashboardHeader` | Título y periodo (`2024 - Full Year`) |
| `KPIRow` / `KPICard` | 4 tarjetas: Total Income, Total Outcome, Profit, Profit Margin |
| `IncomeOutcomeChart` | Ingresos vs egresos por mes |
| `ProfitPercentChart` | Margen de beneficio (%) por mes |
| `ui/card`, `ui/skeleton` | Primitivas de UI (shadcn) |

## 5. Estados de UI

- **Loading**: skeletons en KPIs y gráficos.
- **Error / sin datos**: banner `Error: <mensaje>`; KPIs muestran `—`.
- **Éxito**: KPIs y gráficos con datos.

## 6. Requisitos no funcionales

- Tema oscuro; layout responsive: KPIs 1/2/4 columnas (base/sm/xl), gráficos 1/2 columnas (base/xl).
- Accesibilidad: secciones con `aria-label`.
- TypeScript estricto; alias `@/` → `src/`.

## 7. Calidad

```bash
npm run lint
npm test
npm run test:coverage
npm run build
```

Tests existentes: [financial-utils.test.ts](../src/lib/financial-utils.test.ts). Todo cambio en cálculos debe incluir tests.
