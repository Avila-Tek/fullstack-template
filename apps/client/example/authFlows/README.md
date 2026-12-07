# Ejemplo: flujos de autenticación que la API no implementa

Esta carpeta guarda las pantallas y la lógica de `client` para cinco flujos que la API de la plantilla **no ofrece**. No se compila, no se analiza con Biome y Jest no la ejecuta (`example/` está excluida en `tsconfig.json`, `biome.json` y `jest.config.ts`). Ninguna ruta ni control de la navegación por defecto apunta aquí.

| Flujo | Ruta de `client` | Operación que llama | ¿Existe en la API? |
| --- | --- | --- | --- |
| Continuar con Google | botón en `/login` y `/signup`, vuelta en `/callback` | `GET /api/v1/auth/google?callbackUrl=`, `GET /api/v1/auth/get-session` | No |
| Verificación de email por enlace | `/verify-email?token_hash=&type=` | `GET /api/v1/auth/callback` | No |
| Código OTP | `/verify-email?email=` | `POST /api/v1/auth/send-otp`, `POST /api/v1/auth/verify-otp` | No |
| Olvidé mi contraseña | `/forgot-password` | `POST /api/v1/auth/forgot-password` | No |
| Restablecer contraseña | `/reset-password` | `POST /api/v1/auth/reset-password` | No |

Lo que sí funciona por defecto (registro e inicio de sesión con contraseña, usuario actual y cierre de sesión) vive en `src/features/auth` y está descrito en el [README de la raíz](../../../../README.md#autenticación-incluida).

## Qué contiene

La carpeta replica la estructura de `src/`, así que cada archivo va a la misma ruta dentro de `src/`.

- `app/(auth)/{callback,forgot-password,reset-password,verify-email}/page.tsx`: las cuatro rutas.
- `features/auth/ui`: páginas, widgets y componentes de esos flujos (`GoogleLoginButton`, `OtpInput`, `StatusDisplay`, etc.).
- `features/auth/application`: mutaciones, casos de uso y la consulta `useGetSession`.
- `features/auth/infrastructure/authFlows.*.ts`: formularios, contrato, servicio y transformaciones que antes estaban mezclados en `auth.form.ts`, `auth.interfaces.ts`, `auth.service.ts` y `auth.transform.ts`. `authFlows.client.ts` crea el servicio a partir de `AuthFlowsExampleService`.

Fuera de esta carpeta, el ejemplo tiene otras dos piezas:

- `packages/services/src/example/authFlows.ts`: la clase `AuthFlowsExampleService` con las llamadas HTTP. Se exporta desde `@repo/services`, pero no forma parte de `API.v1`.
- `packages/schemas/src/auth/auth.dto.ts`: los contratos de esas llamadas (`emailCallback*`, `sendOtpInput`, `verifyOtp*`, `forgotPasswordInput`, `resetPasswordInput`, `googleAuthInput`, `getSessionResponse`). La API no los usa.

## Cómo borrar el ejemplo

Si tu proyecto no va a ofrecer estos flujos:

1. Borra la carpeta `apps/client/example/authFlows`.
2. Borra `packages/services/src/example/authFlows.ts` y la línea `export * from './example/authFlows';` de `packages/services/src/index.ts`.
3. Opcional: borra de `packages/schemas/src/auth/auth.dto.ts` los contratos listados arriba y sus entradas en `authDTO`.
4. Comprueba:

   ```bash
   npx turbo build --force
   npx turbo typecheck lint test --force
   ```

Los pasos 1 y 2 están probados sobre esta plantilla: la compilación y los tests pasan sin más cambios. El paso 3 no se ha probado.

## Cómo activar un flujo

Primero hay que implementar la operación en `apps/api`. Sin eso, la pantalla falla al usarse.

1. Copia a `src/` los archivos del flujo, en la misma ruta. Copiar la carpeta entera también compila.
2. Añade la ruta en `src/shared/constants/routesConfig.ts`: en `PUBLIC_ROUTES` para que se pueda abrir sin sesión y en `AUTH_ROUTES` si una sesión iniciada debe saltarla. Antes del cambio eran `'/forgot-password'`, `'/reset-password'`, `'/verify-email'` y `'/callback'` en `PUBLIC_ROUTES`, y las dos primeras también en `AUTH_ROUTES`.
3. Vuelve a poner el acceso en la pantalla que corresponda:
   - Google: `<GoogleLoginButton />` y `<AuthDivider text="o" />` encima del formulario en `LoginForm.tsx` y `SignUpForm.tsx`.
   - Olvidé mi contraseña: un `<Link href="/forgot-password">` junto a la etiqueta de la contraseña en `LoginFormContent.tsx`.
   - Verificación de email: en `SignUpForm.tsx`, cuando `requiresEmailConfirmation` sea `true`, navega a `/verify-email?email=<correo>`. Hoy esa rama envía a `/login`.
4. Actualiza los tests que fijan el estado por defecto: `src/__tests__/routes/defaultNavigation.test.ts`, `src/__tests__/utils/routes.utils.test.ts`, `src/__tests__/proxy/proxy.test.ts` y los de `LoginForm` y `SignUpForm`.

`UserProvider` tenía una acción `refreshSession` que llamaba a `GET /api/v1/auth/get-session`. Se retiró porque esa operación no existe y, al fallar, cerraba la sesión. Si implementas la operación, `AuthFlowsService.getSession()` devuelve la sesión lista para pasarla a `setSession`.
