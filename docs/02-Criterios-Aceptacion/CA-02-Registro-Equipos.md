# CA-02: Registro de Equipos

**Feature:** Registro de nuevos equipos en el inventario

---

## Escenario 1: Registro exitoso de equipo

```gherkin
Scenario: Registro exitoso de equipo
  Given un usuario ADMIN autenticado
  And una categoría "Laptop" existente con id "cat-uuid"
  And un departamento "Ingeniería" existente con id "dept-uuid"
  And una ubicación "Laboratorio 201" existente con id "loc-uuid"
  When el usuario envía POST /api/v1/equipment con:
    | inventory_number | INV-2026-001 |
    | name             | Laptop Dell XPS 15 |
    | category_id     | cat-uuid |
    | department_id   | dept-uuid |
    | location_id     | loc-uuid |
  Then el sistema DEBE retornar HTTP 201 Created
  And el sistema DEBE crear el equipo con estado inicial OPERATIONAL
  And el sistema DEBE registrar un evento de auditoría "EQUIPMENT_CREATED"
```

## Escenario 2: Registro fallido por inventory_number duplicado

```gherkin
Scenario: Registro fallido por inventory_number duplicado
  Given un equipo existente con inventory_number "INV-2026-001"
  When un usuario intenta crear otro equipo con el mismo inventory_number
  Then el sistema DEBE retornar HTTP 409 Conflict
  And el sistema DEBE indicar que el número de inventario ya existe
  And el sistema NO DEBE crear el equipo
```

## Escenario 3: Registro fallido por categoría inválida

```gherkin
Scenario: Registro fallido por categoría inválida
  Given un usuario ADMIN autenticado
  And una categoría inexistente con id "cat-invalida"
  When el usuario envía POST /api/v1/equipment con category_id "cat-invalida"
  Then el sistema DEBE retornar HTTP 400 Bad Request
  And el sistema DEBE indicar que la categoría no existe
```

## Escenario 4: DEPT_HEAD registra equipo en otro departamento

```gherkin
Scenario: DEPT_HEAD registra equipo fuera de su scope
  Given un usuario DEPT_HEAD del departamento "Ingeniería" (id: dept-1)
  When el usuario intenta crear un equipo con department_id = "dept-2" ("Ciencias")
  Then el sistema DEBE retornar HTTP 403 Forbidden
  And el sistema DEBE rechazar la operación por scope mismatch
  And el sistema DEBE registrar un intento de auditoría "PERMISSION_DENIED"
```

---

## Validaciones de Negocio

| Campo | Regla | Error |
|-------|-------|-------|
| inventory_number | Único en el sistema | 409 Conflict |
| inventory_number | Inmutable después de creado | 400 Bad Request |
| category_id | Debe existir | 400 Bad Request |
| department_id | Debe existir | 400 Bad Request |
| location_id | Debe existir (si se proporciona) | 400 Bad Request |

---

*Relacionado: [[HU-04-Gestion-Equipos]], [[CA-08-RBAC-Scope]]