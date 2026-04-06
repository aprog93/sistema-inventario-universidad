# HU-01: Login y Sesiones Seguras

**Módulo:** Autenticación y Sesiones  
**Actor:** ADMIN, DEPT_HEAD, TECH, AUDITOR  
**Prioridad:** CRÍTICA

---

## Historia

> **Como** usuario registrado del sistema, **quiero** iniciar sesión con credenciales seguras **para que** pueda acceder de forma autenticada a las funcionalidades de mi rol.

---

## Criterios de Aceptación

- [ ] JWT Access token con expiración de **15 minutos**
- [ ] Refresh token con expiración de **7 días**
- [ ] Rotación de refresh token en cada uso (invalidate anterior, crear nuevo)
- [ ] Invalidación de sesión en logout explícito
- [ ] Rate limiting: máximo 5 intentos fallidos, luego bloqueo por 15 minutos
- [ ] Passwords almacenadas con bcrypt (salt automático)
- [ ] No revelar si el email existe o no en login fallido (mensaje genérico)
- [ ] Registro de auditoría: `USER_LOGIN`, `USER_LOGOUT`, `TOKEN_REFRESH`

---

## Flujo Principal

```
┌──────────┐     POST /auth/login     ┌──────────────┐
│  Client  │ ──────────────────────►│   Backend    │
└──────────┘                         │  NestJS     │
                                      │  - Validate │
                                      │  - bcrypt   │
                                      │  - JWT sign │
                                      └──────┬──────┘
                                             │
                                    ┌────────▼────────┐
                                    │ Response 200    │
                                    │ { access_token, │
                                    │  refresh_token }│
                                    └─────────────────┘
```

---

## API Reference

### POST /api/v1/auth/login

**Request:**
```json
{
  "email": "admin@universidad.edu",
  "password": "SecurePass123!"
}
```

**Response (200):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "dGhpcyBpcyBhIHJlZnJl...",
  "expires_in": 900
}
```

**Response (401):**
```json
{
  "message": "Credenciales inválidas",
  "error": "Unauthorized"
}
```

### POST /api/v1/auth/refresh

**Request:**
```json
{
  "refresh_token": "dGhpcyBpcyBhIHJlZnJl..."
}
```

### POST /api/v1/auth/logout

**Headers:** `Authorization: Bearer <access_token>`

---

## Reglas de Seguridad

| Regla | Detalle |
|-------|---------|
| JWT Expiry | 15 minutos |
| Refresh Expiry | 7 días |
| Algorithm | HS256 |
| Rate Limit | 5 intentos/15min |
| Bloqueo | 15 minutos tras límite |
| Auditoría | Todos los eventos |

---

## Errores Comunes

| Código | Mensaje | Causa |
|--------|---------|-------|
| 401 | Credenciales inválidas | Email o password incorrecto |
| 429 | Demasiadas solicitudes | Rate limit excedido |
| 401 | Token expirado | Access token vencida |
| 401 | Refresh token inválido | Token no encontrado o vencido |

---

*Relacionado: [[HU-03-Roles-Permisos-RBAC]], [[HU-14-Seguridad-Optimizacion]]*