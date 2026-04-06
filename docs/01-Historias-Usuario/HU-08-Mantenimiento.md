# HU-08: Gestión de Mantenimiento

**Módulo:** Mantenimiento  
**Actor:** DEPT_HEAD (solicita), ADMIN (aprueba/asigna), TECH (ejecuta)  
**Prioridad:** ALTA

---

## Historia

> **Como** jefe de departamento, **quiero** solicitar mantenimiento para equipos defectuosos **para que** sean reparados y vuelvan a estar operativos. El flujo continúa con aprobación administrativa y ejecución por parte de técnicos.

---

## Criterios de Aceptación

- [ ] **Flujo de estados completo:** PENDING → APPROVED → ASSIGNED → IN_PROGRESS → COMPLETED
- [ ] **Paths alternativos:** CANCELLED (por solicitante), REJECTED (por ADMIN)
- [ ] DEPT_HEAD crea solicitud en estado **PENDING**
- [ ] ADMIN aprueba y **asigna técnico** (ADMIN crea la solicitud de service)
- [ ] TECH actualiza progreso y marca como **COMPLETED**
- [ ] Al completar: estado del equipo vuelve a **OPERATIONAL**
- [ ] Notificaciones via BullMQ al cambiar de estado
- [ ] Registro de auditoría en cada transición

---

## Modelo de Datos

```prisma
model MaintenanceRequest {
  id              UUID      @id @default(uuid())
  equipment_id    UUID
  equipment       Equipment @relation(fields: [equipment_id], references: [id])
  
  requested_by    UUID      // Usuario que solicita
  requested_by_user User    @relation(fields: [requested_by], references: [id])
  
  assigned_to     UUID?     // Técnico asignado
  assigned_to_user User?    @relation(fields: [assigned_to], references: [id])
  
  type            MaintenanceType  // PREVENTIVE, CORRECTIVE
  priority        Priority         // LOW, MEDIUM, HIGH, CRITICAL
  
  description     String
  observations    String?
  
  status          MaintenanceStatus @default(PENDING)
  
  scheduled_date  DateTime?
  started_at     DateTime?
  completed_at   DateTime?
  
  created_at      DateTime  @default(now())
  updated_at      DateTime  @updated_at
}

enum MaintenanceStatus {
  PENDING
  APPROVED
  ASSIGNED
  IN_PROGRESS
  COMPLETED
  CANCELLED
  REJECTED
}

enum MaintenanceType {
  PREVENTIVE
  CORRECTIVE
}

enum Priority {
  LOW
  MEDIUM
  HIGH
  CRITICAL
}
```

---

## API Reference

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /api/v1/maintenance | Listar solicitudes (filtros por estado) |
| POST | /api/v1/maintenance | Crear solicitud (DEPT_HEAD) |
| PATCH | /api/v1/maintenance/:id/approve | Aprobar (ADMIN) |
| PATCH | /api/v1/maintenance/:id/assign | Asignar técnico (ADMIN) |
| PATCH | /api/v1/maintenance/:id/start | Iniciar trabajo (TECH) |
| PATCH | /api/v1/maintenance/:id/complete | Completar (TECH) |
| PATCH | /api/v1/maintenance/:id/reject | Rechazar (ADMIN) |
| PATCH | /api/v1/maintenance/:id/cancel | Cancelar (solicitante) |

---

## Transiciones de Estado

```
PENDING ──(ADMIN approve)──► APPROVED ──(ADMIN assign)──► ASSIGNED
    │                              │                            │
    │ (solicitante cancel)         │                            │ (TECH start)
    ▼                              ▼                            ▼
CANCELLED                    IN_PROGRESS ──(TECH complete)──► COMPLETED
                                      │
                              (ADMIN reject)
                                      ▼
                                  REJECTED
```

---

## Validaciones por Transición

| Desde | Acción | Requerido |
|-------|--------|-----------|
| PENDING | approve | — |
| PENDING | reject | reason |
| APPROVED | assign | assigned_to (USER con rol TECH) |
| ASSIGNED | start | — |
| IN_PROGRESS | complete | description del trabajo realizado |
| ANY | cancel | Solo solicitante puede cancelar |

---

*Relacionado: [[HU-04-Gestion-Equipos]], [[HU-04b-Estados-Equipos]], [[HU-03-Roles-Permisos-RBAC]]*