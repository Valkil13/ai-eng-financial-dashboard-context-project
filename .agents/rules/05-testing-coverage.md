# 🟡 Testing and Coverage Requirements

**Priority**: MAINTENANCE (🟡)  
**Last Updated**: 2026-12-05  
**Applies To**: Unit tests, integration tests, coverage, test organization

---

## Rule 1: Every Validation Must Have Corresponding Unit Test

**Statement**: Every validation function MUST have at least 2 unit tests: success case and failure case.

**Violation That Breaks Things**:
```python
# ❌ WRONG - Validation exists but no tests
def _validate_date_range(start_date: date, end_date: date) -> None:
    """Validate date range (no tests!)"""
    if (end_date - start_date).days > 365:
        raise ValueError("Range too large")
    # Untested - could have bugs!

# ❌ WRONG - Only success case tested
def test_validate_date_range():
    _validate_date_range(date(2024,1,1), date(2024,2,1))  # Pass
    # No test for failures!
```

**Correct Implementation**:
```python
# ✅ CORRECT - Validation with comprehensive tests
def _validate_date_range(start_date: date, end_date: date) -> None:
    """Validate date range (365 day maximum)."""
    if not start_date or not end_date:
        return
    if start_date > end_date:
        raise ValueError("start_date must be before end_date")
    if (end_date - start_date).days > 365:
        raise ValueError("Range exceeds 365 days")

# ✅ CORRECT - Comprehensive tests
def test_validate_date_range_valid():
    """Test: valid date range (< 365 days) passes."""
    _validate_date_range(date(2024,1,1), date(2024,2,1))  # Should pass

def test_validate_date_range_exceeds_max():
    """Test: range > 365 days raises ValueError."""
    with pytest.raises(ValueError, match="exceeds 365"):
        _validate_date_range(date(2024,1,1), date(2026,1,1))

def test_validate_date_range_reversed():
    """Test: start > end raises ValueError."""
    with pytest.raises(ValueError, match="before"):
        _validate_date_range(date(2024,2,1), date(2024,1,1))
```

**Pre-Edit Checklist**:
- [ ] Does my new validation have >= 2 tests?
- [ ] Is success case tested?
- [ ] Is failure case tested?
- [ ] Are boundary values tested?
- [ ] Do tests have descriptive names?

**Verification**:
```bash
pytest backend/tests/test_validations.py -v
# Should show: PASSED for all tests

pytest backend/tests/test_validations.py --cov=backend.app.routes --cov-report=term-missing
# Should show: 100% coverage
```

---

## Rule 2: New Endpoints Must Have Route Tests

**Statement**: Every new endpoint MUST have at least 2 tests: success case and error case.

**Violation That Breaks Things**:
```python
# ❌ WRONG - Endpoint exists but no tests
@router.get("/metrics")
async def get_metrics(start_date: date = Query(None)):
    return fetch_metrics(start_date)

# ❌ WRONG - Only success case tested
def test_get_metrics():
    response = client.get("/api/v1/metrics")
    assert response.status_code == 200  # Only happy path
```

**Correct Implementation**:
```python
# ✅ CORRECT - Endpoint with comprehensive tests
@router.get("/metrics")
async def get_metrics(
    start_date: date = Query(None),
    end_date: date = Query(None)
) -> MetricsResponse:
    """Get metrics for date range."""
    _validate_date_range(start_date, end_date)
    return fetch_metrics(start_date, end_date)

# ✅ CORRECT - Comprehensive tests
def test_get_metrics_success():
    """Test: valid metrics request returns 200."""
    response = client.get(
        "/api/v1/metrics",
        params={"start_date": "2024-01-01", "end_date": "2024-02-01"}
    )
    assert response.status_code == 200
    assert "data" in response.json()

def test_get_metrics_invalid_date_range():
    """Test: date range > 365 days returns 422."""
    response = client.get(
        "/api/v1/metrics",
        params={"start_date": "2024-01-01", "end_date": "2026-01-01"}
    )
    assert response.status_code == 422
    assert "detail" in response.json()
```

**Pre-Edit Checklist**:
- [ ] Does my new endpoint have >= 2 tests?
- [ ] Is success case tested (200 OK)?
- [ ] Is error case tested (4xx/5xx)?
- [ ] Do tests have descriptive names?

---

## Rule 3: Tests Must Use Descriptive Names and Docstrings

**Statement**: Every test function MUST have clear name and docstring.

**Violation That Breaks Things**:
```python
# ❌ WRONG - Unclear names and no docstrings
def test_1():
    response = client.get("/api/v1/metrics")
    assert response.status_code == 200

def test_data():
    # Is this testing data exists? Data format? Data values?
    # Unclear!
    r = client.get("/api/v1/metrics")
    assert len(r.json()["data"]) > 0
```

**Correct Implementation**:
```python
# ✅ CORRECT - Clear names and docstrings
def test_get_metrics_success():
    """Test: valid metrics request returns 200 with data."""
    response = client.get(
        "/api/v1/metrics",
        params={"start_date": "2024-01-01", "end_date": "2024-02-01"}
    )
    assert response.status_code == 200
    assert "data" in response.json()

def test_get_metrics_invalid_threshold():
    """Test: threshold > 1 returns 422 with detail message."""
    response = client.get("/api/v1/metrics?threshold=1.5")
    assert response.status_code == 422
    assert "detail" in response.json()
```

---

## Rule 4: Tests Must Be Independent and Repeatable

**Statement**: Each test MUST run independently. No test dependencies or shared state.

**Violation That Breaks Things**:
```python
# ❌ WRONG - Tests are dependent
test_data = None

def test_create_metric():
    global test_data
    response = client.post("/api/v1/metrics", json={"value": 100})
    test_data = response.json()  # Shared state!

def test_read_metric():
    # Depends on previous test running first!
    response = client.get(f"/api/v1/metrics/{test_data['id']}")
    assert response.status_code == 200
```

**Correct Implementation**:
```python
# ✅ CORRECT - Tests are independent
def test_create_metric():
    """Test: Create metric returns 201."""
    response = client.post("/api/v1/metrics", json={"value": 100})
    assert response.status_code == 201
    # Don't store data for other tests to use

def test_read_nonexistent_metric():
    """Test: Read non-existent metric returns 404."""
    # Test doesn't depend on previous tests
    response = client.get("/api/v1/metrics/999")
    assert response.status_code == 404

# ✅ CORRECT - Use fixtures for clean state
@pytest.fixture
def clean_database():
    """Fixture: Clean database before each test."""
    db.clear()
    yield
    db.clear()
```

---

## Rule 5: Frontend Components Must Have Tests for User Interactions

**Statement**: UI components with user interactions MUST have tests.

**Violation That Breaks Things**:
```typescript
// ❌ WRONG - Interactive component with no tests
export function MetricsDashboard() {
    const [filters, setFilters] = useState({ startDate: null });
    return (
        <div>
            <input
                data-testid="start-date"
                onChange={(e) => setFilters({startDate: e.target.value})}
            />
            <button onClick={() => fetchMetrics(filters)}>Search</button>
        </div>
    );  // Component is untested!
}
```

**Correct Implementation**:
```typescript
// ✅ CORRECT - Component with tests
export function MetricsDashboard() {
    const [filters, setFilters] = useState({ startDate: null });
    return (
        <div>
            <input
                data-testid="start-date"
                onChange={(e) => setFilters({...filters, startDate: e.target.value})}
            />
            <button data-testid="search-btn">Search</button>
        </div>
    );
}

// ✅ CORRECT - Component tests
import { render, screen, fireEvent } from "@testing-library/react";

describe("MetricsDashboard", () => {
    test("displays search button", () => {
        render(<MetricsDashboard />);
        expect(screen.getByTestId("search-btn")).toBeInTheDocument();
    });
    
    test("updates start date on input change", () => {
        render(<MetricsDashboard />);
        const input = screen.getByTestId("start-date") as HTMLInputElement;
        fireEvent.change(input, { target: { value: "2024-01-01" } });
        expect(input.value).toBe("2024-01-01");
    });
});
```

---

## Summary: Testing Rules

| Rule | Violation | Fix |
|------|-----------|-----|
| Validation tests | No tests | 2+ tests per validation |
| Endpoint tests | No tests | 2+ tests per endpoint |
| Test naming | Unclear names | Use descriptive names |
| Component tests | Interactive UI untested | Test interactions |
| Test independence | Tests depend on each other | Use fixtures, no globals |

---

**Review Time**: 5 minutes  
**Risk Level**: 🟡 MAINTENANCE - Exceptions documented
