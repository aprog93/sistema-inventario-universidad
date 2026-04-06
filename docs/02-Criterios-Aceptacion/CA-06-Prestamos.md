# CA-06: Gestión de Préstamos

**Feature:** Registro, seguimiento y devolución de préstamos de equipos

---

## Escenario 1: Registrar préstamo de equipo

```gherkin
Scenario: Registrar préstamo de equipo
  Given un equipo con id "eq-uuid" en estado OPERATIONAL
  And un usuario ADMIN autenticado
  When el usuario envía POST /api/v1/loans con:
    | equipment_id | eq-uuid |
    | borrower_name | Prof. Juan García |
    | start_date | 2026-04-01 |
    | expected_return_date | 2026-04-15 |
  Then el sistema DEBE crear el registro en equipment_loans con estado ACTIVE
  And el sistema DEBE cambiar el estado del equipo a ON_LOAN
  And el sistema DEBE registrar un evento de auditoría "EQUIPMENT_LOANED"
```

## Escenario 2: Devolución de equipo prestado

```gherkin
Scenario: Devolución de equipo prestado
  Given un préstamo activo con id "loan-uuid"
  And el equipo asociado en estado ON_LOAN
  When el usuario envía POST /api/v1/loans/loan-uuid/return
  Then el sistema DEBE actualizar el préstamo con actual_return_date = hoy
  And el sistema DEBE cambiar el estado del préstamo a RETURNED
  And el sistema DEBE cambiar el estado del equipo a OPERATIONAL
  And el sistema DEBE registrar un evento de auditoría "EQUIPMENT_RETURNED"
```

## Escenario 3: Préstamo vencido es marcado automáticamente

```gherkin
Scenario: Job marca préstamos vencidos
  Given un préstamo con id "loan-uuid" con expected_return_date = "2026-04-01"
  And la fecha actual es "2026-04-05"
  And el préstamo NO tiene actual_return_date
  When el job de verificación de vencimientos se ejecuta (BullMQ cron)
  Then el sistema DEBE cambiar el estado del préstamo a OVERDUE
  And el sistema DEBE generar una notificación al dept_head
```

---

## Validaciones

| Campo | Regla | Error |
|-------|-------|-------|
| equipment_id | Debe estar en estado OPERATIONAL | 400 Bad Request |
| expected_return_date | Debe ser mayor a start_date | 400 Bad Request |
| borrower_name | Obligatorio | 400 Bad Request |

---

*Relacionado: [[HU-09-Prestamos]], [[HU-04-Gestion-Equipos]]*