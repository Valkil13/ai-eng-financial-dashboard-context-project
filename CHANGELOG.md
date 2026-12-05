# CHANGELOG - v1.0.0 Security & Validation Release

## [1.0.0] - 2026-12-05

### 🔐 Security Improvements

#### Backend - main.py
- **CORS Configuration**: Restringido por entorno (development/production)
  - Development: localhost:5173, 127.0.0.1:5173
  - Production: Desde FRONTEND_URL env variable
- **HTTP Methods**: Limitados a GET y OPTIONS (antes: * - todos)
- **Headers**: Solo Content-Type permitido
- **Credentials**: Desactivado por defecto
- **Error Handler**: Centralizado para ValueError

#### Backend - routes.py
- **Date Range Validation**: Máximo 365 días por query
  - Previene DoS por queries masivas
  - Valida start_date <= end_date
- **Threshold Validation**: Rango 0-1 (antes: podía ser > 100)
- **Amount Field**: Validado como gt=0 (Pydantic Field)
- **Empty Data Check**: Excepción si no hay movimientos
- **HTTP Exceptions**: Respuestas consistentes con status codes

#### Docker - Dockerfile
- **Conditional Debugpy**: Solo activo en ENVIRONMENT=development
  - Production: Puerto 5678 no expondrá debugpy
  - Development: Debugpy en puerto 5678 para debugging
- **Build Arguments**: ARG ENVIRONMENT=development por defecto

#### Docker Compose - docker-compose.yml
- **Environment Variables**: ENVIRONMENT y FRONTEND_URL
- **Build Arguments**: Configurables por ambiente

### 🚀 API Improvements

#### Versionamiento
- **API v1**: Todos los endpoints ahora usan `/api/v1/` (antes: `/api/`)
  - Permite futuras versiones (/api/v2/) sin romper clientes
  - Health check incluye version info

#### Endpoints Mejorados
- Descripciones detalladas en parámetros Query
- Validaciones con HTTPException
- Docstrings en todas las funciones
- Swagger UI (/docs) actualizado automáticamente

#### Query Parameters
- `start_date`, `end_date`: Validados (rango máx 365 días)
- `threshold`: Rango 0-1
- `limit`: Rango 1-20 (sin cambios, pero mejorado)
- Todos tienen descripciones YYYY-MM-DD para fechas

### 📱 Frontend Improvements

#### App.tsx
- **API Endpoint**: Actualizado a `/api/v1/metrics`
- **Error Handling**: Capturas detalladas de error
  - Muestra status code HTTP
  - Muestra detalle del error desde API
  - Fallback a mensajes genéricos
- **Empty Data Check**: Valida si movements.length === 0
- **Headers**: Content-Type: application/json

#### Vite Configuration
- **Environment Variables**: Lee VITE_API_BASE_URL del .env
- **Proxy**: Mantiene `/api` → backend:8000
- **Fallback**: Usa localhost:8000 si no configurado

### ✅ Testing

#### New Test Suite: test_validations.py
- 13 tests de validación implementados
- Coverage de:
  - Date range validation (valid, invalid, exceeds limit)
  - Seed determinístico
  - Positive amounts
  - Valid types (operation, category, business)
  - Filtering by date, category, operation type
  - Combined filters
  - Chronological ordering
- All tests passing ✅

### 📚 Documentation

#### New Files
- **SECURITY_IMPROVEMENTS.md**: Cambios técnicos detallados
- **MIGRATION_GUIDE.md**: Guía para migrar desde v0 a v1
- **FIXES_SUMMARY.md**: Resumen de todos los problemas corregidos
- **CHANGELOG.md** (this file): Cambios por versión

#### Updated
- README.es.md: Referencia a nuevas versiones
- API Docs: Ahora disponible en /docs (Swagger UI)

### 🔄 Breaking Changes

#### Endpoints
```
OLD: GET http://localhost:8000/api/metrics
NEW: GET http://localhost:8000/api/v1/metrics

OLD: GET http://localhost:8000/api/metrics/facets
NEW: GET http://localhost:8000/api/v1/metrics/facets

(Aplica a todos los endpoints bajo /api/)
```

#### Validation Errors (New)
```
Antes: Respuesta 500 sin detalles
Ahora: Respuesta 400 con detalle del error en JSON
       {"detail": "Date range cannot exceed 365 days"}
```

### 🐛 Bug Fixes

- **IndexError in build_metrics_facets**: Ahora valida si movements está vacío
- **Silent failures in filter_movements**: Ahora explícito con try/except
- **Debugpy exposed in production**: Ahora solo en desarrollo
- **Missing error details**: Frontend ahora captura y muestra detalles
- **No date validation**: Ahora valida rangos y orden

### 🛠️ Dependencies

No se agregaron dependencias nuevas:
- FastAPI (existente)
- Pydantic (existente)
- Uvicorn (existente)
- Python 3.13 (existente)
- React 19 (existente)
- TypeScript (existente)

### 📊 Metrics

- **Files Modified**: 7
- **New Files**: 4 (3 docs + 1 test)
- **Tests Added**: 13 (all passing)
- **Breaking Changes**: 1 (endpoint prefix)
- **Non-Breaking Changes**: 12 (validations, security)
- **Security Issues Fixed**: 13
- **Documentation**: 100% coverage

### 🚀 Deployment

#### Development
```bash
docker compose up --build
# ENVIRONMENT=development (default)
# Debugpy active on port 5678
# CORS: localhost:5173, 127.0.0.1:5173
```

#### Production
```bash
ENVIRONMENT=production docker compose up --build
# Debugpy disabled
# CORS: from FRONTEND_URL env
# No debug info exposed
```

### ✅ Verification Checklist

- [x] Python syntax validated
- [x] TypeScript syntax validated
- [x] All 13 tests passing
- [x] CORS configuration verified
- [x] Debugpy conditional verified
- [x] API v1 endpoints verified
- [x] Date range validation verified
- [x] Error handling verified
- [x] Documentation complete
- [x] Migration guide included

### 🙏 Credits

Security improvements based on:
- OWASP recommendations for CORS
- FastAPI best practices
- Python validation patterns
- Frontend error handling standards

### 📞 Support

For questions about this release:
1. See SECURITY_IMPROVEMENTS.md for technical details
2. See MIGRATION_GUIDE.md for upgrade instructions
3. Check API Docs at http://localhost:8000/docs
4. See FIXES_SUMMARY.md for all changes

---

**Release Date**: 2026-12-05  
**Version**: 1.0.0  
**Status**: ✅ Ready for Production  
**Breaking Changes**: 1 (Endpoint versioning)  
**Migration Required**: Yes (see MIGRATION_GUIDE.md)
