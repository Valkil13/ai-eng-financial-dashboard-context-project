FROM python:3.13-slim

WORKDIR /app

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000 5678

ARG ENVIRONMENT=development
ENV ENVIRONMENT=${ENVIRONMENT}

CMD if [ "$ENVIRONMENT" = "production" ]; then \
      exec python -m uvicorn app.main:app --host 0.0.0.0 --port 8000; \
    else \
      exec python -m debugpy --listen 0.0.0.0:5678 -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload; \
    fi
