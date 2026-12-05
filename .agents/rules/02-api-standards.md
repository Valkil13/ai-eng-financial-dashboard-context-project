# 🟠 API Standards and Design Rules

**Priority**: IMPORTANT (🟠)  
**Last Updated**: 2026-12-05  
**Applies To**: API design, versioning, response formats, documentation

---

## Rule 1: API Must Use Consistent Response Format

**Statement**: All API responses MUST follow the same JSON structure for consistency.

**Violation That Breaks Things**:
```python
# ❌ WRONG - Inconsistent response formats
@router.get("/metrics")
async def get_metrics():
    return {"metrics": [...]}  # Wrapped in key

@router.get("/summary")
async def get_summary():
    return [...]  # Raw array
```

**Correct Implementation**:
```python
# ✅ CORRECT - Consistent structure
from pydantic import BaseModel

class MetricsResponse(BaseModel):
    data: list
    timestamp: str
    version: str

@router.get("/metrics", response_model=MetricsResponse)
async def get_metrics() -> MetricsResponse:
    return MetricsResponse(data=[...], timestamp="...", version="1.0")
```

---

## Rule 2: API Endpoints Must Have Comprehensive Docstrings

**Statement**: Every endpoint MUST have docstring documenting purpose, parameters, and response.

**Violation That Breaks Things**:
```python
# ❌ WRONG - No documentation
@router.get("/metrics")
async def get_metrics(start_date: date = Query(None)):
    return {...}
```

**Correct Implementation**:
```python
# ✅ CORRECT - Comprehensive docstring
@router.get("/metrics")
async def get_metrics(
    start_date: date = Query(None, description="Start date (YYYY-MM-DD)")
) -> MetricsResponse:
    """Get financial metrics for specified date range.
    
    **Parameters:**
    - start_date: Beginning of date range (optional, defaults to 90 days ago)
    
    **Response:**
    - data: List of metric objects
    - timestamp: Response timestamp
    - version: API version
    """
    return MetricsResponse(...)
```

---

## Rule 3: Query Parameters Must Have Descriptions

**Statement**: Every Query() parameter MUST include description for Swagger documentation.

**Violation That Breaks Things**:
```python
# ❌ WRONG - No descriptions
@router.get("/metrics")
async def get_metrics(
    start_date: date = Query(None),
    threshold: float = Query(0, ge=0, le=1)
):
    pass
```

**Correct Implementation**:
```python
# ✅ CORRECT - All parameters have descriptions
@router.get("/metrics")
async def get_metrics(
    start_date: date = Query(None, description="Start date in YYYY-MM-DD format"),
    threshold: float = Query(0, ge=0, le=1, description="Percentage threshold (0-1)")
):
    pass
```

---

## Rule 4: Breaking Changes Require Version Bump

**Statement**: Any change that breaks existing clients MUST increment API version.

**Violation That Breaks Things**:
```python
# ❌ WRONG - Breaking v1 endpoint
@router.get("/metrics")  # Was: start_date, end_date
async def get_metrics(metric_type: str = Query("all")):  # Removed start_date!
    pass
```

**Correct Implementation**:
```python
# ✅ CORRECT - Keep v1 intact, create v2
@router.get("/metrics")  # v1 unchanged
async def get_metrics(start_date: date = Query(None)):
    pass

# New features in v2:
# @router.get("/metrics-v2")
```

---

## Rule 5: API Endpoints Should Be Resource-Based

**Statement**: Use REST conventions - endpoints represent resources, not actions.

**Violation That Breaks Things**:
```python
# ❌ WRONG - Action-based naming
@router.get("/getMetrics")
@router.post("/calculateSummary")
```

**Correct Implementation**:
```python
# ✅ CORRECT - Resource-based naming
@router.get("/metrics")  # GET = retrieve resource
@router.post("/metrics")  # POST = create (if needed in v2+)
```

---

## Rule 6: API Must Provide Swagger Documentation

**Statement**: All endpoints MUST be documented in Swagger UI.

**Violation That Breaks Things**:
```python
# ❌ WRONG - No Swagger documentation
@router.get("/metrics")
async def get_metrics():
    return {...}  # No docs, no tags
```

**Correct Implementation**:
```python
# ✅ CORRECT - Full Swagger documentation
@router.get(
    "/metrics",
    tags=["Metrics"],
    summary="Get financial metrics",
    response_model=MetricsResponse
)
async def get_metrics() -> MetricsResponse:
    """Get financial metrics for specified date range."""
    return MetricsResponse(...)
```

---

## Summary: API Standards

| Rule | Violation | Fix |
|------|-----------|-----|
| Response format | Inconsistent JSON | Use Pydantic models |
| Docstrings | Missing documentation | Add comprehensive docs |
| Descriptions | No Query descriptions | Add description to Query() |
| Breaking changes | Modified v1 endpoints | Create v2 endpoint |
| Resource-based | Action-based URLs | Use /resource naming |
| Swagger docs | No documentation | Tag all endpoints |

---

**Review Time**: 5 minutes  
**Risk Level**: 🟠 IMPORTANT - Very rare exceptions
