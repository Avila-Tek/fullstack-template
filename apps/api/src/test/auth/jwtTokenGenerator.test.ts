import { JwtService } from '@nestjs/jwt';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AuthConfig } from '../../modules/auth/infrastructure/config/AuthConfig';
import { JwtTokenGenerator } from '../../modules/auth/infrastructure/security/JwtTokenGenerator';

const config: AuthConfig = {
  jwtSecret: 'generator-test-secret-not-used-anywhere-0001',
  jwtExpiresInSeconds: 60,
};
const payload = { userId: 'user-1', email: 'user@example.com' };

function createGenerator(overrides: Partial<AuthConfig> = {}): JwtTokenGenerator {
  return new JwtTokenGenerator(new JwtService({}), { ...config, ...overrides });
}

function decodeSegment(segment: string): Record<string, unknown> {
  return JSON.parse(Buffer.from(segment, 'base64url').toString('utf8'));
}

function encodeSegment(value: Record<string, unknown>): string {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

describe('JwtTokenGenerator', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('emite un JWT firmado con HS256 y con la expiración configurada', async () => {
    const token = await createGenerator().generate(payload);
    const [header, claims, signature] = token.split('.');

    expect(token.split('.')).toHaveLength(3);
    expect(signature).not.toBe('');
    expect(decodeSegment(header)).toMatchObject({ alg: 'HS256', typ: 'JWT' });

    const decoded = decodeSegment(claims);
    expect(decoded).toMatchObject({ sub: 'user-1', email: 'user@example.com' });
    expect(Number(decoded.exp) - Number(decoded.iat)).toBe(60);
  });

  it('verifica con el mismo secreto y devuelve el payload', async () => {
    const generator = createGenerator();

    const token = await generator.generate(payload);

    await expect(generator.verify(token)).resolves.toEqual(payload);
  });

  it('rechaza un token firmado con otro secreto', async () => {
    const other = createGenerator({
      jwtSecret: 'another-test-secret-not-used-anywhere-0002',
    });

    const token = await other.generate(payload);

    await expect(createGenerator().verify(token)).rejects.toThrow(
      'invalid signature'
    );
  });

  it('rechaza un token caducado', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    const generator = createGenerator();
    const token = await generator.generate(payload);

    vi.setSystemTime(new Date('2026-01-01T00:00:59Z'));
    await expect(generator.verify(token)).resolves.toEqual(payload);

    vi.setSystemTime(new Date('2026-01-01T00:01:01Z'));
    await expect(generator.verify(token)).rejects.toThrow('jwt expired');
  });

  it('rechaza un token con el payload alterado', async () => {
    const generator = createGenerator();
    const [header, claims, signature] = (
      await generator.generate(payload)
    ).split('.');
    const forged = encodeSegment({ ...decodeSegment(claims), sub: 'user-2' });

    await expect(
      generator.verify(`${header}.${forged}.${signature}`)
    ).rejects.toThrow('invalid signature');
  });

  it('rechaza un token sin firma (alg none)', async () => {
    const header = encodeSegment({ alg: 'none', typ: 'JWT' });
    const claims = encodeSegment({
      sub: 'user-1',
      email: 'user@example.com',
      exp: Math.floor(Date.now() / 1000) + 60,
    });

    await expect(
      createGenerator().verify(`${header}.${claims}.`)
    ).rejects.toThrow();
  });

  it('rechaza el payload sin firmar que emitía la plantilla', async () => {
    await expect(
      createGenerator().verify(JSON.stringify(payload))
    ).rejects.toThrow();
  });

  it('rechaza un token bien firmado al que le faltan los datos del usuario', async () => {
    const token = await new JwtService({}).signAsync(
      { role: 'admin' },
      { secret: config.jwtSecret, expiresIn: 60 }
    );

    await expect(createGenerator().verify(token)).rejects.toThrow();
  });
});
