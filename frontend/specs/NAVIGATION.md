# 🗺️ Guía de Navegación - Frontend Specs

Mapa visual para navegar entre los 10 documentos de especificación del Financial Dashboard.

```
frontend/specs/
│
├─ 📋 README.md (499 líneas)
│  └─ ⭐ COMIENZA AQUÍ
│     Cobertura de 3 funcionalidades, tipos, restricciones, casos límite, UI mockups
│
├─ 📊 FUNCIONALIDADES_COMPARATIVA.md (305 líneas)
│  └─ Tabla comparativa visual de las 3 funcionalidades
│     Detalles de tipos, restricciones, casos límite, UI mockups, checklist
│
├─ 🔗 OPENAPI_MAPPING.md (446 líneas)
│  └─ Mapeo exacto de tipos según OpenAPI en /docs
│     Request parameters, response schemas, ejemplos JSON, cURL tests
│
├─ 📌 ENDPOINT_INTEGRATION.md (212 líneas)
│  └─ Mapping de endpoints a tipos de request/response
│     Integración componentes con servicios HTTP
│
├─ 🔍 FILTER-PARAMS-INDEX.md (344 líneas)
│  └─ Índice detallado de parámetros de filtrado
│     Todos los parámetros válidos, restricciones, ejemplos
│
├─ 📑 INDEX.md (407 líneas)
│  └─ Índice maestro de interfaces
│     Listado completo de todos los tipos con línea de definición
│
├─ 💡 api-types-usage.md (503 líneas)
│  └─ Ejemplos de uso para response interfaces
│     Casos de uso reales, patrones de integración
│
├─ 💡 api-tipes-usage.md (657 líneas)
│  └─ Ejemplos de uso para request interfaces
│     Parametrización, validación, casos límite
│
├─ 🔧 api-types.ts (531 líneas)
│  └─ Definiciones TypeScript para respuestas del backend
│     Tipos de datos con JSDoc, validadores
│
└─ 🔧 api-tipes.ts (785 líneas)
   └─ Definiciones TypeScript para parámetros de solicitud
      Tipos de datos con JSDoc, validadores

═══════════════════════════════════════════════════════════════
```

---

## 🎯 Rutas Recomendadas por Caso de Uso

### 1️⃣ Estoy empezando con el proyecto
```
1. README.md                    ← Visión general de las 3 funcionalidades
2. FUNCIONALIDADES_COMPARATIVA  ← Tabla comparativa y casos límite
3. OPENAPI_MAPPING             ← Tipos exactos según /docs
4. api-types.ts + api-tipes.ts ← Código TypeScript
```
**Tiempo**: ~30 min

---

### 2️⃣ Voy a implementar un componente (ej: TransactionsTable)
```
1. README.md → Sección "Funcionalidad 1: Métricas" 
2. FUNCIONALIDADES_COMPARATIVA → Checklist de TransactionsTable
3. api-types.ts → Interface FinancialMovement
4. api-tipes.ts → Interface MetricsParams
5. api-types-usage.md → Ejemplos de respuesta
6. api-tipes-usage.md → Ejemplos de request
```
**Tiempo**: ~15 min

---

### 3️⃣ Necesito validar tipos contra OpenAPI
```
1. OPENAPI_MAPPING             ← Response/request schemas exactos
2. api-types.ts               ← Comparar con definiciones TS
3. /docs endpoint (localhost:8000/docs) ← Verificar en Swagger
```
**Tiempo**: ~10 min

---

### 4️⃣ Voy a integrar servicios HTTP
```
1. ENDPOINT_INTEGRATION.md ← Mapeo endpoint → tipos
2. api-types.ts + api-tipes.ts ← Definiciones
3. api-types-usage.md + api-tipes-usage.md ← Patrones
4. OPENAPI_MAPPING → Validación errors esperados
```
**Tiempo**: ~20 min

---

### 5️⃣ Necesito parámetros de filtrado
```
1. FILTER-PARAMS-INDEX.md ← Todos los parámetros
2. api-tipes.ts ← TypeScript interfaces
3. api-tipes-usage.md ← Ejemplos de uso
```
**Tiempo**: ~10 min

---

### 6️⃣ Estoy debuggeando y necesito ejemplos
```
1. api-types-usage.md ← Respuestas de ejemplo
2. api-tipes-usage.md ← Requests de ejemplo
3. OPENAPI_MAPPING → cURL examples
```
**Tiempo**: ~5 min

---

## 📍 Ubicación por Archivo

| Archivo | Propósito | Buscar |
|---------|-----------|--------|
| **README.md** | Visión general completa | Funcionalidades, tipos, restricciones, UI |
| **FUNCIONALIDADES_COMPARATIVA.md** | Tabla comparativa visual | Comparar 3 funcionalidades, casos límite, checklist |
| **OPENAPI_MAPPING.md** | Tipos según /docs exacto | Request params, response schemas, ejemplos JSON |
| **ENDPOINT_INTEGRATION.md** | Mapping endpoints ↔ tipos | Endpoint → interfaces → componentes |
| **FILTER-PARAMS-INDEX.md** | Parámetros disponibles | Todos los parámetros, restricciones |
| **INDEX.md** | Índice maestro | Localización de interfaces |
| **api-types-usage.md** | Ejemplos respuestas | Cómo parsear respuestas |
| **api-tipes-usage.md** | Ejemplos requests | Cómo construir requests |
| **api-types.ts** | Código TypeScript respuestas | Definiciones exactas, JSDoc |
| **api-tipes.ts** | Código TypeScript requests | Definiciones exactas, JSDoc |

---

## 🔄 Dependencias entre Documentos

```
README.md (punto de entrada)
├─ Funcionalidad 1 → api-types.ts (FinancialMovement)
│                 → api-tipes.ts (MetricsParams)
│                 → api-types-usage.md (ejemplos)
│                 → api-tipes-usage.md (ejemplos)
│
├─ Funcionalidad 2 → api-types.ts (MetricsSummaryItem)
│                 → api-tipes.ts (SummaryParams)
│                 → api-types-usage.md (ejemplos)
│                 → api-tipes-usage.md (ejemplos)
│
└─ Funcionalidad 3 → api-types.ts (TopCategory, CategoryComparison)
                   → api-tipes.ts (TopCategoriesParams)
                   → api-types-usage.md (ejemplos)
                   → api-tipes-usage.md (ejemplos)

FUNCIONALIDADES_COMPARATIVA.md (tabla comparativa)
├─ Referencia: Todas las funcionalidades
├─ Checklist de implementación
└─ Casos límite y mitigaciones

OPENAPI_MAPPING.md (tipos exactos)
├─ Referencia: /docs endpoint (localhost:8000/docs)
├─ Request parameters
├─ Response schemas
├─ Validation errors
└─ cURL examples

ENDPOINT_INTEGRATION.md → FILTER-PARAMS-INDEX.md
└─ Parametrización de endpoints

INDEX.md (índice maestro)
└─ Localización de cualquier interfaz
```

---

## ✅ Checklist de Lectura Recomendada

### Para Desarrolladores Frontend (implementación)
- [ ] README.md - Visión general (30 min)
- [ ] FUNCIONALIDADES_COMPARATIVA.md - Tabla comparativa (15 min)
- [ ] Seleccionar funcionalidad a implementar
- [ ] api-types.ts + api-tipes.ts - Leer interfaces (20 min)
- [ ] api-types-usage.md + api-tipes-usage.md - Estudiar ejemplos (20 min)
- [ ] ENDPOINT_INTEGRATION.md - Integración (10 min)
- [ ] Empezar a codificar ✅

**Tiempo total**: ~1.5 horas

---

### Para Code Reviewers
- [ ] README.md - Contexto (20 min)
- [ ] FUNCIONALIDADES_COMPARATIVA.md - Cobertura (10 min)
- [ ] OPENAPI_MAPPING.md - Verificación tipos (15 min)
- [ ] api-types.ts + api-tipes.ts - Validación código (30 min)
- [ ] PR diff - Revisar cambios ✅

**Tiempo total**: ~1 hora

---

### Para Testers / QA
- [ ] README.md - Funcionalidades (20 min)
- [ ] OPENAPI_MAPPING.md - Parámetros y validación (20 min)
- [ ] cURL examples en OPENAPI_MAPPING.md (10 min)
- [ ] Crear test cases para cada caso límite ✅

**Tiempo total**: ~50 min

---

### Para Arquitectos / Tech Leads
- [ ] README.md - Visión (20 min)
- [ ] FUNCIONALIDADES_COMPARATIVA.md - Cobertura y checklist (20 min)
- [ ] ENDPOINT_INTEGRATION.md - Integración arquitectónica (15 min)
- [ ] api-types.ts + api-tipes.ts - Type system (30 min)
- [ ] Decisiones de diseño ✅

**Tiempo total**: ~1.5 horas

---

## 🔗 Enlaces Cruzados Rápidos

**Por Funcionalidad**:
- Funcionalidad 1 (Métricas) → README sección 1 | COMPARATIVA tabla row 1 | OPENAPI mapping 1
- Funcionalidad 2 (Resumen) → README sección 2 | COMPARATIVA tabla row 2 | OPENAPI mapping 2
- Funcionalidad 3 (Categorías) → README sección 3 | COMPARATIVA tabla row 3 | OPENAPI mapping 3

**Por Interfaz**:
- `FinancialMovement` → INDEX | api-types.ts línea 50-65 | OPENAPI_MAPPING sección 1
- `MetricsSummaryItem` → INDEX | api-types.ts línea 100-120 | OPENAPI_MAPPING sección 2
- `TopCategory` → INDEX | api-types.ts línea 150-165 | OPENAPI_MAPPING sección 3

**Por Parámetro**:
- `limit` → FILTER-PARAMS-INDEX sección limit | api-tipes.ts | OPENAPI_MAPPING sección 3
- `group_by` → FILTER-PARAMS-INDEX sección group_by | api-tipes.ts | OPENAPI_MAPPING sección 2
- `threshold` → FILTER-PARAMS-INDEX sección threshold | api-tipes.ts | ENDPOINT_INTEGRATION

---

## 🧭 Quick Links en Código

**En api-types.ts**:
```typescript
// Funcionalidad 1: línea 50-65
export interface FinancialMovement { ... }

// Funcionalidad 2: línea 100-120
export interface MetricsSummaryItem { ... }

// Funcionalidad 3: línea 150-165
export interface TopCategory { ... }
```

**En api-tipes.ts**:
```typescript
// Funcionalidad 1: línea 50-80
export interface MetricsParams { ... }

// Funcionalidad 2: línea 100-150
export interface SummaryParams { ... }

// Funcionalidad 3: línea 200-250
export interface TopCategoriesParams { ... }
```

---

**Versión**: Frontend Specs v1.0  
**Creado**: 2026-12-08  
**Estado**: ✅ Listo para usar

