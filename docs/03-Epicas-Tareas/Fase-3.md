# Fase 3: Visibilidad y Reportes

**Objetivo:** Dashboard por rol, reportes operativos/gerenciales con exportación auditada.

**Complejidad:** M  
**Tareas:** 10  
**Dependencias:** Fase 1 y 2 completas

---

## Descripción

Esta fase proporciona visibilidad:
- Reportes con filtros y exportación
- Dashboard personalizado por rol
- Frontend completo para gestión

---

## Tareas

### Tarea 3.1: Módulo de Reportes (Backend)
**Estimación:** M  
**Descripción:** Endpoints: inventory-by-dept, defective, aging, maintenance, active-loans.

### Tarea 3.2: Exportación con Límites
**Estimación:** M  
**Descripción:** CSV/Excel export, rate limiting por usuario, auditoría de exportación.

### Tarea 3.3: Dashboard Backend (Aggregations)
**Estimación:** M  
**Descripción:** Queries de métricas por rol con Redis cache (TTL 5 min).

### Tarea 3.4: Dashboard Frontend (ADMIN)
**Estimación:** L  
**Descripción:** Vista global: totales, alertas, actividad reciente, gráficos.

### Tarea 3.5: Dashboard Frontend (DEPT_HEAD)
**Estimación:** M  
**Descripción:** Vista departamental: equipos, mantenimientos, préstamos del dept.

### Tarea 3.6: Dashboard Frontend (TECH)
**Estimación:** S  
**Descripción:** Vista de técnico: órdenes asignadas, pendientes, historial.

### Tarea 3.7: Dashboard Frontend (AUDITOR)
**Estimación:** S  
**Descripción:** Vista de auditoría: logs recientes, intentos fallidos, exportaciones.

### Tarea 3.8: Frontend: Listado de Equipos
**Estimación:** M  
**Descripción:** Tabla con filtros, paginación, búsqueda, acciones por rol.

### Tarea 3.9: Frontend: Formularios
**Estimación:** M  
**Descripción:** Forms para equipos, mantenimiento, préstamos con validación.

### Tarea 3.10: Tests E2E Fase 3
**Estimación:** M  
**Descripción:** Playwright: flujos de dashboard y reportes.

---

## Dashboard por Rol

| Rol | Métricas |
|-----|----------|
| ADMIN | Total equipos, operacionales, defectivos, mantenimientos, préstamos |
| DEPT_HEAD | Equipos dept, operacionales dept, defectivos dept, préstamos dept |
| TECH | Asignadas, en progreso, completadas |
| AUDITOR | Eventos hoy, intentos fallidos, exportaciones |

---

## Criterios de Completado

- [ ] Endpoints de reportes funcionando
- [ ] Exportación con rate limit y auditoría
- [ ] Dashboard backend con cache
- [ ] Dashboard frontend por rol
- [ ] Listado de equipos con filtros
- [ ] Formularios de CRUD funcionando
- [ ] Tests E2E pasando

---

*Relacionado: [[Indice]], [[Fase-2]], [[Fase-4]]