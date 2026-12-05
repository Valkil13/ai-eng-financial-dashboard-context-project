# Seguridad y ejecución

**Prioridad: crítica.** Aplica a `backend/app/main.py`, `backend/Dockerfile`, `docker-compose.yml` y configuración Vite.

## CORS

- Mantener una lista de orígenes permitidos; nunca usar `allow_origins=["*"]` junto con credenciales ni ampliar el origen indiscriminadamente.
- En producción, obtener `FRONTEND_URL` de entorno. No colocar una URL local como sustituto silencioso: si falta configuración, fallar o exigirla explícitamente.
- Conservar métodos limitados a operaciones que realmente ofrece la API (`GET` y `OPTIONS` hoy).
- Si se agregan cabeceras o métodos, justificarlo con la feature y añadir una prueba de preflight.
- Verificar `ENVIRONMENT`, `FRONTEND_URL`, el origen recibido y los métodos/cabeceras permitidos.

## Depuración y contenedores

- `debugpy` y su puerto son de desarrollo. Producción debe arrancar Uvicorn sin debugpy.
- `backend/Dockerfile` y `docker-compose.yml` deben mantener coherentes `ENVIRONMENT` y los puertos publicados.
- No meter secretos o credenciales en Dockerfiles, Compose, ejemplos o pruebas.
- Preferir configuración por variables de entorno; documentar variables nuevas en el README correspondiente.

## Errores

- Devolver errores JSON seguros y no exponer trazas, rutas internas ni excepciones inesperadas.
- Traducir errores de dominio conocidos a un código 4xx estable.
- Reservar 500 para fallos internos y mantener un mensaje genérico al cliente.
- El formato de validación de FastAPI (`detail`) debe seguir siendo consumible por el frontend.

## Verificación mínima

```bash
docker compose up --build
curl -i http://localhost:8000/api/v1/health
curl -i -X OPTIONS http://localhost:8000/api/v1/metrics \
  -H 'Origin: http://localhost:5173'
```

Para una comprobación de producción, confirmar que no queda debugpy escuchando y que el frontend configurado es el único origen permitido.
