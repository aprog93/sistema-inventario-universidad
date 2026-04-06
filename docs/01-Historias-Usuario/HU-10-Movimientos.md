# HU-10: Movimientos de Equipos

**Módulo:** Movimientos de Equipos  
**Actor:** ADMIN, DEPT_HEAD  
**Prioridad:** ALTA

---

## Historia

> **Como** administrador o jefe de departamento, **quiero** transferir equipos entre departamentos **para que** el inventario refleje la realidad organizativa y exista un historial completo de movimientos.

---

## Criterios de Aceptación

- [ ] Transferir equipo de un departamento a otro
- [ ] Registrar: from_department_id, to_department_id, reason, assigned_at
- [ ] Actualizar department_id del equipo
- [ ] DEPT_HEAD solo puede transferir equipos de su departamento
- [ ] ADMIN puede transferir cualquier equipo
- [ ] Historial completo de movimientos accesible
- [ ] Registro de auditoría: `EQUIPMENT_TRANSFERRED`

---

## Modelo de Datos

```prisma
model EquipmentAssignment {
  id                UUID      @id @default(uuid())
  equipment_id      UUID
  equipment         Equipment @relation(fields: [equipment_id], references: [id])
  
  from_department_id UUID
  from_department   Department @relation("FromDepartment", fields: [from_department_id], references: [id])
  
  to_department_id   UUID
  to_department     Department @relation("ToDepartment", fields: [to_department_id], references: [id])
  
  reason            String
  
  performed_by      UUID
  performed_by_user  User      @relation(fields: [performed_by], references: [id])
  
  assigned_at       DateTime  @default(now())
}
```

---

## API Reference

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /api/v1/equipment/:id/assignments | Historial de transferencias |
| POST | /api/v1/equipment/:id/transfer | Transferir equipo |
| GET | /api/v1/assignments | Lista global de movimientos |

### POST /api/v1/equipment/:id/transfer

**Request:**
```json
{
  "to_department_id": "uuid-destino",
  "reason": "Reasignación de recursos al departamento de Ciencias"
}
```

---

## Validaciones

| Campo | Regla |
|-------|-------|
| to_department_id | Debe existir y ser diferente del actual |
| equipment_id | Debe estar en estado OPERATIONAL o DEFECTIVE |
| reason | Obligatorio, min 10 caracteres |
| scope | DEPT_HEAD solo puede transferir si from_department == su dept |

---

## Historial de Movimientos

```json
GET /api/v1/equipment/{equipment-id}/assignments

[
  {
    "id": "uuid",
    "from_department": "Ingeniería",
    "to_department": "Ciencias",
    "reason": "Reasignación de laboratorio",
    "performed_by": "Juan Pérez",
    "assigned_at": "2026-03-15T10:00:00Z"
  },
  {
    "id": "uuid",
    "from_department": "Ciencias",
    "to_department": "Ingeniería",
    "reason": "Devolución post-mantenimiento",
    "performed_by": "Admin",
    "assigned_at": "2026-01-20T14:30:00Z"
  }
]
```

---

*Relacionado: [[HU-04-Gestion-Equipos]], [[HU-05-Departamentos]], [[HU-03-Roles-Permisos-RBAC]]*