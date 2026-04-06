# Fase 2: Operaciones de Inventario

**Objetivo:** Implementar mantenimiento, préstamos y movimientos de equipos con flujos de estado completos.

**Complejidad:** L  
**Tareas:** 10  
**Dependencias:** Fase 1 completa

---

## Descripción

Esta fase cubre las operaciones clave del inventario:
- Extensiones al schema (Maintenance, Loans, Assignments)
- Flujo completo de mantenimiento con estados
- Gestión de préstamos con vencimiento automático
- Transferencias entre departamentos

---

## Tareas

### Tarea 2.1: Schema: Maintenance, Loans, Assignments
**Estimación:** S  
**Descripción:** Extender Prisma con MaintenanceRequest, EquipmentLoan, EquipmentAssignment.

### Tarea 2.2: Módulo de Mantenimiento (CRUD)
**Estimación:** M  
**Descripción:** Crear solicitudes, listar, filtrar por estado.

### Tarea 2.3: Máquina de Estados de Mantenimiento
**Estimación:** M  
**Descripción:** Validar transiciones: PENDING → APPROVED → ASSIGNED → IN_PROGRESS → COMPLETED (con CANCELLED, REJECTED).

### Tarea 2.4: Asignación de Técnicos
**M**  
**Descripción:** ADMIN asigna TECH a solicitud, notificación vía BullMQ.

### Tarea 2.5: Módulo de Préstamos
**Estimación:** M  
**Descripción:** Crear, devolver, listar préstamos activos/vencidos.

### Tarea 2.6: Estado ON_LOAN Automático
**Estimación:** S  
**Descripción:** Al crear préstamo → equipo pasa a ON_LOAN; al devolver → OPERATIONAL.

### Tarea 2.7: Job de Vencimientos
**Estimación:** M  
**Descripción:** BullMQ cron job que marca préstamos OVERDUE y notifica.

### Tarea 2.8: Módulo de Movimientos
**Estimación:** M  
**Descripción:** Transferir equipos entre departamentos, registro en equipment_assignments.

### Tarea 2.9: Historial de Movimientos
**Estimación:** S  
**Descripción:** Endpoint GET /equipment/:id/movements con timeline.

### Tarea 2.10: Tests de Integración Fase 2
**Estimación:** M  
**Descripción:** Tests de flujos completos (mantenimiento, préstamos, transferencias).

---

## Diagrama de Flujo: Mantenimiento

```
DEPT_HEAD ──(create)──► PENDING ──(approve)──► APPROVED
                                         │
                                         └──(assign)──► ASSIGNED
                                                            │
                                            (start)         │
                                              ▼             ▼
                                          IN_PROGRESS ◄────┘
                                               │
                                          (complete)
                                               ▼
                                          COMPLETED
```

---

## Criterios de Completado

- [ ] Schema extendido con Maintenance, Loans, Assignments
- [ ] CRUD de solicitudes de mantenimiento
- [ ] Transiciones de estado funcionando
- [ ] Asignación de técnicos con notificaciones
- [ ] Registro y devolución de préstamos
- [ ] Estado ON_LOAN automático
- [ ] Job de vencimientos funcionando
- [ ] Transferencias entre departamentos
- [ ] Historial de movimientos accesible

---

*Relacionado: [[Indice]], [[Fase-1]], [[Fase-3]]