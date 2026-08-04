# Arquitectura de la Aplicación

La aplicación está construida siguiendo los principios de **Clean Architecture** (Arquitectura Limpia) desacoplada en tres capas principales (**Presentation**, **Domain**, **Data**), permitiendo mantenibilidad, testabilidad independiente y facilidad para escalar.

```
┌─────────────────────────────────────────────────────────┐
│                   Presentation Layer                    │
│   (React Native Screens, UI Components, Zustand Store)  │
└────────────────────────────┬────────────────────────────┘
                             │ Uses UseCases
┌────────────────────────────▼────────────────────────────┐
│                      Domain Layer                       │
│    (Entities, UseCases Interfaces, Repository Specs)    │
└────────────────────────────▲────────────────────────────┘
                             │ Implements Specifications
┌────────────────────────────┴────────────────────────────┐
│                       Data Layer                        │
│   (AmplifyAuthRepository, SecureStore, API Middleware)  │
└─────────────────────────────────────────────────────────┘
```

---

## Capas del Sistema

### 1. Presentation Layer (`src/presentation/`)

- **UI Components (`packages/ui/`)**: Componentes de interfaz gráfica reutilizables (Design System modular en monorepo `Button`, `Input`, `Card`, `Typography`).
- **Screens (`src/presentation/screens/`)**:
  - `LoginScreen`: Formulario de inicio de sesión con email/password y botón de Google OIDC.
  - `RegisterScreen`: Formulario de registro de usuario.
  - `ConfirmRegisterScreen`: Verificación de código de 6 dígitos enviado por AWS Cognito.
  - `ForgotPasswordScreen`: Flujo de recuperación de contraseña con código OTP.
  - `TaskListScreen`: Listado de tareas recuperadas desde el endpoint protegido `/tasks`.
  - `CreateTaskScreen`: Creación de nuevas tareas (restringido por scope `tasks:write`).
  - `ProfileScreen`: Inspección de claims JWT (`sub`, `email`, `cognito:groups`) y función de re-autenticación sensible.
- **State Management (`src/presentation/state/stores/`)**:
  - `useAuthStore`: Estado global de autenticación gestionado con Zustand.
  - `useTaskStore`: Estado de tareas con cache local en memoria y resiliencia offline.

### 2. Domain Layer (`src/domain/`)

- **Entities (`src/domain/entities/`)**:
  - `User`: Entidad pura que representa al usuario autenticado.
  - `Task`: Entidad que representa la tarea de la aplicación.
- **Use Cases (`src/domain/usecases/`)**:
  - Encapsulan las reglas de negocio de la aplicación (`SignInUseCase`, `SignUpUseCase`, `GetTokensUseCase`, `RefreshTokenUseCase`, `SignInWithSocialUseCase`, `GetTasksUseCase`, `CreateTaskUseCase`).
- **Repositories Interfaces (`src/domain/repositories/`)**:
  - `IAuthRepository`: Contrato abstracto para autenticación y gestión de tokens.
  - `ITaskRepository`: Contrato abstracto para consumo y mutación de tareas.

### 3. Data Layer (`src/data/`)

- **Repositories (`src/data/repositories/`)**:
  - `AmplifyAuthRepository`: Implementación concreta del contrato `IAuthRepository` utilizando AWS Amplify v6.
  - `MockTaskRepository`: Implementación del contrato `ITaskRepository`.
- **Datasources (`src/data/datasources/`)**:
  - `ExpoSecureStoreAdapter`: Adaptador de almacenamiento que conecta la persistencia de tokens de Amplify directamente con `expo-secure-store` (iOS Keychain / Android Keystore).
- **Network & Middleware (`src/data/network/`)**:
  - `AxiosHttpClient`: Cliente HTTP configurado con interceptores para enviar `Authorization: Bearer <token>` y reintentos exponenciales (Backoff). Soporta un modelo híbrido: si `ENV.USE_MOCK_BACKEND` es true, redirige el tráfico a la lógica local simulada; si es false, enruta las peticiones reales a AWS API Gateway.
  - `CognitoAuthorizerMiddleware`: Middleware que simula localmente la validación de tokens JWT y scopes (`tasks:read`, `tasks:write`) comportándose idénticamente a un API Gateway Cognito Authorizer. Retorna `401 Unauthorized` o `403 Forbidden`.
- **Observability (`src/data/observability/`)**:
  - `LoggerService`: Servicio de logs para registrar eventos de auth (login, refresh, logout, verificaciones de scope) con **redacción automática de PII** (Información Personal Identificable).

---

## Monorepo y Paquetes

- `packages/ui`: Librería interna que contiene el Design System puros en Vanilla CSS / StyleSheet para React Native.
- `src/`: Código principal de la aplicación React Native con Expo.
