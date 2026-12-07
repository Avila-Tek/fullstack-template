import { LoginForm } from '@/src/features/auth/ui/widgets/LoginForm';
import {
  render,
  screen,
  userEvent,
  waitFor,
} from '../../test-utils/test-utils';

const push = jest.fn();
const signIn = jest.fn();
let search = '';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  useSearchParams: () => new URLSearchParams(search),
}));

jest.mock('@/src/shared/hooks/useUser', () => ({
  useUser: () => ({ setSession: jest.fn(), refetchUser: jest.fn() }),
}));

jest.mock('@/src/features/auth/application/useCases/login.useCase', () => ({
  useSignIn: () => ({ mutateAsync: signIn, isPending: false, error: null }),
}));

async function submitLogin(): Promise<void> {
  const user = userEvent.setup();
  render(<LoginForm />);

  await user.type(
    screen.getByLabelText('Correo electrónico'),
    'user@example.com'
  );
  await user.type(
    screen.getByPlaceholderText('Ingresa tu contraseña'),
    'Password123!'
  );
  await user.click(screen.getByRole('button', { name: 'Continuar' }));
}

describe('LoginForm', () => {
  beforeEach(() => {
    push.mockClear();
    signIn.mockReset();
    signIn.mockResolvedValue({
      success: true,
      session: { accessToken: 'token', user: { id: '1' } },
    });
    search = '';
  });

  it('should go to callbackUrl after signing in', async () => {
    search = `callbackUrl=${encodeURIComponent('/dashboard/reports?page=2')}`;

    await submitLogin();

    await waitFor(() => {
      expect(push).toHaveBeenCalledWith('/dashboard/reports?page=2');
    });
  });

  it('should go to /dashboard when there is no callbackUrl', async () => {
    await submitLogin();

    await waitFor(() => {
      expect(push).toHaveBeenCalledWith('/dashboard');
    });
  });

  it.each(['//evil.com', '/\\evil.com', 'https://evil.com'])(
    'should ignore the callbackUrl %j and go to /dashboard',
    async (value) => {
      search = `callbackUrl=${encodeURIComponent(value)}`;

      await submitLogin();

      await waitFor(() => {
        expect(push).toHaveBeenCalledWith('/dashboard');
      });
      expect(push).toHaveBeenCalledTimes(1);
    }
  );

  it('should only offer the sign-in options the API supports', () => {
    render(<LoginForm />);

    expect(screen.queryByRole('button', { name: /google/i })).toBeNull();
    expect(
      screen.getAllByRole('link').map((link) => link.getAttribute('href'))
    ).toEqual(['/signup']);
    expect(screen.getAllByRole('button', { name: 'Continuar' })).toHaveLength(
      1
    );
  });

  it('should not redirect when signing in fails', async () => {
    signIn.mockResolvedValue({ success: false });

    await submitLogin();

    await waitFor(() => {
      expect(signIn).toHaveBeenCalledTimes(1);
    });
    expect(push).not.toHaveBeenCalled();
  });
});
