# Arquitectura del Sistema

## Stack tecnológico

- **Cliente:** Next.js + TypeScript + Tailwind CSS
- **Backend:** NestJS + Prisma
- **Base de datos:** PostgreSQL
- **Cache:** Redis
- **Colas:** BullMQ

---

## Decisión arquitectónica principal

El sistema pasó de un modelo rígido centrado en `Department` a un modelo dinámico centrado en `Area`.

### Antes

```text
Equipment -> Department -> DEPT_HEAD
```

### Ahora

```text
Equipment -> Area(type) -> responsable contextual

DEPARTMENT -> DEPT_HEAD
LAB        -> LAB_TECH
```

---

## Estructura backend relevante

```text
src/modules/
├── auth/
├── users/
├── roles/
├── areas/
├── locations/
├── categories/
├── equipment/
├── maintenance/
├── loans/
├── assignments/
├── reports/
├── audit/
└── dashboard/
```

---

## Flujo de datos principal

```text
Cliente Next.js
   ↓
REST /api/v1
   ↓
NestJS Controllers
   ↓
Services
   ↓
Prisma
   ↓
PostgreSQL
```

---

## Responsabilidad contextual

El backend valida que el responsable del área sea coherente con su tipo.

### Validación esperada

| Tipo de área | Responsable esperado |
|--------------|----------------------|
| DEPARTMENT | DEPT_HEAD |
| LAB | LAB_TECH |

Esto impacta:
- creación/edición de áreas
- creación/edición de equipos
- scope de permisos
- mantenimiento y seguimiento

---

## Dimensiones del dominio

### Área
Dimensión organizacional y de responsabilidad.

### Ubicación
Dimensión física.

No deben mezclarse.

Ejemplo:
- Área: Laboratorio de Informática 1 (`LAB`)
- Ubicación: Edificio A / Piso 2 / Sala 201

---

## Integraciones relevantes

### Redis
- cache de catálogos
- métricas de dashboard
- rate limiting

### BullMQ
- notificaciones
- vencimientos de préstamos
- procesos pesados de reportes

---

## Estado actual de arquitectura

- Backend base migrado a `Area`
- Cliente adaptado a `area_id`
- Compatibilidad temporal con `Department` mantenida solo como transición

---

*Relacionado: [[04-Mapa-Sistema/Modelo-Datos]], [[04-Mapa-Sistema/Reglas-Negocio]], [[04-Mapa-Sistema/Actores]]*
