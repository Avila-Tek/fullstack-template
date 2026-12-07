import type { User } from '@repo/auth';
import { AdminLoginPage } from '@/src/features/admin/ui/pages/AdminLoginPage';
import {
  render,
  screen,
  userEvent,
  waitFor,
} from '../../test-utils/test-utils';

const push = jest.fn();
const signIn = jest.fn();
const setSession = jest.fn();
const clearSession = jest.fn();
let mockUser: User | null = null;
let userAfterSignIn: User | null = null;

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}));

jest.mock(
  '@/src/features/auth/application/mutations/useLogin.mutation',
  () => ({
    useSignInMutation: () => ({ mutateAsync: signIn, isPending: false }),
  })
);

jest.mock('@/src/shared/hooks/useUser', () => ({
  useUser: () => ({
    user: mockUser,
    setSession,
    clearSession,
    refetchUser: async () => {
      mockUser = userAfterSignIn;
    },
  }),
}));

function buildUser(role: User['role']): User {
  return {
    id: 'a3f1c6de-0000-4000-8000-000000000000',
    email: 'user@example.com',
    firstName: 'Ada',
    lastName: 'Lovelace',
    status: 'active',
    role,
    createdAt: new Date(0),
    updatedAt: new Date(0),
  };
}

async function submitLogin(): Promise<void> {
  const actor = userEvent.setup();
  render(<AdminLoginPage />);

  await actor.type(
    screen.getByLabelText('Correo electrónico'),
    'user@example.com'
  );
  await actor.type(screen.getByLabelText('Contraseña'), 'Password123!');
  await actor.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
}

describe('AdminLoginPage', () => {
  beforeEach(() => {
    push.mockClear();
    setSession.mockClear();
    clearSession.mockClear();
    signIn.mockReset();
    mockUser = null;
    signIn.mockImplementation(async () => ({
      user: buildUser(null),
      accessToken: 'token',
      refreshToken: 'refresh',
    }));
  });

  it('should keep out an ordinary account and drop its session', async () => {
    userAfterSignIn = buildUser(null);

    await submitLogin();

    expect(
      await screen.findByText(
        'Acceso denegado. Solo los administradores pueden acceder.'
      )
    ).toBeInTheDocument();
    expect(clearSession).toHaveBeenCalledTimes(1);
    expect(push).not.toHaveBeenCalled();
  });

  it('should let an account with the ADMIN role into the panel', async () => {
    userAfterSignIn = buildUser({
      id: '2',
      code: 'ADMIN',
      name: 'Admin',
      permissions: [],
    });

    await submitLogin();

    await waitFor(() => {
      expect(push).toHaveBeenCalledWith('/admin/dashboard');
    });
    expect(clearSession).not.toHaveBeenCalled();
  });

  it('should show the API error and not open a session when sign in fails', async () => {
    signIn.mockRejectedValue(new Error('Invalid credentials'));

    await submitLogin();

    expect(await screen.findByText('Invalid credentials')).toBeInTheDocument();
    expect(setSession).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });
});
