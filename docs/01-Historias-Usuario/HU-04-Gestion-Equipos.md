# HU-04: Gestión de Equipos

**Módulo:** Equipos (Core)  
**Actor:** ADMIN, DEPT_HEAD  
**Prioridad:** CRÍTICA

---

## Historia

> **Como** administrador o jefe de departamento, **quiero** registrar y gestionar los equipos tecnológicos del inventario **para que** estén centralizados, actualizados y trazables en todo momento.

---

## Criterios de Aceptación

- [ ] **CRUD completo** de equipos
- [ ] `inventory_number` **único e inmutable** — no se puede modificar después de creado
- [ ] Campo `status` con los 5 estados del sistema
- [ ] **Sin borrado físico** → estado `DECOMMISSIONED` como terminal
- [ ] Vinculación obligatoria a: categoría, departamento, ubicación
- [ ] Filtros por scope para DEPT_HEAD
- [ ] Búsqueda por inventory_number, nombre, serie
- [ ] Paginación en todos los listados
- [ ] Registro de auditoría: `EQUIPMENT_CREATED`, `EQUIPMENT_UPDATED`, `EQUIPMENT_STATUS_CHANGED`, `EQUIPMENT_DECOMMISSIONED`

---

## Modelo de Datos

```prisma
model Equipment {
  id              UUID      @id @default(uuid())
  inventory_number String   @unique  // Inmutable
  name            String
  description     String?
  serial_number   String?  @unique
  purchase_date   DateTime?
  purchase_cost   Decimal?
  
  // Foreign Keys
  category_id     UUID
  category        Category  @relation(fields: [category_id], references: [id])
  department_id   UUID
  department      Department @relation(fields: [department_id], references: [id])
  location_id     UUID?
  location        Location? @relation(fields: [location_id], references: [id])
  
  status          EquipmentStatus @default(OPERATIONAL)
  
  created_at      DateTime  @default(now())
  updated_at      DateTime  @updated_at
  
  // Relations
  maintenance_requests MaintenanceRequest[]
  loans                EquipmentLoan[]
  assignments          EquipmentAssignment[]
  audit_logs           AuditLog[]
}

enum EquipmentStatus {
  OPERATIONAL
  DEFECTIVE
  UNDER_REPAIR
  ON_LOAN
  DECOMMISSIONED
}
```

---

## API Reference

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /api/v1/equipment | Listar (paginado, filtros) |
| GET | /api/v1/equipment/:id | Ver equipo |
| POST | /api/v1/equipment | Crear equipo |
| PATCH | /api/v1/equipment/:id | Actualizar (no inventory_number) |
| PATCH | /api/v1/equipment/:id/status | Cambiar estado |
| DELETE | /api/v1/equipment/:id | Decomisionar (soft-delete) |

### GET /api/v1/equipment

**Query Params:**
```
?page=1&limit=20&search=laptop&departmentId=uuid&status=OPERATIONAL&categoryId=uuid
```

**Response:**
```json
{
  "data": [...],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "total_pages": 8
  }
}
```

### POST /api/v1/equipment

```json
{
  "inventory_number": "INV-2026-001",
  "name": "Laptop Dell XPS 15",
  "description": "Dell XPS 15 9520, 32GB RAM",
  "serial_number": "SN-12345678",
  "purchase_date": "2024-01-15",
  "purchase_cost": 1500.00,
  "category_id": "uuid",
  "department_id": "uuid",
  "location_id": "uuid"
}
```

---

## Validaciones

| Campo | Regla |
|-------|-------|
| inventory_number | Único, obligatorio, alfanumérico con guiones |
| name | Obligatorio, max 200 caracteres |
| serial_number | Único si se proporciona |
| category_id | Debe existir |
| department_id | Debe existir |
| location_id | Debe existir (opcional) |
| status | Uno de los 5 valores del enum |

---

## Estados y Transiciones

```
┌──────────────┐     ┌────────────┐     ┌──────────────┐
│ OPERATIONAL  │────►│ DEFECTIVE  │────►│UNDER_REPAIR │
└──────────────┘     └────────────┘     └──────────────┘
       ▲                                     │
       │     ┌────────────┐                 │
       └─────│  ON_LOAN   │◄────────────────┘
             └────────────┘
                    │
             ┌──────┴──────┐
             │ DECOMMISSIONED (terminal)
             └─────────────┘
```

---

## Notas Importantes

1. **inventory_number es inmutable** — cualquier intento de修改lo debe retornar 400
2. **Decomissioning es irreversible** — el equipo no puede volver a OPERATIONAL
3. **No se puede decomisionar un equipo ON_LOAN** — debe devolverse primero
4. Los filtros de scope se aplican automáticamente en el servicio

---

*Relacionado: [[HU-03-Roles-Permisos-RBAC]], [[HU-04b-Estados-Equipos]], [[HU-05-Departamentos]]*