import { z } from 'zod';

const MAX_TOKEN_LENGTH = 4096;
const JWT_PATTERN = /^[\w-]+\.[\w-]+\.[\w-]+$/;

const tokenSchema = z.string().max(MAX_TOKEN_LENGTH).regex(JWT_PATTERN);
const claimsSchema = z.object({ exp: z.number().int().positive() });

function decodeClaims(segment: string): unknown {
  try {
    return JSON.parse(Buffer.from(segment, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

// Reads the `exp` claim WITHOUT verifying the signature: only the API holds
// the secret. Use the result for bookkeeping (cookie lifetime), never to
// decide whether a token is trustworthy.
export function readJwtExpiration(token: unknown): Date | null {
  const parsedToken = tokenSchema.safeParse(token);
  if (!parsedToken.success) return null;

  const claims = claimsSchema.safeParse(
    decodeClaims(parsedToken.data.split('.')[1] ?? '')
  );
  if (!claims.success) return null;

  return new Date(claims.data.exp * 1000);
}
