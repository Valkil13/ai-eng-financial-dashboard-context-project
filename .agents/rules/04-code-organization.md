# 🟡 Code Organization and Naming Conventions

**Priority**: MAINTENANCE (🟡)  
**Last Updated**: 2026-12-05  
**Applies To**: File organization, naming conventions, imports, code structure

---

## Rule 1: Backend Code Must Be Organized by Function

**Statement**: Backend code MUST follow strict organization: config in main.py, endpoints in routes.py, tests in tests/.

**Violation That Breaks Things**:
```
# ❌ WRONG - Disorganized
backend/
├── app.py                 # Everything mixed
├── config.py              # Another config file
└── test_app.py            # Test in wrong place

# ❌ WRONG - Logic in main.py
backend/app/main.py:
    # 100 lines of configuration
    # 50 lines of endpoints (should be in routes.py)
    # 30 lines of validation (should be in routes.py)
```

**Correct Implementation**:
```
# ✅ CORRECT - Well-organized
backend/
├── app/
│   ├── __init__.py
│   ├── main.py           # Configuration + middleware only
│   ├── routes.py         # All endpoints + validation
│   └── models.py         # Pydantic models (if many)
└── tests/
    ├── conftest.py       # Pytest fixtures
    ├── test_routes.py    # Route/endpoint tests
    └── test_validations.py  # Validation logic tests

# ✅ CORRECT - main.py organization
# Lines 1-20:   Imports + environment variables
# Lines 21-45:  CORS middleware + error handlers
# Lines 46-50:  Router include with prefix
```

**Pre-Edit Checklist**:
- [ ] Is configuration in main.py (not scattered)?
- [ ] Are endpoints in routes.py (not in main.py)?
- [ ] Are validation functions in routes.py?
- [ ] Are tests in tests/ directory?

---

## Rule 2: Python Code Must Use snake_case for Functions and Variables

**Statement**: Python functions, variables, and modules MUST use snake_case, never camelCase.

**Violation That Breaks Things**:
```python
# ❌ WRONG - camelCase (JavaScript style)
def getMetrics(startDate, endDate):
    validatedData = validateInput(startDate, endDate)
    return formatResponse(validatedData)

class metricData(BaseModel):
    metricValue: float
```

**Correct Implementation**:
```python
# ✅ CORRECT - snake_case throughout
def get_metrics(start_date: date, end_date: date) -> MetricsResponse:
    validated_data = validate_input(start_date, end_date)
    return format_response(validated_data)

class MetricData(BaseModel):  # Class names: PascalCase
    metric_value: float  # Field names: snake_case

MAX_DAYS_RANGE = 365  # Constants: UPPER_SNAKE_CASE
```

**Verification**:
```bash
# Check for camelCase in Python
grep -r "def [a-z]*[A-Z]" backend/app/
# Should return: (empty - no matches)

npm run lint --prefix backend
# Should show: 0 errors
```

---

## Rule 3: TypeScript Code Must Use camelCase for Variables and PascalCase for Types

**Statement**: TypeScript functions and variables use camelCase, types/interfaces use PascalCase.

**Violation That Breaks Things**:
```typescript
// ❌ WRONG - Inconsistent
function GetMetrics(start_date: string): metricResponse {
    const validated_data = validateInput(start_date);
    return formatResponse(validated_data);
}

interface metric_response {  // snake_case - wrong!
    value: number;
}
```

**Correct Implementation**:
```typescript
// ✅ CORRECT - camelCase for functions/variables, PascalCase for types
function getMetrics(startDate: string): MetricResponse {
    const validatedData = validateInput(startDate);
    return formatResponse(validatedData);
}

interface MetricResponse {  // PascalCase
    value: number;
    timestamp: string;
}

const API_ENDPOINT = "/api/v1/metrics";  // Constants: UPPER_SNAKE_CASE
```

---

## Rule 4: Frontend Code Must Use Path Aliases for Imports

**Statement**: Frontend imports MUST use `@/` alias, never relative paths like `../../../`.

**Violation That Breaks Things**:
```typescript
// ❌ WRONG - Relative imports (fragile)
import { getMetrics } from "../../../api/client";
import { useMetrics } from "../../hooks/useMetrics";

// ❌ WRONG - Mix of relative and absolute
import { getMetrics } from "@/api/client";      // Alias
import { useMetrics } from "../../hooks/useMetrics";  // Relative (mixed!)
```

**Correct Implementation**:
```typescript
// ✅ CORRECT - All imports use @/
import { getMetrics } from "@/api/client";
import { useMetrics } from "@/hooks/useMetrics";
import { MetricData } from "@/types/metrics";

// ✅ CORRECT - Defined in tsconfig.json
// { "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }
```

**Verification**:
```bash
# Check for relative imports
grep -r 'from ["\']\.\./' frontend/src/
# Should return: (empty - no matches)

npm run lint --prefix frontend
# Should show: 0 errors
```

---

## Rule 5: Comments Should Explain Why, Not What

**Statement**: Code should be self-explanatory. Comments explain non-obvious decisions, not restate code.

**Violation That Breaks Things**:
```python
# ❌ WRONG - Comments restate obvious code
def get_metrics(start_date: date, end_date: date):
    # Validate the date range
    _validate_date_range(start_date, end_date)
    
    # Set the maximum days to 365
    MAX_DAYS_RANGE = 365
    
    # Loop through metrics
    for metric in metrics:
        # Append metric to list
        result.append(metric)
```

**Correct Implementation**:
```python
# ✅ CORRECT - Comments explain why
def get_metrics(start_date: date, end_date: date):
    # Limit to 365 days to prevent DoS attacks with massive date ranges
    _validate_date_range(start_date, end_date)

def calculate_comparison(current: MetricData, previous: MetricData):
    """Calculate year-over-year comparison."""
    # We use percentage change instead of absolute difference
    # because it's more meaningful for different magnitudes
    percentage_change = (current.value - previous.value) / previous.value
    return ComparisonResult(percentage_change)
```

---

## Summary: Code Organization

| Rule | Violation | Fix |
|------|-----------|-----|
| File organization | Config/routes/tests mixed | Config→main.py, endpoints→routes.py |
| Python naming | camelCase in Python | Use snake_case |
| TypeScript naming | snake_case in TypeScript | Use camelCase |
| Path aliases | Relative imports | Use @/* imports |
| Comments | Restate code | Explain why, not what |

---

**Review Time**: 5 minutes  
**Risk Level**: 🟡 MAINTENANCE - Exceptions documented
