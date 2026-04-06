# HU-02: Gestión de Usuarios

**Módulo:** Usuarios  
**Actor:** ADMIN  
**Prioridad:** ALTA

---

## Historia

> **Como** administrador del sistema, **quiero** crear, editar y desactivar usuarios **para que** el personal autorizado pueda acceder al sistema con las credenciales y roles correspondientes.

---

## Criterios de Aceptación

- [ ] **CRUD completo** de usuarios (Create, Read, Update, Soft-delete)
- [ ] Asignación de rol al crear/actualizar usuario
- [ ] Password con bcrypt (nunca en texto plano)
- [ ] **Desactivación lógica** (no borrado físico) — campo `is_active`
- [ ] No poder eliminar usuario si tiene solicitudes de mantenimiento activas
- [ ] Validar email único
- [ ] Registro de auditoría: `USER_CREATED`, `USER_UPDATED`, `USER_DEACTIVATED`

---

## Modelo de Datos

```prisma
model User {
  id            UUID      @id @default(uuid())
  email         String    @unique
  password_hash String
  first_name    String
  last_name     String
  role_id       UUID
  role          Role      @relation(fields: [role_id], references: [id])
  department_id UUID?     // Nullable para ADMIN global
  department    Department? @relation(fields: [department_id], references: [id])
  is_active     Boolean   @default(true)
  created_at    DateTime  @default(now())
  updated_at    DateTime  @updated_at
  
  // Relations
  maintenance_requests MaintenanceRequest[]
  sessions             UserSession[]
}
```

---

## API Reference

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /api/v1/users | Listar usuarios (paginado) |
| GET | /api/v1/users/:id | Ver usuario específico |
| POST | /api/v1/users | Crear usuario |
| PATCH | /api/v1/users/:id | Actualizar usuario |
| DELETE | /api/v1/users/:id | Desactivar (soft-delete) |

### POST /api/v1/users

**Request:**
```json
{
  "email": "juan.perez@universidad.edu",
  "password": "SecurePass123!",
  "first_name": "Juan",
  "last_name": "Pérez",
  "role_id": "uuid-del-role",
  "department_id": "uuid-del-departamento" // Opcional para ADMIN
}
```

---

## Validaciones

| Campo | Regla |
|-------|-------|
| email | Único, formato válido |
| password | Mínimo 8 caracteres, al menos 1 mayúscula, 1 número |
| first_name | Requerido, max 50 caracteres |
| last_name | Requerido, max 50 caracteres |
| role_id | Debe existir en tabla Role |
| department_id | Debe existir (si se proporciona) |

---

## Notas de Implementación

- El endpoint DELETE debe hacer `UPDATE user SET is_active = false`
- Un usuario desactivado no puede hacer login
- El propio usuario no puede desactivarse a sí mismo
- Auditoría captura: old_values vs new_values

---

*Relacionado: [[HU-01-Login y Sesiones]], [[HU-03-Roles-Permisos-RBAC]]*