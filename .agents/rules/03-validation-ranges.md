# 🟠 Input Validation and Range Rules

**Priority**: IMPORTANT (🟠)  
**Last Updated**: 2026-12-05  
**Applies To**: Query parameters, field validation, boundary checking

---

## Rule 1: Date Ranges Must Not Exceed 365 Days

**Statement**: Maximum date range is 365 days. Larger ranges are DoS (Denial of Service) vulnerability.

**Violation That Breaks Things**:
```python
# ❌ WRONG - No range limit (DoS vulnerability)
@router.get("/metrics")
async def get_metrics(
    start_date: date = Query(None),
    end_date: date = Query(None)
):
    # Someone could request 10 years of data!
    # Causes massive database query, server crash
    return fetch_all_metrics(start_date, end_date)
```

**Correct Implementation**:
```python
# ✅ CORRECT - 365 day maximum
MAX_DAYS_RANGE = 365

def _validate_date_range(start_date: date, end_date: date) -> None:
    """Validate date range doesn't exceed MAX_DAYS_RANGE."""
    if start_date and end_date:
        delta = (end_date - start_date).days
        if delta < 0:
            raise ValueError("start_date must be before end_date")
        if delta > MAX_DAYS_RANGE:
            raise ValueError(f"Date range cannot exceed {MAX_DAYS_RANGE} days")

@router.get("/metrics")
async def get_metrics(start_date: date = Query(None), end_date: date = Query(None)):
    _validate_date_range(start_date, end_date)
    return fetch_metrics(start_date, end_date)
```

**Pre-Edit Checklist**:
- [ ] Is `MAX_DAYS_RANGE = 365` defined?
- [ ] Does endpoint call `_validate_date_range()`?
- [ ] Is validation before database query?
- [ ] Does validation reject ranges > 365 days?

**Verification**:
```bash
# Valid range (< 365 days)
curl "http://localhost:8000/api/v1/metrics?start_date=2024-01-01&end_date=2024-02-01"
# Should return: 200 OK

# Invalid range (> 365 days)
curl "http://localhost:8000/api/v1/metrics?start_date=2024-01-01&end_date=2026-01-01"
# Should return: 422 Validation Error
```

---

## Rule 2: Threshold Must Be Between 0 and 1

**Statement**: Threshold represents percentage (0-100%) and MUST be between 0.0 and 1.0.

**Violation That Breaks Things**:
```python
# ❌ WRONG - No range validation
@router.get("/metrics")
async def get_metrics(threshold: float = Query(0)):  # Could be -5, 150!
    return calculate_metrics(threshold)
```

**Correct Implementation**:
```python
# ✅ CORRECT - Strict 0-1 validation
@router.get("/metrics")
async def get_metrics(
    threshold: float = Query(
        0,
        ge=0,
        le=1,
        description="Threshold percentage as decimal (0.0=0%, 1.0=100%)"
    )
) -> MetricsResponse:
    return fetch_metrics(threshold)
```

**Verification**:
```bash
# Test minimum (0.0)
curl "http://localhost:8000/api/v1/metrics?threshold=0"
# Should return: 200 OK

# Test maximum (1.0)
curl "http://localhost:8000/api/v1/metrics?threshold=1"
# Should return: 200 OK

# Test above maximum (1.1)
curl "http://localhost:8000/api/v1/metrics?threshold=1.1"
# Should return: 422 Validation Error
```

---

## Rule 3: Monetary Amounts Must Be Greater Than Zero

**Statement**: Any monetary amount MUST be > 0 (never <= 0).

**Violation That Breaks Things**:
```python
# ❌ WRONG - Allows zero or negative
class MetricData(BaseModel):
    amount: float  # Could be -1000, 0!

# ❌ WRONG - Allows zero
@router.post("/add_expense")
async def add_expense(amount: float = Query(0, ge=0)):  # Allows 0!
    pass
```

**Correct Implementation**:
```python
# ✅ CORRECT - Must be > 0
class MetricData(BaseModel):
    amount: float = Field(..., gt=0, description="Amount > 0")

@router.post("/add_expense")
async def add_expense(amount: float = Query(..., gt=0)) -> ExpenseResponse:
    """Add expense with amount > 0."""
    return add_expense(amount)
```

**Verification**:
```bash
# Test zero (should fail)
curl "http://localhost:8000/api/v1/add_expense?amount=0" -X POST
# Should return: 422 Validation Error

# Test positive (should succeed)
curl "http://localhost:8000/api/v1/add_expense?amount=100" -X POST
# Should return: 201 Created
```

---

## Rule 4: Comparison Date Ranges Must Follow Same Rules

**Statement**: Comparison date ranges must follow same validation as main date ranges.

**Violation That Breaks Things**:
```python
# ❌ WRONG - Comparison range not validated
@router.get("/metrics")
async def get_metrics(
    start_date: date = Query(None),
    end_date: date = Query(None),
    comparison_start_date: date = Query(None),
    comparison_end_date: date = Query(None)
):
    _validate_date_range(start_date, end_date)
    # Comparison range NOT validated - DoS risk!
    return compare_metrics(start_date, end_date, comparison_start_date, comparison_end_date)
```

**Correct Implementation**:
```python
# ✅ CORRECT - Both ranges validated
@router.get("/metrics")
async def get_metrics(
    start_date: date = Query(None),
    end_date: date = Query(None),
    comparison_start_date: date = Query(None),
    comparison_end_date: date = Query(None)
) -> MetricsResponse:
    _validate_date_range(start_date, end_date)
    
    # Validate comparison range too!
    if comparison_start_date and comparison_end_date:
        _validate_date_range(comparison_start_date, comparison_end_date)
    
    return compare_metrics(start_date, end_date, comparison_start_date, comparison_end_date)
```

---

## Rule 5: New Query Parameters Must Be Validated

**Statement**: Any new query parameter MUST have validation (ge=, le=, gt=, lt=, description=).

**Violation That Breaks Things**:
```python
# ❌ WRONG - New parameter with no validation
@router.get("/metrics")
async def get_metrics(
    new_param: int = Query(None)  # What range is valid? Unknown!
):
    pass
```

**Correct Implementation**:
```python
# ✅ CORRECT - New parameter with explicit validation
@router.get("/metrics")
async def get_metrics(
    new_param: int = Query(
        None,
        ge=0,
        le=100,
        description="New parameter (0-100 range)"
    )
):
    pass
```

---

## Rule 6: Validation Must Occur Before Database Query

**Statement**: Input validation MUST run before accessing database or expensive operations.

**Violation That Breaks Things**:
```python
# ❌ WRONG - Database query first, validation second (slow!)
@router.get("/metrics")
async def get_metrics(start_date: date, end_date: date):
    metrics = db.query(Metric).all()  # Expensive DB query!
    
    # Validation after (too late!)
    if (end_date - start_date).days > 365:
        raise ValueError("Range too large")
    
    return metrics
```

**Correct Implementation**:
```python
# ✅ CORRECT - Validation first, then database
@router.get("/metrics")
async def get_metrics(start_date: date, end_date: date):
    # Validation FIRST (cheap, fails fast)
    _validate_date_range(start_date, end_date)
    
    # Database query SECOND (only if validation passed)
    metrics = db.query(Metric).all()
    
    return metrics
```

---

## Summary: Validation Rules

| Rule | Violation | Fix |
|------|-----------|-----|
| Date range | Range > 365 days | Use MAX_DAYS_RANGE=365 |
| Threshold | Outside 0-1 | Use `ge=0, le=1` |
| Amounts | Zero or negative | Use `gt=0` |
| Comparison | Not validated | Validate all date ranges |
| New params | No validation | Add ge=/le=/description |
| Timing | After DB query | Validate first, query second |

---

**Review Time**: 5 minutes  
**Risk Level**: 🟠 IMPORTANT - Very rare exceptions
