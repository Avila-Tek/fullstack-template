import { readJwtExpiration } from '@/src/shared/utils/jwt.utils';
import { mockJwt } from '../mocks/jwt';

describe('readJwtExpiration', () => {
  it('should return the exp claim as a date', () => {
    const token = mockJwt({ sub: 'user-1', exp: 1_900_000_000 });

    expect(readJwtExpiration(token)).toEqual(new Date(1_900_000_000 * 1000));
  });

  it.each([
    ['a token without exp', mockJwt({ sub: 'user-1' })],
    ['a non numeric exp', mockJwt({ exp: 'tomorrow' })],
    ['a negative exp', mockJwt({ exp: -1 })],
    ['a string that is not a JWT', 'not-a-jwt'],
    ['the unsigned JSON the template used to emit', '{"userId":"user-1"}'],
    ['a payload that is not JSON', 'aaa.bbb.ccc'],
    ['an empty string', ''],
    ['a token with cookie separators', 'a.b.c; Path=/'],
    ['an oversized token', `${'a'.repeat(5000)}.b.c`],
    ['a value that is not a string', { exp: 1_900_000_000 }],
    ['undefined', undefined],
  ])('should return null for %s', (_name, token) => {
    expect(readJwtExpiration(token)).toBeNull();
  });
});
