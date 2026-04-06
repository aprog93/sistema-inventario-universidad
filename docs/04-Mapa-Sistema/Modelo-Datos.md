# Modelo de Datos

## Entidades principales

### Role

```prisma
enum RoleName {
  ADMIN
  DEPT_HEAD
  TECH
  LAB_TECH
  AUDITOR
}
```

### Area

```prisma
enum AreaType {
  DEPARTMENT
  LAB
}

model Area {
  id                  String   @id @default(uuid())
  name                String
  code                String   @unique
  description         String?
  type                AreaType
  parent_id           String?
  responsible_user_id String?
  is_active           Boolean  @default(true)
  created_at          DateTime @default(now())
  updated_at          DateTime @updatedAt
}
```

### User

```prisma
model User {
  id            String   @id @default(uuid())
  email         String   @unique
  password_hash String
  first_name    String
  last_name     String
  role_id       String
  area_id       String?
  is_active     Boolean  @default(true)
  created_at    DateTime @default(now())
  updated_at    DateTime @updatedAt
}
```

### Equipment

```prisma
model Equipment {
  id               String          @id @default(uuid())
  inventory_number String          @unique
  name             String
  description      String?
  serial_number    String?         @unique
  purchase_date    DateTime?
  purchase_cost    Decimal?
  category_id      String
  area_id          String?
  location_id      String?
  status           EquipmentStatus @default(OPERATIONAL)
  created_at       DateTime        @default(now())
  updated_at       DateTime        @updatedAt
}
```

### Location

```prisma
model Location {
  id         String   @id @default(uuid())
  name       String
  type       LocationType
  building   String?
  floor      String?
  room       String?
  area_id    String?
  parent_id  String?
  is_active  Boolean  @default(true)
  created_at DateTime @default(now())
}
```

### EquipmentAssignment

```prisma
model EquipmentAssignment {
  id           String   @id @default(uuid())
  equipment_id String
  from_area_id String?
  to_area_id   String?
  reason       String
  performed_by String
  assigned_at  DateTime @default(now())
}
```

---

## Relación conceptual

```text
User ────── Role
  │
  └──────► Area ◄───── Area (parent)
             │
             ├──────► Equipment ◄──── Category
             │            │
             │            ├──── MaintenanceRequest
             │            ├──── EquipmentLoan
             │            └──── EquipmentAssignment
             │
             └──────► Location
```

---

## Regla de responsabilidad

```text
Area.type = DEPARTMENT -> responsable esperado = DEPT_HEAD
Area.type = LAB        -> responsable esperado = LAB_TECH
```

---

## Nota de transición

El sistema mantiene compatibilidad temporal con el modelo legacy `Department`, pero el centro del dominio ya es `Area`.

---

*Relacionado: [[04-Mapa-Sistema/Actores]], [[04-Mapa-Sistema/Reglas-Negocio]], [[04-Mapa-Sistema/Arquitectura]]*
