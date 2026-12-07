import type {
  TEmailCallbackQuery,
  TForgotPasswordInput,
  TResetPasswordInput,
  TSendOtpInput,
  TVerifyOtpInput,
} from '@repo/schemas';
import type { UserSession } from '@/src/shared/currentUser/domain/currentUser.model';
import { toUserSessionDomain } from '@/src/shared/currentUser/infrastructure/currentUser.transform';
import type { Session } from '../domain/auth.model';
import { toSessionDomain } from './auth.transform';
import type { AuthFlowsApi } from './authFlows.interfaces';

export class AuthFlowsServiceClass {
  constructor(private api: AuthFlowsApi) {}

  async verifyEmailCallback(input: TEmailCallbackQuery): Promise<Session> {
    const result = await this.api.verifyEmailCallback(input);
    if (!result.success) {
      throw new Error(result.error);
    }
    return toSessionDomain(result.data);
  }

  async sendOtp(input: TSendOtpInput): Promise<void> {
    const result = await this.api.sendOtp(input);
    if (!result.success) {
      throw new Error(result.error);
    }
  }

  async verifyOtp(input: TVerifyOtpInput): Promise<Session> {
    const result = await this.api.verifyOtp(input);
    if (!result.success) {
      throw new Error(result.error);
    }
    return toSessionDomain(result.data);
  }

  async forgotPassword(input: TForgotPasswordInput): Promise<void> {
    const result = await this.api.forgotPassword(input);
    if (!result.success) {
      throw new Error(result.error);
    }
  }

  async resetPassword(input: TResetPasswordInput): Promise<void> {
    const result = await this.api.resetPassword(input);
    if (!result.success) {
      throw new Error(result.error);
    }
  }

  getGoogleAuthUrl(callbackUrl?: string): string {
    return this.api.getGoogleAuthUrl(callbackUrl);
  }

  async getSession(): Promise<UserSession> {
    const result = await this.api.getSession();
    if (!result.success) {
      throw new Error(result.error);
    }
    return toUserSessionDomain(result.data);
  }
}
