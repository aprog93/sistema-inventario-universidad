# HU-05: Gestión de Departamentos

**Módulo:** Departamentos  
**Actor:** ADMIN  
**Prioridad:** ALTA

---

## Historia

> **Como** administrador del sistema, **quiero** crear y gestionar los departamentos de la universidad **para que** los equipos puedan ser asignados a áreas organizativas específicas y los DEPT_HEAD puedan gestionar los activos de su área.

---

## Criterios de Aceptación

- [ ] **CRUD completo** de departamentos
- [ ] Campos: `name`, `code` (código interno), `description`, `building`, `floor`
- [ ] Un departamento puede tener un **DEPT_HEAD asignado** (campo `head_user_id`)
- [ ] **Validación de no eliminación** — no se puede eliminar si tiene equipos asignados
- [ ] Código de departamento único
- [ ] Registro de auditoría: `DEPARTMENT_CREATED`, `DEPARTMENT_UPDATED`

---

## Modelo de Datos

```prisma
model Department {
  id          UUID      @id @default(uuid())
  name        String    // Ej: "Departamento de Ingeniería"
  code        String    @unique  // Ej: "ING-001"
  description String?
  building    String?
  floor       String?
  head_user_id UUID?    // Usuario que es jefe del depto
  head_user   User?     @relation(fields: [head_user_id], references: [id])
  is_active   Boolean   @default(true)
  created_at  DateTime  @default(now())
  updated_at  DateTime  @updated_at
  
  // Relations
  equipment    Equipment[]
  locations    Location[]
}
```

---

## API Reference

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /api/v1/departments | Listar departamentos |
| GET | /api/v1/departments/:id | Ver departamento |
| POST | /api/v1/departments | Crear departamento |
| PATCH | /api/v1/departments/:id | Actualizar |
| DELETE | /api/v1/departments/:id | Desactivar |

### POST /api/v1/departments

```json
{
  "name": "Departamento de Ingeniería",
  "code": "ING-001",
  "description": "Ingeniería de Sistemas y Computación",
  "building": "Edificio A",
  "floor": "2do Piso"
}
```

---

## Validaciones

| Campo | Regla |
|-------|-------|
| name | Obligatorio, max 100 caracteres |
| code | Único, obligatorio, alfanumérico |
| description | Opcional, max 500 caracteres |
| building | Opcional |
| floor | Opcional |
| head_user_id | Debe ser usuario con rol DEPT_HEAD |

---

## Reglas de Eliminación

- El DELETE es **soft-delete** (is_active = false)
- **No se puede desactivar** si tiene equipos asociados (retorna 409 Conflict)
- Se puede mudar equipos a otro departamento primero

---

*Relacionado: [[HU-03-Roles-Permisos-RBAC]], [[HU-04-Gestion-Equipos]]*