import { SignUpForm } from '@/src/features/auth/ui/widgets/SignUpForm';
import {
  render,
  screen,
  userEvent,
  waitFor,
} from '../../test-utils/test-utils';

const push = jest.fn();
const signUp = jest.fn();
const signIn = jest.fn();
const setSession = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}));

jest.mock('@/src/shared/hooks/useUser', () => ({
  useUser: () => ({ setSession, refetchUser: jest.fn() }),
}));

jest.mock('@/src/features/auth/application/useCases/signUp.useCase', () => ({
  useSignUp: () => ({ mutateAsync: signUp, isPending: false, error: null }),
}));

jest.mock('@/src/features/auth/application/useCases/login.useCase', () => ({
  useSignIn: () => ({ mutateAsync: signIn, isPending: false, error: null }),
}));

async function submitSignUp(): Promise<void> {
  const user = userEvent.setup();
  render(<SignUpForm />);

  await user.type(
    screen.getByLabelText('Correo electrónico'),
    'user@example.com'
  );
  await user.type(
    screen.getByPlaceholderText('Crea una contraseña'),
    'Str0ng!Passw0rd'
  );
  await user.type(
    screen.getByPlaceholderText('Confirma tu contraseña'),
    'Str0ng!Passw0rd'
  );
  await user.click(screen.getByRole('button', { name: 'Comenzar' }));
}

describe('SignUpForm', () => {
  beforeEach(() => {
    push.mockClear();
    setSession.mockClear();
    signUp.mockReset();
    signIn.mockReset();
    signIn.mockResolvedValue({
      success: true,
      session: { accessToken: 'token', user: { id: '1' } },
    });
  });

  it('should only offer the sign-up options the API supports', () => {
    render(<SignUpForm />);

    expect(screen.queryByRole('button', { name: /google/i })).toBeNull();
    expect(
      screen.getAllByRole('link').map((link) => link.getAttribute('href'))
    ).toEqual(['/login']);
  });

  it('should sign in and go to /dashboard after creating the account', async () => {
    signUp.mockResolvedValue({
      success: true,
      result: { user: { id: '1' }, requiresEmailConfirmation: false },
    });

    await submitSignUp();

    await waitFor(() => {
      expect(push).toHaveBeenCalledWith('/dashboard');
    });
    expect(signIn).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'Str0ng!Passw0rd',
    });
  });

  it('should send the user to /login when the account cannot be signed in yet', async () => {
    signUp.mockResolvedValue({
      success: true,
      result: { user: null, requiresEmailConfirmation: true },
    });

    await submitSignUp();

    await waitFor(() => {
      expect(push).toHaveBeenCalledWith('/login');
    });
    expect(push).toHaveBeenCalledTimes(1);
    expect(signIn).not.toHaveBeenCalled();
  });

  it('should stay on the form when the sign-up fails', async () => {
    signUp.mockResolvedValue({ success: false });

    await submitSignUp();

    await waitFor(() => {
      expect(signUp).toHaveBeenCalledTimes(1);
    });
    expect(push).not.toHaveBeenCalled();
  });
});
