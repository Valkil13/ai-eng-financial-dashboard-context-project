# 🏗️ Convenciones y Riesgos del Proyecto

**Documento:** Guía de Convenciones y Riesgos para Futuras Ediciones  
**Versión:** 1.0.0  
**Fecha:** 2026-12-05  
**Propósito:** Proteger la integridad del código en futuras ediciones del agente

---

## 📋 Tabla de Contenidos

1. [Convenciones Establecidas](#convenciones-establecidas)
2. [Riesgos Críticos](#riesgos-críticos)
3. [Riesgos Importantes](#riesgos-importantes)
4. [Riesgos de Mantenimiento](#riesgos-de-mantenimiento)
5. [Matriz de Riesgos](#matriz-de-riesgos)
6. [Checklist Pre-Edición](#checklist-pre-edición)
7. [Comandos de Verificación](#comandos-de-verificación)

---

## Convenciones Establecidas

### Frontend (React 19 + TypeScript)

```json
{
  "linting": "ESLint + typescript-eslint (strict mode)",
  "builder": "Vite",
  "testing": "Vitest + Coverage",
  "typescript": {
    "target": "ES2023",
    "paths": { "@/*": ["./src/*"] }
  },
  "jsxMode": "react-jsx (new JSX transform)"
}
```

**Reglas:**
- ✅ Usar imports desde `@/` no desde `../../../`
- ✅ Correr `npm run lint` antes de commit
- ✅ Correr `npm run build` para verificar tipos
- ✅ Crear tests para nuevas features

### Backend (FastAPI + Python)

```python
{
  "framework": "FastAPI",
  "server": "Uvicorn",
  "testing": "pytest + pytest-cov",
  "debugging": "debugpy (condicional)",
  "validation": "Pydantic Field + FastAPI Query"
}
```

**Reglas:**
- ✅ Endpoints en `routes.py`
- ✅ Configuración en `main.py`
- ✅ Tests en `backend/tests/`
- ✅ Correr `pytest` antes de commit

### API

```
✅ Versioning: /api/v1/*
✅ Methods: GET, OPTIONS only
✅ Format: JSON responses
✅ Docs: Swagger UI (/docs)
```

### Docker

```
✅ Deployment: docker-compose
✅ Environments: development/production
✅ Config: Variables de ambiente
```

---

## 🔴 Riesgos Críticos

**NUNCA CAMBIAR SIN REVISAR ESTA GUÍA**

### 1. CORS Configuration

**Ubicación:** `backend/app/main.py:1-45`

**Patrón Actual:**
```python
ENV = os.getenv("ENVIRONMENT", "development")
if ENV == "production":
    allowed_origins = [os.getenv("FRONTEND_URL")]
else:
    allowed_origins = ["http://localhost:5173", "http://127.0.0.1:5173"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "OPTIONS"],
    allow_headers=["*"],
)
```

**❌ NUNCA:**
- `allow_origins=["*"]` - Vulnerabilidad de seguridad
- Hardcodear URLs en código
- Cambiar a `allow_methods=["*"]`
- Olvidar variable `FRONTEND_URL` en producción

**✅ SIEMPRE:**
- Usar `ENVIRONMENT` variable
- Usar `FRONTEND_URL` variable
- Mantener `allow_origins` restricto
- Validar en desarrollo y producción

**Impacto si falla:** CORS error en frontend O seguridad comprometida

---

### 2. Debugpy Conditional Deployment

**Ubicación:** `backend/Dockerfile`

**Patrón Actual:**
```dockerfile
ARG ENVIRONMENT=development
ENV ENVIRONMENT=${ENVIRONMENT}

CMD if [ "$ENVIRONMENT" = "production" ]; then \
      exec python -m uvicorn app.main:app --host 0.0.0.0 --port 8000; \
    else \
      exec python -m debugpy --listen 0.0.0.0:5678 -m uvicorn app.main:app --host 0.0.0.0 --port 8000; \
    fi
```

**❌ NUNCA:**
- Debugpy siempre activo
- Olvidar variable `ENVIRONMENT`
- Exponer puerto 5678 en producción
- Hardcodear valores

**✅ SIEMPRE:**
- Debugpy condicional a `ENVIRONMENT`
- Pasar `ENVIRONMENT` en `docker-compose.yml`
- `ENVIRONMENT=production` → SIN debugpy
- `ENVIRONMENT=development` → CON debugpy

**Impacto si falla:** Puerto 5678 expuesto = Acceso remoto a producción

---

### 3. HTTP Methods Restriction

**Ubicación:** `backend/app/main.py:30`

**Patrón Actual:**
```python
allow_methods=["GET", "OPTIONS"]
```

**❌ NUNCA:**
- Cambiar a `allow_methods=["*"]`
- Agregar POST/DELETE sin crear v2
- Olvidar OPTIONS

**✅ SIEMPRE:**
- Solo GET y OPTIONS
- Nuevas funcionalidades → Nueva versión de API
- Documentar en CHANGELOG

**Impacto si falla:** DoS attacks, data corruption

---

### 4. API Versioning

**Ubicación:** `backend/app/main.py:40-45`

**Patrón Actual:**
```python
app.include_router(router, prefix="/api/v1")
```

**❌ NUNCA:**
- Cambiar `/api/v1` → `/api`
- Cambiar endpoints v1 existentes
- Crear v2 sin mantener v1

**✅ SIEMPRE:**
- Endpoints v1 permanecen igual
- Nuevos endpoints → v2, v3, etc.
- Mantener v1 durante deprecation
- Documentar breaking changes

**Impacto si falla:** Todos los clientes del API rompen

---

## 🟠 Riesgos Importantes

**CUIDADO ESPECIAL EN EDICIONES**

### 5. Input Validation Ranges

**Ubicación:** `backend/app/routes.py:69-100`

**Patrones Actuales:**
```python
MAX_DAYS_RANGE = 365  # Date range máximo

# Threshold: 0-100% (0-1)
threshold: float = Query(0, ge=0, le=1)

# Amounts: mayor a 0
amount: float = Field(..., gt=0)
```

**❌ NUNCA:**
- Cambiar `MAX_DAYS_RANGE` sin análisis
- Cambiar threshold > 1 (es porcentaje)
- Permitir amounts ≤ 0
- Olvidar validaciones en nuevos parámetros

**✅ SIEMPRE:**
- `MAX_DAYS_RANGE = 365`
- Threshold: 0 ≤ x ≤ 1
- Amounts: > 0
- Nuevos parámetros → validación

**Impacto si falla:** DoS, data corruption, business logic errors

---

### 6. Error Handling Format

**Ubicación:** `backend/app/main.py:1-20`

**Patrón Actual:**
```python
@app.exception_handler(ValueError)
async def value_error_handler(request, exc):
    return JSONResponse(
        status_code=400,
        content={"detail": str(exc)}
    )
```

**❌ NUNCA:**
- Errores genéricos ("Error")
- Exponer stack traces
- Olvidar status codes
- Cambiar formato JSON

**✅ SIEMPRE:**
- "detail" con mensaje claro
- Status codes correctos (400, 422, 500)
- Mensajes informativos pero seguros
- JSON mismo formato

**Impacto si falla:** Debug difícil, frontend no parsea errores

---

### 7. Query Parameter Validation

**Ubicación:** `backend/app/routes.py:150-180`

**Patrón Actual:**
```python
@router.get("/metrics")
async def get_metrics(
    start_date: date = Query(None),
    end_date: date = Query(None),
    threshold: float = Query(0, ge=0, le=1),
    comparison_start_date: date = Query(None),
    comparison_end_date: date = Query(None),
):
    _validate_date_range(start_date, end_date)
    # ...
```

**❌ NUNCA:**
- Parámetros sin validación
- Olvidar `_validate_date_range()`
- Cambiar tipos de parámetros
- Olvidar docstrings

**✅ SIEMPRE:**
- Nuevos parámetros → validación
- Usar `_validate_date_range()` para dates
- Docstrings con Query() descriptions
- Tipos NUNCA cambiar en v1

**Impacto si falla:** Security vulnerabilities, API inconsistency

---

## 🟡 Riesgos de Mantenimiento

**DEGRADA CALIDAD**

### 8. Code Organization

**Ubicación:** `backend/app/`

**Estructura Actual:**
```
backend/app/
├── __init__.py
├── main.py      (config, middleware, router)
├── routes.py    (endpoints, validation)
└── tests/
    ├── conftest.py
    ├── test_routes.py
    └── test_validations.py
```

**❌ NUNCA:**
- Lógica en `main.py`
- Endpoints en `main.py`
- Crear archivos sin estructura
- Olvidar tests

**✅ SIEMPRE:**
- `main.py` = config + middleware + router
- `routes.py` = endpoints + validation
- Features separadas = nuevos archivos (ej: services.py)
- Tests en `backend/tests/`

**Impacto si falla:** Código desorganizado, difícil de mantener

---

### 9. TypeScript Path Aliases

**Ubicación:** `frontend/tsconfig.app.json`

**Patrón Actual:**
```json
"paths": {
  "@/*": ["./src/*"]
}
```

**❌ NUNCA:**
- Imports desde `../../../`
- Cambiar alias sin actualizar eslint
- Inconsistencia de imports

**✅ SIEMPRE:**
- Imports desde `@/`
- Nuevos componentes en src/components, src/pages, etc.
- Consistencia en todos los archivos

**Impacto si falla:** Inconsistent imports, refactoring difícil

---

### 10. Frontend API Endpoint

**Ubicación:** `frontend/src/App.tsx:13`

**Patrón Actual:**
```typescript
const API_ENDPOINT = process.env.VITE_API_BASE_URL 
  ? `${process.env.VITE_API_BASE_URL}/api/v1/metrics`
  : "/api/v1/metrics";
```

**❌ NUNCA:**
- Hardcodear URLs
- Olvidar `/api/v1`
- Cambiar env var name sin avisar
- No validar respuestas

**✅ SIEMPRE:**
- Endpoints con `/api/v1`
- `VITE_API_BASE_URL` para config
- Validar respuestas del API
- Nuevos endpoints → misma convención

**Impacto si falla:** Frontend no conecta, deploy inflexible

---

### 11. Testing Standards

**Ubicación:** `backend/tests/`

**Patrón Actual:**
- Pytest para unit tests
- 13 tests de validación
- Naming: `test_<function>_<case>`

**❌ NUNCA:**
- Nuevas features sin tests
- Nombres inconsistentes
- Tests que solo chequean constantes
- No testear edge cases

**✅ SIEMPRE:**
- Nuevas validaciones → tests
- Naming: `test_<function>_<case>`
- Happy path + edge cases
- `pytest` antes de commit

**Impacto si falla:** Bugs no detectados, regression

---

## Matriz de Riesgos

| Riesgo | Severidad | Frecuencia | Confianza | Mitigación |
|--------|-----------|-----------|-----------|-----------|
| CORS wildcard | 🔴 Crítica | Probable | Alta | Ver CORS CONFIG |
| Debugpy en prod | 🔴 Crítica | Probable | Alta | Ver DOCKERFILE |
| API endpoint change | 🔴 Crítica | Media | Alta | Ver VERSIONING |
| HTTP methods allow all | 🔴 Crítica | Baja | Alta | Ver HTTP METHODS |
| Date range sin límite | 🟠 Important | Probable | Alta | MAX_DAYS_RANGE=365 |
| Threshold sin validación | 🟠 Important | Probable | Alta | 0 <= x <= 1 |
| Amounts negativos | 🟠 Important | Probable | Alta | gt=0 |
| Error handling genérico | 🟠 Important | Probable | Media | Detail message |
| Query params sin validación | 🟠 Important | Probable | Media | Query(ge=,le=) |
| Code desorganizado | 🟡 Maint | Media | Media | main.py=config |
| Imports inconsistentes | 🟡 Maint | Media | Media | @/* imports |
| Tests faltantes | 🟡 Maint | Probable | Media | pytest |

---

## ✅ Checklist Pre-Edición

**Antes de CUALQUIER cambio, verificar:**

### Seguridad
- [ ] ¿Voy a cambiar CORS? → Verificar allow_origins
- [ ] ¿Voy a tocar Dockerfile? → Verificar ENVIRONMENT variable
- [ ] ¿Voy a agregar HTTP methods? → Solo GET/OPTIONS
- [ ] ¿Voy a cambiar error messages? → No exponer stack traces

### API
- [ ] ¿Creo nuevo endpoint? → Usar `/api/v1/...`
- [ ] ¿Agrego query params? → Usar `_validate_date_range()`
- [ ] ¿Cambio formato respuesta? → Mantener JSON same
- [ ] ¿Cambio endpoint v1? → Crear v2 en su lugar

### Validación
- [ ] ¿Valido date ranges? → `MAX_DAYS_RANGE = 365`
- [ ] ¿Valido threshold? → `0 <= x <= 1`
- [ ] ¿Valido amounts? → `> 0` (nunca `<= 0`)
- [ ] ¿Creo nuevas validaciones? → También tests

### Código
- [ ] ¿Seguí naming conventions? → snake_case Python, camelCase TS
- [ ] ¿Agregué docstrings? → En endpoints
- [ ] ¿Creo tests? → Uno por feature mínimo
- [ ] ¿Pasó linting? → `npm run lint` + `python -m pylint`

### Deployment
- [ ] ¿Configuré ENVIRONMENT? → development/production
- [ ] ¿Configuré FRONTEND_URL? → Para producción
- [ ] ¿Testeé en docker? → `docker compose up --build`
- [ ] ¿Actualicé CHANGELOG.md? → Documento breaking changes

---

## 🔧 Comandos de Verificación

### Frontend
```bash
npm run lint                          # ESLint check
npm run build                         # TypeScript build
npm run test                          # Vitest run
npm run test:coverage                 # Coverage report
```

### Backend
```bash
python -m pytest backend/tests/       # Run tests
python -m pytest --cov backend/tests/ # Coverage
python -m pylint backend/app/         # Linting
```

### Docker
```bash
docker compose up --build
curl http://localhost:8000/docs
```

### CORS Verification
```bash
curl -i -X OPTIONS http://localhost:8000/api/v1/metrics \
  -H "Origin: http://localhost:5173"
```

### Date Range Validation
```bash
# Should succeed (< 365 days)
curl "http://localhost:8000/api/v1/metrics?start_date=2024-01-01&end_date=2024-02-01"

# Should fail (> 365 days)
curl "http://localhost:8000/api/v1/metrics?start_date=2024-01-01&end_date=2026-01-01"
```

### Threshold Validation
```bash
# Should succeed (0-1)
curl "http://localhost:8000/api/v1/metrics?threshold=0.5"

# Should fail (> 1)
curl "http://localhost:8000/api/v1/metrics?threshold=1.5"
```

---

## 📚 Documentación Relacionada

- [VERIFICATION.md](./VERIFICATION.md) - Checklist de verificación (70 items)
- [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) - Resumen de 30 segundos
- [SECURITY_IMPROVEMENTS.md](./SECURITY_IMPROVEMENTS.md) - Detalles técnicos
- [CHANGELOG.md](./CHANGELOG.md) - Historial de versiones
- [MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md) - Guía v0 → v1

---

## 🎯 Regla de Oro

Antes de hacer **CUALQUIER** cambio a:

1. **CORS** (`backend/app/main.py`)
2. **Dockerfile**
3. **API endpoints** (`/api/v1/*`)
4. **Validation ranges**
5. **Error handling**

**SIEMPRE:**
1. ✅ Leer esta guía
2. ✅ Verificar checklist pre-edición
3. ✅ Ejecutar verificación
4. ✅ Testear en docker compose
5. ✅ Actualizar CHANGELOG.md

---

## 🏗️ Resumen

Este documento protege la integridad del código financial dashboard. Las **futuras ediciones del agente** deben seguir estas convenciones para evitar vulnerabilidades de seguridad, breaking changes, y problemas de funcionalidad.

**Recuerda:** Cambiar CORS, debugpy, o validaciones sin revisar esta guía puede comprometer la seguridad y la funcionalidad del proyecto.

---

**Última actualización:** 2026-12-05  
**Versión:** 1.0.0  
**Responsable:** Security Audit & Vulnerabilit Fixes Phase
