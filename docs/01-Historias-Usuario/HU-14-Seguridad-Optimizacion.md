# HU-14: Seguridad y Optimización

**Módulo:** Seguridad  
**Actor:** ADMIN  
**Prioridad:** ALTA

---

## Historia

> **Como** administrador del sistema, **quiero** que el sistema tenga capas de seguridad robustas y esté optimizado para mantener un rendimiento ágil **para que** los datos estén protegidos y la experiencia de usuario sea fluida.

---

## Criterios de Aceptación

- [ ] **Rate Limiting** global y por endpoint (Redis-based)
- [ ] Validación de entrada en todos los endpoints (class-validator)
- [ ] **Cache Redis** estratégico para consultas frecuentes
- [ ] **BullMQ** para tareas asíncronas (emails, reportes, vencimientos)
- [ ] Logs estructurados: request_id, user_id, endpoint, duration, status
- [ ] Health check endpoint
- [ ] Métricas: latencia, errores, uso de reportes

---

## Rate Limiting

| Tipo | Límite |
|------|--------|
| Global | 100 req/min por IP |
| Auth endpoints | 5 req/min por IP |
| Reportes | 10 req/hora por usuario |
| Exportaciones | 10/hora por usuario |

---

## Validación de Entrada

```typescript
// Ejemplo de DTO
export class CreateEquipmentDto {
  @IsNotEmpty()
  @MaxLength(50)
  @Matches(/^[A-Z0-9-]+$/)
  inventory_number: string;

  @IsNotEmpty()
  @MaxLength(200)
  name: string;

  @IsUUID()
  category_id: string;

  @IsUUID()
  department_id: string;
}
```

---

## Cache Redis

| Clave | TTL | Contenido |
|-------|-----|-----------|
| `categories:list` | 1 hora | Todas las categorías |
| `departments:list` | 1 hora | Todos los departamentos |
| `dashboard:admin` | 5 min | Métricas admin |
| `dashboard:dept:{id}` | 5 min | Métricas dept_head |
| `equipment:counts:dept:{id}` | 5 min | Conteo por estado |

---

## BullMQ Config

| Queue | Procesamiento | Trigger |
|-------|---------------|---------|
| `emails` | Async | Notificaciones |
| `reports` | Delayed (30s) | Exportación reportes |
| `loans-check` | Cron (diario 00:00) | Verificar vencimientos |
| `maintenance-notifications` | Async | Cambio de estado |

---

## Logs Estructurados

```json
{
  "level": "info",
  "request_id": "req-abc-123",
  "user_id": "user-uuid",
  "endpoint": "POST /api/v1/equipment",
  "method": "POST",
  "duration_ms": 45,
  "status_code": 201,
  "timestamp": "2026-04-05T10:30:00Z"
}
```

---

## Health Check

### GET /api/v1/health

```json
{
  "status": "healthy",
  "timestamp": "2026-04-05T10:30:00Z",
  "dependencies": {
    "database": "connected",
    "redis": "connected",
    "queue": "connected"
  },
  "metrics": {
    "uptime_seconds": 3600,
    "memory_usage_mb": 128,
    "active_connections": 45
  }
}
```

---

## Seguridad Adicional

- **Helmet** headers (CSP, X-Frame-Options, etc.)
- **CORS** configurado
- **Secure cookies** (httpOnly, secure, sameSite)
- **bcrypt** cost factor 12
- **Input sanitization** en campos de texto

---

*Relacionado: [[HU-01-Login y Sesiones]], [[HU-02-Gestion-Usuarios]]*