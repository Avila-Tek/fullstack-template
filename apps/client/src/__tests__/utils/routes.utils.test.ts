import {
  isAuthRoute,
  isInternalPath,
  isPublicRoute,
  resolvePostAuthRedirect,
} from '@/src/shared/utils/routes.utils';

const maliciousCallbackUrls = [
  '//evil.com',
  '//evil.com/dashboard',
  '///evil.com',
  '/\\evil.com',
  '/\\/evil.com',
  '\\\\evil.com',
  '/\t/evil.com',
  '/\n/evil.com',
  '/\r/evil.com',
  '/.//evil.com',
  '/dashboard/..//evil.com',
  'https://evil.com',
  'http://evil.com/dashboard',
  'HTTPS://evil.com',
  'javascript:alert(1)',
  'data:text/html,<script>alert(1)</script>',
  'evil.com',
  'dashboard',
  ' /dashboard',
];

describe('isInternalPath', () => {
  it.each([
    '/',
    '/dashboard',
    '/dashboard/settings',
    '/dashboard/reports?page=2&sort=name',
    '/dashboard#section',
    '/search?next=https://evil.com',
    '/user/john.doe',
  ])('should accept the internal path %j', (value) => {
    expect(isInternalPath(value)).toBe(true);
  });

  it.each([...maliciousCallbackUrls, ''])('should reject %j', (value) => {
    expect(isInternalPath(value)).toBe(false);
  });
});

describe('resolvePostAuthRedirect', () => {
  it('should return the callbackUrl when it is an internal path', () => {
    expect(resolvePostAuthRedirect('/dashboard/reports?page=2')).toBe(
      '/dashboard/reports?page=2'
    );
  });

  it.each([null, undefined, ''])(
    'should return /dashboard when callbackUrl is %j',
    (value) => {
      expect(resolvePostAuthRedirect(value)).toBe('/dashboard');
    }
  );

  it.each(maliciousCallbackUrls)(
    'should ignore %j and return /dashboard',
    (value) => {
      expect(resolvePostAuthRedirect(value)).toBe('/dashboard');
    }
  );
});

describe('isPublicRoute', () => {
  it.each([
    '/login',
    '/signup',
    '/examples',
    '/examples/sentry-example-page',
  ])('should treat %s as public', (pathname) => {
    expect(isPublicRoute(pathname)).toBe(true);
  });

  it.each([
    '/',
    '/dashboard',
    '/dashboard/settings',
    '/examples-private',
    '/login-history',
    '/forgot-password',
    '/reset-password',
    '/verify-email',
    '/callback',
  ])('should treat %s as private', (pathname) => {
    expect(isPublicRoute(pathname)).toBe(false);
  });
});

describe('isAuthRoute', () => {
  it.each(['/login', '/signup'])(
    'should treat %s as an auth route',
    (pathname) => {
      expect(isAuthRoute(pathname)).toBe(true);
    }
  );

  it.each([
    '/',
    '/dashboard',
    '/examples',
    '/forgot-password',
    '/reset-password',
    '/callback',
    '/verify-email',
  ])(
    'should not treat %s as an auth route',
    (pathname) => {
      expect(isAuthRoute(pathname)).toBe(false);
    }
  );
});
