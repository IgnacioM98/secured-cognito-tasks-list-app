# Flujos de Autenticación y Gestión de Sesión

Este documento describe el ciclo de vida completo de autenticación, renovación de tokens y cierre de sesión implementados con AWS Cognito y React Native Expo.

---

## 1. Registro de Usuario (Sign Up)

```
[ Usuario ] ───(Email + Password)───► [ RegisterScreen ]
                                            │
                                  amplifySignUp()
                                            │
                                            ▼
[ ConfirmRegisterScreen ] ◄──(Código 6 dígitos)── [ AWS Cognito ]
            │
  amplifyConfirmSignUp()
            │
            ▼
   [ Registro Confirmado ]
```

1. El usuario ingresa `email` y `password` en `RegisterScreen`.
2. Se ejecuta `amplifySignUp()` hacia el User Pool de AWS Cognito.
3. AWS Cognito envía un código de verificación de 6 dígitos al correo del usuario.
4. El usuario ingresa el código en `ConfirmRegisterScreen` y ejecuta `amplifyConfirmSignUp()`.
5. La cuenta queda en estado `CONFIRMED` lista para iniciar sesión.

---

## 2. Inicio de Sesión (Sign In)

### A. Autenticación Directa (Email / Password)

1. El usuario ingresa credenciales en `LoginScreen`.
2. Se ejecuta `amplifySignIn({ username, password })`.
3. AWS Cognito retorna la sesión con `idToken`, `accessToken` y `refreshToken`.
4. El `refreshToken` se almacena automáticamente en la bóveda cifrada por hardware (`expo-secure-store` -> iOS Keychain / Android Keystore).

### B. Autenticación Social OIDC (Google)

1. El usuario presiona el botón **Google** en `LoginScreen`.
2. `SignInWithSocialUseCase` invoca `amplifySignInWithRedirect({ provider: "Google" })`.
3. Se abre un modal nativo de Safari (`ASWebAuthenticationSession` en iOS) que redirige a AWS Cognito Hosted UI / Managed Login.
4. Tras autenticarse en Google, el navegador redirige a la app mediante el esquema Deep Link `com.igmilla.testauthapp://?code=...`.
5. AWS Amplify procesa el código OAuth2 y obtiene los tokens JWT.

---

## 3. Renovación de Tokens en Background (Auto-Login & Refresh)

```
[ Apertura App / 401 Expired ] ──► [ RefreshTokenUseCase ]
                                            │
                             fetchAuthSession({ forceRefresh })
                                            │
                                            ▼
                               [ expo-secure-store ]
                         (Lee RefreshToken en cifrado)
                                            │
                                            ▼
                                   [ AWS Cognito ]
                                            │
                     ┌──────────────────────┴──────────────────────┐
                     ▼                                             ▼
            [ Nuevos Tokens ]                            [ Refresh Expirado/Revocado ]
            Navega a Tareas                                Redirige a LoginScreen
```

- Al abrir la aplicación o al recibir un status `401 Unauthorized` de una petición HTTP, se invoca `RefreshTokenUseCase`.
- AWS Amplify lee el `refreshToken` almacenado en `expo-secure-store`.
- Si el token es válido, Cognito emite un nuevo `idToken` y `accessToken` sin requerir que el usuario vuelva a ingresar sus credenciales.
- Si el `refreshToken` ha sido revocado o ha expirado, el almacenamiento se limpia y se redirige al usuario a `LoginScreen`.

---

## 4. Cierre de Sesión Seguro (Logout)

1. El usuario presiona **Cerrar Sesión** en `ProfileScreen`.
2. Se ejecuta `AmplifyAuthRepository.signOut()`.
3. Se eliminan los tokens del dispositivo almacenados en `expo-secure-store`:
   - `refresh_token`
   - Claves de usuario en `CognitoIdentityServiceProvider.${CLIENT_ID}`.
4. El estado global en Zustand (`useAuthStore`) actualiza `isAuthenticated: false` y `user: null`.
5. La navegación conmuta inmediatamente a `LoginScreen` de forma limpia y transparente para el usuario, sin ventanas flotantes ni popups de navegador.
