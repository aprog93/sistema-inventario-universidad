# HU-12: Dashboard por Rol

**Módulo:** Dashboard  
**Actor:** Todos (ADMIN, DEPT_HEAD, TECH, AUDITOR)  
**Prioridad:** MEDIA

---

## Historia

> **Como** usuario autenticado del sistema, **quiero** ver un panel de control con métricas relevantes a mi rol **para que** tenga visibilidad inmediata del estado del inventario y pueda tomar acciones rápidas.

---

## Criterios de Aceptación

- [ ] **Dashboard personalizado por rol**
- [ ] Datos cacheados en Redis (TTL 5 minutos)
- [ ] Métricas relevantes por actor
- [ ] Actualización en tiempo real de contadores críticos

---

## Dashboard: ADMIN (Vista Global)

| Métrica | Descripción |
|---------|-------------|
| Total Equipos | Cantidad total en inventario |
| Equipos Operacionales | Porcentaje vs total |
| Equipos Defectuosos | Requieren atención |
| Equipos en Mantenimiento | En taller |
| Préstamos Activos | Equipos fuera |
| Préstamos Vencidos | Requieren gestión |
| Solicitudes Pendientes | Por aprobar |
| Actividad Reciente | Últimos 10 eventos |

---

## Dashboard: DEPT_HEAD (Vista Departamental)

| Métrica | Descripción |
|---------|-------------|
| Equipos en Mi Depto | Total del departamento |
| Equipos Operacionales | Porcentaje departamental |
| Equipos Defectuosos | Del dept |
| Préstamos Activos | Del dept |
| Mis Solicitudes | Mantenimientos solicitados |
| Actividad Reciente | Del dept |

---

## Dashboard: TECH (Vista de Técnico)

| Métrica | Descripción |
|---------|-------------|
| Asignadas a Mí | Mantenimientos pendientes |
| En Progreso | Trabajando actualmente |
| Completadas | Este mes |
| Promedio Tiempo | Días promedio por trabajo |

---

## Dashboard: AUDITOR (Vista de Auditoría)

| Métrica | Descripción |
|---------|-------------|
| Eventos Hoy | Acciones registradas |
| Intentos Fallidos | Logins fallidos |
| Exportaciones | Reportes exportados |
| Actividad Reciente | Últimos logs |

---

## API Reference

### GET /api/v1/dashboard

**Response:**
```json
{
  "role": "ADMIN",
  "metrics": {
    "total_equipment": 270,
    "operational": 230,
    "defective": 15,
    "under_repair": 10,
    "on_loan": 12,
    "decommissioned": 3,
    "active_loans": 12,
    "overdue_loans": 3,
    "pending_maintenance": 8
  },
  "recent_activity": [
    {
      "action": "EQUIPMENT_CREATED",
      "user": "admin@universidad.edu",
      "timestamp": "2026-04-05T10:30:00Z"
    }
  ],
  "generated_at": "2026-04-05T10:30:00Z"
}
```

---

## Notas de Implementación

- Redis cache con TTL de 5 minutos
- Queries agregadas (COUNT, GROUP BY) — no iterar sobre entidades
- Include en respuesta: role del usuario, no enviar métricas no autorizadas

---

*Relacionado: [[HU-03-Roles-Permisos-RBAC]], [[HU-04-Gestion-Equipos]], [[HU-08-Mantenimiento]]*