import type { TEmailCallbackQuery, TResetPasswordInput } from '@repo/schemas';
import type { TEmailCallbackForm, TResetPasswordForm } from './authFlows.form';

/**
 * Transforms form data to API query (tokenHash → token_hash)
 */
export function toEmailCallbackQuery(
  form: TEmailCallbackForm
): TEmailCallbackQuery {
  return {
    token_hash: form.tokenHash,
    type: form.type,
  };
}

/**
 * Transforms form data to API input (removes confirmPassword)
 */
export function toResetPasswordInput(
  form: TResetPasswordForm
): TResetPasswordInput {
  return {
    email: form.email,
    otp: form.otp,
    newPassword: form.newPassword,
  };
}
