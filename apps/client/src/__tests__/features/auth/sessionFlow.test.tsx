import { localStorageKeysEnumObject } from '@repo/services';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render as renderWithoutProviders } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { NextRequest } from 'next/server';
import { UserProvider } from '@/src/context/userContext';
import { LogoutButton } from '@/src/features/auth/ui/components/LogoutButton';
import { LoginForm } from '@/src/features/auth/ui/widgets/LoginForm';
import { SignUpForm } from '@/src/features/auth/ui/widgets/SignUpForm';
import { proxy } from '@/src/proxy';
import { useUser } from '@/src/shared/hooks/useUser';
import { CookieJar } from '../../mocks/cookieJar';
import { mockJwt, secondsFromNow } from '../../mocks/jwt';
import { server } from '../../mocks/server';
import {
  render,
  screen,
  userEvent,
  waitFor,
} from '../../test-utils/test-utils';

const ORIGIN = 'http://localhost:3002';
const mockCookieJar = new CookieJar();
const push = jest.fn();
const replace = jest.fn();

jest.mock('next/headers', () => ({
  cookies: async () => mockCookieJar,
}));

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace }),
  useSearchParams: () => new URLSearchParams(),
}));

jest.mock('@/src/features/auth/ui/components/GoogleLoginButton', () => ({
  GoogleLoginButton: () => null,
}));

const user = {
  id: 'a3f1c6de-0000-4000-8000-000000000000',
  email: 'user@example.com',
  firstName: 'Ada',
  lastName: 'Lovelace',
  status: 'active',
  createdAt: null,
  updatedAt: null,
};

interface ApiCalls {
  currentUserAuthorization: (string | null)[];
  signOutAuthorization: (string | null)[];
}

function mockApi(accessToken: string, signOutStatus = 200): ApiCalls {
  const calls: ApiCalls = {
    currentUserAuthorization: [],
    signOutAuthorization: [],
  };

  server.use(
    http.post('*/api/v1/auth/sign-up', () =>
      HttpResponse.json(
        { success: true, data: { user, requiresEmailConfirmation: false } },
        { status: 201 }
      )
    ),
    http.post('*/api/v1/auth/sign-in', () =>
      HttpResponse.json({
        success: true,
        data: { user, accessToken, refreshToken: 'refresh' },
      })
    ),
    http.get('*/api/v1/auth/current-user', ({ request }) => {
      const authorization = request.headers.get('authorization');
      calls.currentUserAuthorization.push(authorization);
      if (authorization !== `Bearer ${accessToken}`) {
        return HttpResponse.json(
          { message: 'Missing access token', statusCode: 401 },
          { status: 401 }
        );
      }
      return HttpResponse.json({ success: true, data: user });
    }),
    http.post('*/api/v1/auth/sign-out', ({ request }) => {
      calls.signOutAuthorization.push(request.headers.get('authorization'));
      if (signOutStatus !== 200) {
        return HttpResponse.json(
          { message: 'Unauthorized', statusCode: signOutStatus },
          { status: signOutStatus }
        );
      }
      return HttpResponse.json({ success: true });
    })
  );

  return calls;
}

// Runs the real proxy with the cookies the browser would send right now.
function visit(path: string): string | null {
  const cookie = mockCookieJar.header();
  const response = proxy(
    new NextRequest(`${ORIGIN}${path}`, {
      headers: cookie ? { cookie } : undefined,
    })
  );
  const location = response.headers.get('location');
  return location ? new URL(location).pathname : null;
}

function renderSessionUi(): void {
  render(
    <UserProvider>
      <LoginForm />
      <LogoutButton />
    </UserProvider>
  );
}

function SessionEmail() {
  const { user: currentUser } = useUser();
  return <p>{currentUser?.email ?? 'sin usuario'}</p>;
}

// A reload drops everything in memory: only the cookie and localStorage remain.
function renderAfterReload(): void {
  renderWithoutProviders(
    <QueryClientProvider client={new QueryClient()}>
      <UserProvider>
        <SessionEmail />
      </UserProvider>
    </QueryClientProvider>
  );
}

async function signIn(): Promise<void> {
  const actor = userEvent.setup();
  await actor.type(
    screen.getByLabelText('Correo electrónico'),
    'user@example.com'
  );
  await actor.type(
    screen.getByPlaceholderText('Ingresa tu contraseña'),
    'Password123!'
  );
  await actor.click(screen.getByRole('button', { name: 'Continuar' }));
}

async function signOut(): Promise<void> {
  await userEvent
    .setup()
    .click(screen.getByRole('button', { name: 'Cerrar sesión' }));
}

// @repo/utils' safe() tells promises apart with `instanceof Promise`. Under
// Jest the native fetch returns promises from another realm, so that check
// fails here (not in a browser). Async functions declared in this file return
// promises of this realm; the request still goes through msw.
function useSameRealmFetch(): void {
  const nativeFetch = globalThis.fetch;
  jest.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const response = await nativeFetch(input, init);
    const body: unknown = await response.json();
    response.json = async () => body;
    return response;
  });
}

describe('session flow: sign in, proxy and sign out', () => {
  beforeEach(() => {
    mockCookieJar.clear();
    localStorage.clear();
    push.mockClear();
    replace.mockClear();
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    useSameRealmFetch();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should not let the proxy see a session before signing in', () => {
    expect(visit('/dashboard')).toBe('/login');
    expect(visit('/login')).toBeNull();
  });

  it('should make the session visible to the proxy after signing in', async () => {
    const accessToken = mockJwt({ sub: user.id, exp: secondsFromNow(900) });
    const calls = mockApi(accessToken);
    renderSessionUi();

    await signIn();

    await waitFor(() => {
      expect(push).toHaveBeenCalledWith('/dashboard');
    });
    expect(visit('/dashboard')).toBeNull();
    expect(visit('/login')).toBe('/dashboard');
    expect(localStorage.getItem(localStorageKeysEnumObject.accessToken)).toBe(
      accessToken
    );
    expect(calls.currentUserAuthorization).toContain(`Bearer ${accessToken}`);
  });

  it('should write the cookie before navigating to the private page', async () => {
    const accessToken = mockJwt({ sub: user.id, exp: secondsFromNow(900) });
    mockApi(accessToken);
    const seenByProxyOnPush: (string | null)[] = [];
    push.mockImplementation((path: string) => {
      seenByProxyOnPush.push(visit(path));
    });
    renderSessionUi();

    await signIn();

    await waitFor(() => {
      expect(seenByProxyOnPush).toEqual([null]);
    });
  });

  it('should make the session visible to the proxy after signing up', async () => {
    const accessToken = mockJwt({ sub: user.id, exp: secondsFromNow(900) });
    mockApi(accessToken);
    render(
      <UserProvider>
        <SignUpForm />
      </UserProvider>
    );
    const actor = userEvent.setup();

    await actor.type(
      screen.getByLabelText('Correo electrónico'),
      'user@example.com'
    );
    await actor.type(
      screen.getByPlaceholderText('Crea una contraseña'),
      'Str0ng!Passw0rd'
    );
    await actor.type(
      screen.getByPlaceholderText('Confirma tu contraseña'),
      'Str0ng!Passw0rd'
    );
    await actor.click(screen.getByRole('button', { name: 'Comenzar' }));

    await waitFor(() => {
      expect(push).toHaveBeenCalledWith('/dashboard');
    });
    expect(visit('/dashboard')).toBeNull();
    expect(localStorage.getItem(localStorageKeysEnumObject.accessToken)).toBe(
      accessToken
    );
  });

  it('should keep the session after reloading the page', async () => {
    const accessToken = mockJwt({ sub: user.id, exp: secondsFromNow(900) });
    const calls = mockApi(accessToken);
    const { unmount } = render(
      <UserProvider>
        <LoginForm />
      </UserProvider>
    );
    await signIn();
    await waitFor(() => {
      expect(push).toHaveBeenCalledWith('/dashboard');
    });
    unmount();
    calls.currentUserAuthorization.length = 0;

    renderAfterReload();

    expect(await screen.findByText(user.email)).toBeInTheDocument();
    expect(calls.currentUserAuthorization).toEqual([`Bearer ${accessToken}`]);
    expect(visit('/dashboard')).toBeNull();
    expect(visit('/login')).toBe('/dashboard');
  });

  it('should not sign in when the token cannot become a session cookie', async () => {
    mockApi('{"userId":"user-1","email":"user@example.com"}');
    renderSessionUi();

    await signIn();

    expect(
      await screen.findByText(
        'No se pudo iniciar la sesión. Inténtalo de nuevo.'
      )
    ).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
    expect(visit('/dashboard')).toBe('/login');
    expect(
      localStorage.getItem(localStorageKeysEnumObject.accessToken)
    ).toBeNull();
  });

  it('should remove everything on sign out and go to /login', async () => {
    const accessToken = mockJwt({ sub: user.id, exp: secondsFromNow(900) });
    const calls = mockApi(accessToken);
    renderSessionUi();
    await signIn();
    await waitFor(() => {
      expect(visit('/dashboard')).toBeNull();
    });

    await signOut();

    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith('/login');
    });
    expect(calls.signOutAuthorization).toEqual([`Bearer ${accessToken}`]);
    expect(mockCookieJar.header()).toBeUndefined();
    expect(visit('/dashboard')).toBe('/login');
    expect(visit('/login')).toBeNull();
    expect(
      localStorage.getItem(localStorageKeysEnumObject.accessToken)
    ).toBeNull();
    expect(localStorage.getItem(localStorageKeysEnumObject.user)).toBeNull();
    expect(
      localStorage.getItem(localStorageKeysEnumObject.refreshToken)
    ).toBeNull();
  });

  it('should still clear the session when the API rejects the sign out', async () => {
    const accessToken = mockJwt({ sub: user.id, exp: secondsFromNow(900) });
    mockApi(accessToken, 401);
    renderSessionUi();
    await signIn();
    await waitFor(() => {
      expect(visit('/dashboard')).toBeNull();
    });

    await signOut();

    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith('/login');
    });
    expect(visit('/dashboard')).toBe('/login');
    expect(
      localStorage.getItem(localStorageKeysEnumObject.accessToken)
    ).toBeNull();
  });

  it('should keep the session and show an error when the cookie cannot be removed', async () => {
    const accessToken = mockJwt({ sub: user.id, exp: secondsFromNow(900) });
    mockApi(accessToken);
    renderSessionUi();
    await signIn();
    await waitFor(() => {
      expect(visit('/dashboard')).toBeNull();
    });
    jest.spyOn(mockCookieJar, 'delete').mockImplementation(() => {
      throw new Error('network down');
    });

    await signOut();

    expect(
      await screen.findByText(
        'No se pudo cerrar la sesión. Inténtalo de nuevo.'
      )
    ).toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
    expect(visit('/dashboard')).toBeNull();
    expect(localStorage.getItem(localStorageKeysEnumObject.accessToken)).toBe(
      accessToken
    );
  });
});
