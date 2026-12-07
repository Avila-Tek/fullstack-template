# apps/admin

Frontend de administración (Next.js). El workspace es la base para las pantallas de administración de tu proyecto. El panel que trae y su regla de rol son un **ejemplo** del producto de muestra que puedes sustituir o borrar.

## Cómo abrirlo

1. Sigue el arranque del [README de la raíz](../../README.md#arranque-en-local) hasta crear las tablas.
2. La API acepta un solo origen. En `apps/api/.env` pon `CORS=http://localhost:3001` y reinicia la API. Mientras tenga ese valor, `client` (`http://localhost:3002`) no puede llamarla.
3. Arranca la API y el panel:

   ```bash
   npm run dev --workspace @repo/api
   npm run dev --workspace @repo/admin
   ```

4. Abre http://localhost:3001. La raíz redirige a `/login`.

## Requisito de rol

El panel solo deja entrar a un usuario cuyo rol tenga el código `ADMIN`. La regla está en un único archivo, `src/features/admin/domain/adminAccess.ts`, y la usan la pantalla de entrada (`AdminLoginPage`) y el marco del panel (`AdminLayout`).

**Con la API de la plantilla ninguna cuenta puede entrar.** La API devuelve los usuarios sin rol: la columna `roleId` está comentada en `apps/api/src/modules/user/infrastructure/persistence/user.schema.ts` y `toSessionUser` no incluye `role`. Una cuenta creada desde `client` inicia sesión contra la API, el panel ve que no es `ADMIN`, borra la sesión y muestra "Acceso denegado. Solo los administradores pueden acceder.". Ese rechazo es el comportamiento esperado y está cubierto por los tests de `src/__tests__/features/admin`.

Para que alguien entre, tu proyecto tiene que hacer una de estas dos cosas:

- Añadir roles a la API y devolver `role` (`{ id, code, name, permissions }`) en `GET /api/v1/auth/current-user`.
- Sustituir la regla de `adminAccess.ts` por la de tu producto.

La plantilla no trae forma de crear administradores.

## Sesión en el panel

- Iniciar sesión llama a `POST /api/v1/auth/sign-in` y guarda el token en `localStorage` y en una cookie `accessToken` de sesión.
- `/admin/*` se protege en el navegador: `AdminLayout` envía a `/login` a quien no cumple la regla. `src/proxy.ts` solo redirige `/` a `/login`.
- "Cerrar sesión" llama a `POST /api/v1/auth/sign-out`, borra el token del navegador y vuelve a `/login`. La API no revoca el token: sigue siendo válido hasta que caduca (`JWT_EXPIRES_IN_SECONDS`). No hay renovación del token.

## Qué es ejemplo y qué es base

| Parte                                                              | Archivos                                                         | Tipo                            |
| ------------------------------------------------------------------ | ---------------------------------------------------------------- | ------------------------------- |
| Regla de rol `ADMIN`                                               | `src/features/admin/domain/adminAccess.ts`                       | Ejemplo                         |
| Pantallas del panel                                                | `src/features/admin/ui`, `src/app/admin`, `src/app/(auth)/login` | Ejemplo                         |
| Menú lateral                                                       | `src/features/admin/domain/adminNavigation.ts`                   | Ejemplo                         |
| Entradas de menú sin pantalla (Usuarios, Planes, Roles y Permisos) | `example/adminPanel/sampleNavItems.ts`                           | Ejemplo, fuera de la navegación |
| Roles `USER` y `ADMIN`, guardas y hooks de rol                     | `packages/auth`                                                  | Ejemplo compartido              |
| Inicio y cierre de sesión                                          | `src/features/auth`                                              | Base                            |
| Sesión, usuario actual, cliente de la API, proveedores             | `src/context`, `src/shared`, `src/lib`                           | Base                            |

La carpeta `example/` no se compila ni se ejecuta en los tests.

## Cómo cambiar solo la regla de rol

Edita `canAccessAdminPanel` en `src/features/admin/domain/adminAccess.ts` y ajusta `src/__tests__/features/admin/adminAccess.test.ts`. No hay que tocar nada más.

## Cómo borrar el panel de ejemplo

Deja el workspace con la sesión y los proveedores, sin pantallas del producto de muestra.

1. Borra estas carpetas y archivos:
   - `src/features/admin`
   - `src/app/admin`
   - `src/app/(auth)`
   - `src/__tests__/features/admin`
   - `src/__tests__/components/example.test.tsx`
   - `src/proxy.ts` (solo redirige `/` a `/login`, que deja de existir)
   - `example/adminPanel`
2. Sustituye `src/app/page.tsx`, que redirige a `/login`, por tu página de inicio. Por ejemplo:

   ```tsx
   export default function RootPage() {
     return <main>Admin</main>;
   }
   ```

3. Opcional: borra la constante `currentUserRoutes` de `src/shared/currentUser/domain/currentUser.constants.ts`. Nadie la usa y nombra `/login` y `/admin/dashboard`.
4. Comprueba:

   ```bash
   npx turbo build --force
   npx turbo typecheck lint test --force
   ```

Los pasos 1 y 2 están probados sobre esta plantilla: la compilación y los tests pasan y no queda ningún import ni enlace hacia el panel. El paso 3 no se ha probado. `src/features/auth` (inicio y cierre de sesión) se queda sin pantalla que lo use hasta que añadas la tuya.
