import { hash, verify } from 'argon2';
import { PasswordHasher } from '../../application/ports/out/PasswordHasher';

export class PasswordHasherAdapter implements PasswordHasher {
	async hash(password: string): Promise<string> {
		return hash(password);
	}

	async verify(password: string, passwordHash: string): Promise<boolean> {
		try {
			return await verify(passwordHash, password);
		} catch {
			// argon2 lanza si el valor guardado no es un hash PHC válido: es una credencial inválida, no un 500
			return false;
		}
	}
}
