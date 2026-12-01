import { Test } from '@nestjs/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BusModule } from '../../bus.module';
import { loadAuthConfig } from '../../modules/auth/infrastructure/config/AuthConfig';
import { AuthModule } from '../../modules/auth/module';
import { UserRepository } from '../../modules/user/application/ports/out/UserRepository';
import { UsersModule } from '../../modules/user/module';
import { InMemoryUserRepository } from '../support/inMemoryUserRepository';

const secret = 'config-test-secret-not-used-anywhere-0001';

describe('loadAuthConfig', () => {
  it('lee el secreto y la duración del entorno', () => {
    expect(
      loadAuthConfig({ JWT_SECRET: secret, JWT_EXPIRES_IN_SECONDS: '900' })
    ).toEqual({ jwtSecret: secret, jwtExpiresInSeconds: 900 });
  });

  it('falla si faltan las variables y nombra cada una', () => {
    expect(() => loadAuthConfig({})).toThrow(
      /Invalid auth environment variables: JWT_SECRET .*JWT_EXPIRES_IN_SECONDS /
    );
  });

  it('falla con el valor de marcador del archivo de ejemplo', () => {
    expect(() =>
      loadAuthConfig({
        JWT_SECRET: 'toBeModified',
        JWT_EXPIRES_IN_SECONDS: '3600',
      })
    ).toThrow('JWT_SECRET must have at least 32 characters');
  });

  it.each(['', '0', '-5', '1.5', '15m', 'abc'])(
    'falla con la duración %j',
    (value) => {
      expect(() =>
        loadAuthConfig({ JWT_SECRET: secret, JWT_EXPIRES_IN_SECONDS: value })
      ).toThrow(/JWT_EXPIRES_IN_SECONDS /);
    }
  );

  it('no incluye el valor del secreto en el mensaje de error', () => {
    const shortSecret = 'short-secret-value';

    expect(() =>
      loadAuthConfig({
        JWT_SECRET: shortSecret,
        JWT_EXPIRES_IN_SECONDS: '900',
      })
    ).toThrow(
      expect.objectContaining({
        message: expect.not.stringContaining(shortSecret),
      })
    );
  });
});

describe('AuthModule al arrancar', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  async function compileWithRealConfig(): Promise<void> {
    const module = await Test.createTestingModule({
      imports: [BusModule, UsersModule, AuthModule],
    })
      .overrideProvider(UserRepository)
      .useValue(new InMemoryUserRepository())
      .compile();
    await module.close();
  }

  it('no levanta si el secreto del entorno no es válido', async () => {
    vi.stubEnv('JWT_SECRET', 'toBeModified');
    vi.stubEnv('JWT_EXPIRES_IN_SECONDS', '3600');

    await expect(compileWithRealConfig()).rejects.toThrow(
      'Invalid auth environment variables: JWT_SECRET must have at least 32 characters'
    );
  });

  it('levanta con un secreto y una duración válidos', async () => {
    vi.stubEnv('JWT_SECRET', secret);
    vi.stubEnv('JWT_EXPIRES_IN_SECONDS', '3600');

    await expect(compileWithRealConfig()).resolves.toBeUndefined();
  });
});
