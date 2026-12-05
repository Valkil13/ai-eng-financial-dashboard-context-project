# Mapa del repositorio

## Raíz

| Ruta | Responsabilidad | Riesgo principal |
|---|---|---|
| `docker-compose.yml` | Orquesta frontend y backend en desarrollo. | Exponer puertos o variables incorrectas. |
| `CONVENTIONS_AND_RISKS.md` | Registro de convenciones y riesgos. | Usarlo sin contrastar el código actual. |
| `README.md` / `README.es.md` | Arranque y uso del proyecto. | Desalineación con comandos o configuración reales. |

## Backend (`backend/`)

| Ruta | Responsabilidad | Restricción |
|---|---|---|
| `app/main.py` | FastAPI, CORS, manejador de errores y montaje del router. | Mantener la configuración aquí; no mover endpoints. |
| `app/routes.py` | Modelos, generación de datos, filtros, cálculos y endpoints. | Preservar tipos, rangos y semántica financiera. |
| `app/__init__.py` | Marca el paquete Python. | No colocar lógica de aplicación. |
| `tests/test_routes.py` | Pruebas HTTP y de generación/filtrado. | Usar las rutas montadas realmente por FastAPI. |
| `tests/test_validations.py` | Bordes de fechas, semillas, filtros y dominio. | Cubrir casos válidos, inválidos y límites. |
| `requirements.txt` | Dependencias del backend. | No agregar dependencias sin necesidad. |
| `Dockerfile` | Imagen Python y arranque con debugpy/Uvicorn. | Debugpy solo en desarrollo. |

Rutas públicas actuales: el router se monta con el prefijo `/api/v1`; el frontend consume `/api/v1/metrics`. Las pruebas que usen `/api/metrics` o `/health` deben considerarse desactualizadas frente a ese montaje.

## Frontend (`frontend/`)

| Ruta | Responsabilidad | Restricción |
|---|---|---|
| `src/App.tsx` | Composición del dashboard, carga y estado de error. | Mantener el endpoint versionado y el tratamiento de errores. |
| `src/components/dashboard/` | Cabecera, KPI y gráficos del dominio. | Conservar propiedades de loading y datos tipados. |
| `src/components/ui/` | Primitivas visuales reutilizables. | Evitar acoplar lógica financiera. |
| `src/lib/financial-types.ts` | Contrato TypeScript que refleja la API. | Mantener sincronizado con Pydantic. |
| `src/lib/financial-utils.ts` | Agregación, KPI y formato. | Probar cálculos y divisiones por cero. |
| `src/lib/financial-utils.test.ts` | Pruebas Vitest de cálculo y formato. | Alinear pruebas con cambios de dominio. |
| `src/index.css` | Tokens Tailwind/tema oscuro. | Reutilizar tokens; no duplicar colores. |
| `vite.config.ts` | Alias `@` y proxy `/api`. | No confundir configuración de servidor con variables expuestas al navegador. |
| `tsconfig*.json` | Compilación estricta y alias. | No relajar comprobaciones para ocultar errores. |
| `package.json` | Scripts `dev`, `build`, `lint` y `test`. | Usar los scripts existentes. |

## Dependencias entre capas

1. `FinancialMovement` del backend determina el JSON consumido por `FinancialMovement` del frontend.
2. Los agregados de Pydantic se reflejan explícitamente cuando el frontend usa `/metrics/summary`, `/metrics/comparison` u otros endpoints.
3. `VITE_API_BASE_URL` se concatena con `/api/v1`; en desarrollo puede quedar vacío y usar el proxy de Vite.
4. Un cambio de contrato requiere actualizar backend, frontend y pruebas en la misma modificación.
