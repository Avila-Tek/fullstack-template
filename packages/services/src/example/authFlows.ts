import {
  authDTO,
  authSearchParamEnumObject,
  TEmailCallbackQuery,
  TForgotPasswordInput,
  TResetPasswordInput,
  TSendOtpInput,
  TVerifyOtpInput,
} from '@repo/schemas';
import type { Safe } from '@repo/utils';
import type {
  HttpClient,
  HttpRequestOptions,
  InferEnvelopeData,
} from '../http';

type EmailCallbackSuccessData = InferEnvelopeData<
  typeof authDTO.emailCallbackResponse
>;
type VerifyOtpSuccessData = InferEnvelopeData<typeof authDTO.verifyOtpResponse>;
type GetSessionSuccessData = InferEnvelopeData<
  typeof authDTO.getSessionResponse
>;

/**
 * EXAMPLE, not wired into API.v1: auth operations the template API does not
 * implement (Google OAuth, email verification, OTP, password recovery and
 * get-session). See apps/client/example/authFlows/README.md.
 */
export class AuthFlowsExampleService {
  private readonly basePath = '/v1/auth';

  constructor(
    private readonly httpClient: HttpClient,
    private readonly baseUrl: string
  ) {}

  /**
   * Constructs the Google OAuth URL
   */
  getGoogleAuthUrl(callbackUrl?: string): string {
    const callback =
      callbackUrl ??
      `${typeof window !== 'undefined' ? window.location.origin : ''}/callback`;
    const encodedCallback = encodeURIComponent(callback);
    return `${this.baseUrl}${this.basePath}/google?callbackUrl=${encodedCallback}`;
  }

  /**
   * Verify email using callback token
   */
  async verifyEmailCallback(
    input: TEmailCallbackQuery,
    options?: HttpRequestOptions
  ): Promise<Safe<EmailCallbackSuccessData>> {
    return await this.httpClient.get(
      `${this.basePath}/callback`,
      {
        [authSearchParamEnumObject.token_hash]: input.token_hash,
        [authSearchParamEnumObject.type]: input.type,
      },
      {
        ...options,
        authorization: false,
      },
      authDTO.emailCallbackResponse
    );
  }

  /**
   * Send OTP to email
   */
  async sendOtp(
    input: TSendOtpInput,
    options?: HttpRequestOptions
  ): Promise<Safe<void>> {
    return await this.httpClient.post(
      `${this.basePath}/send-otp`,
      input,
      undefined,
      {
        ...options,
        authorization: false,
      }
    );
  }

  /**
   * Verify OTP code
   */
  async verifyOtp(
    input: TVerifyOtpInput,
    options?: HttpRequestOptions
  ): Promise<Safe<VerifyOtpSuccessData>> {
    return await this.httpClient.post(
      `${this.basePath}/verify-otp`,
      input,
      undefined,
      {
        ...options,
        authorization: false,
      },
      authDTO.verifyOtpResponse
    );
  }

  /**
   * Request password reset
   */
  async forgotPassword(
    input: TForgotPasswordInput,
    options?: HttpRequestOptions
  ): Promise<Safe<void>> {
    return await this.httpClient.post(
      `${this.basePath}/forgot-password`,
      input,
      undefined,
      {
        ...options,
        authorization: false,
      }
    );
  }

  /**
   * Reset password with OTP
   */
  async resetPassword(
    input: TResetPasswordInput,
    options?: HttpRequestOptions
  ): Promise<Safe<void>> {
    return await this.httpClient.post(
      `${this.basePath}/reset-password`,
      input,
      undefined,
      {
        ...options,
        authorization: false,
      }
    );
  }

  /**
   * Get session from cookies
   */
  async getSession(
    options?: HttpRequestOptions
  ): Promise<Safe<GetSessionSuccessData>> {
    return await this.httpClient.get(
      `${this.basePath}/get-session`,
      undefined,
      {
        ...options,
        authorization: false,
        credentials: 'include',
      },
      authDTO.getSessionResponse
    );
  }
}
