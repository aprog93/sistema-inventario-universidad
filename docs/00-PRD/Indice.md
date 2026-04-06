# Sistema de Gestión de Inventario Universitario

> **Versión:** 2.0 | **Estado:** Listo para desarrollo | **Abril 2026**

---

## Navegación del Proyecto

```dataview
TABLE WITHOUT ID
  ("[" + file.name + "](" + file.path + ")") as "Nota",
  type
FROM "04-Mapa-Sistema"
WHERE file.name != "Indice"
SORT file.name ASC
```

---

## Estructura de Documentación

| Carpeta | Contenido |
|---------|-----------|
| [[00-PRD/Indice|00-PRD]] | Documento PRD de referencia |
| [[01-Historias-Usuario/Indice|01-Historias-Usuario]] | 14 historias de usuario por módulo y rol |
| [[02-Criterios-Aceptacion/Indice|02-Criterios-Aceptacion]] | Criterios Gherkin para flujos críticos |
| [[03-Epicas-Tareas/Indice|03-Epicas-Tareas]] | 4 épicas con 45 tareas total |
| [[04-Mapa-Sistema/Indice|04-Mapa-Sistema]] | Estados, actores, reglas de negocio |

---

## Roadmap de Implementación

### Fase 1: Fundación
- Auth, Usuarios, Equipos (Core)
- **13 tareas** | Complejidad XL

### Fase 2: Operaciones
- Mantenimiento, Movimientos, Préstamos
- **10 tareas** | Complejidad L

### Fase 3: Visibilidad
- Reportes, Dashboard
- **10 tareas** | Complejidad M

### Fase 4: Hardening
- Seguridad, Optimización, Observabilidad
- **12 tareas** | Complejidad M

---

## Stack Tecnológico

- **Frontend:** Next.js + TypeScript + Tailwind
- **Backend:** NestJS + Prisma
- **DB:** PostgreSQL
- **Cache:** Redis
- **Queue:** BullMQ

---

## Reglas de Negocio Clave

- ❌ **No eliminación física** → `DECOMMISSIONED`
- 🔒 **RBAC con scope** → filtros automáticos por rol
- 📋 **Auditoría completa** → todo cambio se registra
- 📤 **Export auditada** → toda exportación se logs

---

## Quick Links

- [[04-Mapa-Sistema/Estados|Estados del Sistema]]
- [[04-Mapa-Sistema/Actores|Actores y Permisos]]
- [[03-Epicas-Tareas/Fase-1|Fase 1 - Tareas]]
- [[03-Epicas-Tareas/Fase-2|Fase 2 - Tareas]]

---

*Vault-Tec recommends: Plan ahead, execute precisely.*