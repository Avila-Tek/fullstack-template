'use server';

import { cookieKeysEnumObject } from '@repo/services';
import { cookies } from 'next/headers';
import { readJwtExpiration } from '@/src/shared/utils/jwt.utils';

// The proxy (src/proxy.ts) only checks that this cookie exists; the API is
// what validates the token. HttpOnly because no script needs to read it, and
// it expires with the JWT so the proxy stops seeing a session that the API
// would already reject.
export async function setAccessTokenCookie(token: string): Promise<boolean> {
  const expires = readJwtExpiration(token);
  if (!expires || expires.getTime() <= Date.now()) return false;

  (await cookies()).set({
    name: cookieKeysEnumObject.accessToken,
    value: token,
    httpOnly: true,
    // 'lax' so a link from another site still reaches the private page;
    // 'strict' would send the user to /login despite having a session.
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires,
  });
  return true;
}

export async function removeAccessTokenCookie(): Promise<void> {
  (await cookies()).delete(cookieKeysEnumObject.accessToken);
}
