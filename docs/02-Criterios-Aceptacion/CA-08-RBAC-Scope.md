# CA-08: Control de Acceso con Scope (RBAC)

**Feature:** Control de acceso basado en roles con filtros de alcance automático

---

## Escenario 1: DEPT_HEAD solo ve equipos de su departamento

```gherkin
Scenario: DEPT_HEAD ve solo equipos de su departamento
  Given un usuario DEPT_HEAD del departamento "Ingeniería" (id: dept-1)
  And equipos en "Ingeniería" y "Ciencias"
  When el usuario envía GET /api/v1/equipment
  Then el sistema DEBE retornar SOLO equipos del departamento dept-1
  And el sistema DEBE aplicar el filtro department_id automáticamente
  And el sistema NO DEBE incluir equipos de otros departamentos
```

## Escenario 2: ADMIN ve todos los equipos

```gherkin
Scenario: ADMIN tiene acceso global sin filtros
  Given un usuario ADMIN autenticado
  And equipos en múltiples departamentos
  When el usuario envía GET /api/v1/equipment
  Then el sistema DEBE retornar TODOS los equipos sin filtro de scope
  And el sistema NO DEBE aplicar filtros de departamento
```

## Escenario 3: AUDITOR no puede realizar cambios

```gherkin
Scenario: AUDITOR tiene acceso de solo lectura
  Given un usuario AUDITOR autenticado
  When el usuario intenta enviar POST /api/v1/equipment
  Then el sistema DEBE retornar HTTP 403 Forbidden
  And el sistema DEBE registrar un intento de auditoría "PERMISSION_DENIED"
```

## Escenario 4: TECH solo ve mantenimientos asignados

```gherkin
Scenario: TECH ve solo mantenimientos asignados a él
  Given un usuario TECH con id "tech-uuid"
  And mantenimientos asignados a diferentes técnicos
  When el usuario envía GET /api/v1/maintenance
  Then el sistema DEBE retornar SOLO solicitudes donde assigned_to = "tech-uuid"
  And el sistema DEBE aplicar el filtro automáticamente
```

---

## Matriz de Scope

| Rol | Scope | Filtro Automático |
|-----|-------|-------------------|
| ADMIN | Global | Sin filtro |
| DEPT_HEAD | Department | department_id = user.department_id |
| TECH | Asignaciones | assigned_to = user.id |
| AUDITOR | Global Read | Sin filtro, solo GET |

---

*Relacionado: [[HU-03-Roles-Permisos-RBAC]]*