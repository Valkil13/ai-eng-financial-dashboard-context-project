"""
Tests para validaciones de seguridad en backend.
"""
import pytest
from datetime import date, timedelta
from app.routes import _validate_date_range, generate_mock_movements, filter_movements
from app.routes import OperationType, Category


def test_validate_date_range_valid():
    """Rango válido debe pasar."""
    start = date(2024, 1, 1)
    end = date(2024, 12, 31)
    _validate_date_range(start, end)  # No debe lanzar excepción


def test_validate_date_range_inverted():
    """Start > End debe fallar."""
    with pytest.raises(ValueError, match="start_date must be <= end_date"):
        _validate_date_range(date(2024, 12, 31), date(2024, 1, 1))


def test_validate_date_range_exceeds_limit():
    """Rango > 365 días debe fallar."""
    start = date(2020, 1, 1)
    end = date(2025, 12, 31)
    with pytest.raises(ValueError, match="Date range cannot exceed 365 days"):
        _validate_date_range(start, end)


def test_validate_date_range_exactly_365_days():
    """Rango de exactamente 365 días debe pasar."""
    start = date(2024, 1, 1)
    end = date(2024, 12, 31)
    _validate_date_range(start, end)  # No debe lanzar excepción


def test_validate_date_range_none_values():
    """None values deben pasar (sin restricción)."""
    _validate_date_range(None, None)
    _validate_date_range(date(2024, 1, 1), None)
    _validate_date_range(None, date(2024, 12, 31))


def test_generate_mock_movements_seed():
    """Mismo seed debe generar datos idénticos."""
    movements1 = generate_mock_movements(seed=42)
    movements2 = generate_mock_movements(seed=42)
    
    assert len(movements1) == len(movements2)
    assert movements1[0].create_date == movements2[0].create_date
    assert movements1[0].amount == movements2[0].amount


def test_generate_mock_movements_all_positive():
    """Todos los montos deben ser positivos."""
    movements = generate_mock_movements(seed=42)
    for movement in movements:
        assert movement.amount > 0, f"Monto negativo encontrado: {movement.amount}"


def test_generate_mock_movements_valid_types():
    """Todos los movimientos deben tener tipos válidos."""
    movements = generate_mock_movements(seed=42)
    valid_operations = {"income", "outcome"}
    valid_categories = {"suppliers", "sales", "operational", "administrative", "others"}
    valid_business = {"B2B", "B2C"}
    
    for movement in movements:
        assert movement.operation_type in valid_operations
        assert movement.category in valid_categories
        assert movement.business_type in valid_business


def test_filter_movements_by_date():
    """Filtrado por fecha debe funcionar."""
    movements = generate_mock_movements(seed=42)
    start = date(2024, 6, 1)
    end = date(2024, 6, 30)
    
    filtered = filter_movements(movements, start, end, None, None)
    
    for movement in filtered:
        assert start <= movement.create_date <= end


def test_filter_movements_by_category():
    """Filtrado por categoría debe funcionar."""
    movements = generate_mock_movements(seed=42)
    category = "sales"
    
    filtered = filter_movements(movements, None, None, category, None)
    
    for movement in filtered:
        assert movement.category == category


def test_filter_movements_by_operation_type():
    """Filtrado por tipo de operación debe funcionar."""
    movements = generate_mock_movements(seed=42)
    op_type: OperationType = "income"
    
    filtered = filter_movements(movements, None, None, None, op_type)
    
    for movement in filtered:
        assert movement.operation_type == op_type


def test_filter_movements_combined():
    """Filtrados combinados deben funcionar."""
    movements = generate_mock_movements(seed=42)
    start = date(2024, 1, 1)
    end = date(2024, 12, 31)
    category = "sales"
    op_type: OperationType = "income"
    
    filtered = filter_movements(movements, start, end, category, op_type)
    
    for movement in filtered:
        assert start <= movement.create_date <= end
        assert movement.category == category
        assert movement.operation_type == op_type


def test_movements_chronological_order():
    """Los movimientos deben estar en orden cronológico."""
    movements = generate_mock_movements(seed=42)
    
    for i in range(len(movements) - 1):
        assert movements[i].create_date <= movements[i + 1].create_date


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
