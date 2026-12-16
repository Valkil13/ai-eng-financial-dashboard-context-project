# Agent Rules Deployment

**Status**: ✅ ACTIVE  
**Version**: 1.0.0  
**Deployed**: 2026-12-05  
**Commit**: 587baf3

## Overview

A comprehensive framework of 25+ enforceable agent rules protecting the Financial Dashboard from security vulnerabilities, breaking changes, and code quality degradation.

**Location**: `.agents/rules/`  
**Size**: 1,265 lines across 6 files  
**Coverage**: 100+ code examples | 50+ verification commands | 25+ pre-edit checklists

## Rule Categories & Severity

### 🔴 CRITICAL Security Rules (6 rules)
**File**: `.agents/rules/01-critical-security.md`  
**Policy**: No exceptions

1. **CORS Configuration** - Must use environment variables, never `["*"]`
2. **Debugpy Deployment** - Conditional on ENVIRONMENT only, never in production
3. **HTTP Methods** - Restricted to GET/OPTIONS, no wildcard methods
4. **API Version Endpoints** - v1 endpoints are immutable, breaking changes require v2
5. **API Prefix** - All endpoints must have `/api/v1/` prefix
6. **Error Responses** - Standardized error format with status codes

**Key Protections**:
- ✅ CORS: `allow_origins = [os.getenv("CORS_ALLOWED_ORIGINS")]`
- ❌ NEVER: `allow_origins = ["*"]`
- ✅ Debugpy: `if ENVIRONMENT == "development": debugpy.listen(...)`
- ❌ NEVER: debugpy in production deployment

### 🟠 IMPORTANT API Rules (6 rules)
**File**: `.agents/rules/02-api-standards.md`  
**Policy**: Very rare exceptions

1. **JSON Response Format** - Consistent format across all endpoints
2. **Endpoint Docstrings** - Comprehensive OpenAPI documentation
3. **Parameter Descriptions** - Query parameters must have descriptions
4. **Breaking Changes** - Major changes require version bump
5. **Resource-Based Naming** - REST naming conventions (not action-based)
6. **Swagger Documentation** - Automatic documentation generation

**Key Patterns**:
- ✅ `/api/v1/metrics` (resource-based)
- ❌ `/api/v1/getMetrics` (action-based)
- ✅ Versioning: v1 → v2 (breaking changes)
- ❌ NEVER: change v1 contract

### 🟠 IMPORTANT Validation Rules (6 rules)
**File**: `.agents/rules/03-validation-ranges.md`  
**Policy**: Very rare exceptions

1. **Date Ranges** - Maximum 365 days (DoS prevention)
2. **Threshold Values** - Must be 0 ≤ x ≤ 1 (percentage: 0-100%)
3. **Monetary Amounts** - Must be > 0 (never ≤ 0)
4. **Comparison Ranges** - Validated before comparison operations
5. **New Parameters** - All new parameters must have validation (ge=, le=, etc.)
6. **Validation Timing** - Validate BEFORE database query, not after

**Key Rules**:
- ✅ `start_date` to `end_date`: ≤ 365 days
- ❌ NEVER: unlimited date ranges
- ✅ `threshold: float = Query(..., ge=0, le=1)`
- ❌ NEVER: unvalidated thresholds
- ✅ `amount: float = Query(..., gt=0)`
- ❌ NEVER: allow amount ≤ 0

### 🟡 MAINTENANCE Code Organization (5 rules)
**File**: `.agents/rules/04-code-organization.md`  
**Policy**: Exceptions documented

1. **File Organization**
   - `main.py` = configuration, middleware, app initialization only
   - `routes.py` = all endpoints and their validation
   - `tests/` = all test files
   - Service/data files in separate modules

2. **Python Naming** - `snake_case` for functions, variables, modules
3. **TypeScript Naming** - `camelCase` for functions/variables, `PascalCase` for components/classes
4. **Path Aliases** - Frontend uses `@/*` path aliases
5. **Comments** - Explain WHY, not WHAT (code should be self-documenting)

**Examples**:
- ✅ `get_financial_metrics()` (Python)
- ❌ `getFinancialMetrics()` (Python)
- ✅ `calculateProfit()` (TypeScript)
- ❌ `calculate_profit()` (TypeScript)

### 🟡 MAINTENANCE Testing (5 rules)
**File**: `.agents/rules/05-testing-coverage.md`  
**Policy**: Exceptions documented

1. **Validation Tests** - 2+ tests per validation rule
   - Test boundary conditions (min, max, invalid)
   - Test error messages

2. **Endpoint Tests** - 2+ tests per endpoint
   - Test success path
   - Test error handling

3. **Test Naming** - `test_<function>_<case>` with descriptive docstrings
4. **Component Tests** - Frontend interactions tested
5. **Test Independence** - Tests run in any order, no shared state

**Example Test Pattern**:
```python
def test_date_range_max_365_days_valid():
    """Test that 365-day range is accepted."""
    response = client.get("/api/v1/metrics?start_date=2026-01-01&end_date=2026-12-31")
    assert response.status_code == 200

def test_date_range_exceeds_365_days_rejected():
    """Test that >365-day range is rejected with 422."""
    response = client.get("/api/v1/metrics?start_date=2025-01-01&end_date=2026-12-31")
    assert response.status_code == 422
```

## How Agents Use These Rules

### Before Editing Critical Areas

**Critical Areas** (MUST review rules):
- CORS configuration
- Dockerfile or deployment config
- `/api/v1/*` endpoints
- Input validation logic
- Test files

### Pre-Edit Checklist

1. ✅ Read `.agents/rules/README.md` for navigation
2. ✅ Read relevant rule file (01-05 based on what you're editing)
3. ✅ Review "Violations That Break Things" section
4. ✅ Check "Pre-Edit Checklist" for your type of change
5. ✅ Run "Verification Commands" locally
6. ✅ Test in Docker Compose before commit
7. ✅ Update CHANGELOG.md if public API changed

### Verification Commands

**Security Rules**: Check CORS, Debugpy, HTTP methods
```bash
# CORS check
curl -H "Origin: http://unauthorized.com" -v http://localhost:8000/health

# Debugpy check (should NOT be in Dockerfile for production)
grep -r "debugpy" backend/Dockerfile

# HTTP methods check
curl -X POST http://localhost:8000/api/v1/metrics  # Should fail with 405
```

**API Rules**: Check documentation and versioning
```bash
# Check Swagger docs exist
curl http://localhost:8000/docs

# Check endpoints are versioned
curl http://localhost:8000/api/v1/metrics | python -m json.tool
```

**Validation Rules**: Test boundary conditions
```bash
# Date range validation
pytest backend/tests/test_validation.py -v -k "date_range"

# Threshold validation
pytest backend/tests/test_validation.py -v -k "threshold"

# Amount validation
pytest backend/tests/test_validation.py -v -k "amount"
```

**Testing**: Verify test coverage
```bash
# Run all tests
pytest backend/tests/ -v

# Check test naming
grep -r "^def test_" backend/tests/ | head -20
```

## Key Protections Summary

| Vulnerability | Rule | Protection |
|---|---|---|
| CORS bypass | CRITICAL #1 | Environment variable enforcement |
| Exposed debugpy | CRITICAL #2 | Conditional deployment only |
| Unauthorized HTTP methods | CRITICAL #3 | GET/OPTIONS whitelist |
| Breaking API changes | CRITICAL #4 | v1 immutable, v2 for changes |
| DoS via large date ranges | IMPORTANT #1 | ≤365 days enforced |
| Invalid percentage values | IMPORTANT #2 | 0 ≤ threshold ≤ 1 |
| Negative amounts | IMPORTANT #3 | amount > 0 enforced |
| Unvalidated inputs | IMPORTANT #5 | ge=/le= on all parameters |
| Missing documentation | IMPORTANT #6 | Swagger generation required |
| Untested validation | MAINTENANCE #1 | 2+ tests per validation |
| Untested endpoints | MAINTENANCE #2 | 2+ tests per endpoint |
| Code disorganization | MAINTENANCE #3-5 | Strict file/naming structure |

## Related Files

- **`.agents/rules/README.md`** - Quick start guide and index
- **`.agents/rules/01-critical-security.md`** - Detailed security rules
- **`.agents/rules/02-api-standards.md`** - Detailed API rules
- **`.agents/rules/03-validation-ranges.md`** - Detailed validation rules
- **`.agents/rules/04-code-organization.md`** - Detailed code organization rules
- **`.agents/rules/05-testing-coverage.md`** - Detailed testing rules
- **`CONVENTIONS_AND_RISKS.md`** - Full context and reasoning (13.3 KB)
- **`VERIFICATION.md`** - 70-item verification checklist

## Deployment Notes

- **Commit**: 587baf3 "refactor: replace auto-generated rules with comprehensive detailed rules"
- **Staged**: Yes, fully committed to main branch
- **Status**: ✅ Active and enforced for all future agent edits
- **Last Updated**: 2026-12-05

## Skills Layer Added

**Last reviewed**: 2026-12-16

The project now supplements the enforceable rules with `.agents/skills/`:

| Skill | Scope |
|---|---|
| `vercel-react-best-practices` | React/Vite performance and bundle guidance. |
| `accessibility` | WCAG 2.2 audit and remediation workflow. |
| `performance` | Evidence-led browser performance measurement. |
| `financial-api-contract-sync` | Project-specific OpenAPI/Pydantic/TypeScript synchronization. |
| `gws-forms` | Optional Google Forms CLI workflows; requires external `gws` setup. |

External skills are pinned in `skills-lock.json`. The inherited
`financial-api-contract-sync` skill is not interchangeable with community
guidance: it protects this repository's `/api/v1` compatibility, financial
domain constraints, and runtime response validation.

## Maintenance

### When to Update Rules

Update rules when:
1. New vulnerability discovered
2. Breaking change required (new major version)
3. New validation requirement needed
4. Code organization needs update
5. Testing requirements change

### How to Update Rules

1. Update relevant rule file in `.agents/rules/`
2. Add verification commands if testing changed
3. Update this file with changes
4. Commit with message: `docs: update agent rules for <reason>`
5. Update CHANGELOG.md with version bump

## Future Enhancements

Potential additional rule categories:
- Logging rules (what to log, log levels, sensitive data)
- Deployment rules (environment-specific behavior)
- Performance rules (caching, query optimization)
- Error handling rules (custom exceptions, error recovery)
- Database rules (if persistence added later)
- Authentication/authorization rules (if security model changes)

---

**This framework ensures all future agent edits maintain security, API stability, and code quality.** ✅
