# Project Overview

## Purpose

This repository contains a full-stack financial metrics dashboard. It demonstrates a React dashboard backed by a FastAPI service that generates deterministic mock financial movements and exposes filtering, aggregation, comparison, and alert endpoints.

The product is currently a visualization and API prototype. It does not persist transactions, authenticate users, or connect to an external financial system.

## Main user flow

1. The frontend requests `GET /api/v1/metrics`.
2. The backend returns deterministic mock `FinancialMovement` records.
3. The frontend validates the response shape at runtime.
4. The frontend calculates KPI totals and monthly chart data.
5. The dashboard renders loading placeholders, KPI cards, accessible income/outcome charts, and error or empty states.

## Repository structure

| Area | Responsibility |
|---|---|
| `frontend/` | React dashboard, UI components, TypeScript domain types, calculations, and Vitest tests. |
| `backend/` | FastAPI application, Pydantic models, mock-data generation, business calculations, validation, and pytest tests. |
| `.agents/rules/` | Repository-specific instructions for agents, including architecture, security, contracts, and testing. |
| `.agents/skills/` | Community web-quality skills plus the inherited `financial-api-contract-sync` workflow. |
| `memory-bank/` | Durable context about the project architecture, technology, and current state. |
| `skills-lock.json` | Pinned source commits and hashes for externally installed skills. |
| Root documentation | Setup, migration, security, verification, conventions, and change history. |
| `docker-compose.yml` | Local development orchestration for frontend and backend. |

## Architecture

```text
React 19 + TypeScript
        |
        | /api/v1/metrics through Vite proxy
        v
FastAPI router (/api/v1)
        |
        v
Pydantic models + mock generation + filters + aggregations
```

The backend router is included with `/api/v1` in `backend/app/main.py`. Additional endpoints provide health, facets, summaries, top categories, period comparison, anomaly alerts, and B2B/B2C views.

## Core domain

A financial movement contains:

- an ISO date,
- a positive amount,
- `income` or `outcome`,
- a category,
- and `B2B` or `B2C` business type.

Important derived values include net profit, profit percentage, grouped income/outcome totals, previous-period deltas, and outcome anomaly ratios.

## Operational constraints

- API v1 contracts must remain backward compatible.
- Date ranges are limited to 365 days.
- Alert thresholds use the range 0–1.
- Monetary movement amounts are strictly positive.
- CORS, methods, and debugger exposure are environment-sensitive security boundaries.
- Backend and frontend types must remain synchronized.

Consult `.agents/rules/README.md` before changing implementation files.

