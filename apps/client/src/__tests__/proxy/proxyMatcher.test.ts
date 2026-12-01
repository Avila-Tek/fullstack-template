import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server';
import { config } from '@/src/proxy';

function runsProxy(url: string): boolean {
  return unstable_doesMiddlewareMatch({ config, url });
}

describe('proxy matcher', () => {
  it.each([
    '/',
    '/login',
    '/signup',
    '/callback',
    '/verify-email',
    '/forgot-password',
    '/reset-password',
    '/dashboard',
    '/dashboard/settings',
    '/dashboard/settings/profile',
    '/login?callbackUrl=%2Fdashboard',
    '/examples/sentry-example-page',
  ])('should run on the page route %s', (url) => {
    expect(runsProxy(url)).toBe(true);
  });

  it.each([
    '/api',
    '/api/',
    '/api/sentry-example-api',
    '/api/v1/users',
    '/_next/static/chunks/main.js',
    '/_next/static/css/app.css',
    '/_next/image',
    '/_next/image?url=%2Flogo.png&w=64&q=75',
    '/favicon.ico',
    '/logo.png',
    '/robots.txt',
    '/images/hero.webp',
  ])('should not run on %s', (url) => {
    expect(runsProxy(url)).toBe(false);
  });

  it.each(['/api-docs', '/api-docs/v1', '/apiary'])(
    'should run on %s because only /api and /api/... are excluded',
    (url) => {
      expect(runsProxy(url)).toBe(true);
    }
  );

  it('should treat the dot of favicon.ico as a literal', () => {
    expect(runsProxy('/faviconXico')).toBe(true);
    expect(runsProxy('/favicon-ico')).toBe(true);
  });
});
