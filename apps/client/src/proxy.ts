import { type NextRequest, NextResponse } from 'next/server';
import {
  CALLBACK_URL_PARAM,
  DEFAULT_AUTHENTICATED_ROUTE,
  LOGIN_ROUTE,
} from '@/src/shared/constants/routesConfig';
import { isAuthRoute, isPublicRoute } from '@/src/shared/utils/routes.utils';
import { isAuthenticated } from './lib/authMiddleware';

export function proxy(request: NextRequest): NextResponse {
  const { pathname, search } = request.nextUrl;
  const authenticated = isAuthenticated(request);

  if (isAuthRoute(pathname) && authenticated) {
    return NextResponse.redirect(
      new URL(DEFAULT_AUTHENTICATED_ROUTE, request.url)
    );
  }

  if (!isPublicRoute(pathname) && !authenticated) {
    const loginUrl = new URL(LOGIN_ROUTE, request.url);
    loginUrl.searchParams.set(CALLBACK_URL_PARAM, `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

// Next reads this object statically: the matcher must stay a string literal.
export const config = {
  matcher: [
    '/((?!api/|api$|_next/static|_next/image|favicon\\.ico$|.*\\..*).*)',
  ],
};
