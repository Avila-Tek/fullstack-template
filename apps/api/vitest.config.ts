import ts from 'typescript';
import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig, type Plugin } from 'vitest/config';

// esbuild no emite design:paramtypes; sin esa metadata Nest no puede resolver
// la inyección por tipo ni el metatype de @Body() dentro de los tests.
function nestDecoratorMetadata(): Plugin {
  return {
    name: 'nest-decorator-metadata',
    enforce: 'pre',
    transform(code, id) {
      if (!id.endsWith('.ts') || id.includes('/node_modules/')) return null;

      const output = ts.transpileModule(code, {
        fileName: id,
        compilerOptions: {
          module: ts.ModuleKind.ESNext,
          target: ts.ScriptTarget.ES2023,
          experimentalDecorators: true,
          emitDecoratorMetadata: true,
          sourceMap: true,
        },
      });

      return { code: output.outputText, map: output.sourceMapText };
    },
  };
}

export default defineConfig({
  plugins: [tsconfigPaths(), nestDecoratorMetadata()],
  test: {
    globals: true,
    environment: 'node',
    include: ['src/test/**/*.test.ts'],
    // Los tests que compilan módulos reales de Nest tardan más de los 5 s por
    // defecto cuando su primera importación coincide con otras tareas de Turbo.
    testTimeout: 30_000,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      reportsDirectory: './coverage',
    },
  },
});
