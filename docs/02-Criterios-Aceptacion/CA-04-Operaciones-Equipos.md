# CA-04: CRUD y Decomiso de Equipos

**Feature:** Operaciones de gestión de equipos incluyendo soft-delete

---

## Escenario 1: Actualizar equipo (sin cambiar inventory_number)

```gherkin
Scenario: Actualizar información del equipo
  Given un equipo con id "eq-uuid" con inventory_number "INV-2026-001"
  And un usuario ADMIN autenticado
  When el usuario envía PATCH /api/v1/equipment/eq-uuid con:
    | name | Laptop Dell XPS 15 Actualizado |
  Then el sistema DEBE actualizar el nombre
  And el sistema DEBE mantener el inventory_number sin cambios
  And el sistema DEBE registrar un evento de auditoría "EQUIPMENT_UPDATED"
```

## Escenario 2: Intento de modificar inventory_number

```gherkin
Scenario: Intento de modificar inventory_number debe fallar
  Given un equipo con id "eq-uuid" con inventory_number "INV-2026-001"
  When el usuario envía PATCH /api/v1/equipment/eq-uuid con inventory_number "INV-999-999"
  Then el sistema DEBE retornar HTTP 400 Bad Request
  And el sistema DEBE indicar que "inventory_number es inmutable"
```

## Escenario 3: Decomiso (soft-delete) de equipo

```gherkin
Scenario: Decomiso de equipo
  Given un equipo con id "eq-uuid" en estado OPERATIONAL
  And un usuario ADMIN autenticado
  When el usuario envía DELETE /api/v1/equipment/eq-uuid con reason "Equipo obsoleto"
  Then el sistema DEBE cambiar el estado a DECOMMISSIONED
  And el sistema DEBE registrar un evento de auditoría "EQUIPMENT_DECOMMISSIONED"
  And el equipo NO DEBE aparecer en listados normales (solo en filtros con include_decommissioned)
```

## Escenario 4: Eliminar equipo con mantenimientos activos

```gherkin
Scenario: No se puede decomisionar equipo con mantenimientos activos
  Given un equipo con id "eq-uuid" con mantenimiento en estado IN_PROGRESS
  When un usuario intenta decomisionar el equipo
  Then el sistema DEBE retornar HTTP 409 Conflict
  And el sistema DEBE indicar que el equipo tiene mantenimientos activos
```

---

*Relacionado: [[HU-04-Gestion-Equipos]], [[HU-08-Mantenimiento]]*