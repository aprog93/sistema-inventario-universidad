# HU-09: Gestión de Préstamos

**Módulo:** Préstamos  
**Actor:** ADMIN, DEPT_HEAD  
**Prioridad:** ALTA

---

## Historia

> **Como** administrador o jefe de departamento, **quiero** registrar el préstamo de equipos a personas **para que** haya trazabilidad de quién tiene cada equipo, cuándo debe devolverlo, y generar alertas de vencimiento.

---

## Criterios de Aceptación

- [ ] Registrar préstamo: borrower, start_date, expected_return_date
- [ ] Al crear préstamo: equipo pasa a estado **ON_LOAN**
- [ ] Registrar devolución: actual_return_date, equipo vuelve a **OPERATIONAL**
- [ ] Estados del préstamo: **ACTIVE**, **RETURNED**, **OVERDUE**
- [ ] Job de verificación (BullMQ) que marca vencidos
- [ ] Notificación de vencimiento al dept_head
- [ ] No se puede prestar equipo que ya esté en ON_LOAN
- [ ] Registro de auditoría: `EQUIPMENT_LOANED`, `EQUIPMENT_RETURNED`

---

## Modelo de Datos

```prisma
model EquipmentLoan {
  id                    UUID      @id @default(uuid())
  equipment_id          UUID
  equipment             Equipment @relation(fields: [equipment_id], references: [id])
  
  borrower_name         String    // Nombre de quien toma prestado
  borrower_id           String?   // Carnet/ID institucional (opcional)
  borrower_email        String?   // Email de contacto
  
  start_date            DateTime
  expected_return_date  DateTime
  actual_return_date    DateTime?
  
  status                LoanStatus @default(ACTIVE)
  
  notes                 String?
  
  created_by            UUID
  created_by_user       User      @relation(fields: [created_by], references: [id])
  
  created_at            DateTime  @default(now())
  updated_at            DateTime  @updated_at
}

enum LoanStatus {
  ACTIVE
  RETURNED
  OVERDUE
}
```

---

## API Reference

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /api/v1/loans | Listar préstamos |
| GET | /api/v1/loans/active | Préstamos activos |
| GET | /api/v1/loans/overdue | Préstamos vencidos |
| POST | /api/v1/loans | Crear préstamo |
| POST | /api/v1/loans/:id/return | Registrar devolución |
| POST | /api/v1/loans/:id/extend | Extender fecha esperada |

---

## Flujo de Préstamo

```
1. ADMIN o DEPT_HEAD crea préstamo
   - borrower_name: "Prof. García"
   - start_date: "2026-04-01"
   - expected_return_date: "2026-04-15"

2. Sistema:
   - Crea EquipmentLoan status=ACTIVE
   - Cambia Equipment.status = ON_LOAN
   - Registra auditoría EQUIPMENT_LOANED

3. Job diario (BullMQ cron):
   - Busca expected_return_date < hoy
   - status = OVERDUE
   - Notifica al dept_head

4. Devolución:
   - ADMIN registra return
   - EquipmentLoan.actual_return_date = hoy
   - EquipmentLoan.status = RETURNED
   - Equipment.status = OPERATIONAL
   - Registra auditoría EQUIPMENT_RETURNED
```

---

## Validaciones

| Campo | Regla |
|-------|-------|
| equipment_id | Debe estar en estado OPERATIONAL |
| borrower_name | Obligatorio |
| expected_return_date | Debe ser mayor a start_date |
| expected_return_date | Max 90 días desde inicio |

---

*Relacionado: [[HU-04-Gestion-Equipos]], [[HU-04b-Estados-Equipos]], [[HU-03-Roles-Permisos-RBAC]]*