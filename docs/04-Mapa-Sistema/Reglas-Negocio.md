# Reglas de Negocio

## Reglas Fundamentales

### 1. No eliminación física

Los equipos nunca se eliminan físicamente del sistema.

- En lugar de DELETE físico, pasan a estado `DECOMMISSIONED`
- `DECOMMISSIONED` es terminal
- No se puede descomisionar un equipo con préstamo activo

---

### 2. Áreas dinámicas

Las áreas organizacionales no son rígidas.

El sistema DEBE permitir:
- crear áreas
- editar áreas
- reorganizar jerarquías
- asignar áreas padre/hija

Modelo base:

```text
Area
- id
- name
- code
- type (DEPARTMENT | LAB)
- parent_id (opcional)
- responsible_user_id (opcional)
```

---

### 3. Responsabilidad contextual de activos

La responsabilidad del equipo depende del tipo de área al que está asignado.

- Si `area.type = DEPARTMENT` → responsable esperado `DEPT_HEAD`
- Si `area.type = LAB` → responsable esperado `LAB_TECH`

Esta regla aplica a:
- gestión del activo
- seguimiento operativo
- solicitud de mantenimiento

---

### 4. RBAC con scope contextual

El acceso ya no se define solo por rol + departamento, sino por:

- rol del usuario
- área asociada
- tipo de área
- responsabilidad asignada

Ejemplos:
- `DEPT_HEAD` administra equipos en áreas `DEPARTMENT`
- `LAB_TECH` administra equipos en áreas `LAB`
- `TECH` ejecuta mantenimiento asignado
- `AUDITOR` solo lectura

---

### 5. Auditoría completa

Todo cambio en el sistema genera auditoría.

- creación y actualización de áreas
- cambios de equipos
- movimientos entre áreas
- cambios de responsable
- exportación de reportes

---

## Reglas de validación

### Equipos

| Campo | Regla |
|-------|-------|
| inventory_number | Único en el sistema |
| inventory_number | Inmutable después de creado |
| category_id | Debe existir |
| area_id | Debe existir |
| location_id | Puede ser opcional |

### Áreas

| Campo | Regla |
|-------|-------|
| code | Único |
| type | Solo `DEPARTMENT` o `LAB` |
| parent_id | Opcional, debe existir si se informa |
| responsible_user_id | Debe tener rol coherente con `type` |

### Responsables

| Tipo de área | Rol esperado |
|--------------|--------------|
| DEPARTMENT | DEPT_HEAD |
| LAB | LAB_TECH |

---

## Reglas de transición

### Estados de equipos

| Desde | Hacia | Condición |
|-------|-------|-----------|
| OPERATIONAL | DEFECTIVE | motivo requerido |
| OPERATIONAL | ON_LOAN | préstamo creado |
| DEFECTIVE | UNDER_REPAIR | mantenimiento aprobado |
| UNDER_REPAIR | OPERATIONAL | mantenimiento completado |
| ANY | DECOMMISSIONED | no si tiene préstamo activo |

### Mantenimiento

| Desde | Hacia | Actor principal |
|-------|-------|-----------------|
| PENDING | APPROVED | ADMIN |
| APPROVED | ASSIGNED | ADMIN |
| ASSIGNED | IN_PROGRESS | TECH |
| IN_PROGRESS | COMPLETED | TECH |

---

## Reglas de búsqueda y filtros

- búsqueda textual por `inventory_number`, `name`, `serial_number`
- filtros por `area_id`, `type`, `status`, `category_id`, `location_id`
- reportes agrupables por área y por tipo de área

---

*Relacionado: [[04-Mapa-Sistema/Actores]], [[04-Mapa-Sistema/Modelo-Datos]], [[04-Mapa-Sistema/Arquitectura]]*
