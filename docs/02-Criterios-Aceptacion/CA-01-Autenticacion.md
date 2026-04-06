# CA-01: Autenticación y Sesiones

**Feature:** Autenticación de usuarios con JWT y refresh tokens

---

## Escenario 1: Login exitoso con credenciales válidas

```gherkin
Scenario: Login exitoso con credenciales válidas
  Given un usuario registrado con email "admin@universidad.edu" y password "SecurePass123"
  When el usuario envía POST /api/v1/auth/login con email y password correctos
  Then el sistema DEBE retornar HTTP 200
  And el sistema DEBE retornar un access_token JWT con expiración de 15 minutos
  And el sistema DEBE retornar un refresh_token con expiración de 7 días
  And el sistema DEBE registrar un evento de auditoría "USER_LOGIN"
```

## Escenario 2: Login fallido por password incorrecta

```gherkin
Scenario: Login fallido por password incorrecta
  Given un usuario registrado con email "admin@universidad.edu" y password "CorrectPass"
  When el usuario envía POST /api/v1/auth/login con password incorrecta
  Then el sistema DEBE retornar HTTP 401
  And el sistema DEBE mostrar mensaje genérico "Credenciales inválidas"
  And el sistema NO DEBE revelar si el email existe
  And el sistema DEBE registrar un evento de auditoría "LOGIN_FAILED"
```

## Escenario 3: Rate limiting después de intentos fallidos

```gherkin
Scenario: Rate limiting después de 5 intentos fallidos
  Given un usuario que ha realizado 5 intentos fallidos de login en los últimos 15 minutos
  When el usuario envía POST /api/v1/auth/login
  Then el sistema DEBE retornar HTTP 429 Too Many Requests
  And el sistema DEBE indicar que el acceso está bloqueado por 15 minutos
  And el sistema NO DEBE permitir más intentos hasta que expire el bloqueo
```

## Escenario 4: Refresh de token exitoso

```gherkin
Scenario: Refresh de token exitoso
  Given un usuario con un refresh_token válido y no expirado
  When el usuario envía POST /api/v1/auth/refresh con el refresh_token
  Then el sistema DEBE retornar un nuevo access_token
  And el sistema DEBE rotar el refresh_token (invalidar anterior y crear nuevo)
  And el sistema DEBE registrar un evento de auditoría "TOKEN_REFRESH"
```

## Escenario 5: Logout invalida la sesión

```gherkin
Scenario: Logout invalida la sesión
  Given un usuario con una sesión activa con refresh_token válido
  When el usuario envía POST /api/v1/auth/logout con el access_token
  Then el sistema DEBE invalidar el refresh_token en la base de datos
  And el sistema DEBE registrar un evento de auditoría "USER_LOGOUT"
  And futuros intentos de refresh con ese token DEBEN fallar
```

---

## Reglas de Seguridad Aplicadas

| Regla | Implementación |
|-------|----------------|
| JWT Expiry | 15 minutos (900 segundos) |
| Refresh Expiry | 7 días |
| Rate Limit | 5 intentos / 15 minutos |
| Bloqueo | 15 minutos |
| Auditoría | Todos los eventos |

---

*Relacionado: [[HU-01-Login y Sesiones]], [[CA-08-RBAC-Scope]]