# HU-07: Gestión de Categorías

**Módulo:** Categorías  
**Actor:** ADMIN  
**Prioridad:** MEDIA

---

## Historia

> **Como** administrador del sistema, **quiero** definir categorías de equipos (laptops, proyectores, switches, impresoras, etc.) **para que** el inventario esté clasificado y pueda generar reportes por tipo de equipo.

---

## Criterios de Aceptación

- [ ] **CRUD completo** de categorías
- [ ] Campos: `name`, `code`, `description`, `icon` (emoji o nombre de icono)
- [ ] Código único
- [ ] No se puede eliminar si tiene equipos asociados
- [ ] Registro de auditoría: `CATEGORY_CREATED`, `CATEGORY_UPDATED`

---

## Modelo de Datos

```prisma
model Category {
  id          UUID      @id @default(uuid())
  name        String    // Ej: "Laptop"
  code        String    @unique  // Ej: "LAPTOP"
  description String?
  icon        String?   // Ej: "💻" o "laptop"
  is_active   Boolean   @default(true)
  created_at  DateTime  @default(now())
  
  equipment   Equipment[]
}
```

---

## Categorías Predefinidas (Seed)

| Código | Nombre | Icono |
|--------|--------|-------|
| LAPTOP | Laptop | 💻 |
| DESKTOP | Computadora de Escritorio | 🖥️ |
| PROJECTOR | Proyector | 📽️ |
| PRINTER | Impresora | 🖨️ |
| SWITCH | Switch de Red | 🔄 |
| ROUTER | Router | 📡 |
| SERVER | Servidor | 🗄️ |
| TABLET | Tableta | 📱 |
| MONITOR | Monitor | 🖵️ |
| PHONE | Teléfono IP | 📞 |

---

## API Reference

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /api/v1/categories | Listar categorías |
| POST | /api/v1/categories | Crear categoría |

---

*Relacionado: [[HU-04-Gestion-Equipos]]*