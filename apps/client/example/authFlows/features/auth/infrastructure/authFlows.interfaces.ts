import type {
  TEmailCallbackQuery,
  TForgotPasswordInput,
  TResetPasswordInput,
  TSendOtpInput,
  TVerifyOtpInput,
} from '@repo/schemas';
import type { AuthResponse, AuthSessionDto } from './auth.interfaces';

/**
 * Contract for the auth operations the template API does NOT implement.
 */
export interface AuthFlowsApi {
  verifyEmailCallback(
    input: TEmailCallbackQuery
  ): Promise<AuthResponse<AuthSessionDto>>;
  sendOtp(input: TSendOtpInput): Promise<AuthResponse<void>>;
  verifyOtp(input: TVerifyOtpInput): Promise<AuthResponse<AuthSessionDto>>;
  forgotPassword(input: TForgotPasswordInput): Promise<AuthResponse<void>>;
  resetPassword(input: TResetPasswordInput): Promise<AuthResponse<void>>;
  getGoogleAuthUrl(callbackUrl?: string): string;
  getSession(): Promise<AuthResponse<AuthSessionDto>>;
}
