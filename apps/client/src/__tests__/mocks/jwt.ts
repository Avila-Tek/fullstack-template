function encodeSegment(value: Record<string, unknown>): string {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

// Shaped like the API's access token but with a fake signature: client never
// verifies it, it only reads `exp`.
export function mockJwt(claims: Record<string, unknown>): string {
  const header = encodeSegment({ alg: 'HS256', typ: 'JWT' });
  return `${header}.${encodeSegment(claims)}.fake-signature`;
}

export function secondsFromNow(seconds: number): number {
  return Math.floor(Date.now() / 1000) + seconds;
}
