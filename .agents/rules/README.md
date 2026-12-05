# Reglas de agentes

Estas reglas proponen convenciones para cambios seguros en este repositorio. El código existente es la fuente de verdad; si una regla entra en conflicto con una implementación validada, documentar la excepción y corregir o actualizar ambas.

## Lectura por tarea

1. Comenzar por [00-repository-map.md](./00-repository-map.md).
2. Leer la regla de la superficie afectada:
   - Seguridad, CORS y contenedores: [01-security-and-runtime.md](./01-security-and-runtime.md)
   - API FastAPI: [02-api-contracts.md](./02-api-contracts.md)
   - Validaciones y dominio financiero: [03-validation-and-financial-domain.md](./03-validation-and-financial-domain.md)
   - Organización del código: [04-code-organization.md](./04-code-organization.md)
   - Frontend React/TypeScript: [05-frontend-contract.md](./05-frontend-contract.md)
   - Pruebas y verificación: [06-testing-and-verification.md](./06-testing-and-verification.md)

## Fuentes de contexto

- [CONVENTIONS_AND_RISKS.md](../../CONVENTIONS_AND_RISKS.md) para la matriz de riesgos.
- [README.md](../../README.md) para ejecución local y arquitectura general.
- Configuración y pruebas del directorio afectado para los comandos reales.

## Prioridad

- **Crítica:** no introducir CORS permisivo, depuración expuesta en producción, secretos o cambios incompatibles en v1.
- **Alta:** conservar contratos de API, validaciones de entrada y coherencia entre backend y frontend.
- **Mantenimiento:** respetar organización, tipos, pruebas y estilos existentes.

No convertir estos documentos en sustitutos de pruebas. Después de un cambio, ejecutar la verificación más pequeña que cubra la superficie modificada.
