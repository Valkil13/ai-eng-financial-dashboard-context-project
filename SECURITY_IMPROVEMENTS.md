# 🔒 Security & Validation Improvements

## Cambios Realizados (Seguridad y Validación)

### **Backend - FastAPI (app/main.py)**

#### ✅ CORS Restringido
```python
# ANTES: allow_origins=["*"] (abierto a cualquiera)
# AHORA: Configuración por entorno
if ENV == "production":
    allowed_origins = [os.getenv("FRONTEND_URL", "http://localhost:5173")]
else:
    allowed_origins = ["http://localhost:5173", "http://127.0.0.1:5173", ...]
```

**Beneficio:** Solo el frontend autorizado puede conectar.

#### ✅ API Versionada
```python
# ANTES: app.include_router(router)
# AHORA: app.include_router(router, prefix="/api/v1")
```

**Beneficio:** Permite cambios sin romper clientes antiguos.

#### ✅ Métodos HTTP Restringidos
```python
# ANTES: allow_methods=["*"]
# AHORA: allow_methods=["GET", "OPTIONS"]
```

**Beneficio:** Previene POST/DELETE no autorizados.

#### ✅ Error Handling Centralizado
```python
@app.exception_handler(ValueError)
async def value_error_handler(request, exc):
    return JSONResponse(status_code=400, content={"detail": str(exc)})
```

---

### **Backend - Rutas (app/routes.py)**

#### ✅ Validación de Rangos de Fechas
```python
def _validate_date_range(start_date, end_date):
    if start_date > end_date:
        raise ValueError("start_date must be <= end_date")
    if delta > MAX_DAYS_RANGE (365 días):
        raise ValueError("Date range cannot exceed 365 days")
```

**Beneficio:** Previene queries masivas que colapsen la API.

#### ✅ Validación de Límites
```python
# Antes: limit: int = Query(default=5, ge=1, le=20)
# Ahora: Validación + descripción + manejo de errores
limit: int = Query(default=5, ge=1, le=20, description="...")
```

**Beneficio:** FastAPI rechaza valores inválidos automáticamente.

#### ✅ Validación de Threshold
```python
threshold: float = Query(default=0.3, ge=0, le=1)
# Ahora se valida en el endpoint
if not (0 <= threshold <= 1):
    raise ValueError("threshold must be between 0 and 1")
```

#### ✅ Validación de Montos
```python
class FinancialMovement(BaseModel):
    amount: float = Field(..., gt=0, description="Amount must be positive")
```

**Beneficio:** Rechaza montos negativos o cero.

#### ✅ Manejo de Errores con HTTPException
```python
try:
    _validate_date_range(start_date, end_date)
except ValueError as e:
    raise HTTPException(status_code=400, detail=str(e))
```

**Beneficio:** Respuestas JSON consistentes con HTTP status codes.

#### ✅ Descripciones en Endpoints
```python
@router.get("/metrics", response_model=list[FinancialMovement])
def get_metrics(
    start_date: date | None = Query(default=None, description="Start date (YYYY-MM-DD)"),
    ...
) -> list[FinancialMovement]:
    """Get financial movements with optional filters."""
```

**Beneficio:** Documentación automática en `/docs` mejorada.

#### ✅ Chequeo de Datos Vacíos
```python
def build_metrics_facets(movements: list[FinancialMovement]):
    if not ordered:
        raise ValueError("No movements available for facets")
```

---

### **Docker - Desactivar Debugpy en Producción**

#### Dockerfile Backend
```dockerfile
ARG ENVIRONMENT=development
ENV ENVIRONMENT=${ENVIRONMENT}

CMD if [ "$ENVIRONMENT" = "production" ]; then \
      exec python -m uvicorn ...; \
    else \
      exec python -m debugpy --listen 0.0.0.0:5678 ...; \
    fi
```

**Beneficio:** Puerto 5678 (debugpy) NO expuesto en producción.

---

### **Docker Compose - Variables de Entorno**

```yaml
backend:
  build:
    args:
      ENVIRONMENT: development
  environment:
    - ENVIRONMENT=development
    - FRONTEND_URL=http://localhost:5173
```

**Para producción:**
```bash
docker compose -f docker-compose.yml build --build-arg ENVIRONMENT=production
```

---

### **Frontend - Manejo de Errores Mejorado**

#### App.tsx
```typescript
// ANTES: Captura genérica de error
.catch(() => {
  setError("No se pudo cargar...");
})

// AHORA: Detalles del error
async function fetchFinancialData(): Promise<FinancialMovement[]> {
  try {
    const response = await fetch(API_ENDPOINT, {
      headers: { "Content-Type": "application/json" },
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || `API Error: ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    throw new Error(`Failed to fetch: ${message}`);
  }
}
```

#### Validación de Respuesta
```typescript
if (movements.length === 0) {
  setError("No data available from the API.");
  return;
}
```

#### API v1
```typescript
const API_ENDPOINT = `${API_BASE_URL}/api/v1/metrics`;
```

---

### **Vite Config - Variable de Entorno**

```typescript
const API_URL = process.env.VITE_API_BASE_URL || "http://backend:8000";

server: {
  proxy: {
    "/api": {
      target: API_URL,
      changeOrigin: true,
    },
  },
}
```

---

## ✅ Resumen de Mejoras

| Riesgo | Antes | Después | Status |
|--------|-------|---------|--------|
| CORS abierto | `allow_origins=["*"]` | Restringido a localhost/ENV | ✅ Fijo |
| Debugpy expuesto | Siempre activo | Solo desarrollo | ✅ Fijo |
| Sin validación de inputs | Query params sin limites | Validación + limites | ✅ Fijo |
| Sin versionamiento API | `/api/metrics` | `/api/v1/metrics` | ✅ Fijo |
| Errores genéricos | Mensajes oscuros | Detalles en JSON | ✅ Fijo |
| Sin límite de rango | Queries masivas posibles | MAX_DAYS_RANGE=365 | ✅ Fijo |
| Métodos HTTP abiertos | `allow_methods=["*"]` | `["GET", "OPTIONS"]` | ✅ Fijo |
| Sin campo requerido | Comparisons sin fechas | `Query(...)` required | ✅ Fijo |
| Sin documentación | Endpoints obscuros | Descripciones en /docs | ✅ Fijo |

---

## 🚀 Cómo Usar

### Desarrollo (con debugpy)
```bash
docker compose up --build
```

### Producción (sin debugpy, CORS restringido)
```bash
docker compose -f docker-compose.yml build --build-arg ENVIRONMENT=production
docker compose up
```

### Variables de Entorno
```bash
export ENVIRONMENT=production
export FRONTEND_URL=https://yourdomain.com
export VITE_API_BASE_URL=https://api.yourdomain.com
docker compose up
```

---

## ⚠️ Notas Importantes

1. **Cambio de endpoint:** `/api/metrics` → `/api/v1/metrics`
   - Actualiza frontend/src/App.tsx si necesitas una versión anterior

2. **Date range límite:** Máximo 365 días por query
   - Previene DoS por queries masivas

3. **Threshold validado:** Debe estar entre 0 y 1
   - Antes: `Query(default=0.3, ge=0)` (permitía 100+)
   - Ahora: `Query(default=0.3, ge=0, le=1)` + chequeo adicional

4. **CORS desarrollo:** Solo localhost (5173, 3000)
   - Cambiar en `docker-compose.yml` según necesidades

5. **Debugpy desactivado en producción**
   - Puerto 5678 no expondrá información de debugging

---

## 📚 Documentación

- API Docs (interactive): `http://localhost:8000/docs`
- Health check: `http://localhost:8000/health` → `{"status": "ok", "version": "1.0.0"}`

