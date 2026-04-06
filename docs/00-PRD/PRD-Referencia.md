# PRD Definitivo — Sistema de Gestión de Inventario Universitario

## 1. Contexto actualizado

El sistema mantiene el objetivo de gestionar inventario tecnológico universitario, pero incorpora dos cambios estructurales clave:

### 1.1 Áreas dinámicas

Las áreas organizacionales no deben ser rígidas.

El sistema debe permitir:
- crear áreas
- modificarlas
- reorganizarlas
- asignar jerarquías

### 1.2 Responsabilidad contextual

La responsabilidad de los equipos depende del tipo de área:

| Contexto | Responsable |
|----------|-------------|
| Departamento | DEPT_HEAD |
| Laboratorio | LAB_TECH |

---

## 2. Objetivos del sistema

1. Centralizar inventario
2. Permitir estructuras organizativas dinámicas
3. Asignar responsabilidad según contexto
4. Gestionar mantenimiento
5. Generar reportes

---

## 3. Roles del sistema

| Rol | Descripción |
|-----|-------------|
| ADMIN | Control total |
| DEPT_HEAD | Responsable de departamento |
| TECH | Técnico general |
| LAB_TECH | Responsable de laboratorio |
| AUDITOR | Solo lectura |

---

## 4. Modelo conceptual actualizado

### Entidad principal: Area

```text
Area
- id
- name
- code
- type (DEPARTMENT | LAB)
- parent_id (opcional)
- responsible_user_id (opcional)
```

### Regla crítica

```text
Si area.type == DEPARTMENT → responsable = DEPT_HEAD
Si area.type == LAB → responsable = LAB_TECH
```

---

## 5. Casos de uso clave

### Gestión de equipos
- Registrar equipo
- Asignarlo a un área
- Resolver responsable automáticamente según el tipo de área

### Responsabilidad dinámica
- Equipo en departamento → responde DEPT_HEAD
- Equipo en laboratorio → responde LAB_TECH

### Mantenimiento
- Responsable contextual solicita mantenimiento
- ADMIN aprueba
- TECH ejecuta

---

## 6. MVP actualizado

Incluye:
- CRUD de equipos
- CRUD de áreas dinámicas
- tipos de área (`DEPARTMENT`, `LAB`)
- asignación automática de responsable
- mantenimiento básico
- RBAC con `LAB_TECH`
- dashboard básico

No incluye por ahora:
- IA
- predicciones
- automatizaciones
- multi-campus avanzado

---

## 7. Cambios técnicos requeridos

### Backend
- nueva entidad `Area`
- nuevo enum `AreaType`
- nuevo rol `LAB_TECH`
- lógica de responsabilidad contextual en equipos

### Base de datos

```text
area.type ENUM('DEPARTMENT', 'LAB')
```

### Cliente
- formularios y filtros por área
- visualización del tipo de área
- equipos ligados a `area_id`

---

## 8. Riesgos

- ambigüedad en clasificación del área
- mala configuración del responsable
- coexistencia temporal con el modelo legacy `Department`

---

## 9. Estado actual

| Área | Estado |
|------|--------|
| Producto | Corregido |
| Requerimientos cliente | Integrados |
| Backend | Alineado en base estructural |
| Cliente | Adaptado al nuevo modelo |

---

*Este documento reemplaza la interpretación anterior centrada solo en departamentos rígidos.*
