# Fullstack template

Monorepo con Turborepo y npm workspaces: una API en NestJS y dos frontends en Next.js. La estructura y las convenciones están en [CLAUDE.md](./CLAUDE.md).

| App | Qué es | Puerto local |
| --- | --- | --- |
| `apps/api` | API (NestJS, Drizzle, PostgreSQL) | 8080 |
| `apps/client` | Frontend de usuario (Next.js) | 3002 |
| `apps/admin` | Frontend de administración (Next.js) | 3001 |

## Requisitos

- Node 24.23.0 (LTS). `.nvmrc` y `.node-version` fijan esa versión: `nvm use` o `fnm use` la seleccionan. `engines` admite `^24.23.0`.
- npm 11.5.2, el del campo `packageManager`: `npm install --global npm@11.5.2`.
- Turbo 2.11.13 se instala con las dependencias. Comprueba las versiones con `node -v`, `npm -v` y `npx turbo --version`.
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

Las variables de PostHog, Sentry y GrowthBook vienen vacías: esos proveedores están apagados hasta que los configures. Ver [Proveedores opcionales](#proveedores-opcionales).

### 4. Crear las tablas

```bash
npm run db:migrate --workspace @repo/api
```

Aplica las migraciones de `apps/api/drizzle`. Se puede ejecutar más de una vez.

### 5. Arrancar las apps

Desde la raíz:

```bash
npm run dev -- --filter=@repo/api --filter=@repo/client
```

- Client: http://localhost:3002
- Swagger de la API: http://localhost:8080/api/docs

Arranca siempre así, con Turbo. Las apps importan `@repo/schemas`, `@repo/services` y `@repo/utils` desde su `dist/`, que no existe tras `npm ci`: la tarea `dev` compila primero esos paquetes y luego inicia las apps. `npm run dev --workspace @repo/api` se salta ese paso y falla en un clon limpio. Añade `--filter=@repo/admin` para levantar también el admin (puerto 3001).

Los paquetes compartidos se compilan una vez al arrancar. Si cambias uno, reinicia el comando.

## Probar el inicio de sesión

1. Abre http://localhost:3002/signup y crea una cuenta. La contraseña necesita 8 caracteres o más, con mayúscula, minúscula, número y uno de estos símbolos: `@$!%*?&`.
2. Al registrarte entras a `/dashboard`, que es una página privada de ejemplo.
3. Recarga la página: la sesión se mantiene.
4. Pulsa "Cerrar sesión": vuelves a `/login`.
5. Abre `/dashboard` sin sesión: te redirige a `/login` y, al iniciar sesión, te devuelve a `/dashboard`.

## Proveedores opcionales

`client` y `admin` arrancan sin telemetría. Cada proveedor se activa solo cuando sus variables de `.env.local` tienen un valor válido; con un valor vacío, un marcador antiguo (`toBeModified`, `insertYourDNS`) o mal formado, el SDK no se inicializa y no hace ninguna solicitud. Las variables `NEXT_PUBLIC_*` se fijan al compilar: reinicia o recompila tras cambiarlas.

| Proveedor | Para qué | Variables (todas obligatorias para activarlo) | Estado |
| --- | --- | --- | --- |
| PostHog | Analítica y feature flags en el navegador | `NEXT_PUBLIC_POSTHOG_KEY` y `NEXT_PUBLIC_POSTHOG_HOST` (URL `http(s)` o ruta de proxy propia como `/ingest`) | Conectado en `client` y `admin` |
| Sentry | Errores en navegador, servidor y Edge | `NEXT_PUBLIC_SENTRY_DSN` (DSN completo: `https://<clave>@<host>/<id numérico>`) | Conectado en `client` y `admin`, con recopilación mínima (`src/lib/sentry/dataCollection.ts`) |
| GrowthBook | Alternativa a PostHog para feature flags | `NEXT_PUBLIC_API_HOST` (URL `http(s)`) y `NEXT_PUBLIC_CLIENT_KEY` | Incluido en `packages/feature-flags`, sin conectar en las apps |

- Sin PostHog, `useFeatureFlagValue` devuelve `false` y `useFeatureFlagPayload` devuelve `undefined`.
- `SENTRY_AUTH_TOKEN` solo sirve para subir source maps en el build de producción; no activa Sentry. Antes de usarlo, cambia `org` y `project` en `next.config.mjs`.
- `/examples/sentry-example-page` y `/api/sentry-example-api` son demostraciones para probar Sentry, igual que la carpeta `example/` de cada app. Puedes borrarlas.

## Build de producción

```bash
npm run build
npm run start:prod --workspace @repo/api
```

`npm run build` compila los paquetes compartidos y después las tres apps. La API queda en `apps/api/dist`, con `dist/main.js` como entrada y sin los tests. Los frontends generan `.next/standalone`, que es lo que empaquetan sus imágenes.

## Docker

Cada app tiene su `Dockerfile` sobre `node:24.23.0-alpine3.24`. `docker-compose.yml` levanta las tres junto con un PostgreSQL propio. Necesita los tres archivos de variables del paso 3 (`apps/api/.env`, `apps/client/.env.local` y `apps/admin/.env.local`): si falta alguno, `docker compose up` falla.

```bash
docker compose build --no-cache
docker compose run --rm api node scripts/migrate.mjs
docker compose up -d
```

| Servicio | URL |
| --- | --- |
| `api` | http://localhost:8080/api/docs |
| `client` | http://localhost:3002 |
| `admin` | http://localhost:3001 |
| `db` | no se publica; solo es accesible desde la red de Compose |

- Dentro de Compose la API usa `DATABASE=postgresql://postgres:postgres@db:5432/poc`, definido en `docker-compose.yml`. Ese valor sustituye al de `apps/api/.env`, que apunta a `localhost`.
- La API corre con `NODE_ENV=production`, también definido en `docker-compose.yml`, aunque `apps/api/.env` diga `development`.
- El servicio `db` usa el mismo volumen (`template-db`) que `docker-compose.dev.yml`, así que comparten datos. No levantes los dos a la vez.
- `NEXT_PUBLIC_API_URL` se fija al construir las imágenes de los frontends (`build.args` en `docker-compose.yml`), porque Next la incrusta en el código del navegador. Cambiarla en `.env.local` no afecta a una imagen ya construida.
- El resto de variables `NEXT_PUBLIC_*` no se pasan al build de las imágenes.

## Límites conocidos

- **La API admite un solo origen en `CORS`.** Con el valor de ejemplo funciona `client`. Para usar `admin` contra la API hay que cambiar `CORS` a `http://localhost:3001`; las dos apps no pueden llamarla a la vez.
- **Continuar con Google, verificación de email, código OTP y recuperación de contraseña no están implementados en la API.** Las pantallas existen en `client`, pero fallan al usarse.
- **Cerrar sesión no invalida el token.** Sigue siendo válido hasta que caduca (`JWT_EXPIRES_IN_SECONDS`). La renovación del token tampoco está implementada.
- **`drizzle-kit` no funciona desde `apps/api`.** No encuentra `drizzle-orm` por cómo npm instala ambos paquetes en el monorepo. Por eso las migraciones se aplican con `apps/api/scripts/migrate.mjs`.

## Comprobaciones

```bash
npx turbo build
npx turbo typecheck lint test
```

Ejecuta el build primero: si se lanza a la vez que el typecheck, este da errores falsos. El hook de `pre-push` ejecuta los tests y bloquea el push si alguno falla.

La CI (`.github/workflows/ci.yml`) repite estas comprobaciones sin caché en cada pull request y en cada push a `feature/update-dependencys` y `main`, con Node 24.23.0 y npm 11.5.2. Además exige `npm audit --omit=dev --audit-level=high` sin hallazgos, muestra el `npm audit` completo sin bloquear y construye las tres imágenes de Docker.
