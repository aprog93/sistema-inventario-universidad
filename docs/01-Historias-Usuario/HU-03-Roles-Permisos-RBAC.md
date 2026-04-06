# HU-03: Roles y Permisos (RBAC con Scope)

**Módulo:** Roles y Permisos  
**Actor:** ADMIN  
**Prioridad:** CRÍTICA

---

## Historia

> **Como** administrador del sistema, **quiero** definir roles con permisos granulares y alcance (scope) **para que** cada actor solo pueda ver y realizar acciones que corresponden a su responsabilidad dentro de la organización.

---

## Criterios de Aceptación

- [ ] **4 roles predefinidos:** ADMIN, DEPT_HEAD, TECH, AUDITOR
- [ ] Sistema de permisos por recurso y acción (CRUD)
- [ ] **Scope automático:**
  - `DEPT_HEAD` → solo ve/gestiona equipos de su `department_id`
  - `TECH` → solo ve mantenimientos asignados a él
  - `AUDITOR` → solo lectura (nunca POST/PUT/DELETE)
  - `ADMIN` → acceso global sin filtros
- [ ] Guards de NestJS para validar roles en cada endpoint
- [ ] Interceptor de scope que aplica filtros automáticamente
- [ ] Registro de auditoría: `ROLE_ASSIGNED`, `PERMISSION_DENIED`

---

## Matriz de Permisos

| Recurso | ADMIN | DEPT_HEAD | TECH | AUDITOR |
|---------|-------|-----------|------|---------|
| **Usuarios** | CRUD | — | — | R |
| **Roles** | CRUD | — | — | R |
| **Equipos** | CRUD | CRUD (su dept) | R | R |
| **Departamentos** | CRUD | R | R | R |
| **Ubicaciones** | CRUD | R | R | R |
| **Categorías** | CRUD | R | R | R |
| **Mantenimiento** | CRUD | CRU | RU (asignado) | R |
| **Préstamos** | CRUD | CRU | R | R |
| **Movimientos** | CRUD | CRU | R | R |
| **Reportes** | R+E | R | — | R+E |
| **Auditoría** | R | R | R | R |
| **Dashboard** | R | R (dept) | R (asignado) | R |

*R = Read, C = Create, U = Update, D = Delete, E = Export*

---

## Scope Automático

```typescript
// Ejemplo de filtro automático por rol
const getScopeFilter = (user: User): Prisma.WhereClause => {
  switch (user.role.name) {
    case 'ADMIN':
      return {}; // Sin filtro
    case 'DEPT_HEAD':
      return { department_id: user.department_id };
    case 'TECH':
      return { assigned_to: user.id };
    case 'AUDITOR':
      return {}; // Puede ver todo, pero solo lectura
  }
};
```

---

## Roles Predefinidos

### ADMIN
- Acceso total al sistema
- Gestión de usuarios y roles
- Aprobación de mantenimientos
- Exportación de reportes
- Puede decomisionar equipos

### DEPT_HEAD
- Gestión de equipos de su departamento
- Solicitar mantenimiento
- Aprobar préstamos
- Transferir equipos entre ubicaciones de su dept
- Dashboard departamental

### TECH
- Ver mantenimientos asignados
- Actualizar estado de mantenimientos
- Registrar trabajo realizado
- Dashboard técnico

### AUDITOR
- Solo lectura total
- Ver logs de auditoría
- Exportar reportes
- No puede realizar cambios

---

## API Reference

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /api/v1/roles | Listar roles |
| GET | /api/v1/roles/:id | Ver rol con permisos |
| GET | /api/v1/permissions | Listar permisos disponibles |

---

## Decoradores Custom

```typescript
@Roles('ADMIN', 'DEPT_HEAD')
@Scope('department_id')
@Controller('/equipment')
export class EquipmentController {}
```

---

*Relacionado: [[HU-01-Login y Sesiones]], [[HU-02-Gestion-Usuarios]], [[HU-04-Gestion-Equipos]]*