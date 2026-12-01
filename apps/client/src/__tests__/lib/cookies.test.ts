import { cookieKeysEnumObject } from '@repo/services';
import {
  removeAccessTokenCookie,
  setAccessTokenCookie,
} from '@/src/lib/cookies';
import { CookieJar } from '../mocks/cookieJar';
import { mockJwt, secondsFromNow } from '../mocks/jwt';

const mockCookieJar = new CookieJar();

jest.mock('next/headers', () => ({
  cookies: async () => mockCookieJar,
}));

describe('access token cookie', () => {
  beforeEach(() => {
    mockCookieJar.clear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should store the token as an HttpOnly, SameSite=Lax cookie that expires with the JWT', async () => {
    const exp = secondsFromNow(900);
    const token = mockJwt({ sub: 'user-1', exp });

    await expect(setAccessTokenCookie(token)).resolves.toBe(true);

    expect(mockCookieJar.get(cookieKeysEnumObject.accessToken)).toEqual({
      name: 'accessToken',
      value: token,
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      path: '/',
      expires: new Date(exp * 1000),
    });
  });

  it('should mark the cookie as Secure in production', async () => {
    jest.replaceProperty(process, 'env', {
      ...process.env,
      NODE_ENV: 'production',
    });

    await setAccessTokenCookie(mockJwt({ exp: secondsFromNow(900) }));

    expect(mockCookieJar.get(cookieKeysEnumObject.accessToken)?.secure).toBe(
      true
    );
  });

  it.each([
    ['an expired token', mockJwt({ exp: secondsFromNow(-1) })],
    ['a token without exp', mockJwt({ sub: 'user-1' })],
    ['a value that is not a JWT', 'token; Path=/; Domain=evil.example'],
  ])('should not store %s', async (_name, token) => {
    await expect(setAccessTokenCookie(token)).resolves.toBe(false);

    expect(mockCookieJar.header()).toBeUndefined();
  });

  it('should remove the cookie', async () => {
    await setAccessTokenCookie(mockJwt({ exp: secondsFromNow(900) }));

    await removeAccessTokenCookie();

    expect(mockCookieJar.get(cookieKeysEnumObject.accessToken)).toBeUndefined();
  });
});
