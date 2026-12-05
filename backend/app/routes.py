from __future__ import annotations

import random
from collections import defaultdict
from datetime import date, timedelta
from typing import Literal

from fastapi import APIRouter, Query, HTTPException
from pydantic import BaseModel, Field

OperationType = Literal["income", "outcome"]
Category = Literal["suppliers", "sales",
                   "operational", "administrative", "others"]
BusinessType = Literal["B2B", "B2C"]
GroupBy = Literal["day", "week", "month"]

OUTCOME_CATEGORIES = ["suppliers", "operational", "administrative", "others"]
MAX_DAYS_RANGE = 365
API_VERSION = "1.0.0"

router = APIRouter()


class FinancialMovement(BaseModel):
    create_date: date
    amount: float = Field(..., gt=0, description="Amount must be positive")
    operation_type: OperationType
    category: Category
    business_type: BusinessType


class MetricsFacets(BaseModel):
    operation_types: list[OperationType]
    business_types: list[BusinessType]
    categories: list[Category]
    min_date: date
    max_date: date


class MetricsSummaryItem(BaseModel):
    period: str
    income: float
    outcome: float
    net: float


class TopCategoryItem(BaseModel):
    category: Category
    operation_type: OperationType
    total_amount: float


class MetricsComparison(BaseModel):
    current_period: float
    previous_period: float
    delta_abs: float
    delta_pct: float | None


class MetricsAlert(BaseModel):
    period: str
    outcome_total: float
    baseline_average: float
    increase_ratio: float


def _validate_date_range(start_date: date | None, end_date: date | None) -> None:
    """Validate date range parameters."""
    if start_date and end_date and start_date > end_date:
        raise ValueError("start_date must be <= end_date")
    if start_date and end_date:
        delta = (end_date - start_date).days
        if delta > MAX_DAYS_RANGE:
            raise ValueError(f"Date range cannot exceed {MAX_DAYS_RANGE} days")


def _year_for_month(month: int, today: date) -> int:
    if month < today.month:
        return today.year
    return today.year - 1


def _build_movement(month: int, income_probability: float, today: date) -> FinancialMovement:
    operation_type: OperationType = "income" if random.random(
    ) < income_probability else "outcome"
    movement_day = random.randint(1, 28)
    movement_date = date(_year_for_month(month, today), month, movement_day)
    business_type: BusinessType = "B2B" if random.random() < 0.55 else "B2C"

    if operation_type == "income":
        category: Category = "sales" if random.random() < 0.9 else "others"
        amount = round(random.uniform(800, 12000), 2)
    else:
        category = random.choice(OUTCOME_CATEGORIES)
        amount = round(random.uniform(500, 9000), 2)

    return FinancialMovement(
        create_date=movement_date,
        amount=amount,
        operation_type=operation_type,
        category=category,
        business_type=business_type,
    )


def generate_mock_movements(seed: int | None = None) -> list[FinancialMovement]:
    if seed is not None:
        random.seed(seed)
    today = date.today()
    movements: list[FinancialMovement] = []
    for month in range(1, 13):
        income_probability = random.uniform(0.45, 0.7)
        for _ in range(30):
            movements.append(_build_movement(month, income_probability, today))
    movements.sort(key=lambda item: item.create_date)
    return movements


def filter_movements_by_date(
    movements: list[FinancialMovement],
    start_date: date | None,
    end_date: date | None,
) -> list[FinancialMovement]:
    if start_date is None and end_date is None:
        return movements

    filtered = movements
    if start_date is not None:
        filtered = [
            movement for movement in filtered if movement.create_date >= start_date]
    if end_date is not None:
        filtered = [
            movement for movement in filtered if movement.create_date <= end_date]
    return filtered


def filter_movements(
    movements: list[FinancialMovement],
    start_date: date | None,
    end_date: date | None,
    category: Category | None,
    operation_type: OperationType | None,
) -> list[FinancialMovement]:
    filtered = filter_movements_by_date(movements, start_date, end_date)
    if category is not None:
        filtered = [
            movement for movement in filtered if movement.category == category
        ]
    if operation_type is not None:
        filtered = [
            movement
            for movement in filtered
            if movement.operation_type == operation_type
        ]
    return filtered


def ensure_chronological_order(movements: list[FinancialMovement]) -> list[FinancialMovement]:
    return sorted(movements, key=lambda item: item.create_date)


def build_metrics_facets(movements: list[FinancialMovement]) -> MetricsFacets:
    ordered = ensure_chronological_order(movements)
    if not ordered:
        raise ValueError("No movements available for facets")
    return MetricsFacets(
        operation_types=sorted({item.operation_type for item in ordered}),
        business_types=sorted({item.business_type for item in ordered}),
        categories=sorted({item.category for item in ordered}),
        min_date=ordered[0].create_date,
        max_date=ordered[-1].create_date,
    )


def summarize_movements(
    movements: list[FinancialMovement],
    group_by: GroupBy,
) -> list[MetricsSummaryItem]:
    summary_map: dict[str, dict[str, float]] = defaultdict(
        lambda: {"income": 0.0, "outcome": 0.0}
    )
    for movement in movements:
        if group_by == "day":
            key = movement.create_date.isoformat()
        elif group_by == "week":
            iso_year, iso_week, _ = movement.create_date.isocalendar()
            key = f"{iso_year}-W{iso_week:02d}"
        else:
            key = movement.create_date.strftime("%Y-%m")

        summary_map[key][movement.operation_type] += movement.amount

    return [
        MetricsSummaryItem(
            period=period,
            income=round(values["income"], 2),
            outcome=round(values["outcome"], 2),
            net=round(values["income"] - values["outcome"], 2),
        )
        for period, values in sorted(summary_map.items(), key=lambda item: item[0])
    ]


def build_top_categories(
    movements: list[FinancialMovement],
    operation_type: OperationType,
    limit: int,
) -> list[TopCategoryItem]:
    totals: dict[Category, float] = defaultdict(float)
    for movement in movements:
        if movement.operation_type == operation_type:
            totals[movement.category] += movement.amount

    ordered = sorted(totals.items(), key=lambda item: item[1], reverse=True)
    return [
        TopCategoryItem(
            category=category,
            operation_type=operation_type,
            total_amount=round(total_amount, 2),
        )
        for category, total_amount in ordered[:limit]
    ]


def calculate_net_value(movements: list[FinancialMovement]) -> float:
    income = sum(
        item.amount for item in movements if item.operation_type == "income")
    outcome = sum(
        item.amount for item in movements if item.operation_type == "outcome")
    return round(income - outcome, 2)


def detect_outcome_alerts(
    summary: list[MetricsSummaryItem],
    threshold: float,
) -> list[MetricsAlert]:
    alerts: list[MetricsAlert] = []
    historical_outcomes: list[float] = []
    for item in summary:
        if historical_outcomes:
            baseline = sum(historical_outcomes) / len(historical_outcomes)
            if baseline > 0:
                increase_ratio = (item.outcome - baseline) / baseline
                if increase_ratio > threshold:
                    alerts.append(
                        MetricsAlert(
                            period=item.period,
                            outcome_total=round(item.outcome, 2),
                            baseline_average=round(baseline, 2),
                            increase_ratio=round(increase_ratio, 4),
                        )
                    )
        historical_outcomes.append(item.outcome)
    return alerts


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "version": API_VERSION}


@router.get("/metrics", response_model=list[FinancialMovement])
def get_metrics(
    start_date: date | None = Query(default=None, description="Start date (YYYY-MM-DD)"),
    end_date: date | None = Query(default=None, description="End date (YYYY-MM-DD)"),
    category: Category | None = Query(default=None, description="Filter by category"),
    operation_type: OperationType | None = Query(default=None, description="Filter by operation type"),
) -> list[FinancialMovement]:
    """Get financial movements with optional filters."""
    try:
        _validate_date_range(start_date, end_date)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    
    movements = generate_mock_movements(seed=42)
    filtered = filter_movements(
        movements, start_date, end_date, category, operation_type
    )
    return ensure_chronological_order(filtered)


@router.get("/metrics/facets", response_model=MetricsFacets)
def get_metrics_facets() -> MetricsFacets:
    """Get available filter options (categories, types, date range)."""
    try:
        movements = generate_mock_movements(seed=42)
        return build_metrics_facets(movements)
    except ValueError as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/metrics/summary", response_model=list[MetricsSummaryItem])
def get_metrics_summary(
    group_by: GroupBy = Query(default="month", description="Group by period: day, week, or month"),
    start_date: date | None = Query(default=None, description="Start date (YYYY-MM-DD)"),
    end_date: date | None = Query(default=None, description="End date (YYYY-MM-DD)"),
    category: Category | None = Query(default=None, description="Filter by category"),
    operation_type: OperationType | None = Query(default=None, description="Filter by operation type"),
    business_type: BusinessType | None = Query(default=None, description="Filter by business type"),
) -> list[MetricsSummaryItem]:
    """Get metrics summary aggregated by period."""
    try:
        _validate_date_range(start_date, end_date)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    
    movements = generate_mock_movements(seed=42)
    if business_type is not None:
        movements = [
            item for item in movements if item.business_type == business_type]
    filtered = filter_movements(
        movements, start_date, end_date, category, operation_type
    )
    return summarize_movements(filtered, group_by)


@router.get("/metrics/categories/top", response_model=list[TopCategoryItem])
def get_top_categories(
    operation_type: OperationType = Query(default="outcome", description="Operation type: income or outcome"),
    limit: int = Query(default=5, ge=1, le=20, description="Max number of categories (1-20)"),
    start_date: date | None = Query(default=None, description="Start date (YYYY-MM-DD)"),
    end_date: date | None = Query(default=None, description="End date (YYYY-MM-DD)"),
    business_type: BusinessType | None = Query(default=None, description="Filter by business type"),
) -> list[TopCategoryItem]:
    """Get top categories by amount for a given operation type."""
    try:
        _validate_date_range(start_date, end_date)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    
    movements = generate_mock_movements(seed=42)
    if business_type is not None:
        movements = [
            item for item in movements if item.business_type == business_type]
    filtered = filter_movements(
        movements, start_date, end_date, category=None, operation_type=operation_type
    )
    return build_top_categories(filtered, operation_type, limit)


@router.get("/metrics/comparison", response_model=MetricsComparison)
def get_metrics_comparison(
    start_date: date = Query(..., description="Start date of current period (YYYY-MM-DD)"),
    end_date: date = Query(..., description="End date of current period (YYYY-MM-DD)"),
    business_type: BusinessType | None = Query(default=None, description="Filter by business type"),
) -> MetricsComparison:
    """Compare metrics for current period vs previous period of same duration."""
    try:
        _validate_date_range(start_date, end_date)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    
    movements = generate_mock_movements(seed=42)
    if business_type is not None:
        movements = [
            item for item in movements if item.business_type == business_type]

    current_movements = filter_movements(
        movements, start_date, end_date, category=None, operation_type=None
    )
    current_net = calculate_net_value(current_movements)

    duration = end_date - start_date
    previous_end = start_date - timedelta(days=1)
    previous_start = previous_end - duration
    previous_movements = filter_movements(
        movements, previous_start, previous_end, category=None, operation_type=None
    )
    previous_net = calculate_net_value(previous_movements)

    delta_abs = round(current_net - previous_net, 2)
    delta_pct = None
    if previous_net != 0:
        delta_pct = round((delta_abs / abs(previous_net)) * 100, 2)

    return MetricsComparison(
        current_period=current_net,
        previous_period=previous_net,
        delta_abs=delta_abs,
        delta_pct=delta_pct,
    )


@router.get("/metrics/alerts", response_model=list[MetricsAlert])
def get_metrics_alerts(
    threshold: float = Query(default=0.3, ge=0, le=1, description="Alert threshold (0-1)"),
    group_by: GroupBy = Query(default="month", description="Group by period: day, week, or month"),
    start_date: date | None = Query(default=None, description="Start date (YYYY-MM-DD)"),
    end_date: date | None = Query(default=None, description="End date (YYYY-MM-DD)"),
    business_type: BusinessType | None = Query(default=None, description="Filter by business type"),
) -> list[MetricsAlert]:
    """Detect anomalies in expenses that exceed threshold vs baseline."""
    try:
        _validate_date_range(start_date, end_date)
        if not (0 <= threshold <= 1):
            raise ValueError("threshold must be between 0 and 1")
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    
    movements = generate_mock_movements(seed=42)
    if business_type is not None:
        movements = [
            item for item in movements if item.business_type == business_type]

    filtered = filter_movements(
        movements, start_date, end_date, category=None, operation_type=None
    )
    summary = summarize_movements(filtered, group_by)
    return detect_outcome_alerts(summary, threshold)


@router.get("/metrics/b2b", response_model=list[FinancialMovement])
def get_b2b_metrics(
    start_date: date | None = Query(default=None, description="Start date (YYYY-MM-DD)"),
    end_date: date | None = Query(default=None, description="End date (YYYY-MM-DD)"),
    category: Category | None = Query(default=None, description="Filter by category"),
    operation_type: OperationType | None = Query(default=None, description="Filter by operation type"),
) -> list[FinancialMovement]:
    """Get B2B metrics only."""
    try:
        _validate_date_range(start_date, end_date)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    
    movements = [
        movement for movement in generate_mock_movements(seed=42) if movement.business_type == "B2B"
    ]
    filtered = filter_movements(
        movements, start_date, end_date, category, operation_type
    )
    return ensure_chronological_order(filtered)


@router.get("/metrics/b2c", response_model=list[FinancialMovement])
def get_b2c_metrics(
    start_date: date | None = Query(default=None, description="Start date (YYYY-MM-DD)"),
    end_date: date | None = Query(default=None, description="End date (YYYY-MM-DD)"),
    category: Category | None = Query(default=None, description="Filter by category"),
    operation_type: OperationType | None = Query(default=None, description="Filter by operation type"),
) -> list[FinancialMovement]:
    """Get B2C metrics only."""
    try:
        _validate_date_range(start_date, end_date)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    
    movements = [
        movement for movement in generate_mock_movements(seed=42) if movement.business_type == "B2C"
    ]
    filtered = filter_movements(
        movements, start_date, end_date, category, operation_type
    )
    return ensure_chronological_order(filtered)
