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

## Identidad del proyecto

El nombre y la descripción del proyecto están en un solo archivo: [`packages/utils/src/projectIdentity.ts`](./packages/utils/src/projectIdentity.ts). `client` y `admin` los usan en:

- el título de cada página, con la forma `<página> | <nombre>`, y la descripción por defecto;
- el pie de las pantallas de acceso de `client` y el saludo tras verificar el correo o entrar con Google;
- el título, la descripción y la barra lateral de la entrada de administración.

Para renombrar el proyecto, cambia `name` y `description` en ese archivo y reconstruye:

```bash
npx turbo build
```

## Retirar el ejemplo de hábitos

La plantilla nació de un producto de muestra para seguir hábitos. Lo que queda de él está separado del código activo y se puede borrar entero:

| Qué | Dónde |
| --- | --- |
| Pantallas, componentes y servicios del producto de muestra | `apps/client/example/` y `apps/admin/example/`. No se compilan, no se analizan con Biome y Jest no ejecuta sus pruebas. |
| Contrato de búsqueda en Algolia con el índice `habits` | `packages/schemas/src/examples/habitsSearch.ts`. No está en la entrada pública de `@repo/schemas`: se importa desde `@repo/schemas/examples/habitsSearch`. |

Para retirarlo:

1. Borra las carpetas del ejemplo:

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
