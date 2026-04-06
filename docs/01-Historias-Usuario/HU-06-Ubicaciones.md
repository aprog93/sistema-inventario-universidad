# HU-06: Gestión de Ubicaciones

**Módulo:** Ubicaciones  
**Actor:** ADMIN  
**Prioridad:** MEDIA

---

## Historia

> **Como** administrador del sistema, **quiero** definir ubicaciones físicas (edificio, piso, sala) **para que** pueda rastrear la ubicación exacta de cada equipo dentro del campus universitario.

---

## Criterios de Aceptación

- [ ] **Estructura jerárquica:** Edificio → Piso → Sala
- [ ] CRUD completo de ubicaciones
- [ ] Una ubicación pertenece a un **departamento**
- [ ] Una ubicación puede tener **ubicación padre** (para jerarquía)
- [ ] No se puede eliminar si tiene equipos asignados
- [ ] Registro de auditoría: `LOCATION_CREATED`, `LOCATION_UPDATED`

---

## Modelo de Datos

```prisma
model Location {
  id            UUID      @id @default(uuid())
  name          String    // Ej: "Laboratorio 201"
  type          LocationType  // BUILDING, FLOOR, ROOM
  building      String?   // Nombre del edificio
  floor         String?   // Piso (opcional)
  room          String?   // Número de sala
  
  department_id UUID
  department    Department @relation(fields: [department_id], references: [id])
  
  parent_id     UUID?     // Ubicación padre
  parent        Location? @relation("LocationHierarchy", fields: [parent_id], references: [id])
  children      Location[] @relation("LocationHierarchy")
  
  is_active     Boolean   @default(true)
  created_at    DateTime  @default(now())
  
  equipment     Equipment[]
}

enum LocationType {
  BUILDING
  FLOOR
  ROOM
}
```

---

## API Reference

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /api/v1/locations | Listar ubicaciones (opcional: tree=true) |
| GET | /api/v1/locations/:id | Ver ubicación |
| POST | /api/v1/locations | Crear ubicación |
| PATCH | /api/v1/locations/:id | Actualizar |
| DELETE | /api/v1/locations/:id | Desactivar |

---

## Ejemplo de Estructura

```json
{
  "name": "Edificio Principal",
  "type": "BUILDING",
  "children": [
    {
      "name": "Piso 1",
      "type": "FLOOR",
      "children": [
        { "name": "Sala 101", "type": "ROOM" },
        { "name": "Sala 102", "type": "ROOM" }
      ]
    }
  ]
}
```

---

*Relacionado: [[HU-05-Departamentos]], [[HU-04-Gestion-Equipos]]*