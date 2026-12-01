import {
  AUTH_ROUTES,
  DEFAULT_AUTHENTICATED_ROUTE,
  PUBLIC_ROUTES,
} from '@/src/shared/constants/routesConfig';

const INTERNAL_ORIGIN = 'http://internal.invalid';

export function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

export function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

export function isInternalPath(value: string): boolean {
  if (!/^\/(?![/\\])/.test(value)) return false;
  if (!URL.canParse(value, INTERNAL_ORIGIN)) return false;

  // URL parsers drop tabs and newlines and resolve dot segments, so a value
  // that looks internal can still resolve to another origin or to `//host`.
  const url = new URL(value, INTERNAL_ORIGIN);
  return url.origin === INTERNAL_ORIGIN && !url.pathname.startsWith('//');
}

export function resolvePostAuthRedirect(
  callbackUrl: string | null | undefined
): string {
  if (callbackUrl && isInternalPath(callbackUrl)) return callbackUrl;
  return DEFAULT_AUTHENTICATED_ROUTE;
}
