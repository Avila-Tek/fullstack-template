# Overrides de dependencias

El `package.json` raíz fuerza la versión de algunas dependencias transitivas con `overrides`. JSON no admite comentarios, así que el motivo de cada uno vive aquí.

Todos están **acotados a un paquete padre**: solo cambian la copia que usa ese paquete, no la del resto del repo.

## Tabla

| Padre (versión instalada)       | Dependencia  | Rango que declara el padre | Forzado a  | Motivo                                                                                                     | Cuándo retirarlo                                                              |
| ------------------------------- | ------------ | -------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `@jest/reporters` 30.5.2        | `glob`       | `^13.0.6`                  | `^14.0.7`  | `glob` 13.0.7 tiene el aviso GHSA-qxr8-q827-836c, sin parche en la rama 13.                                | Cuando Jest declare `glob` 14 o una versión 13 corregida.                     |
| `jest-config` 30.5.2            | `glob`       | `^13.0.6`                  | `^14.0.7`  | El mismo.                                                                                                  | El mismo.                                                                     |
| `jest-runtime` 30.5.2           | `glob`       | `^13.0.6`                  | `^14.0.7`  | El mismo.                                                                                                  | El mismo.                                                                     |
| `test-exclude` 7.0.2            | `glob`       | `^10.4.1`                  | `^14.0.7`  | Deja una sola copia de `glob`, la corregida.                                                               | Cuando `test-exclude` declare `glob` 14.                                      |
| `test-exclude` 7.0.2            | `minimatch`  | `^10.2.2`                  | `^11.0.10` | `minimatch` 10.2.6 tiene el aviso GHSA-c859-jr93-m5j4, sin parche en la rama 10.                           | Cuando `test-exclude` declare `minimatch` 11 o una versión 10 corregida.      |
| `@nestjs/cli` 12.0.15           | `minimatch`  | `11.0.9` (fijo)            | `^11.0.10` | `minimatch` 11.0.9 tiene el aviso GHSA-3924-r96c-gp9w. La alternativa de npm era bajar el CLI.             | Cuando `@nestjs/cli` fije `minimatch` 11.0.10 o superior.                     |
| `tsup` 8.5.1                    | `esbuild`    | `^0.27.0`                  | `^0.28.2`  | `esbuild` 0.27.7 tiene el aviso GHSA-g7r4-m6w7-qqqr.                                                       | Cuando `tsup` declare `esbuild` 0.28.                                         |
| `@esbuild-kit/core-utils` 3.3.2 | `esbuild`    | `~0.18.20`                 | `^0.28.2`  | `esbuild` 0.18 tiene el aviso GHSA-67mh-4wv8-2f99. Llega por `drizzle-kit`.                                | Cuando `drizzle-kit` deje de depender de `@esbuild-kit`.                      |
| `tsconfck` 3.1.6                | `typescript` | `^5.0.0` (peer opcional)   | `^6.0.3`   | No es un aviso de seguridad: alinea el peer con el TypeScript 6 del repo. Llega por `vite-tsconfig-paths`. | Cuando `tsconfck` declare TypeScript 6, o si se retira `vite-tsconfig-paths`. |

## Riesgo de cada salto

Tres overrides suben una versión mayor fuera del rango del padre. Se comprobó así al añadirlos:

- **`glob` 14 y `minimatch` 11 bajo Jest y `test-exclude`.** La API que usan (`glob.sync`, `{ minimatch }`) no cambió. Las suites con cobertura de `client` y `admin` dieron los mismos resultados que antes.
- **`esbuild` 0.28 bajo `tsup`.** La salida de `tsup` en `feature-flags`, `schemas`, `services` y `utils` fue idéntica byte a byte.
- **`esbuild` 0.28 bajo `@esbuild-kit/core-utils`.** `drizzle-kit` no carga `@esbuild-kit` al ejecutarse: usa su propia copia de `esbuild` y `tsx`. Se probó `db:migrate` y `drizzle-kit generate` contra un PostgreSQL desechable.
- **`typescript` 6 bajo `tsconfck`.** `vite-tsconfig-paths` usa el parser de `tsconfck` sin TypeScript. Los tests de la API pasan.

## Al actualizar un paquete padre

1. Mira si su nueva versión ya declara la dependencia corregida.
2. Si es así, quita su entrada de `overrides` y su fila de la tabla.
3. Ejecuta `npm install`, `npm ls --all` y `npm audit --omit=dev --audit-level=high`.

Comprobar el estado actual:

```bash
npm ls glob minimatch esbuild typescript --all
```
