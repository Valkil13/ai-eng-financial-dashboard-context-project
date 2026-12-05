# Technology Stack

## Frontend

| Technology | Current use |
|---|---|
| React 19 | Dashboard component state and rendering. |
| TypeScript 6 | Static typing, API domain contracts, and strict build checks. |
| Vite 8 | Development server, production build, and `/api` proxy. |
| Tailwind CSS 4 | Utility styling and theme tokens. |
| Recharts 3 | Income/outcome and profit-percentage charts. |
| Vitest 4 | Unit tests for financial calculations and formatting. |
| ESLint 9 + typescript-eslint | Frontend linting. |
| Lucide React | Icon components. |

Important frontend paths:

- `frontend/src/App.tsx`: data loading and dashboard composition.
- `frontend/src/components/dashboard/`: domain-specific dashboard components.
- `frontend/src/components/ui/`: reusable visual primitives.
- `frontend/src/lib/financial-types.ts`: transport and derived-data types.
- `frontend/src/lib/financial-utils.ts`: aggregation and formatters.
- `frontend/vite.config.ts`: `@` alias and API proxy.
- `frontend/tsconfig.app.json`: ES2023 target, bundler resolution, no emit, and strict unused checks.

Common commands from `frontend/`:

```bash
npm run dev
npm run lint
npm run test
npm run build
```

## Backend

| Technology | Current use |
|---|---|
| Python 3.13 | Application runtime and type annotations. |
| FastAPI | API routes, validation, OpenAPI, and exception handling. |
| Pydantic 2-era models | Request/response schemas and field constraints. |
| Uvicorn | ASGI server. |
| debugpy | Development-only remote debugging. |
| pytest | Backend and route testing. |
| pytest-cov | Coverage support. |
| httpx | FastAPI `TestClient` transport. |

Important backend paths:

- `backend/app/main.py`: CORS, app metadata, error handler, and router mounting.
- `backend/app/routes.py`: models, mock generation, calculations, validation, and routes.
- `backend/tests/`: route and validation tests.
- `backend/requirements.txt`: runtime and test dependencies.

Common command from `backend/`:

```bash
pytest tests/
```

## Runtime and deployment

| Technology | Current use |
|---|---|
| Docker Compose | Runs the two local development services. |
| Frontend image | Node 24 Alpine, Vite development server on port 5173. |
| Backend image | Python 3.13 Slim, Uvicorn on port 8000. |

Compose exposes port `5678` for backend debugging in the current development setup. Production behavior in `backend/Dockerfile` starts Uvicorn without debugpy when `ENVIRONMENT=production`.

## Configuration

- `VITE_API_BASE_URL` configures the frontend API origin.
- `ENVIRONMENT` selects development or production backend behavior.
- `FRONTEND_URL` supplies the production CORS origin.
- Local development can use the Vite `/api` proxy.

## Data and integrations

There is currently:

- no database,
- no authentication or authorization,
- no external financial-data integration,
- no persistent user state.

Mock movements are generated from a fixed seed for API requests, which makes dashboard data repeatable in the current implementation.

