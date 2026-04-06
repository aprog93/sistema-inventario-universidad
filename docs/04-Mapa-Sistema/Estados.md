# Estados del Sistema

## Estados de Equipos

| Estado | Descripción | Terminal | Transiciones |
|--------|-------------|----------|--------------|
| **OPERATIONAL** | Equipo funcionando correctamente | No | → DEFECTIVE, → ON_LOAN |
| **DEFECTIVE** | Equipo con fallas reportadas | No | → UNDER_REPAIR, → OPERATIONAL |
| **UNDER_REPAIR** | Equipo en taller/service | No | → OPERATIONAL, → DEFECTIVE |
| **ON_LOAN** | Equipo prestado a alguien | No | → OPERATIONAL |
| **DECOMMISSIONED** | Retirado del servicio | ✓ Sí | — ninguna |

### Diagrama de Transiciones

```
                    ┌──────────────┐
                    │ OPERATIONAL   │
                    └──────┬───────┘
                           │
           ┌───────────────┴───────────────┐
           ▼                               ▼
    ┌──────────────┐               ┌──────────────┐
    │  DEFECTIVE   │               │   ON_LOAN    │
    └──────┬───────┘               └──────┬───────┘
           │                               │
           ▼                               │
    ┌──────────────┐                       │
    │UNDER_REPAIR  │───────────────────────┘
    └──────┬───────┘
           │
           ▼
    ┌──────────────┐
    │DECOMMISSIONED│ ←─── Terminal, irreversible
    └──────────────┘
```

---

## Estados de Mantenimiento

| Estado | Descripción | Final |
|--------|-------------|-------|
| **PENDING** | Solicitud creada, espera aprobación | No |
| **APPROVED** | Aprobada, pendiente de asignación | No |
| **ASSIGNED** | Asignada a un técnico | No |
| **IN_PROGRESS** | Técnico trabajando en ella | No |
| **COMPLETED** | Mantenimiento finalizado | ✓ Sí |
| **CANCELLED** | Cancelada por el solicitante | ✓ Sí |
| **REJECTED** | Rechazada por el administrador | ✓ Sí |

### Diagrama de Transiciones

```
PENDING ──(approve)──► APPROVED ──(assign)──► ASSIGNED
    │                       │                    │
    │ (reject)              │ (start)            │ (complete)
    ▼                       ▼                    ▼
REJECTED               IN_PROGRESS ─────────► COMPLETED
                          │
                    (cancel - solicitante)
                          ▼
                       CANCELLED
```

---

## Estados de Préstamo

| Estado | Descripción |
|--------|-------------|
| **ACTIVE** | Préstamo vigente |
| **RETURNED** | Equipo devuelto |
| **OVERDUE** | Vencido sin devolver |

---

## Prioridades de Mantenimiento

| Prioridad | Descripción |
|-----------|-------------|
| **LOW** | Puede esperar |
| **MEDIUM** | Normal |
| **HIGH** | Urgente |
| **CRITICAL** | Bloquea operación |

---

## Tipos de Mantenimiento

| Tipo | Descripción |
|------|-------------|
| **PREVENTIVO** | Mantenimiento programado |
| **CORRECTIVO** | Reparación de falla |

---

*Relacionado: [[04-Mapa-Sistema/Actores]], [[04-Mapa-Sistema/Reglas-Negocio]]*