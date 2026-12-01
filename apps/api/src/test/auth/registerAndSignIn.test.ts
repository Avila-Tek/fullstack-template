import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import type { TCreateUserInput, TSignInInput, TSignUpInput } from '@repo/schemas';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AuthController } from '../../modules/auth/infrastructure/web/AuthController';
import { UserController } from '../../modules/user/infrastructure/web/UserController';
import {
  type AuthTestApp,
  createAuthTestApp,
  parseBody,
} from '../support/authTestApp';

const password = 'Str0ng!Passw0rd';
const weakPassword = 'password';

interface PasswordErrorBody {
  message: string;
  errors: { field: string; message: string }[];
}

describe('Registro e inicio de sesión (módulos reales, repositorio en memoria)', () => {
  let app: AuthTestApp;

  beforeEach(async () => {
    app = await createAuthTestApp();
  });

  afterEach(async () => {
    await app.module.close();
  });

  async function register(body: unknown): Promise<unknown> {
    return app.userController.register(
      parseBody<TCreateUserInput>(UserController, 'register', body)
    );
  }

  async function signUp(body: unknown): Promise<unknown> {
    return app.authController.signUp(
      parseBody<TSignUpInput>(AuthController, 'signUp', body)
    );
  }

  async function signIn(body: unknown): Promise<unknown> {
    return app.authController.signIn(
      parseBody<TSignInInput>(AuthController, 'signIn', body)
    );
  }

  async function expectPasswordPolicyError(
    request: Promise<unknown>
  ): Promise<void> {
    const error = await request.catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(BadRequestException);
    const exception = error as BadRequestException;
    expect(exception.getStatus()).toBe(400);
    const body = exception.getResponse() as PasswordErrorBody;
    expect(body.message).toBe('Password validation failed');
    expect(body.errors.map((item) => item.message)).toEqual([
      'Password must contain at least one uppercase letter',
      'Password must contain at least one digit',
      'Password must contain at least one special character (@$!%*?&)',
    ]);
  }

  it('un usuario creado por /users/register puede iniciar sesión', async () => {
    const email = 'register@example.com';

    const created = await register({ email, password });
    const session = await signIn({ email, password });

    expect(session).toMatchObject({
      success: true,
      data: { user: { email, status: 'active' } },
    });
    expect(app.repository.storedPasswordHash(email)).toMatch(/^\$argon2id\$/);
    expect(JSON.stringify([created, session])).not.toMatch(
      /argon2|passwordHash/
    );
  });

  it('un usuario creado por /auth/sign-up puede iniciar sesión', async () => {
    const email = 'signup@example.com';

    const created = await signUp({ email, password, rePassword: password });
    const session = await signIn({ email, password });

    expect(created).toMatchObject({
      success: true,
      data: { user: { email }, requiresEmailConfirmation: false },
    });
    expect(session).toMatchObject({
      success: true,
      data: { user: { email, status: 'active' } },
    });
    expect(app.repository.storedPasswordHash(email)).toMatch(/^\$argon2id\$/);
    expect(JSON.stringify([created, session])).not.toMatch(
      /argon2|passwordHash/
    );
  });

  it('sign-in rechaza con 401 una contraseña distinta a la registrada', async () => {
    const email = 'wrong@example.com';
    await register({ email, password });

    await expect(
      signIn({ email, password: 'Other!Passw0rd' })
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('/users/register devuelve 400 con la lista de errores de PasswordPolicy', async () => {
    const email = 'weak-register@example.com';

    await expectPasswordPolicyError(register({ email, password: weakPassword }));
    expect(app.repository.storedPasswordHash(email)).toBeNull();
  });

  it('/auth/sign-up devuelve 400 con la lista de errores de PasswordPolicy', async () => {
    const email = 'weak-signup@example.com';

    await expectPasswordPolicyError(
      signUp({ email, password: weakPassword, rePassword: weakPassword })
    );
    expect(app.repository.storedPasswordHash(email)).toBeNull();
  });

  it('/auth/sign-up devuelve 400 si las contraseñas no coinciden', async () => {
    await expect(
      signUp({
        email: 'mismatch@example.com',
        password,
        rePassword: 'Other!Passw0rd',
      })
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
