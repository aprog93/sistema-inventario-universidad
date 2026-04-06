# CA-03: Estados y Transiciones de Equipos

**Feature:** Cambios de estado del equipo durante su ciclo de vida

---

## Escenario 1: Marcar equipo como defectuoso

```gherkin
Scenario: Marcar equipo como defectuoso
  Given un equipo con id "eq-uuid" en estado OPERATIONAL
  And un usuario ADMIN autenticado
  When el usuario envía PATCH /api/v1/equipment/eq-uuid/status con:
    | status  | DEFECTIVE |
    | reason  | Pantalla con píxeles muertos |
  Then el sistema DEBE actualizar el estado del equipo a DEFECTIVE
  And el sistema DEBE registrar un evento de auditoría "EQUIPMENT_STATUS_CHANGED"
  And la auditoría DEBE incluir "before": "OPERATIONAL" y "after": "DEFECTIVE"
```

## Escenario 2: Transición inválida desde DECOMMISSIONED

```gherkin
Scenario: Transición inválida desde DECOMMISSIONED
  Given un equipo con id "eq-uuid" en estado DECOMMISSIONED
  When un usuario intenta cambiar el estado a OPERATIONAL
  Then el sistema DEBE retornar HTTP 400 Bad Request
  And el sistema DEBE indicar que "DECOMMISSIONED es un estado terminal"
  And el sistema DEBE rechazar el cambio
```

## Escenario 3: Equipo en préstamo no puede ser decomisionado

```gherkin
Scenario: Equipo en préstamo no puede ser decomisionado
  Given un equipo con id "eq-uuid" en estado ON_LOAN
  And un préstamo activo relacionado al equipo
  When un usuario intenta cambiar el estado a DECOMMISSIONED
  Then el sistema DEBE retornar HTTP 400 Bad Request
  And el sistema DEBE indicar que el equipo debe ser devuelto primero
```

---

## Diagrama de Transiciones Permitidas

```
┌──────────────┐     ┌────────────┐     ┌──────────────┐
│ OPERATIONAL │────►│ DEFECTIVE │────►│UNDER_REPAIR │
└──────────────┘     └────────────┘     └──────────────┘
       ▲                     │                    │
       │                     ▼                    ▼
       │              ┌────────────┐        ┌──────────────┐
       └──────────────│  ON_LOAN   │        │   (return)   │
                      └────────────┘              │
                             │                     │
                      ┌──────┴──────┐        ┌──────┴──────┐
                      │DECOMMISSIONED│◄─────│ OPERATIONAL │
                      │   (TERMINAL)  │      └──────────────┘
                      └──────────────┘
```

---

## Reglas de Transición

| Desde | Hacia | Permitido | Condición |
|-------|-------|-----------|-----------|
| OPERATIONAL | DEFECTIVE | ✓ | reason requerido |
| OPERATIONAL | ON_LOAN | ✓ | Préstamo creado |
| DEFECTIVE | UNDER_REPAIR | ✓ | Mantenimiento aprobado |
| DEFECTIVE | OPERATIONAL | ✓ | Reparación completada |
| UNDER_REPAIR | OPERATIONAL | ✓ | Mantenimiento completado |
| ON_LOAN | OPERATIONAL | ✓ | Préstamo devuelto |
| ANY | DECOMMISSIONED | ✗ | Si tiene préstamo activo |
| DECOMMISSIONED | ANY | ✗ | Terminal, irreversible |

---

*Relacionado: [[HU-04-Gestion-Equipos]], [[HU-04b-Estados-Equipos]], [[CA-06-Prestamos]]