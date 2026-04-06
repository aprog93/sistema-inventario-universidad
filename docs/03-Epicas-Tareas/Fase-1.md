# Fase 1: Fundación

**Objetivo:** Establecer la infraestructura base, autenticación, gestión de usuarios y el módulo core de equipos.

**Complejidad:** XL  
**Tareas:** 13

---

## Descripción

Esta fase establece las bases del sistema:
- Setup del monorepo y arquitectura
- Autenticación JWT + Refresh Tokens
- Gestión de usuarios y roles (RBAC)
- CRUD de entidades base (Departamentos, Ubicaciones, Categorías)
- Core de Equipos con auditoría

---

## Tareas

### Tarea 1.1: Setup del Monorepo
**Estimación:** M  
**Descripción:** Configurar estructura Next.js (frontend) + NestJS (backend), Prisma, PostgreSQL, ESLint, Prettier, estructura de carpetas.

### Tarea 1.2: Schema de Prisma Base
**Estimación:** M  
**Descripción:** Definir modelos iniciales: User, Role, Department, Location, Category, Equipment, AuditLog.

### Tarea 1.3: Migraciones Iniciales
**Estimación:** S  
**Descripción:** Ejecutar `prisma migrate`, crear seed de datos base (roles, categorías por defecto).

### Tarea 1.4: Módulo de Autenticación
**Estimación:** L  
**Descripción:** Implementar login/register, JWT access (15 min), bcrypt, rate limiting en `/auth`.

### Tarea 1.5: Módulo de Sesiones
**Estimación:** M  
**Descripción:** Tabla user_sessions, refresh token rotation, logout, invalidación de sesión.

### Tarea 1.6: Módulo de Usuarios
**Estimación:** M  
**Descripción:** CRUD de usuarios, desactivación lógica, asignación de rol.

### Tarea 1.7: Sistema RBAC con Guards
**Estimación:** L  
**Descripción:** NestJS Guards para roles, scope interceptor, decorators @Roles(), @Scope().

### Tarea 1.8: Módulo de Departamentos
**Estimación:** S  
**Descripción:** CRUD de departamentos, validación de no-eliminación con equipos asignados.

### Tarea 1.9: Módulo de Ubicaciones
**Estimación:** S  
**Descripción:** CRUD jerárquico (edificio → piso → sala).

### Tarea 1.10: Módulo de Categorías
**Estimación:** S  
**Descripción:** CRUD de categorías, validación de no-eliminación con equipos asociados.

### Tarea 1.11: Módulo de Equipos (CRUD)
**Estimación:** L  
**Descripción:** Crear, leer, actualizar, listar con paginación/filtros, inventory_number único.

### Tarea 1.12: Sistema de Auditoría (Core)
**Estimación:** L  
**Descripción:** Interceptor/Decorator que captura TODO cambio y persiste en AuditLog.

### Tarea 1.13: Tests Unitarios Fase 1
**Estimación:** M  
**Descripción:** Tests de servicios, guards, validadores.

---

## Diagrama de Dependencias

```
1.1 (Setup) ─────► 1.2 (Schema) ─────► 1.3 (Migraciones)
      │                                      │
      ▼                                      ▼
1.4 (Auth) ◄──── 1.5 (Sesiones) ◄──── 1.6 (Usuarios)
      │                │                     │
      ▼                ▼                     ▼
1.7 (RBAC) ───── 1.8 (Dept) ───── 1.9 (Loc) ──► 1.10 (Cat)
      │                                                  │
      ▼                                                  ▼
1.11 (Equipos) ◄──── 1.12 (Auditoría) ◄──── 1.13 (Tests)
```

---

## Criterios de Completado

- [ ] Monorepo funcional con frontend y backend corriendo
- [ ] Login/logout con JWT funcionando
- [ ] CRUD de usuarios con roles
- [ ] RBAC aplicados en endpoints
- [ ] CRUD de departamentos, ubicaciones, categorías
- [ ] CRUD de equipos con inventory_number único
- [ ] Auditoría registrando todos los cambios
- [ ] Tests unitarios pasando

---

*Relacionado: [[Indice]], [[Fase-2]]