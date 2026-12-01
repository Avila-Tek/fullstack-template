import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PasswordHasher } from '../../modules/user/application/ports/out/PasswordHasher';
import { CreateUserUseCase } from '../../modules/user/application/use-cases/CreateUserUseCase';
import {
  InvalidPasswordError,
  PasswordPolicy,
} from '../../modules/user/domain/policies/PasswordPolicy';
import { InMemoryUserRepository } from '../support/inMemoryUserRepository';

const validUser = {
  email: 'ana@example.com',
  password: 'Str0ng!Passw0rd',
  firstName: 'Ana',
  lastName: 'Pérez',
};

describe('CreateUserUseCase', () => {
  const hash = vi.fn();

  let repository: InMemoryUserRepository;
  let useCase: CreateUserUseCase;

  beforeEach(() => {
    vi.resetAllMocks();
    hash.mockResolvedValue('argon2-hash');

    const passwordHasher: PasswordHasher = { hash, verify: vi.fn() };
    repository = new InMemoryUserRepository();
    useCase = new CreateUserUseCase(
      repository,
      passwordHasher,
      new PasswordPolicy()
    );
  });

  it('guarda el hash del hasher, nunca la contraseña en claro', async () => {
    await useCase.execute(validUser);

    expect(hash).toHaveBeenCalledTimes(1);
    expect(hash).toHaveBeenCalledWith(validUser.password);
    expect(repository.storedPasswordHash(validUser.email)).toBe('argon2-hash');
  });

  it('rechaza una contraseña que no cumple PasswordPolicy sin hashear ni guardar', async () => {
    await expect(
      useCase.execute({ ...validUser, password: 'password' })
    ).rejects.toBeInstanceOf(InvalidPasswordError);

    expect(hash).not.toHaveBeenCalled();
    expect(repository.storedPasswordHash(validUser.email)).toBeNull();
  });

  it.each([
    ['sin mayúscula', 'str0ng!passw0rd', 'uppercase'],
    ['sin minúscula', 'STR0NG!PASSW0RD', 'lowercase'],
    ['sin dígito', 'Strong!Password', 'digit'],
    ['sin carácter especial', 'Str0ngPassw0rd', 'special character'],
    ['corta', 'S0!a', '8 characters'],
  ])('informa el error de una contraseña %s', async (_case, password, text) => {
    const error = await useCase
      .execute({ ...validUser, password })
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(InvalidPasswordError);
    const messages = (error as InvalidPasswordError).errors.map(
      (item) => item.message
    );
    expect(messages.some((message) => message.includes(text))).toBe(true);
  });
});
