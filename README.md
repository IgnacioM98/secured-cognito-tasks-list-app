# Auth-Tasks App · AWS Cognito React Native Expo

Aplicación móvil de gestión de tareas desarrollada con **React Native (Expo)**, **TypeScript**, y **AWS Cognito (User Pool + App Client)** utilizando **AWS Amplify v6**.

---

## Requisitos e Instalación

### Requisitos Previos

- Node.js >= 18
- pnpm (`npm install -g pnpm`)
- Xcode (para simulador de iOS)
- Android Studio (para emulador de Android)

### Pasos de Instalación y Ejecución

```bash
# 1. Instalar dependencias y preparar prebuild nativo
pnpm setup

# 2. Ejecutar en iOS
pnpm ios

# 3. Ejecutar en Android
pnpm android

# 4. Ejecutar Pruebas Unitarias (Jest)
pnpm test

# 5. Ejecutar Verificación de Tipos / Linter (TypeScript)
pnpm lint
```

---

## Guía Paso a Paso: Configuración de AWS Cognito y Google OAuth

Para obtener los valores configurados en tu archivo `.env`, sigue los siguientes pasos en la [Consola de AWS](https://console.aws.amazon.com/cognito/v2/home) y en la [Consola de Google Cloud](https://console.cloud.google.com/).

### Paso 1: Crear y Configurar el User Pool en AWS Cognito

1. Ingresa a la **[Consola de AWS Cognito](https://console.aws.amazon.com/cognito/v2/home)**.
2. Haz clic en **Create user pool**.
3. **Provider type**: Selecciona _Cognito user pool_.
4. **Cognito user pool sign-in options**: Selecciona **Email**.
5. Configura la política de contraseñas (mínimo 8 caracteres, números, mayúsculas y caracteres especiales) y verificación por código enviado al email.
6. Copia el **User Pool ID** generado (ejemplo: `sa-east-1_XXXXXXXX`) para la variable `EXPO_PUBLIC_COGNITO_USER_POOL_ID`. (Verifica siempre la region de creacion del pool).

### Paso 2: Crear el App Client y Activar Auth Flows

1. Dentro de tu User Pool, ve a **Applications** ➔ **App clients** y haz clic en **Create app client**.
2. Asigna un nombre al App Client (ejemplo: `AuthTasksAppClient`).
3. En **Authentication flows**, asegúrate de marcar los siguientes flujos obligatorios:
   - `ALLOW_USER_SRP_AUTH` (Autenticación segura basada en SRP)
   - `ALLOW_USER_PASSWORD_AUTH` (Autenticación directa email/password)
   - `ALLOW_REFRESH_TOKEN_AUTH` (Renovación de sesión en background)
4. Copia el **App client ID** generado (ejemplo: `12XXXxxxXXXxxx3`) para la variable `EXPO_PUBLIC_COGNITO_CLIENT_ID`.

### Paso 3: Configurar el Dominio de Cognito y Hosted UI Callback URLs

1. En el menú lateral, ve a **Branding** ➔ **Domain**.
2. Haz clic en **Create domain** e ingresa un prefijo único (ejemplo: `sa-east-1_XXXXXXXX`).
3. En **Branding version**, selecciona **Hosted UI (classic)** y guarda los cambios.
4. Copia el dominio generado **sin `https://`** (ejemplo: `sa-east-1_XXXXXXXX.auth.sa-east-1.amazoncognito.com`) para la variable `EXPO_PUBLIC_COGNITO_DOMAIN`.
5. Ve a **Applications** ➔ **App clients** ➔ Selecciona tu App Client ➔ Pestaña **Login pages** (o Managed login configuration) y haz clic en **Edit**:
   - **Allowed callback URLs**: `com.igmilla.testauthapp://`
   - **Allowed sign-out URLs**: `com.igmilla.testauthapp://`
   - **OAuth 2.0 grant types**: Marca **Authorization code grant**.
   - **OpenID Connect scopes**: Marca `openid`, `email`, `profile`.
   - Haz clic en **Save changes**.

---

### Paso 4: Configurar el Proyecto en Google Cloud Console (Social Login OIDC)

1. Ingresa a la **[Consola de Google Cloud](https://console.cloud.google.com/)**.
2. Crea o selecciona tu proyecto y ve a **APIs & Services** ➔ **Credentials**.
3. Haz clic en **Create Credentials** ➔ **OAuth client ID**.
4. Selecciona tipo de aplicación **Web application**.
5. En **Authorized redirect URIs**, agrega la URL de respuesta de tu Cognito Domain:
   ```text
   https://sa-east-1_XXXXXXXX.auth.sa-east-1.amazoncognito.com/oauth2/idpresponse
   ```
6. Copia el **Client ID** y **Client Secret** generados por Google.
7. Vuelve a la **Consola de AWS Cognito**:
   - Ve a **Authentication** ➔ **Social and external providers**.
   - Haz clic en **Add identity provider** ➔ Selecciona **Google**.
   - Pega tu Google Client ID y Client Secret.
   - En **Authorized scopes**, escribe `profile email openid`.
   - En **Attribute mapping**, mapea `email` (Google) ➔ `email` (User Pool).
   - Haz clic en **Add identity provider**.
8. Ve a **Applications** ➔ **App clients** ➔ Tu App Client ➔ **Edit Login pages**:
   - En **Identity providers**, marca **Google** además de _Cognito user pool directory_.
   - Guarda los cambios.

---

### Paso 5: Configurar Grupos de Cognito y Lambda Trigger para Permisos y Scopes (AuthZ)

Para que los permisos de lectura (`tasks/read`) y escritura (`tasks/write`) se asignen automáticamente según los grupos del usuario:

#### 1. Crear el Grupo `AdminGroup` en Cognito:

1. Dentro de tu User Pool, ve a **User management** ➔ **Groups**.
2. Haz clic en **Create group**.
3. Nombre del grupo: `AdminGroup`.
4. Asigna los usuarios administradores a este grupo. (Los usuarios normales que no estén en `AdminGroup` tendrán permisos de solo lectura `tasks/read`).

#### 2. Crear la Función AWS Lambda (`preTokenGeneration`):

1. Ingresa a la **[Consola de AWS Lambda](https://console.aws.amazon.com/lambda/)** y haz clic en **Create function**.
2. Nombre de la función: `preTokenGeneration` (Runtime: **Node.js 18.x** o **2X.x**).
3. En el editor de código (`index.mjs`), pega el siguiente código:

```javascript
export const handler = async (event) => {
  // Extraer grupos del usuario
  const userGroups = event.request.groupConfiguration.groupsToOverride || [];

  // Scopes por defecto para todos los usuarios autenticados
  const scopes = [
    "openid",
    "email",
    "profile",
    "aws.cognito.signin.user.admin",
    "tasks/read",
  ];

  // Si pertenece a AdminGroup, agregar permiso de escritura
  if (userGroups.includes("AdminGroup")) {
    scopes.push("tasks/write");
  }

  // Inyectar sobreescritura de scopes en el Access Token
  event.response = {
    claimsAndScopeOverrideDetails: {
      scopeClaimOverride: scopes,
    },
  };

  return event;
};
```

4. Haz clic en el botón **Deploy** para publicar los cambios en Lambda.

#### 3. Vincular el Lambda Trigger a Cognito:

1. Regresa a la **Consola de AWS Cognito** ➔ Tu User Pool ➔ pestaña **User pool properties**.
2. Desplázate hasta **Lambda triggers** y haz clic en **Add Lambda trigger**:
   - **Trigger type**: Selecciona **Authentication**.
   - **Sub-trigger**: Selecciona **Pre token generation trigger**.
   - **Trigger event version**: Selecciona **Basic features + access token customization for user and machine identities** (Versión 2.0).
   - **Assign Lambda function**: Selecciona `preTokenGeneration`.
3. Haz clic en **Add Lambda trigger**.

### Paso 6: Configurar el Backend de Tareas (API Gateway, Lambda y DynamoDB)

Si deseas utilizar un backend real en AWS en lugar de la lógica simulada (Mock):

1. **DynamoDB**: Crea una tabla llamada `TasksTable` con `taskId` (String) como Partition Key.
2. **Lambda**: Crea una función en Node.js (ej. `TasksApiHandler`) con permisos de lectura/escritura hacia DynamoDB y agrega tu lógica CRUD de tareas.
3. **API Gateway**:
   - Crea una REST API y añade un recurso `/tasks` (y un sub-recurso `/{taskId}`).
   - Habilita **CORS** para ambos recursos.
   - Crea un **Cognito Authorizer** vinculado a tu User Pool.
   - Crea métodos **ANY** en ambas rutas con integración **Lambda Proxy** apuntando a tu función Lambda.
   - Protege los métodos en _Method Request_ seleccionando tu Cognito Authorizer.
   - Realiza un _Deploy API_ (ej. stage `prod`) y copia la **Invoke URL**.

---

### Mapeo de Variables de Entorno (`.env`)

Crea un archivo `.env` en la raíz del proyecto con los valores obtenidos de los pasos anteriores:

```env
# AWS Cognito
EXPO_PUBLIC_COGNITO_USER_POOL_ID=sa-east-1_XXXXXXXX
EXPO_PUBLIC_COGNITO_CLIENT_ID=12XXXxxxXXXxxx3
EXPO_PUBLIC_COGNITO_DOMAIN=sa-east-1_XXXXXXXX.auth.sa-east-1.amazoncognito.com

# AWS API Gateway Backend
EXPO_PUBLIC_API_URL=https://<tu-api-id>.execute-api.sa-east-1.amazonaws.com/prod
EXPO_PUBLIC_USE_MOCK_BACKEND=true # Cambia a false para usar la API real
```

---

## Elecciones de Seguridad y Arquitectura

### 1. UI Propia vs Hosted UI: Justificación de Diseño y Análisis de Riesgos de Seguridad

En este proyecto se adoptó un **enfoque híbrido**, combinando **UI Propia** para el flujo nativo general y **Hosted UI** exclusivamente para la autenticación social OIDC (Google).

#### A. UI Propia (Componentes Nativos en React Native) — _Elección Principal_

- **Motivo de Elección**:
  - **Control Total de UX/UI y Branding**: Permite construir la interfaz utilizando el Design System nativo (`packages/ui`), garantizando un diseño fluido, coherente y adaptado a las guías estéticas de la app, sin depender de ventanas web incrustadas.
  - **Experiencia Móvil Nativa**: Elimina la necesidad de abrir modales de navegador (`ASWebAuthenticationSession` / Custom Tabs) durante el registro o inicio de sesión directo, evitando saltos visuales o popups del sistema operativo en el onboarding general.
  - **Productividad y Familiaridad**: Aprovecha los patrones de desarrollo nativos con validación de formularios en tiempo real y estados de carga personalizados.
- **Análisis de Riesgos de Seguridad y Mitigación**:
  - _Riesgo_: Al usar UI propia, las credenciales (email y contraseña) son procesadas temporalmente en la memoria de la aplicación antes de enviarse a AWS Cognito.
  - _Mitigación_: Se utiliza la SDK oficial `@aws-amplify/auth` configurada con el flujo seguro `ALLOW_USER_SRP_AUTH` / `ALLOW_USER_PASSWORD_AUTH`. Las credenciales viajan siempre mediante conexiones cifradas TLS/HTTPS directamente hacia los servidores de AWS. Las contraseñas **NUNCA** se persisten en almacenamiento local (`AsyncStorage` o `SecureStore`) y son automáticamente sanitizadas en los registros del sistema mediante el `LoggerService`.

#### B. Hosted UI / Managed Login (AWS Cognito) — _Utilizado para Social Login OIDC_

- **Ventajas de Seguridad**:
  - **Aislamiento Cero-Confianza**: Las credenciales se ingresan directamente en el dominio seguro administrado por AWS (`auth.amazoncognito.com`), garantizando que la app cliente nunca tenga acceso a las contraseñas del proveedor externo.
  - **Estándar OAuth 2.0 / OIDC**: Es el mecanismo oficial recomendado por AWS para la federación de identidades con Google y Apple.
- **Desventajas de UX**:
  - Interrumpe la experiencia nativa al requerir la apertura de un navegador del sistema y generar diálogos de confirmación del sistema operativo en iOS/Android.

#### C. Resumen de la Estrategia Adoptada

| Criterio                   | UI Propia (Elección General)                        | Hosted UI (Social OIDC)              |
| :------------------------- | :-------------------------------------------------- | :----------------------------------- |
| **Integración UI**         | 100% Nativa (Design System `packages/ui`)           | Navegador del Sistema (Web Modal)    |
| **Caso de Uso**            | Login, Registro, Confirmación OTP, Reset Password   | Autenticación Social con Google      |
| **Control Estético**       | Total (Tipografía, Colores, Micro-animaciones)      | Limitado a plantillas de AWS Cognito |
| **Manejo de Credenciales** | Transito cifrado TLS vía Amplify SDK (SRP/Password) | Aislado en servidor seguro de AWS    |

### 2. Almacenamiento Cifrado por Hardware (`expo-secure-store`)

- Los tokens JWT (`idToken`, `accessToken`, `refreshToken`) se almacenan de forma segura en **iOS Keychain** y **Android Keystore** utilizando `expo-secure-store` mediante la clase adaptadora `ExpoSecureStoreAdapter`.
- Se prohíbe explícitamente guardar tokens en `AsyncStorage` no cifrado.

### 3. Redacción de Información Personal Identificable (PII Redaction)

- `LoggerService` intercepta todos los eventos de autenticación (Login, Refresh, Logout) y sanitiza automáticamente campos sensibles como correos electrónicos, contraseñas y tokens en los logs del sistema.

### 4. Cierre de Sesión Silencioso y Seguro

- El método `signOut()` realiza una limpieza directa en `expo-secure-store`, eliminando tokens y claves de sesión localmente sin desencadenar diálogos ni popups intrusivos de navegador.

---

## Mapeo de Claims, Grupos y Scopes (AuthZ)

- **`tasks:read`**: Permite listar tareas (`GET /tasks`).
- **`tasks:write`**: Permite crear nuevas tareas (`POST /tasks`).
- **Mapeo de Roles**:
  - Usuario en grupo `AdminGroup` ➔ Recibe scopes `tasks:read` y `tasks:write`.
  - Usuario estándar ➔ Recibe scope `tasks:read`.
- **Manejo de 403 Forbidden**: Si un usuario sin el scope `tasks:write` intenta crear una tarea, la petición es rechazada por `CognitoAuthorizerMiddleware` retornando un código `403 Forbidden` y mostrando una alerta clara en la interfaz.

---

## Pruebas Automatizadas

### Unit Testing (Jest)

- **28 / 28 Pruebas Unitarias Pasadas (100%)**.
- Cobertura de lógica de sesión, verificación de firma JWT, expiración de tokens, middleware de autorización, resiliencia offline (`AsyncStorage` cache), reintentos exponenciales HTTP 5xx y servicio de observabilidad.
- Comando: `pnpm test`.

### E2E Testing (Detox)

- Test del flujo feliz automatizado (`e2e/happyPath.test.ts`): **Login ➔ Crear Tarea ➔ Verificar en Lista ➔ Logout**.

---

## Documentación Adicional en `/docs`

- **[docs/architecture.md](file:///Users/igmilla/Documents/2026_Works/haulmer-test/amplify-test-auth-app/docs/architecture.md)**: Estructura de Clean Architecture.
- **[docs/auth_flow.md](file:///Users/igmilla/Documents/2026_Works/haulmer-test/amplify-test-auth-app/docs/auth_flow.md)**: Flujos detallados de autenticación y refresco.
- **[docs/claims_and_scopes.md](file:///Users/igmilla/Documents/2026_Works/haulmer-test/amplify-test-auth-app/docs/claims_and_scopes.md)**: Mapeo de Claims, Grupos y Scopes JWT.
