import type { TSignInInput, TSignUpInput, TUser } from '@repo/schemas';

/**
 * Auth API response types (DTOs)
 */
export type AuthUserDto = TUser;

export interface AuthSessionDto {
  user: AuthUserDto;
  accessToken: string;
  refreshToken: string;
}

export interface SignUpResultDto {
  user: AuthUserDto | null;
  requiresEmailConfirmation: boolean;
}

export interface AuthErrorResponse {
  success: false;
  error: string;
}

export type AuthResponse<T> = { success: true; data: T } | AuthErrorResponse;

/**
 * Contract for the auth operations the template API implements.
 * The flows it does not implement live in example/authFlows.
 */
export interface AuthApi {
  signIn(input: TSignInInput): Promise<AuthResponse<AuthSessionDto>>;
  signUp(input: TSignUpInput): Promise<AuthResponse<SignUpResultDto>>;
  signOut(): Promise<AuthResponse<void>>;
}
