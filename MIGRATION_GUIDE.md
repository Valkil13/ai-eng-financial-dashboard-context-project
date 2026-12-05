# 📋 Guía de Migración - Cambios de API y Seguridad

## ⚠️ Cambios Breaking (Importante)

### 1. **Endpoint Base Cambió**
```
ANTES: http://localhost:8000/api/metrics
AHORA: http://localhost:8000/api/v1/metrics
```

**Impacto:** El frontend ya fue actualizado automáticamente. Si tienes clientes externos, debes migrar.

### 2. **Rutas API Actualizadas**
```
GET /api/metrics                    → GET /api/v1/metrics
GET /api/metrics/facets             → GET /api/v1/metrics/facets
GET /api/metrics/summary            → GET /api/v1/metrics/summary
GET /api/metrics/categories/top     → GET /api/v1/metrics/categories/top
GET /api/metrics/comparison         → GET /api/v1/metrics/comparison
GET /api/metrics/alerts             → GET /api/v1/metrics/alerts
GET /api/metrics/b2b                → GET /api/v1/metrics/b2b
GET /api/metrics/b2c                → GET /api/v1/metrics/b2c
```

---

## 🔄 Migrando desde API v0

### Script de Migración Rápida (Python)
```python
# Reemplazar en tu código:
API_URL = "http://localhost:8000/api"  # ANTES
API_URL = "http://localhost:8000/api/v1"  # AHORA
```

### Script de Migración Rápida (TypeScript)
```typescript
// ANTES
const response = await fetch(`${API_URL}/api/metrics`);

// AHORA
const response = await fetch(`${API_URL}/api/v1/metrics`);
```

---

## 📊 Validaciones Nuevas (Cambios No-Breaking)

### Date Range Validation
```python
# NUEVO: Máximo 365 días por query
# Esto previene queries masivas que cuelguen la API

GET /api/v1/metrics?start_date=2020-01-01&end_date=2025-12-31
# ❌ Error: Date range cannot exceed 365 days

GET /api/v1/metrics?start_date=2024-01-01&end_date=2024-12-31
# ✅ OK: 365 días exactos
```

### Threshold Validation
```python
# NUEVO: threshold debe estar entre 0 y 1
GET /api/v1/metrics/alerts?threshold=0.5
# ✅ OK

GET /api/v1/metrics/alerts?threshold=1.5
# ❌ Error: threshold must be between 0 and 1
```

### Amount Validation
```python
# NUEVO: Montos negativos rechazados
# Si tu código crea movimientos, deben tener amount > 0
```

---

## 🔐 Cambios de Seguridad (Para Ops)

### CORS Ahora Restringido

**Desarrollo:**
```yaml
allowed_origins:
  - http://localhost:5173
  - http://127.0.0.1:5173
```

**Producción:**
```yaml
allowed_origins:
  - https://yourdomain.com  # Solo el frontend real
```

**Para cambiar en desarrollo:**
Editar `docker-compose.yml`:
```yaml
backend:
  environment:
    - ENVIRONMENT=development
    - FRONTEND_URL=http://localhost:5173
```

### Debugpy Desactivado en Producción

**Desarrollo:** Puerto 5678 expuesto (con debugpy activo)
```bash
ENVIRONMENT=development docker compose up
```

**Producción:** Puerto 5678 NO expuesto (sin debugpy)
```bash
ENVIRONMENT=production docker compose up
```

---

## ✅ Testing de Migración

### 1. Verificar Endpoint v1
```bash
curl -s http://localhost:8000/health | jq .
# Respuesta: {"status": "ok", "version": "1.0.0"}
```

### 2. Verificar Documentación
```bash
# Abre en navegador: http://localhost:8000/docs
# Verifica que todos los endpoints comiencen con /api/v1/
```

### 3. Verificar CORS
```bash
# Desde el navegador (http://localhost:5173):
fetch('http://localhost:8000/api/v1/metrics')
  .then(r => r.json())
  .then(data => console.log('✅ OK:', data.length))
  .catch(e => console.error('❌ Error:', e))
```

### 4. Verificar Validación de Fechas
```bash
# Debe fallar: más de 365 días
curl "http://localhost:8000/api/v1/metrics?start_date=2020-01-01&end_date=2025-12-31"
# Respuesta: {"detail": "Date range cannot exceed 365 days"}

# Debe funcionar: 30 días
curl "http://localhost:8000/api/v1/metrics?start_date=2024-01-01&end_date=2024-01-30"
# Respuesta: [array de movimientos]
```

---

## 🚀 Despliegue en Producción

### 1. Actualizar el código
```bash
git pull origin main
```

### 2. Build para producción
```bash
docker compose build --build-arg ENVIRONMENT=production
```

### 3. Configurar variables
```bash
export ENVIRONMENT=production
export FRONTEND_URL=https://yourdomain.com
export VITE_API_BASE_URL=https://api.yourdomain.com
```

### 4. Deploy
```bash
docker compose up -d
```

### 5. Verificar
```bash
curl -s https://yourdomain.com/health | jq .
```

---

## 🔍 Troubleshooting

### "API v1 not found"
✅ **Solución:** Reinicia los containers
```bash
docker compose down && docker compose up --build
```

### "CORS blocked by browser"
✅ **Solución:** Verifica FRONTEND_URL en docker-compose.yml

### "Date range exceeds limit"
✅ **Solución:** Reduce rango a máximo 365 días

### "Debugpy still exposed in production"
✅ **Solución:** Verifica ENVIRONMENT=production en docker-compose.yml

---

## 📚 Documentación Completa

Ver [SECURITY_IMPROVEMENTS.md](./SECURITY_IMPROVEMENTS.md) para detalles técnicos.

