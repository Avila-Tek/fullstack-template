# Fullstack template

Monorepo con Turborepo y npm workspaces: una API en NestJS y dos frontends en Next.js. La estructura y las convenciones están en [CLAUDE.md](./CLAUDE.md).

| App           | Qué es                               | Puerto local |
| ------------- | ------------------------------------ | ------------ |
| `apps/api`    | API (NestJS, Drizzle, PostgreSQL)    | 8080         |
| `apps/client` | Frontend de usuario (Next.js)        | 3002         |
| `apps/admin`  | Frontend de administración (Next.js) | 3001         |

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

## Límites conocidos

- **La API admite un solo origen en `CORS`.** Con el valor de ejemplo funciona `client`. Para usar `admin` contra la API hay que cambiar `CORS` a `http://localhost:3001`; las dos apps no pueden llamarla a la vez.
- **Continuar con Google, verificación de email, código OTP y recuperación de contraseña no están implementados en la API.** Las pantallas existen en `client`, pero fallan al usarse.
- **Cerrar sesión no invalida el token.** Sigue siendo válido hasta que caduca (`JWT_EXPIRES_IN_SECONDS`). La renovación del token tampoco está implementada.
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

### Qué no revisa Biome

| Qué                                                                        | Por qué                                                                                                                                                                                            |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.claude/`, `.opencode/`, `skills/`, `docs/agents/` y `apps/*/agent_docs/` | Recursos de agentes. Se copian de sus fuentes y se actualizan allí.                                                                                                                                |
| `apps/api/drizzle/`                                                        | Lo genera `drizzle-kit`.                                                                                                                                                                           |
| `apps/api/example/`, `apps/client/example/` y `apps/admin/example/`        | Código de ejemplo fuera de la app.                                                                                                                                                                 |
| Archivos `.js`, `dist/`, `.next/` y `node_modules/`                        | Salida de compilación y dependencias.                                                                                                                                                              |
| Formato y orden de imports en `apps/api`                                   | Temporal. Las reglas de lint sí se aplican. Para activarlo, pon `"enabled": true` en `formatter` y en `assist` de `apps/api/biome.json`, ejecuta `npm run check:fix` y súbelo en un commit aparte. |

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
