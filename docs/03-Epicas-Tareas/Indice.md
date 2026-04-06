# 03 - Épicas y Tareas

> Desglose de tareas por fase de implementación

## Índice de Épicas

### Fase 1: Fundación
- [[Fase-1|Fase 1: Auth, Usuarios, Equipos]]
- **13 tareas** | Complejidad XL

### Fase 2: Operaciones
- [[Fase-2|Fase 2: Mantenimiento, Préstamos, Movimientos]]
- **10 tareas** | Complejidad L

### Fase 3: Visibilidad
- [[Fase-3|Fase 3: Reportes, Dashboard]]
- **10 tareas** | Complejidad M

### Fase 4: Hardening
- [[Fase-4|Fase 4: Seguridad, Optimización]]
- **12 tareas** | Complejidad M

---

## Resumen de Complejidad

| Fase | Épica | Tareas | Complejidad | Dependencias |
|------|-------|--------|-------------|--------------|
| 1 | Fundación | 13 | XL | — |
| 2 | Operaciones | 10 | L | Fase 1 |
| 3 | Visibilidad | 10 | M | Fase 1 + 2 |
| 4 | Hardening | 12 | M | Fase 1 + 2 + 3 |
| **Total** | | **45** | | |

---

## Convenciones de Tareas

- **S** (Small): 1-2 días
- **M** (Medium): 3-5 días  
- **L** (Large): 1-2 semanas
- **XL** (Extra Large): 2-4 semanas

---

## Formato de Tarea

```
### Tarea X.X: [Título]
**Estimación:** M
**Descripción:** [Detalles de implementación]
**Dependencias:** [Tareas que deben completarse antes]
```

---

*Vault-Tec says: Measure twice, cut once.*