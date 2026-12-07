import type { TSignInInput, TSignUpInput } from '@repo/schemas';
import type { Session, SignUpResult } from '../domain/auth.model';
import type { AuthApi } from './auth.interfaces';
import { toSessionDomain, toSignUpResultDomain } from './auth.transform';

export class AuthServiceClass {
  constructor(private api: AuthApi) {}

  async signIn(input: TSignInInput): Promise<Session> {
    const result = await this.api.signIn(input);
    if (!result.success) {
      throw new Error(result.error);
    }
    return toSessionDomain(result.data);
  }

  async signUp(input: TSignUpInput): Promise<SignUpResult> {
    const result = await this.api.signUp(input);
    if (!result.success) {
      throw new Error(result.error || 'Error al registrar usuario');
    }
    return toSignUpResultDomain(result.data);
  }

  async signOut(): Promise<void> {
    const result = await this.api.signOut();
    if (!result.success) {
      throw new Error(result.error);
    }
  }
}
