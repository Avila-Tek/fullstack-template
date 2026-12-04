import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { projectIdentity } from '@repo/utils';
import { metadata as rootMetadata } from '@/src/app/layout';
import { AuthLayout } from '@/src/features/auth/ui/layouts/AuthLayout';
import { render, screen } from '../../test-utils/test-utils';

jest.mock('@repo/feature-flags/web', () => ({ PostHogPageView: () => null }));
jest.mock('@/src/context/client-providers', () => ({
  ClientProviders: ({ children }: { children: React.ReactNode }) => children,
}));

function listSourceFiles(dir: string): Array<string> {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      return entry === '__tests__' ? [] : listSourceFiles(path);
    }
    return /\.tsx?$/.test(entry) ? [path] : [];
  });
}

describe('identidad del proyecto en client', () => {
  it('el pie de las pantallas de acceso muestra el nombre configurado', () => {
    render(
      <AuthLayout>
        <p>contenido</p>
      </AuthLayout>
    );

    expect(
      screen.getByText(new RegExp(`© \\d{4} ${projectIdentity.name}`))
    ).toBeInTheDocument();
  });

  it('el título de cada página termina con el nombre configurado', () => {
    expect(rootMetadata.title).toEqual({
      default: projectIdentity.name,
      template: `%s | ${projectIdentity.name}`,
    });
    expect(rootMetadata.description).toBe(projectIdentity.description);
  });

  it('el código activo no menciona el producto de muestra', () => {
    const offenders = listSourceFiles(join(__dirname, '../../..')).filter(
      (file) =>
        /habitflow|h[áa]bitos?\b|\bhabits?\b/i.test(readFileSync(file, 'utf8'))
    );

    expect(offenders).toEqual([]);
  });
});
