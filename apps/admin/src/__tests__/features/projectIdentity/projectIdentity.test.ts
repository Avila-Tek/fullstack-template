import { projectIdentity } from '@repo/utils';
import { metadata as loginMetadata } from '@/src/app/(auth)/login/page';
import { metadata as rootMetadata } from '@/src/app/layout';

jest.mock('@repo/feature-flags/web', () => ({ PostHogPageView: () => null }));
jest.mock('@/src/context/client-providers', () => ({
  ClientProviders: () => null,
}));
jest.mock('@/src/features/admin/ui/pages/AdminLoginPage', () => ({
  AdminLoginPage: () => null,
}));

describe('identidad del proyecto en admin', () => {
  it('el título de cada página termina con el nombre configurado', () => {
    expect(rootMetadata.title).toEqual({
      default: projectIdentity.name,
      template: `%s | ${projectIdentity.name}`,
    });
  });

  it('la entrada de administración se describe con el nombre configurado', () => {
    expect(loginMetadata.title).toBe('Acceso de administración');
    expect(loginMetadata.description).toContain(projectIdentity.name);
  });
});
