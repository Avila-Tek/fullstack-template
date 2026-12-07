import { authDTO, TSignInInput, TSignUpInput } from '@repo/schemas';
import type { Safe } from '@repo/utils';
import type {
  HttpClient,
  HttpRequestOptions,
  InferEnvelopeData,
} from '../http';

// Infer success data types from schemas
type SignInSuccessData = InferEnvelopeData<typeof authDTO.signInResponse>;
type SignUpSuccessData = InferEnvelopeData<typeof authDTO.signUpResponse>;
type CurrentUserSuccessData = InferEnvelopeData<
  typeof authDTO.currentUserResponse
>;

/**
 * AuthService - Authentication operations the template API implements.
 * Operations it does not implement live in ../example/authFlows.ts.
 *
 * Uses HttpClient with optional schema for automatic:
 * - Zod schema validation
 * - API envelope unwrapping ({ success, data, error } -> data)
 * - Consistent error handling
 */
export class AuthService {
  private readonly basePath = '/v1/auth';

  constructor(private readonly httpClient: HttpClient) {}

  /**
   * Sign in with email and password
   */
  async signIn(
    input: TSignInInput,
    options?: HttpRequestOptions
  ): Promise<Safe<SignInSuccessData>> {
    return await this.httpClient.post(
      `${this.basePath}/sign-in`,
      input,
      undefined,
      {
        ...options,
        authorization: false,
      },
      authDTO.signInResponse
    );
  }

  /**
   * Create a new account
   */
  async signUp(
    input: TSignUpInput,
    options?: HttpRequestOptions
  ): Promise<Safe<SignUpSuccessData>> {
    return await this.httpClient.post(
      `${this.basePath}/sign-up`,
      input,
      undefined,
      {
        ...options,
        authorization: false,
      },
      authDTO.signUpResponse
    );
  }

  /**
   * Sign out the current user
   */
  async signOut(options?: HttpRequestOptions): Promise<Safe<void>> {
    return await this.httpClient.post(
      `${this.basePath}/sign-out`,
      undefined,
      undefined,
      options
    );
  }

  /**
   * Get the currently authenticated user
   */
  async getCurrentUser(
    options?: HttpRequestOptions
  ): Promise<Safe<CurrentUserSuccessData>> {
    return await this.httpClient.get(
      `${this.basePath}/current-user`,
      undefined,
      {
        ...options,
      },
      authDTO.currentUserResponse
    );
  }
}
