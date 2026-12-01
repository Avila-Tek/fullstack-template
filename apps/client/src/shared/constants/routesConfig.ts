export const LOGIN_ROUTE = '/login';
export const DEFAULT_AUTHENTICATED_ROUTE = '/dashboard';
export const CALLBACK_URL_PARAM = 'callbackUrl';

export const PUBLIC_ROUTES = [
  '/login',
  '/signup',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
  '/callback',
  '/examples',
] as const;

export const AUTH_ROUTES = [
  '/login',
  '/signup',
  '/forgot-password',
  '/reset-password',
] as const;

export type TPublicRoute = (typeof PUBLIC_ROUTES)[number];
export type TAuthRoute = (typeof AUTH_ROUTES)[number];
