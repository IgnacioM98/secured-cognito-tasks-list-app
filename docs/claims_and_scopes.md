# Mapeo de Claims, Grupos y Scopes (AuthZ)

Este documento detalla la estrategia de **Autorización basada en Scopes (AuthZ)** y el mapeo de **Grupos y Roles de AWS Cognito** a Scopes y Claims en los tokens JWT.

---

## 1. Mapeo de Grupos / Roles de Cognito a Scopes / Claims

En AWS Cognito, la autenticación genera tres tipos de tokens JWT:

1. **ID Token**: Contiene información de identidad del usuario (`sub`, `email`, `email_verified`, `cognito:groups`).
2. **Access Token**: Contiene información de autorización (`scope`, `client_id`, `username`, `exp`).
3. **Refresh Token**: Utilizado para renovar la sesión sin credenciales.

### Matriz de Mapeo de Permisos

| Grupo / Rol en Cognito            | Scopes Asignados                              | Permiso en App      | Acción Permitida en API                   |
| :-------------------------------- | :-------------------------------------------- | :------------------ | :---------------------------------------- |
| **`AdminGroup` / `Managers`**     | `openid email profile tasks:read tasks:write` | Lectura + Escritura | `GET /tasks` y `POST /tasks`              |
| **`UserGroup` / `StandardUsers`** | `openid email profile tasks:read`             | Solo Lectura        | `GET /tasks` (`POST /tasks` denegado 403) |
| **Invitado / Sin Grupo**          | `openid email profile`                        | Acceso Denegado     | Ninguno (`GET /tasks` denegado 403)       |

---

## 2. Inspección de Claims en el Token ID

La pantalla **`ProfileScreen`** decodifica los claims del token ID para inspección por parte del usuario:

- **`sub`**: Identificador único UUID del usuario en Cognito (e.g. `a1b2c3d4-e5f6-7890-abcd-1234567890ab`).
- **`email`**: Correo electrónico verificado del usuario.
- **`cognito:groups`**: Arreglo de grupos de Cognito a los que pertenece el usuario (e.g. `["AdminGroup"]`).
- **`exp` / `iat`**: Timestamps UNIX de expiración y emisión del token.

---

## 3. Validación de Scopes y Manejo de Errores HTTP 403 Forbidden

En la capa de red (`CognitoAuthorizerMiddleware`), cada petición enviada al endpoint `/tasks` es interceptada y evaluada:

```
[ Petición Client HTTP ] ──► [ Authorization: Bearer <Access_Token> ]
                                            │
                                            ▼
                           [ CognitoAuthorizerMiddleware ]
                                            │
                                  Extrae claim 'scope'
                                            │
                     ┌──────────────────────┴──────────────────────┐
                     ▼                                             ▼
       Contiene Scope Requerido                       Falta Scope Requerido
            (HTTP 200 OK)                                (HTTP 403 Forbidden)
```

### Comportamiento ante Respuestas 403 Forbidden:

1. Si un usuario con scope únicamente de lectura (`tasks:read`) intenta ejecutar `POST /tasks` para crear una tarea:
   - El middleware deniega la petición y retorna un código HTTP `403 Forbidden` con el mensaje:
     ```json
     {
       "error": "Forbidden",
       "message": "Scope requerido 'tasks:write' no está presente en el Access Token",
       "statusCode": 403
     }
     ```
2. La interfaz de usuario (**`CreateTaskScreen`** / **`TaskListScreen`**) captura el error 403 y muestra un mensaje visible y amigable al usuario explicando que su rol/grupo no posee los permisos de escritura requeridos.
