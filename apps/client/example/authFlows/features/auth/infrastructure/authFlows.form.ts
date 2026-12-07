import { z } from 'zod';
import { emailValidation, passwordValidation } from './auth.form';

/**
 * Send OTP form (for password recovery)
 */
export const sendOtpFormDefinition = z.object({
  email: emailValidation,
});

export type TSendOtpForm = z.infer<typeof sendOtpFormDefinition>;

export function createSendOtpDefaultValues(
  partial?: Partial<TSendOtpForm>
): TSendOtpForm {
  return {
    email: partial?.email ?? '',
  };
}

/**
 * OTP form (simple, only otp field)
 */
const otpValidation = z.string().length(6, 'El código debe tener 6 dígitos');

export const otpFormDefinition = z.object({
  otp: otpValidation,
});

export type TOtpForm = z.infer<typeof otpFormDefinition>;

export function createOtpDefaultValues(partial?: Partial<TOtpForm>): TOtpForm {
  return {
    otp: partial?.otp ?? '',
  };
}

/**
 * Verify OTP form (with email)
 */
export const verifyOtpFormDefinition = z.object({
  email: emailValidation,
  otp: otpValidation,
});

export type TVerifyOtpForm = z.infer<typeof verifyOtpFormDefinition>;

export function createVerifyOtpDefaultValues(
  partial?: Partial<TVerifyOtpForm>
): TVerifyOtpForm {
  return {
    email: partial?.email ?? '',
    otp: partial?.otp ?? '',
  };
}

/**
 * Email callback form (for email verification links)
 */
export const emailCallbackFormDefinition = z.object({
  tokenHash: z.string().min(1, 'Token requerido'),
  type: z.string().min(1, 'Tipo requerido'),
});

export type TEmailCallbackForm = z.infer<typeof emailCallbackFormDefinition>;

export function createEmailCallbackDefaultValues(
  partial?: Partial<TEmailCallbackForm>
): TEmailCallbackForm {
  return {
    tokenHash: partial?.tokenHash ?? '',
    type: partial?.type ?? '',
  };
}

/**
 * Forgot password form
 */
export const forgotPasswordFormDefinition = z.object({
  email: emailValidation,
});

export type TForgotPasswordForm = z.infer<typeof forgotPasswordFormDefinition>;

export function createForgotPasswordDefaultValues(
  partial?: Partial<TForgotPasswordForm>
): TForgotPasswordForm {
  return {
    email: partial?.email ?? '',
  };
}

/**
 * Reset password form
 */
const resetPasswordBaseSchema = z.object({
  email: emailValidation,
  otp: z.string().length(6, 'El código debe tener 6 dígitos'),
  newPassword: passwordValidation,
  confirmPassword: z.string().min(1, 'Por favor confirma tu contraseña'),
});

export const resetPasswordFormDefinition = resetPasswordBaseSchema.superRefine(
  (data, ctx) => {
    if (data.newPassword !== data.confirmPassword) {
      ctx.addIssue({
        code: 'custom',
        message: 'Las contraseñas no coinciden',
        path: ['confirmPassword'],
      });
    }
  }
);

export type TResetPasswordForm = z.infer<typeof resetPasswordBaseSchema>;

export function createResetPasswordDefaultValues(
  partial?: Partial<TResetPasswordForm>
): TResetPasswordForm {
  return {
    email: partial?.email ?? '',
    otp: partial?.otp ?? '',
    newPassword: partial?.newPassword ?? '',
    confirmPassword: partial?.confirmPassword ?? '',
  };
}
