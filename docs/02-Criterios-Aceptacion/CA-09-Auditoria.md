# CA-09: Sistema de Auditoría

**Feature:** Registro inmutable de todas las acciones del sistema

---

## Escenario 1: Todo cambio genera evento de auditoría

```gherkin
Scenario: Crear equipo genera auditoría
  Given un usuario ADMIN autenticado
  When el usuario crea un nuevo equipo
  Then el sistema DEBE crear un registro de auditoría con:
    | user_id       | id del usuario |
    | action        | EQUIPMENT_CREATED |
    | entity_type   | Equipment |
    | entity_id     | id del equipo |
    | after         | { datos del equipo } |
    | timestamp     | fecha y hora UTC |
```

## Escenario 2: Exportación de reporte es auditada

```gherkin
Scenario: Exportar reporte genera auditoría
  Given un usuario ADMIN autenticado
  When el usuario exporta un reporte a CSV
  Then el sistema DEBE registrar un evento "REPORT_EXPORTED" con:
    | report_type   | inventory-by-department |
    | format        | csv |
    | record_count  | 45 |
    | user_id       | id del usuario |
  And el sistema DEBE incluir los filtros aplicados en metadata
```

## Escenario 3: Intento de modificar auditoría es rechazado

```gherkin
Scenario: Registros de auditoría son inmutables
  Given un registro de auditoría existente
  When cualquier usuario (incluido ADMIN) intenta modificarlo
  Then el sistema DEBE retornar HTTP 403 Forbidden
  And el sistema DEBE registrar el intento de manipulación
```

---

*Relacionado: [[HU-13-Auditoria]], [[CA-10-Reportes]]*