import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import {
  AUTH_ROUTES,
  DEFAULT_AUTHENTICATED_ROUTE,
  LOGIN_ROUTE,
  PUBLIC_ROUTES,
} from '@/src/shared/constants/routesConfig';

const SRC_DIR = join(process.cwd(), 'src');
const APP_DIR = join(SRC_DIR, 'app');

// Flows the API does not implement. They live in example/authFlows and must
// not be reachable from the default navigation.
const EXAMPLE_FLOW_ROUTES = [
  '/forgot-password',
  '/reset-password',
  '/verify-email',
  '/callback',
];
const ABSENT_API_OPERATIONS = [
  '.getGoogleAuthUrl(',
  '.verifyEmailCallback(',
  '.sendOtp(',
  '.verifyOtp(',
  '.forgotPassword(',
  '.resetPassword(',
  '.getSession(',
];

function listFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (!entry.isDirectory()) return [path];
    return entry.name === '__tests__' ? [] : listFiles(path);
  });
}

function toRoute(pageFile: string): string {
  const segments = relative(APP_DIR, pageFile)
    .split(sep)
    .slice(0, -1)
    .filter((segment) => !segment.startsWith('('));
  return `/${segments.join('/')}`;
}

function hasPage(route: string): boolean {
  return pageRoutes.includes(route);
}

const sourceFiles = listFiles(SRC_DIR).filter((file) =>
  /\.tsx?$/.test(file)
);
const pageRoutes = listFiles(APP_DIR)
  .filter((file) => file.endsWith(`${sep}page.tsx`))
  .map(toRoute);

function filesContaining(text: string): string[] {
  return sourceFiles
    .filter((file) => readFileSync(file, 'utf8').includes(text))
    .map((file) => relative(SRC_DIR, file));
}

describe('default navigation', () => {
  it('should find the app pages', () => {
    expect(existsSync(APP_DIR)).toBe(true);
    expect(pageRoutes).toEqual(expect.arrayContaining(['/login', '/signup']));
  });

  it.each(EXAMPLE_FLOW_ROUTES)('should not ship a page for %s', (route) => {
    expect(hasPage(route)).toBe(false);
  });

  it.each(EXAMPLE_FLOW_ROUTES)(
    'should not link or redirect to %s from src',
    (route) => {
      expect(filesContaining(`'${route}`)).toEqual([]);
      expect(filesContaining(`"${route}`)).toEqual([]);
      expect(filesContaining(`\`${route}`)).toEqual([]);
    }
  );

  it.each(ABSENT_API_OPERATIONS)(
    'should not call the absent API operation %s from src',
    (operation) => {
      expect(filesContaining(operation)).toEqual([]);
    }
  );

  it.each([...AUTH_ROUTES, LOGIN_ROUTE, DEFAULT_AUTHENTICATED_ROUTE])(
    'should have a page for the configured route %s',
    (route) => {
      expect(hasPage(route)).toBe(true);
    }
  );

  it.each([...PUBLIC_ROUTES])(
    'should have at least one page under the public route %s',
    (route) => {
      expect(
        pageRoutes.some(
          (pageRoute) =>
            pageRoute === route || pageRoute.startsWith(`${route}/`)
        )
      ).toBe(true);
    }
  );

  it('should only link to pages that exist', () => {
    const hrefPattern = /href=["'{`]+(\/[\w/-]*)/g;
    const linked = sourceFiles.flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(hrefPattern)].map(
        (match) => match[1] ?? ''
      )
    );

    expect(linked.length).toBeGreaterThan(0);
    expect(linked.filter((route) => !hasPage(route))).toEqual([]);
  });
});
