import { cookieKeysEnumObject } from '@repo/services';
import { NextRequest } from 'next/server';
import { proxy } from '@/src/proxy';
import {
  AUTH_ROUTES,
  PUBLIC_ROUTES,
} from '@/src/shared/constants/routesConfig';

const ORIGIN = 'http://localhost:3002';
const SESSION_COOKIE = `${cookieKeysEnumObject['better_auth.session_token']}=token`;

function buildRequest(path: string, cookie?: string): NextRequest {
  return new NextRequest(`${ORIGIN}${path}`, {
    headers: cookie ? { cookie } : undefined,
  });
}

function redirectTarget(response: Response): URL | null {
  const location = response.headers.get('location');
  return location ? new URL(location) : null;
}

describe('proxy', () => {
  describe('without session', () => {
    it.each(['/', '/dashboard', '/dashboard/settings'])(
      'should redirect the private route %s to /login with callbackUrl',
      (path) => {
        const target = redirectTarget(proxy(buildRequest(path)));

        expect(target?.origin).toBe(ORIGIN);
        expect(target?.pathname).toBe('/login');
        expect(target?.searchParams.get('callbackUrl')).toBe(path);
      }
    );

    it('should keep the path and its search params in callbackUrl', () => {
      const path = '/dashboard/reports?page=2&sort=name';
      const target = redirectTarget(proxy(buildRequest(path)));

      expect(target?.pathname).toBe('/login');
      expect(target?.searchParams.get('callbackUrl')).toBe(path);
      expect(target?.search).toBe(`?callbackUrl=${encodeURIComponent(path)}`);
    });

    it.each([
      '/forgot-password',
      '/reset-password',
      '/verify-email?email=user%40example.com',
      '/callback',
    ])('should treat the example flow route %s as private', (path) => {
      const target = redirectTarget(proxy(buildRequest(path)));

      expect(target?.pathname).toBe('/login');
      expect(target?.searchParams.get('callbackUrl')).toBe(path);
    });

    it.each([...PUBLIC_ROUTES, '/examples/sentry-example-page'])(
      'should let the public route %s through',
      (path) => {
        const response = proxy(buildRequest(path));

        expect(redirectTarget(response)).toBeNull();
        expect(response.headers.get('x-middleware-next')).toBe('1');
      }
    );
  });

  describe('with session', () => {
    it.each([...AUTH_ROUTES])(
      'should redirect the auth route %s to /dashboard',
      (path) => {
        const target = redirectTarget(
          proxy(buildRequest(path, SESSION_COOKIE))
        );

        expect(target?.origin).toBe(ORIGIN);
        expect(target?.pathname).toBe('/dashboard');
        expect(target?.search).toBe('');
      }
    );

    it('should redirect /login to /dashboard even with a callbackUrl', () => {
      const target = redirectTarget(
        proxy(buildRequest('/login?callbackUrl=%2Fsettings', SESSION_COOKIE))
      );

      expect(target?.pathname).toBe('/dashboard');
      expect(target?.search).toBe('');
    });

    it.each([
      '/',
      '/dashboard',
      '/dashboard/settings?tab=profile',
      '/examples/sentry-example-page',
    ])('should let %s through', (path) => {
      const response = proxy(buildRequest(path, SESSION_COOKIE));

      expect(redirectTarget(response)).toBeNull();
      expect(response.headers.get('x-middleware-next')).toBe('1');
    });

    it('should accept the accessToken cookie as a session', () => {
      const response = proxy(
        buildRequest('/dashboard', `${cookieKeysEnumObject.accessToken}=token`)
      );

      expect(redirectTarget(response)).toBeNull();
    });
  });
});
