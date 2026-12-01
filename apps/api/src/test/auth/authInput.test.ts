import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { AuthController } from '../../modules/auth/infrastructure/web/AuthController';
import { parseBody } from '../support/authTestApp';

const validSignIn = { email: 'ana@example.com', password: 'Str0ng!Passw0rd' };
const validSignUp = { ...validSignIn, rePassword: validSignIn.password };

function expectBadRequest(method: string, body: unknown): void {
  let thrown: unknown;
  try {
    parseBody(AuthController, method, body);
  } catch (error) {
    thrown = error;
  }

  expect(thrown).toBeInstanceOf(BadRequestException);
  expect((thrown as BadRequestException).getStatus()).toBe(400);
}

describe('Validación de entrada de /auth/sign-in', () => {
  it('acepta un body que cumple signInInput', () => {
    expect(parseBody(AuthController, 'signIn', validSignIn)).toEqual(
      validSignIn
    );
  });

  it('400 con un email inválido', () => {
    expectBadRequest('signIn', { ...validSignIn, email: 'no-es-un-email' });
  });

  it('400 con una contraseña de menos de 8 caracteres', () => {
    expectBadRequest('signIn', { ...validSignIn, password: 'short' });
  });

  it('400 sin contraseña', () => {
    expectBadRequest('signIn', { email: validSignIn.email });
  });

  it('400 con un body vacío', () => {
    expectBadRequest('signIn', undefined);
  });
});

describe('Validación de entrada de /auth/sign-up', () => {
  it('acepta un body que cumple signUpInput', () => {
    expect(parseBody(AuthController, 'signUp', validSignUp)).toEqual(
      validSignUp
    );
  });

  it('400 con un email inválido', () => {
    expectBadRequest('signUp', { ...validSignUp, email: 'no-es-un-email' });
  });

  it('400 con una contraseña de menos de 8 caracteres', () => {
    expectBadRequest('signUp', {
      ...validSignUp,
      password: 'Sh0rt!',
      rePassword: 'Sh0rt!',
    });
  });

  it('400 sin rePassword', () => {
    expectBadRequest('signUp', validSignIn);
  });

  it('400 con un firstName que no es texto', () => {
    expectBadRequest('signUp', { ...validSignUp, firstName: 42 });
  });
});
