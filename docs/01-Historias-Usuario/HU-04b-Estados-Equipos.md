# HU-04b: Estados de Equipos

**Módulo:** Equipos (Core)  
**Actor:** ADMIN, DEPT_HEAD, TECH  
**Prioridad:** ALTA

---

## Historia

> **Como** usuario del sistema, **quiero** que los equipos tengan un estado que refleje su situación actual **para que** pueda gestionar el inventario correctamente y tomar decisiones informadas sobre su uso.

---

## Estados Definidos

| Estado | Descripción | Transiciones Permitidas |
|--------|-------------|------------------------|
| **OPERATIONAL** | Equipo funcionando correctamente | → DEFECTIVE, → ON_LOAN |
| **DEFECTIVE** | Equipo con fallas reportadas | → UNDER_REPAIR, → OPERATIONAL |
| **UNDER_REPAIR** | Equipo en mantenimiento | → OPERATIONAL, → DEFECTIVE |
| **ON_LOAN** | Equipo prestado a alguien | → OPERATIONAL |
| **DECOMMISSIONED** | Retirado del servicio (terminal) | — ninguna |

---

## Reglas de Negocio

1. **DECOMMISSIONED es terminal** — No hay transición desde este estado
2. **Equipo en préstamo no puede decomisionarse** — debe devolverse primero
3. **Cambio de estado genera auditoría** — registra: `before_status`, `after_status`, `user_id`, `reason`
4. **Cambio a DEFECTIVE requiere理由** — el usuario debe proporcionar descripción del problema

---

## API para Cambios de Estado

### PATCH /api/v1/equipment/:id/status

**Request:**
```json
{
  "status": "DEFECTIVE",
  "reason": "Pantalla con píxeles muertos",
  "created_defect_report": true
}
```

**Response (200):**
```json
{
  "id": "uuid",
  "status": "DEFECTIVE",
  "updated_at": "2026-04-05T10:30:00Z"
}
```

---

## Validaciones por Transición

| Desde | Hacia | Validación Extra |
|-------|-------|------------------|
| OPERATIONAL | DEFECTIVE | reason requerido |
| DEFECTIVE | UNDER_REPAIR | Debe existir solicitud de mantenimiento aprobada |
| UNDER_REPAIR | OPERATIONAL | Mantenimiento completado |
| ON_LOAN | OPERATIONAL | Préstamo devuelto (automático al devolver) |
| ANY | DECOMMISSIONED | No puede si tiene préstamo activo |

---

## Flujo de Example: Reportar Falla

```
1. DEPT_HEAD detecta problema en equipo OPERATIONAL
2. Envía PATCH /equipment/:id/status → DEFECTIVE
3. Sistema:
   - Actualiza estado
   - Crea registro de auditoría
   - Opcional: crea automáticamente solicitud de mantenimiento
4. ADMIN revisa y decide:
   - Aprobar mantenimiento → UNDER_REPAIR
   - Marcar como no reparable → DECOMMISSIONED
```

---

*Relacionado: [[HU-04-Gestion-Equipos]], [[HU-08-Mantenimiento]]*