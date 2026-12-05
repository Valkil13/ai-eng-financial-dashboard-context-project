# Organización y estilo del código

**Prioridad: mantenimiento.** Aplica a backend y frontend.

## Backend

- `main.py`: construcción de FastAPI, middleware, manejadores globales y montaje del router.
- `routes.py`: modelos, helpers de dominio, generación simulada y endpoints actuales.
- `tests/`: pruebas, sin importar módulos de test desde la aplicación.
- Si `routes.py` crece por una nueva responsabilidad, extraer helpers/modelos/servicios cohesivos; no mover arbitrariamente toda la configuración o lógica existente.
- Python: `snake_case` para funciones/variables, `PascalCase` para modelos/clases y `UPPER_SNAKE_CASE` para constantes.
- Usar anotaciones de tipos compatibles con Python 3.13 y las ya presentes.

## Frontend

- Componentes de dashboard en `src/components/dashboard/`.
- Primitivas visuales en `src/components/ui/`.
- Tipos de API/datos en `src/lib/financial-types.ts`.
- Cálculos puros en `src/lib/financial-utils.ts`.
- Componentes y tipos en `PascalCase`; funciones y variables en `camelCase`; constantes de módulo cuando aporten claridad.
- Usar el alias `@/` para imports que salgan de `src`; mantener imports locales cortos cuando mejoran la cohesión de `src/lib/`.
- En componentes, separar carga, error, estado vacío y contenido cargado de forma visible.

## UI

- Reutilizar componentes `ui`, clases Tailwind y tokens definidos en `index.css`.
- No duplicar colores si existe `--chart-*`, `--background` u otro token equivalente.
- Mantener `loading` accesible y predecible en KPI/gráficos.
- No introducir lógica de negocio en componentes puramente visuales.

## Comentarios y cambios

- Comentar decisiones no obvias, no repetir el código.
- Hacer cambios pequeños y relacionados; no modificar documentación histórica para ocultar un cambio de contrato.
- No añadir archivos o dependencias que no correspondan a una responsabilidad demostrada.
