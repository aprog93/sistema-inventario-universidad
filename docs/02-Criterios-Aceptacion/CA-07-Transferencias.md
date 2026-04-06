# CA-07: Transferencias entre Departamentos

**Feature:** Movimiento de equipos entre departamentos

---

## Escenario 1: Transferencia exitosa por ADMIN

```gherkin
Scenario: ADMIN transfiere equipo entre departamentos
  Given un equipo con id "eq-uuid" asignado al departamento "Ingeniería" (id: dept-1)
  And un usuario ADMIN autenticado
  When el usuario envía POST /api/v1/equipment/eq-uuid/transfer con:
    | to_department_id | dept-2 |
    | reason | Reasignación de recursos |
  Then el sistema DEBE crear un registro en equipment_assignments
  And el sistema DEBE actualizar el department_id del equipo a dept-2
  And el sistema DEBE registrar un evento de auditoría "EQUIPMENT_TRANSFERRED"
```

## Escenario 2: DEPT_HEAD transfiere equipo de otro departamento

```gherkin
Scenario: DEPT_HEAD no puede transferir equipos de otro departamento
  Given un equipo con id "eq-uuid" del departamento "Ciencias" (dept-2)
  And un usuario DEPT_HEAD de "Ingeniería" (dept-1)
  When el usuario intenta transferir el equipo a otro departamento
  Then el sistema DEBE retornar HTTP 403 Forbidden
  And el sistema DEBE registrar un intento de auditoría "PERMISSION_DENIED"
```

---

*Relacionado: [[HU-10-Movimientos]], [[HU-03-Roles-Permisos-RBAC]]*