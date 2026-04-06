# CA-10: Generación y Exportación de Reportes

**Feature:** Creación y exportación de reportes con límites y auditoría

---

## Escenario 1: Generar reporte de inventario por departamento

```gherkin
Scenario: Generar reporte de inventario por departamento
  Given un usuario ADMIN autenticado
  When el usuario solicita GET /api/v1/reports/inventory-by-department?departmentId=uuid
  Then el sistema DEBE retornar el conteo de equipos por estado
  And el sistema DEBE incluir metadatos:
    | generated_at | timestamp |
    | generated_by | email del usuario |
    | filters | parámetros aplicados |
```

## Escenario 2: Límite de exportaciones alcanzado

```gherkin
Scenario: Usuario alcanza límite de exportaciones
  Given un usuario que ha exportado 10 reportes en la última hora
  When el usuario intenta exportar un reporte adicional
  Then el sistema DEBE retornar HTTP 429 Too Many Requests
  And el sistema DEBE indicar el tiempo restante para reintentar
```

## Escenario 3: Exportar reporte de equipos defectuosos

```gherkin
Scenario: Exportar reporte de equipos defectuosos
  Given un usuario ADMIN autenticado
  When el usuario solicita GET /api/v1/reports/defective-equipment?format=csv
  Then el sistema DEBE retornar todos los equipos en DEFECTIVE y UNDER_REPAIR
  And el sistema DEBE incluir: inventory_number, name, department, days_in_state
```

---

## Límites de Exportación

| Límite | Valor |
|--------|-------|
| Solicitudes/hora | 10 por usuario |
| Registros/exportación | 10,000 |

---

*Relacionado: [[HU-11-Reportes]], [[CA-09-Auditoria]]*