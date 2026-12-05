# 🚀 Quick Reference - Cambios de Seguridad v1.0.0

## ⚡ 30 Segundos

**Cambio Principal:** API ahora versionada a `/api/v1/`  
**Seguridad:** CORS restringido, Debugpy desactivado en producción  
**Validaciones:** Date range (365 días), Threshold (0-1), Amount (> 0)  
**Tests:** 13/13 pasando ✅

---

## 🔄 Cambio Breaking (MÁS IMPORTANTE)

```
ANTES: /api/metrics
AHORA: /api/v1/metrics
```

**Para el Frontend:** Ya actualizado en `frontend/src/App.tsx`  
**Para clientes externos:** Actualizar endpoint

---

## 📊 Validaciones Nuevas (No-Breaking)

| Parámetro | Validación | Ejemplo |
|-----------|-----------|---------|
| `start_date` | Debe ser <= end_date | 2024-01-01 |
| `end_date` | Máximo 365 días del start | 2024-12-31 |
| `threshold` | Entre 0 y 1 | 0.3 ✅, 1.5 ❌ |
| `amount` | Positivo (> 0) | 100.50 ✅, -50 ❌ |
| `limit` | Entre 1-20 | 5 ✅ |

---

## 🔐 Seguridad

| Elemento | Antes | Ahora |
|----------|-------|-------|
| CORS | `allow_origins=["*"]` | localhost/FRONTEND_URL |
| Debugpy | Siempre activo | Solo desarrollo |
| Métodos | Todos | GET, OPTIONS solo |
| Errors | Genéricos | Detalles en JSON |

---

## 🏃 Inicio Rápido

### Desarrollo
```bash
docker compose up --build
# http://localhost:5173 (Frontend)
# http://localhost:8000 (Backend)
# http://localhost:8000/docs (API Docs)
```

### Producción
```bash
export ENVIRONMENT=production
export FRONTEND_URL=https://yourdomain.com
docker compose up --build
```

### Test
```bash
curl http://localhost:8000/health
# {"status": "ok", "version": "1.0.0"}

curl 'http://localhost:8000/api/v1/metrics?start_date=2024-01-01&end_date=2024-12-31'
```

---

## ❌ Errores Comunes

### "API v1 not found"
```bash
# Reinicia docker
docker compose down && docker compose up --build
```

### "Date range exceeds limit"
```bash
# Máximo 365 días
# Antes: 2020-01-01 a 2025-12-31 ❌
# Después: 2024-01-01 a 2024-12-31 ✅
```

### "CORS blocked"
```bash
# Verifica FRONTEND_URL en docker-compose.yml
# Desarrollo: http://localhost:5173
# Producción: https://yourdomain.com
```

---

## 📁 Archivos Importantes

| Archivo | Propósito |
|---------|-----------|
| `SECURITY_IMPROVEMENTS.md` | Detalles técnicos completos |
| `MIGRATION_GUIDE.md` | Cómo migrar desde v0 |
| `FIXES_SUMMARY.md` | Resumen de todos los cambios |
| `CHANGELOG.md` | Cambios por versión |
| `backend/tests/test_validations.py` | Tests de validación (13) |

---

## 📋 Checklist de Migración

```
De v0 a v1 (Clientes Externos)
─────────────────────────────

□ Cambiar endpoint /api/ → /api/v1/
□ Testar date range < 365 días
□ Testar threshold 0-1
□ Testar manejo de errores JSON
□ Verificar CORS en producción

Desde v1 en Desarrollo a Producción
───────────────────────────────────

□ docker compose down
□ export ENVIRONMENT=production
□ export FRONTEND_URL=https://yourdomain.com
□ docker compose build --build-arg ENVIRONMENT=production
□ docker compose up
□ Verificar http://localhost:8000/health
□ Debugpy NO debe estar accesible
```

---

## 🔗 URLs Importantes

| URL | Propósito |
|-----|-----------|
| `http://localhost:8000/health` | Health check |
| `http://localhost:8000/docs` | Swagger UI (API Docs) |
| `http://localhost:8000/api/v1/metrics` | Endpoint principal |
| `http://localhost:5173` | Frontend |

---

## 💡 Cambios Clave

### Backend Routing
```python
# ANTES
app.include_router(router)
# GET /api/metrics

# AHORA
app.include_router(router, prefix="/api/v1")
# GET /api/v1/metrics
```

### CORS Config
```python
# ANTES
allow_origins=["*"]

# AHORA
allow_origins = [os.getenv("FRONTEND_URL", "http://localhost:5173")]
```

### Date Validation
```python
# NUEVO
def _validate_date_range(start_date, end_date):
    if delta > MAX_DAYS_RANGE:  # 365 días
        raise ValueError("Date range cannot exceed 365 days")
```

### Field Validation
```python
# AHORA
amount: float = Field(..., gt=0)  # Solo positivos
threshold: float = Query(default=0.3, ge=0, le=1)  # 0-1
```

---

## 📞 Soporte Rápido

**¿Qué cambió?**  
→ Ver `CHANGELOG.md`

**¿Cómo migro?**  
→ Ver `MIGRATION_GUIDE.md`

**¿Por qué cambió?**  
→ Ver `SECURITY_IMPROVEMENTS.md`

**¿Qué se corrigió?**  
→ Ver `FIXES_SUMMARY.md`

---

## ✅ Estado

- Python syntax: ✓
- TypeScript syntax: ✓
- Tests: 13/13 ✓
- Security: ✓
- Documentation: ✓

**LISTO PARA PRODUCCIÓN** ✅

---

**Última actualización:** 2026-12-05  
**Versión:** 1.0.0  
**Estado:** Stable
