# Contrato del frontend

**Prioridad: alta.** Aplica a `frontend/src`, Vite y TypeScript.

## Conexión con la API

- Leer configuración de navegador con `import.meta.env.VITE_API_BASE_URL`, no con `process.env`.
- El valor puede ser una cadena vacía en desarrollo para que el proxy de Vite atienda `/api`.
- Construir endpoints versionados: `${base}/api/v1/<recurso>`.
- Mantener el proxy `/api` en Vite alineado con el backend.
- Enviar solo cabeceras necesarias y respetar los métodos permitidos por CORS.

## Respuesta y errores

- Mantener tipos TypeScript sincronizados con los modelos de `routes.py`.
- Los nombres `snake_case` que llegan de Pydantic permanecen así en el contrato de transporte; el estado derivado del dashboard puede usar `camelCase`.
- Comprobar `response.ok` antes de interpretar un resultado exitoso.
- Leer `detail` cuando el backend lo entregue, con un mensaje de respaldo si el cuerpo no es JSON.
- No presentar un error de red como datos válidos ni como lista vacía.

## Estado y renderizado

- Conservar estados explícitos de carga, error y ausencia de datos.
- Evitar actualizaciones de estado después de cambios destructivos; liberar o cancelar operaciones si el componente se desmonta y la feature lo requiere.
- Los cálculos se realizan sobre datos ya validados/tipados; usar `financial-utils.ts` para agregaciones compartidas.
- Los formatos de moneda y porcentaje salen de helpers, no de componentes repetidos.

## Tipado y compilación

- No usar `any` ni desactivar comprobaciones para satisfacer TypeScript.
- `verbatimModuleSyntax` exige distinguir imports de tipos con `type`.
- Mantener el alias `@` coherente en `tsconfig.app.json` y `vite.config.ts`.
- Ejecutar `npm run lint`, `npm run test` y `npm run build` desde `frontend/` para cambios del contrato o cálculo.
