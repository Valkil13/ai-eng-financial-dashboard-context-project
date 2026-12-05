import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import HTTPException
from fastapi.responses import JSONResponse

from app.routes import router

app = FastAPI(
    title="Financial Metrics API",
    version="1.0.0",
    description="API v1 - Financial metrics with mock data"
)

# CORS configuration - restrict to localhost in development
ENV = os.getenv("ENVIRONMENT", "development")
if ENV == "production":
    allowed_origins = [
        os.getenv("FRONTEND_URL", "http://localhost:5173"),
    ]
else:
    allowed_origins = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "OPTIONS"],
    allow_headers=["Content-Type"],
)

@app.exception_handler(ValueError)
async def value_error_handler(request, exc):
    return JSONResponse(
        status_code=400,
        content={"detail": str(exc)},
    )

app.include_router(router, prefix="/api/v1")
