# 02 - Criterios de Aceptación

> Escenarios Gherkin para flujos críticos del sistema

## Índice de Features

### Feature 1: Autenticación
- [[CA-01-Autenticacion|CA-01: Login y Sesiones]]

### Feature 2: Equipos
- [[CA-02-Registro-Equipos|CA-02: Registro de Equipos]]
- [[CA-03-Estados-Equipos|CA-03: Estados y Transiciones]]
- [[CA-04-Operaciones-Equipos|CA-04: CRUD y Decomiso]]

### Feature 3: Mantenimiento
- [[CA-05-Mantenimiento-Workflow|CA-05: Flujo de Mantenimiento]]

### Feature 4: Préstamos
- [[CA-06-Prestamos|CA-06: Gestión de Préstamos]]

### Feature 5: Movimientos
- [[CA-07-Transferencias|CA-07: Transferencias entre Deptos]]

### Feature 6: RBAC
- [[CA-08-RBAC-Scope|CA-08: Control de Acceso con Scope]]

### Feature 7: Auditoría
- [[CA-09-Auditoria|CA-09: Sistema de Auditoría]]

### Feature 8: Reportes
- [[CA-10-Reportes|CA-10: Generación y Exportación]]

---

## Formato Gherkin

Cada feature sigue la estructura:

```gherkin
Feature: [Nombre del Feature]

  Scenario: [Título del escenario]
    Given [Condición inicial]
    When [Acción realizada]
    Then [Resultado esperado]
    And [Condición adicional]
```

### Convenciones

- **Given**: Precondiciones (estado del sistema, datos existentes)
- **When**: Acción que ejecuta el actor
- **Then**: Resultado esperado (aserciones)
- **And**: Condiciones adicionales

---

## Estado de Cobertura

| Feature | Escenarios | Estado |
|---------|------------|--------|
| Autenticación | 5 | ✓ Completo |
| Equipos (Registro) | 4 | ✓ Completo |
| Equipos (Estados) | 3 | ✓ Completo |
| Mantenimiento | 4 | ✓ Completo |
| Préstamos | 3 | ✓ Completo |
| Transferencias | 2 | ✓ Completo |
| RBAC | 4 | ✓ Completo |
| Auditoría | 3 | ✓ Completo |
| Reportes | 3 | ✓ Completo |
| **Total** | **31** | **100%** |

---

*Vault-Tec says: Verify everything, trust nothing.*