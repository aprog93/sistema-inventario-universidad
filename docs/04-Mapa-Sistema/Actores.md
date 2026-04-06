# Actores y Permisos

## Roles del Sistema

| Rol | Descripción | Scope principal |
|-----|-------------|-----------------|
| **ADMIN** | Control total del sistema | Global |
| **DEPT_HEAD** | Responsable de áreas tipo departamento | Áreas `DEPARTMENT` bajo su responsabilidad |
| **TECH** | Técnico general de mantenimiento | Asignaciones de mantenimiento |
| **LAB_TECH** | Responsable de laboratorios | Áreas `LAB` bajo su responsabilidad |
| **AUDITOR** | Acceso de solo lectura | Global (solo lectura) |

---

## Regla central de responsabilidad contextual

- Si `area.type = DEPARTMENT` → responsable esperado: `DEPT_HEAD`
- Si `area.type = LAB` → responsable esperado: `LAB_TECH`

Esto significa que la responsabilidad ya no depende solo del rol, sino también del **tipo de área** al que pertenece el equipo.

---

## Matriz resumida de permisos

### Equipos

| Acción | ADMIN | DEPT_HEAD | LAB_TECH | TECH | AUDITOR |
|--------|-------|-----------|----------|------|---------|
| Listar | ✓ | ✓ (áreas `DEPARTMENT`) | ✓ (áreas `LAB`) | ✓ (si está asignado por mantenimiento) | ✓ |
| Ver detalle | ✓ | ✓ | ✓ | ✓ | ✓ |
| Crear | ✓ | ✓ (área `DEPARTMENT`) | ✓ (área `LAB`) | ✗ | ✗ |
| Actualizar | ✓ | ✓ (área `DEPARTMENT`) | ✓ (área `LAB`) | ✗ | ✗ |
| Cambiar estado | ✓ | ✓ | ✓ | ✗ | ✗ |
| Descomisionar | ✓ | ✗ | ✗ | ✗ | ✗ |

### Áreas

| Acción | ADMIN | DEPT_HEAD | LAB_TECH | TECH | AUDITOR |
|--------|-------|-----------|----------|------|---------|
| Listar | ✓ | ✓ | ✓ | ✓ | ✓ |
| Crear | ✓ | ✗ | ✗ | ✗ | ✗ |
| Actualizar | ✓ | ✗ | ✗ | ✗ | ✗ |
| Reorganizar jerarquía | ✓ | ✗ | ✗ | ✗ | ✗ |

### Mantenimiento

| Acción | ADMIN | DEPT_HEAD | LAB_TECH | TECH | AUDITOR |
|--------|-------|-----------|----------|------|---------|
| Listar | ✓ | ✓ (equipos de sus áreas) | ✓ (equipos de sus laboratorios) | ✓ (asignado) | ✓ |
| Crear solicitud | ✓ | ✓ | ✓ | ✗ | ✗ |
| Aprobar | ✓ | ✗ | ✗ | ✗ | ✗ |
| Asignar | ✓ | ✗ | ✗ | ✗ | ✗ |
| Ejecutar | ✓ | ✗ | ✗ | ✓ | ✗ |

---

## Scope automático recomendado

### DEPT_HEAD
- Equipos: `WHERE area.type = DEPARTMENT AND area.responsible_user_id = user.id`
- Mantenimiento: equipos ubicados en áreas departamentales bajo su responsabilidad

### LAB_TECH
- Equipos: `WHERE area.type = LAB AND area.responsible_user_id = user.id`
- Mantenimiento: equipos ubicados en laboratorios bajo su responsabilidad

### TECH
- Mantenimiento: `WHERE assigned_to = user.id`
- Equipos: solo contexto de ejecución técnica, no de responsabilidad organizacional

### AUDITOR
- Sin filtros de responsabilidad
- Solo métodos de lectura

### ADMIN
- Sin filtros
- Acceso completo

---

## Atributos de usuario relevantes

```typescript
interface User {
  id: UUID;
  email: string;
  first_name: string;
  last_name: string;
  role: Role;               // ADMIN | DEPT_HEAD | TECH | LAB_TECH | AUDITOR
  area_id?: UUID | null;    // Área principal o contexto organizacional
  is_active: boolean;
}
```

---

*Relacionado: [[04-Mapa-Sistema/Reglas-Negocio]], [[04-Mapa-Sistema/Modelo-Datos]], [[04-Mapa-Sistema/Arquitectura]]*
