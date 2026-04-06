# CA-05: Flujo de Mantenimiento

**Feature:** Solicitud, aprobación, asignación y completion de mantenimiento

---

## Escenario 1: DEPT_HEAD solicita mantenimiento

```gherkin
Scenario: Solicitar mantenimiento para equipo defectuoso
  Given un equipo con id "eq-uuid" en estado DEFECTIVE
  And un usuario DEPT_HEAD del departamento del equipo
  When el usuario envía POST /api/v1/maintenance con:
    | equipment_id | eq-uuid |
    | type | CORRECTIVE |
    | priority | HIGH |
    | description | La pantalla tiene líneas horizontales |
  Then el sistema DEBE crear la solicitud en estado PENDING
  And el sistema DEBE registrar un evento de auditoría "MAINTENANCE_REQUESTED"
```

## Escenario 2: ADMIN aprueba solicitud

```gherkin
Scenario: ADMIN aprueba solicitud de mantenimiento
  Given una solicitud de mantenimiento con id "maint-uuid" en estado PENDING
  And un usuario ADMIN autenticado
  When el usuario envía PATCH /api/v1/maintenance/maint-uuid/approve
  Then el sistema DEBE cambiar el estado a APPROVED
  And el sistema DEBE registrar un evento de auditoría "MAINTENANCE_APPROVED"
```

## Escenario 3: ADMIN asigna técnico

```gherkin
Scenario: ADMIN asigna técnico a mantenimiento
  Given una solicitud de mantenimiento con id "maint-uuid" en estado APPROVED
  And un usuario TECH existente con id "tech-uuid"
  And un usuario ADMIN autenticado
  When el usuario envía PATCH /api/v1/maintenance/maint-uuid/assign con:
    | assigned_to | tech-uuid |
  Then el sistema DEBE cambiar el estado a ASSIGNED
  And el sistema DEBE notificar al técnico asignado (vía BullMQ)
  And el sistema DEBE registrar un evento de auditoría "MAINTENANCE_ASSIGNED"
```

## Escenario 4: Técnico completa mantenimiento

```gherkin
Scenario: Técnico completa mantenimiento
  Given una solicitud con id "maint-uuid" en estado IN_PROGRESS
  And el técnico asignado al mantenimiento
  When el técnico envía PATCH /api/v1/maintenance/maint-uuid/complete con:
    | description | Reemplazada pantalla defectuosa, equipo verificado |
  Then el sistema DEBE cambiar el estado a COMPLETED
  And el sistema DEBE cambiar el estado del equipo a OPERATIONAL
  And el sistema DEBE registrar un evento de auditoría "MAINTENANCE_COMPLETED"
```

## Escenario 5: ADMIN rechaza solicitud

```gherkin
Scenario: ADMIN rechaza solicitud de mantenimiento
  Given una solicitud de mantenimiento con id "maint-uuid" en estado PENDING
  And un usuario ADMIN autenticado
  When el usuario envía PATCH /api/v1/maintenance/maint-uuid/reject con:
    | reason | El equipo no tiene solución técnica viable |
  Then el sistema DEBE cambiar el estado a REJECTED
  And el sistema DEBE registrar un evento de auditoría "MAINTENANCE_REJECTED"
```

---

## Transiciones Completas

```
PENDING ──(approve)──► APPROVED ──(assign)──► ASSIGNED
    │                       │                    │
    │ (reject)              │ (start)            │ (complete)
    ▼                       ▼                    ▼
REJECTED              IN_PROGRESS ─────────► COMPLETED
                          │
                    (cancel - solicitante)
                          ▼
                       CANCELLED
```

---

*Relacionado: [[HU-08-Mantenimiento]], [[HU-04b-Estados-Equipos]]*