# Contratos de API FastAPI

**Prioridad: alta.** Aplica a `backend/app/main.py`, `backend/app/routes.py` y consumidores del frontend.

## Montaje y versionado

- Montar endpoints de negocio bajo `/api/v1`.
- No cambiar nombres, tipos, obligatoriedad ni forma de respuesta de un endpoint v1 existente sin una estrategia de migración.
- Cambios incompatibles requieren una nueva versión; cambios aditivos deben continuar aceptando clientes anteriores.
- El frontend debe conservar `${VITE_API_BASE_URL}/api/v1/...`.

## Rutas y respuestas

- Usar verbos apropiados y nombres de recursos; la API actual es de lectura y usa `GET`.
- Especificar `response_model` cuando el endpoint devuelve estructuras de dominio.
- Mantener el formato real de cada endpoint: listas o modelos directos son válidos; no imponer un envoltorio global si rompe consumidores.
- `GET /api/v1/health` conserva un objeto de estado/versionado de la API.
- Reutilizar los modelos Pydantic existentes; evitar duplicar diccionarios con esquemas de forma similar.

## Parámetros

- Mantener en `Query` los tipos, valores por defecto, límites y descripciones que aparecen en Swagger.
- Usar los tipos literales existentes (`Category`, `OperationType`, `BusinessType`, `GroupBy`) para rechazar valores fuera del dominio.
- Documentar formato y unidades, especialmente fechas ISO, porcentajes 0–1 y límites.
- Validar rangos de varias dimensiones antes de generar o transformar datos.

## Compatibilidad entre capas

Cuando cambie un campo de API:

1. Actualizar los modelos Pydantic.
2. Actualizar los tipos TypeScript correspondientes.
3. Actualizar cálculos y componentes consumidores.
4. Añadir o ajustar pruebas backend y frontend.
5. Documentar cambios incompatibles y migración.

No corregir pruebas cambiándolas para aceptar rutas que no existen. Alinear primero el contrato real y comprobar `/docs`/`openapi.json`.
