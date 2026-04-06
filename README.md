# Sistema de Gestión de Inventario Universitario

Aplicación para gestionar inventario tecnológico universitario con:

- áreas dinámicas (`DEPARTMENT` / `LAB`)
- responsabilidad contextual (`DEPT_HEAD` / `LAB_TECH`)
- mantenimiento
- préstamos
- movimientos entre áreas
- reportes
- auditoría
- autenticación JWT + refresh token

---

## Stack

### Backend
- NestJS
- Prisma
- PostgreSQL
- Redis
- BullMQ

### Cliente
- Next.js
- TypeScript
- Tailwind CSS

---

## Estructura del repo

```text
apps/
  api/      -> backend NestJS
  client/   -> frontend Next.js

packages/
  shared/   -> tipos compartidos

docs/       -> documentación Obsidian
```

---

## Requisitos

- Node.js 20+
- pnpm 9+
- PostgreSQL corriendo localmente
- Redis corriendo localmente

---

## Variables de entorno

Copiá el archivo base:

```bash
cp .env.example .env
```

Variables esperadas:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/inventario?schema=public"
REDIS_URL="redis://localhost:6379"

JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-change-in-production"
JWT_ACCESS_EXPIRATION="15m"
JWT_REFRESH_EXPIRATION="7d"

PORT=3000
NODE_ENV=development
NEXT_PUBLIC_API_URL="http://localhost:3000/api/v1"
```

---

## Instalación

```bash
pnpm install
```

---

## Base de datos

Crear schema:

```bash
pnpm db:push
```

Cargar datos demo:

```bash
pnpm db:seed
```

Abrir Prisma Studio si querés inspeccionar datos:

```bash
pnpm db:studio
```

---

## Levantar backend

```bash
pnpm --filter @inventario/api dev
```

Disponible en:

```text
http://localhost:3000/api/v1
```

---

## Levantar cliente

```bash
pnpm --filter @inventario/client dev
```

Disponible en:

```text
http://localhost:3001
```

---

## Usuarios demo

Todos usan la misma contraseña:

```text
Inventario2026!
```

### Admin
```text
admin@universidad.edu
```

### Jefatura de departamento
```text
jefatura.ingenieria@universidad.edu
```

### Responsable de laboratorio
```text
labtech.sistemas@universidad.edu
```

### Técnico general
```text
tech.soporte@universidad.edu
```

### Auditoría
```text
auditoria@universidad.edu
```

---

## Scripts útiles

### Root

```bash
pnpm dev
pnpm build
pnpm test
pnpm db:push
pnpm db:seed
```

### Backend

```bash
pnpm --filter @inventario/api dev
pnpm --filter @inventario/api build
pnpm --filter @inventario/api test -- --runInBand
```

### Cliente

```bash
pnpm --filter @inventario/client dev
pnpm --filter @inventario/client build
```

---

## Modelo funcional actual

### Área

```text
Area
- type: DEPARTMENT | LAB
- parent_id
- responsible_user_id
```

### Responsabilidad contextual

```text
DEPARTMENT -> DEPT_HEAD
LAB        -> LAB_TECH
```

### Roles

- ADMIN
- DEPT_HEAD
- TECH
- LAB_TECH
- AUDITOR

---

## Seguridad

- JWT global en backend
- refresh token persistido en `UserSession`
- endpoint `/auth/me`
- guards por rol
- operaciones críticas usan el usuario autenticado del token

---

## Testing

Actualmente hay tests backend para:

- auth
- roles guard
- mantenimiento contextual
- préstamos contextuales

Ejecutar:

```bash
pnpm --filter @inventario/api test -- --runInBand
```

---

## Estado del sistema

Implementado actualmente:

- autenticación real
- áreas dinámicas
- equipos
- mantenimiento contextual
- préstamos
- movimientos
- reportes
- auditoría
- seed funcional

---

## Documentación

La documentación funcional y técnica está en `docs/`.

Puntos de entrada:

- `docs/Bienvenido.md`
- `docs/00-PRD/PRD-Referencia.md`
- `docs/04-Mapa-Sistema/Arquitectura.md`

---

## Nota importante

El sistema ya opera sobre `Area` como centro del dominio. Quedan algunos rastros legacy en Prisma por compatibilidad temporal, pero el código vivo y la UI ya responden al nuevo PRD.
