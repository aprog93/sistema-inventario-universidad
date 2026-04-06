# Sistema de Gestión de Inventario Universitario

> **Versión:** 2.1 | **Estado:** Alineado al PRD actualizado | **Abril 2026**

---

## Navegación del Proyecto

| Carpeta | Contenido |
|---------|-----------|
| [[00-PRD/Indice|00-PRD]] | PRD y contexto actualizado |
| [[01-Historias-Usuario/Indice|01-Historias-Usuario]] | Historias funcionales |
| [[02-Criterios-Aceptacion/Indice|02-Criterios-Aceptacion]] | Criterios Gherkin |
| [[03-Epicas-Tareas/Indice|03-Epicas-Tareas]] | Plan de implementación |
| [[04-Mapa-Sistema/Indice|04-Mapa-Sistema]] | Modelo, actores y reglas |

---

## Cambio estructural principal

El sistema ya no usa un modelo rígido centrado solo en departamentos.

Ahora el dominio se organiza sobre:

```text
Area
- type: DEPARTMENT | LAB
- parent_id
- responsible_user_id
```

Esto habilita:
- áreas dinámicas
- jerarquías organizacionales
- responsabilidad contextual
- laboratorios con responsables propios (`LAB_TECH`)

---

## Roles activos

| Rol | Descripción |
|-----|-------------|
| ADMIN | Control total |
| DEPT_HEAD | Responsable de áreas tipo departamento |
| TECH | Técnico general de mantenimiento |
| LAB_TECH | Responsable de laboratorio |
| AUDITOR | Solo lectura |

---

## Reglas clave

- No eliminación física → `DECOMMISSIONED`
- Las áreas son dinámicas, no hardcodeadas
- La responsabilidad depende del tipo de área
- Todo cambio genera auditoría
- Toda exportación es auditada

---

## Quick Links

- [[00-PRD/PRD-Referencia|PRD actualizado]]
- [[04-Mapa-Sistema/Actores|Actores y permisos]]
- [[04-Mapa-Sistema/Reglas-Negocio|Reglas de negocio]]
- [[04-Mapa-Sistema/Modelo-Datos|Modelo de datos]]
- [[04-Mapa-Sistema/Arquitectura|Arquitectura]]

---

## Estado actual del sistema

- Backend alineado a `Area + LAB_TECH`
- Cliente adaptado al modelo de áreas dinámicas
- Builds backend y frontend en estado nominal

---

*Vault-Tec recommends: Modelá bien el dominio antes de automatizarlo.*
