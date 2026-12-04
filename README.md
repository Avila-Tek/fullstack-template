# Fullstack template

Monorepo con Turborepo y npm workspaces: una API en NestJS y dos frontends en Next.js. La estructura y las convenciones están en [CLAUDE.md](./CLAUDE.md).

| App | Qué es | Puerto local |
| --- | --- | --- |
| `apps/api` | API (NestJS, Drizzle, PostgreSQL) | 8080 |
| `apps/client` | Frontend de usuario (Next.js) | 3002 |
| `apps/admin` | Frontend de administración (Next.js) | 3001 |

## Requisitos

- Node 22.22.3 o superior.
- npm 11.
- PostgreSQL 16. Puedes usar el de `docker-compose.dev.yml`, que necesita Docker.

## Arranque en local

### 1. Instalar dependencias

```bash
npm ci
```

### 2. Levantar la base de datos

```bash
docker compose -f docker-compose.dev.yml up -d
```

Crea un PostgreSQL en el puerto 5432 con la base `poc`. Si ese puerto está ocupado, define `POSTGRES_PORT` antes de levantarlo y usa el mismo puerto en `DATABASE`.

Si prefieres tu propio PostgreSQL, crea una base vacía y apunta `DATABASE` a ella.

### 3. Definir las variables de entorno

Copia cada archivo de ejemplo. Los valores que traen funcionan en local, salvo `JWT_SECRET`.

```bash
cp apps/api/env.example apps/api/.env
cp apps/client/env.example apps/client/.env.local
cp apps/admin/env.example apps/admin/.env.local
```

En `apps/api/.env`, sustituye `JWT_SECRET` por un valor propio de al menos 32 caracteres. La API no arranca con el marcador de ejemplo. Para generar uno:

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

Las variables de PostHog y GrowthBook son opcionales: puedes borrarlas de `.env.local` si no las usas.

### 4. Crear las tablas

```bash
npm run db:migrate --workspace @repo/api
```

Aplica las migraciones de `apps/api/drizzle`. Se puede ejecutar más de una vez.

### 5. Arrancar las apps

En dos terminales:

```bash
npm run dev --workspace @repo/api
npm run dev --workspace @repo/client
```

- Client: http://localhost:3002
- Swagger de la API: http://localhost:8080/api/docs

## Probar el inicio de sesión

1. Abre http://localhost:3002/signup y crea una cuenta. La contraseña necesita 8 caracteres o más, con mayúscula, minúscula, número y uno de estos símbolos: `@$!%*?&`.
2. Al registrarte entras a `/dashboard`, que es una página privada de ejemplo.
3. Recarga la página: la sesión se mantiene.
4. Pulsa "Cerrar sesión": vuelves a `/login`.
5. Abre `/dashboard` sin sesión: te redirige a `/login` y, al iniciar sesión, te devuelve a `/dashboard`.

## Autenticación incluida

La plantilla trae un único flujo completo, con contraseña. Cada control visible en `client` llama a una operación que existe en la API:

| Control | Ruta de `client` | Operación de la API |
| --- | --- | --- |
| Formulario "Crea una cuenta" | `/signup` | `POST /api/v1/auth/sign-up` y, a continuación, `POST /api/v1/auth/sign-in` |
| Formulario "Bienvenido de vuelta" | `/login` | `POST /api/v1/auth/sign-in` |
| Carga de una página privada | `/dashboard` | `GET /api/v1/auth/current-user` |
| Botón "Cerrar sesión" | `/dashboard` | `POST /api/v1/auth/sign-out` |

Cómo se comporta la sesión:

- **Caducidad.** El token de acceso es un JWT que dura `JWT_EXPIRES_IN_SECONDS` (3600 en `apps/api/env.example`). `client` lo guarda en `localStorage` y en una cookie `accessToken` que caduca a la vez que el token. Cuando caduca, las páginas privadas redirigen a `/login`.
- **Cierre.** "Cerrar sesión" borra la cookie y el `localStorage` de ese navegador, aunque la llamada a la API falle. La API no revoca nada: un token ya emitido sigue siendo válido hasta que caduca.
- **Renovación.** No existe. La API devuelve un `refreshToken`, pero no hay operación que lo acepte: al caducar el token hay que iniciar sesión de nuevo.

## Ejemplos que puedes borrar

Parte del código es una muestra de producto. Cada ejemplo indica qué archivos lo forman y los pasos para retirarlo:

- **Google, verificación de email, código OTP y recuperación de contraseña.** La API no implementa esas operaciones, así que sus pantallas no están en la navegación: viven en [`apps/client/example/authFlows`](./apps/client/example/authFlows/README.md), fuera de la compilación.
- **Panel de administración y regla de rol `ADMIN`.** `apps/admin` se conserva como base; el panel y la regla de rol son el ejemplo. Cómo abrirlo, qué rol exige y cómo borrarlo está en [`apps/admin/README.md`](./apps/admin/README.md).

## Límites conocidos

- **La API admite un solo origen en `CORS`.** Con el valor de ejemplo (`http://localhost:3002`) funciona `client`. Para usar `admin` contra la API hay que cambiar `CORS` a `http://localhost:3001`; las dos apps no pueden llamarla a la vez.
- **Ninguna cuenta puede entrar al panel de administración.** El panel exige el rol `ADMIN` y la API devuelve los usuarios sin rol. Ver [`apps/admin/README.md`](./apps/admin/README.md#requisito-de-rol).
- **Cerrar sesión no invalida el token y no hay renovación.** Ver [Autenticación incluida](#autenticación-incluida).
- **`drizzle-kit` no funciona desde `apps/api`.** No encuentra `drizzle-orm` por cómo npm instala ambos paquetes en el monorepo. Por eso las migraciones se aplican con `apps/api/scripts/migrate.mjs`.

## Comprobaciones

```bash
npx turbo build
npx turbo typecheck lint test
```

Ejecuta el build primero: si se lanza a la vez que el typecheck, este da errores falsos. El hook de `pre-push` ejecuta los tests y bloquea el push si alguno falla.
