# 04 - Mapa del Sistema

> Referencia rápida: estados, actores, reglas de negocio y estructura del sistema

## Índice

### Conceptos Clave
- [[Estados|Estados del Sistema]]
- [[Actores|Actores y Permisos]]
- [[Reglas-Negocio|Reglas de Negocio]]

### Arquitectura
- [[Arquitectura|Arquitectura del Sistema]]
- [[Modelo-Datos|Modelo de Datos]]

---

## Quick Reference Cards

### Equipos: Estados

| Estado | Descripción | Terminal |
|--------|-------------|----------|
| OPERATIONAL | Funcionando | No |
| DEFECTIVE | Con fallas | No |
| UNDER_REPAIR | En mantenimiento | No |
| ON_LOAN | Prestado | No |
| DECOMMISSIONED | Retirado | ✓ Sí |

### Mantenimiento: Estados

| Estado | Flujo |
|--------|-------|
| PENDING | → APPROVED / REJECTED |
| APPROVED | → ASSIGNED |
| ASSIGNED | → IN_PROGRESS |
| IN_PROGRESS | → COMPLETED / CANCELLED |
| COMPLETED | Final |
| CANCELLED | Final |
| REJECTED | Final |

---

## Links Rápidos

- [[Fase-1|Tareas Fase 1]]
- [[CA-01-Autenticacion|Criterios: Autenticación]]
- [[HU-04-Gestion-Equipos|Historia: Equipos]]

---

*Vault-Tec recommends: Keep this reference handy.*