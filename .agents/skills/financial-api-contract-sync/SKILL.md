---
name: financial-api-contract-sync
description: Preserve the financial dashboard contract between FastAPI/Pydantic models and TypeScript consumers. Use when changing API routes, response models, query parameters, financial domain types, fetch parsing, or API versioning.
license: MIT
metadata:
  author: project
  version: "1.0"
---

# Financial API Contract Sync

Keep the backend contract, generated OpenAPI schema, frontend types, and runtime
validation aligned for this repository.

## When to apply

Use this workflow for changes involving:

- `backend/app/routes.py` Pydantic models or `/api/v1` routes
- `frontend/src/lib/financial-types.ts`
- `frontend/src/App.tsx` fetch and response handling
- OpenAPI schemas, query parameters, enums, or API versions
- New endpoint integrations in the dashboard

## Repository invariants

1. Existing `/api/v1/*` contracts remain backward compatible.
2. Backend models are the source of truth for transport types.
3. `FinancialMovement` fields must remain synchronized:
   - `create_date`: ISO date
   - `amount`: positive number
   - `operation_type`: `income | outcome`
   - `category`: `suppliers | sales | operational | administrative | others`
   - `business_type`: `B2B | B2C`
4. Dates remain limited to 365 days and alert thresholds to `0..1`.
5. Frontend code must not trust unvalidated `response.json()` values.
6. Browser requests use the same-origin `/api` path in local development;
   `API_PROXY_TARGET` is server-side Vite configuration only.

## Required workflow

### 1. Inspect the backend source of truth

Read the changed Pydantic models, endpoint decorators, `response_model`, and
`Query` declarations before editing the frontend. Pay special attention to:

- optional versus required fields
- nullable values
- enum literals
- integer, float, date, and string constraints
- default values and query aliases

### 2. Compare the OpenAPI document

Run the API and inspect `/openapi.json`, or generate it through FastAPI's app:

```bash
cd backend
python -c 'import json; from app.main import app; print(json.dumps(app.openapi()))' > /tmp/openapi.json
```

Compare the relevant schema and route operation with the TypeScript consumer.
Do not infer the contract only from Python annotations or mock data.

### 3. Synchronize transport types

Update `frontend/src/lib/financial-types.ts` to match the OpenAPI component
schema. Prefer generating types from OpenAPI in a follow-up toolchain; until
generation is introduced, document and test the manual mapping.

Keep derived frontend types, such as `KPIMetrics` and `MonthlyDataPoint`,
separate from transport types.

### 4. Validate API data at runtime

After fetching JSON, validate:

- arrays and objects are the expected shape
- required properties exist
- enum values are allowed
- monetary amounts are finite and positive
- dates are valid ISO calendar dates
- unexpected successful-response formats fail explicitly

Never use a bare type assertion to convert arbitrary JSON into an API model.

### 5. Test both sides of the boundary

Backend:

```bash
cd backend
pytest tests/
```

Frontend:

```bash
cd frontend
npm run test
npm run build
```

When a response model changes, add a frontend test for:

- one valid response
- one malformed or out-of-range response
- each newly added enum or required field

For route changes, test the generated OpenAPI path, response schema, query
constraints, and representative `200` and validation-error responses.

## Review checklist

- [ ] Backend schema and frontend transport type use the same field names.
- [ ] Literal unions exactly match OpenAPI enums.
- [ ] Nullable fields are represented as nullable or optional, not both by habit.
- [ ] Dates and monetary constraints match in both layers.
- [ ] Runtime parsing rejects malformed successful responses.
- [ ] Existing `/api/v1` clients retain compatibility.
- [ ] `VITE_API_BASE_URL` and `API_PROXY_TARGET` keep their public/server roles.
- [ ] Backend tests, frontend tests, and frontend build pass.

## Escalation

If a required contract change breaks `/api/v1`, stop and propose an additive
v1 change or a versioned v2 route. Update backend and frontend together rather
than weakening either side's validation to make the build pass.
