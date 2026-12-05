# Validación y dominio financiero

**Prioridad: alta.** Aplica principalmente a `backend/app/routes.py`, sus pruebas y `frontend/src/lib/`.

## Invariantes vigentes

- Los rangos de fechas deben aceptar como máximo 365 días y `start_date <= end_date`.
- `threshold` para alertas es una proporción entre 0 y 1, ambos extremos incluidos.
- Los montos (`amount`) de movimientos son estrictamente mayores que cero.
- `limit` de categorías está acotado entre 1 y 20.
- Las categorías, tipos de operación, tipos de negocio y agrupaciones usan sus literales definidos.
- Los filtros por fecha son inclusivos y el resultado queda en orden cronológico.

No relajar estos límites por conveniencia; si el negocio cambia, evaluar impacto, consumidores y pruebas antes de modificar constantes/modelos.

## Cálculos

- Preservar la distinción entre ingresos (`income`) y egresos (`outcome`).
- `net = income - outcome`.
- El porcentaje de beneficio es `(net / income) * 100`.
- Si `income` es cero, el porcentaje debe evitar división por cero y seguir la semántica existente (`0`).
- En comparaciones, si el periodo anterior es cero, `delta_pct` debe permanecer nulo.
- Redondear salidas públicas según los modelos actuales; no redondear durante pasos intermedios.

## Datos simulados

- `generate_mock_movements(seed=42)` debe seguir siendo determinista en pruebas.
- Evitar modificar estado global aleatorio de forma accidental en helpers reutilizados.
- La generación debe respetar fechas, literales, montos positivos y orden esperado.
- Mantener separada la generación de datos de las transformaciones y filtros para facilitar pruebas.

## Ubicación de la validación

Validar la entrada antes de generar, filtrar, agregar o calcular. Para varias fechas, filtrar o agrupar no debe compensar una entrada inválida que debía rechazarse antes.

Cada límite añadido necesita pruebas para valor válido, ambos extremos cuando correspondan y al menos un valor fuera de rango.
