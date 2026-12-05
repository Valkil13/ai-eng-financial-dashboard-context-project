# 🔴 Critical Security Rules

**Priority**: CRITICAL (🔴)  
**Last Updated**: 2026-12-05  
**Applies To**: CORS, Debugpy, HTTP Methods, API Versioning

---

## Rule 1: CORS Must Use Environment Variables

**Statement**: CORS configuration MUST use environment variables, NEVER hardcode or use wildcard.

**Violation That Breaks Things**:
```python
# ❌ WRONG - Opens to any origin
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # SECURITY BREACH
    allow_credentials=True,
    allow_methods=["*"],
)
```

**Correct Implementation**:
```python
# ✅ CORRECT - Environment-based, restrictive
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

**Pre-Edit Checklist**:
- [ ] Is `FRONTEND_URL` environment variable defined in `docker-compose.yml`?
- [ ] Is `ENVIRONMENT` variable set (development/production)?
- [ ] Does `allow_origins` use a list, NOT a string?
- [ ] Does production NOT have `localhost` URLs?
- [ ] Is `allow_methods` restricted to GET/OPTIONS only?

**Verification**:
```bash
curl -i -X OPTIONS http://localhost:8000/api/v1/metrics \
  -H "Origin: http://localhost:5173"
# Should see: Access-Control-Allow-Origin: http://localhost:5173
# Should NOT see: Access-Control-Allow-Origin: *
```

---

## Rule 2: Debugpy Must Be Conditional on ENVIRONMENT

**Statement**: Debugpy MUST ONLY run in development, never in production.

**Violation That Breaks Things**:
```dockerfile
# ❌ WRONG - Debugpy always on
CMD python -m debugpy --listen 0.0.0.0:5678 -m uvicorn app.main:app
```

**Correct Implementation**:
```dockerfile
# ✅ CORRECT - Conditional on ENVIRONMENT
ARG ENVIRONMENT=development
ENV ENVIRONMENT=${ENVIRONMENT}

CMD if [ "$ENVIRONMENT" = "production" ]; then \
      exec python -m uvicorn app.main:app --host 0.0.0.0 --port 8000; \
    else \
      exec python -m debugpy --listen 0.0.0.0:5678 -m uvicorn app.main:app --host 0.0.0.0 --port 8000; \
    fi
```

**Pre-Edit Checklist**:
- [ ] Is debugpy conditional (not always running)?
- [ ] Is port 5678 ONLY exposed in development?
- [ ] Is docker-compose set `ENVIRONMENT=production` for prod?

**Verification**:
```bash
docker compose up --build
# Should show: debugpy listening on 0.0.0.0:5678
```

---

## Rule 3: HTTP Methods Must Be Restricted

**Statement**: Only allow GET and OPTIONS methods. Never allow all methods.

**Violation That Breaks Things**:
```python
# ❌ WRONG - Allows all methods
app.add_middleware(
    CORSMiddleware,
    allow_methods=["*"],  # POST, DELETE, PATCH all allowed
)
```

**Correct Implementation**:
```python
# ✅ CORRECT - Only GET and OPTIONS
app.add_middleware(
    CORSMiddleware,
    allow_methods=["GET", "OPTIONS"],
)
```

**Pre-Edit Checklist**:
- [ ] Does your endpoint use `@router.get()` only?
- [ ] Is `allow_methods = ["GET", "OPTIONS"]` explicitly set?

**Verification**:
```bash
curl -X POST http://localhost:8000/api/v1/metrics
# Should return: 405 Method Not Allowed
```

---

## Rule 4: API Version Endpoints Must Never Change

**Statement**: Endpoints under `/api/v1/*` are immutable. Breaking changes require `/api/v2/*`.

**Violation That Breaks Things**:
```python
# ❌ WRONG - Changed v1 endpoint, breaks all clients
@router.get("/metrics")
async def get_metrics(
    comparison_period: int = Query(30)  # NEW - breaks existing clients!
):
    pass
```

**Correct Implementation**:
```python
# ✅ CORRECT - v1 stays the same
@router.get("/metrics")
async def get_metrics(
    start_date: date = Query(None),
    end_date: date = Query(None),
    threshold: float = Query(0, ge=0, le=1),
):
    pass

# ✅ CORRECT - New features in v2
# If needed: create new /api/v2/* endpoint
```

**Pre-Edit Checklist**:
- [ ] Am I modifying an existing `/api/v1/*` endpoint?
- [ ] If YES: Are changes additive only (new optional params)?
- [ ] If breaking change: Created `/api/v2/*` endpoint?
- [ ] Updated CHANGELOG.md with deprecation notice?

**Verification**:
```bash
curl "http://localhost:8000/api/v1/metrics?start_date=2024-01-01&end_date=2024-02-01"
# Should work exactly as before - backward compatible
```

---

## Rule 5: API Endpoints Must Be Prefixed with Version

**Statement**: All endpoints MUST use `/api/v1/*` prefix.

**Violation That Breaks Things**:
```python
# ❌ WRONG - No version prefix
app.include_router(router)  # Becomes: GET /metrics
```

**Correct Implementation**:
```python
# ✅ CORRECT - Hard-coded v1 prefix
app.include_router(router, prefix="/api/v1")
# Endpoints become: GET /api/v1/metrics
```

---

## Rule 6: Error Responses Must Have Standard Format

**Statement**: All errors MUST return JSON with "detail" field, never expose stack traces.

**Violation That Breaks Things**:
```python
# ❌ WRONG - Exposes internals
raise ValueError("Invalid threshold: expected 0-1, got 1.5")

# ❌ WRONG - No detail field
return JSONResponse(status_code=400, content={"error": "Invalid input"})
```

**Correct Implementation**:
```python
# ✅ CORRECT - Use HTTPException with detail
from fastapi import HTTPException

raise HTTPException(
    status_code=422,
    detail="Threshold must be between 0 and 1"
)
```

---

**🛑 REMEMBER**: Breaking ANY of these rules puts the project at security or stability risk.

**Review Time**: 5 minutes  
**Risk Level**: 🔴 CRITICAL - No exceptions
