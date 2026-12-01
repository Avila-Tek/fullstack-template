import { describe, expect, it } from 'vitest';
import { PasswordHasherAdapter } from '../../modules/auth/infrastructure/security/PasswordHasher';

describe('PasswordHasherAdapter (argon2)', () => {
  const hasher = new PasswordHasherAdapter();
  const password = 'Str0ng!Passw0rd';

  it('genera un hash argon2id que no contiene la contraseña', async () => {
    const hash = await hasher.hash(password);

    expect(hash.startsWith('$argon2id$')).toBe(true);
    expect(hash).not.toContain(password);
  });

  it('genera hashes distintos para la misma contraseña', async () => {
    const [first, second] = await Promise.all([
      hasher.hash(password),
      hasher.hash(password),
    ]);

    expect(first).not.toBe(second);
  });

  it('verify acepta la contraseña correcta', async () => {
    const hash = await hasher.hash(password);

    await expect(hasher.verify(password, hash)).resolves.toBe(true);
  });

  it('verify rechaza otra contraseña', async () => {
    const hash = await hasher.hash(password);

    await expect(hasher.verify('Other!Passw0rd', hash)).resolves.toBe(false);
  });

  it('verify rechaza un valor guardado que no es un hash argon2', async () => {
    await expect(
      hasher.verify(password, `hashed_${password}`)
    ).resolves.toBe(false);
  });
});
