# Pruebas y verificación

**Prioridad: alta para validaciones/contratos; mantenimiento para refactors.**

## Criterios de cobertura

- Toda validación nueva o cambiada debe probar un caso válido, límites y entradas inválidas.
- Todo endpoint nuevo o cambiado debe probar éxito y errores relevantes mediante `TestClient`.
- Los tests HTTP deben usar la ruta real montada por FastAPI, actualmente `/api/v1/...`.
- Cambios de cálculos financieros requieren pruebas de totales, cero, periodos y orden cuando aplique.
- Los helpers puros del frontend se prueban con Vitest; las interacciones nuevas requieren una herramienta de componentes/DOM si se incorpora al proyecto.
- No añadir pruebas que solo repitan constantes ni fijar números aleatorios sin un seed.

## Aislamiento

- Los tests no deben depender del orden de ejecución ni del estado dejado por otro.
- La generación aleatoria de pruebas usa una seed explícita.
- No reutilizar clientes, variables o datos mutables de un test en otro.

## Comandos

Backend, desde `backend/`:

```bash
pytest tests/
```

Frontend, desde `frontend/`:

```bash
npm run lint
npm run test
npm run build
```

Integración:

```bash
docker compose up --build
curl http://localhost:8000/docs
curl http://localhost:8000/api/v1/health
```

## Selección mínima

- Solo documentación Markdown: no ejecutar la suite completa salvo que exista un validador de docs.
- Utilidad backend: `pytest tests/test_validations.py`.
- Endpoint: además, `pytest tests/test_routes.py`.
- Cálculo frontend: `npm run test -- src/lib/financial-utils.test.ts` y `npm run build`.
- Configuración, CORS o contenedores: levantar Compose y verificar endpoints/preflight.

Registrar como riesgo cualquier test que falle por una ruta o contrato obsoleto; no cambiar su expectativa para ocultar una regresión sin decisión explícita.
