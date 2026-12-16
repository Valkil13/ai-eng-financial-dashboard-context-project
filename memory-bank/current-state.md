# Current Project State

Last reviewed: 2026-12-16

## Implemented

### Dashboard

- Full-page dark theme.
- Financial KPI cards.
- Income/outcome chart.
- Profit-percentage chart.
- Loading skeleton states.
- API error display and empty-data handling.
- Runtime validation of `/api/v1/metrics` responses before they enter application state.
- Accessible chart navigation with keyboard support and screen-reader data tables.
- Lazy-loaded chart chunks to keep Recharts out of the initial bundle.
- Frontend aggregation helpers with Vitest coverage for normal and zero-income cases.

### API

The FastAPI router is mounted at `/api/v1` and includes:

- `GET /health`
- `GET /metrics`
- `GET /metrics/facets`
- `GET /metrics/summary`
- `GET /metrics/categories/top`
- `GET /metrics/comparison`
- `GET /metrics/alerts`
- `GET /metrics/b2b`
- `GET /metrics/b2c`

The backend provides typed request/response models, date-range validation, positive monetary amounts, deterministic mock movements, filtering, grouping, comparisons, and anomaly detection.

### Agent context

- `.agents/rules/` - 25+ enforceable rules (1,265 lines) protecting against security vulnerabilities, breaking changes, and quality degradation
  - 🔴 6 CRITICAL security rules (CORS, Debugpy, HTTP Methods, API Versioning, Error Handling)
  - 🟠 6 IMPORTANT API rules (Response Format, Docstrings, Descriptions, Breaking Changes, Resource Naming, Swagger)
  - 🟠 6 IMPORTANT validation rules (Date Ranges, Threshold, Amounts, Comparison, Parameters, Timing)
  - 🟡 5 MAINTENANCE code organization rules (File Organization, Python naming, TypeScript naming, Path Aliases, Comments)
  - 🟡 5 MAINTENANCE testing rules (Validation Tests, Endpoint Tests, Test Naming, Component Tests, Independence)
  - Each rule includes: violation examples, correct implementations, pre-edit checklists, verification commands
  - 100+ code examples | 50+ verification commands | 25+ pre-edit checklists
- This `memory-bank/` records architecture, stack, and current state.
- `.agents/skills/` contains reusable community and project-specific agent skills.
  - `vercel-react-best-practices`: React/Vite performance and bundle patterns.
  - `accessibility`: WCAG 2.2 audit and remediation guidance.
  - `performance`: evidence-led web performance measurement guidance.
  - `gws-forms`: optional Google Forms CLI workflows; requires `gws` and its shared authentication skill.
  - `financial-api-contract-sync`: repository-specific FastAPI/OpenAPI/TypeScript contract workflow.
- `skills-lock.json` pins the installed external skills to source commits and hashes.

## Development workflow

Run the stack with:

```bash
docker compose up --build
```

Expected local services:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`
- OpenAPI UI: `http://localhost:8000/docs`

Frontend checks:

```bash
cd frontend
npm run lint
npm run test
npm run build
```

The current frontend suite covers API contract parsing as well as KPI and monthly
aggregation behavior. The tested production build emits separate chart chunks;
the initial application chunk is approximately 188 kB uncompressed.

Backend checks:

```bash
cd backend
pytest tests/
```

## Known limitations and risks

1. The project uses generated mock data; it is not a production financial data platform.
2. There is no persistence, authentication, authorization, or audit log.
3. The current frontend uses only `/api/v1/metrics`; most backend endpoints are not exposed in the UI.
4. Backend route tests still contain references to unversioned paths such as `/api/metrics` and `/health`, while the router is mounted under `/api/v1`. Treat those expectations as a known alignment issue until corrected.
5. The production CORS branch falls back to `http://localhost:5173` when `FRONTEND_URL` is missing. A deployment should provide and validate that variable rather than rely on the fallback.
6. Compose is configured for development and publishes the debug port.
7. Historical documentation describes some earlier endpoint and response assumptions; implementation and current agent rules take precedence unless deliberately migrated.
8. The `gws-forms` skill is external and optional. Its shared authentication
   prerequisite is not currently part of this repository.

## Next likely improvements

- Align backend route tests with the versioned route contract.
- Remove or make explicit the production CORS fallback.
- Add frontend types and UI flows for summary, comparison, top-category, and alert endpoints.
- Add frontend interaction/component testing if interactive filters or controls are introduced.
- Introduce persistence and service boundaries only when the prototype needs real data.
- Add deployment-specific Compose configuration that does not publish debugpy.
- Automate comparison of OpenAPI `FinancialMovement` with the frontend parser in CI.

## Update policy

Update this file after changes to:

- public API paths or response models,
- frontend-visible capabilities,
- runtime architecture or dependencies,
- test status,
- persistence/authentication,
- deployment behavior,
- known risks or blockers.
