# 01 - Historias de Usuario

> Gestión de módulos del sistema por actor y funcionalidad

## Índice de Historias

### Módulo: Autenticación y Sesiones
- [[HU-01-Login y Sesiones|HU-01: Login y Sesiones Seguras]]

### Módulo: Gestión de Usuarios
- [[HU-02-Gestion-Usuarios|HU-02: Gestión de Usuarios]]

### Módulo: Roles y Permisos
- [[HU-03-Roles-Permisos-RBAC|HU-03: RBAC con Scope]]

### Módulo: Equipos (Core)
- [[HU-04-Gestion-Equipos|HU-04: Gestión de Equipos]]
- [[HU-04b-Estados-Equipos|HU-04b: Estados de Equipos]]

### Módulo: Departamentos
- [[HU-05-Departamentos|HU-05: Gestión de Departamentos]]

### Módulo: Ubicaciones
- [[HU-06-Ubicaciones|HU-06: Gestión de Ubicaciones]]

### Módulo: Categorías
- [[HU-07-Categorias|HU-07: Gestión de Categorías]]

### Módulo: Mantenimiento
- [[HU-08-Mantenimiento|HU-08: Gestión de Mantenimiento]]

### Módulo: Préstamos
- [[HU-09-Prestamos|HU-09: Gestión de Préstamos]]

### Módulo: Movimientos
- [[HU-10-Movimientos|HU-10: Movimientos de Equipos]]

### Módulo: Reportes
- [[HU-11-Reportes|HU-11: Generación de Reportes]]

### Módulo: Dashboard
- [[HU-12-Dashboard|HU-12: Dashboard por Rol]]

### Módulo: Auditoría
- [[HU-13-Auditoria|HU-13: Sistema de Auditoría]]

### Módulo: Seguridad
- [[HU-14-Seguridad-Optimizacion|HU-14: Seguridad y Optimización]]

---

## Distribución por Actor

| Actor | Historias | Módulos |
|-------|-----------|---------|
| ADMIN | Todas | 1-14 |
| DEPT_HEAD | HU-01, HU-04, HU-05, HU-08, HU-09, HU-10, HU-12 | Auth, Equipos, Dept, Mantenimiento, Préstamos, Movimientos, Dashboard |
| TECH | HU-01, HU-08, HU-12 | Auth, Mantenimiento, Dashboard |
| AUDITOR | HU-01, HU-11, HU-12, HU-13 | Auth, Reportes, Dashboard, Auditoría |

---

## Estado de Implementación

```dataview
TABLE WITHOUT ID
  ("[" + file.name + "](" + file.path + ")") as "Historia",
  regexreplace(file.name, "HU-[0-9]+-", "") as "Modulo",
  choice(contains(file.name, "✓"), "✓", "○") as "Estado"
FROM "01-Historias-Usuario"
WHERE !contains(file.name, "Indice")
SORT regexreplace(file.name, "[A-Za-z]*-", "") as number
```

---

*Vault-Tec says: Document everything, implement precisely.*