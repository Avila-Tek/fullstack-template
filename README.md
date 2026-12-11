# Fullstack template

Monorepo con Turborepo y npm workspaces: una API en NestJS y dos frontends en Next.js. La estructura y las convenciones están en [CLAUDE.md](./CLAUDE.md).

| App           | Qué es                               | Puerto local |
| ------------- | ------------------------------------ | ------------ |
| `apps/api`    | API (NestJS, Drizzle, PostgreSQL)    | 8080         |
| `apps/client` | Frontend de usuario (Next.js)        | 3002         |
| `apps/admin`  | Frontend de administración (Next.js) | 3001         |

## Requisitos

- Node 24.23.0 (LTS). `.nvmrc` y `.node-version` fijan esa versión: `nvm use` o `fnm use` la seleccionan. `engines` admite `^24.23.0`.
- npm 11.5.2, el del campo `packageManager`: `npm install --global npm@11.5.2`. Con otra versión mayor de Node o de npm, `npm install` y `npm ci` fallan: lo exigen `engines` y `.npmrc`.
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

## Autenticación incluida

La plantilla trae un único flujo completo, con contraseña. Cada control visible en `client` llama a una operación que existe en la API:

| Control                           | Ruta de `client` | Operación de la API                                                        |
| --------------------------------- | ---------------- | -------------------------------------------------------------------------- |
| Formulario "Crea una cuenta"      | `/signup`        | `POST /api/v1/auth/sign-up` y, a continuación, `POST /api/v1/auth/sign-in` |
| Formulario "Bienvenido de vuelta" | `/login`         | `POST /api/v1/auth/sign-in`                                                |
| Carga de una página privada       | `/dashboard`     | `GET /api/v1/auth/current-user`                                            |
| Botón "Cerrar sesión"             | `/dashboard`     | `POST /api/v1/auth/sign-out`                                               |

Cómo se comporta la sesión:

- **Caducidad.** El token de acceso es un JWT que dura `JWT_EXPIRES_IN_SECONDS` (3600 en `apps/api/env.example`). `client` lo guarda en `localStorage` y en una cookie `accessToken` que caduca a la vez que el token. Cuando caduca, las páginas privadas redirigen a `/login`.
- **Cierre.** "Cerrar sesión" borra la cookie y el `localStorage` de ese navegador, aunque la llamada a la API falle. La API no revoca nada: un token ya emitido sigue siendo válido hasta que caduca.
- **Renovación.** No existe. La API devuelve un `refreshToken`, pero no hay operación que lo acepte: al caducar el token hay que iniciar sesión de nuevo.

## Ejemplos que puedes borrar

Parte del código es una muestra de producto. Cada ejemplo indica qué archivos lo forman y los pasos para retirarlo:

- **Google, verificación de email, código OTP y recuperación de contraseña.** La API no implementa esas operaciones, así que sus pantallas no están en la navegación: viven en [`apps/client/example/authFlows`](./apps/client/example/authFlows/README.md), fuera de la compilación.
- **Producto de muestra de hábitos.** Lo que queda del producto con el que nació la plantilla. Cómo retirarlo está en [Retirar el ejemplo de hábitos](#retirar-el-ejemplo-de-hábitos).
- **Panel de administración y regla de rol `ADMIN`.** `apps/admin` se conserva como base; el panel y la regla de rol son el ejemplo. Cómo abrirlo, qué rol exige y cómo borrarlo está en [`apps/admin/README.md`](./apps/admin/README.md).

## Identidad del proyecto

El nombre y la descripción del proyecto están en un solo archivo: [`packages/utils/src/projectIdentity.ts`](./packages/utils/src/projectIdentity.ts). `client` y `admin` los usan en:

- el título de cada página, con la forma `<página> | <nombre>`, y la descripción por defecto;
- el pie de las pantallas de acceso de `client` (y, en el ejemplo `authFlows`, el saludo tras verificar el correo o entrar con Google);
- el título, la descripción y la barra lateral de la entrada de administración.

Para renombrar el proyecto, cambia `name` y `description` en ese archivo y reconstruye:

```bash
npx turbo build
```

## Retirar el ejemplo de hábitos

La plantilla nació de un producto de muestra para seguir hábitos. Lo que queda de él está separado del código activo y se puede borrar entero:

| Qué                                                        | Dónde                                                                                                                                                                                                                                                 |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pantallas, componentes y servicios del producto de muestra | `apps/client/example/` y `apps/admin/example/`, salvo `apps/client/example/authFlows` y `apps/admin/example/adminPanel`, que son los otros dos ejemplos de la lista anterior. No se compilan, no se analizan con Biome y Jest no ejecuta sus pruebas. |
| Contrato de búsqueda en Algolia con el índice `habits`     | `packages/schemas/src/examples/habitsSearch.ts`. No está en la entrada pública de `@repo/schemas`: se importa desde `@repo/schemas/examples/habitsSearch`.                                                                                            |

Para retirarlo:

1. Borra las carpetas del ejemplo. Este comando también borra `authFlows` y `adminPanel`; si quieres conservarlos, borra el resto del contenido de las dos carpetas `example/` y deja esos dos:

   ```bash
   rm -rf apps/client/example apps/admin/example packages/schemas/src/examples
   ```

2. En `packages/schemas/tsup.config.ts`, quita la línea `'examples/habitsSearch': 'src/examples/habitsSearch.ts'` de `entry`.
3. En `packages/schemas/package.json`, quita la entrada `"./examples/habitsSearch"` de `exports`.
4. Reconstruye y comprueba:

   ```bash
   npx turbo build
   npx turbo typecheck lint test
   ```

Las menciones a `example` en `tsconfig.json`, `biome.json`, `jest.config.ts` y `next.config.mjs` de cada app pueden quedarse: solo excluyen esa carpeta.

El dashboard de `client` (`/dashboard`) y las páginas de `src/app/examples/` de cada app no son parte del producto de muestra: son demostraciones de la plantilla y se quedan.

## Proveedores opcionales

`client` y `admin` arrancan sin telemetría. Cada proveedor se activa solo cuando sus variables de `.env.local` tienen un valor válido; con un valor vacío, un marcador antiguo (`toBeModified`, `insertYourDNS`) o mal formado, el SDK no se inicializa y no hace ninguna solicitud. Las variables `NEXT_PUBLIC_*` se fijan al compilar: reinicia o recompila tras cambiarlas.

| Proveedor  | Para qué                                  | Variables (todas obligatorias para activarlo)                                                                | Estado                                                                                        |
| ---------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| PostHog    | Analítica y feature flags en el navegador | `NEXT_PUBLIC_POSTHOG_KEY` y `NEXT_PUBLIC_POSTHOG_HOST` (URL `http(s)` o ruta de proxy propia como `/ingest`) | Conectado en `client` y `admin`                                                               |
| Sentry     | Errores en navegador, servidor y Edge     | `NEXT_PUBLIC_SENTRY_DSN` (DSN completo: `https://<clave>@<host>/<id numérico>`)                              | Conectado en `client` y `admin`, con recopilación mínima (`src/lib/sentry/dataCollection.ts`) |
| GrowthBook | Alternativa a PostHog para feature flags  | `NEXT_PUBLIC_API_HOST` (URL `http(s)`) y `NEXT_PUBLIC_CLIENT_KEY`                                            | Incluido en `packages/feature-flags`, sin conectar en las apps                                |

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

| Servicio | URL                                                      |
| -------- | -------------------------------------------------------- |
| `api`    | http://localhost:8080/api/docs                           |
| `client` | http://localhost:3002                                    |
| `admin`  | http://localhost:3001                                    |
| `db`     | no se publica; solo es accesible desde la red de Compose |

- Dentro de Compose la API usa `DATABASE=postgresql://postgres:postgres@db:5432/poc`, definido en `docker-compose.yml`. Ese valor sustituye al de `apps/api/.env`, que apunta a `localhost`.
- La API corre con `NODE_ENV=production`, también definido en `docker-compose.yml`, aunque `apps/api/.env` diga `development`.
- El servicio `db` usa el mismo volumen (`template-db`) que `docker-compose.dev.yml`, así que comparten datos. No levantes los dos a la vez.
- `NEXT_PUBLIC_API_URL` se fija al construir las imágenes de los frontends (`build.args` en `docker-compose.yml`), porque Next la incrusta en el código del navegador. Cambiarla en `.env.local` no afecta a una imagen ya construida.
- El resto de variables `NEXT_PUBLIC_*` no se pasan al build de las imágenes.

## Límites conocidos

- **La API admite un solo origen en `CORS`.** Con el valor de ejemplo (`http://localhost:3002`) funciona `client`. Para usar `admin` contra la API hay que cambiar `CORS` a `http://localhost:3001`; las dos apps no pueden llamarla a la vez.
- **Ninguna cuenta puede entrar al panel de administración.** El panel exige el rol `ADMIN` y la API devuelve los usuarios sin rol. Ver [`apps/admin/README.md`](./apps/admin/README.md#requisito-de-rol).
- **Cerrar sesión no invalida el token y no hay renovación.** Ver [Autenticación incluida](#autenticación-incluida).
- **`drizzle-kit` no funciona desde `apps/api`.** No encuentra `drizzle-orm` por cómo npm instala ambos paquetes en el monorepo. Por eso las migraciones se aplican con `apps/api/scripts/migrate.mjs`.

## Comprobaciones

```bash
npx turbo build
npm run check
```

`npm run check` ejecuta `turbo run typecheck lint test --continue`: typecheck, lint y tests en cada workspace. Si una tarea falla, las demás siguen, y al final Turbo muestra el resultado de cada una por workspace. Ejecuta el build primero: si se lanza a la vez que el typecheck, este da errores falsos.

Las comprobaciones son de solo lectura: no modifican archivos, así que después de ejecutarlas `git status --porcelain` sigue vacío.

| Tarea       | Qué ejecuta                                         | Dónde                                                                                                                                      |
| ----------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `typecheck` | `tsc --noEmit`                                      | `api`, `client`, `admin`, `auth`, `feature-flags`, `schemas`, `services`, `ui` y `utils`                                                   |
| `lint`      | `biome check .`: reglas, formato y orden de imports | Los mismos nueve workspaces. Además, `//#lint` revisa el repo entero desde la raíz, incluidos los archivos que no son de ningún workspace. |
| `test`      | Vitest en `api`, Jest en `client` y `admin`         | Los workspaces que tienen tests                                                                                                            |

Para un solo workspace:

```bash
npx turbo run typecheck lint test --filter @repo/client
```

Las correcciones automáticas son un comando aparte, el único que escribe archivos:

```bash
npm run check:fix
```

El hook de `pre-push` ejecuta `turbo run typecheck lint test` y bloquea el push si algo falla.

La CI (`.github/workflows/ci.yml`) repite estas comprobaciones sin caché en cada pull request y en cada push a `main`, con Node 24.23.0 y npm 11.5.2. Además exige `npm audit --omit=dev --audit-level=high` sin hallazgos, muestra el `npm audit` completo sin bloquear y construye las tres imágenes de Docker.

### Qué no revisa Biome

| Qué                                                                        | Por qué                                                                                                                                                                                            |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.claude/`, `.opencode/`, `skills/`, `docs/agents/` y `apps/*/agent_docs/` | Recursos de agentes. Se copian de sus fuentes y se actualizan allí.                                                                                                                                |
| `apps/api/drizzle/`                                                        | Lo genera `drizzle-kit`.                                                                                                                                                                           |
| `apps/api/example/`, `apps/client/example/` y `apps/admin/example/`        | Código de ejemplo fuera de la app.                                                                                                                                                                 |
| Archivos `.js`, `dist/`, `.next/` y `node_modules/`                        | Salida de compilación y dependencias.                                                                                                                                                              |
| Formato y orden de imports en `apps/api`                                   | Temporal. Las reglas de lint sí se aplican. Para activarlo, pon `"enabled": true` en `formatter` y en `assist` de `apps/api/biome.json`, ejecuta `npm run check:fix` y súbelo en un commit aparte. |

## Overrides de dependencias

El `package.json` raíz fuerza la versión de algunas dependencias transitivas. El motivo de cada override, el rango que sustituye y cuándo retirarlo están en [`docs/overrides.md`](./docs/overrides.md).

## Iniciar un proyecto desde la plantilla

Las guías de agentes apuntan al repositorio de la plantilla, `Avila-Tek/fullstack-template`. Antes de crear, clasificar o delegar issues en el proyecto nuevo, a personas o a agentes, configura su propio tracker. Si no, los issues acaban en el repositorio de la plantilla.

1. En [`CLAUDE.md`](./CLAUDE.md), sección "Issue tracker", sustituye `Avila-Tek/fullstack-template` por el repositorio del proyecto y quita el aviso que hay debajo.
2. En [`docs/agents/issue-tracker.md`](./docs/agents/issue-tracker.md), sección "Este repo", sustituye `Repo:` por el repositorio del proyecto.
3. Haz que `gh` use ese repositorio. Si el clon conserva un remoto de la plantilla, `gh` puede elegir ese:

   ```bash
   gh repo set-default <organización>/<repositorio>
   gh repo view --json nameWithOwner
   ```

4. Habilita los sub-issues y las dependencias nativas del repositorio, como indica la misma sección "Este repo".
