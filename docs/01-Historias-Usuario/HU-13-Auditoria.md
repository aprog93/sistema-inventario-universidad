# HU-13: Sistema de Auditoría

**Módulo:** Auditoría  
**Actor:** AUDITOR, ADMIN  
**Prioridad:** CRÍTICA

---

## Historia

> **Como** auditor o administrador, **quiero** consultar el registro completo de todas las acciones realizadas en el sistema **para que** pueda auditar cambios, detectar anomalías y demostrar cumplimiento normativo.

---

## Criterios de Aceptación

- [ ] **Registro inmutable** — no se puede modificar ni eliminar
- [ ] Captura: user_id, action, entity_type, entity_id, before, after, timestamp, IP
- [ ] Filtrado por: usuario, entidad, fecha, tipo de acción
- [ ] Paginación en listados
- [ ] Toda exportación de reportes es auditada
- [ ] Registro de cada intento de acceso denegado

---

## Modelo de Datos

```prisma
model AuditLog {
  id            UUID      @id @default(uuid())
  
  user_id       UUID?     // Nullable para acciones sistema (jobs)
  user          User?     @relation(fields: [user_id], references: [id])
  
  action        String    // CREATE, UPDATE, DELETE, LOGIN, LOGOUT, EXPORT, etc.
  
  entity_type   String    // Equipment, User, Department, etc.
  entity_id     UUID
  
  before        Json?     // Estado anterior
  after         Json?     // Estado nuevo
  
  metadata      Json?     // Extra: IP, user_agent, request_id
  
  created_at    DateTime  @default(now())
  
  @@index([user_id])
  @@index([entity_type, entity_id])
  @@index([created_at])
}
```

---

## Tipos de Acciones

| Categoría | Acciones |
|-----------|----------|
| **Autenticación** | USER_LOGIN, USER_LOGOUT, TOKEN_REFRESH, LOGIN_FAILED |
| **Usuarios** | USER_CREATED, USER_UPDATED, USER_DEACTIVATED |
| **Equipos** | EQUIPMENT_CREATED, EQUIPMENT_UPDATED, EQUIPMENT_STATUS_CHANGED, EQUIPMENT_DECOMMISSIONED |
| **Mantenimiento** | MAINTENANCE_REQUESTED, MAINTENANCE_APPROVED, MAINTENANCE_ASSIGNED, MAINTENANCE_COMPLETED, MAINTENANCE_REJECTED |
| **Préstamos** | EQUIPMENT_LOANED, EQUIPMENT_RETURNED |
| **Transferencias** | EQUIPMENT_TRANSFERRED |
| **Reportes** | REPORT_EXPORTED |
| **Errores** | PERMISSION_DENIED, VALIDATION_ERROR |

---

## API Reference

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /api/v1/audit | Listar logs (filtros) |
| GET | /api/v1/audit/:id | Ver detalle |
| GET | /api/v1/audit/export | Exportar a CSV |

### GET /api/v1/audit

**Query Params:**
```
?userId=uuid&entityType=Equipment&action=CREATED&from=2026-01-01&to=2026-04-05&page=1&limit=50
```

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "user_email": "admin@universidad.edu",
      "action": "EQUIPMENT_CREATED",
      "entity_type": "Equipment",
      "entity_id": "uuid",
      "after": {
        "inventory_number": "INV-2026-001",
        "name": "Laptop Dell XPS"
      },
      "metadata": {
        "ip": "192.168.1.100",
        "user_agent": "Mozilla/5.0...",
        "request_id": "uuid"
      },
      "created_at": "2026-04-05T10:30:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 50,
    "total": 1250
  }
}
```

---

## Inmutabilidad

- Sin endpoint DELETE para AuditLog
- Sin endpoint UPDATE para AuditLog
- Solo lectura
- PostgreSQL: considerar trigger para prevenir DELETE/UPDATE

---

*Relacionado: [[HU-03-Roles-Permisos-RBAC]], [[HU-11-Reportes]]*