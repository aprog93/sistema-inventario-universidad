# HU-11: Generación de Reportes

**Módulo:** Reportes  
**Actor:** ADMIN, AUDITOR (ADMIN + DEPT_HEAD pueden crear/exportar)  
**Prioridad:** MEDIA

---

## Historia

> **Como** administrador o auditor, **quiero** generar reportes operativos y gerenciales **para que** la toma de decisiones esté basada en datos actualizados del inventario y pueda exportarlos para análisis externo.

---

## Criterios de Aceptación

- [ ] **Tipos de reportes:**
  - Inventario por departamento
  - Equipos defectuosos
  - Antigüedad de equipos
  - Estado de mantenimiento
  - Préstamos vigentes
- [ ] Filtros: fecha, departamento, estado, categoría
- [ ] **Exportación limitada:** rate limit + límite de registros por exportación
- [ ] Toda exportación es **auditada**
- [ ] Formatos: JSON, CSV
- [ ] Metadatos en respuesta: fecha de generación, usuario, filtros aplicados

---

## API Reference

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /api/v1/reports/inventory-by-department | Inventario por dept |
| GET | /api/v1/reports/defective-equipment | Equipos defectuosos |
| GET | /api/v1/reports/equipment-aging | Antigüedad |
| GET | /api/v1/reports/maintenance-status | Estado de mantenimientos |
| GET | /api/v1/reports/active-loans | Préstamos activos |
| GET | /api/v1/reports/summary | Resumen general |

### GET /api/v1/reports/inventory-by-department

**Query Params:**
```
?departmentId=uuid&format=csv
```

**Response (JSON):**
```json
{
  "data": [
    {
      "department": "Ingeniería",
      "total": 45,
      "operational": 38,
      "defective": 3,
      "under_repair": 2,
      "on_loan": 1,
      "decommissioned": 1
    }
  ],
  "meta": {
    "generated_at": "2026-04-05T10:00:00Z",
    "generated_by": "admin@universidad.edu",
    "filters": { "departmentId": "uuid" },
    "format": "json"
  }
}
```

---

## Límites de Exportación

| Límite | Valor |
|--------|-------|
| Solicitudes por hora | 10 por usuario |
| Registros por exportación | 10,000 |
| Formatos disponibles | JSON, CSV |

---

## Reglas de Seguridad

- [ ] Rate limiting por usuario
- [ ] Toda exportación genera evento de auditoría: `REPORT_EXPORTED`
- [ ] Metadatos incluyen: report_type, format, record_count, user_id, filters

---

## Reporte: Equipos Defectuosos

```json
{
  "data": [
    {
      "equipment_id": "uuid",
      "inventory_number": "INV-2026-001",
      "name": "Laptop Dell XPS",
      "department": "Ingeniería",
      "days_in_defective": 15,
      "maintenance_request_id": "uuid",
      "maintenance_status": "PENDING"
    }
  ]
}
```

---

## Reporte: Antigüedad

```json
{
  "data": [
    {
      "range": "0-1 año",
      "count": 120
    },
    {
      "range": "1-3 años",
      "count": 85
    },
    {
      "range": "3-5 años",
      "count": 45
    },
    {
      "range": "5+ años",
      "count": 20
    }
  ]
}
```

---

*Relacionado: [[HU-04-Gestion-Equipos]], [[HU-13-Auditoria]]*